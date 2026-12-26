/* Negishon: check a website against the Israeli accessibility standard (SI 5568, WCAG 2.0 AA)
   and get a clear Hebrew report of what fails and how to fix it. The page is rendered in a
   sandboxed frame (no scripts run) and rules.js checks it in the browser. */
(() => {
  'use strict';
  const K = () => window.Core;
  const N = () => window.Negishon;
  // Our own fetcher on Vercel comes first (api/fetch.js in this repo); allorigins is only a backup
  const OWN_PROXY = 'https://negishon.vercel.app/api/fetch';
  const PROXIES = [
    { url: u => `${OWN_PROXY}?url=${encodeURIComponent(u)}` },
    { url: u => `https://api.allorigins.win/get?url=${encodeURIComponent(u)}`, json: true }
  ];
  const EN_T = { statement: 'No accessibility statement', 'img-alt': 'Images without alt text', 'img-alt-quality': 'Alt text that says nothing', 'form-label': 'Form fields without a label', 'button-name': 'Buttons without a name', 'link-name': 'Empty links', 'link-vague': 'Links that are too vague', contrast: 'Color contrast too low', zoom: 'Zoom is blocked on phones', title: 'The page has no title', headings: 'No headings on the page', 'heading-order': 'Broken heading order', lang: 'Page language not set right', dir: 'Hebrew page without right to left', skip: 'No way to skip the menu', tabindex: 'Positive tabindex breaks keyboard order', focus: 'Focus outline was removed', 'iframe-title': 'Frames without a title', captions: 'Videos without captions', autoplay: 'Sound that plays by itself', moving: 'Moving or blinking text without a stop', refresh: 'The page refreshes or redirects by itself', 'dup-id': 'Duplicate ids', tables: 'Data tables without headers' };
  const SEV_EN = { critical: 'Critical', serious: 'Serious', moderate: 'Moderate', minor: 'Minor' };
  let reports = [], cur = null, mode = 'url', fCat = 'fail', busy = false, pages = {}, eye = 'none', lit = null, loadingPage = false;
  const save = () => K().store.set('reports', reports.slice(0, 12));
  // how people with different eyes see the page (color matrices by Machado 2009, full strength)
  const EYES = { none: ['👁️', 'רגיל', 'As is', ''], deutan: ['🟢', 'עיוורון לירוק', 'No green', '0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0'], protan: ['🔴', 'עיוורון לאדום', 'No red', '0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0'], tritan: ['🔵', 'עיוורון לכחול', 'No blue', '1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0'], mono: ['⚫', 'בלי צבעים', 'No colors', '0.213 0.715 0.072 0 0 0.213 0.715 0.072 0 0 0.213 0.715 0.072 0 0 0 0 0 1 0'], blur: ['🌫️', 'ראייה מטושטשת', 'Blurry', 'blur(2.4px)'], cataract: ['☁️', 'קטרקט', 'Cataract', 'blur(1.6px) contrast(.62) brightness(1.18) sepia(.35)'], tunnel: ['🔦', 'שדה ראייה צר', 'Tunnel', 'tunnel'], sun: ['☀️', 'מסך בשמש', 'In the sun', 'contrast(.45) brightness(1.5)'] };
  const title = r => K().EN() ? (EN_T[r.id] || r.title) : r.title;
  const sevName = s => K().L(N().SEV[s].he, SEV_EN[s]);
  const catName = c => K().EN() ? ({ law: 'Legal', images: 'Images & media', forms: 'Forms & buttons', color: 'Color & contrast', structure: 'Structure', nav: 'Navigation & keyboard', lang: 'Language & direction' }[c]) : N().CATS[c].he;

  /* ---------- running a check ---------- */
  async function fetchHtml(url) {
    let last;
    for (const p of PROXIES) {
      try {
        const r = await fetch(p.url(url), { signal: AbortSignal.timeout(20000) });
        if (r.ok) {
          let t = await r.text();
          if (p.json) { try { t = JSON.parse(t).contents || ''; } catch { t = ''; } }
          if (/<html|<body|<div|<head/i.test(t)) return t;
        }
        last = new Error('HTTP ' + r.status);
      } catch (e) { last = e; }
    }
    throw last || new Error('fetch');
  }
  function render(html, base) {
    return new Promise((ok, no) => {
      const fr = document.createElement('iframe');
      fr.setAttribute('sandbox', 'allow-same-origin'); fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
      fr.className = 'audit-frame';
      let src = html;
      if (base) src = /<head[^>]*>/i.test(src) ? src.replace(/<head[^>]*>/i, m => `${m}<base href="${base.replace(/"/g, '&quot;')}">`) : `<base href="${base.replace(/"/g, '&quot;')}">` + src;
      fr.srcdoc = src;
      const t = setTimeout(() => no(new Error('timeout')), 25000);
      fr.onload = () => setTimeout(() => { clearTimeout(t); ok(fr); }, 900);
      document.body.append(fr);
    });
  }
  async function run(src) {
    const { L, toast, progressSheet, setProg, closeSheet, go } = K();
    if (busy) return; busy = true;
    progressSheet(src.url ? L('מביאים את העמוד...', 'Getting the page...') : L('מכינים את העמוד...', 'Preparing the page...'));
    let fr;
    try {
      let html = src.html;
      if (src.url) { setProg(.2); html = await fetchHtml(src.url); }
      setProg(.5, L('בודקים 24 כללים של התקן...', 'Checking 24 rules of the standard...'));
      fr = await render(html, src.url || '');
      const res = N().audit(fr.contentDocument, fr.contentWindow, { url: src.url || '' });
      setProg(1);
      const snapshot = '<!doctype html>' + fr.contentDocument.documentElement.outerHTML;
      const rep = { id: K().uid(), at: Date.now(), url: src.url || '', name: src.name || res.meta.title || src.url || L('קוד שהודבק', 'Pasted code'), score: res.score, verdict: res.verdict.key, counts: res.counts, meta: res.meta,
        results: res.results.map(r => ({ ...r, items: r.items.slice(0, 12) })) };
      reports.unshift(rep); save(); cur = rep; fCat = 'fail'; pages[rep.id] = snapshot; eye = 'none'; lit = null;
      const kept = Object.keys(pages); if (kept.length > 4) delete pages[kept[0]];
      closeSheet(); go('report');
      if (rep.score >= 90) K().confetti(innerWidth / 2, 220, 80);
    } catch (e) {
      console.warn(e); closeSheet();
      setTimeout(() => K().sheet(() => `<h2 id="sheet-title">😕 ${L('לא הצלחנו לבדוק את העמוד', 'Could not check the page')}</h2>
        <p>${src.url ? L('יש אתרים שחוסמים קריאה מבחוץ. אפשר לפתוח את האתר, ללחוץ Ctrl+U, להעתיק את כל הקוד ולהדביק אותו בלשונית "הדבקת קוד".', 'Some sites block outside reading. Open the site, press Ctrl+U, copy all the code and paste it in the "Paste code" tab.') : L('הקוד לא נראה כמו עמוד HTML.', 'The code does not look like an HTML page.')}</p>
        <div class="actions"><button class="btn primary" data-act="mode-paste">📋 ${L('להדבקת קוד', 'Paste code instead')}</button><button class="btn soft" data-act="close">${L('סגירה', 'Close')}</button></div>`), 250);
    } finally { busy = false; fr && fr.remove(); }
  }

  /* ---------- see the page through other eyes, and find each problem on it ---------- */
  function eyesHtml() {
    const { L, esc } = K(), has = pages[cur.id], can = has || cur.url;
    if (!can) return '';
    const e = EYES[eye], f = !e[3] || e[3] === 'tunnel' ? 'none' : /^[\d-]/.test(e[3]) ? `url(#eye-${eye})` : e[3];
    return `<section class="card eyes" id="eyes"><div class="card-h"><h2>👓 ${L('לראות את האתר בעיניים אחרות', 'See the site through other eyes')}</h2></div>
      ${has ? `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(EYES).filter(([, v]) => /^[\d-]/.test(v[3])).map(([k, v]) => `<filter id="eye-${k}" color-interpolation-filters="linearRGB"><feColorMatrix type="matrix" values="${v[3]}"/></filter>`).join('')}</svg>
        ${K().chips('eye', Object.entries(EYES).map(([k, v]) => [k, `${v[0]} ${L(v[1], v[2])}`]), eye, 'scroll')}
        <div class="eye-v ${eye === 'tunnel' ? 'tun' : ''}" style="--f:${f}"><iframe id="eye-f" sandbox="allow-same-origin" title="${L('העמוד שנבדק', 'The checked page')}: ${esc(cur.name)}" tabindex="-1"></iframe></div>
        <p class="tag-tip" id="lit-t" role="status">${lit ? `📍 ${esc(lit.t)}` : L('אפשר לגלול בתוך העמוד. בכל בעיה למטה יש כפתור שמראה בדיוק איפה היא.', 'You can scroll the page. Every issue below has a button that shows exactly where it is.')}</p>`
      : `<p class="muted" style="margin:0 0 12px">${L('מביאים את העמוד שוב כדי להציג אותו.', 'The page is fetched again to show it.')}</p><button class="btn soft" data-act="recheck">👓 ${L('להביא את העמוד', 'Get the page')}</button>`}</section>`;
  }
  // a computer shows the desktop version of the page scaled down, a phone shows the phone version
  function sizeEye(f) { const b = f.parentElement, w = b.clientWidth < 620 ? 400 : 1180, z = Math.min(1, b.clientWidth / w); f.style.width = Math.max(b.clientWidth, w) + 'px'; f.style.height = b.clientHeight / z + 'px'; f.style.transform = `scale(${z})`; }
  function mountEyes(root) {
    const fr = root.querySelector('#eye-f'); if (!fr || !pages[cur.id]) return;
    const box = fr.parentElement, fit = () => sizeEye(fr);
    fit(); fr.onload = () => { const d = fr.contentDocument; d.addEventListener('click', e => e.preventDefault(), true); const s = d.createElement('style'); s.textContent = '.ngs-lit{outline:5px solid #7c6cf0!important;outline-offset:4px!important;box-shadow:0 0 0 12px rgba(124,108,240,.28)!important;scroll-margin:120px}'; d.head && d.head.append(s); if (lit) point(); };
    fr.srcdoc = pages[cur.id].replace(/<script\b[\s\S]*?<\/script>/gi, '');
    if (!mountEyes.on) { mountEyes.on = 1; addEventListener('resize', () => { const f = document.getElementById('eye-f'); f && sizeEye(f); }); }
  }
  function point() {
    const { L } = K(), d = document.getElementById('eye-f')?.contentDocument; if (!d || !lit) return;
    d.querySelectorAll('.ngs-lit').forEach(x => x.classList.remove('ngs-lit'));
    const el = d.querySelector(`[data-ngs="${lit.id}"]`), t = document.getElementById('lit-t'), seen = el && el.getClientRects().length;
    if (el) { el.classList.add('ngs-lit'); el.scrollIntoView({ block: 'center' }); }
    if (t) t.textContent = seen ? `📍 ${lit.t}` : L('📍 הרכיב הזה לא נראה על המסך (למשל כי הוא ריק), אבל קורא מסך כן מגיע אליו', '📍 This element is not visible (it may be empty), but a screen reader still reaches it');
  }
  /* what to fix first: the issues that take the most points */
  function firstFixes() {
    const { L, esc } = K(), W = N().SEV, bad = cur.results.filter(r => r.status === 'fail').sort((a, b) => W[b.sev].w - W[a.sev].w || (b.count || 0) - (a.count || 0)); if (!bad.length) return '';
    // the same formula rules.js uses for the score
    const pen = r => W[r.sev].w * (1 + Math.min(Math.log2(Math.max(1, r.count || 1)), 3) * .35), top = bad.slice().sort((x, z) => pen(z) - pen(x)).slice(0, 3), after = Math.round(100 * Math.exp(-bad.filter(r => !top.includes(r)).reduce((x, r) => x + pen(r), 0) / 60));
    return `<section class="card first"><div class="card-h"><h2>🚀 ${L(top.length === 1 ? 'מתקנים את זה קודם' : 'מתחילים מאלה', 'Start with these')}</h2><span class="up"><bdi>${cur.score}</bdi> ${L('←', '→')} <b><bdi>${after}</bdi></b></span></div>
      <ol>${top.map((r, i) => `<li><button data-act="to-rule" data-r="${r.id}"><i aria-hidden="true">${i + 1}</i><span><b>${esc(title(r))}</b><small>${sevName(r.sev)}${r.count ? ` · ${L(r.count === 1 ? 'מקום אחד' : `${r.count} מקומות`, r.count === 1 ? '1 place' : `${r.count} places`)}` : ''}</small></span></button></li>`).join('')}</ol></section>`;
  }
  const before = r => reports.slice(reports.indexOf(r) + 1).find(x => (r.url && x.url === r.url) || (!r.url && !x.url && x.name === r.name));
  function delta() {
    const { L, esc } = K(), old = before(cur); if (!old) return ''; const d = cur.score - old.score, was = new Set(old.results.filter(r => r.status === 'fail').map(r => r.id)), now = new Set(cur.results.filter(r => r.status === 'fail').map(r => r.id)), done = cur.results.filter(r => was.has(r.id) && !now.has(r.id));
    return `<p class="delta ${d > 0 ? 'up' : ''}">${d > 0 ? `📈 ${L(`הציון עלה ב־${d} מאז הבדיקה הקודמת`, `Up ${d} points since the last check`)}` : d < 0 ? `📉 ${L(`הציון ירד ב־${-d} מאז הבדיקה הקודמת`, `Down ${-d} points since the last check`)}` : `➖ ${L('אותו ציון כמו בבדיקה הקודמת', 'Same score as the last check')}`}${done.length ? ` · ✅ ${L('תוקן', 'Fixed')}: ${done.slice(0, 4).map(r => esc(title(r))).join(', ')}` : ''}</p>`;
  }

  /* ---------- contrast checker ---------- */
  let c1 = '#8a84b8', c2 = '#ffffff';
  const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  // the closest shade of the same text color that passes 4.5
  function better(fg, bg) {
    if (ratio(fg, bg) >= 4.5) return fg; const to = lum(bg) > .18 ? 0 : 255, c = rgb(fg);
    for (let t = .02; t <= 1; t += .02) { const h = '#' + c.map(v => Math.round(v + (to - v) * t).toString(16).padStart(2, '0')).join(''); if (ratio(h, bg) >= 4.5) return h; } return to ? '#ffffff' : '#000000';
  }
  function contrastHtml() {
    const { L } = K(), r = ratio(c1, c2), b = better(c1, c2), row = (n, need, t) => `<li class="${r >= need ? 'ok' : 'no'}"><span aria-hidden="true">${r >= need ? '✓' : '✕'}</span> ${t} <small>${need}:1</small></li>`;
    return `<div class="cc-p" style="color:${c1};background:${c2}"><b>${L('ככה זה נראה', 'This is how it looks')}</b><span>${L('טקסט קטן בצבעים שבחרת, כמו פסקה רגילה באתר.', 'Small text in your colors, like a normal paragraph on a site.')}</span></div>
      <div class="cc-r"><b class="big-n"><bdi dir="ltr">${r.toFixed(2)}:1</bdi></b><ul>${row('t', 4.5, L('טקסט רגיל', 'Normal text'))}${row('b', 3, L('כותרת גדולה וכפתורים', 'Large titles and buttons'))}</ul></div>
      ${b !== c1 ? `<button type="button" class="btn soft" data-act="cc-fix" data-c="${b}"><i class="cc-d" style="background:${b}" aria-hidden="true"></i> ${L('לתקן לגוון הקרוב שעובר', 'Use the closest shade that passes')} <bdi dir="ltr">${b}</bdi></button>` : `<p class="note">🎉 ${L('הצבעים האלה עומדים בתקן.', 'These colors meet the standard.')}</p>`}`;
  }

  /* ---------- views ---------- */
  const scoreRing = (s, big) => `<div class="ring ${big ? 'big' : ''}" style="--p:${s}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bgc" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42"/></svg><b>${s}</b></div>`;
  const home = {
    body() {
      const { L, esc, chips } = K(), last = reports[0];
      return `<section class="hello"><p class="date">${L('לפי התקן הישראלי ת״י 5568', 'By the Israeli standard SI 5568')}</p>
        <h1>${L('האתר שלך נגיש?', 'Is your site accessible?')} <span class="wave">♿</span></h1><p class="sub">${L('בדיקה של 24 כללים ודוח בעברית: מה לא עומד בתקן ואיך מתקנים', '24 rules and a clear report: what fails the standard and how to fix it')}</p><img src="logo.svg" alt="" class="hello-art" width="96" height="96"></section>
        <section class="card chk-card">${chips('mode', [['url', `🌐 ${L('כתובת אתר', 'Website address')}`], ['paste', `📋 ${L('הדבקת קוד', 'Paste code')}`], ['file', `📄 ${L('קובץ HTML', 'HTML file')}`]], mode)}
          ${mode === 'url' ? `<form class="add-bar" data-form="url" style="position:static;margin:12px 0 0"><input type="url" name="url" dir="ltr" required aria-label="${L('כתובת האתר', 'Website address')}" placeholder="https://example.co.il"><button class="btn primary">${L('בדיקה', 'Check')} 🔍</button></form>`
          : mode === 'paste' ? `<form class="form" data-form="paste" style="margin-top:12px"><textarea name="html" dir="ltr" required rows="7" aria-label="${L('קוד HTML', 'HTML code')}" placeholder="<!doctype html>..."></textarea><button class="btn primary wide">${L('בדיקת הקוד', 'Check the code')} 🔍</button></form>`
          : `<label class="drop" style="margin-top:12px"><span class="big" aria-hidden="true">📄</span><b>${L('בוחרים קובץ HTML', 'Choose an HTML file')}</b><small>.html · .htm</small><input type="file" id="hf" accept=".html,.htm,text/html" class="sr"></label>`}
          <p class="tag-tip" style="margin:12px 0 0">🧪 ${L('רוצים לראות דוח אמיתי?', 'Want to see a real report?')} <button class="link-btn" data-act="demo">${L('בדיקת אתר לדוגמה', 'Check a demo site')}</button></p></section>
        ${last ? `<div class="stats"><button class="stat ring-card" data-act="open" data-id="${last.id}" aria-label="${L(`ציון אחרון ${last.score} מתוך 100`, `Last score ${last.score} of 100`)}">${scoreRing(last.score)}<span class="l">${esc(last.name).slice(0, 40)}</span></button>
          <button class="stat s-shop" data-act="open" data-id="${last.id}"><span class="n">🔴 ${last.counts.critical + last.counts.serious}</span><span class="l">${L('בעיות חמורות', 'Serious issues')}</span></button>
          <button class="stat s-pts" data-go="history"><span class="n">📚 ${reports.length}</span><span class="l">${L('בדיקות שמורות', 'Saved checks')}</span></button></div>` : ''}
        <section class="features">${[['⚖️', L('חובה בחוק', 'Required by law'), L('כל אתר של עסק בישראל', 'Every business site in Israel')], ['🎨', L('ניגודיות אמיתית', 'Real contrast'), L('נמדדת על העמוד המרונדר', 'Measured on the rendered page')], ['🛠️', L('איך לתקן', 'How to fix'), L('דוגמת קוד לפני ואחרי', 'Code before and after')], ['🔒', L('פרטי', 'Private'), L('בלי הרשמה ובלי שרת', 'No sign up, no server')]].map(([e, t, d], i) => `<button class="feat" style="--i:${i}" data-go="learn"><span class="fe">${e}</span><b>${t}</b><small>${d}</small></button>`).join('')}</section>`;
    },
    after(root) { const f = root.querySelector('#hf'); if (f && !f.dataset.on) { f.dataset.on = 1; f.onchange = async () => { const file = f.files[0]; if (file) run({ html: await file.text(), name: file.name }); f.value = ''; }; } }
  };
  const report = {
    body() {
      const { L, esc, chips, empty } = K();
      if (!cur) return `<div class="page-h"><h1>📋 ${L('דוח', 'Report')}</h1></div>` + empty('📋', L('עוד אין דוח. בודקים אתר בדף הבית.', 'No report yet. Check a site on the home page.'), `<button class="btn primary" data-go="home">🔍 ${L('לבדיקה', 'To a check')}</button> <button class="btn soft" data-act="demo">🧪 ${L('אתר לדוגמה', 'Demo site')}</button>`);
      const R = cur.results, cnt = s => R.filter(r => r.status === s).length;
      const list = R.filter(r => fCat === 'all' || r.status === fCat || r.cat === fCat).sort((a, b) => ['fail', 'review', 'pass', 'na'].indexOf(a.status) - ['fail', 'review', 'pass', 'na'].indexOf(b.status) || N().SEV[b.sev].w - N().SEV[a.sev].w);
      const vText = { fail: L('לא עומד בתקן', 'Does not meet the standard'), close: L('קרוב, עוד כמה תיקונים', 'Close, a few more fixes'), pass: L('עבר את הבדיקות האוטומטיות', 'Passed the automatic checks') }[cur.verdict];
      return `<div class="page-h"><h1>📋 ${L('הדוח', 'The report')}</h1><div class="page-btns"><button class="btn soft" data-act="print-report" style="min-height:42px;padding:0 14px">🖨️<span class="bt"> ${L('PDF / הדפסה', 'PDF / Print')}</span></button><button class="btn soft" data-act="download" style="min-height:42px;padding:0 14px">💾<span class="bt"> ${L('הורדה', 'Download')}</span></button>${cur.url ? `<button class="btn soft" data-act="recheck" style="min-height:42px;padding:0 14px">↻<span class="bt"> ${L('שוב', 'Again')}</span></button>` : ''}</div></div>
        <section class="card verdict v-${cur.verdict}"><div class="row">${scoreRing(cur.score, true)}<div class="grow"><span class="pill ${cur.verdict === 'pass' ? 'mint' : cur.verdict === 'close' ? '' : 'blush'}">${vText}</span><h2 style="margin:8px 0 4px;word-break:break-word">${esc(cur.name)}</h2>${cur.url ? `<a class="muted" href="${esc(cur.url)}" target="_blank" rel="noopener" dir="ltr" style="font-size:.85rem;word-break:break-all">${esc(cur.url)}</a>` : ''}<div class="muted" style="font-size:.82rem">${K().fmtDate(cur.at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div></div></div>${delta()}
          <div class="sevs">${['critical', 'serious', 'moderate', 'minor'].map(s => `<span><i class="sev ${s}"></i>${sevName(s)} <b>${cur.counts[s]}</b></span>`).join('')}</div>
          ${cur.meta.spa ? `<p class="note">⚠️ ${L('נראה שהעמוד נבנה ב־JavaScript, ובבדיקה בלי סקריפטים יש בו מעט תוכן. כדאי לבדוק גם בהדבקת הקוד מהדפדפן (F12, Elements, Copy outerHTML).', 'This page seems built with JavaScript, so without scripts it has little content. Also check by pasting the code from the browser (F12, Elements, Copy outerHTML).')}</p>` : ''}
          ${cur.meta.overlay ? `<p class="note">🧩 ${L(`באתר יש תוסף נגישות (${esc(cur.meta.overlay)}). תוסף לא מחליף הנגשה של הקוד עצמו.`, `The site has an accessibility overlay (${esc(cur.meta.overlay)}). An overlay does not replace fixing the code itself.`)}</p>` : ''}</section>
        ${firstFixes()}${eyesHtml()}
        ${chips('fc', [['fail', `❌ ${L('נכשל', 'Failed')} <span class="cnt">${cnt('fail')}</span>`], ['review', `👀 ${L('לבדוק ידנית', 'Check by hand')} <span class="cnt">${cnt('review')}</span>`], ['pass', `✅ ${L('עבר', 'Passed')} <span class="cnt">${cnt('pass')}</span>`], ['all', `📋 ${L('הכל', 'All')}`], ...Object.keys(N().CATS).map(c => [c, `${N().CATS[c].icon} ${catName(c)}`])], fCat, 'scroll')}
        ${list.length ? `<ul class="list rules">${list.map((r, i) => `<li class="rule s-${r.status}" id="r-${r.id}" style="--i:${i}"><details><summary><span class="st" aria-hidden="true">${{ fail: '❌', review: '👀', pass: '✅', na: '➖' }[r.status] || '➖'}</span><span class="grow"><b>${esc(title(r))}</b><span class="meta"><span><i class="sev ${r.sev}"></i> ${sevName(r.sev)}</span><span>${N().CATS[r.cat].icon} ${catName(r.cat)}</span><span dir="ltr">${esc(r.sc)}</span>${r.count ? `<span>× ${r.count}</span>` : ''}</span></span></summary>
          <div class="rule-body">${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}<h3>🤔 ${L('למה זה חשוב', 'Why it matters')}</h3><p>${esc(r.why)}</p><h3>🛠️ ${L('איך מתקנים', 'How to fix')}</h3><p>${esc(r.fix)}</p>
          ${r.bad ? `<div class="grid2"><div><span class="pill blush">${L('לפני', 'Before')}</span><pre class="snippet">${esc(r.bad)}</pre></div><div><span class="pill mint">${L('אחרי', 'After')}</span><pre class="snippet">${esc(r.good)}</pre></div></div>` : ''}
          ${r.items.length ? `<h3>📍 ${L('איפה בעמוד', 'Where on the page')}</h3>${r.items.map(it => `<div class="spot"><pre class="snippet">${esc(it.snip || it.id)}${it.extra ? `\n→ ${esc(it.extra)}` : ''}</pre>${pages[cur.id] && /^\d+$/.test(it.id) ? `<button class="btn soft" data-act="show" data-n="${it.id}" data-t="${esc(title(r))}">📍 ${L('להראות', 'Show')}</button>` : ''}</div>`).join('')}` : ''}
          <a class="link-btn" href="${esc(r.link)}" target="_blank" rel="noopener">📖 ${L('ההנחיה המלאה ב־W3C', 'The full guideline at W3C')} ↗</a></div></details></li>`).join('')}</ul>`
          : `<div class="card empty"><span class="big">🎉</span>${L('אין כאן כלום. בלשונית "נכשל" ריק? מעולה!', 'Nothing here. An empty "Failed" tab? Great!')}</div>`}
        <p class="foot-note">${K().EN() ? 'The explanations and fixes are written in Hebrew, by the Israeli standard. ' : ''}${L('בדיקה אוטומטית מוצאת בערך 40% מהבעיות. את השאר צריך לבדוק עם מקלדת וקורא מסך.', 'Automatic checks find about 40% of issues. The rest need a keyboard and screen reader test.')}</p>`;
    },
    after(root) { mountEyes(root); }
  };
  const history = {
    body() {
      const { L, esc, empty } = K();
      return `<div class="page-h"><h1>📚 ${L('היסטוריה', 'History')}</h1>${reports.length ? `<div class="page-btns"><button class="btn soft" data-act="clear" style="min-height:42px;padding:0 14px">🧹<span class="bt"> ${L('ניקוי', 'Clear')}</span></button></div>` : ''}</div>
        ${reports.length ? `<ul class="list">${reports.map(r => `<li class="item"><button class="i-main" data-act="open" data-id="${r.id}"><span class="mini-score s-${r.verdict}">${r.score}</span><span class="t-txt"><b>${esc(r.name)}</b><span class="meta"><span>${K().fmtDate(r.at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span><span>🔴 ${r.counts.critical + r.counts.serious}</span><span>🟡 ${r.counts.moderate + r.counts.minor}</span></span></span></button><button class="i-btn" data-act="del" data-id="${r.id}" aria-label="${L('מחיקת הדוח', 'Delete the report')}">🗑️</button></li>`).join('')}</ul>`
        : empty('📚', L('כל בדיקה נשמרת כאן, כדי לראות את השיפור אחרי התיקונים.', 'Every check is kept here, so you can see the progress after fixing.'))}`;
    }
  };
  const learn = {
    body() {
      const { L } = K();
      const steps = K().EN() ? [['⚖️', 'The law', 'The Equal Rights for Persons with Disabilities regulations require most business and service websites in Israel to meet SI 5568 (WCAG 2.0 level AA).'], ['📄', 'Accessibility statement', 'Every site must publish a statement: what was made accessible, what was not, and contact details of the accessibility coordinator.'], ['🧩', 'Overlays are not enough', 'An accessibility plugin does not fix missing alt text, labels or contrast in the code. The code itself must be fixed.'], ['⌨️', 'Test by hand too', 'Use only the keyboard (Tab, Enter, Esc) and try a screen reader like NVDA. Can you do everything?']]
        : [['⚖️', 'החוק', 'תקנות שוויון זכויות לאנשים עם מוגבלות מחייבות את רוב אתרי העסקים והשירותים בישראל לעמוד בתקן ת״י 5568, שמבוסס על WCAG 2.0 ברמה AA.'], ['📄', 'הצהרת נגישות', 'כל אתר חייב לפרסם הצהרה: מה הונגש, מה עדיין לא, ופרטי קשר של רכז הנגישות.'], ['🧩', 'תוסף לא מספיק', 'כפתור נגישות של חברה חיצונית לא מתקן תמונות בלי alt, שדות בלי תווית או ניגודיות. צריך לתקן את הקוד עצמו.'], ['⌨️', 'בודקים גם ידנית', 'עוברים על האתר רק עם המקלדת (Tab, Enter, Esc) ומנסים קורא מסך כמו NVDA. אפשר לעשות הכל?']];
      return `<div class="page-h"><h1>🎓 ${L('מדריך', 'Guide')}</h1></div>
        <section class="card cc"><div class="card-h"><h2>🎨 ${L('הצבעים שלי עוברים?', 'Do my colors pass?')}</h2></div><div class="cc-i"><label><input type="color" id="cc1" value="${c1}"><span>${L('צבע הטקסט', 'Text color')}</span></label><button type="button" class="i-btn" data-act="cc-swap" aria-label="${L('החלפה בין הצבעים', 'Swap the colors')}" title="${L('החלפה', 'Swap')}">⇄</button><label><input type="color" id="cc2" value="${c2}"><span>${L('צבע הרקע', 'Background')}</span></label></div><div id="cc-o" aria-live="polite">${contrastHtml()}</div></section>
        <div class="help">${steps.map(([e, t, d]) => `<div><span class="e" aria-hidden="true">${e}</span><p><b>${t}</b><br><small class="muted">${d}</small></p></div>`).join('')}</div>
        <section class="card"><h2 style="margin-bottom:12px">✅ ${L('מה נגישון בודק', 'What Negishon checks')}</h2><div class="rule-grid">${N().RULES.map(r => `<span><i class="sev ${r.sev}"></i>${K().esc(title(r))}</span>`).join('')}</div></section>
        <section class="card"><h2 style="margin-bottom:10px">🔗 ${L('קישורים שימושיים', 'Useful links')}</h2><div class="settings">
          <a class="set-row" href="https://www.gov.il/he/departments/guides/website_accessibility" target="_blank" rel="noopener"><span class="e">🏛️</span><span><b>${L('נציבות שוויון זכויות: נגישות אתרים', 'Equal Rights Commission: web accessibility')}</b><small>gov.il</small></span><span>↗</span></a>
          <a class="set-row" href="https://www.w3.org/WAI/standards-guidelines/wcag/" target="_blank" rel="noopener"><span class="e">🌐</span><span><b>WCAG</b><small>w3.org</small></span><span>↗</span></a>
          <a class="set-row" href="https://www.nvaccess.org/download/" target="_blank" rel="noopener"><span class="e">🔊</span><span><b>${L('קורא המסך NVDA, חינם', 'NVDA screen reader, free')}</b><small>nvaccess.org</small></span><span>↗</span></a></div></section>`;
    },
    after(root) { [['#cc1', v => { c1 = v; }], ['#cc2', v => { c2 = v; }]].forEach(([s, f]) => { const i = root.querySelector(s); if (i) i.oninput = () => { f(i.value); root.querySelector('#cc-o').innerHTML = contrastHtml(); }; }); }
  };
  function textReport(r) {
    const { L } = K(), lines = [`Negishon · ${r.name}`, r.url, `${L('ציון', 'Score')}: ${r.score}/100`, ''];
    r.results.filter(x => x.status !== 'pass' && x.status !== 'na').forEach(x => { lines.push(`${x.status === 'fail' ? '❌' : '👀'} ${title(x)} (${x.sc}, ${sevName(x.sev)})`, `   ${L('תיקון', 'Fix')}: ${x.fix}`); x.items.slice(0, 5).forEach(it => lines.push(`   • ${(it.snip || it.id).replace(/\s+/g, ' ').slice(0, 140)}`)); lines.push(''); });
    return lines.join('\n');
  }

  window.APP = {
    id: 'negishon', name: 'Negishon', repo: 'negishon',
    sub: ['בודק נגישות לאתרים', 'Website accessibility checker'],
    title: ['Negishon · בודק נגישות לאתרים', 'Negishon · Website accessibility checker'],
    desc: ['Negishon: בודקים אתר מול התקן הישראלי לנגישות ומקבלים דוח בעברית עם מה לתקן ואיך.', 'Negishon: check a website against the Israeli accessibility standard and get a report of what to fix and how.'],
    tagline: ['בודקים אתר מול התקן הישראלי ומקבלים דוח ברור', 'Check a site against the Israeli standard and get a clear report'],
    privacy: { he: 'הדוחות נשמרים רק בדפדפן שלך. כשבודקים כתובת, העמוד מובא דרך שירות קטן של Negishon (ואם הוא לא זמין, דרך allorigins) כי דפדפנים לא מאפשרים לקרוא אתרים אחרים ישירות. השירות רק מביא את העמוד ולא שומר אותו. קוד שמדביקים או קובץ שבוחרים לא יוצאים מהמכשיר.', en: 'Reports are kept only in your browser. When you check an address, the page is fetched through Negishon\'s own small fetcher (or allorigins as a backup) because browsers do not let a site read other sites directly. The fetcher only passes the page along and keeps nothing. Pasted code or a chosen file never leaves your device.' },
    terms: { he: 'הבדיקה האוטומטית לא מחליפה בדיקה של מורשה נגישות ואינה אישור משפטי.', en: 'The automatic check does not replace an accessibility expert and is not legal approval.' },
    help: [['🌐', 'מכניסים כתובת', 'או מדביקים קוד HTML, או בוחרים קובץ.', 'Enter an address', 'Or paste HTML code, or pick a file.'],
      ['🔍', '24 כללים של התקן', 'תמונות, טפסים, ניגודיות, כותרות, מקלדת, שפה והצהרת נגישות.', '24 rules of the standard', 'Images, forms, contrast, headings, keyboard, language and the accessibility statement.'],
      ['👓', 'רואים בעיניים אחרות', 'עיוורון צבעים, ראייה מטושטשת, קטרקט ועוד, על העמוד עצמו.', 'See it through other eyes', 'Color blindness, blurry vision, cataract and more, on the page itself.'],
      ['📋', 'דוח ברור', 'ציון, חומרה לכל בעיה, איפה בדיוק היא בעמוד, ודוגמת קוד לתיקון.', 'A clear report', 'A score, severity for every issue, exactly where it is, and a code example for the fix.'],
      ['📈', 'רואים שיפור', 'כל דוח נשמר, אז אחרי תיקון בודקים שוב ומשווים.', 'See progress', 'Every report is saved, so after fixing you check again and compare.']],
    views: [{ id: 'home', icon: '🏠', he: 'בית', en: 'Home', ...home }, { id: 'report', icon: '📋', he: 'דוח', en: 'Report', ...report }, { id: 'history', icon: '📚', he: 'היסטוריה', en: 'History', ...history }, { id: 'learn', icon: '🎓', he: 'מדריך', en: 'Guide', ...learn }],
    badges: () => ({ report: cur ? cur.results.filter(r => r.status === 'fail').length : 0 }),
    fab: t => t === 'history' || t === 'report' ? K().L('בדיקה חדשה', 'New check') : null,
    onFab() { K().go('home'); setTimeout(() => document.querySelector('.chk-card input, .chk-card textarea')?.focus(), 250); },
    onChip(g, v) { if (g === 'mode') { mode = v; K().refresh(); } if (g === 'fc') { fCat = v; K().refresh(); } if (g === 'eye') { eye = v; const b = document.querySelector('.eye-v'), e = EYES[v]; if (b) { b.classList.toggle('tun', v === 'tunnel'); b.style.setProperty('--f', !e[3] || v === 'tunnel' ? 'none' : /^[\d-]/.test(e[3]) ? `url(#eye-${v})` : e[3]); } } },
    init() { reports = K().store.get('reports', []); cur = reports[0] || null; },
    forms: {
      url(f, d) { let u = String(d.get('url')).trim(); if (!/^https?:\/\//i.test(u)) u = 'https://' + u; run({ url: u }); },
      paste(f, d) { run({ html: String(d.get('html')) }); }
    },
    acts: {
      show(a) { lit = { id: a.dataset.n, t: a.dataset.t }; point(); document.getElementById('eyes')?.scrollIntoView({ behavior: K().calm() ? 'auto' : 'smooth', block: 'center' }); },
      'to-rule'(a) { fCat = 'fail'; K().refresh(); setTimeout(() => { const r = document.getElementById('r-' + a.dataset.r); if (!r) return; r.querySelector('details').open = true; r.scrollIntoView({ behavior: K().calm() ? 'auto' : 'smooth', block: 'start' }); r.querySelector('summary').focus({ preventScroll: true }); }, 60); },
      'cc-fix'(a) { c1 = a.dataset.c; K().refresh(); }, 'cc-swap'() { [c1, c2] = [c2, c1]; K().refresh(); },
      async demo() { try { const html = await (await fetch('demo.html')).text(); run({ html, name: K().L('מאפיית הדגמה (עם בעיות בכוונה)', 'Demo bakery (broken on purpose)') }); } catch { K().toast(K().L('😕 האתר לדוגמה לא נטען', '😕 The demo site did not load')); } },
      'mode-paste'() { mode = 'paste'; K().closeSheet(); K().go('home'); },
      open(a) { cur = reports.find(r => r.id === a.dataset.id) || cur; fCat = 'fail'; lit = null; eye = 'none'; K().go('report'); },
      recheck() { if (cur?.url) run({ url: cur.url }); },
      'print-report'() { K().toast(K().L('🖨️ בוחרים "שמירה כ-PDF" בחלון ההדפסה', '🖨️ Choose "Save as PDF" in the print window')); setTimeout(() => window.print(), 300); },
      download() { K().download(`negishon-${(cur.name || 'report').slice(0, 30)}.txt`, textReport(cur)); K().toast(K().L('💾 הדוח ירד', '💾 Report downloaded')); },
      del(a) { const i = reports.findIndex(r => r.id === a.dataset.id); if (i < 0) return; const [x] = reports.splice(i, 1); if (cur === x) cur = reports[0] || null; save(); K().refresh(); K().toast(K().L('🗑️ הדוח נמחק', '🗑️ Report deleted'), { undo: () => { reports.splice(i, 0, x); save(); K().refresh(); } }); },
      clear() { const old = reports; reports = []; cur = null; save(); K().refresh(); K().toast(K().L('🧹 ההיסטוריה נוקתה', '🧹 History cleared'), { undo: () => { reports = old; cur = old[0]; save(); K().refresh(); } }); }
    }
  };
})();
