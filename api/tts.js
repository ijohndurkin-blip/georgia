// Vercel serverless function: turns one sentence into speech with OpenAI text-to-speech.
//
// GET /api/tts?v=1&t=<text>  ->  audio/mpeg
//
// The API key lives only on the server, in the Vercel environment variable OPENAI_API_KEY.
// Responses are cached by Vercel's CDN, so each sentence is generated (and paid for) once.
// Optional environment variables: OPENAI_TTS_VOICE (default "sage"), OPENAI_TTS_SPEED (default 1).

const MODEL = 'gpt-4o-mini-tts';
const MAX_CHARS = 600;
const INSTRUCTIONS =
  'You are Sprout, a kind character in a learning game for young children with additional needs. ' +
  'Speak in a standard Southern British English accent. Warm, gentle, cheerful and calm – never over-excited or shouty. ' +
  'Speak slowly with clear pauses between phrases, and pronounce every sound very clearly. Sound patient and encouraging.';

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Use GET' });
  }

  const key = process.env.OPENAI_API_KEY;
  if (!key) return res.status(503).json({ error: 'AI voice is not set up (OPENAI_API_KEY missing)' });

  // Only serve this site's own pages (stops other websites using your credits from a browser).
  const site = req.headers.host;
  const from = req.headers.origin || req.headers.referer || '';
  if (from && site && !from.includes(site)) return res.status(403).json({ error: 'Not allowed' });

  const text = String((req.query && req.query.t) || '').replace(/\s+/g, ' ').trim();
  if (!text) return res.status(400).json({ error: 'No text' });
  if (text.length > MAX_CHARS) return res.status(413).json({ error: 'Text too long' });

  try {
    const r = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        voice: process.env.OPENAI_TTS_VOICE || 'sage',
        input: text,
        instructions: INSTRUCTIONS,
        response_format: 'mp3',
        speed: Number(process.env.OPENAI_TTS_SPEED || 1),
      }),
    });
    if (!r.ok) {
      const detail = await r.text().catch(() => '');
      console.error('OpenAI TTS error', r.status, detail.slice(0, 300));
      return res.status(502).json({ error: 'Voice service error', status: r.status });
    }
    const audio = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', audio.length);
    // Browser keeps it for a day; Vercel's CDN keeps it for a year.
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=31536000, immutable');
    return res.status(200).send(audio);
  } catch (e) {
    console.error('TTS failed', e);
    return res.status(502).json({ error: 'Voice service unavailable' });
  }
};
