/* theme.js: Negishon's own look and motion ("scanner and focus").
   - draws the animated scene next to the greeting on the home screen
   - plays the entrance motion only when you move to another screen, never on a tap
   - keeps the scene moving smoothly when the screen redraws, and counts numbers up
   Nothing here changes data or behavior. Everything stops for reduced motion
   or when "stop animations" is on in the accessibility menu. */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => RM || document.documentElement.classList.contains('nk-still');
  const T0 = performance.now();
  const SCENE = `<svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg">
  <rect x="96" y="14" width="236" height="182" rx="16" fill="var(--n-card)" stroke="var(--n-line)" stroke-width="2.5"/>
  <path d="M96 30a16 16 0 0 1 16-16h204a16 16 0 0 1 16 16v12H96z" fill="var(--n-lav)"/>
  <circle cx="114" cy="28" r="4" fill="var(--n-pink-d)" opacity=".6"/><circle cx="127" cy="28" r="4" fill="var(--n-butter-d)" opacity=".6"/><circle cx="140" cy="28" r="4" fill="var(--n-mint-d)" opacity=".6"/>
  <rect x="156" y="21" width="160" height="14" rx="7" fill="var(--n-card)" opacity=".85"/>
  <rect x="114" y="58" width="120" height="10" rx="5" fill="var(--n-ink)" opacity=".7"/>
  <rect x="114" y="76" width="190" height="6" rx="3" fill="var(--n-ink)" opacity=".2"/><rect x="114" y="88" width="160" height="6" rx="3" fill="var(--n-ink)" opacity=".2"/>
  <rect x="114" y="104" width="86" height="58" rx="10" fill="var(--n-aqua)"/><path d="M122 154l20-22 14 14 10-8 26 16z" fill="var(--n-aqua-d)" opacity=".45"/><circle cx="184" cy="120" r="7" fill="var(--n-butter)"/>
  <rect x="212" y="108" width="92" height="6" rx="3" fill="var(--n-ink)" opacity=".2"/><rect x="212" y="120" width="70" height="6" rx="3" fill="var(--n-ink)" opacity=".2"/>
  <rect x="212" y="138" width="80" height="24" rx="12" fill="var(--n-lav-d)" opacity=".85"/>
  <g class="n-b b1"><circle cx="246" cy="62" r="11" fill="var(--n-mint)" stroke="var(--n-mint-d)" stroke-width="2"/><path d="M241 62l4 4 7-8" fill="none" stroke="var(--n-mint-d)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="n-b b2"><circle cx="206" cy="112" r="11" fill="var(--n-pink)" stroke="var(--n-pink-d)" stroke-width="2"/><text x="206" y="117" text-anchor="middle" font-size="14" font-weight="800" fill="var(--n-pink-d)">!</text></g>
  <g class="n-b b3"><circle cx="300" cy="150" r="11" fill="var(--n-mint)" stroke="var(--n-mint-d)" stroke-width="2"/><path d="M295 150l4 4 7-8" fill="none" stroke="var(--n-mint-d)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>
  <rect class="n-focus" x="208" y="134" width="88" height="32" rx="16" fill="none" stroke="var(--n-lav-d)" stroke-width="3" stroke-dasharray="6 5"/>
  <g class="n-beam"><rect x="90" y="0" width="248" height="4" rx="2" fill="var(--n-lav-d)"/><rect x="90" y="-26" width="248" height="26" fill="url(#nbeam)"/></g>
  <defs><linearGradient id="nbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--n-lav-d)" stop-opacity="0"/><stop offset="1" stop-color="var(--n-lav-d)" stop-opacity=".28"/></linearGradient></defs>
  <g transform="translate(46 112)"><circle r="40" fill="var(--n-card)" stroke="var(--n-line)" stroke-width="2.5"/><circle r="31" fill="none" stroke="var(--n-lav)" stroke-width="8"/>
    <circle class="n-ring" r="31" fill="none" stroke="var(--n-mint-d)" stroke-width="8" stroke-linecap="round" stroke-dasharray="195" stroke-dashoffset="195" transform="rotate(-90)"/>
    <text y="8" text-anchor="middle" font-size="22" font-weight="700" fill="var(--n-ink)" class="n-score">92</text></g>
  <g class="n-sym" transform="translate(46 30)"><circle r="17" fill="var(--n-lav)" stroke="var(--n-lav-d)" stroke-width="2"/><text y="7" text-anchor="middle" font-size="18">♿</text></g>
</svg>`;

  /* the scene is redrawn with the screen, so its animations continue from where they were */
  function scene() {
    const hello = document.querySelector('.hello');
    if (!hello || hello.querySelector('.t-scene')) return;
    const s = document.createElement('div');
    s.className = 't-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SCENE;
    if (document.documentElement.lang === 'en') s.querySelectorAll('[data-en]').forEach(x => { x.textContent = x.dataset.en; });
    hello.appendChild(s);
    hello.classList.add('t-hello');
    if (s.getAnimations) requestAnimationFrame(() => s.getAnimations({ subtree: true }).forEach(a => { try { a.currentTime = performance.now() - T0; } catch (e) { } }));
  }

  /* numbers count up when a screen opens */
  function countUp(root) {
    root.querySelectorAll('.stat .n, .ring b, .big-n').forEach(el => {
      const txt = el.textContent, m = txt.match(/\d[\d,]*(\.\d+)?/);
      if (!m) return;
      const target = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0;
      if (!isFinite(target) || target === 0) return;
      const t0 = performance.now(), dur = 850;
      const step = now => {
        if (!el.isConnected) return;
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = target * e;
        el.textContent = k < 1 ? txt.replace(m[0], dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) : txt;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  let lastView = null, timer = null;
  function onRender() {
    const main = document.getElementById('main');
    if (!main) return;
    scene();
    if (typeof extra === 'function') extra(main);
    const view = location.hash.slice(1) || 'home';
    if (view === lastView) return;
    lastView = view;
    if (still()) return;
    main.classList.add('t-enter');
    clearTimeout(timer);
    timer = setTimeout(() => main.classList.remove('t-enter'), 1400);
    countUp(main);
  }
  function start() {
    const main = document.getElementById('main');
    if (!main) return;
    
    let queued = false;
    new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onRender(); }); } })
      .observe(main, { childList: true, subtree: true });
    onRender();
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
