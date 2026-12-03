// Serverless function (Vercel): downloads a public web page so the browser can check it.
// Browsers cannot read other sites directly (CORS), so this tiny proxy fetches the HTML and returns it as JSON.
// Safety: only http/https on ports 80/443, no private or local addresses, max 5 redirects, 12 s timeout, 3 MB cap.
const dns = require('node:dns').promises;
const net = require('node:net');

const MAX_BYTES = 3_000_000;
const UA = 'Mozilla/5.0 (compatible; NegishonBot/1.0; +https://github.com/NoyaAdivi/negishon)';

const privateV4 = (ip) => {
  const [a, b] = ip.split('.').map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
};
const isPrivate = (ip) => {
  if (net.isIPv4(ip)) return privateV4(ip);
  const v = ip.toLowerCase();
  if (v.startsWith('::ffff:')) return net.isIPv4(v.slice(7)) ? privateV4(v.slice(7)) : true;
  return v === '::' || v === '::1' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe80');
};
const fail = (code) => Object.assign(new Error(code), { code });

// NEGISHON_ALLOW_LOCAL=1 is for the automated tests only (they scan the local demo page). Never set it in production.
const allowLocal = process.env.NEGISHON_ALLOW_LOCAL === '1';

async function assertPublic(url) {
  if (allowLocal) return;
  if (!/^https?:$/.test(url.protocol)) throw fail('blocked');
  if (url.port && !['80', '443'].includes(url.port)) throw fail('blocked');
  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (/^localhost$|\.localhost$|\.local$|\.internal$/i.test(host)) throw fail('blocked');
  let addrs;
  try { addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true }); } catch (e) { throw fail('not-found'); }
  if (!addrs.length) throw fail('not-found');
  if (addrs.some((a) => isPrivate(a.address))) throw fail('blocked');
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  const send = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(body));
  };

  let raw = String(new URL(req.url, 'http://local').searchParams.get('url') || '').trim();
  if (!raw) return send(400, { error: 'bad-url' });
  if (/^[a-z][\w+.-]*:\/\//i.test(raw) && !/^https?:\/\//i.test(raw)) return send(400, { error: 'bad-url' });
  if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
  let url;
  try { url = new URL(raw); } catch (e) { return send(400, { error: 'bad-url' }); }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    let r;
    for (let hop = 0; ; hop++) {
      await assertPublic(url);
      r = await fetch(url, {
        redirect: 'manual', signal: ctrl.signal,
        headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'he-IL,he;q=0.9,en;q=0.6' },
      });
      const loc = r.headers.get('location');
      if (r.status >= 300 && r.status < 400 && loc) {
        if (hop >= 5) return send(508, { error: 'redirects' });
        url = new URL(loc, url);
        continue;
      }
      break;
    }
    if (!r.ok) return send(502, { error: 'status', status: r.status });
    const type = r.headers.get('content-type') || '';
    if (type && !/html|xml/i.test(type)) return send(415, { error: 'not-html' });

    const reader = r.body.getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BYTES) { ctrl.abort(); return send(413, { error: 'too-big' }); }
      chunks.push(value);
    }
    const buf = Buffer.concat(chunks);
    let charset = (type.match(/charset=["']?([\w-]+)/i) || [])[1];
    if (!charset) charset = (buf.subarray(0, 4096).toString('latin1').match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1];
    let html;
    try { html = new TextDecoder(charset || 'utf-8').decode(buf); } catch (e) { html = buf.toString('utf8'); }
    return send(200, { url: url.href, html });
  } catch (e) {
    if (e.name === 'AbortError') return send(504, { error: 'timeout' });
    if (e.code === 'blocked') return send(403, { error: 'blocked' });
    if (e.code === 'not-found') return send(404, { error: 'not-found' });
    return send(502, { error: 'fetch' });
  } finally {
    clearTimeout(timer);
  }
};
