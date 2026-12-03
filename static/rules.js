// Negishon audit engine. Runs in the browser on a rendered page (a sandboxed iframe) and checks it
// against the Israeli standard SI 5568 part 1 (WCAG 2.0 level AA with the Israeli additions).
(() => {
  const SEV = {
    critical: { w: 12, he: 'קריטי' },
    serious: { w: 7, he: 'חמור' },
    moderate: { w: 3.5, he: 'בינוני' },
    minor: { w: 1.5, he: 'קל' },
  };
  const CATS = {
    law: { he: 'דרישות החוק', icon: '⚖️' },
    images: { he: 'תמונות ומדיה', icon: '🖼️' },
    forms: { he: 'טפסים וכפתורים', icon: '📝' },
    color: { he: 'צבעים וניגודיות', icon: '🎨' },
    structure: { he: 'מבנה וכותרות', icon: '🧱' },
    nav: { he: 'ניווט ומקלדת', icon: '⌨️' },
    lang: { he: 'שפה וכיווניות', icon: '🔤' },
  };
  const ANCHOR = {
    '1.1.1': 'text-equiv-all', '1.2.2': 'media-equiv-captions', '1.3.1': 'content-structure-separation-programmatic',
    '1.3.2': 'content-structure-separation-sequence', '1.4.2': 'visual-audio-contrast-dis-audio', '1.4.3': 'visual-audio-contrast-contrast',
    '1.4.4': 'visual-audio-contrast-scale', '2.2.1': 'time-limits-required-behaviors', '2.2.2': 'time-limits-pause',
    '2.4.1': 'navigation-mechanisms-skip', '2.4.2': 'navigation-mechanisms-title', '2.4.3': 'navigation-mechanisms-focus-order',
    '2.4.4': 'navigation-mechanisms-refs', '2.4.7': 'navigation-mechanisms-focus-visible', '2.4.10': 'navigation-mechanisms-headings',
    '3.1.1': 'meaning-doc-lang-id', '3.3.2': 'minimize-error-cues', '4.1.1': 'ensure-compat-parses', '4.1.2': 'ensure-compat-rsv',
  };
  const SII = 'https://www.sii.org.il/he/lobby/standardization/standard-page?id=6751';
  const linkFor = (sc) => (ANCHOR[sc] ? 'https://www.w3.org/TR/WCAG20/#' + ANCHOR[sc] : SII);

  // ---------- helpers ----------
  let nid = 0;
  const txt = (s) => (s || '').replace(/\s+/g, ' ').trim();
  const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  const tag = (el) => { if (!el.hasAttribute('data-ngs')) el.setAttribute('data-ngs', String(++nid)); return el.getAttribute('data-ngs'); };
  const snip = (el) => {
    const c = el.cloneNode(false);
    c.removeAttribute('data-ngs');
    for (const a of [...c.attributes]) if (a.value.length > 70) c.setAttribute(a.name, a.value.slice(0, 60) + '…');
    let h = c.outerHTML.replace(/\s+/g, ' ');
    const close = h.lastIndexOf('</');
    if (close > 0) { h = h.slice(0, close); const t = txt(el.textContent); if (t) h += clip(t, 40); }
    return clip(h, 200);
  };
  const rec = (el, extra) => ({ id: tag(el), snip: snip(el), extra: extra || '' });

  function make(doc, win) {
    const cs = (el) => win.getComputedStyle(el);
    const shown = (el) => {
      if (el.closest('[hidden],[aria-hidden="true"],template,noscript,head')) return false;
      const s = cs(el);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      return el.getClientRects().length > 0;
    };
    const inner = (el) => {
      let s = '';
      el.childNodes.forEach((n) => {
        if (n.nodeType === 3) s += n.textContent;
        else if (n.nodeType === 1) {
          if (n.getAttribute('aria-hidden') === 'true') return;
          const t = n.tagName.toLowerCase();
          if (t === 'img' || (t === 'input' && n.type === 'image')) s += ' ' + (n.getAttribute('alt') || n.getAttribute('aria-label') || '');
          else if (t === 'svg') s += ' ' + (n.getAttribute('aria-label') || (n.querySelector('title') || {}).textContent || '');
          else if (t === 'script' || t === 'style') return;
          else s += ' ' + (n.getAttribute('aria-label') || inner(n));
        }
      });
      return s;
    };
    const byIds = (ids) => txt(ids.split(/\s+/).map((id) => doc.getElementById(id)).filter(Boolean).map((e) => inner(e)).join(' '));
    const name = (el) => {
      const lb = el.getAttribute('aria-labelledby');
      if (lb && byIds(lb)) return byIds(lb);
      if (txt(el.getAttribute('aria-label'))) return txt(el.getAttribute('aria-label'));
      return txt(inner(el)) || txt(el.getAttribute('title'));
    };
    const labelOf = (el) => {
      const lb = el.getAttribute('aria-labelledby');
      if (lb && byIds(lb)) return byIds(lb);
      if (txt(el.getAttribute('aria-label'))) return txt(el.getAttribute('aria-label'));
      if (el.id) {
        const l = doc.querySelector('label[for="' + win.CSS.escape(el.id) + '"]');
        if (l && txt(inner(l))) return txt(inner(l));
      }
      const p = el.closest('label');
      if (p && txt(inner(p))) return txt(inner(p));
      return txt(el.getAttribute('title'));
    };
    return { cs, shown, inner, name, labelOf };
  }

  // colors: computed styles are usually rgb()/rgba(); anything else is normalized through a canvas
  const ctx2d = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const colorCache = new Map();
  const parseColor = (c) => {
    if (colorCache.has(c)) return colorCache.get(c);
    let out = null;
    const m = c.match(/^rgba?\(([^)]+)\)$/);
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : parseFloat(v)));
      out = [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
    } else if (c && c !== 'transparent') {
      ctx2d.clearRect(0, 0, 1, 1); ctx2d.fillStyle = '#000'; ctx2d.fillStyle = c; ctx2d.fillRect(0, 0, 1, 1);
      const d = ctx2d.getImageData(0, 0, 1, 1).data;
      out = [d[0], d[1], d[2], d[3] / 255];
    } else out = [0, 0, 0, 0];
    colorCache.set(c, out);
    return out;
  };
  const blend = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

  // ---------- rules ----------
  const RULES = [
    {
      id: 'statement', cat: 'law', sev: 'critical', sc: 'תקנה 35', level: 'חוק',
      title: 'אין באתר הצהרת נגישות',
      why: 'תקנות שוויון זכויות לאנשים עם מוגבלות מחייבות כל אתר של עסק או שירות בישראל לפרסם הצהרת נגישות: מה הונגש, מה עדיין לא, ופרטי קשר של רכז הנגישות. אתר בלי הצהרה חשוף לתביעה גם אם הוא נגיש.',
      fix: 'מוסיפים עמוד "הצהרת נגישות" וקישור אליו מכל עמוד (בדרך כלל בפוטר). אפשר ליצור טיוטה מוכנה במחולל ההצהרות של נגישון.',
      bad: '<footer>\n  <a href="/contact">צור קשר</a>\n</footer>',
      good: '<footer>\n  <a href="/contact">צור קשר</a>\n  <a href="/accessibility">הצהרת נגישות</a>\n</footer>',
      run({ doc, overlay }) {
        const re = /הצהרת\s*ה?נגישות|accessibility\s*statement/i;
        const linkRe = /accessib|negishut|nagishut|%D7%A0%D7%92%D7%99%D7%A9/i;
        const found = [...doc.querySelectorAll('a')].some((a) => re.test(a.textContent) || re.test(a.getAttribute('aria-label') || '') || linkRe.test(a.getAttribute('href') || ''))
          || re.test(doc.body ? doc.body.textContent : '');
        if (found) return { status: 'pass' };
        if (overlay) return { status: 'review', note: 'באתר יש תוסף נגישות (' + overlay + '). ייתכן שההצהרה נמצאת בתוכו. ודאו שהיא קיימת, מעודכנת וכוללת פרטי קשר.' };
        return { status: 'fail', note: 'לא נמצא קישור או טקסט של הצהרת נגישות בעמוד שנבדק.' };
      },
    },
    {
      id: 'img-alt', cat: 'images', sev: 'critical', sc: '1.1.1', level: 'A',
      title: 'תמונות בלי טקסט חלופי (alt)',
      why: 'קורא מסך לא יכול לראות תמונה. בלי alt הוא מקריא את שם הקובץ או מדלג, ומשתמש עיוור מפספס את המידע. זו אחת התביעות הנפוצות ביותר.',
      fix: 'לכל תמונה מוסיפים alt שמתאר את מה שחשוב בה. לתמונה דקורטיבית בלבד כותבים alt ריק (alt="") כדי שקורא המסך ידלג.',
      bad: '<img src="cake.jpg">',
      good: '<img src="cake.jpg" alt="עוגת שוקולד עם תותים">\n<img src="divider.png" alt="">',
      run({ doc, h }) {
        const items = [];
        doc.querySelectorAll('img, input[type="image"], area[href]').forEach((el) => {
          if (el.tagName !== 'AREA' && !h.shown(el)) return;
          if (el.getAttribute('role') === 'presentation' || el.getAttribute('role') === 'none') return;
          if (!el.hasAttribute('alt') && !txt(el.getAttribute('aria-label')) && !el.getAttribute('aria-labelledby') && !txt(el.getAttribute('title'))) items.push(rec(el));
        });
        doc.querySelectorAll('svg[role="img"]').forEach((el) => {
          if (h.shown(el) && !h.name(el)) items.push(rec(el, 'SVG עם role="img" בלי שם'));
        });
        return { items };
      },
    },
    {
      id: 'img-alt-quality', cat: 'images', sev: 'minor', sc: '1.1.1', level: 'A',
      title: 'טקסט חלופי שלא אומר כלום',
      why: 'alt כמו "image", "תמונה" או שם קובץ טכני נשמע לקורא המסך כמו רעש. המשתמש יודע שיש תמונה, אבל לא מה יש בה.',
      fix: 'מחליפים בתיאור קצר של התוכן או המטרה של התמונה. בתמונה שהיא קישור, מתארים לאן הקישור מוביל.',
      bad: '<img src="IMG_4021.jpg" alt="IMG_4021.jpg">',
      good: '<img src="IMG_4021.jpg" alt="החנות שלנו ברחוב הרצל, מבחוץ">',
      run({ doc, h }) {
        const bad = /^(image|img|photo|picture|pic|graphic|logo|icon|banner|תמונה|תמונות|איור|לוגו|אייקון|באנר|\d+)$|\.(jpe?g|png|gif|webp|svg|avif)$|^(img|dsc|image|screenshot)[-_ ]?\d+/i;
        const items = [];
        doc.querySelectorAll('img[alt]').forEach((el) => {
          const a = txt(el.getAttribute('alt'));
          if (a && h.shown(el) && bad.test(a)) items.push(rec(el, 'alt="' + clip(a, 40) + '"'));
        });
        return { items };
      },
    },
    {
      id: 'form-label', cat: 'forms', sev: 'critical', sc: '1.3.1', level: 'A',
      title: 'שדות טופס בלי תווית',
      why: 'משתמש בקורא מסך שומע "תיבת עריכה" ולא יודע מה להקליד. placeholder לבד לא מספיק: הוא נעלם כשמתחילים להקליד ולא תמיד מוקרא.',
      fix: 'מחברים לכל שדה <label> עם for שמצביע על ה-id שלו. אם אין מקום לתווית גלויה, משתמשים ב-aria-label.',
      bad: '<input type="email" placeholder="אימייל">',
      good: '<label for="email">אימייל</label>\n<input type="email" id="email" autocomplete="email">',
      run({ doc, h }) {
        const items = [];
        doc.querySelectorAll('input, select, textarea').forEach((el) => {
          const t = (el.getAttribute('type') || '').toLowerCase();
          if (['hidden', 'submit', 'reset', 'button', 'image'].includes(t)) return;
          if (!h.shown(el) || h.labelOf(el)) return;
          items.push(rec(el, el.getAttribute('placeholder') ? 'יש רק placeholder' : ''));
        });
        return { items };
      },
    },
    {
      id: 'button-name', cat: 'forms', sev: 'serious', sc: '4.1.2', level: 'A',
      title: 'כפתורים בלי שם',
      why: 'כפתור עם אייקון בלבד (למשל 🔍 או ☰) מוקרא כ"כפתור" בלי הסבר. אי אפשר לדעת מה הוא עושה.',
      fix: 'נותנים לכפתור טקסט, או aria-label שמתאר את הפעולה. לאייקון עצמו מוסיפים aria-hidden="true".',
      bad: '<button><i class="icon-search"></i></button>',
      good: '<button aria-label="חיפוש">\n  <i class="icon-search" aria-hidden="true"></i>\n</button>',
      run({ doc, h }) {
        const items = [];
        doc.querySelectorAll('button, [role="button"], input[type="button"], input[type="submit"], input[type="reset"]').forEach((el) => {
          if (!h.shown(el)) return;
          if (el.tagName === 'INPUT') {
            if (el.type !== 'button' || txt(el.value) || h.labelOf(el)) return;
          } else if (h.name(el)) return;
          items.push(rec(el));
        });
        return { items };
      },
    },
    {
      id: 'link-name', cat: 'nav', sev: 'serious', sc: '2.4.4', level: 'A',
      title: 'קישורים ריקים',
      why: 'קישור שמכיל רק אייקון או תמונה בלי alt מוקרא ככתובת ארוכה או בכלל לא. אייקוני רשתות חברתיות הם החשודים הקבועים.',
      fix: 'מוסיפים aria-label לקישור, או alt לתמונה שבתוכו, שאומר לאן הוא מוביל.',
      bad: '<a href="https://instagram.com/shop"><svg>…</svg></a>',
      good: '<a href="https://instagram.com/shop" aria-label="האינסטגרם שלנו">\n  <svg aria-hidden="true">…</svg>\n</a>',
      run({ doc, h }) {
        const items = [];
        doc.querySelectorAll('a[href]').forEach((el) => { if (h.shown(el) && !h.name(el)) items.push(rec(el)); });
        return { items };
      },
    },
    {
      id: 'link-vague', cat: 'nav', sev: 'minor', sc: '2.4.4', level: 'A',
      title: 'קישורים עם טקסט כללי מדי',
      why: 'משתמשי קורא מסך עוברים לפעמים רק על רשימת הקישורים בעמוד. עשרה קישורים של "לחצו כאן" או "קראו עוד" לא אומרים לאן הולכים.',
      fix: 'כותבים בקישור עצמו לאן הוא מוביל, או מוסיפים aria-label מלא.',
      bad: '<a href="/menu">לחצו כאן</a>',
      good: '<a href="/menu">לתפריט המלא</a>',
      run({ doc, h }) {
        const re = /^(לחצו? כאן|לחצי כאן|כאן|קרא עוד|קראו עוד|קראי עוד|לפרטים|לפרטים נוספים|עוד|המשך|למידע נוסף|click here|here|read more|more|learn more|details)$/i;
        const items = [];
        doc.querySelectorAll('a[href]').forEach((el) => {
          const n = txt(el.getAttribute('aria-label')) || txt(h.inner(el));
          if (h.shown(el) && re.test(n.replace(/[.!»›>←→]+$/g, '').trim())) items.push(rec(el, '"' + n + '"'));
        });
        return { items };
      },
    },
    {
      id: 'contrast', cat: 'color', sev: 'serious', sc: '1.4.3', level: 'AA',
      title: 'ניגודיות צבעים נמוכה מדי',
      why: 'טקסט בהיר על רקע בהיר (אפור על לבן, ורוד על תכלת) קשה לקריאה לאנשים עם ראייה ירודה, למבוגרים ולכל מי שגולש בשמש. התקן דורש יחס של 4.5:1 לפחות, או 3:1 לטקסט גדול.',
      fix: 'מכהים את הטקסט או מבהירים את הרקע עד שהיחס עובר את הסף. ליד כל ממצא מופיעים הצבעים והיחס שנמדד.',
      bad: '.price { color: #B9B9B9; background: #FFFFFF; } /* 1.9:1 */',
      good: '.price { color: #6B6B6B; background: #FFFFFF; } /* 5.3:1 */',
      run({ doc, win, h }) {
        const groups = new Map();
        let unknown = 0, checked = 0;
        const walker = doc.createTreeWalker(doc.body, 4);
        const seen = new Set();
        let n;
        while ((n = walker.nextNode()) && checked < 2500) {
          if (!n.textContent.trim()) continue;
          const el = n.parentElement;
          if (!el || seen.has(el)) continue;
          seen.add(el);
          if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION|TITLE)$/.test(el.tagName) || !h.shown(el)) continue;
          checked++;
          const s = h.cs(el);
          let bg = null, layers = [];
          for (let e = el; e; e = e.parentElement) {
            const es = h.cs(e);
            if (es.backgroundImage && es.backgroundImage !== 'none') { bg = 'img'; break; }
            const c = parseColor(es.backgroundColor);
            if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
          }
          if (bg === 'img') { unknown++; continue; }
          let base = [255, 255, 255, 1];
          for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
          const fg = blend(parseColor(s.color), base);
          const size = parseFloat(s.fontSize), bold = parseInt(s.fontWeight, 10) >= 700;
          const large = size >= 24 || (size >= 18.66 && bold);
          const need = large ? 3 : 4.5;
          const r = ratio(fg, base);
          if (r + 0.005 < need) {
            const key = hex(fg) + hex(base) + need;
            const g = groups.get(key);
            if (g) g.n++; else groups.set(key, { el, r, need, fg: hex(fg), bg: hex(base), n: 1 });
          }
        }
        const items = [...groups.values()].sort((a, b) => a.r - b.r).map((g) => {
          const it = rec(g.el, 'יחס ' + g.r.toFixed(1) + ':1, נדרש ' + g.need + ':1' + (g.n > 1 ? ' · מופיע ב-' + g.n + ' מקומות' : ''));
          it.colors = [g.fg, g.bg];
          return it;
        });
        return { items, note: unknown ? unknown + ' קטעי טקסט יושבים על תמונת רקע או גרדיאנט, ואת אלה צריך לבדוק בעין.' : '' };
      },
    },
    {
      id: 'zoom', cat: 'color', sev: 'serious', sc: '1.4.4', level: 'AA',
      title: 'האתר חוסם הגדלה בטלפון',
      why: 'user-scalable=no או maximum-scale נמוך מונעים צביטה להגדלה. אנשים עם לקות ראייה פשוט לא יכולים לקרוא את האתר בנייד.',
      fix: 'מוחקים את user-scalable ואת maximum-scale מתגית ה-viewport.',
      bad: '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">',
      good: '<meta name="viewport" content="width=device-width, initial-scale=1">',
      run({ doc }) {
        const m = doc.querySelector('meta[name="viewport"]');
        if (!m) return { status: 'pass' };
        const c = (m.getAttribute('content') || '').toLowerCase().replace(/\s/g, '');
        const max = (c.match(/maximum-scale=([\d.]+)/) || [])[1];
        if (/user-scalable=(no|0)/.test(c) || (max && parseFloat(max) < 2)) return { items: [rec(m)] };
        return { status: 'pass' };
      },
    },
    {
      id: 'title', cat: 'structure', sev: 'serious', sc: '2.4.2', level: 'A',
      title: 'לעמוד אין כותרת (title)',
      why: 'הכותרת היא הדבר הראשון שקורא מסך מקריא כשנכנסים לעמוד, והיא מופיעה בלשונית ובתוצאות החיפוש.',
      fix: 'מוסיפים <title> שמתאר את העמוד ואת האתר.',
      bad: '<head>\n  <meta charset="utf-8">\n</head>',
      good: '<head>\n  <meta charset="utf-8">\n  <title>תפריט | מאפיית הדבש</title>\n</head>',
      run({ doc }) { return txt(doc.title) ? { status: 'pass' } : { status: 'fail', note: 'תגית title חסרה או ריקה.' }; },
    },
    {
      id: 'headings', cat: 'structure', sev: 'serious', sc: '2.4.10', level: 'AA (בתקן הישראלי)',
      title: 'אין כותרות בעמוד',
      why: 'התקן הישראלי מחייב מבנה כותרות היררכי (בתקן הבינלאומי זו המלצה בלבד). משתמשי קורא מסך קופצים בין כותרות כמו שאתם סורקים את העמוד בעיניים.',
      fix: 'מסמנים כל כותרת אמיתית ב-h1 עד h6, ולא ב-div עם פונט גדול.',
      bad: '<div class="big-title">המוצרים שלנו</div>',
      good: '<h2>המוצרים שלנו</h2>',
      run({ doc }) { return doc.querySelector('h1,h2,h3,h4,h5,h6,[role="heading"]') ? { status: 'pass' } : { status: 'fail', note: 'לא נמצאה אף כותרת מסומנת.' }; },
    },
    {
      id: 'heading-order', cat: 'structure', sev: 'moderate', sc: '2.4.10', level: 'AA (בתקן הישראלי)',
      title: 'סדר כותרות שבור',
      why: 'קפיצה מ-h2 ל-h4, או עמוד בלי h1, שוברים את "תוכן העניינים" שקורא המסך בונה. המשתמש חושב שפספס חלק.',
      fix: 'דואגים ל-h1 אחד שמתאר את העמוד, ושכל רמה יורדת בצעד אחד. את הגודל קובעים ב-CSS, לא ברמת הכותרת.',
      bad: '<h1>מאפיית הדבש</h1>\n<h4>עוגות</h4>',
      good: '<h1>מאפיית הדבש</h1>\n<h2>עוגות</h2>',
      run({ doc, h }) {
        const hs = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"][aria-level]')].filter((e) => h.shown(e));
        if (!hs.length) return { status: 'na' };
        const items = [];
        const lvl = (e) => (/^H\d$/.test(e.tagName) ? +e.tagName[1] : +e.getAttribute('aria-level') || 2);
        if (!hs.some((e) => lvl(e) === 1)) items.push(rec(hs[0], 'אין h1 בעמוד'));
        let prev = 0;
        hs.forEach((e) => { const l = lvl(e); if (prev && l > prev + 1) items.push(rec(e, 'קפיצה מ-h' + prev + ' ל-h' + l)); prev = l; });
        return { items };
      },
    },
    {
      id: 'lang', cat: 'lang', sev: 'serious', sc: '3.1.1', level: 'A',
      title: 'שפת העמוד לא מוגדרת נכון',
      why: 'בלי lang="he" קורא המסך מנסה לקרוא עברית במבטא אנגלי, וזה נשמע כמו ג׳יבריש.',
      fix: 'מוסיפים lang לתגית html, לפי שפת התוכן העיקרית.',
      bad: '<html>',
      good: '<html lang="he" dir="rtl">',
      run({ doc, isHebrew }) {
        const l = (doc.documentElement.getAttribute('lang') || '').toLowerCase();
        if (!l) return { status: 'fail', note: 'לתגית html אין מאפיין lang.' };
        if (isHebrew && !/^(he|iw)/.test(l)) return { status: 'fail', note: 'התוכן בעברית אבל השפה מוגדרת כ-"' + l + '".' };
        return { status: 'pass' };
      },
    },
    {
      id: 'dir', cat: 'lang', sev: 'moderate', sc: '1.3.2', level: 'A',
      title: 'עמוד בעברית בלי כיווניות מימין לשמאל',
      why: 'בלי dir="rtl" סימני פיסוק, מספרים וסוגריים קופצים למקום הלא נכון, וסדר הקריאה משתבש.',
      fix: 'מוסיפים dir="rtl" לתגית html (או ל-body).',
      bad: '<html lang="he">',
      good: '<html lang="he" dir="rtl">',
      run({ doc, h, isHebrew }) {
        if (!isHebrew) return { status: 'na' };
        return h.cs(doc.body).direction === 'rtl' ? { status: 'pass' } : { status: 'fail', note: 'התוכן בעברית אבל העמוד מוצג משמאל לימין.' };
      },
    },
    {
      id: 'skip', cat: 'nav', sev: 'moderate', sc: '2.4.1', level: 'A',
      title: 'אין דרך לדלג על התפריט',
      why: 'מי שגולש עם מקלדת צריך לעבור על כל קישורי התפריט בכל עמוד מחדש, לפני שמגיע לתוכן.',
      fix: 'עוטפים את התוכן הראשי ב-<main>, ומוסיפים בתחילת העמוד קישור "דילוג לתוכן" שמופיע בפוקוס.',
      bad: '<div class="content">…</div>',
      good: '<a href="#main" class="skip-link">דילוג לתוכן</a>\n…\n<main id="main">…</main>',
      run({ doc }) {
        if (doc.querySelector('main, [role="main"]')) return { status: 'pass' };
        const first = [...doc.querySelectorAll('a[href^="#"]')].slice(0, 5);
        if (first.some((a) => /דלג|דילוג|לתוכן|skip/i.test(a.textContent))) return { status: 'pass' };
        return { status: 'fail', note: 'לא נמצאו <main> ולא קישור דילוג.' };
      },
    },
    {
      id: 'tabindex', cat: 'nav', sev: 'moderate', sc: '2.4.3', level: 'A',
      title: 'tabindex חיובי משבש את סדר המקלדת',
      why: 'tabindex="1" ומעלה מקפיץ את הפוקוס לפי מספרים במקום לפי סדר העמוד. משתמשי מקלדת מאבדים את הדרך.',
      fix: 'משתמשים רק ב-tabindex="0" (כדי להוסיף לסדר) או "-1" (לפוקוס מקוד). את הסדר קובעים לפי סדר ה-HTML.',
      bad: '<input tabindex="3">',
      good: '<input>',
      run({ doc }) { return { items: [...doc.querySelectorAll('[tabindex]')].filter((e) => parseInt(e.getAttribute('tabindex'), 10) > 0).map((e) => rec(e, 'tabindex=' + e.getAttribute('tabindex'))) }; },
    },
    {
      id: 'focus', cat: 'nav', sev: 'moderate', sc: '2.4.7', level: 'AA',
      title: 'הסימון של הפוקוס הוסר',
      why: 'outline: none מעלים את המסגרת שמראה איפה אתם במקלדת. זה כמו לגלוש בלי לראות את העכבר.',
      fix: 'לא מוחקים outline. אם המסגרת מכוערת, מעצבים אותה מחדש עם :focus-visible.',
      bad: ':focus { outline: none; }',
      good: ':focus-visible {\n  outline: 3px solid #8B7BFF;\n  outline-offset: 2px;\n}',
      run({ doc }) {
        const items = [];
        let blocked = 0;
        const scan = (rules, sheet) => {
          for (const r of rules) {
            if (r.cssRules && !r.selectorText) { scan(r.cssRules, sheet); continue; }
            if (!r.selectorText || !/:focus(?!-within)|^\*$|^a$|^button$/.test(r.selectorText)) continue;
            const st = r.style;
            if ((st.outlineStyle === 'none' || st.outlineWidth === '0px' || st.outline === '0' || st.outline === 'none') && !st.boxShadow && !st.borderColor && !st.backgroundColor) {
              if (/:focus/.test(r.selectorText) || r.selectorText === '*') items.push({ id: '', snip: clip(r.cssText, 160), extra: sheet.href ? 'בקובץ ' + clip(sheet.href.split('/').pop() || '', 40) : 'בתגית style' });
            }
          }
        };
        for (const sheet of doc.styleSheets) {
          try { scan(sheet.cssRules, sheet); } catch (e) { blocked++; }
        }
        return { items: items.slice(0, 12), note: blocked ? blocked + ' קבצי עיצוב מאתרים חיצוניים לא נגישים לבדיקה. בדקו פוקוס עם Tab.' : '' };
      },
    },
    {
      id: 'iframe-title', cat: 'nav', sev: 'moderate', sc: '4.1.2', level: 'A',
      title: 'מסגרות מוטמעות בלי כותרת',
      why: 'סרטון יוטיוב, מפה או טופס שמוטמעים ב-iframe מוקראים כ"מסגרת" בלי הסבר מה יש בפנים.',
      fix: 'מוסיפים title שמתאר את התוכן של ה-iframe.',
      bad: '<iframe src="https://www.google.com/maps/embed?…"></iframe>',
      good: '<iframe src="https://www.google.com/maps/embed?…"\n  title="מפה: מאפיית הדבש, הרצל 10 חולון"></iframe>',
      run({ doc, h }) { return { items: [...doc.querySelectorAll('iframe')].filter((e) => h.shown(e) && !txt(e.getAttribute('title')) && !txt(e.getAttribute('aria-label'))).map((e) => rec(e)) }; },
    },
    {
      id: 'captions', cat: 'images', sev: 'moderate', sc: '1.2.2', level: 'AA (בתקן הישראלי)',
      title: 'סרטונים בלי כתוביות',
      why: 'אנשים חירשים וכבדי שמיעה לא מקבלים את המידע שנאמר בסרטון. התקן הישראלי מחמיר כאן ודורש חלופה גם במקרים שבתקן הבינלאומי הם המלצה.',
      fix: 'מוסיפים קובץ כתוביות (track) לכל וידאו עם דיבור. ביוטיוב מעלים כתוביות בעברית מתוך YouTube Studio.',
      bad: '<video src="promo.mp4" controls></video>',
      good: '<video src="promo.mp4" controls>\n  <track kind="captions" src="promo.he.vtt" srclang="he" label="עברית">\n</video>',
      run({ doc }) {
        const items = [...doc.querySelectorAll('video')].filter((v) => !v.querySelector('track[kind="captions"],track[kind="subtitles"]')).map((v) => rec(v));
        const yt = [...doc.querySelectorAll('iframe[src*="youtube"],iframe[src*="vimeo"]')].length;
        if (!items.length && yt) return { status: 'review', note: 'נמצאו ' + yt + ' סרטונים מוטמעים (יוטיוב או וימאו). ודאו שיש להם כתוביות בעברית.' };
        return { items };
      },
    },
    {
      id: 'autoplay', cat: 'images', sev: 'serious', sc: '1.4.2', level: 'A',
      title: 'סאונד שמתנגן לבד',
      why: 'אודיו שמתחיל אוטומטית מתנגש עם קורא המסך: המשתמש לא שומע את ההקראה וגם לא מוצא איך לעצור.',
      fix: 'לא מפעילים סאונד אוטומטית. וידאו ברקע חייב להיות muted, ועדיף עם כפתור עצירה.',
      bad: '<video src="hero.mp4" autoplay loop></video>',
      good: '<video src="hero.mp4" autoplay muted loop playsinline></video>',
      run({ doc }) { return { items: [...doc.querySelectorAll('video[autoplay]:not([muted]), audio[autoplay]')].map((e) => rec(e)) }; },
    },
    {
      id: 'moving', cat: 'images', sev: 'serious', sc: '2.2.2', level: 'A',
      title: 'טקסט רץ או מהבהב בלי עצירה',
      why: 'טקסט שזז כל הזמן קשה לקריאה לאנשים עם לקויות קשב וקריאה, ומסיח את הדעת מכל השאר.',
      fix: 'מוותרים על marquee ו-blink. אם חייבים תנועה, מוסיפים כפתור עצירה ומכבדים prefers-reduced-motion.',
      bad: '<marquee>מבצע! 1+1 על כל העוגות</marquee>',
      good: '<p class="promo">מבצע! 1+1 על כל העוגות</p>',
      run({ doc }) { return { items: [...doc.querySelectorAll('marquee, blink')].map((e) => rec(e)) }; },
    },
    {
      id: 'refresh', cat: 'nav', sev: 'serious', sc: '2.2.1', level: 'A',
      title: 'העמוד מתרענן או מעביר אוטומטית',
      why: 'רענון אוטומטי מחזיר את קורא המסך לתחילת העמוד ומוחק את מה שהמשתמש כבר קרא או מילא.',
      fix: 'מוחקים את meta refresh. הפניות עושים בצד השרת (301).',
      bad: '<meta http-equiv="refresh" content="30">',
      good: '<!-- הפניה בשרת, בלי meta refresh -->',
      run({ doc }) { return { items: [...doc.querySelectorAll('meta[data-ngs-refresh]')].filter((m) => !/^\s*0\s*$/.test(m.getAttribute('data-ngs-refresh'))).map((m) => rec(m, 'content="' + m.getAttribute('data-ngs-refresh') + '"')) }; },
    },
    {
      id: 'dup-id', cat: 'structure', sev: 'minor', sc: '4.1.1', level: 'A',
      title: 'מזהים (id) כפולים',
      why: 'תווית שמצביעה על id שמופיע פעמיים יכולה להתחבר לשדה הלא נכון, וטכנולוגיות מסייעות מתבלבלות.',
      fix: 'דואגים שכל id יופיע פעם אחת בלבד בעמוד.',
      bad: '<input id="name">\n<input id="name">',
      good: '<input id="first-name">\n<input id="last-name">',
      run({ doc }) {
        const map = new Map();
        doc.querySelectorAll('body [id]').forEach((e) => { const k = e.id; if (k) map.set(k, (map.get(k) || []).concat(e)); });
        return { items: [...map.values()].filter((a) => a.length > 1).map((a) => rec(a[1], 'id="' + clip(a[0].id, 30) + '" מופיע ' + a.length + ' פעמים')) };
      },
    },
    {
      id: 'tables', cat: 'structure', sev: 'minor', sc: '1.3.1', level: 'A',
      title: 'טבלאות נתונים בלי כותרות',
      why: 'בלי <th> קורא המסך מקריא מספרים בלי לומר לאיזו עמודה הם שייכים. שעות פתיחה ומחירונים הם הדוגמה הקלאסית.',
      fix: 'מסמנים את שורת הכותרות ב-<th scope="col">. אם הטבלה משמשת רק לעיצוב, מוסיפים role="presentation".',
      bad: '<tr><td>יום</td><td>שעות</td></tr>',
      good: '<tr><th scope="col">יום</th><th scope="col">שעות</th></tr>',
      run({ doc, h }) {
        return { items: [...doc.querySelectorAll('table')].filter((t) => h.shown(t) && !/presentation|none/.test(t.getAttribute('role') || '') && t.rows.length > 1 && !t.querySelector('th')).map((t) => rec(t, t.rows.length + ' שורות')) };
      },
    },
  ];

  const OVERLAYS = [
    [/acsb|accessibe/i, 'accessiBe'], [/userway/i, 'UserWay'], [/equalweb/i, 'EqualWeb'], [/nagich|enable\.co\.il/i, 'נגיש בקליק'],
    [/nagishli/i, 'נגישלי'], [/allyable/i, 'Allyable'], [/user1st/i, 'User1st'], [/onetap/i, 'OneTap'], [/accessiblyapp|accessibly/i, 'Accessibly'],
  ];

  function audit(doc, win, meta = {}) {
    nid = 0;
    const h = make(doc, win);
    const text = txt(doc.body ? doc.body.innerText || doc.body.textContent : '');
    const heb = (text.match(/[֐-׿]/g) || []).length;
    const latin = (text.match(/[A-Za-z]/g) || []).length;
    const isHebrew = heb > 20 && heb >= latin * 0.4;
    const srcs = [...doc.querySelectorAll('script[src], link[href]')].map((s) => s.getAttribute('src') || s.getAttribute('href')).join(' ')
      + ' ' + [...doc.querySelectorAll('script:not([src])')].map((s) => s.textContent.slice(0, 4000)).join(' ');
    const ov = OVERLAYS.find(([re]) => re.test(srcs));
    const overlay = ov ? ov[1] : '';
    const spa = text.length < 250 && doc.querySelectorAll('script').length > 0;
    const ctx = { doc, win, h, isHebrew, overlay, url: meta.url || '' };

    const results = RULES.map((r) => {
      let out;
      try { out = r.run(ctx) || {}; } catch (e) { out = { status: 'review', note: 'הבדיקה לא הצליחה לרוץ על העמוד הזה.' }; }
      const items = out.items || [];
      const status = out.status || (items.length ? 'fail' : 'pass');
      return {
        id: r.id, cat: r.cat, sev: r.sev, sc: r.sc, level: r.level, title: r.title, why: r.why, fix: r.fix, bad: r.bad, good: r.good,
        link: linkFor(r.sc), status, note: out.note || '', count: items.length, items: items.slice(0, 40),
      };
    });

    let penalty = 0;
    const counts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    results.filter((r) => r.status === 'fail').forEach((r) => {
      counts[r.sev]++;
      const n = Math.max(1, r.count);
      penalty += SEV[r.sev].w * (1 + Math.min(Math.log2(n), 3) * 0.35);
    });
    const score = Math.round(100 * Math.exp(-penalty / 60));
    const verdict = counts.critical || counts.serious
      ? { key: 'fail', he: 'לא עומד בתקן' }
      : counts.moderate ? { key: 'close', he: 'קרוב, עוד כמה תיקונים' } : { key: 'pass', he: 'עבר את הבדיקות האוטומטיות' };

    return {
      score, verdict, counts, results,
      meta: { title: txt(doc.title), lang: doc.documentElement.getAttribute('lang') || '', isHebrew, overlay, spa, textLength: text.length },
    };
  }

  window.Negishon = { audit, RULES, SEV, CATS };
})();
