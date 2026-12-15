import { useLiveQuery } from 'dexie-react-hooks';
import { useLatestDiagnostic, useLessonInfos } from '../../app/learningData';
import { getLesson } from '../../content/catalog';
import { db } from '../../db/database';
import { totalXp } from '../../domain/streak';
import { sessionRatio } from '../../domain/learning/mastery';
import { useI18n } from '../../i18n/I18nProvider';
import { Card, CardTitle } from '../../ui/Card';
import { PageHeader } from '../../ui/PageHeader';
import { Stat } from '../../ui/Stat';
import { DiagnosticResultView } from '../diagnostic/DiagnosticResultView';
import { LessonList } from '../path/LessonList';

export function ProgressPage() {
  const { t, loc, formatDate } = useI18n();
  const diagnostic = useLatestDiagnostic();
  const infos = useLessonInfos();
  const data = useLiveQuery(async () => {
    const [sessions, xpEvents, mistakes] = await Promise.all([
      db.sessions.toArray(),
      db.xpEvents.toArray(),
      db.mistakes.count(),
    ]);
    const completed = sessions
      .filter((s) => s.status === 'completed')
      .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));
    return {
      totalMinutes: Math.floor(sessions.reduce((s, x) => s + x.activeSeconds, 0) / 60),
      completed,
      xp: totalXp(xpEvents),
      mistakes,
    };
  });

  return (
    <>
      <PageHeader title={t('progress.title')} />
      <div className="space-y-4">
        <Card>
          <CardTitle>{t('progress.activity')}</CardTitle>
          <p className="mt-1 text-sm text-muted">{t('progress.activityBody')}</p>
          <dl className="mt-3 grid grid-cols-3 gap-3">
            <Stat label={t('progress.totalTime')} value={t('common.minutes', { n: data?.totalMinutes ?? 0 })} />
            <Stat label={t('progress.sessions')} value={String(data?.completed.length ?? 0)} />
            <Stat label={t('home.xp')} value={String(data?.xp ?? 0)} />
          </dl>
        </Card>

        <Card>
          <CardTitle>{t('progress.mastery')}</CardTitle>
          <p className="mt-1 text-sm text-muted">{t('progress.masteryBody')}</p>
          {diagnostic === null && <p className="mt-3">{t('progress.noAssessment')}</p>}
          {infos && infos.some((i) => i.status !== 'not-started') && (
            <div className="mt-4">
              <h3 className="mb-2 font-medium">{t('progress.lessons')}</h3>
              <LessonList infos={infos.filter((i) => i.status !== 'not-started')} />
            </div>
          )}
        </Card>

        {diagnostic && <DiagnosticResultView assessment={diagnostic} compact />}

        <Card>
          <CardTitle>{t('progress.mistakes')}</CardTitle>
          <p className="mt-1 text-sm text-muted">{t('progress.mistakesBody', { n: data?.mistakes ?? 0 })}</p>
        </Card>

        <Card>
          <CardTitle>{t('progress.history')}</CardTitle>
          {data && data.completed.length === 0 && <p className="mt-2 text-muted">{t('progress.noHistory')}</p>}
          <ul className="mt-3 space-y-2">
            {data?.completed.map((s) => {
              const ratio = sessionRatio(s);
              const lesson = s.lessonId ? getLesson(s.lessonId) : undefined;
              return (
                <li key={s.id} className="rounded-[var(--radius-control)] bg-surface-raised p-3">
                  <p className="font-medium">{lesson ? loc(lesson.title) : t('progress.diagnosticEntry')}</p>
                  <p className="text-sm text-muted">
                    {formatDate(s.completedAt ?? s.updatedAt)} ·{' '}
                    {t('progress.entryDetail', {
                      minutes: Math.round(s.activeSeconds / 60),
                      score: ratio === null ? '—' : `${Math.round(ratio * 100)} %`,
                    })}
                  </p>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
