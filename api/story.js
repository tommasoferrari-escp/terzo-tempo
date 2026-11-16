// AI biographer. Works with any OpenAI-compatible chat endpoint (for example a FreeLLMAPI router):
//   LLM_URL      full chat-completions URL   (default: a keyless public endpoint)
//   LLM_API_KEY  bearer token, if the endpoint needs one
//   LLM_MODEL    model name
const URL_ = process.env.LLM_URL || 'https://text.pollinations.ai/openai';
const MODEL = process.env.LLM_MODEL || 'openai';

const RULES = `You are the biographer of a fictional footballer in a career simulation game. Write in English, second person ("you"), past tense, in the voice of a great football writer: concrete, vivid, unsentimental, a little dry.
Hard rules:
- Use ONLY the facts in the JSON. Never invent results, trophies, transfers, numbers or quotes that contradict them.
- Real footballers, managers and presidents named in the JSON may appear, but only in ordinary footballing situations (training, matches, team talks, the dressing room). Never attribute crimes, addictions, affairs, illness or scandal to any real person. The player's own troubles belong to the fictional player and fictional friends only.
- Ground the writing in the season's year: the football, the grounds, the kit, the media and the mood of that era.
- Plain prose only. No headings, no lists, no markdown, no preamble, no word counts.`;

function prompt(b) {
  if (b.kind === 'life') return `Write the story of this footballer's whole life as four short paragraphs: the rise, the peak, the fall or the long goodbye, and the years after football up to the death. Weave in the most telling moments from the timeline. About 260 words.\n\n${JSON.stringify(b)}`;
  return `Write the chapter for this one season as a single paragraph of about 110 words. Lead with what mattered most: the life events if there were any, otherwise the football. Mention the manager and one or two teammates by name if given.\n\n${JSON.stringify(b)}`;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method not allowed' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    if (b.kind !== 'season' && b.kind !== 'life') return res.status(400).json({ error: 'bad request' });
    const body = JSON.stringify(b);
    if (body.length > 14000) return res.status(413).json({ error: 'too large' });
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 50000);
    const headers = { 'content-type': 'application/json' };
    if (process.env.LLM_API_KEY) headers.authorization = `Bearer ${process.env.LLM_API_KEY}`;
    const r = await fetch(URL_, { method: 'POST', headers, signal: ctrl.signal, body: JSON.stringify({ model: MODEL, temperature: 0.9, max_tokens: 1400, messages: [{ role: 'system', content: RULES }, { role: 'user', content: prompt(b) }] }) });
    clearTimeout(t);
    if (!r.ok) return res.status(502).json({ error: 'writer unavailable' });
    const d = await r.json();
    let text = String(d?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').replace(/[*_#`]/g, '').trim();
    if (text.length < 60) return res.status(502).json({ error: 'empty' });
    res.status(200).json({ text: text.slice(0, 2600) });
  } catch (e) {
    res.status(502).json({ error: 'writer unavailable' });
  }
}
