import { useLiveQuery } from 'dexie-react-hooks';
import { allLessons, getModuleOfLesson } from '../content/catalog';
import type { Lesson } from '../content/types';
import { db } from '../db/database';
import type { Assessment, StudySession } from '../db/types';
import { toLocalDate } from '../domain/dates';
import { isLessonUnlocked, lessonStatus, sessionRatio, type LessonStatus } from '../domain/learning/mastery';

export interface LessonInfo {
  lesson: Lesson;
  status: LessonStatus;
  unlocked: boolean;
  lastRatio: number | null;
  lastCompletedDate: string | null;
}

export function computeLessonInfos(sessions: StudySession[]): LessonInfo[] {
  const infos: LessonInfo[] = [];
  let previous: LessonStatus | null = null;
  let previousModule: string | null = null;
  for (const lesson of allLessons()) {
    const own = sessions.filter((s) => s.lessonId === lesson.id);
    const completed = own.filter((s) => s.status === 'completed').sort((a, b) => (a.completedAt ?? '').localeCompare(b.completedAt ?? ''));
    const last = completed.at(-1);
    const status = lessonStatus(own);
    const sameModule = previousModule === lesson.moduleId;
    infos.push({
      lesson,
      status,
      unlocked: isLessonUnlocked(lesson.order, sameModule ? previous : null),
      lastRatio: last ? sessionRatio(last) : null,
      lastCompletedDate: last?.date ?? null,
    });
    previous = status;
    previousModule = lesson.moduleId;
  }
  return infos;
}

export function useLessonInfos(): LessonInfo[] | undefined {
  return useLiveQuery(async () => computeLessonInfos(await db.sessions.where('kind').equals('lesson').toArray()));
}

export type Recommendation =
  | { kind: 'resume' | 'start' | 'consolidate'; info: LessonInfo; moduleTitle: Lesson['title'] }
  | { kind: 'wait'; info: LessonInfo; moduleTitle: Lesson['title'] }
  | { kind: 'done' };

/** Prochaine séance : reprise > nouvelle leçon > consolidation différée (un autre jour). */
export function recommendNext(infos: LessonInfo[], today = toLocalDate()): Recommendation {
  const withModule = (kind: 'resume' | 'start' | 'consolidate' | 'wait', info: LessonInfo) => ({
    kind,
    info,
    moduleTitle: getModuleOfLesson(info.lesson.id)!.title,
  });
  const inProgress = infos.find((i) => i.status === 'in-progress');
  if (inProgress) return withModule('resume', inProgress);
  const fresh = infos.find((i) => i.status === 'not-started' && i.unlocked);
  if (fresh) return withModule('start', fresh);
  const toConsolidate = infos.filter((i) => i.status === 'to-consolidate');
  const ready = toConsolidate.find((i) => i.lastCompletedDate !== today);
  if (ready) return withModule('consolidate', ready);
  if (toConsolidate[0]) return withModule('wait', toConsolidate[0]);
  return { kind: 'done' };
}

export function useLatestDiagnostic(): Assessment | null | undefined {
  return useLiveQuery(async () => (await db.assessments.where('kind').equals('diagnostic').sortBy('date')).at(-1) ?? null);
}

export function useInProgressDiagnostic(): StudySession | null | undefined {
  return useLiveQuery(
    async () => (await db.sessions.where('kind').equals('diagnostic').filter((s) => s.status === 'in-progress').first()) ?? null,
  );
}
