import { useState } from 'react';
import { useRequiredProfile, useSettings } from '../../app/data';
import { updateProfile, updateSettings } from '../../db/repository';
import type { UiLanguage } from '../../db/types';
import { useI18n } from '../../i18n/I18nProvider';
import { Card } from '../../ui/Card';
import { ChoiceGroup } from '../../ui/ChoiceGroup';

export function InterfaceSection() {
  const { t } = useI18n();
  const profile = useRequiredProfile();
  const settings = useSettings();
  // État local optimiste : le choix est reflété immédiatement, puis enregistré.
  const [language, setLanguage] = useState<UiLanguage>(profile.uiLanguage);
  return (
    <Card aria-labelledby="settings-interface">
      <h2 id="settings-interface" className="text-lg font-semibold">
        {t('settings.interface')}
      </h2>
      <div className="mt-4 space-y-5">
        <ChoiceGroup<UiLanguage>
          legend={t('settings.uiLanguage')}
          options={[
            { value: 'fr', label: 'Français' },
            { value: 'en', label: 'English (US)' },
          ]}
          value={language}
          onChange={(v) => {
            setLanguage(v as UiLanguage);
            void updateProfile({ uiLanguage: v as UiLanguage });
          }}
        />
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-[var(--color-accent)]"
            checked={settings.reduceMotion}
            onChange={(e) => void updateSettings({ reduceMotion: e.target.checked })}
          />
          <span>
            {t('settings.reduceMotion')}
            <span className="block text-sm text-muted">{t('settings.reduceMotionHint')}</span>
          </span>
        </label>
      </div>
    </Card>
  );
}
