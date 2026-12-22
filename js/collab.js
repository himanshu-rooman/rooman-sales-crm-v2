/* Collaboration cursors: named cursors "draw" selection frames around parts of the page, like designers building it together.
   RS.collab.select(el, opts) returns a timeline; RS.collab.onView(el, opts) plays it once when the element scrolls into view.
   Purely decorative (aria-hidden, no pointer events); skipped entirely with reduced motion. */
(function () {
  const RS = window.RS;
  const ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1.6 1.2 14.4 6.7l-5.3 1.9L7 14.3z"/></svg>';
  const COL = { disha: '#f49426', vani: '#518dca', anu: '#318344', shruti: '#7375c5', shuchi: '#e55b3c' };
  const PAD = 7;

  function select(el, o) {
    o = o || {};
    const host = o.host || el;
    if (RS.reduce || !el || !host) return gsap.timeline();
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    // the frame FOLLOWS the element: it is re-measured on every frame, so entrance transforms or layout shifts never cause a mismatch
    const measure = () => {
      if (o.rect) return o.rect;
      const a = el.getBoundingClientRect();
      if (host === el) return { left: 0, top: 0, width: a.width, height: a.height };
      const h = host.getBoundingClientRect();
      return { left: a.left - h.left, top: a.top - h.top, width: a.width, height: a.height };
    };
    let r = measure();
    if (r.width < 4 || r.height < 4) return gsap.timeline();
    const color = o.color || COL[(o.name || '').toLowerCase()] || COL.disha;
    const f = document.createElement('div'); f.className = 'cb-sel' + (r.width * r.height > 260000 ? ' big' : ''); f.setAttribute('aria-hidden', 'true');
    f.style.setProperty('--c', color);
    f.innerHTML = '<i class="cb-h tl"></i><i class="cb-h tr"></i><i class="cb-h bl"></i><i class="cb-h br"></i><em></em>';
    const c = document.createElement('div'); c.className = 'cb-cur'; c.setAttribute('aria-hidden', 'true');
    c.style.setProperty('--c', color);
    c.innerHTML = ARROW;
    host.append(f, c);
    const lab = f.querySelector('em'), draw = o.draw || .7, hold = o.hold == null ? .7 : o.hold;
    const fx = o.fromX == null ? -90 : o.fromX, fy = o.fromY == null ? -60 : o.fromY;
    const P = { e: 0, d: 0, x: 0 };                       // e: cursor flies in, d: frame is drawn, x: cursor leaves
    const place = () => {
      r = measure(); if (r.width < 1) return;
      const W = r.width + PAD * 2, H = r.height + PAD * 2;
      f.style.left = (r.left - PAD) + 'px'; f.style.top = (r.top - PAD) + 'px';
      f.style.width = W * P.d + 'px'; f.style.height = H * P.d + 'px';
      lab.textContent = Math.round(r.width) + ' × ' + Math.round(r.height);
      const sx = fx + (-PAD - fx) * P.e, sy = fy + (-PAD - fy) * P.e;                       // fly-in position (relative to the element's corner)
      const x = sx + ((r.width + PAD - 4) - sx) * P.d + 70 * P.x, y = sy + ((r.height + PAD - 4) - sy) * P.d + 46 * P.x;
      c.style.left = (r.left + x) + 'px'; c.style.top = (r.top + y) + 'px';
    };
    gsap.set(f, { opacity: 0 }); gsap.set(c, { opacity: 0 }); gsap.set(lab, { opacity: 0, y: 4 });
    place();
    const tl = gsap.timeline({ onUpdate: place, onComplete: () => { f.remove(); c.remove(); } });
    tl.to(c, { opacity: 1, duration: .3, ease: 'none' }, 0)
      .to(P, { e: 1, duration: .5, ease: 'power3.out' }, 0)
      .set(f, { opacity: 1 }, .5)
      .to(P, { d: 1, duration: draw, ease: 'power2.inOut' }, .5)
      .to(lab, { opacity: 1, y: 0, duration: .25 }, .5 + draw)
      .to(f, { opacity: 0, duration: .45, ease: 'power1.in' }, .5 + draw + hold)
      .to(P, { x: 1, duration: .6, ease: 'power2.in' }, .5 + draw + hold)
      .to(c, { opacity: 0, duration: .6, ease: 'power2.in' }, .5 + draw + hold);
    if (o.reveal) {                                     // the content opens up as the frame stretches, then plays on (a proxy tween: other animations on the element cannot cancel it)
      const pr = { v: 0 }, HID = 'inset(0% 100% 100% 0%)';
      tl.call(() => { el.style.clipPath = HID; el.classList.remove('cb-hide'); }, null, 0)
        .to(pr, { v: 1, duration: draw, ease: 'power2.inOut', onUpdate: () => { const q = (1 - pr.v) * 100; el.style.clipPath = `inset(0% ${q}% ${q}% 0%)`; el.style.translate = `0px ${q * .14}px`; },
          onComplete: () => { el.style.clipPath = ''; el.style.translate = ''; } }, .5);
    }
    tl.reveal = .5 + draw;                              // when the frame is complete (callers reveal the content then)
    return tl;
  }
  function onView(el, o) {
    if (RS.reduce || !el) return;
    ScrollTrigger.create({ trigger: el, start: o && o.start || 'top 80%', once: true, onEnter: () => { const t = select(el, o); o && o.delay ? gsap.delayedCall(o.delay, () => t.play()) : t.play(); } });
  }
  RS.collab = { select, onView, COL };

  /* build(): a section is built by cursors. Its parts start hidden; when the section scrolls into view, a cursor per part stretches a frame
     and the part opens up inside it (a clip-path wipe, so the section's own animations underneath are untouched).
     steps: selectors (every match) or functions host => element. Safe by design: anything left hidden is opened by a fallback. */
  const vis = e => e && e.getClientRects().length > 0;
  function build(hostSel, steps, o) {
    o = o || {};
    if (RS.reduce) return;
    const host = document.querySelector(hostSel), trig = document.querySelector(o.trigger || hostSel);
    if (!host || !trig) return;
    const keys = Object.keys(COL), dirs = [[-110, -70], [240, -60], [-180, 90], [260, 70], [-60, 120]];
    const targets = [];
    steps.forEach(st => {
      const found = typeof st === 'function' ? [st(host)] : [...host.querySelectorAll(st)];
      found.forEach(e => e && targets.push(e));
    });
    if (!targets.length) return;
    targets.forEach(e => e.classList.add('cb-hide'));
    let done = false;
    const open = instant => {
      if (done) return; done = true;
      const live = targets.filter(vis);
      const free = e => { e.classList.remove('cb-hide'); e.style.clipPath = ''; e.style.translate = ''; };
      targets.filter(e => !vis(e)).forEach(free);
      if (instant || !live.length) { live.forEach(free); return; }
      const gap = o.gap || Math.max(.16, Math.min(.5, 3.2 / live.length)), master = gsap.timeline({ delay: o.delay || 0 });
      live.forEach((el, i) => {
        const d = dirs[i % dirs.length];
        master.add(select(el, { host, reveal: true, name: keys[(i + (o.shift || 0)) % keys.length], draw: live.length > 6 ? .45 : .55, hold: .3, fromX: d[0], fromY: d[1] }), i * gap);
      });
    };
    ScrollTrigger.create({ trigger: trig, start: o.start || 'top 72%', once: true,
      onEnter: () => open(trig.getBoundingClientRect().bottom < 0 || !!(o.skip && o.skip())),
      onLeave: () => open(true) });
    if (o.fallback !== false) setTimeout(() => { if (!done && trig.getBoundingClientRect().top < innerHeight * .9) open(); }, 4000);   // fallback: never leave content hidden
    addEventListener('pagehide', () => open(true));
  }
  const shown = sel => host => [...host.querySelectorAll(sel)].find(vis);
  RS.collab.build = build;

  addEventListener('load', () => {
    if (RS.reduce) return;
    build('#problem', ['#probVid'], { start: 'top 60%' });
    build('.ft-pin', ['#ft-h', '.tour-p', '#trk', '#stCard', '#ftWin'], { trigger: '#tour', start: 'top 70%', shift: 1, skip: () => !!(RS.pins.tour && RS.pins.tour.end && RS.pins.tour.progress > .03) });
    build('#intelligence', ['#in-h', '.sec-p', '.in-card', '#inHub', '#inAsk'], { start: 'top 65%', shift: 2 });
    // the closing line of the tour ("Every smarter sale. Powered by Intelligence."): built as soon as it starts to appear
    const pin = RS.pins && RS.pins.tour, sp = RS.tourSplit || 0;
    if (pin && pin.end) build('.ft-pin', ['.fo-l', '.fo-b', '.fo-p'], { trigger: '.ft-pin', start: () => pin.start + (pin.end - pin.start) * (sp + (1 - sp) * .36), fallback: false, shift: 3, skip: () => pin.progress > .985 });
    else build('.ft-out', ['.fo-l', '.fo-b', '.fo-p'], { trigger: '#tourBridge', start: 'top 78%', shift: 3 });
    build('#teams', ['#tm-h', '.tm-sub', '.tm-roles', shown('.tm-c'), shown('.dm')], { start: 'top 65%', delay: .3, shift: 3 });
    build('#faq', ['.faq-t', '.fq-i'], { start: 'top 70%', shift: 4 });
    build('.closing-panel', ['#cta-h', '.cl-copy p', '.cl-btns .btn'], { start: 'top 75%' });
    build('#footer', ['.foot-cta p', '.foot-cta .btn', '.foot-row', '.foot-cols .fc', '.foot-bottom'], { start: 'top 92%', shift: 2 });
  });
})();
