// Negishon page fetcher (Vercel serverless function).
// Browsers can't read other sites directly (CORS), so Negishon asks this
// function to fetch the public HTML of the page being checked.
// GET /api/fetch?url=https://example.co.il

const ALLOWED_ORIGINS = ['https://noyaadivi.github.io', 'http://localhost:5500', 'http://127.0.0.1:5500'];
const MAX_BYTES = 3 * 1024 * 1024; // 3MB is plenty for one HTML page
const TIMEOUT_MS = 15000;

function blockedHost(host) {
  const h = host.toLowerCase().replace(/^\[|\]$/g, '');
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.)/.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(h)) return true;
  if (h === '::1' || h.startsWith('fc') || h.startsWith('fd') || h.startsWith('fe80')) return true;
  return false;
}

export default async function handler(req, res) {
  const origin = req.headers.origin || '';
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0]);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'method' });

  let target;
  try { target = new URL(String(req.query.url || '')); } catch { return res.status(400).json({ error: 'bad url' }); }
  if (!/^https?:$/.test(target.protocol) || blockedHost(target.hostname)) return res.status(400).json({ error: 'url not allowed' });

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(target, {
      signal: ctl.signal,
      redirect: 'follow',
      headers: {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36 Negishon/1.0',
        'accept': 'text/html,application/xhtml+xml',
        'accept-language': 'he,en;q=0.8'
      }
    });
    const type = r.headers.get('content-type') || '';
    if (!/html|xml|text\/plain/i.test(type)) return res.status(415).json({ error: 'not html', status: r.status });
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX_BYTES) return res.status(413).json({ error: 'page too big' });
    // older Hebrew sites still use windows-1255, so decode by the page's own charset
    const head = buf.subarray(0, 2048).toString('latin1');
    const cs = ((type.match(/charset=([\w-]+)/i) || head.match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1] || 'utf-8').toLowerCase();
    let html;
    try { html = new TextDecoder(cs).decode(buf); } catch { html = buf.toString('utf8'); }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('X-Final-Url', r.url);
    res.setHeader('Access-Control-Expose-Headers', 'X-Final-Url');
    res.setHeader('Cache-Control', 's-maxage=300');
    return res.status(r.ok ? 200 : 502).send(html);
  } catch (e) {
    return res.status(504).json({ error: e.name === 'AbortError' ? 'timeout' : 'fetch failed' });
  } finally {
    clearTimeout(timer);
  }
}
