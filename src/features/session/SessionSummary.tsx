import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { computeLessonInfos } from '../../app/learningData';
import { getExercise } from '../../content/catalog';
import type { Lesson } from '../../content/types';
import { db } from '../../db/database';
import type { StudySession } from '../../db/types';
import { fillCloze } from '../../domain/learning/answers';
import { useI18n } from '../../i18n/I18nProvider';
import { Stat } from '../../ui/Stat';

export function SessionSummary({ session, lesson }: { session: StudySession; lesson: Lesson }) {
  const { t } = useI18n();
  const data = useLiveQuery(async () => {
    const [xp, sessions] = await Promise.all([
      db.xpEvents.filter((e) => e.sourceId.includes(session.id)).toArray(),
      db.sessions.where('kind').equals('lesson').toArray(),
    ]);
    return { xp: xp.reduce((s, e) => s + e.points, 0), infos: computeLessonInfos(sessions) };
  }, [session.id]);

  const score = session.score!;
  const percent = score.autoTotal ? Math.round((score.autoFirstTryCorrect / score.autoTotal) * 100) : 0;
  const run = session.lessonRun!;
  const missed = Object.entries(run.outcomes)
    .filter(([, o]) => o.firstTry === 'incorrect')
    .map(([id]) => getExercise(id)!)
    .filter(Boolean);
  const info = data?.infos.find((i) => i.lesson.id === lesson.id);
  const next = data?.infos.find((i) => i.lesson.moduleId === lesson.moduleId && i.lesson.order === lesson.order + 1);

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-semibold">{t('session.summaryTitle')}</h2>
      <dl className="grid grid-cols-2 gap-3">
        <Stat label={t('session.section.practice')} value={`${percent} %`} hint={`${score.autoFirstTryCorrect}/${score.autoTotal}`} />
        <Stat label={t('home.xp')} value={`+${data?.xp ?? 0}`} />
      </dl>
      <ul className="space-y-1 text-sm">
        <li>{t('session.summaryScore', { correct: score.autoFirstTryCorrect, total: score.autoTotal, percent })}</li>
        <li>{t('session.summarySelf', { ok: score.selfAssessedOk, total: score.selfAssessedTotal })}</li>
        <li>{t('session.summaryTime', { minutes: Math.round(session.activeSeconds / 60) })}</li>
        {info && <li>{t('session.summaryStatus', { status: t(`status.${info.status}`) })}</li>}
      </ul>
      {info?.status === 'to-consolidate' && <p className="text-sm text-muted">{t('path.masteryRule')}</p>}

      <div>
        <h3 className="mb-2 font-semibold">{t('session.summaryMistakes')}</h3>
        {missed.length === 0 ? (
          <p className="text-accent">✓ {t('session.summaryNoMistake')}</p>
        ) : (
          <ul className="space-y-2" lang="en-US">
            {missed.map((e) => (
              <li key={e.id} className="rounded-[var(--radius-control)] bg-surface-raised p-3 text-sm">
                {e.type === 'mcq'
                  ? `${e.question} → ${e.choices[e.answer]}`
                  : e.type === 'cloze'
                    ? fillCloze(e.sentence, e.accepted[0] ?? '')
                    : e.type === 'translation'
                      ? `${e.source} → ${e.accepted[0]}`
                      : e.type === 'reorder'
                        ? e.accepted[0]
                        : ''}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        {next && next.unlocked && (
          <Link
            to={`/lesson/${next.lesson.id}`}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[var(--radius-control)] bg-accent px-4 font-semibold text-on-accent"
          >
            {t('session.summaryNext')}
          </Link>
        )}
        <Link
          to="/path"
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface-raised px-4"
        >
          {t('session.summaryBack')}
        </Link>
      </div>
    </div>
  );
}
