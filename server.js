// Local server for development: serves the site and the /api/fetch function. No packages needed, just Node 18+.
// Run: node server.js   then open http://localhost:5180
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const api = require('./api/fetch.js');

const PORT = process.env.PORT || 5180;
const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
};

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://local');
  if (u.pathname === '/api/fetch') return api(req, res);
  const rel = path.normalize(decodeURIComponent(u.pathname)).replace(/^[/\\]+/, '') || 'index.html';
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.statusCode = 403; return res.end('Forbidden'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.statusCode = 404; return res.end('Not found'); }
    res.setHeader('Content-Type', TYPES[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
}).listen(PORT, () => console.log('Negishon is running at http://localhost:' + PORT));
