// Motion: reveal sections on scroll and a soft spotlight that follows the cursor on cards.
(() => {
  const still = () => document.documentElement.classList.contains('a11y-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' }) : null;
  const watch = () => document.querySelectorAll('.rv:not(.in)').forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    if (!io || still()) el.classList.add('in'); else io.observe(el);
  });
  new MutationObserver(watch).observe(document.getElementById('main'), { childList: true });
  watch();

  document.addEventListener('pointermove', (e) => {
    if (still()) return;
    const c = e.target.closest && e.target.closest('.cat-card, .scanner');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.backgroundImage = `radial-gradient(420px circle at ${e.clientX - r.left}px ${e.clientY - r.top}px, color-mix(in srgb, var(--mint-soft) 70%, transparent), transparent 60%)`;
  });
  document.addEventListener('pointerout', (e) => { const c = e.target.closest && e.target.closest('.cat-card, .scanner'); if (c && !c.contains(e.relatedTarget)) c.style.backgroundImage = ''; });
})();
