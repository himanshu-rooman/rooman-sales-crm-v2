/* Navigation, FAQ, generic reveals and boot. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$;
  const nav = $('#nav'), links = $$('#navlinks a'), ind = $('.nav-ind'), menu = $('#menu'), navLinks = $('#navlinks');

  /* ---------- navbar: hides on the way down, returns on the way up ---------- */
  let hidden = false, lock = false, menuOpen = false, lastY = 0, lastD = 0;
  function showNav(v) {
    if (v === !hidden) return;
    hidden = !v;
    gsap.to(nav, { yPercent: v ? 0 : -110, duration: .45, ease: v ? 'power3.out' : 'power3.in', overwrite: 'auto' });
  }
  const prog = $('.nav-prog');
  RS.navLock = v => { lock = v; if (v) showNav(true); };
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const y = self.scroll();
      if (prog) prog.style.transform = 'scaleX(' + (self.progress || 0) + ')';
      if (lock || menuOpen) { lastY = y; return; }
      const d = y - lastY;
      if (y < 90) { showNav(true); lastY = y; return; }
      // ignore jitter: only a deliberate 8px move in one direction toggles the bar
      if (d > 8 && y > 140) { showNav(false); lastY = y; }
      else if (d < -8) { showNav(true); lastY = y; }
      else if (Math.sign(d) !== Math.sign(lastD)) lastY = y;
      lastD = d || lastD;
    }
  });

  /* ---------- active section + sliding indicator ---------- */
  let active = null;
  function moveInd(a) {
    if (!a) { gsap.to(ind, { opacity: 0, duration: .25 }); return; }
    gsap.to(ind, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: .55, ease: 'power3.out' });
  }
  function setActive(id) {
    if (id === active) return;
    active = id;
    links.forEach(l => { const on = l.dataset.s === id; l.classList.toggle('on', on); on ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); });
    moveInd(links.find(l => l.dataset.s === id));
  }
  ['tour', 'intelligence', 'teams', 'faq'].forEach(id => {
    ScrollTrigger.create({
      trigger: '#' + id, start: 'top 55%', end: 'bottom 55%',
      onToggle: s => { if (s.isActive) setActive(id); else if (active === id) setActive(null); }
    });
  });
  ScrollTrigger.create({ trigger: '#home', start: 'top top', end: 'bottom 55%', onToggle: s => s.isActive && setActive(null) });
  ScrollTrigger.create({ trigger: '#problem', start: 'top 55%', end: 'bottom 55%', onToggle: s => s.isActive && setActive(null) });
  ScrollTrigger.create({ trigger: '#cta', start: 'top 70%', onToggle: s => s.isActive && setActive(null) });
  addEventListener('resize', () => moveInd(links.find(l => l.dataset.s === active)));

  // the floating "Built by Rooman" badge steps aside over the footer (it would cover "Back to top" and the footer links on phones)
  const footEl = document.getElementById('footer');
  let badge = null;
  const chk = () => {
    badge = badge || document.querySelector('.built-by');   // the badge sits after the scripts in the page, so it is looked up on first use
    if (badge && footEl) badge.classList.toggle('away', footEl.getBoundingClientRect().top < innerHeight - 60);   // plain check: the footer is taller than the screen, so a scroll trigger ending below the page never fired
  };
  addEventListener('scroll', chk, { passive: true }); addEventListener('resize', chk); addEventListener('load', chk);

  /* ---------- animated section navigation ---------- */
  function targetY(id) {
    if (id === 'home') return 0;
    const pin = RS.pins[id];
    if (pin && pin.end > pin.start) return pin.start;   // only a real (active) pin; the stacked Who-it's-for layout has none
    const el = document.getElementById(id);
    return el.getBoundingClientRect().top + scrollY;
  }
  let navTween = null;
  RS.goto = function (id) {
    const el = document.getElementById(id); if (!el) return;
    RS.teams && RS.teams.unlock();
    RS.teams && RS.teams.setNavigating(true);
    const y = Math.max(0, Math.round(targetY(id)));
    const dist = Math.abs(y - scrollY);
    navTween && navTween.kill();
    closeMenu();
    id === 'tour' && RS.tourPrime && RS.tourPrime();
    if (RS.reduce || dist < 4) { scrollTo(0, y); RS.teams && RS.teams.setNavigating(false); id === 'teams' && RS.teams.captureHere(); return; }
    navTween = gsap.to(window, {
      scrollTo: { y, autoKill: true }, duration: RS.clamp(.5 + dist / 6000, .6, 1.2), ease: 'power3.inOut', overwrite: true,
      onComplete: () => { id === 'tour' && RS.tourLanded && RS.tourLanded(); RS.teams && RS.teams.setNavigating(false); if (id === 'teams') RS.teams.captureHere(); },
      onInterrupt: () => { RS.teams && RS.teams.setNavigating(false); }
    });
    history.replaceState(null, '', id === 'home' ? location.pathname : '#' + id);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = (a.dataset.go || a.getAttribute('href').slice(1));
    if (!id || !document.getElementById(id)) return;
    e.preventDefault(); RS.goto(id);
  });

  /* ---------- mobile menu ---------- */
  function closeMenu() { if (!menuOpen) return; menuOpen = false; menu.setAttribute('aria-expanded', 'false'); navLinks.classList.remove('open'); }
  menu.addEventListener('click', () => {
    menuOpen = !menuOpen; menu.setAttribute('aria-expanded', menuOpen); navLinks.classList.toggle('open', menuOpen);
    if (menuOpen) showNav(true);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- FAQ accordion ---------- */
  const items = $$('.fq-i');
  items.forEach(it => {
    const b = $('button', it);
    b.addEventListener('click', () => {
      const open = !it.classList.contains('open');
      items.forEach(o => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
      if (open) { it.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------- section entrances ---------- */
  RS.marks($$('.mk').filter(m => !m.closest('.hero, .problem, .teams, .ft-out')));
  if (!RS.reduce) {
    
    RS.reveal('.fq-i', { y: 30, stagger: .06 });
    gsap.from('.faq-t h2', { yPercent: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.faq-t', start: 'top 82%', once: true } });
    gsap.from('.closing-panel', { y: 80, opacity: 0, scale: .96, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.closing-panel', start: 'top 90%', once: true } });
    gsap.from('.cl-copy > *', { y: 36, opacity: 0, stagger: .12, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.closing-panel', start: 'top 78%', once: true } });
    gsap.from('.closing .btn', { scale: .8, opacity: 0, duration: .7, ease: 'back.out(2)', scrollTrigger: { trigger: '.closing-panel', start: 'top 72%', once: true } });
    gsap.from('.footer .wordmark', { yPercent: 25, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.footer', start: 'top 85%', once: true } });
  }

  /* ---------- boot ---------- */
  RS.observeFit();
  const boot = () => { RS.fit(); ScrollTrigger.refresh(); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { RS.heroPlace && RS.heroPlace(); boot(); });
  addEventListener('load', () => setTimeout(boot, 50));
  window.__rsReady = true;
})();
