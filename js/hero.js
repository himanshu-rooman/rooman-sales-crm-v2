/* Hero: one calm load-in, then the enquiry -> converted journey: a plane flies along the thread and lights each stage. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$;
  const flow = $('#heroFlow'), path = $('#flowPath'), plane = $('.plane', flow), nodes = $$('.fnode', flow);
  const IN = .09, SPAN = .82, VBW = 1100, VBH = 230, STOPS = [0.035, 0.36, 0.665, 0.975];
  const L = path.getTotalLength(), ptAt = f => path.getPointAtLength(L * f);
  const stacked = () => matchMedia('(max-width:900px)').matches;

  function placeNodes() {
    nodes.forEach((n, i) => {
      const p = ptAt(STOPS[i]);
      n.style.left = (IN + (p.x / VBW) * SPAN) * 100 + '%';
      n.style.top = (p.y / VBH) * 100 + '%';
    });
  }
  placeNodes();

  function lit(f) { let k = -1; STOPS.forEach((s, i) => { if (f >= s - .012) k = i; }); nodes.forEach((n, i) => n.classList.toggle('lit', i === k)); }
  function renderPlane(p) {
    if (stacked()) { lit(p); return; }
    const sx = flow.clientWidth * SPAN / VBW, sy = flow.clientHeight / VBH;
    const f = RS.clamp(p, 0, 1);
    const a = ptAt(f), b = ptAt(Math.min(1, f + .006)), c = ptAt(Math.max(0, f - .006));
    const ang = Math.atan2((b.y - c.y) * sy, (b.x - c.x) * sx) * 180 / Math.PI;
    const px = flow.clientWidth * IN + a.x * sx, py = a.y * sy, fr = flow.getBoundingClientRect();
    let dmin = 1e9;
    nodes.forEach(n => {
      const r = n.getBoundingClientRect(), l = r.left - fr.left, t = r.top - fr.top;
      const dx = Math.max(l - px, 0, px - (l + r.width)), dy = Math.max(t - py, 0, py - (t + r.height));
      dmin = Math.min(dmin, Math.hypot(dx, dy));
    });
    gsap.set(plane, { x: px, y: py, rotation: ang + 17, opacity: RS.clamp(dmin / 22, 0, 1) });
    lit(f);
  }

  let loop;
  function startLoop() {
    const prog = { p: 0 };
    loop = gsap.timeline({ repeat: -1, repeatDelay: .4 });
    loop.fromTo(prog, { p: 0 }, { p: 1, duration: 8, ease: 'power1.inOut', onUpdate: () => renderPlane(prog.p) }, 0);
    loop.to({}, { duration: 1.6 }, 8);
    loop.eventCallback('onRepeat', () => renderPlane(0));
    RS.heroLoop = loop;
  }
  addEventListener('resize', () => { placeNodes(); if (!loop) renderPlane(1); });

  if (RS.reduce) { gsap.set(plane, { opacity: 0 }); nodes.forEach(n => n.classList.add('lit')); return; }

  const words = $$('.hero h1 .wi');
  gsap.set(words, { yPercent: 110, autoAlpha: 1 });
  gsap.set('.nav', { yPercent: -110, autoAlpha: 1 });
  gsap.set('.waves', { opacity: 0 });
  gsap.timeline({ delay: .1, defaults: { ease: 'power3.out' } })
    .to('.waves', { opacity: .95, duration: 1.4, ease: 'power2.out' }, 0)
    .to('.nav', { yPercent: 0, duration: .7 }, .1)
    .to(words, { yPercent: 0, duration: 1, stagger: .08, ease: 'power4.out' }, .3)
    .fromTo('.hero-p', { y: 18 }, { y: 0, autoAlpha: 1, duration: .8 }, 1.0)
    .fromTo('.cta-row .btn', { y: 16 }, { y: 0, autoAlpha: 1, duration: .7, stagger: .08 }, 1.15)
    .fromTo('.hchip', { scale: .5 }, { scale: 1, autoAlpha: 1, duration: .8, stagger: .09, ease: 'back.out(1.8)' }, 1.2)
    .fromTo(flow, { y: 36 }, { y: 0, autoAlpha: 1, duration: .9 }, 1.3)
    .fromTo(nodes, { scale: .85 }, { scale: 1, duration: .6, stagger: .1, ease: 'back.out(1.8)', clearProps: 'scale' }, 1.45)
    .call(() => { renderPlane(0); startLoop(); }, null, 1.9);
})();
