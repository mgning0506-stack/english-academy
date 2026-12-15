import { useMemo, useState, type FormEvent } from 'react';
import type { ExerciseDef, FreeProductionExercise, ReorderExercise } from '../../content/types';
import type { AttemptResult } from '../../db/types';
import { checkAnswer, fillCloze } from '../../domain/learning/answers';
import { stableOrder } from '../../domain/learning/shuffle';
import { useI18n } from '../../i18n/I18nProvider';
import { Button } from '../../ui/Button';
import { Notice } from '../../ui/Notice';
import { Listen } from './Listen';

export interface Answered {
  response: string;
  result: AttemptResult;
}

const inputClass =
  'min-h-11 w-full rounded-[var(--radius-control)] border border-border bg-surface-raised px-3 py-2 text-lg text-text';

/**
 * Affiche un exercice, recueille la réponse, puis la correction.
 * `answered` non nul = la réponse est enregistrée (y compris après une reprise) : on affiche la correction.
 */
export function ExerciseView({
  exercise,
  answered,
  retry,
  onSubmit,
  onNext,
  busy,
}: {
  exercise: ExerciseDef;
  answered: Answered | null;
  retry: boolean;
  onSubmit: (response: string, result: AttemptResult) => void;
  onNext: () => void;
  busy: boolean;
}) {
  const { t, loc } = useI18n();
  return (
    <div className="space-y-5" data-exercise-id={exercise.id}>
      <p className="font-medium text-muted">{loc(exercise.instruction)}</p>
      {exercise.type === 'free-production' ? (
        <FreeProduction exercise={exercise} answered={answered} onSubmit={onSubmit} busy={busy} />
      ) : (
        <AutoExercise exercise={exercise} answered={answered} onSubmit={onSubmit} busy={busy} />
      )}
      {answered && <Feedback exercise={exercise} answered={answered} retry={retry} />}
      {answered && (
        <Button className="w-full" onClick={onNext} autoFocus>
          {t('session.next')}
        </Button>
      )}
    </div>
  );
}

function AutoExercise({
  exercise,
  answered,
  onSubmit,
  busy,
}: {
  exercise: Exclude<ExerciseDef, FreeProductionExercise>;
  answered: Answered | null;
  onSubmit: (response: string, result: AttemptResult) => void;
  busy: boolean;
}) {
  const { t } = useI18n();
  const [value, setValue] = useState('');
  const locked = answered !== null || busy;
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (locked || value.trim() === '') return;
    onSubmit(value, checkAnswer(exercise, value).correct ? 'correct' : 'incorrect');
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {exercise.type === 'mcq' && <Mcq exercise={exercise} value={answered?.response ?? value} onChange={setValue} locked={locked} />}
      {exercise.type === 'cloze' && (
        <div className="space-y-2">
          <p className="text-xl leading-relaxed" lang="en-US">
            {exercise.sentence.split('___')[0]}
            <label className="sr-only" htmlFor="cloze-input">
              {t('session.answerLabel')}
            </label>
            <input
              id="cloze-input"
              lang="en-US"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={answered?.response ?? value}
              onChange={(e) => setValue(e.target.value)}
              disabled={locked}
              className="mx-1 inline-block min-h-11 w-40 rounded-[var(--radius-control)] border-b-2 border-accent bg-surface-raised px-2 text-center text-text"
            />
            {exercise.sentence.split('___')[1]}
          </p>
          {exercise.hint && <HintText hint={exercise.hint} />}
        </div>
      )}
      {exercise.type === 'translation' && (
        <div className="space-y-3">
          <p className="text-sm text-muted">{t('session.translateFrom')}</p>
          <p className="text-xl font-medium" lang="fr">
            {exercise.source}
          </p>
          <label htmlFor="translation-input" className="block text-sm text-muted">
            {t('session.answerLabel')}
          </label>
          <input
            id="translation-input"
            lang="en-US"
            autoComplete="off"
            spellCheck={false}
            value={answered?.response ?? value}
            onChange={(e) => setValue(e.target.value)}
            disabled={locked}
            className={inputClass}
          />
        </div>
      )}
      {exercise.type === 'reorder' && (
        <Reorder exercise={exercise} answer={answered?.response ?? value} onChange={setValue} locked={locked} />
      )}
      {!answered && (
        <Button type="submit" className="w-full" disabled={locked || value.trim() === ''}>
          {t('session.check')}
        </Button>
      )}
    </form>
  );
}

