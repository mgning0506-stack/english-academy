import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { computeLessonInfos } from '../../app/learningData';
import { useRequiredProfile } from '../../app/data';
import { useActiveTime } from '../../app/useActiveTime';
import { getExercise, getLesson, getModuleOfLesson } from '../../content/catalog';
import type { Lesson } from '../../content/types';
import { db } from '../../db/database';
import type { AttemptResult, LessonRunState, StudySession } from '../../db/types';
import { advance, currentStep, progressRatio } from '../../domain/learning/lessonSession';
import { useI18n } from '../../i18n/I18nProvider';
import { completeLesson, saveLessonRun, startOrResumeLesson, submitLessonAnswer } from '../../services/learning';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { Notice } from '../../ui/Notice';
import { ExerciseView, type Answered } from './ExerciseView';
import { Listen } from './Listen';
import { SessionSummary } from './SessionSummary';

type Load =
  | { state: 'loading' }
  | { state: 'missing'; lessonId: string }
  | { state: 'locked'; lessonId: string }
  | { state: 'ready'; lessonId: string; session: StudySession };

export function LessonSessionPage() {
  const { lessonId = '' } = useParams();
  const { t } = useI18n();
  const profile = useRequiredProfile();
  const lesson = getLesson(lessonId);
  const [loaded, setLoad] = useState<Load>({ state: 'loading' });
  // Un état chargé pour une autre leçon (« Leçon suivante ») compte comme un chargement.
  const load: Load = loaded.state !== 'loading' && loaded.lessonId === lessonId ? loaded : { state: 'loading' };

  useEffect(() => {
    let alive = true;
    void (async () => {
      if (!lesson) return alive && setLoad({ state: 'missing', lessonId });
      const infos = computeLessonInfos(await db.sessions.where('kind').equals('lesson').toArray());
      const info = infos.find((i) => i.lesson.id === lesson.id);
      if (info && !info.unlocked) return alive && setLoad({ state: 'locked', lessonId });
      const session = await startOrResumeLesson(lesson.id, profile);
      if (alive) setLoad({ state: 'ready', lessonId, session });
    })();
    return () => {
      alive = false;
    };
    // La séance est créée une seule fois par leçon ; le profil n’est lu qu’au démarrage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId]);

  if (load.state === 'loading')
    return (
      <p role="status" className="text-muted">
        {t('session.loading')}
      </p>
    );
  if (load.state === 'missing') return <Notice tone="error">{t('session.notFound')}</Notice>;
  if (load.state === 'locked')
    return (
      <div className="space-y-4">
        <Notice tone="warning">{t('session.locked')}</Notice>
        <Link to="/path" className="text-accent underline underline-offset-4">
          {t('session.summaryBack')}
        </Link>
      </div>
    );
  // key : passer d’une leçon à la suivante recrée entièrement l’état de séance.
  return <LessonRunner key={load.session.id} lesson={lesson!} initial={load.session} />;
}

function LessonRunner({ lesson, initial }: { lesson: Lesson; initial: StudySession }) {
  const { t, loc } = useI18n();
  const [run, setRun] = useState<LessonRunState>(initial.lessonRun!);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const step = currentStep(run);
  const atSummary = step.type === 'summary';
  const session = useLiveQuery(() => db.sessions.get(initial.id), [initial.id]);

  useActiveTime(initial.id, !atSummary);

  // Une activité à la fois : le focus va au titre de l’étape pour les lecteurs d’écran.
  useEffect(() => {
    headingRef.current?.focus();
  }, [run.index]);

  useEffect(() => {
    if (atSummary && session && session.status !== 'completed') void completeLesson(initial.id);
  }, [atSummary, session, initial.id]);

  const guard = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(t('common.error', { message: e instanceof Error ? e.message : String(e) }));
    } finally {
      setBusy(false);
    }
  };

  const goNext = () =>
    guard(async () => {
      const next = advance(run);
      await saveLessonRun(initial.id, next);
      setRun(next);
    });

  const submit = (response: string, result: AttemptResult) =>
    guard(async () => {
      setRun(await submitLessonAnswer(initial.id, response, result));
    });

  const sectionKey =
    step.type === 'exercise' ? (`session.section.${step.section}` as const) : (`session.section.${step.type}` as const);
  const module = getModuleOfLesson(lesson.id)!;
  const answered: Answered | null =
    step.type === 'exercise' && run.answered
      ? (() => {
          const outcome = run.outcomes[step.exerciseId];
          if (!outcome) return null;
          // Résultat de l’essai courant : relu depuis l’état (reprise exacte après rechargement).
          const exercise = getExercise(step.exerciseId)!;
          let result: AttemptResult;
          if (exercise.type === 'free-production') result = outcome.firstTry;
          else result = step.retry ? (outcome.solved ? 'correct' : 'incorrect') : outcome.firstTry;
          return { response: outcome.lastResponse, result };
        })()
      : null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {module.level} · {loc(module.title)} · {loc(lesson.title)}
        </p>
        <Link
          to="/path"
          className="inline-flex min-h-11 items-center rounded-[var(--radius-control)] px-3 text-sm text-accent hover:bg-surface-raised"
          title={t('session.quitHint')}
        >
          {t('session.quit')}
        </Link>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-surface-raised"
        role="progressbar"
        aria-label={t('session.progress')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progressRatio(run) * 100)}
      >
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${progressRatio(run) * 100}%` }} />
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h1 ref={headingRef} tabIndex={-1} className="text-xl font-bold outline-none">
            {t(sectionKey)}
          </h1>
          {step.type === 'exercise' && step.retry && <Badge tone="warning">{t('session.retry')}</Badge>}
        </div>

        {step.type === 'intro' && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">{loc(lesson.title)}</h2>
            <p className="text-muted">{t('session.objectives')}</p>
            <ul className="list-disc space-y-2 pl-5">
              {lesson.objectives.map((o) => (
                <li key={o.fr}>{loc(o)}</li>
              ))}
            </ul>
            <Button className="w-full" onClick={() => void goNext()} disabled={busy}>
              {t('session.start')}
            </Button>
          </div>
        )}

        {step.type === 'vocabulary' && (
          <div className="space-y-4">
            <p className="text-muted">{t('session.vocabularyIntro')}</p>
            <ul className="space-y-3">
              {lesson.vocabulary.map((v) => (
                <li key={v.term} className="rounded-[var(--radius-control)] bg-surface-raised p-3">
                  <p className="text-lg font-semibold text-accent" lang="en-US">
                    {v.term}
                  </p>
                  <p className="text-sm text-muted" lang="fr">
                    {v.meaning}
                  </p>
                  <p className="mt-1" lang="en-US">
                    {v.example}
                  </p>
                  <div className="mt-2">
                    <Listen text={/[.!?]$/.test(v.term) ? `${v.term} ${v.example}` : `${v.term}. ${v.example}`} />
                  </div>
                </li>
              ))}
            </ul>
            <Button className="w-full" onClick={() => void goNext()} disabled={busy}>
              {t('session.continue')}
            </Button>
          </div>
        )}

        {step.type === 'grammar' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">{loc(lesson.grammar.title)}</h2>
            <p>{loc(lesson.grammar.explanation)}</p>
            {lesson.grammar.table && (
              <div className="overflow-x-auto">
                <table className="w-full text-left" lang="en-US">
                  <thead>
                    <tr>
                      {lesson.grammar.table.head.map((h) => (
                        <th key={h} scope="col" className="border-b border-border p-2 text-sm text-muted">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lesson.grammar.table.rows.map((row) => (
                      <tr key={row.join('|')}>
                        {row.map((cell, i) => (
                          <td key={i} className="border-b border-border/50 p-2">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div>
              <p className="mb-1 text-sm text-muted">{t('session.grammarExamples')}</p>
              <ul className="space-y-1" lang="en-US">
                {lesson.grammar.examples.map((e) => (
                  <li key={e} className="space-y-1">
                    <p>• {e}</p>
                    <Listen text={e} />
                  </li>
                ))}
              </ul>
            </div>
            <Button className="w-full" onClick={() => void goNext()} disabled={busy}>
              {t('session.continue')}
            </Button>
          </div>
        )}

        {step.type === 'exercise' && (
          <ExerciseView
            key={run.index}
            exercise={getExercise(step.exerciseId)!}
            answered={answered}
            retry={step.retry}
            onSubmit={(response, result) => void submit(response, result)}
            onNext={() => void goNext()}
            busy={busy}
          />
        )}

        {step.type === 'summary' && session?.status === 'completed' && <SessionSummary session={session} lesson={lesson} />}

        {error && (
          <div className="mt-4">
            <Notice tone="error" role="alert">
              {error}
            </Notice>
          </div>
        )}
      </Card>
    </div>
  );
}
