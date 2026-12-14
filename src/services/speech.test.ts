import { describe, expect, it } from 'vitest';
import { isUsEnglishVoice, pickUsVoice } from './speech';

const voice = (voiceURI: string, lang: string, localService = true) =>
  ({ voiceURI, lang, localService, name: voiceURI, default: false }) as SpeechSynthesisVoice;

describe('voice selection', () => {
  const voices = [voice('fr', 'fr-FR'), voice('gb', 'en-GB'), voice('us-remote', 'en-US', false), voice('us-local', 'en_US')];
  it('recognizes en-US voices only', () => {
    expect(voices.filter(isUsEnglishVoice).map((v) => v.voiceURI)).toEqual(['us-remote', 'us-local']);
  });
  it('prefers the saved voice, then a local en-US voice', () => {
    expect(pickUsVoice(voices, 'us-remote')?.voiceURI).toBe('us-remote');
    expect(pickUsVoice(voices, null)?.voiceURI).toBe('us-local');
    expect(pickUsVoice(voices, 'gb')?.voiceURI).toBe('us-local');
  });
  it('returns null without any en-US voice', () => {
    expect(pickUsVoice([voice('fr', 'fr-FR')], null)).toBeNull();
  });
});