function HintText({ hint }: { hint: { fr: string; en: string } }) {
  const { loc } = useI18n();
  return <p className="text-sm text-muted">{loc(hint)}</p>;
}

function Mcq({
  exercise,
  value,
  onChange,
  locked,
}: {
  exercise: Extract<ExerciseDef, { type: 'mcq' }>;
  value: string;
  onChange: (v: string) => void;
  locked: boolean;
}) {
  const order = useMemo(() => stableOrder(exercise.id, exercise.choices.length), [exercise]);
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 text-xl" lang="en-US">
        {exercise.question}
      </legend>
      {order.map((index) => (
        <label
          key={index}
          className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-[var(--radius-control)] border px-4 py-2 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-accent ${
            value === String(index) ? 'border-accent bg-accent/10' : 'border-border bg-surface-raised'
          } ${locked ? 'cursor-default' : 'hover:border-muted'}`}
        >
          <input
            type="radio"
            name={`mcq-${exercise.id}`}
            className="size-5 accent-[var(--color-accent)]"
            checked={value === String(index)}
            disabled={locked}
            onChange={() => onChange(String(index))}
          />
          <span lang="en-US">{exercise.choices[index]}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Reorder({
  exercise,
  answer,
  onChange,
  locked,
}: {
  exercise: ReorderExercise;
  answer: string;
  onChange: (v: string) => void;
  locked: boolean;
}) {
  const { t } = useI18n();
  // Indices des mots choisis, dans l’ordre (reconstitués depuis la réponse si elle est déjà enregistrée).
  const [picked, setPicked] = useState<number[]>([]);
  const chosen = locked && answer ? null : picked;
  const update = (next: number[]) => {
    setPicked(next);
    onChange(next.map((i) => exercise.tokens[i]).join(' '));
  };
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-sm text-muted" id={`reorder-answer-${exercise.id}`}>
          {t('session.reorderAnswer')}
        </p>
        <div
          aria-labelledby={`reorder-answer-${exercise.id}`}
          className="flex min-h-14 flex-wrap items-center gap-2 rounded-[var(--radius-control)] border-2 border-dashed border-border p-2"
          lang="en-US"
        >
          {chosen === null ? (
            <span className="px-2 text-lg">{answer}</span>
          ) : (
            chosen.map((tokenIndex, position) => (
              <button
                type="button"
                key={`${tokenIndex}-${position}`}
                disabled={locked}
                onClick={() => update(chosen.filter((_, p) => p !== position))}
                className="min-h-11 rounded-[var(--radius-control)] bg-accent/15 px-3 text-lg text-accent"
              >
                {exercise.tokens[tokenIndex]}
              </button>
            ))
          )}
        </div>
      </div>
      {!locked && (
        <div>
          <p className="mb-2 text-sm text-muted">{t('session.reorderWords')}</p>
          <div className="flex flex-wrap gap-2" lang="en-US">
            {exercise.tokens.map((token, index) =>
              picked.includes(index) ? null : (
                <button
                  type="button"
                  key={index}
                  onClick={() => update([...picked, index])}
                  className="min-h-11 rounded-[var(--radius-control)] border border-border bg-surface-raised px-3 text-lg hover:border-accent"
                >
                  {token}
                </button>
              ),
            )}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{t('session.reorderHint')}</p>
            {picked.length > 0 && (
              <Button variant="ghost" onClick={() => update([])}>
                {t('session.reorderClear')}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FreeProduction({
  exercise,
  answered,
  onSubmit,
  busy,
}: {
  exercise: FreeProductionExercise;
  answered: Answered | null;
  onSubmit: (response: string, result: AttemptResult) => void;
  busy: boolean;
}) {
  const { t, loc } = useI18n();
  const [text, setText] = useState('');
  const [revealed, setRevealed] = useState(false);
  const showModel = revealed || answered !== null;
  return (
    <div className="space-y-4">
      <label htmlFor="free-text" className="block text-sm text-muted">
        {t('session.freeWrite')}
      </label>
      <textarea
        id="free-text"
        lang="en-US"
        rows={5}
        value={answered?.response ?? text}
        onChange={(e) => setText(e.target.value)}
        disabled={showModel}
        className={`${inputClass} resize-y`}
      />
      {!showModel && (
        <Button className="w-full" variant="secondary" disabled={text.trim().length < 3} onClick={() => setRevealed(true)}>
          {t('session.freeReveal')}
        </Button>
      )}
      {showModel && (
        <div className="space-y-3 rounded-[var(--radius-control)] bg-surface-raised p-4">
          <p className="text-sm text-muted">{t('session.freeModel')}</p>
          <p className="whitespace-pre-line text-lg" lang="en-US">
            {exercise.model}
          </p>
          <Listen text={exercise.model} explainMissing />
          <p className="pt-2 text-sm text-muted">{t('session.freeChecklist')}</p>
          <ul className="list-disc space-y-1 pl-5">
            {exercise.checklist.map((item) => (
              <li key={item.fr}>{loc(item)}</li>
            ))}
          </ul>
          <p className="text-xs text-muted">{t('session.freeNote')}</p>
        </div>
      )}
      {showModel && !answered && (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" disabled={busy} onClick={() => onSubmit(text, 'self-assessed-review')}>
            {t('session.freeReview')}
          </Button>
          <Button disabled={busy} onClick={() => onSubmit(text, 'self-assessed-ok')}>
            {t('session.freeOk')}
          </Button>
        </div>
      )}
    </div>
  );
}

function Feedback({ exercise, answered, retry }: { exercise: ExerciseDef; answered: Answered; retry: boolean }) {
  const { t, loc } = useI18n();
  if (exercise.type === 'free-production') {
    return (
      <Notice tone="info" role="status">
        <p>{answered.result === 'self-assessed-ok' ? t('session.freeSaved.ok') : t('session.freeSaved.review')}</p>
        <p className="mt-1 text-muted">{loc(exercise.explanation)}</p>
      </Notice>
    );
  }
  const correct = answered.result === 'correct';
  const expected =
    exercise.type === 'mcq'
      ? (exercise.choices[exercise.answer] ?? '')
      : exercise.type === 'cloze'
        ? fillCloze(exercise.sentence, exercise.accepted[0] ?? '')
        : (exercise.accepted[0] ?? '');
  const given = exercise.type === 'mcq' ? (exercise.choices[Number(answered.response)] ?? '') : answered.response;
  return (
    <Notice tone={correct ? 'success' : 'error'} role="status">
      <p className="font-semibold">{correct ? t('session.correct') : t('session.incorrect')}</p>
      {!correct && (
        <>
          <p className="mt-1">
            {t('session.yourAnswer', { answer: '' })}
            <span lang="en-US" className="line-through decoration-danger">
              {given}
            </span>
          </p>
          <p className="mt-1">
            {t('session.expected', { answer: '' })}
            <strong lang="en-US">{expected}</strong>
          </p>
        </>
      )}
      <p className="mt-2 text-muted">{loc(exercise.explanation)}</p>
      {!correct && !retry && <p className="mt-2 text-sm">{t('session.retryLater')}</p>}
      <ListenBlock text={expected} />
    </Notice>
  );
}

/** Prononciation de la bonne réponse complète, proposée seulement après la correction (sinon elle la dévoilerait). */
function ListenBlock({ text }: { text: string }) {
  const { t } = useI18n();
  return (
    <div className="mt-3 space-y-2 border-t border-border/50 pt-3">
      <p className="text-sm text-muted">
        {t('listen.heading')} : <span lang="en-US">{text}</span>
      </p>
      <Listen text={text} explainMissing />
    </div>
  );
}
