import { useState } from 'react';
import { useRequiredProfile } from '../../app/data';
import { updateProfile } from '../../db/repository';
import { CEFR_LEVELS, DAILY_MINUTES_OPTIONS, LEARNING_GOALS, type CefrLevel, type LearningGoal } from '../../db/types';
import { useI18n } from '../../i18n/I18nProvider';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { ChoiceGroup } from '../../ui/ChoiceGroup';

type LevelChoice = CefrLevel | 'unknown';

export function ProfileSection() {
  const { t } = useI18n();
  const profile = useRequiredProfile();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [goals, setGoals] = useState<LearningGoal[]>(profile.goals);
  const [dailyMinutes, setDailyMinutes] = useState(profile.dailyMinutes);
  const [level, setLevel] = useState<LevelChoice>(profile.levelEstimate ?? 'unknown');
  const [status, setStatus] = useState<'idle' | 'saved'>('idle');

  const levelChanged = level !== (profile.levelEstimate ?? 'unknown');

  const save = async () => {
    await updateProfile({
      displayName: displayName.trim(),
      goals,
      dailyMinutes,
      // Modifier le niveau à la main le marque comme estimation personnelle (jamais « validé »).
      ...(levelChanged
        ? { levelEstimate: level === 'unknown' ? null : level, levelSource: level === 'unknown' ? 'unknown' : 'self-declared' }
        : {}),
    });
    setStatus('saved');
  };

  return (
    <Card aria-labelledby="settings-profile">
      <h2 id="settings-profile" className="text-lg font-semibold">
        {t('settings.profile')}
      </h2>
      <form
        className="mt-4 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        onChange={() => setStatus('idle')}
      >
        <div>
          <label htmlFor="settings-name" className="mb-2 block font-medium">
            {t('onboarding.profile.name')}
          </label>
          <input
            id="settings-name"
            value={displayName}
            maxLength={80}
            onChange={(e) => setDisplayName(e.target.value)}
            className="min-h-11 w-full rounded-[var(--radius-control)] border border-border bg-surface-raised px-3"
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
        <div>
          <label htmlFor="settings-level" className="mb-2 block font-medium">
            {t('onboarding.level.title')}
          </label>
          <select
            id="settings-level"
            value={level}
            onChange={(e) => setLevel(e.target.value as LevelChoice)}
            className="min-h-11 w-full rounded-[var(--radius-control)] border border-border bg-surface-raised px-3"
          >
            {CEFR_LEVELS.map((l) => (
              <option key={l} value={l}>
                {t(`level.${l}`)}
              </option>
            ))}
            <option value="unknown">{t('onboarding.level.unknown')}</option>
          </select>
          <p className="mt-1 text-sm text-muted">
            {t(`level.source.${levelChanged ? (level === 'unknown' ? 'unknown' : 'self-declared') : profile.levelSource}`)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={goals.length === 0}>
            {t('common.save')}
          </Button>
          <span role="status" className="text-sm text-accent">
            {status === 'saved' && <>✓ {t('common.saved')}</>}
          </span>
        </div>
      </form>
    </Card>
  );
}

