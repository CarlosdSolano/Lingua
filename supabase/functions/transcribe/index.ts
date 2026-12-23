import { authorize, cors, json, languages } from '../_shared/http.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    authorize(req);
    const { audio, language } = await req.json();
    if (typeof audio !== 'string' || audio.length > 4000000 || !languages[language]) return json({ error: 'Invalid audio or language' }, 400);
    const binary = atob(audio);
    if (binary.length > 3000000) return json({ error: 'Audio too large' }, 413);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    const form = new FormData();
    form.append('file', new Blob([bytes], { type: 'audio/mp4' }), 'recording.m4a');
    form.append('model', Deno.env.get('OPENAI_STT_MODEL') || 'gpt-4o-mini-transcribe');
    form.append('language', languages[language]);
    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: `Bearer ${Deno.env.get('OPENAI_API_KEY')}` }, body: form });
    if (!response.ok) throw Error('provider');
    const data = await response.json();
    return json({ text: data.text });
  } catch { return json({ error: 'Transcripción no disponible' }, 503); }
});
