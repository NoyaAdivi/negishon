// Negishon app: hash router, scanning flow, report, history and the accessibility statement generator.
(() => {
  const N = window.Negishon;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const main = $('#main');
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem('negishon-' + k)); return v ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('negishon-' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  };
  const toast = (msg) => {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    $('#toasts').append(t); setTimeout(() => t.remove(), 3200);
  };
  const copy = async (text, msg) => {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const a = document.createElement('textarea'); a.value = text; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
    toast(msg || 'הועתק ✓');
  };
  const fmtDate = (t) => new Date(t).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const band = (s) => (s >= 85 ? 'good' : s >= 60 ? 'mid' : 'low');
  const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const SEVS = ['critical', 'serious', 'moderate', 'minor'];
  const chev = '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="m6 9 6 6 6-6"/></svg>';

  // ---------- history ----------
  const history = () => store.get('history', []);
  const saveReport = (rep) => {
    let list = history().filter((r) => r.id !== rep.id);
    list.unshift(rep);
    list = list.slice(0, 15);
    while (list.length && !store.set('history', list)) {
      const big = list.findIndex((r) => r.html);
      if (big > -1) list[big].html = null; else list.pop();
    }
  };
  const findReport = (id) => (id ? history().find((r) => r.id === id) : history()[0]);

  // ---------- router ----------
  const routes = { '': home, report, history: historyView, statement, accessibility: a11yPage };
  function go() {
    const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
    const view = routes[path] ? path : '';
    $$('[data-nav]').forEach((a) => (a.dataset.nav === (view || 'home') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    main.innerHTML = '';
    routes[view](new URLSearchParams(query || ''));
    if (go.ready) { main.focus({ preventScroll: true }); scrollTo({ top: 0 }); }
    go.ready = true;
  }
  addEventListener('hashchange', go);

  // ---------- home ----------
  const CAT_ITEMS = {
    law: ['הצהרת נגישות (תקנה 35)', 'זיהוי תוספי נגישות'],
    images: ['טקסט חלופי לתמונות', 'כתוביות לסרטונים', 'סאונד ותנועה אוטומטיים'],
    forms: ['תוויות לשדות', 'שמות לכפתורים'],
    color: ['ניגודיות 4.5:1 לכל טקסט', 'חסימת הגדלה בנייד'],
    structure: ['כותרות והיררכיה', 'כותרת עמוד, טבלאות, id כפולים'],
    nav: ['קישורים ברורים', 'דילוג לתוכן ופוקוס', 'סדר מקלדת ו-iframe'],
    lang: ['lang="he"', 'כיווניות מימין לשמאל'],
  };
  const CAT_TINT = { law: 'peach', images: 'lilac', forms: 'mint', color: 'peach', structure: 'butter', nav: 'sky', lang: 'lilac' };

  function home(q) {
    const recent = history().slice(0, 4);
    main.innerHTML = `
      <section class="hero pop">
        <div class="scan-art" aria-hidden="true">
          <div class="win"><div class="bar"><i></i><i></i><i></i></div><div class="lines"><b></b><b></b><b></b><b></b></div><div class="beam"></div></div>
          <span class="tick ok">✓</span><span class="tick no">!</span>
          <img class="lens" src="static/logo.svg" alt="">
        </div>
        <h1>האתר שלך <em>נגיש</em> לכולם?</h1>
        <p>מכניסים כתובת ומקבלים דוח בעברית: מה לא עומד בתקן הישראלי 5568, למה זה חשוב, ואיך מתקנים עם קוד מוכן להעתקה.</p>
      </section>
      <div id="err-slot"></div>
      <section class="card scanner pop" style="--i:1" aria-label="בדיקת אתר">
        <div class="tabs" role="tablist" aria-label="איך לבדוק">
          <button role="tab" id="t-url" aria-controls="p-url" aria-selected="true">🌐 כתובת אתר</button>
          <button role="tab" id="t-code" aria-controls="p-code" aria-selected="false" tabindex="-1">📋 הדבקת קוד</button>
          <button role="tab" id="t-file" aria-controls="p-file" aria-selected="false" tabindex="-1">📁 קובץ HTML</button>
        </div>
        <form id="p-url" role="tabpanel" aria-labelledby="t-url">
          <div class="url-row">
            <label class="vh" for="url">כתובת האתר לבדיקה</label>
            <input id="url" type="text" inputmode="url" autocomplete="url" dir="ltr" placeholder="www.example.co.il" value="${esc(q.get('url') || '')}" required>
            <button class="btn lilac" type="submit">🔍 בדיקה</button>
          </div>
        </form>
        <form id="p-code" class="panel-grid" role="tabpanel" aria-labelledby="t-code" hidden>
          <label class="field">קוד ה-HTML של הדף
            <textarea id="code" class="code-area" dir="ltr" spellcheck="false" placeholder="<!doctype html>…" required></textarea>
          </label>
          <label class="field">כתובת האתר (לא חובה, עוזר לטעון את העיצוב)
            <input id="code-base" type="text" dir="ltr" inputmode="url" placeholder="https://www.example.co.il">
          </label>
          <div><button class="btn lilac" type="submit">🔍 בדיקת הקוד</button></div>
        </form>
        <div id="p-file" role="tabpanel" aria-labelledby="t-file" hidden>
          <label class="drop" id="drop">
            <input type="file" id="file" accept=".html,.htm,text/html" class="vh">
            <div style="font-size:2rem" aria-hidden="true">📁</div>
            <b>גוררים לכאן קובץ HTML</b><br><span class="muted">או לוחצים לבחירה מהמחשב</span>
          </label>
        </div>
        <p class="muted small center" style="margin:16px 0 0">אין לכם אתר בהישג יד? <button class="link-btn" id="demo" type="button">נסו על אתר לדוגמה</button></p>
      </section>
      ${recent.length ? `<nav class="recent pop" style="--i:2" aria-label="בדיקות אחרונות"><span class="muted small">בדיקות אחרונות:</span>${recent.map((r) => `<a href="#/report?id=${r.id}"><span class="mini-score ${band(r.score)}">${r.score}</span>${esc(r.name)}</a>`).join('')}</nav>` : ''}
      <ul class="trust pop" style="--i:3">
        <li class="chip">⚖️ ת״י 5568 חלק 1</li><li class="chip" style="--c:var(--mint);--c-soft:var(--mint-soft)">✅ ${N.RULES.length} בדיקות אוטומטיות</li>
        <li class="chip" style="--c:var(--peach-deep);--c-soft:var(--peach-soft)">🇮🇱 הכל בעברית</li><li class="chip" style="--c:var(--sky);--c-soft:var(--sky-soft)">💸 חינם, בלי הרשמה</li>
      </ul>

      <div class="section-title rv"><h2>מה נגישון בודק</h2><span class="muted small">WCAG 2.0 AA עם התוספות הישראליות</span></div>
      <div class="cats">
        ${Object.entries(N.CATS).map(([k, c], i) => `
          <article class="card cat-card rv" style="--i:${i};--c-soft:var(--${CAT_TINT[k]}-soft)">
            <div class="ic" aria-hidden="true">${c.icon}</div>
            <h3>${c.he}</h3>
            <ul>${CAT_ITEMS[k].map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          </article>`).join('')}
      </div>

      <div class="section-title rv"><h2>איך זה עובד</h2></div>
      <div class="steps">
        <div class="step rv"><span class="n">1</span><div><b>מכניסים כתובת</b><p class="muted" style="margin:4px 0 0">או מדביקים קוד, אם האתר עוד לא באוויר.</p></div></div>
        <div class="step rv"><span class="n">2</span><div><b>נגישון מציג את הדף</b><p class="muted" style="margin:4px 0 0">בדפדפן שלכם, עם העיצוב האמיתי, ומודד צבעים, כותרות, טפסים ועוד.</p></div></div>
        <div class="step rv"><span class="n">3</span><div><b>מקבלים דוח ותיקונים</b><p class="muted" style="margin:4px 0 0">ציון, חומרה, קוד לפני ואחרי, והצגה של כל בעיה על הדף עצמו.</p></div></div>
        <div class="step rv"><span class="n">4</span><div><b>מפרסמים הצהרה</b><p class="muted" style="margin:4px 0 0">המחולל יוצר טיוטת הצהרת נגישות לפי מה שנמצא.</p></div></div>
      </div>

      <div class="section-title rv"><h2>שאלות נפוצות</h2></div>
      <div class="faq">
        <details class="rv"><summary>מי חייב אתר נגיש בישראל?</summary><p>כמעט כל עסק או ארגון שנותן שירות לציבור דרך אתר. לפי תקנה 35 לתקנות שוויון זכויות לאנשים עם מוגבלות, האתר צריך לעמוד בתקן הישראלי 5568 ברמה AA ולפרסם הצהרת נגישות. יש פטורים לעסקים קטנים מאוד, כדאי לבדוק מול מורשה נגישות.</p></details>
        <details class="rv"><summary>אם עברתי את כל הבדיקות, האתר שלי נגיש?</summary><p>לא בהכרח. בדיקה אוטומטית תופסת בערך שליש מהדרישות. בסוף כל דוח יש רשימת בדיקות ידניות קצרה (מקלדת, קורא מסך, הגדלה) שכדאי לעבור, ולאתר עסקי מומלץ גם אישור של מורשה נגישות.</p></details>
        <details class="rv"><summary>יש לי תוסף נגישות (כפתור עם תפריט). זה לא מספיק?</summary><p>תפריט נגישות עוזר, אבל הוא לא מתקן תמונות בלי alt, טפסים בלי תוויות או כותרות שבורות. את אלה צריך לתקן בקוד עצמו, ונגישון מראה בדיוק איפה.</p></details>
        <details class="rv"><summary>האתר שלי בנוי ב-React או Wix והדוח כמעט ריק</summary><p>אתרים שנבנים ב-JavaScript מגיעים לשרת כשלד ריק. פותחים את האתר בכרום, לוחצים F12, בלשונית Elements לוחצים לחיצה ימנית על &lt;html&gt;, בוחרים Copy ואז Copy outerHTML, ומדביקים בלשונית "הדבקת קוד".</p></details>
        <details class="rv"><summary>מה קורה עם האתר שאני בודק?</summary><p>הדף מורד רק כדי לבדוק אותו, ולא נשמר בשום שרת. הדוחות נשמרים רק בדפדפן שלכם, בהיסטוריה, ואפשר למחוק אותם בכל רגע.</p></details>
      </div>`;

    // tabs with arrow keys
    const tabs = $$('[role="tab"]', main);
    const select = (t) => {
      tabs.forEach((b) => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; });
      t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: 1, ArrowRight: -1, Home: -i, End: tabs.length - 1 - i }[e.key];
        if (d !== undefined) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length]); }
      });
    });
    home.select = (id) => select($('#' + id));
    if (q.get('tab')) select($('#t-' + q.get('tab')));

    $('#p-url').addEventListener('submit', (e) => { e.preventDefault(); const u = $('#url').value.trim(); if (u) scan({ kind: 'url', url: u }); });
    $('#p-code').addEventListener('submit', (e) => {
      e.preventDefault();
      const base = $('#code-base').value.trim();
      scan({ kind: 'code', html: $('#code').value, url: base ? (/^https?:/i.test(base) ? base : 'https://' + base) : '', name: hostOf(base) || 'קוד שהודבק' });
    });
    const readFile = (f) => {
      if (!f) return;
      if (f.size > 4e6) return toast('הקובץ גדול מדי (עד 4MB)');
      f.text().then((html) => scan({ kind: 'code', html, url: '', name: f.name }));
    };
    $('#file').addEventListener('change', (e) => readFile(e.target.files[0]));
    const drop = $('#drop');
    ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove('over')));
    drop.addEventListener('drop', (e) => { e.preventDefault(); readFile(e.dataTransfer.files[0]); });
    $('#demo').addEventListener('click', async () => {
      const r = await fetch('static/demo/index.html');
      scan({ kind: 'demo', html: await r.text(), url: new URL('static/demo/index.html', location.href).href, name: 'מאפיית הדבש (אתר לדוגמה)' });
    });
  }

  // ---------- scanning ----------
  const API_ERRORS = {
    'bad-url': ['הכתובת לא נראית תקינה', 'בדקו שהקלדתם כתובת מלאה, למשל www.example.co.il'],
    'not-found': ['לא מצאנו את האתר', 'ייתכן שיש שגיאת כתיב בכתובת, או שהאתר לא זמין כרגע.'],
    blocked: ['אי אפשר לבדוק את הכתובת הזו', 'נגישון בודק רק אתרים ציבוריים באינטרנט, לא כתובות פנימיות או מקומיות.'],
    timeout: ['האתר לא ענה בזמן', 'נסו שוב בעוד רגע, או הדביקו את הקוד של הדף.'],
    'not-html': ['זה לא דף אינטרנט', 'הכתובת מובילה לקובץ (תמונה, PDF וכו׳). הכניסו כתובת של עמוד באתר.'],
    'too-big': ['הדף גדול מדי', 'אפשר לשמור אותו מהדפדפן (Ctrl+S) ולהעלות בלשונית "קובץ HTML".'],
    redirects: ['יותר מדי הפניות', 'האתר מפנה שוב ושוב. נסו את הכתובת הסופית שמופיעה בדפדפן.'],
    status: ['האתר חסם את הבדיקה', 'יש אתרים שחוסמים בדיקות אוטומטיות. אפשר להעתיק את הקוד מהדפדפן ולהדביק אותו כאן.'],
    fetch: ['לא הצלחנו להוריד את הדף', 'נסו שוב, או הדביקו את קוד הדף בלשונית "הדבקת קוד".'],
    'no-api': ['שרת הסריקה לא זמין כאן', 'בגרסה הזו (למשל ב-GitHub Pages) אין שרת שמוריד אתרים. אפשר להדביק את קוד הדף, או להשתמש באתר המלא ב-negishon.vercel.app'],
  };
  const STEPS = ['מורידים את הדף', 'מציגים אותו עם העיצוב', 'מריצים ' + N.RULES.length + ' בדיקות', 'מחשבים ציון'];

  function progress() {
    const el = document.createElement('div');
    el.className = 'progress';
    el.setAttribute('role', 'status');
    el.innerHTML = `<div class="card"><div class="orbit"><img src="static/logo.svg" alt=""></div><h2>בודקים את האתר…</h2><ol>${STEPS.map((s) => `<li>${s}</li>`).join('')}</ol></div>`;
    document.body.append(el);
    const lis = $$('li', el);
    return {
      step(i) { lis.forEach((li, j) => { li.classList.toggle('done', j < i); li.classList.toggle('now', j === i); }); },
      close() { el.remove(); },
    };
  }

  function render(html, base) {
    return new Promise((resolve) => {
      const d = new DOMParser().parseFromString(html, 'text/html');
      if (base && !d.querySelector('base[href]')) { const b = d.createElement('base'); b.setAttribute('href', base); d.head.prepend(b); }
      d.querySelectorAll('meta[http-equiv]').forEach((m) => {
        if (/refresh/i.test(m.getAttribute('http-equiv'))) { m.setAttribute('data-ngs-refresh', m.getAttribute('content') || ''); m.removeAttribute('http-equiv'); }
      });
      const f = document.createElement('iframe');
      f.setAttribute('sandbox', 'allow-same-origin');
      f.setAttribute('aria-hidden', 'true');
      f.tabIndex = -1;
      f.style.cssText = 'position:fixed;left:-20000px;top:0;width:1280px;height:900px;border:0';
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(f); } };
      f.addEventListener('load', () => setTimeout(finish, 300));
      setTimeout(finish, 9000);
      f.srcdoc = '<!doctype html>' + d.documentElement.outerHTML;
      document.body.append(f);
    });
  }

  function showError(key, extra) {
    if (location.hash.replace(/^#\/?/, '').split('?')[0] !== '') location.hash = '#/';
    const [title, text] = API_ERRORS[key] || API_ERRORS.fetch;
    const slot = $('#err-slot');
    if (!slot) return;
    slot.innerHTML = `<div class="card err pop" role="alert"><div class="big" aria-hidden="true">🙈</div><div><h2>${esc(title)}</h2><p>${esc(text)}${extra ? ' (' + esc(extra) + ')' : ''}</p>
      <div class="row"><button class="btn small" type="button" id="err-paste">📋 להדבקת קוד</button><button class="btn small soft" type="button" id="err-demo">נסו את האתר לדוגמה</button></div></div></div>`;
    $('#err-paste').addEventListener('click', () => { slot.innerHTML = ''; home.select('t-code'); });
    $('#err-demo').addEventListener('click', () => { slot.innerHTML = ''; $('#demo').click(); });
  }

  let busy = false;
  async function scan(src) {
    if (busy) return;
    busy = true;
    const p = progress();
    let frame;
    try {
      let html = src.html || '', base = src.url || '';
      p.step(0);
      if (src.kind === 'url') {
        let r, j;
        try {
          r = await fetch('api/fetch?url=' + encodeURIComponent(src.url));
          j = await r.json();
        } catch (e) { p.close(); return showError('no-api'); }
        if (!r.ok || !j.html) { p.close(); return showError(j.error || 'fetch', j.status ? 'קוד ' + j.status : ''); }
        html = j.html; base = j.url;
      }
      if (!html.trim()) { p.close(); return toast('לא התקבל קוד לבדיקה'); }
      p.step(1);
      frame = await render(html, base);
      p.step(2);
      await new Promise((r) => setTimeout(r, 350));
      const res = N.audit(frame.contentDocument, frame.contentWindow, { url: base });
      p.step(3);
      const annotated = '<!doctype html>' + frame.contentDocument.documentElement.outerHTML;
      await new Promise((r) => setTimeout(r, 400));
      const rep = {
        id: Date.now().toString(36), date: Date.now(), source: src.kind, url: src.kind === 'url' ? base : (src.kind === 'demo' ? '' : base),
        name: src.name || hostOf(base) || res.meta.title || 'אתר', ...res, html: annotated.length < 600000 ? annotated : null, manual: {},
      };
      saveReport(rep);
      live.set(rep.id, annotated);
      p.close();
      location.hash = '#/report?id=' + rep.id;
    } catch (e) {
      console.error(e);
      p.close();
      showError('fetch');
    } finally {
      if (frame) frame.remove();
      busy = false;
    }
  }
  const live = new Map(); // full annotated html of reports scanned in this visit

  // ---------- report ----------
  const MANUAL = [
    ['keys', 'מעבר עם Tab על כל העמוד', 'כל קישור, כפתור ושדה מגיעים בסדר הגיוני, ואפשר להפעיל אותם עם Enter או רווח.'],
    ['focus', 'רואים תמיד איפה הפוקוס', 'יש מסגרת או סימון ברור על הרכיב הפעיל.'],
    ['zoom', 'הגדלה ל-200%', 'Ctrl ועוד פלוס פעמיים: שום טקסט לא נחתך ולא עולה על טקסט אחר.'],
    ['reader', 'קורא מסך (NVDA חינמי)', 'התמונות, הכפתורים והטפסים מוקראים בצורה שמובנת גם בלי לראות.'],
    ['errors', 'הודעות שגיאה בטפסים', 'כששולחים טופס עם טעות, ברור מה הטעות ואיפה, לא רק בצבע אדום.'],
    ['media', 'כתוביות ותמלול', 'לכל סרטון עם דיבור יש כתוביות בעברית.'],
    ['menu', 'תפריטים נפתחים ופופאפים', 'נפתחים ונסגרים במקלדת, ו-Escape סוגר אותם.'],
  ];

  function report(q) {
    const rep = findReport(q.get('id'));
    if (!rep) {
      main.innerHTML = `<div class="card empty pop"><div class="big" aria-hidden="true">📋</div><h1>עוד אין דוח</h1><p class="muted">בודקים אתר אחד ומקבלים כאן דוח מלא.</p><a class="btn lilac" href="#/">🔍 לבדיקה ראשונה</a></div>`;
      return;
    }
    const failed = rep.results.filter((r) => r.status === 'fail').sort((a, b) => SEVS.indexOf(a.sev) - SEVS.indexOf(b.sev));
    const review = rep.results.filter((r) => r.status === 'review');
    const passed = rep.results.filter((r) => r.status === 'pass');
    const html = live.get(rep.id) || rep.html;
    const vcls = { fail: 'low', close: 'mid', pass: 'good' }[rep.verdict.key];

    main.innerHTML = `
      <section class="card rep-head pop">
        <div class="ring ${band(rep.score)}" role="img" aria-label="ציון נגישות ${rep.score} מתוך 100">
          <svg viewBox="0 0 150 150" aria-hidden="true"><circle class="track" cx="75" cy="75" r="64"/><circle class="val" cx="75" cy="75" r="64"/></svg>
          <div class="num" aria-hidden="true"><b data-count="${rep.score}">0</b><small>מתוך 100</small></div>
        </div>
        <div>
          <p class="eyebrow">דוח נגישות</p>
          <h1>${esc(rep.name)}</h1>
          ${rep.url ? `<a class="site" href="${esc(rep.url)}" target="_blank" rel="noopener noreferrer">${esc(rep.url)}</a>` : ''}
          <p class="verdict"><span class="chip ${vcls}">${rep.verdict.key === 'pass' ? '🎉' : rep.verdict.key === 'close' ? '🛠️' : '⚠️'} ${esc(rep.verdict.he)}</span></p>
          <p class="muted small" style="margin:0">נבדק ב-${fmtDate(rep.date)} · ${rep.results.length} בדיקות · ${passed.length} עברו${rep.meta.overlay ? ' · תוסף נגישות: ' + esc(rep.meta.overlay) : ''}</p>
        </div>
        <div class="sev-grid" role="group" aria-label="סינון לפי חומרה">
          ${SEVS.map((s) => `<button type="button" class="sev-btn ${s}" data-sev="${s}" aria-pressed="false"><b>${rep.counts[s]}</b><span>${N.SEV[s].he}</span></button>`).join('')}
        </div>
      </section>

      <div class="actions pop" style="--i:1">
        <button class="btn" type="button" id="a-print">🖨️ שמירה כ-PDF</button>
        <button class="btn soft" type="button" id="a-md">📋 העתקה למפתח</button>
        <a class="btn peach" href="#/statement?id=${rep.id}">📜 יצירת הצהרת נגישות</a>
        ${rep.source === 'url' ? `<button class="btn soft" type="button" id="a-rescan">🔄 בדיקה חוזרת</button>` : ''}
        <a class="btn soft" href="#/">➕ בדיקה חדשה</a>
      </div>

      ${rep.meta.spa ? `<div class="banner pop" role="note"><span aria-hidden="true">💡</span><p><b>נראה שהאתר נבנה ב-JavaScript.</b> השרת החזיר כמעט רק שלד, אז חלק מהתוכן לא נבדק. לבדיקה מלאה: F12 בכרום, לחיצה ימנית על &lt;html&gt;, Copy ואז Copy outerHTML, והדבקה ב<a href="#/?tab=code">לשונית הדבקת קוד</a>.</p></div>` : ''}

      <div class="rep-grid">
        <div>
          <div class="filters" role="group" aria-label="סינון לפי נושא">
            <button type="button" data-cat="" aria-pressed="true">הכל (${failed.length})</button>
            ${Object.entries(N.CATS).filter(([k]) => failed.some((r) => r.cat === k)).map(([k, c]) => `<button type="button" data-cat="${k}" aria-pressed="false">${c.icon} ${c.he} (${failed.filter((r) => r.cat === k).length})</button>`).join('')}
          </div>
          <h2 class="vh">בעיות שנמצאו</h2>
          <div id="issues">${failed.length ? failed.map((r, i) => issueCard(r, i, !!html)).join('') : `<div class="card empty"><div class="big" aria-hidden="true">🎉</div><h3>לא נמצאו בעיות אוטומטיות</h3><p class="muted">כל הכבוד! עכשיו עוברים על הבדיקות הידניות למטה.</p></div>`}</div>
          <p id="no-match" class="muted" hidden>אין בעיות בסינון הזה.</p>

          ${review.length ? `<h2 class="list-title"><span aria-hidden="true">👀</span> כדאי לבדוק בעין (${review.length})</h2>${review.map((r, i) => issueCard(r, i, !!html, true)).join('')}` : ''}

          <h2 class="list-title"><span aria-hidden="true">✅</span> עבר בהצלחה (${passed.length})</h2>
          <ul class="pass-list">${passed.map((r) => `<li><span aria-hidden="true">✓</span><span>${esc(passTitle(r))}</span><span class="muted small" style="margin-inline-start:auto">${esc(r.sc)}</span></li>`).join('')}</ul>

          <h2 class="list-title"><span aria-hidden="true">🧑‍🦯</span> בדיקות ידניות</h2>
          <p class="muted" style="margin-top:-6px">מחשב לא יכול לבדוק הכל. 10 דקות של בדיקה ידנית משלימות את התמונה.</p>
          <div class="meter" aria-hidden="true"><i id="m-bar"></i></div>
          <div class="manual">${MANUAL.map(([k, t, d]) => `<label><input type="checkbox" data-manual="${k}" ${rep.manual && rep.manual[k] ? 'checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div>
          <p class="muted small" style="margin-top:20px">הבדיקה האוטומטית מכסה חלק מדרישות ת״י 5568 ואינה מחליפה בדיקה של מורשה נגישות או ייעוץ משפטי.</p>
        </div>

        <aside class="card preview" aria-label="תצוגה מקדימה של האתר">
          <div class="pv-bar"><i></i><i></i><i></i><span>${esc(rep.url || rep.name)}</span></div>
          ${html ? `<div class="pv-wrap" id="pv-wrap"><iframe id="pv" sandbox="allow-same-origin" title="תצוגה מקדימה של האתר שנבדק" tabindex="-1"></iframe></div>
          <p class="pv-hint">👁️ לוחצים על "הצגה" ליד בעיה כדי לראות איפה היא בדף.</p>`
          : `<div class="pv-empty"><p>התצוגה המקדימה לא נשמרה לדוח הזה כי הדף גדול מדי.</p>${rep.source === 'url' ? '<button class="btn small soft" type="button" id="pv-rescan">🔄 בדיקה חוזרת</button>' : ''}</div>`}
        </aside>
      </div>`;

    // score animation
    requestAnimationFrame(() => {
      $('.ring .val', main).style.strokeDashoffset = 402 - (402 * rep.score) / 100;
      const b = $('[data-count]', main);
      const still = document.documentElement.classList.contains('a11y-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (still) { b.textContent = rep.score; return; }
      const t0 = performance.now();
      const tickN = (t) => { const k = Math.min(1, (t - t0) / 1300); b.textContent = Math.round(rep.score * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tickN); };
      requestAnimationFrame(tickN);
    });

    // filters
    let fSev = '', fCat = '';
    const apply = () => {
      let shown = 0;
      $$('#issues .issue').forEach((d) => { const ok = (!fSev || d.dataset.sev === fSev) && (!fCat || d.dataset.cat === fCat); d.hidden = !ok; shown += ok; });
      $('#no-match').hidden = !!shown || !failed.length;
    };
    $$('.sev-btn', main).forEach((b) => b.addEventListener('click', () => {
      fSev = fSev === b.dataset.sev ? '' : b.dataset.sev;
      $$('.sev-btn', main).forEach((x) => x.setAttribute('aria-pressed', x.dataset.sev === fSev));
      apply();
      if (fSev) $('#issues').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    $$('.filters button', main).forEach((b) => b.addEventListener('click', () => {
      fCat = b.dataset.cat;
      $$('.filters button', main).forEach((x) => x.setAttribute('aria-pressed', x === b));
      apply();
    }));

    // copy buttons and "show on page"
    main.addEventListener('click', (e) => {
      const c = e.target.closest('[data-copy]');
      if (c) copy(c.closest('figure').querySelector('pre').textContent, 'הקוד הועתק ✓');
      const s = e.target.closest('[data-show]');
      if (s) showOnPage(s.dataset.show);
    });

    // manual checklist
    const meter = () => { const n = $$('[data-manual]', main).filter((x) => x.checked).length; $('#m-bar').style.width = (100 * n) / MANUAL.length + '%'; };
    $$('[data-manual]', main).forEach((x) => x.addEventListener('change', () => {
      const list = history(); const r = list.find((y) => y.id === rep.id);
      if (r) { r.manual = r.manual || {}; r.manual[x.dataset.manual] = x.checked; store.set('history', list); }
      meter();
      if ($$('[data-manual]', main).every((y) => y.checked)) toast('🎉 כל הבדיקות הידניות סומנו');
    }));
    meter();

    // actions
    $('#a-print').addEventListener('click', () => {
      const closed = $$('details:not([open])', main);
      closed.forEach((d) => (d.open = true));
      setTimeout(() => { print(); closed.forEach((d) => (d.open = false)); }, 50);
    });
    $('#a-md').addEventListener('click', () => copy(toMarkdown(rep), 'הדוח הועתק כ-Markdown, אפשר להדביק במייל או ב-GitHub ✓'));
    const rescan = () => scan({ kind: 'url', url: rep.url });
    if ($('#a-rescan')) $('#a-rescan').addEventListener('click', rescan);
    if ($('#pv-rescan')) $('#pv-rescan').addEventListener('click', rescan);

    // preview
    if (html) {
      const f = $('#pv'), wrap = $('#pv-wrap');
      const fit = () => { const s = wrap.clientWidth / 1280; f.style.transform = 'scale(' + s + ')'; wrap.style.height = Math.round(1000 * s) + 'px'; };
      new ResizeObserver(fit).observe(wrap);
      f.srcdoc = html;
    }
  }

  const passTitle = (r) => ({
    statement: 'יש הצהרת נגישות', 'img-alt': 'לכל התמונות יש טקסט חלופי', 'img-alt-quality': 'הטקסטים החלופיים נראים תקינים', 'form-label': 'לכל השדות יש תוויות',
    'button-name': 'לכל הכפתורים יש שם', 'link-name': 'אין קישורים ריקים', 'link-vague': 'הקישורים מתארים לאן הם מובילים', contrast: 'הניגודיות של הטקסט תקינה',
    zoom: 'אפשר להגדיל בטלפון', title: 'יש כותרת לעמוד', headings: 'יש כותרות בעמוד', 'heading-order': 'סדר הכותרות תקין', lang: 'שפת העמוד מוגדרת',
    dir: 'העמוד מוצג מימין לשמאל', skip: 'יש דרך לדלג לתוכן', tabindex: 'סדר המקלדת לא משובש', focus: 'לא נמצא ביטול של סימון הפוקוס', 'iframe-title': 'למסגרות יש כותרות',
    captions: 'לסרטונים יש כתוביות', autoplay: 'אין סאונד שמתנגן לבד', moving: 'אין טקסט רץ', refresh: 'אין רענון אוטומטי', 'dup-id': 'אין id כפולים', tables: 'לטבלאות יש כותרות',
  }[r.id] || r.title);

  function issueCard(r, i, canShow, isReview) {
    const sev = isReview ? 'minor' : r.sev;
    const items = r.items || [];
    return `<details class="issue ${sev}" data-sev="${r.sev}" data-cat="${r.cat}" ${!isReview && i === 0 ? 'open' : ''}>
      <summary>
        <div><h3>${esc(r.title)}</h3><p><span class="tag">${isReview ? 'לבדיקה' : N.SEV[r.sev].he}</span> ${N.CATS[r.cat].icon} ${N.CATS[r.cat].he} · ${esc(r.sc)} (${esc(r.level)})</p></div>
        ${r.count ? `<span class="count" aria-label="${r.count} מקומות">${r.count}</span>` : ''}${chev}
      </summary>
      <div class="issue-body">
        ${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}
        <p><b>למה זה חשוב:</b> ${esc(r.why)}</p>
        <p><b>איך מתקנים:</b> ${esc(r.fix)}</p>
        <div class="code-pair">
          <figure><figcaption>❌ ככה לא</figcaption><pre class="code">${esc(r.bad)}</pre></figure>
          <figure><figcaption>✅ ככה כן</figcaption><pre class="code">${esc(r.good)}</pre><button class="copy" type="button" data-copy>העתקה</button></figure>
        </div>
        ${items.length ? `<b>איפה זה בדף</b><ul class="els">${items.map((it) => `<li>
          ${it.colors ? `<span class="swatch" aria-hidden="true"><i style="background:${it.colors[0]}"></i><i style="background:${it.colors[1]}"></i></span>` : ''}
          <code>${esc(it.snip)}</code>${it.extra ? `<span class="extra">${esc(it.extra)}</span>` : ''}
          ${canShow && it.id ? `<button class="btn small soft" type="button" data-show="${it.id}">👁️ הצגה</button>` : ''}</li>`).join('')}</ul>
          ${r.count > items.length ? `<p class="muted small" style="margin:0">ועוד ${r.count - items.length} מקומות דומים.</p>` : ''}` : ''}
        <a class="more-link" href="${esc(r.link)}" target="_blank" rel="noopener noreferrer">להסבר המלא של ${esc(r.sc)} ↗</a>
      </div>
    </details>`;
  }

  function showOnPage(id) {
    const f = $('#pv');
    const doc = f && f.contentDocument;
    const el = doc && doc.querySelector('[data-ngs="' + id + '"]');
    if (!el) return toast('הרכיב הזה לא מוצג בתצוגה המקדימה');
    if (!doc.getElementById('ngs-style')) {
      const st = doc.createElement('style');
      st.id = 'ngs-style';
      st.textContent = '[data-ngs-hl]{outline:5px solid #FF5C8A!important;outline-offset:4px!important;box-shadow:0 0 0 100vmax rgba(43,33,64,.35)!important;position:relative;z-index:2147483646!important;border-radius:6px}';
      doc.head.append(st);
    }
    doc.querySelectorAll('[data-ngs-hl]').forEach((x) => x.removeAttribute('data-ngs-hl'));
    el.setAttribute('data-ngs-hl', '');
    const r = el.getBoundingClientRect();
    f.contentWindow.scrollTo({ top: f.contentWindow.scrollY + r.top - 260, behavior: 'smooth' });
    const pv = $('.preview');
    if (pv.getBoundingClientRect().top < 0 || pv.getBoundingClientRect().top > innerHeight * 0.6) pv.scrollIntoView({ behavior: 'smooth', block: 'start' });
    pv.classList.remove('flash'); void pv.offsetWidth; pv.classList.add('flash');
  }

  function toMarkdown(rep) {
    const failed = rep.results.filter((r) => r.status === 'fail');
    let md = `# דוח נגישות: ${rep.name}\n${rep.url ? rep.url + '\n' : ''}\nציון: **${rep.score}/100** · ${rep.verdict.he} · נבדק ב-${fmtDate(rep.date)}\n`;
    md += `קריטי ${rep.counts.critical} · חמור ${rep.counts.serious} · בינוני ${rep.counts.moderate} · קל ${rep.counts.minor}\n\n`;
    failed.forEach((r) => {
      md += `## ${r.title} (${N.SEV[r.sev].he}, ${r.sc})\n${r.fix}\n\n\`\`\`html\n${r.good}\n\`\`\`\n`;
      (r.items || []).slice(0, 10).forEach((it) => { md += `- \`${it.snip.replace(/`/g, "'")}\`${it.extra ? ' ' + it.extra : ''}\n`; });
      md += '\n';
    });
    return md + 'נוצר עם Negishon, בודק נגישות לפי ת״י 5568.\n';
  }

  // ---------- history ----------
  function historyView() {
    const list = history();
    main.innerHTML = `<div class="section-title" style="margin-top:0"><h1 style="font-size:2rem">ההיסטוריה שלי</h1>${list.length ? '<button class="btn small danger" type="button" id="clear">🗑️ מחיקת הכל</button>' : ''}</div>
      ${list.length ? `<div class="hist">${list.map((r, i) => `
        <article class="card hist-card pop" style="--i:${i}">
          <span class="mini-score ${band(r.score)}">${r.score}</span>
          <div class="info"><h3>${esc(r.name)}</h3><p>${fmtDate(r.date)} · ${r.counts.critical + r.counts.serious} בעיות חמורות · ${r.results.filter((x) => x.status === 'fail').length} סוגי בעיות</p></div>
          <a class="btn small lilac" href="#/report?id=${r.id}">לדוח</a>
          <button class="btn small soft" type="button" data-del="${r.id}" aria-label="מחיקת הדוח של ${esc(r.name)}">מחיקה</button>
        </article>`).join('')}</div>
        <p class="muted small center" style="margin-top:18px">הדוחות נשמרים רק בדפדפן הזה. 15 הבדיקות האחרונות נשמרות.</p>`
      : `<div class="card empty pop"><div class="big" aria-hidden="true">🗂️</div><h2>עוד לא בדקתם אתרים</h2><p class="muted">כל בדיקה נשמרת כאן כדי שתוכלו לחזור אליה ולהשוות.</p><a class="btn lilac" href="#/">🔍 לבדיקה ראשונה</a></div>`}`;
    $$('[data-del]', main).forEach((b) => b.addEventListener('click', () => { store.set('history', history().filter((r) => r.id !== b.dataset.del)); historyView(); toast('הדוח נמחק'); }));
    const clear = $('#clear');
    if (clear) clear.addEventListener('click', () => {
      if (clear.dataset.sure) { store.set('history', []); historyView(); toast('ההיסטוריה נמחקה'); return; }
      clear.dataset.sure = '1'; clear.textContent = 'בטוחים? לחצו שוב';
      setTimeout(() => { if (clear.isConnected) { delete clear.dataset.sure; clear.textContent = '🗑️ מחיקת הכל'; } }, 3500);
    });
  }

  // ---------- accessibility statement generator ----------
  function statement(q) {
    const rep = q.get('id') ? findReport(q.get('id')) : history()[0];
    const saved = store.get('statement', {});
    const failed = rep ? rep.results.filter((r) => r.status === 'fail' && r.id !== 'statement') : [];
    const today = new Date().toISOString().slice(0, 10);
    const v = {
      org: saved.org || '', site: saved.site || (rep && rep.url) || '', level: saved.level || (failed.length ? 'partial' : 'full'),
      date: saved.date || (rep ? new Date(rep.date).toISOString().slice(0, 10) : today), name: saved.name || '', phone: saved.phone || '', email: saved.email || '',
      done: saved.done || 'מבנה כותרות ברור, טקסט חלופי לתמונות, תוויות לכל שדות הטפסים, ניגודיות צבעים מספקת, ניווט מלא במקלדת ותפריט נגישות.',
      gaps: rep ? failed.map((r) => r.title).join('\n') : (saved.gaps || ''),
    };
    main.innerHTML = `
      <section class="hero pop" style="padding-top:0"><h1>מחולל <em>הצהרת נגישות</em></h1>
      <p>ממלאים כמה פרטים ומקבלים טיוטה מסודרת לפי מה שהתקנות דורשות.${rep ? ' החלקים שעוד לא נגישים מולאו מתוך הדוח של ' + esc(rep.name) + '.' : ''}</p></section>
      <div class="st-grid">
        <form class="card st-form pop" style="--i:1" id="st-form">
          <label class="field">שם העסק או הארגון<input name="org" value="${esc(v.org)}" placeholder="מאפיית הדבש בע״מ" autocomplete="organization"></label>
          <label class="field">כתובת האתר<input name="site" value="${esc(v.site)}" dir="ltr" placeholder="https://www.example.co.il" inputmode="url"></label>
          <div class="two">
            <label class="field">רמת ההתאמה<select name="level"><option value="full" ${v.level === 'full' ? 'selected' : ''}>מלאה, ברמה AA</option><option value="partial" ${v.level === 'partial' ? 'selected' : ''}>חלקית</option></select></label>
            <label class="field">תאריך הבדיקה האחרונה<input name="date" type="date" value="${esc(v.date)}"></label>
          </div>
          <label class="field">שם רכז או רכזת הנגישות<input name="name" value="${esc(v.name)}" autocomplete="name"></label>
          <div class="two">
            <label class="field">טלפון<input name="phone" value="${esc(v.phone)}" type="tel" dir="ltr" autocomplete="tel"></label>
            <label class="field">אימייל<input name="email" value="${esc(v.email)}" type="email" dir="ltr" autocomplete="email"></label>
          </div>
          <label class="field">מה הונגש באתר<textarea name="done" rows="3">${esc(v.done)}</textarea></label>
          <label class="field">חלקים שעדיין לא נגישים (שורה לכל אחד)<textarea name="gaps" rows="4">${esc(v.gaps)}</textarea></label>
          <div class="row">
            <button class="btn lilac" type="button" id="st-copy">📋 העתקת הטקסט</button>
            <button class="btn soft" type="button" id="st-dl">⬇️ הורדה כעמוד HTML</button>
          </div>
          <p class="muted small" style="margin:0">טיוטה בלבד, לא ייעוץ משפטי. מומלץ לעבור עליה עם מורשה נגישות.</p>
        </form>
        <article class="card st-paper pop" style="--i:2" id="st-out" aria-live="polite"></article>
      </div>`;
    const form = $('#st-form'), out = $('#st-out');
    const val = () => Object.fromEntries(new FormData(form));
    const build = () => {
      const d = val();
      const org = d.org || '[שם העסק]';
      const date = d.date ? new Date(d.date).toLocaleDateString('he-IL') : '[תאריך]';
      const gaps = (d.gaps || '').split('\n').map((s) => s.trim()).filter(Boolean);
      return `<h2>הצהרת נגישות</h2>
        <p>${esc(org)} רואה חשיבות רבה במתן שירות שוויוני לכל הלקוחות, ופועלת כדי שהאתר${d.site ? ' <span dir="ltr">' + esc(d.site) + '</span>' : ''} יהיה נגיש לאנשים עם מוגבלות.</p>
        <h3>רמת הנגישות</h3>
        <p>האתר הותאם ${d.level === 'full' ? 'באופן מלא' : 'באופן חלקי'} לדרישות תקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות לשירות), התשע״ג-2013, ולתקן הישראלי ת״י 5568 ברמה AA, המבוסס על הנחיות WCAG 2.0.</p>
        <h3>מה הונגש</h3><p>${esc(d.done)}</p>
        ${gaps.length ? `<h3>חלקים שעדיין אינם נגישים</h3><p>אנחנו ממשיכים לעבוד על החלקים הבאים:</p><ul>${gaps.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>` : ''}
        <h3>נתקלתם בבעיה?</h3>
        <p>אם מצאתם רכיב באתר שאינו נגיש, נשמח שתספרו לנו ונטפל בו בהקדם. פרטי רכז${d.name ? '/ת' : ''} הנגישות:</p>
        <ul><li>שם: ${esc(d.name || '[שם]')}</li><li>טלפון: <span dir="ltr">${esc(d.phone || '[טלפון]')}</span></li><li>אימייל: <span dir="ltr">${esc(d.email || '[אימייל]')}</span></li></ul>
        <p>ההצהרה עודכנה בתאריך ${date}.</p>`;
    };
    const paint = () => { out.innerHTML = build(); store.set('statement', { ...val(), gaps: val().gaps }); };
    form.addEventListener('input', paint);
    paint();
    $('#st-copy').addEventListener('click', () => copy(out.innerText, 'ההצהרה הועתקה ✓'));
    $('#st-dl').addEventListener('click', () => {
      const page = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>הצהרת נגישות</title><style>body{font-family:Arial,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;line-height:1.7;color:#222}h2{font-size:1.8rem}</style></head><body><main>${build()}</main></body></html>`;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([page], { type: 'text/html' }));
      a.download = 'accessibility.html';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('הקובץ ירד ✓ מעלים אותו לאתר ומקשרים מהפוטר');
    });
  }

  // ---------- the site's own statement ----------
  function a11yPage() {
    main.innerHTML = `<article class="card doc-page pop" style="max-width:820px;margin:0 auto">
      <h1>הצהרת נגישות</h1>
      <p>נגישון נבנה כדי לעזור לאתרים להיות נגישים, ולכן גם הוא עצמו נבנה בהתאם לתקן הישראלי ת״י 5568 ברמה AA.</p>
      <h2>מה יש באתר</h2>
      <ul>
        <li>תפריט נגישות שאפשר לגרור לכל מקום (או להזיז עם החצים): הגדלת טקסט, ניגודיות גבוהה, עצירת אנימציות, הדגשת קישורים וגופן פשוט.</li>
        <li>מצב כהה, וכיבוד של הגדרות המערכת להפחתת תנועה.</li>
        <li>ניווט מלא במקלדת, קישור "דילוג לתוכן" ופוקוס גלוי.</li>
        <li>כותרות היררכיות, תוויות לכל השדות, וטקסט חלופי לתמונות.</li>
        <li>עיצוב שמתאים לטלפון ומאפשר הגדלה.</li>
      </ul>
      <h2>מגבלות ידועות</h2>
      <p>התצוגה המקדימה בדוח מציגה אתרים של צד שלישי כמו שהם, כולל הבעיות שלהם. כל המידע שבה מופיע גם ברשימת הבעיות.</p>
      <h2>יצירת קשר</h2>
      <p>מצאתם משהו לא נגיש? אפשר לפתוח דיווח ב-<a href="https://github.com/NoyaAdivi/negishon/issues" target="_blank" rel="noopener noreferrer">GitHub</a> או לכתוב לנויה ב-<a href="https://www.linkedin.com/in/noya-adivi" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
      <p class="muted">עודכן בדצמבר 2026.</p>
    </article>`;
  }

  go();
})();
