/* Who it's for — pinned and scroll-driven like Features: the scroll position picks the role, each change is a quick animated transition. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$;
  const sec = $('#teams');
  const roles = $$('.tm-roles button', sec), copies = $$('.tm-c', sec), dms = $$('.dm', sec), segs = $$('.tm-seg i', sec);
  const countB = $('.tm-count b', sec), orbit = $('.orbit', sec), bgw = $('.tm-bgw span', sec);
  const title = $('.tm-title', sec), swoosh = document.createElement('i'), glints = $('.glint', sec);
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
  const stacked = () => matchMedia('(max-width:900px)').matches;   // phones / small tablets: stacked layout, no pin

  let idx = 0, busy = false, locked = false, released = false, navigating = false, aligned = false, introDone = false, lastWheel = 0, tlCur = null, introTl = null, releasing = false, touching = false, armAt = 0, guardUntil = 0, busyEnd = 0;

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
    const pv = $('#tmPrev', sec), nx = $('#tmNext', sec);
    if (pv) pv.disabled = i === 0; if (nx) nx.disabled = i === N - 1;      // like the product tour: no arrow past the first / last team
  };

  /* ---------- first reveal ---------- */
  function intro() {
    if (introDone || free()) return; introDone = true;
    const tl = introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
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
  // the first reveal must never still be running when the scroll-driven transitions take over (fast scrolling would let them fight)
  const finishIntro = () => { if (introTl && introTl.progress() < 1) introTl.progress(1); introTl = null; };
  function animateInner(i, tl, at) {
    const o = inner[i];
    tl.fromTo($$(o.sel, dms[i]), o.vars, { scaleY: 1, scaleX: 1, duration: .8, stagger: .05, ease: 'power3.out', clearProps: '' }, at);
  }

  /* ---------- the 3-second transition (one segment per role change) ---------- */
  function buildSeg(from, to, withCalls) {
    const dir = to > from ? 1 : -1;
    const oc = copies[from], nc = copies[to], od = dms[from], nd = dms[to];
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    const R = { immediateRender: false };
    // 0.0 - 0.9   outgoing scene leaves
    tl.to(words[from], { yPercent: -118 * dir, duration: .42, stagger: .01 }, 0)
      .to(marks[from], { '--hl': '0%', duration: .5 }, 0)
      .to(paras[from], { opacity: 0, y: -16 * dir, duration: .3 }, 0)
      .to(items[from], { opacity: 0, y: -36 * dir, scale: .93, duration: .4, stagger: .03 }, 0)
      .to(mk(from), { '--m': 0, duration: .55 }, .15)
      .to(mk(to), { '--m': 1, duration: .8, ease: 'power3.out' }, .75)
      .to(orbit, { rotation: '+=' + 120 * dir, svgOrigin: '275 225', duration: DUR, ease: 'power1.inOut' }, 0)
      .to(glints, { rotation: '+=' + 90 * dir, duration: DUR, ease: 'power1.inOut' }, 0)
      .to(bgw, { opacity: 0, x: -90 * dir, duration: .8, ease: 'power2.in' }, 0)
      .to(dir > 0 ? segs[to] : segs[from], { '--p': dir > 0 ? 1 : 0, duration: DUR, ease: 'none' }, 0);
    // 0.8 - 2.4   incoming scene arrives
    tl.set(nc, { visibility: 'visible' }, .53).set(nd, { visibility: 'visible' }, .53)
      .set(words[to], { yPercent: 118 * dir }, .53);
    if (withCalls) tl.call(() => { setSelected(to); bgw.textContent = BG[to]; }, null, .53);
    tl.fromTo(bgw, { opacity: 0, x: 90 * dir }, { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out', ...R }, .6)
      .to(words[to], { yPercent: 0, duration: 1, stagger: .05, ease: 'power4.out' }, .56)
      .fromTo(paras[to], { opacity: 0, y: 18 * dir }, { opacity: 1, y: 0, duration: .8, ease: 'power3.out', ...R }, 1.0)
      .fromTo(items[to], { opacity: 0, y: 44 * dir, scale: .93 }, { opacity: 1, y: 0, scale: 1, duration: .9, stagger: .12, ease: 'back.out(1.3)', ...R }, .56)
      .to(marks[to], { '--hl': '100%', duration: .85, stagger: .3, ease: 'power2.inOut' }, 1.5);
    const o = inner[to];
    tl.fromTo($$(o.sel, dms[to]), o.vars, { scaleY: 1, scaleX: 1, duration: .8, stagger: .05, ease: 'power3.out', clearProps: '', ...R }, 1.5);
    tl.fromTo(countB, { yPercent: 0 }, { yPercent: -110, duration: .25, ease: 'power2.in', ...R }, .42)
      .fromTo(countB, { yPercent: 110 }, { yPercent: 0, duration: .35, ease: 'power3.out', ...R }, .55);
    tl.set(oc, { visibility: 'hidden' }, DUR - .002).set(od, { visibility: 'hidden' }, DUR - .002);
    tl.to({}, { duration: .001 }, DUR - .001);
    return tl;
  }
  // imperative version (short screens / reduced motion)
  function go(to, opts = {}) {
    if (to === idx || to < 0 || to >= N) return;
    const from = idx;
    idx = to; busy = true; sec.dataset.busy = '1';
    tlCur && tlCur.progress(1);
    const tl = buildSeg(from, to, true); tl.timeScale(free() ? 1 : 1.9);   // the 3 s scrub-length transition plays in about 1.6 s when it is not driven by scroll
    tl.eventCallback('onComplete', () => { busy = false; busyEnd = performance.now(); delete sec.dataset.busy; segs.forEach((s, k) => gsap.set(s, { '--p': k <= to ? 1 : 0 })); });
    tlCur = tl;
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
    locked = true; RS.navLock(true); armAt = performance.now() + 700; guardUntil = performance.now() + 2200; // let the visitor's incoming momentum die out before the first step counts
    if (from === 'top' && idx !== 0) go(0, { instant: true });
    align(intro);
  }
  function unlock() { locked = false; RS.navLock(false); }
  function release(dir) {                          // hand the page back: glide out of the pinned range
    const y = dir > 0 ? st.end + innerHeight * .55 : Math.max(0, st.start - innerHeight * .55);
    releasing = true;
    gsap.to(window, { scrollTo: { y, autoKill: false }, duration: 1, ease: 'power2.inOut', overwrite: true, onComplete: () => { releasing = false; } });
    setTimeout(() => { releasing = false; }, 1300);   // safety: can never stay stuck
  }
  function step(d) {
    if (!locked || busy || !aligned || performance.now() < armAt) return;
    const to = idx + d;
    if (to >= N) return release(1);
    if (to < 0) return release(-1);
    go(to);
  }

  /* The section pins and the scroll position scrubs ONE master timeline made of the role-to-role transitions, so the content
     visibly changes as you scroll, forwards and backwards. The page scrolls natively (no wheel interception). */
  const scrubOn = false;                                   // no scroll-driven transitions: the roles change with the arrows, the role buttons and a gentle timer                    // scroll drives the transitions (pinned on desktop, free-flowing on phones)
  const pinOn = scrubOn && !stacked();
  const PAD = .5, TOTAL = PAD + (N - 1) * DUR + PAD;
  let st = { start: 0, end: 0, isActive: false };
  let master = null, curSel = 0;
  const pOf = i => (PAD + i * DUR) / TOTAL;                       // scroll progress at which role i is fully shown
  if (scrubOn) {
    master = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    master.to({}, { duration: PAD }, 0);
    for (let i = 0; i < N - 1; i++) master.add(buildSeg(i, i + 1, false), PAD + i * DUR);
    master.to({}, { duration: PAD }, PAD + (N - 1) * DUR);
    master.eventCallback('onUpdate', () => {
      const tm = master.time(); let sel = 0;
      for (let i = 0; i < N - 1; i++) if (tm >= PAD + i * DUR + .53) sel = i + 1;
      if (sel !== curSel) { curSel = sel; idx = sel; setSelected(sel); bgw.textContent = BG[sel]; }
    });
    st = ScrollTrigger.create({
      trigger: sec, invalidateOnRefresh: true, animation: master, scrub: .6,
      ...(pinOn ? { start: 'top top', end: () => '+=' + Math.round(innerHeight * (TOTAL / DUR) * .95), pin: true, anticipatePin: 1 } : { start: 'top 60%', end: 'bottom 35%' }),
      // never rest between two roles: when scrolling stops, glide on to the next role (scrolling down) or settle on the previous one (scrolling up)
      snap: !pinOn ? false : {
        snapTo: (v, self) => {
          const pts = Array.from({ length: N }, (_, i) => pOf(i)), d = self.direction;
          const gap = pts[1] - pts[0];
          if (curSel === 0 && d > 0 && v > .002 && v < pts[0] + gap * .28) return pts[0];       // arriving: settle on the first role first
          if (curSel === N - 1 && d < 0 && v > pts[N - 1] - gap * .28 && v < pts[N - 1] + gap) return pts[N - 1];
          if (v <= pts[0]) return d > 0 && v > .002 ? pts[0] : v;
          if (v >= pts[N - 1]) return d < 0 ? pts[N - 1] : v;
          for (let i = 0; i < N - 1; i++) if (v >= pts[i] && v <= pts[i + 1]) return d > 0 ? pts[i + 1] : pts[i];
          return v;
        },
        duration: { min: .35, max: 1 }, delay: .08, ease: 'power2.inOut'
      },
      onEnter: () => { intro(); finishIntro(); }, onEnterBack: () => { intro(); finishIntro(); }, onLeave: finishIntro,
      onUpdate: self => { if (self.progress > 0) finishIntro(); }
    });
  }
  if (pinOn) RS.pins.teams = st; RS.teamsMaster = master;
  // first reveal also happens before the pin is reached
  ScrollTrigger.create({ trigger: sec, start: 'top 75%', once: true, onEnter: () => { if (free()) return; intro(); } });

  const goRole = i => {
    if (!scrubOn) { go(i, { instant: free() }); return; }
    const y = st.start + pOf(i) * (st.end - st.start);
    gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 1.2, ease: 'power2.inOut', overwrite: true });
  };
  const arrow = d => { const n = idx + d; if (n < 0 || n >= N) return; goRole(n); };
  $('#tmPrev', sec).addEventListener('click', () => arrow(-1));
  $('#tmNext', sec).addEventListener('click', () => arrow(1));
  roles.forEach((r, i) => {
    r.addEventListener('click', () => goRole(i));
    r.addEventListener('keydown', e => {
      if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
      e.preventDefault(); const n = RS.clamp(i + (/Down|Right/.test(e.key) ? 1 : -1), 0, N - 1); goRole(n); roles[n].focus();
    });
  });

  /* Stacked layout (phones): the three roles advance by themselves every few seconds while the section is on screen,
     tapping a role shows it straight away and pauses the cycle briefly. */
  if (!scrubOn && !RS.reduce && !free()) {
    let onScreen = false, timer = null;
    const STEP_MS = 6500, PAUSE_MS = 9000;
    const next = () => { if (onScreen && !busy && !document.hidden) go((idx + 1) % N); };
    const start = ms => { clearTimeout(timer); timer = setTimeout(function loop() { next(); timer = setTimeout(loop, STEP_MS); }, ms); };
    ScrollTrigger.create({ trigger: sec, start: 'top 70%', end: 'bottom 30%', onToggle: s => { onScreen = s.isActive; if (s.isActive) start(STEP_MS); else clearTimeout(timer); } });
    roles.forEach(r => r.addEventListener('click', () => { if (onScreen) start(PAUSE_MS); }));
    ['#tmPrev', '#tmNext'].forEach(s => $(s, sec).addEventListener('click', () => { if (onScreen) start(PAUSE_MS); }));
    sec.addEventListener('touchstart', () => { if (onScreen) start(PAUSE_MS); }, { passive: true });
  }

  RS.teams = { unlock() {}, step() {}, locked: false, setNavigating() {}, captureHere() {} };
  setSelected(0);
})();
