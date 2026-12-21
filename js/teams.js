/* Who it's for — a pinned, sequential, scroll-gated experience.
   While the section is locked to the viewport every downward/upward gesture advances exactly one
   scene; each transition lasts 3 seconds and further input is ignored until it has finished. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$;
  const sec = $('#teams');
  const roles = $$('.tm-roles button', sec), copies = $$('.tm-c', sec), dms = $$('.dm', sec), segs = $$('.tm-seg i', sec);
  const countB = $('.tm-count b', sec), orbit = $('.orbit', sec), bgw = $('.tm-bgw span', sec);
  const title = $('.tm-title', sec), swoosh = $('.tm-title svg path', sec), glints = $('.glint', sec);
  const BG = ['REPS', 'MANAGERS', 'ADMISSIONS'];
  const N = 3, DUR = 3.0;
  RS.observeFit(sec);

  const words = copies.map(c => RS.splitWords($('.tm-h', c)));
  const marks = copies.map(c => $$('mark', c));
  const paras = copies.map(c => $('p', c));
  const items = dms.map(d => $$('.i', d));
  const inner = [
    { sel: '.mini-w i', vars: { scaleY: 0 } },
    { sel: '.bars i', vars: { scaleY: 0 } },
    { sel: '.fnl i', vars: { scaleX: 0 } }
  ];
  const mk = i => $('.rt span', roles[i]);
  const free = () => RS.reduce || innerHeight < 560;

  let idx = 0, busy = false, locked = false, released = false, navigating = false, aligned = false, introDone = false, lastWheel = 0, tlCur = null, releasing = false, touching = false, armAt = 0;

  /* ---------- initial state ---------- */
  gsap.set(roles.map((r, i) => mk(i)), { '--m': 0 });
  gsap.set(mk(0), { '--m': 1 });
  gsap.set(segs, { '--p': 0 });
  gsap.set(copies.map((c, i) => (i ? c : null)).filter(Boolean), { visibility: 'hidden' });
  gsap.set(dms.map((c, i) => (i ? c : null)).filter(Boolean), { visibility: 'hidden' });
  gsap.set(bgw, { x: 0 }); bgw.textContent = BG[0];
  gsap.set(swoosh, { '--o': 1 });
  gsap.set(glints, { transformOrigin: '50% 50%' });
  copies.forEach((c, i) => { if (i) c.hidden = true; });
  if (!free()) {
    gsap.set(words[0], { yPercent: 118 });
    gsap.set(marks[0], { '--hl': '0%' });
    gsap.set(paras[0], { opacity: 0, y: 16 });
    gsap.set(items[0], { opacity: 0, y: 34, scale: .94 });
    gsap.set($('.tm-roles', sec), { opacity: 0, y: 24 });
    gsap.set(title, { opacity: 0, y: 24 });
    gsap.set($('.tm-prog', sec), { opacity: 0 });
  } else {
    gsap.set(marks[0], { '--hl': '100%' }); gsap.set(swoosh, { '--o': 0 });
  }
  marks.slice(1).forEach(m => gsap.set(m, { '--hl': '0%' }));
  gsap.set(words.slice(1).flat(), { yPercent: 118 });
  gsap.set(paras.slice(1), { opacity: 0 });
  gsap.set(items.slice(1).flat(), { opacity: 0 });

  const setSelected = i => {
    roles.forEach((r, j) => { r.setAttribute('aria-selected', j === i); r.tabIndex = j === i ? 0 : -1; });
    copies.forEach((c, j) => { c.hidden = j !== i; });
    sec.dataset.scene = i;
    countB.textContent = '0' + (i + 1);
  };

  /* ---------- first reveal ---------- */
  function intro() {
    if (introDone || free()) return; introDone = true;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.to(title, { opacity: 1, y: 0, duration: .7 }, 0)
      .to(swoosh, { '--o': 0, duration: .9, ease: 'power2.inOut' }, .5)
      .to($('.tm-roles', sec), { opacity: 1, y: 0, duration: .8 }, .15)
      .to(words[0], { yPercent: 0, duration: 1, stagger: .05, ease: 'power4.out' }, .35)
      .to(marks[0], { '--hl': '100%', duration: .9, stagger: .25, ease: 'power2.inOut' }, 1.0)
      .to(paras[0], { opacity: 1, y: 0, duration: .8 }, .8)
      .to(items[0], { opacity: 1, y: 0, scale: 1, duration: .9, stagger: .12, ease: 'back.out(1.3)' }, .5)
      .to(segs[0], { '--p': 1, duration: 1.2, ease: 'none' }, .4)
      .to($('.tm-prog', sec), { opacity: 1, duration: .5 }, .3);
    animateInner(0, tl, 1.0);
  }
  function animateInner(i, tl, at) {
    const o = inner[i];
    tl.fromTo($$(o.sel, dms[i]), o.vars, { scaleY: 1, scaleX: 1, duration: .8, stagger: .05, ease: 'power3.out', clearProps: '' }, at);
  }

  /* ---------- the 3-second transition ---------- */
  function go(to, opts = {}) {
    if (to === idx || to < 0 || to >= N) return;
    if (busy && !opts.instant) return;
    const from = idx, dir = to > from ? 1 : -1;
    const oc = copies[from], nc = copies[to], od = dms[from], nd = dms[to];
    idx = to; busy = true; sec.dataset.busy = '1';
    tlCur && tlCur.progress(1);

    const tl = gsap.timeline({
      defaults: { ease: 'power3.inOut' },
      onComplete() { busy = false; delete sec.dataset.busy; gsap.set(oc, { visibility: 'hidden' }); gsap.set(od, { visibility: 'hidden' }); }
    });
    tlCur = tl;
    // 0.0 – 0.9   outgoing scene leaves
    tl.to(words[from], { yPercent: -118 * dir, duration: .7, stagger: .018 }, 0)
      .to(marks[from], { '--hl': '0%', duration: .5 }, 0)
      .to(paras[from], { opacity: 0, y: -16 * dir, duration: .5 }, 0)
      .to(items[from], { opacity: 0, y: -36 * dir, scale: .93, duration: .7, stagger: .05 }, 0)
      // role list: marker slides off the old role and onto the new one
      .to(mk(from), { '--m': 0, duration: .55 }, .15)
      .to(mk(to), { '--m': 1, duration: .8, ease: 'power3.out' }, .75)
      // background + illustration
      .to(orbit, { rotation: '+=' + 120 * dir, svgOrigin: '275 225', duration: DUR, ease: 'power1.inOut' }, 0)
      .to(glints, { rotation: '+=' + 90 * dir, duration: DUR, ease: 'power1.inOut' }, 0)
      .to(bgw, { opacity: 0, x: -90 * dir, duration: .8, ease: 'power2.in' }, 0)
      // progress indicator fills across the whole 3 seconds
      .to(dir > 0 ? segs[to] : segs[from], { '--p': dir > 0 ? 1 : 0, duration: DUR, ease: 'none' }, 0);
    // 0.8 – 2.4   incoming scene arrives
    tl.set(nc, { visibility: 'visible' }, .8).set(nd, { visibility: 'visible' }, .8)
      .call(() => { setSelected(to); bgw.textContent = BG[to]; }, null, .95)
      .set(words[to], { yPercent: 118 * dir }, .8)
      .fromTo(bgw, { opacity: 0, x: 90 * dir }, { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out' }, .95)
      .to(words[to], { yPercent: 0, duration: 1, stagger: .05, ease: 'power4.out' }, 1.0)
      .fromTo(paras[to], { opacity: 0, y: 18 * dir }, { opacity: 1, y: 0, duration: .8, ease: 'power3.out' }, 1.5)
      .fromTo(items[to], { opacity: 0, y: 44 * dir, scale: .93 }, { opacity: 1, y: 0, scale: 1, duration: .9, stagger: .12, ease: 'back.out(1.3)' }, 1.05)
      // orange highlights sweep in once the headline has landed
      .to(marks[to], { '--hl': '100%', duration: .85, stagger: .3, ease: 'power2.inOut' }, 1.85);
    animateInner(to, tl, 1.9);
    // count flip
    tl.fromTo(countB, { yPercent: 0 }, { yPercent: -110, duration: .25, ease: 'power2.in' }, .85)
      .fromTo(countB, { yPercent: 110 }, { yPercent: 0, duration: .35, ease: 'power3.out' }, 1.0);
    // pad to exactly 3 seconds
    tl.to({}, { duration: .001 }, DUR - .001);
    if (tl.duration() > DUR + .001) tl.timeScale(tl.duration() / DUR); // a long stagger must never stretch the transition past 3 seconds
    if (opts.instant) tl.progress(1);
    return tl;
  }

  /* ---------- scroll lock ---------- */
  const top = () => sec.getBoundingClientRect().top + scrollY;
  function align(done) {
    const y = top();
    if (Math.abs(scrollY - y) < 2) { aligned = true; done && done(); return; }
    aligned = false;
    gsap.to(window, { scrollTo: { y, autoKill: false }, duration: .6, ease: 'power2.out', overwrite: true, onComplete: () => { aligned = true; done && done(); } });
  }
  function capture(from) {
    if (locked || free() || navigating || released) return;
    locked = true; RS.navLock(true); armAt = performance.now() + 1100; // let the visitor's incoming momentum die out before the first step counts
    if (from === 'top' && idx !== 0) go(0, { instant: true });
    align(intro);
  }
  function unlock() { locked = false; RS.navLock(false); }
  function release(dir) {
    unlock(); released = true;
    const y = dir > 0 ? top() + sec.offsetHeight : Math.max(0, top() - innerHeight * .9);
    releasing = true; setTimeout(() => { releasing = false; }, 1150); // safety: can never stay stuck if the glide is replaced by another scroll tween
    // the rest of this gesture (trackpad momentum / finger drag) must not fight the glide
    gsap.to(window, { scrollTo: { y, autoKill: false }, duration: 1, ease: 'power2.inOut', overwrite: true, onComplete: () => { releasing = false; if (!st.isActive) released = false; } });
  }
  function step(d) {
    if (!locked || busy || !aligned || performance.now() < armAt) return;
    const to = idx + d;
    if (to >= N) return release(1);
    if (to < 0) return release(-1);
    go(to);
  }

  const st = ScrollTrigger.create({
    trigger: sec, start: 'top 62%', end: 'bottom 38%',
    onEnter: () => capture('top'), onEnterBack: () => capture('bottom'),
    onLeave: () => { unlock(); released = false; }, onLeaveBack: () => { unlock(); released = false; }
  });
  // first reveal also happens for visitors who are not locked (reduced motion / short screens)
  ScrollTrigger.create({ trigger: sec, start: 'top 75%', once: true, onEnter: () => { if (free()) return; if (!locked) intro(); } });

  addEventListener('wheel', e => {
    const now = performance.now(), gap = now - lastWheel; lastWheel = now; // tracked even before the section is captured, so momentum that carried the visitor in is not read as a new gesture
    if (releasing) { e.preventDefault(); return; }
    if (!locked) return;
    e.preventDefault();
    if (busy || !aligned) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || Math.abs(e.deltaY) < 3) return;
    if (gap < 130) return; // still the tail of the previous gesture (trackpad momentum)
    step(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  let ty0 = null, tdone = false;
  addEventListener('touchstart', e => { touching = locked || releasing; if (!locked) return; ty0 = e.touches[0].clientY; tdone = false; }, { passive: true });
  addEventListener('touchmove', e => {
    if (!locked && !touching && !releasing) return;
    e.preventDefault();
    if (!locked) return;
    if (tdone || busy || !aligned || ty0 == null) return;
    const dy = ty0 - e.touches[0].clientY;
    if (Math.abs(dy) > 46) { tdone = true; step(dy > 0 ? 1 : -1); }
  }, { passive: false });
  addEventListener('touchend', () => { ty0 = null; touching = false; }, { passive: true });

  addEventListener('keydown', e => {
    if (!locked) return;
    const k = e.key; let d = 0;
    if (k === 'ArrowDown' || k === 'PageDown') d = 1;
    else if (k === 'ArrowUp' || k === 'PageUp') d = -1;
    else if (k === ' ' && !e.target.closest('button,a,input,select,textarea')) d = e.shiftKey ? -1 : 1;
    else return;
    e.preventDefault(); step(d);
  });

  roles.forEach((r, i) => {
    r.addEventListener('click', () => {
      if (free()) { go(i, { instant: true }); return; }
      if (busy) return;
      if (!locked) { capture('top'); }
      go(i);
    });
    r.addEventListener('keydown', e => {
      if (!['ArrowDown', 'ArrowUp'].includes(e.key) || locked) return;
      e.preventDefault(); const n = RS.clamp(i + (e.key === 'ArrowDown' ? 1 : -1), 0, N - 1); go(n, { instant: free() }); roles[n].focus();
    });
  });

  addEventListener('resize', () => { if (locked) aligned = false, align(); });

  RS.teams = {
    unlock, step,
    get locked() { return locked; },
    setNavigating(v) { navigating = v; },
    captureHere() { released = false; navigating = false; if (st.isActive) capture('top'); }
  };
  setSelected(0);
})();
