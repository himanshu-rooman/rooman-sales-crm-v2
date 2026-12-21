/* Intelligence: ten named agents around one salesperson. Each card has a small animation that plays when its turn comes;
   on wide screens a signal travels from the hub to each card in turn, elsewhere each card plays as it scrolls into view. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$;
  const grid = $('#inGrid'), svg = $('#inLines'), hub = $('#inHub'), cards = $$('.in-card', grid);
  const NS = 'http://www.w3.org/2000/svg';
  const wide = matchMedia('(min-width:1101px)');

  // Shruti's waveform
  const sw = $('.m-wave'); for (let i = 0; i < 28; i++) { const b = document.createElement('i'); b.style.setProperty('--h', (30 + Math.abs(Math.sin(i * 1.4) * 55 + Math.cos(i * .7) * 17)).toFixed(0) + '%'); sw.appendChild(b); }

  /* ----- small helpers for the per-card timelines ----- */
  const num = (tl, el, to, at, d = .8, fmt) => {
    const o = { v: 0 };
    tl.set(el, { textContent: fmt ? fmt(0) : 0 }, 0)
      .to(o, { v: to, duration: d, ease: 'power2.out', onUpdate() { el.textContent = fmt ? fmt(o.v) : Math.round(o.v); } }, at);
  };
  const show = (tl, els, at, stagger = .2) => tl.fromTo(els, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .35, stagger }, at);
  const hide = (tl, els) => tl.set(els, { opacity: 0, y: 6 }, 0);
  const T = () => gsap.timeline({ paused: true });

  const anim = {
    shruti(c) {
      const bars = $$('.m-wave i', c), chips = $$('.chip', c), o = { p: 0 }, tl = T();
      hide(tl, chips); tl.call(() => bars.forEach(b => b.classList.remove('on')), null, 0)
        .to(o, { p: 1, duration: 1.2, ease: 'none', onUpdate() { const k = Math.round(o.p * bars.length); bars.forEach((b, i) => b.classList.toggle('on', i < k)); } }, 0);
      return show(tl, chips, 1.0, .25);
    },
    disha(c) {
      const n = $('.m-big', c), bar = $('.m-bar i', c), chip = $('.chip', c), why = $('.m-why', c), tl = T();
      hide(tl, [chip, why]); tl.set(bar, { scaleX: 0 }, 0).to(bar, { scaleX: 1, duration: 1.1, ease: 'power2.out' }, .1);
      num(tl, n, 72, .1, 1.1);
      return show(tl, [why, chip], 1.0, .25);
    },
    anu(c) {
      const t = $('.m-type', c), tl = T();
      RS.typeTo(tl, t, 'Hi Priya, here are the weekend batch details.', .2, 1.5);
      return tl;
    },
    vani(c) {
      const t = $('.m-time', c), chip = $('.chip', c), why = $('.m-why', c), tl = T();
      hide(tl, [chip, why]);
      num(tl, t, 180, 0, 1.4, v => { const s = Math.round(v); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); });
      return show(tl, [chip, why], 1.3, .25);
    },
    lakshya(c) {
      const n = $('.m-big', c), bar = $('.m-bar i', c), why = $('.m-why', c), tl = T();
      hide(tl, [why]); tl.set(bar, { scaleX: 0 }, 0).to(bar, { scaleX: 1, duration: 1.1, ease: 'power2.out' }, .1);
      num(tl, n, 78, .1, 1.1);
      return show(tl, [why], 1.2);
    },
    gyan(c) {
      const rows = $$('.m-f b', c), tl = T();
      hide(tl, rows);
      return show(tl, rows, .2, .4);
    },
    mitra(c) {
      const cu = $('.cu', c), ai = $('.ai', c), chip = $('.chip', c), tl = T();
      hide(tl, [cu, chip]); tl.to(cu, { opacity: 1, y: 0, duration: .3 }, 0);
      RS.typeTo(tl, ai, 'Yes. Shall I book a call?', .5, 1.0);
      return show(tl, [chip], 1.7);
    },
    vidhi(c) {
      const t = $('.m-type', c), chip = $('.chip', c), tl = T();
      hide(tl, [chip]);
      RS.typeTo(tl, t, 'Add a “Demo booked” status', .1, 1.2);
      return show(tl, [chip], 1.5);
    },
    shuchi(c) {
      const ns = $$('.m-two b', c), chip = $('.chip', c), tl = T();
      hide(tl, [chip]); ns.forEach(b => num(tl, b, +b.dataset.n, .1, .8));
      return show(tl, [chip], 1.1);
    },
    guru(c) {
      const ns = $$('.m-two b', c), chip = $('.chip', c), tl = T();
      hide(tl, [chip]); ns.forEach(b => num(tl, b, +b.dataset.n, .1, .8));
      return show(tl, [chip], 1.1);
    }
  };
  const keys = ['shruti', 'disha', 'anu', 'vani', 'lakshya', 'gyan', 'mitra', 'vidhi', 'shuchi', 'guru'];
  const A = cards.map((c, i) => anim[keys[i]](c));
  const labels = ['Call ended', 'New lead', 'Follow-up due', 'Call to place', 'Deal open', 'New account', 'Website chat', 'Setup', 'Overnight', 'Weekly review'];

  /* Ask CRM strip */
  const ask = (() => {
    const c = $('#inAsk'), t = $('.av-t', c), tl = T();
    tl.set(t, { textContent: '' }, 0);
    RS.typeTo(tl, t, 'Which leads need a follow-up today?', .2, 1.6);
    return tl;
  })();

  /* ----- reduced motion: show everything resolved ----- */
  if (RS.reduce) { A.forEach(a => a.progress(1)); ask.progress(1); return; }

  /* ----- connectors + travelling signals (wide screens) ----- */
  let lines = [], dots = [];
  function layout() {
    svg.innerHTML = ''; lines = []; dots = [];
    if (!wide.matches) return;
    // offset geometry: unaffected by the entrance transforms (y / scale) on cards and hub
    const gw = grid.offsetWidth, gh = grid.offsetHeight;
    svg.setAttribute('viewBox', `0 0 ${gw} ${gh}`);
    const hc = { x: hub.offsetLeft + hub.offsetWidth / 2, y: hub.offsetTop + hub.offsetHeight / 2 };
    // minimal "bus" routing: one horizontal trunk through the hub, one straight drop to each card (no crossings)
    const mk = d => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); return p; };
    const geo = cards.map(c => {
      const r = { left: c.offsetLeft, top: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight };
      return { cx: r.left + r.w / 2, ty: r.top < hc.y ? r.top + r.h - 1 : r.top + 1 };
    });
    const xs = geo.map(g => g.cx).filter(x => Math.abs(x - hc.x) > 30);
    const xl = Math.min(...xs), xr = Math.max(...xs);
    [mk(`M${hc.x} ${hc.y}H${xl}`), mk(`M${hc.x} ${hc.y}H${xr}`)].forEach(p => { p.setAttribute('class', 'vis'); svg.appendChild(p); });
    geo.forEach(g => {
      if (Math.abs(g.cx - hc.x) > 30) { const v = mk(`M${g.cx} ${hc.y}V${g.ty}`); v.setAttribute('class', 'vis'); svg.appendChild(v); }
      const p = mk(`M${hc.x} ${hc.y}H${g.cx}V${g.ty}`);   // the signal path (not drawn)
      svg.appendChild(p); lines.push(p);
      const d = document.createElementNS(NS, 'circle'); d.setAttribute('r', 4); d.setAttribute('opacity', 0); svg.appendChild(d); dots.push(d);
    });
  }
  layout();
  let inView = false;
  function relayout() { layout(); if (master) { master.kill(); master = null; if (inView && wide.matches) { build(); master.paused(false); } } }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  if (window.ResizeObserver) new ResizeObserver(relayout).observe(grid);

  const SLOT = 2.5;
  let master = null;
  function build() {
    master && master.kill();
    A.forEach(a => a.pause(0));
    if (!wide.matches) return;
    master = gsap.timeline({ repeat: -1, repeatDelay: 1.4, paused: true });
    const sm = $('.hub-c small');
    cards.forEach((card, k) => {
      const at = k * SLOT, path = lines[k], len = path.getTotalLength(), o = { p: 0 }, dot = dots[k];
      master.call(() => (sm.textContent = 'Arjun · ' + labels[k]), null, at)
        .set(dot, { opacity: 1 }, at)
        .to(o, { p: 1, duration: .8, ease: 'power2.inOut', onUpdate() { const pt = path.getPointAtLength(len * o.p); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); } }, at)
        .set(dot, { opacity: 0 }, at + .85)
        .to(card, { borderColor: '#f79923', duration: .2 }, at + .7)
        .to(card, { borderColor: '#e4e4e4', duration: .6 }, at + SLOT - .1)
        .add(A[k].restart(), at + .75);
    });
  }

  // entrance
  gsap.set(cards, { opacity: 0, y: 50 });
  gsap.set(hub, { scale: .4, opacity: 0 });
  gsap.set(svg, { opacity: 0 });
  ScrollTrigger.create({
    trigger: grid, start: 'top 80%', once: true,
    onEnter: () => {
      gsap.to(cards, { opacity: 1, y: 0, duration: .8, stagger: .07, ease: 'power3.out' });
      gsap.to(hub, { scale: 1, opacity: 1, duration: .8, delay: .5, ease: 'back.out(2)' });
      gsap.to(svg, { opacity: 1, duration: .8, delay: .7 });
    }
  });
  // wide: one master loop that runs while the grid is on screen
  ScrollTrigger.create({
    trigger: grid, start: 'top 60%', end: 'bottom 20%',
    onToggle: s => {
      inView = s.isActive;
      if (!wide.matches) return;
      if (!master) build();
      master.paused(!s.isActive);
    }
  });
  // narrower: each card plays once as it scrolls into view
  cards.forEach((card, k) => ScrollTrigger.create({
    trigger: card, start: 'top 88%', once: true,
    onEnter: () => { if (!wide.matches) A[k].restart(); }
  }));
  ScrollTrigger.create({ trigger: '#inAsk', start: 'top 88%', once: true, onEnter: () => ask.restart() });
  ScrollTrigger.addEventListener('refresh', relayout);
  gsap.from('.intel .sec-head > *', { opacity: 0, y: 40, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.intel .sec-head', start: 'top 85%', once: true } });
})();
