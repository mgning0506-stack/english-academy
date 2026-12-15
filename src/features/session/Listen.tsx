import { useEffect, useState } from 'react';
import { useSettings } from '../../app/data';
import { useI18n } from '../../i18n/I18nProvider';
import { isSpeechSynthesisSupported, isUsEnglishVoice, loadVoices, pickUsVoice, speak } from '../../services/speech';

/** Vitesse « lentement » : relative à la vitesse choisie dans les paramètres. */
const SLOW_FACTOR = 0.7;

type VoiceState = 'loading' | 'ready' | 'none' | 'unsupported';

let cachedVoices: SpeechSynthesisVoice[] | null = null;

/** Voix en-US disponibles sur l’appareil (chargées une fois par visite). */
function useUsVoices(): { state: VoiceState; voices: SpeechSynthesisVoice[] } {
  const supported = isSpeechSynthesisSupported();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(cachedVoices);
  useEffect(() => {
    if (!supported || cachedVoices) return;
    let alive = true;
    void loadVoices().then((all) => {
      cachedVoices = all.filter(isUsEnglishVoice);
      if (alive) setVoices(cachedVoices);
    });
    return () => {
      alive = false;
    };
  }, [supported]);
  if (!supported) return { state: 'unsupported', voices: [] };
  if (voices === null) return { state: 'loading', voices: [] };
  return { state: voices.length > 0 ? 'ready' : 'none', voices };
}

/**
 * Boutons « Écouter » et « Lentement » pour un texte anglais (voix en-US de l’appareil).
 * Rien n’est simulé : sans synthèse vocale ou sans voix américaine, un message le dit
 * (`explainMissing`) ou rien n’est affiché.
 */
export function Listen({ text, explainMissing = false }: { text: string; explainMissing?: boolean }) {
  const { t } = useI18n();
  const settings = useSettings();
  const { state, voices } = useUsVoices();

  if (state === 'loading') return null;
  if (state !== 'ready')
    return explainMissing ? (
      <p className="text-xs text-muted">{state === 'unsupported' ? t('listen.unsupported') : t('listen.noVoice')}</p>
    ) : null;

  const play = (slow: boolean) =>
    speak(text, pickUsVoice(voices, settings.voiceURI), settings.speechRate * (slow ? SLOW_FACTOR : 1));

  const buttonClass =
    'inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] border border-border bg-surface-raised px-3 text-sm text-accent hover:border-accent';
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={buttonClass} onClick={() => play(false)} aria-label={t('listen.play', { text })}>
        <span aria-hidden="true">▶</span> {t('listen.button')}
      </button>
      <button type="button" className={buttonClass} onClick={() => play(true)} aria-label={t('listen.slow', { text })}>
        <span aria-hidden="true">🐢</span> {t('listen.slowButton')}
      </button>
    </div>
  );
}
