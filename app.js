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
  let reports = [], cur = null, mode = 'url', fCat = 'fail', busy = false;
  const save = () => K().store.set('reports', reports.slice(0, 12));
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
      const rep = { id: K().uid(), at: Date.now(), url: src.url || '', name: src.name || res.meta.title || src.url || L('קוד שהודבק', 'Pasted code'), score: res.score, verdict: res.verdict.key, counts: res.counts, meta: res.meta,
        results: res.results.map(r => ({ ...r, items: r.items.slice(0, 12) })) };
      reports.unshift(rep); save(); cur = rep; fCat = 'fail';
      closeSheet(); go('report');
      if (rep.score >= 90) K().confetti(innerWidth / 2, 220, 80);
    } catch (e) {
      console.warn(e); closeSheet();
      setTimeout(() => K().sheet(() => `<h2 id="sheet-title">😕 ${L('לא הצלחנו לבדוק את העמוד', 'Could not check the page')}</h2>
        <p>${src.url ? L('יש אתרים שחוסמים קריאה מבחוץ. אפשר לפתוח את האתר, ללחוץ Ctrl+U, להעתיק את כל הקוד ולהדביק אותו בלשונית "הדבקת קוד".', 'Some sites block outside reading. Open the site, press Ctrl+U, copy all the code and paste it in the "Paste code" tab.') : L('הקוד לא נראה כמו עמוד HTML.', 'The code does not look like an HTML page.')}</p>
        <div class="actions"><button class="btn primary" data-act="mode-paste">📋 ${L('להדבקת קוד', 'Paste code instead')}</button><button class="btn soft" data-act="close">${L('סגירה', 'Close')}</button></div>`), 250);
    } finally { busy = false; fr && fr.remove(); }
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
        <section class="card verdict v-${cur.verdict}"><div class="row">${scoreRing(cur.score, true)}<div class="grow"><span class="pill ${cur.verdict === 'pass' ? 'mint' : cur.verdict === 'close' ? '' : 'blush'}">${vText}</span><h2 style="margin:8px 0 4px;word-break:break-word">${esc(cur.name)}</h2>${cur.url ? `<a class="muted" href="${esc(cur.url)}" target="_blank" rel="noopener" dir="ltr" style="font-size:.85rem;word-break:break-all">${esc(cur.url)}</a>` : ''}<div class="muted" style="font-size:.82rem">${K().fmtDate(cur.at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div></div></div>
          <div class="sevs">${['critical', 'serious', 'moderate', 'minor'].map(s => `<span><i class="sev ${s}"></i>${sevName(s)} <b>${cur.counts[s]}</b></span>`).join('')}</div>
          ${cur.meta.spa ? `<p class="note">⚠️ ${L('נראה שהעמוד נבנה ב־JavaScript, ובבדיקה בלי סקריפטים יש בו מעט תוכן. כדאי לבדוק גם בהדבקת הקוד מהדפדפן (F12, Elements, Copy outerHTML).', 'This page seems built with JavaScript, so without scripts it has little content. Also check by pasting the code from the browser (F12, Elements, Copy outerHTML).')}</p>` : ''}
          ${cur.meta.overlay ? `<p class="note">🧩 ${L(`באתר יש תוסף נגישות (${esc(cur.meta.overlay)}). תוסף לא מחליף הנגשה של הקוד עצמו.`, `The site has an accessibility overlay (${esc(cur.meta.overlay)}). An overlay does not replace fixing the code itself.`)}</p>` : ''}</section>
        ${chips('fc', [['fail', `❌ ${L('נכשל', 'Failed')} <span class="cnt">${cnt('fail')}</span>`], ['review', `👀 ${L('לבדוק ידנית', 'Check by hand')} <span class="cnt">${cnt('review')}</span>`], ['pass', `✅ ${L('עבר', 'Passed')} <span class="cnt">${cnt('pass')}</span>`], ['all', `📋 ${L('הכל', 'All')}`], ...Object.keys(N().CATS).map(c => [c, `${N().CATS[c].icon} ${catName(c)}`])], fCat, 'scroll')}
        ${list.length ? `<ul class="list rules">${list.map((r, i) => `<li class="rule s-${r.status}" style="--i:${i}"><details><summary><span class="st" aria-hidden="true">${{ fail: '❌', review: '👀', pass: '✅', na: '➖' }[r.status] || '➖'}</span><span class="grow"><b>${esc(title(r))}</b><span class="meta"><span><i class="sev ${r.sev}"></i> ${sevName(r.sev)}</span><span>${N().CATS[r.cat].icon} ${catName(r.cat)}</span><span dir="ltr">${esc(r.sc)}</span>${r.count ? `<span>× ${r.count}</span>` : ''}</span></span></summary>
          <div class="rule-body">${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}<h3>🤔 ${L('למה זה חשוב', 'Why it matters')}</h3><p>${esc(r.why)}</p><h3>🛠️ ${L('איך מתקנים', 'How to fix')}</h3><p>${esc(r.fix)}</p>
          ${r.bad ? `<div class="grid2"><div><span class="pill blush">${L('לפני', 'Before')}</span><pre class="snippet">${esc(r.bad)}</pre></div><div><span class="pill mint">${L('אחרי', 'After')}</span><pre class="snippet">${esc(r.good)}</pre></div></div>` : ''}
          ${r.items.length ? `<h3>📍 ${L('איפה בעמוד', 'Where on the page')}</h3>${r.items.map(it => `<pre class="snippet">${esc(it.snip || it.id)}${it.extra ? `\n→ ${esc(it.extra)}` : ''}</pre>`).join('')}` : ''}
          <a class="link-btn" href="${esc(r.link)}" target="_blank" rel="noopener">📖 ${L('ההנחיה המלאה ב־W3C', 'The full guideline at W3C')} ↗</a></div></details></li>`).join('')}</ul>`
          : `<div class="card empty"><span class="big">🎉</span>${L('אין כאן כלום. בלשונית "נכשל" ריק? מעולה!', 'Nothing here. An empty "Failed" tab? Great!')}</div>`}
        <p class="foot-note">${K().EN() ? 'The explanations and fixes are written in Hebrew, by the Israeli standard. ' : ''}${L('בדיקה אוטומטית מוצאת בערך 40% מהבעיות. את השאר צריך לבדוק עם מקלדת וקורא מסך.', 'Automatic checks find about 40% of issues. The rest need a keyboard and screen reader test.')}</p>`;
    }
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
      return `<div class="page-h"><h1>🎓 ${L('מדריך', 'Guide')}</h1></div><div class="help">${steps.map(([e, t, d]) => `<div><span class="e" aria-hidden="true">${e}</span><p><b>${t}</b><br><small class="muted">${d}</small></p></div>`).join('')}</div>
        <section class="card"><h2 style="margin-bottom:12px">✅ ${L('מה נגישון בודק', 'What Negishon checks')}</h2><div class="rule-grid">${N().RULES.map(r => `<span><i class="sev ${r.sev}"></i>${K().esc(title(r))}</span>`).join('')}</div></section>
        <section class="card"><h2 style="margin-bottom:10px">🔗 ${L('קישורים שימושיים', 'Useful links')}</h2><div class="settings">
          <a class="set-row" href="https://www.gov.il/he/departments/guides/website_accessibility" target="_blank" rel="noopener"><span class="e">🏛️</span><span><b>${L('נציבות שוויון זכויות: נגישות אתרים', 'Equal Rights Commission: web accessibility')}</b><small>gov.il</small></span><span>↗</span></a>
          <a class="set-row" href="https://www.w3.org/WAI/standards-guidelines/wcag/" target="_blank" rel="noopener"><span class="e">🌐</span><span><b>WCAG</b><small>w3.org</small></span><span>↗</span></a>
          <a class="set-row" href="https://www.nvaccess.org/download/" target="_blank" rel="noopener"><span class="e">🔊</span><span><b>${L('קורא המסך NVDA, חינם', 'NVDA screen reader, free')}</b><small>nvaccess.org</small></span><span>↗</span></a></div></section>`;
    }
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
      ['📋', 'דוח ברור', 'ציון, חומרה לכל בעיה, איפה בדיוק היא בעמוד, ודוגמת קוד לתיקון.', 'A clear report', 'A score, severity for every issue, exactly where it is, and a code example for the fix.'],
      ['📈', 'רואים שיפור', 'כל דוח נשמר, אז אחרי תיקון בודקים שוב ומשווים.', 'See progress', 'Every report is saved, so after fixing you check again and compare.']],
    views: [{ id: 'home', icon: '🏠', he: 'בית', en: 'Home', ...home }, { id: 'report', icon: '📋', he: 'דוח', en: 'Report', ...report }, { id: 'history', icon: '📚', he: 'היסטוריה', en: 'History', ...history }, { id: 'learn', icon: '🎓', he: 'מדריך', en: 'Guide', ...learn }],
    badges: () => ({ report: cur ? cur.results.filter(r => r.status === 'fail').length : 0 }),
    fab: t => t === 'history' || t === 'report' ? K().L('בדיקה חדשה', 'New check') : null,
    onFab() { K().go('home'); setTimeout(() => document.querySelector('.chk-card input, .chk-card textarea')?.focus(), 250); },
    onChip(g, v) { if (g === 'mode') { mode = v; K().refresh(); } if (g === 'fc') { fCat = v; K().refresh(); } },
    init() { reports = K().store.get('reports', []); cur = reports[0] || null; },
    forms: {
      url(f, d) { let u = String(d.get('url')).trim(); if (!/^https?:\/\//i.test(u)) u = 'https://' + u; run({ url: u }); },
      paste(f, d) { run({ html: String(d.get('html')) }); }
    },
    acts: {
      async demo() { try { const html = await (await fetch('demo.html')).text(); run({ html, name: K().L('מאפיית הדגמה (עם בעיות בכוונה)', 'Demo bakery (broken on purpose)') }); } catch { K().toast(K().L('😕 האתר לדוגמה לא נטען', '😕 The demo site did not load')); } },
      'mode-paste'() { mode = 'paste'; K().closeSheet(); K().go('home'); },
      open(a) { cur = reports.find(r => r.id === a.dataset.id) || cur; fCat = 'fail'; K().go('report'); },
      recheck() { if (cur?.url) run({ url: cur.url }); },
      'print-report'() { K().toast(K().L('🖨️ בוחרים "שמירה כ-PDF" בחלון ההדפסה', '🖨️ Choose "Save as PDF" in the print window')); setTimeout(() => window.print(), 300); },
      download() { K().download(`negishon-${(cur.name || 'report').slice(0, 30)}.txt`, textReport(cur)); K().toast(K().L('💾 הדוח ירד', '💾 Report downloaded')); },
      del(a) { const i = reports.findIndex(r => r.id === a.dataset.id); if (i < 0) return; const [x] = reports.splice(i, 1); if (cur === x) cur = reports[0] || null; save(); K().refresh(); K().toast(K().L('🗑️ הדוח נמחק', '🗑️ Report deleted'), { undo: () => { reports.splice(i, 0, x); save(); K().refresh(); } }); },
      clear() { const old = reports; reports = []; cur = null; save(); K().refresh(); K().toast(K().L('🧹 ההיסטוריה נוקתה', '🧹 History cleared'), { undo: () => { reports = old; cur = old[0]; save(); K().refresh(); } }); }
    }
  };
})();
