import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { useInProgressDiagnostic, useLatestDiagnostic } from '../../app/learningData';
import { useActiveTime } from '../../app/useActiveTime';
import { PASSAGES, SKILL_INSTRUCTIONS } from '../../content/diagnostic';
import type { DiagnosticRunState, StudySession } from '../../db/types';
import { answerDiagnostic, nextDiagnosticItem } from '../../domain/learning/diagnostic';
import { stableOrder } from '../../domain/learning/shuffle';
import { useI18n } from '../../i18n/I18nProvider';
import { completeDiagnostic, saveDiagnosticRun, startOrResumeDiagnostic } from '../../services/learning';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { Notice } from '../../ui/Notice';
import { PageHeader } from '../../ui/PageHeader';
import { DiagnosticResultView } from './DiagnosticResultView';

const DONT_KNOW = 'dont-know';

export function DiagnosticPage() {
  const { t } = useI18n();
  const latest = useLatestDiagnostic();
  const inProgress = useInProgressDiagnostic();
  const [session, setSession] = useState<StudySession | null>(null);
  const [finished, setFinished] = useState(false);
  const onDone = useCallback(() => setFinished(true), []);

  if (latest === undefined || inProgress === undefined) return null;

  if (session && !finished) {
    return <DiagnosticRunner session={session} onDone={onDone} />;
  }

  return (
    <>
      <PageHeader title={t('diagnostic.title')} />
      <div className="space-y-4">
        {latest && (finished || !session) && <DiagnosticResultView assessment={latest} />}
        <Card>
          <ul className="list-disc space-y-2 pl-5">
            <li>{t('diagnostic.intro1')}</li>
            <li>{t('diagnostic.intro2')}</li>
            <li>{t('diagnostic.intro3')}</li>
          </ul>
          <Button
            className="mt-4 w-full"
            variant={latest && !inProgress ? 'secondary' : 'primary'}
            onClick={() => {
              setFinished(false);
              void startOrResumeDiagnostic().then(setSession);
            }}
          >
            {inProgress ? t('diagnostic.resume') : latest ? t('diagnostic.redo') : t('diagnostic.start')}
          </Button>
        </Card>
        {latest && (
          <Link to="/path" className="inline-flex min-h-11 items-center text-accent underline underline-offset-4">
            {t('diagnostic.toPath')}
          </Link>
        )}
      </div>
    </>
  );
}

function DiagnosticRunner({ session, onDone }: { session: StudySession; onDone: () => void }) {
  const { t, loc } = useI18n();
  const [run, setRun] = useState<DiagnosticRunState>(session.diagnosticRun ?? { answers: [] });
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const item = nextDiagnosticItem(run);
  const order = useMemo(() => (item ? stableOrder(item.id, item.choices.length) : []), [item]);

  useActiveTime(session.id, item !== null);

  useEffect(() => {
    headingRef.current?.focus();
  }, [run.answers.length]);

  useEffect(() => {
    if (item) return;
    void completeDiagnostic(session.id).then(onDone, (e: unknown) => setError(String(e)));
  }, [item, session.id, onDone]);

  if (!item) return <p role="status">{t('common.loading')}</p>;

  const submit = async () => {
    if (choice === null) return;
    setBusy(true);
    try {
      const next = answerDiagnostic(run, item, choice === DONT_KNOW ? null : Number(choice));
      await saveDiagnosticRun(session.id, next);
      setRun(next);
      setChoice(null);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  };

  const passage = item.passageId ? PASSAGES[item.passageId] : undefined;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{t('diagnostic.title')}</p>
        <Link to="/" className="inline-flex min-h-11 items-center px-3 text-sm text-accent" title={t('session.quitHint')}>
          {t('session.quit')}
        </Link>
      </div>
      <Card>
        <h1 ref={headingRef} tabIndex={-1} className="text-xl font-bold outline-none">
          {t('diagnostic.question', { n: run.answers.length + 1 })}
        </h1>
        <p className="mt-1 text-muted">{loc(SKILL_INSTRUCTIONS[item.skill])}</p>
        {passage && (
          <blockquote className="mt-4 rounded-[var(--radius-control)] bg-surface-raised p-4 leading-relaxed" lang="en-US">
            {passage.text}
          </blockquote>
        )}
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <fieldset className="space-y-3">
            <legend className="mb-3 text-xl" lang="en-US">
              {item.question}
            </legend>
            {[...order.map(String), DONT_KNOW].map((value) => (
              <label
                key={value}
                className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border px-4 py-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent ${
                  choice === value ? 'border-accent bg-accent/10' : 'border-border bg-surface-raised hover:border-muted'
                }`}
              >
                <input
                  type="radio"
                  name={`diag-${item.id}`}
                  className="size-5 accent-[var(--color-accent)]"
                  checked={choice === value}
                  onChange={() => setChoice(value)}
                />
                {value === DONT_KNOW ? (
                  <span className="italic text-muted">{t('diagnostic.dontKnow')}</span>
                ) : (
                  <span lang="en-US">{item.choices[Number(value)]}</span>
                )}
              </label>
            ))}
          </fieldset>
          <Button type="submit" className="mt-4 w-full" disabled={choice === null || busy}>
            {t('session.next')}
          </Button>
        </form>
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
