/* Smooth wheel / keyboard scrolling: the page glides to where the input points instead of jumping in steps.
   Touch devices and reduced-motion visitors keep native scrolling. Programmatic scrolls (nav, tabs, snaps) are left alone. */
(function () {
  const RS = window.RS;
  if (RS.reduce || matchMedia('(pointer:coarse)').matches) return;
  let target = scrollY, cur = scrollY, running = false, lastSet = scrollY, last = 0;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  const clamp = v => Math.max(0, Math.min(max(), v));

  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const k = 1 - Math.exp(-dt * 11); // frame-rate independent ease
    cur += (target - cur) * k;
    if (Math.abs(target - cur) < .4) cur = target;
    scrollTo(0, cur); lastSet = scrollY;
    if (cur !== target) requestAnimationFrame(frame); else running = false;
  }
  function go(to) {
    target = clamp(to);
    if (!running) { running = true; cur = scrollY; last = performance.now(); requestAnimationFrame(frame); }
  }
  // anything else that moves the page (nav glide, tab clicks, scrollbar drag, snaps) keeps us in sync
  addEventListener('scroll', () => { if (Math.abs(scrollY - lastSet) > 2.5) { cur = target = scrollY; running = false; } }, { passive: true }); // scroll events arrive after our own scrollTo: only a position we did not set counts as outside movement

  addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented) return;
    let dy = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1);
    if (!dy || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    go((running ? target : scrollY) + dy * 1.1);
  }, { passive: false });

  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest('button,a,input,select,textarea,[role=tab],[contenteditable]')) return;
    const base = running ? target : scrollY; let to = null;
    switch (e.key) {
      case 'ArrowDown': to = base + 70; break;
      case 'ArrowUp': to = base - 70; break;
      case 'PageDown': to = base + innerHeight * .85; break;
      case 'PageUp': to = base - innerHeight * .85; break;
      case ' ': to = base + (e.shiftKey ? -1 : 1) * innerHeight * .85; break;
      case 'Home': to = 0; break;
      case 'End': to = max(); break;
      default: return;
    }
    e.preventDefault(); go(to);
  });
})();
