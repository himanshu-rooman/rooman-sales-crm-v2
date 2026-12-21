/* Hero: load animation, parallax, and the miniature "enquiry → conversion" journey. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$;
  const hero = $('#home'), flow = $('#heroFlow');
  const path = $('#flowPath'), done = $('#flowDone'), plane = $('.plane', flow);
  const nodes = $$('.fnode', flow);
  const IN = .09, SPAN = .82, VBW = 1100, VBH = 230, STOPS = [0.035, 0.36, 0.665, 0.975];
  const icons = ['globe', 'bolt', 'calls', 'check'];
  nodes.forEach((n, i) => (n.firstElementChild.innerHTML = RS.ic(icons[i], 21, 1.9)));

  const L = path.getTotalLength();
  const ptAt = f => path.getPointAtLength(L * f);

  function placeNodes() {
    nodes.forEach((n, i) => {
      const p = ptAt(STOPS[i]);
      n.style.left = (IN + (p.x / VBW) * SPAN) * 100 + '%';
      n.style.top = (p.y / VBH) * 100 + '%';
    });
  }
  placeNodes();

  const mobile = () => RS.mobile();
  function renderPlane(p) {
    const sx = flow.clientWidth * SPAN / VBW, sy = flow.clientHeight / VBH;
    const f = RS.clamp(p, 0, 1);
    const a = ptAt(f), b = ptAt(Math.min(1, f + 0.006)), c = ptAt(Math.max(0, f - 0.006));
    const ang = Math.atan2((b.y - c.y) * sy, (b.x - c.x) * sx) * 180 / Math.PI;
    // the plane only shows on the thread: it fades out as it reaches each box and back in as it leaves
    const px = flow.clientWidth * IN + a.x * sx, py = a.y * sy, fr = flow.getBoundingClientRect();
    let dmin = 1e9;
    nodes.forEach(n => {
      const r = n.getBoundingClientRect(), l = r.left - fr.left, t = r.top - fr.top;
      const dx = Math.max(l - px, 0, px - (l + r.width)), dy = Math.max(t - py, 0, py - (t + r.height));
      dmin = Math.min(dmin, Math.hypot(dx, dy));
    });
    gsap.set(plane, { x: px, y: py, rotation: ang + 17, opacity: RS.clamp(dmin / 22, 0, 1) });
    done.style.strokeDashoffset = 1 - f;
    nodes.forEach((n, i) => n.classList.toggle('lit', f >= STOPS[i] - 0.012));
  }

  function burst() {
    const n = nodes[3]; if (mobile()) return;
    const r = n.getBoundingClientRect(), fr = flow.getBoundingClientRect();
    const cx = r.left - fr.left + r.width / 2, cy = r.top - fr.top + r.height / 2;
    for (let i = 0; i < 14; i++) {
      const d = document.createElement('s');
      d.style.cssText = `position:absolute;left:${cx}px;top:${cy}px;width:8px;height:8px;border-radius:50%;background:${i % 2 ? '#f79923' : '#16a34a'};z-index:5;pointer-events:none`;
      flow.appendChild(d);
      const a = (i / 14) * Math.PI * 2, r0 = 60 + Math.random() * 50;
      gsap.to(d, { x: Math.cos(a) * r0, y: Math.sin(a) * r0 * .7, scale: 0, opacity: 0, duration: 1.1, ease: 'power3.out', onComplete: () => d.remove() });
    }
  }

  let loop;
  function startLoop() {
    const prog = { p: 0 };
    loop = gsap.timeline({ repeat: -1, repeatDelay: .5 });
    loop.fromTo(prog, { p: 0 }, { p: 1, duration: 9, ease: 'power1.inOut', onUpdate: () => renderPlane(prog.p) }, 0);
    loop.call(burst, null, 9);
    loop.to({}, { duration: 2.4 }, 9);
    loop.eventCallback('onRepeat', () => renderPlane(0));
    RS.heroLoop = loop;
  }

  if (RS.reduce) {
    gsap.set(plane, { opacity: 0 });
    done.style.strokeDashoffset = 0;
    nodes.forEach(n => n.classList.add('lit'));
  } else {
    // ---------- load animation ----------
    gsap.set('.ln-i', { yPercent: 118, autoAlpha: 0 });
    gsap.set('.nav', { yPercent: -160, autoAlpha: 1 });
    const tl = gsap.timeline({ delay: .15, defaults: { ease: 'power3.out' } });
    tl.to('.nav', { yPercent: 0, duration: .9 }, .1)
      .to('.ln-i', { yPercent: 0, autoAlpha: 1, duration: 1.15, stagger: .13, ease: 'power4.out' }, .2)
      .to('.hero .mk', { '--mk': 1, duration: .85, ease: 'power3.inOut' }, 1.0)
      .fromTo('.hero .sp', { opacity: 0, scale: 0, rotate: -40 }, { opacity: 1, scale: 1, rotate: 0, duration: .7, stagger: .15, ease: 'back.out(2.4)' }, 1.5)
      .fromTo('.hero-p', { y: 24 }, { y: 0, autoAlpha: 1, duration: .8 }, 1.05)
      .fromTo('.cta-row .btn', { y: 22 }, { y: 0, autoAlpha: 1, duration: .7, stagger: .1 }, 1.25)
      .fromTo('.amb i', { scale: .3 }, { scale: 1, autoAlpha: 1, duration: .9, stagger: .09, ease: 'back.out(1.6)' }, 1.2)
      .fromTo(flow, { y: 40 }, { y: 0, autoAlpha: 1, duration: .9 }, 1.35)
      .fromTo(nodes, { scale: .8 }, { scale: 1, duration: .6, stagger: .1, ease: 'back.out(1.8)', clearProps: 'scale' }, 1.5)
      .call(() => { renderPlane(0); startLoop(); }, null, 1.9);

    // ---------- parallax: pointer (layers) + scroll (depth) ----------
    if (RS.canHover) {
      const layers = $$('.px', hero);
      const qs = layers.map(l => ({ x: gsap.quickTo(l, 'x', { duration: .9, ease: 'power3.out' }), y: gsap.quickTo(l, 'y', { duration: .9, ease: 'power3.out' }), d: +l.dataset.depth }));
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        qs.forEach(q => { q.x(-nx * q.d * 14); q.y(-ny * q.d * 9); });
      });
    }
    gsap.to('.scenery', { y: 90, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.amb', { y: -120, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-copy', { y: -60, opacity: .25, ease: 'none', scrollTrigger: { trigger: hero, start: '30% top', end: 'bottom top', scrub: true } });
  }
  addEventListener('resize', () => { placeNodes(); });
  RS.heroPlace = placeNodes;
})();
