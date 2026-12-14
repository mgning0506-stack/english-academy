import { useEffect, useState } from 'react';
import { useSettings } from '../../app/data';
import { updateSettings } from '../../db/repository';
import { useI18n } from '../../i18n/I18nProvider';
import { isSpeechSynthesisSupported, isUsEnglishVoice, loadVoices, pickUsVoice, speak } from '../../services/speech';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { Notice } from '../../ui/Notice';

export function VoiceSection() {
  const { t } = useI18n();
  const settings = useSettings();
  const supported = isSpeechSynthesisSupported();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(null);

  useEffect(() => {
    let alive = true;
    void loadVoices().then((v) => alive && setVoices(v.filter(isUsEnglishVoice)));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Card aria-labelledby="settings-voice">
      <h2 id="settings-voice" className="text-lg font-semibold">
        {t('settings.voice')}
      </h2>
      <div className="mt-4 space-y-4">
        {supported && voices === null && <p className="text-sm text-muted">{t('common.loading')}</p>}
        {!supported && <Notice tone="warning">{t('settings.voiceUnsupported')}</Notice>}
        {supported && voices !== null && voices.length === 0 && <Notice tone="warning">{t('settings.voiceNone')}</Notice>}
        {supported && voices !== null && voices.length > 0 && (
          <>
            <div>
              <label htmlFor="voice" className="mb-2 block font-medium">
                {t('settings.voiceSelect')}
              </label>
              <select
                id="voice"
                value={settings.voiceURI ?? ''}
                onChange={(e) => void updateSettings({ voiceURI: e.target.value || null })}
                className="min-h-11 w-full rounded-[var(--radius-control)] border border-border bg-surface-raised px-3"
              >
                <option value="">{t('settings.voiceAuto')}</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name}
                    {v.localService ? '' : ' (online)'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rate" className="mb-2 block font-medium">
                {t('settings.speechRate')} : {settings.speechRate.toFixed(2)}×
              </label>
              <input
                id="rate"
                type="range"
                min={0.5}
                max={1.5}
                step={0.05}
                value={settings.speechRate}
                onChange={(e) => void updateSettings({ speechRate: Number(e.target.value) })}
                className="h-11 w-full accent-[var(--color-accent)]"
              />
            </div>
            <Button
              variant="secondary"
              onClick={() =>
                speak(t('settings.voiceSample'), pickUsVoice(voices, settings.voiceURI), settings.speechRate)
              }
            >
              <span aria-hidden="true">▶</span> {t('settings.voiceTest')}
            </Button>
            <p className="text-sm text-muted" lang="en-US">
              “{t('settings.voiceSample')}”
            </p>
          </>
        )}
      </div>
    </Card>
  );
}
