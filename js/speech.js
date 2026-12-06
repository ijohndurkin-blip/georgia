// Read-aloud in standard British English.
//
// Two voices:
//  • "ai"     – Sprout's natural AI voice (OpenAI text-to-speech via this site's /api/tts).
//               Children's nicknames are removed before anything is sent.
//  • "device" – the browser's built-in voice, preferring on-device voices (works offline, fully private).
// If the AI voice is unavailable (no internet, not set up), it falls back to the device voice.
import { settings, children } from './store.js';

const TTS_VERSION = '1'; // bump to refresh every cached clip after changing the voice
let voice = null;
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
const audio = typeof Audio !== 'undefined' ? new Audio() : null;
let token = 0;
let aiFailures = 0;

function pickVoice() {
  if (!synth) return;
  const vs = synth.getVoices();
  const gb = vs.filter((v) => /en[-_]GB/i.test(v.lang));
  voice =
    gb.find((v) => v.localService && /female|libby|sonia|serena|kate|martha|hazel/i.test(v.name)) ||
    gb.find((v) => v.localService) ||
    vs.find((v) => v.localService && /^en/i.test(v.lang)) ||
    null;
}
if (synth) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

function clean(text) {
  return String(text)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\p{Extended_Pictographic}|️|‍/gu, '')
    .replace(/_{2,}/g, ' blank ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Remove children's nicknames so no names are ever sent to the voice service. */
function redact(text) {
  let t = text;
  for (const c of children()) {
    const n = c.nickname.trim();
    if (!n) continue;
    const re = new RegExp(`(^|[^\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}])`, 'giu');
    t = t.replace(re, '$1');
  }
  return t.replace(/\s+([!?.,])/g, '$1').replace(/\s+/g, ' ').trim();
}

function deviceSpeak(text, rate) {
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = 'en-GB';
  u.rate = rate;
  u.pitch = 1.05;
  synth.speak(u);
}

export const useAI = () => settings().voice !== 'device' && aiFailures < 3 && !!audio;

export function speak(text, { rate = 0.9 } = {}) {
  if (!text) return;
  const t = clean(text);
  if (!t) return;
  stopSpeech();
  const my = ++token;
  if (!useAI()) { deviceSpeak(t, rate); return; }

  const said = redact(t).slice(0, 600);
  if (!said) { deviceSpeak(t, rate); return; }
  let fellBack = false;
  const fallback = () => {
    if (my !== token || fellBack) return; // a newer sentence has started, or already handled
    fellBack = true;
    aiFailures++;
    deviceSpeak(t, rate);
  };
  audio.onerror = fallback;
  audio.onplaying = () => { aiFailures = 0; };
  audio.src = `/api/tts?v=${TTS_VERSION}&t=${encodeURIComponent(said)}`;
  const p = audio.play();
  if (p && p.catch) p.catch((e) => { if (e && e.name !== 'AbortError') fallback(); });
}

export function stopSpeech() {
  token++;
  synth?.cancel();
  if (audio) {
    audio.onerror = null;
    audio.pause();
  }
}

/** True while Sprout is still talking (so reminders never talk over a question). */
export function isSpeaking() {
  return !!((synth && (synth.speaking || synth.pending)) || (audio && audio.src && !audio.paused && !audio.ended));
}

/** For the teacher settings page: re-enable the AI voice after it was switched off by failures. */
export function resetVoice() { aiFailures = 0; }

export const canSpeak = !!synth || !!audio;
