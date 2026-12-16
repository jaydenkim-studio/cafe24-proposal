(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  if (!slides.length) return;
  const total = slides.length;
  const current = document.querySelector('[data-current]');
  const prevBtn = document.querySelector('[data-prev]');
  const nextBtn = document.querySelector('[data-next]');
  const bar = document.querySelector('.bar');
  let index = 0;
  let lock = null;
  let lockTimer = 0;

  const pad = (n) => String(n).padStart(2, '0');

  function barSpace() {
    if (!bar) return 0;
    const style = getComputedStyle(bar);
    return style.position === 'sticky' || style.position === 'fixed' ? bar.getBoundingClientRect().height + 12 : 0;
  }

  function jumpTo(el) {
    const top = el.getBoundingClientRect().top + window.scrollY - barSpace();
    window.scrollTo({ top: Math.max(0, Math.round(top)), behavior: 'auto' });
  }

  function render() {
    if (current) current.textContent = pad(index + 1);
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === total - 1;
  }

  function go(target) {
    const i = Math.max(0, Math.min(total - 1, target));
    if (i === index && Math.abs(slides[i].getBoundingClientRect().top) < 2) return;
    index = i;
    lock = i;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(release, 150);
    render();
    jumpTo(slides[i]);
    if (slides[i].id) {
      history.replaceState(null, '', location.pathname + location.search + '#' + slides[i].id);
    }
  }

  function release() {
    lock = null;
    measure();
  }

  function measure() {
    if (lock !== null) return;
    const line = window.innerHeight * 0.35;
    let found = 0;
    for (let k = 0; k < total; k += 1) {
      if (slides[k].getBoundingClientRect().top <= line) found = k;
      else break;
    }
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atEnd) found = total - 1;
    if (found !== index) {
      index = found;
      render();
    }
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      measure();
    });
  }, { passive: true });
  window.addEventListener('resize', measure, { passive: true });
  window.addEventListener('scrollend', () => { if (lock !== null) { clearTimeout(lockTimer); release(); } });

  if (prevBtn) prevBtn.addEventListener('click', () => go(index - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => go(index + 1));

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const t = event.target;
    if (t && t.closest && (t.isContentEditable || t.closest('input, textarea, select, [data-hscroll]'))) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(index - 1);
    }
  });

  function hashTarget() {
    if (!location.hash) return null;
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    return el && slides.includes(el) ? el : null;
  }

  function alignToHash() {
    const el = hashTarget();
    if (!el) return;
    index = slides.indexOf(el);
    lock = index;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(release, 150);
    render();
    jumpTo(el);
  }

  window.addEventListener('hashchange', alignToHash);
  const start = hashTarget();
  if (start) index = slides.indexOf(start);
  render();
  requestAnimationFrame(() => { if (start) alignToHash(); else measure(); });
  if (start && document.fonts && document.fonts.ready) document.fonts.ready.then(alignToHash);
  window.addEventListener('load', () => { if (hashTarget()) alignToHash(); });
})();
