import { useEffect, useRef, useState } from 'react';
import { createProfile } from '../../db/repository';
import {
  CEFR_LEVELS,
  DAILY_MINUTES_OPTIONS,
  LEARNING_GOALS,
  type CefrLevel,
  type LearningGoal,
  type UiLanguage,
} from '../../db/types';
import { useI18n } from '../../i18n/I18nProvider';
import { Button } from '../../ui/Button';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { Notice } from '../../ui/Notice';

const TOTAL_STEPS = 4;
type LevelChoice = CefrLevel | 'unknown';

export function OnboardingPage({ onLanguageChange }: { onLanguageChange: (l: UiLanguage) => void }) {
  const { t, language } = useI18n();
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState('');
  const [goals, setGoals] = useState<LearningGoal[]>(['conversation']);
  const [dailyMinutes, setDailyMinutes] = useState<number>(30);
  const [level, setLevel] = useState<LevelChoice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Une étape à la fois : on déplace le focus sur le titre pour les lecteurs d'écran.
  useEffect(() => {
    if (step > 0) headingRef.current?.focus();
  }, [step]);

  const finish = async () => {
    setSaving(true);
    setError(null);
    try {
      await createProfile({
        displayName: displayName.trim(),
        goals,
        dailyMinutes,
        uiLanguage: language,
        levelEstimate: level && level !== 'unknown' ? level : null,
        levelSource: level && level !== 'unknown' ? 'self-declared' : 'unknown',
      });
    } catch (e) {
      setError(t('common.error', { message: e instanceof Error ? e.message : String(e) }));
      setSaving(false);
    }
  };

  const canContinue = step !== 1 || goals.length > 0;
  const titles = ['onboarding.welcome.title', 'onboarding.profile.title', 'onboarding.level.title', 'onboarding.data.title'] as const;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 py-8">
      <div className="flex items-center gap-2">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-10" />
        <p className="font-semibold">
          {t('app.name')} <span className="text-muted">— {t('app.tagline')}</span>
        </p>
      </div>

      <p className="mt-8 text-sm text-muted" aria-live="polite">
        {t('onboarding.step', { current: step + 1, total: TOTAL_STEPS })}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-raised" aria-hidden="true">
        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }} />
      </div>

      <h1 ref={headingRef} tabIndex={-1} className="mt-6 text-2xl font-bold tracking-tight outline-none">
        {t(titles[step]!)}
      </h1>

      <div className="mt-4 flex-1 space-y-6">
        {step === 0 && (
          <>
            <p className="text-muted">{t('onboarding.welcome.body')}</p>
            <ChoiceGroup<UiLanguage>
              legend={t('onboarding.language.title')}
              options={[
                { value: 'fr', label: 'Français' },
                { value: 'en', label: 'English (US)' },
              ]}
              value={language}
              onChange={(v) => onLanguageChange(v as UiLanguage)}
            />
            <p className="text-sm text-muted">{t('onboarding.language.body')}</p>
          </>
        )}

        {step === 1 && (
          <>
            <div>
              <label htmlFor="displayName" className="mb-2 block font-medium">
                {t('onboarding.profile.name')}
              </label>
              <input
                id="displayName"
                value={displayName}
                maxLength={80}
                autoComplete="given-name"
                onChange={(e) => setDisplayName(e.target.value)}
                className="min-h-11 w-full rounded-[var(--radius-control)] border border-border bg-surface-raised px-3 text-text placeholder:text-muted"
              />
            </div>
            <ChoiceGroup<LearningGoal>
              legend={t('onboarding.profile.goals')}
              multiple
              options={LEARNING_GOALS.map((g) => ({ value: g, label: t(`goal.${g}`) }))}
              value={goals}
              onChange={(v) => setGoals(v as LearningGoal[])}
            />
            <ChoiceGroup<number>
              legend={t('onboarding.profile.minutes')}
              columns={3}
              options={DAILY_MINUTES_OPTIONS.map((m) => ({ value: m, label: t('common.minutes', { n: m }) }))}
              value={dailyMinutes}
              onChange={(v) => setDailyMinutes(v as number)}
            />
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-muted">{t('onboarding.level.body')}</p>
            <ChoiceGroup<LevelChoice>
              legend={t('onboarding.level.title')}
              columns={1}
              options={[
                ...CEFR_LEVELS.map((l) => ({ value: l as LevelChoice, label: t(`level.${l}`) })),
                { value: 'unknown', label: t('onboarding.level.unknown') },
              ]}
              value={level}
              onChange={(v) => setLevel(v as LevelChoice)}
            />
          </>
        )}

        {step === 3 && (
          <ul className="space-y-3">
            <li>
              <Notice>{t('onboarding.data.local')}</Notice>
            </li>
            <li>
              <Notice tone="warning">{t('onboarding.data.backup')}</Notice>
            </li>
            <li>
              <Notice>{t('onboarding.data.voice')}</Notice>
            </li>
          </ul>
        )}

        {error && (
          <Notice tone="error" role="alert">
            {error}
          </Notice>
        )}
      </div>

      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <Button variant="secondary" onClick={() => setStep((s) => s - 1)} className="flex-1">
            {t('common.back')}
          </Button>
        )}
        {step < TOTAL_STEPS - 1 ? (
          <Button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canContinue || (step === 2 && level === null)}
            className="flex-1"
          >
            {t('common.continue')}
          </Button>
        ) : (
          <Button onClick={() => void finish()} disabled={saving} className="flex-1">
            {t('onboarding.finish')}
          </Button>
        )}
      </div>
    </main>
  );
}
