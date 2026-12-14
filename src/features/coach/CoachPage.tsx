import { useEffect, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { isSpeechRecognitionSupported, isSpeechSynthesisSupported, isUsEnglishVoice, loadVoices } from '../../services/speech';
import { Badge } from '../../ui/Badge';
import { Card, CardTitle } from '../../ui/Card';
import { PageHeader } from '../../ui/PageHeader';

export function CoachPage() {
  const { t } = useI18n();
  const [usVoices, setUsVoices] = useState<number | null>(null);
  const tts = isSpeechSynthesisSupported();
  const stt = isSpeechRecognitionSupported();

  useEffect(() => {
    let alive = true;
    void loadVoices().then((voices) => alive && setUsVoices(voices.filter(isUsEnglishVoice).length));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <PageHeader title={t('coach.title')}>
        <p>{t('coach.intro')}</p>
        <div className="mt-3">
          <Badge tone="warning">{t('common.comingPhase', { phase: 5 })}</Badge>
        </div>
      </PageHeader>

      <div className="space-y-4">
        <Card>
          <CardTitle>{t('coach.capabilities')}</CardTitle>
          <ul className="mt-3 space-y-3">
            <Capability label={t('coach.tts')} ok={tts && usVoices !== 0}>
              {tts && usVoices !== null && <span className="text-sm text-muted">{t('coach.ttsVoices', { n: usVoices })}</span>}
            </Capability>
            <Capability label={t('coach.stt')} ok={stt}>
              <span className="text-sm text-muted">{t('coach.sttNote')}</span>
            </Capability>
          </ul>
        </Card>
        <Card>
          <CardTitle>{t('coach.aiMode')}</CardTitle>
          <p className="mt-2 text-muted">{t('coach.aiOffline')}</p>
        </Card>
      </div>
    </>
  );
}

function Capability({ label, ok, children }: { label: string; ok: boolean; children?: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <li className="flex flex-col gap-1 rounded-[var(--radius-control)] bg-surface-raised p-3">
      <div className="flex items-center justify-between gap-2">
        <span>{label}</span>
        <Badge tone={ok ? 'accent' : 'danger'}>
          <span aria-hidden="true">{ok ? '✓ ' : '✕ '}</span>
          {ok ? t('common.available') : t('common.unavailable')}
        </Badge>
      </div>
      {children}
    </li>
  );
}
