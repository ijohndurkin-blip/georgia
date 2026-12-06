// Read-aloud in standard British English using the browser's built-in voices.
// On-device voices are preferred so text is not sent to an online voice service.

let voice = null;
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;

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

export function speak(text, { rate = 0.9 } = {}) {
  if (!synth || !text) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(clean(text));
  if (voice) u.voice = voice;
  u.lang = 'en-GB';
  u.rate = rate;
  u.pitch = 1.05;
  synth.speak(u);
}

export function stopSpeech() { synth?.cancel(); }
export const canSpeak = !!synth;
