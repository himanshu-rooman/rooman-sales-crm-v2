/* Intelligence: Disha, Shruti, Guru and Ask CRM wired into one salesperson's workflow. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$;
  const grid = $('#inGrid'), svg = $('#inLines'), hub = $('#inHub'), cards = $$('.in-card', grid);
  const NS = 'http://www.w3.org/2000/svg';

  // Shruti's waveform
  const sw = $('.sv-w'); for (let i = 0; i < 30; i++) { const b = document.createElement('i'); b.style.setProperty('--h', (28 + Math.abs(Math.sin(i * 1.4) * 55 + Math.cos(i * .7) * 17)).toFixed(0) + '%'); sw.appendChild(b); }

  /* ----- per-card animations (each is a self-resetting timeline) ----- */
  const disha = () => {
    const c = $('.disha'), rg = $('.rg', c), n = $('.dv-n', c), lis = $$('.dv-s li', c), tag = $('.dv-tag', c), o = { v: 0 };
    const tl = gsap.timeline({ paused: true });
    tl.call(() => lis.forEach(l => l.classList.remove('on')), null, 0)
      .set(rg, { strokeDasharray: '0 314' }, 0).set(tag, { opacity: 0, scale: .8 }, 0).set(n, { textContent: 0 }, 0);
    [[0, 22], [.55, 47], [1.1, 72]].forEach(([t, v], i) => {
      tl.call(() => lis[i].classList.add('on'), null, t + .15)
        .to(o, { v, duration: .5, ease: 'power2.out', onUpdate() { n.textContent = Math.round(o.v); rg.setAttribute('stroke-dasharray', `${o.v * 3.14} 314`); } }, t + .15);
    });
    tl.to(tag, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2.5)' }, 1.8);
    return tl;
  };
  const shruti = () => {
    const c = $('.shruti'), bars = $$('.sv-w i', c), ps = $$('.sv-sum p', c), mk = $$('mark', c), nx = $('.sv-nx', c), o = { p: 0 };
    const tl = gsap.timeline({ paused: true });
    tl.set(ps, { opacity: 0, y: 8 }, 0).set(mk, { '--hl': '0%' }, 0).set(nx, { opacity: 0, y: 6 }, 0)
      .call(() => bars.forEach(b => b.classList.remove('on')), null, 0)
      .to(o, { p: 1, duration: 1.6, ease: 'none', onUpdate() { const k = Math.round(o.p * bars.length); bars.forEach((b, i) => b.classList.toggle('on', i < k)); } }, 0)
      .to(ps[0], { opacity: 1, y: 0, duration: .4 }, .5).to(ps[1], { opacity: 1, y: 0, duration: .4 }, 1.1)
      .to(mk, { '--hl': '100%', duration: .5, stagger: .25, ease: 'power2.inOut' }, .9)
      .to(nx, { opacity: 1, y: 0, duration: .4 }, 1.9);
    return tl;
  };
  const guru = () => {
    const c = $('.guru'), ns = $$('.gv-st b', c), recs = $$('.gv-rec li', c), pc = $('.gv-pc', c);
    const tl = gsap.timeline({ paused: true });
    tl.set(recs, { opacity: 0, x: -10 }, 0);
    ns.forEach(b => { const o = { v: 0 }; tl.set(b, { textContent: 0 }, 0).to(o, { v: +b.dataset.n, duration: .8, ease: 'power2.out', onUpdate() { b.textContent = Math.round(o.v); } }, .1); });
    tl.to(recs, { opacity: 1, x: 0, stagger: .35, duration: .45 }, .7)
      .fromTo(pc, { scale: .85 }, { scale: 1, duration: .5, ease: 'back.out(3)' }, 1.9);
    return tl;
  };
  const ask = () => {
    const c = $('.ask'), t = $('.av-t', c);
    const tl = gsap.timeline({ paused: true });
    tl.set(t, { textContent: '' }, 0);
    RS.typeTo(tl, t, 'Which leads need a follow-up today?', .2, 1.6);
    return tl;
  };
  const A = [disha(), shruti(), guru(), ask()];

  /* ----- reduced motion: show everything resolved ----- */
  if (RS.reduce) { A.forEach(a => a.progress(1)); return; }

  /* ----- connectors + travelling signals (desktop) ----- */
  let lines = [], dots = [];
  function layout() {
    svg.innerHTML = ''; lines = []; dots = [];
    if (RS.narrow()) return;
    const g = grid.getBoundingClientRect(), h = hub.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${g.width} ${g.height}`);
    const hc = { x: h.left - g.left + h.width / 2, y: h.top - g.top + h.height / 2 };
    cards.forEach(c => {
      const r = c.getBoundingClientRect();
      const tx = RS.clamp(hc.x, r.left - g.left + 24, r.right - g.left - 24), ty = RS.clamp(hc.y, r.top - g.top + 24, r.bottom - g.top - 24);
      const p = document.createElementNS(NS, 'path');
      const mx = (hc.x + tx) / 2, my = (hc.y + ty) / 2;
      p.setAttribute('d', `M${hc.x} ${hc.y} Q${mx + (ty - hc.y) * .12} ${my - (tx - hc.x) * .12} ${tx} ${ty}`);
      svg.appendChild(p); lines.push(p);
      const d = document.createElementNS(NS, 'circle'); d.setAttribute('r', 5); d.setAttribute('opacity', 0); svg.appendChild(d); dots.push(d);
    });
  }
  layout();

  let master = null;
  function build() {
    master && master.kill();
    A.forEach(a => a.pause(0));
    if (RS.narrow()) return;
    master = gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true });
    const order = [0, 1, 2, 3];
    order.forEach((k, i) => {
      const at = i * 3.2, path = lines[k], len = path.getTotalLength(), o = { p: 0 }, dot = dots[k];
      master.set(dot, { opacity: 1 }, at)
        .to(o, { p: 1, duration: 1.0, ease: 'power2.inOut', onUpdate() { const pt = path.getPointAtLength(len * o.p); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); } }, at)
        .set(dot, { opacity: 0 }, at + 1.05)
        .to(cards[k], { borderColor: '#f79923', duration: .2 }, at + .9)
        .to(cards[k], { borderColor: 'rgba(255,255,255,.09)', duration: .6 }, at + 2.8)
        .add(A[k].restart(), at + .9);
    });
    // hub label follows the step
    const labels = ['New lead', 'On the call', 'Weekly review', 'A question'];
    const sm = $('.hub-c small');
    labels.forEach((l, i) => master.call(() => (sm.textContent = 'Arjun · ' + l), null, i * 3.2));
  }

  // entrance
  gsap.set(cards, { opacity: 0, y: 60 });
  gsap.set(hub, { scale: .4, opacity: 0 });
  gsap.set(svg, { opacity: 0 });
  ScrollTrigger.create({
    trigger: grid, start: 'top 80%', once: true,
    onEnter: () => {
      gsap.to(cards, { opacity: 1, y: 0, duration: .9, stagger: .14, ease: 'power3.out' });
      gsap.to(hub, { scale: 1, opacity: 1, duration: .8, delay: .5, ease: 'back.out(2)' });
      gsap.to(svg, { opacity: 1, duration: .8, delay: .7 });
    }
  });
  ScrollTrigger.create({
    trigger: grid, start: 'top 60%', end: 'bottom 20%',
    onToggle: s => {
      if (RS.narrow()) { s.isActive && A.forEach((a, i) => setTimeout(() => a.restart(), 400 + i * 500)); return; }
      if (!master) build();
      master.paused(!s.isActive);
    }
  });
  ScrollTrigger.addEventListener('refresh', () => { layout(); master && (master.kill(), master = null); });
  gsap.from('.intel .sec-head > *', { opacity: 0, y: 40, stagger: .1, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.intel .sec-head', start: 'top 85%', once: true } });
})();
