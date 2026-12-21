/* Workflow: one fictional customer (Priya Sharma) followed from first enquiry to reporting.
   A pinned, scroll-scrubbed timeline; the "token" is the shared element that morphs between scenes. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$, P = RS.layoutPos;
  RS.pins = RS.pins || {};
  const mount = $('#wfWin');
  mount.innerHTML = RS.win(RS.wfScenes() + RS.wfToken(), { active: 'leads', cls: 'win-wf', w: 860, h: 510, mw: 480, mh: 440 });
  RS.observeFit(mount);

  const win = $('.win', mount), ct = $('.ct', win), tok = $('#wfTok', ct);
  const S = { l12: $('.sc-l12', ct), l3: $('.sc-l3', ct), l4: $('.sc-l4', ct), l56: $('.sc-l56', ct), l6: $('.sc-l6', ct) };
  const q = s => $(s, ct), qa = s => $$(s, ct);
  const steps = $$('#wfSteps li'), capNo = $('.wf-no'), capT = $('.wf-ct'), bar = $('.wf-prog i');
  const NAMES = ['Capture the enquiry', 'Understand interest', 'Start the conversation', 'Plan the next action', 'Manage the opportunity', 'Complete the conversion'];
  const stage = $('.wf-pin');

  /* ---- build calendar chips (task / meeting / call land in these cells) ---- */
  const chip = (cls, txt) => { const c = document.createElement('span'); c.className = 'chip ' + cls; c.textContent = txt; return c; };
  const cTask = chip('t', 'Task due'), cMeet = chip('m', '11:00 Meet'), cCall = chip('c', '4pm Call');
  q('.dc[data-d="22"]').appendChild(cTask); q('.dc[data-d="23"]').appendChild(cMeet); q('.dc[data-d="21"]').appendChild(cCall);

  const sidebarSet = key => { $$('.sb-i', win).forEach(i => i.classList.toggle('on', i.dataset.nav === key)); };
  const navAt = t => (t < 3.0 ? 'leads' : t < 3.7 ? 'tasks' : t < 4.0 ? 'calendar' : t < 5.45 ? 'deals' : 'cockpit');

  /* ---- reduced motion: show the whole story as a static, readable set of steps ---- */
  if (RS.reduce) {
    gsap.set([S.l3, S.l4, S.l56, S.l6], { autoAlpha: 0 });
    gsap.set(tok, { opacity: 0 });
    $('.pn-sig', ct).style.opacity = 0;
    const show = i => {
      const map = [S.l12, S.l12, S.l3, S.l4, S.l56, S.l6];
      Object.values(S).forEach(s => gsap.set(s, { autoAlpha: s === map[i] ? 1 : 0 }));
      steps.forEach((li, j) => li.classList.toggle('on', j === i));
      capNo.textContent = String(i + 1).padStart(2, '0'); capT.textContent = NAMES[i];
      sidebarSet(['leads', 'leads', 'leads', 'calendar', 'deals', 'cockpit'][i]);
    };
    steps.forEach((li, i) => $('button', li).addEventListener('click', () => show(i)));
    $('.wf-stage').style.height = 'auto'; $('.wf-stage').style.minHeight = '0';
    gsap.set('.wf-steps li p', { maxHeight: 'none' });
    $('.wf-cap').style.display = 'flex';
    show(0);
    return;
  }

  /* ---- initial (progress 0) state ---- */
  gsap.set([S.l3, S.l4, S.l56, S.l6], { autoAlpha: 0 });
  gsap.set(S.l12, { autoAlpha: 1 });
  gsap.set(q('.pn-sig'), { autoAlpha: 0 });
  gsap.set(qa('.sg'), { opacity: 0, y: 10 });
  gsap.set([q('[data-row=an]'), q('[data-row=ro]')], { opacity: 0, y: -10 });
  gsap.set(tok, { opacity: 1 });
  gsap.set(qa('.tk-s:not(.s1)'), { opacity: 0 });
  gsap.set(qa('.tk-b .pl:not(.b1)'), { opacity: 0 });
  gsap.set(q('.l3-act'), { opacity: 0 });
  gsap.set(q('.cv'), { opacity: 0, y: 16 });
  gsap.set(qa('.wave i'), { scaleY: .12 });
  gsap.set(qa('.tr p'), { opacity: 0, y: 10 });
  gsap.set(qa('.hist .hi'), { opacity: 0, x: 12 });
  gsap.set(qa('.tk-form,.mt-form'), { opacity: 0, y: 14 });
  gsap.set(qa('.cal'), { opacity: 0, y: 14 });
  gsap.set([cTask, cMeet, cCall], { opacity: 0 });
  gsap.set(q('.kb-top'), { opacity: 0 });
  gsap.set(qa('.kc'), { opacity: 0, y: 16 });
  gsap.set(q('.pop'), { opacity: 0, y: 8 });
  gsap.set(q('.l6-top'), { opacity: 0 });
  gsap.set(qa('.kp-i'), { opacity: 0, y: 12 });
  gsap.set(qa('.l6-b .cd'), { opacity: 0, y: 14 });
  gsap.set(qa('.fb i'), { width: 0 });
  gsap.set(q('.slot.s-k1'), { height: 0 }); gsap.set(q('.slot.s-k3'), { height: 0 });
  RS.typeTo(gsap.timeline(), q('.tk-form .typed'), '', 0, 0.01);

  /* ---- helpers returning tween vars that track a slot's layout position ---- */
  const toSlot = (sel, extra = {}) => Object.assign({
    x: () => P(q(sel), ct).x, y: () => P(q(sel), ct).y, width: () => P(q(sel), ct).w, height: () => (/s-k[13]$/.test(sel) ? 70 : P(q(sel), ct).h)
  }, extra);
  const fromEl = (sel, extra = {}) => toSlot(sel, extra);
  const center = (el) => { const p = P(el, ct); return { x: p.x + p.w / 2, y: p.y + p.h / 2 }; };

  const tl = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      id: 'workflow', trigger: stage, start: 'top top', end: () => '+=' + Math.round(innerHeight * (RS.narrow() ? 3.2 : 3.4)),
      pin: true, scrub: .25, anticipatePin: 1, invalidateOnRefresh: true,
      snap: {
        snapTo: v => { const pts = [0, 1, 2, 3, 4, 5].map(i => (i + .9) / 6); return pts.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a)); },
        directional: false, inertia: false, delay: .12, duration: { min: .25, max: .8 }, ease: 'power1.inOut'
      },
      onUpdate: self => ui(self.progress)
    }
  });
  const st = (RS.pins.workflow = tl.scrollTrigger);

  /* ===== Scene 1 — capture the enquiry (0 → 1) ===== */
  tl.fromTo(tok, fromEl('.src[data-src="web"]', { opacity: 1 }), toSlot('.slot.s-r3', { duration: .5 }), .06)
    .to(q('.src[data-src="web"]'), { borderColor: '#f79923', backgroundColor: '#fffaf0', duration: .2 }, .06)
    .to(q('[data-row=ro]'), { opacity: 1, y: 0, duration: .22 }, .3)
    .to(q('.src[data-src="wa"]'), { borderColor: '#f79923', backgroundColor: '#fffaf0', duration: .2 }, .3)
    .to(q('[data-row=an]'), { opacity: 1, y: 0, duration: .22 }, .48)
    .to(q('.src[data-src="em"]'), { borderColor: '#f79923', backgroundColor: '#fffaf0', duration: .2 }, .48);

  /* ===== Scene 2 — understand customer interest (1 → 2) ===== */
  tl.to(q('.pn-src'), { autoAlpha: 0, x: -18, duration: 0.172 }, 1)
    .to(q('.pn-sig'), { autoAlpha: 1, duration: 0.172 }, 1.062)
    .to(qa('.sg'), { opacity: 1, y: 0, stagger: 0.078, duration: 0.156 }, 1.156)
    .to(qa('.tk-s.s1'), { opacity: 0, duration: 0.117 }, 1.374)
    .to(qa('.tk-s.s2'), { opacity: 1, duration: 0.117 }, 1.39)
    .to(qa('.sg'), {
      x: (i, el) => center(q('.slot.s-r3')).x - center(el).x,
      y: (i, el) => center(q('.slot.s-r3')).y - center(el).y,
      scale: .35, opacity: 0, stagger: 0.047, duration: 0.234, ease: 'power2.in'
    }, 1.406)
    .to(tok, { borderColor: '#f79923', boxShadow: '0 0 0 4px rgba(247,153,35,.35), 0 10px 26px -6px rgba(79,70,229,.35)', duration: 0.156 }, 1.546)
    .to(q('.tk-b .b1'), { opacity: 0, duration: 0.094 }, 1.562)
    .to(q('.tk-b .b2'), { opacity: 1, duration: 0.094 }, 1.577);
  RS.countTo(tl, q('.tk-b .b2'), 0, 72, 1.577, 0.203, n => 'Hot · ' + n);
  tl.to(tok, toSlot('.slot.s-r1', { duration: 0.203 }), 1.608)
    .to(q('[data-row=an]'), { y: 48, duration: 0.203 }, 1.608)
    .to(q('[data-row=ro]'), { y: 48, duration: 0.203 }, 1.608)
    .to(tok, { borderColor: '#a5b4fc', boxShadow: '0 10px 26px -6px rgba(79,70,229,.35)', duration: 0.156 }, 1.741)
    .to(q('.sg-done'), { opacity: 1, duration: 0.18 }, 1.7);

  /* ===== Scene 3 — start the conversation (2 → 3) ===== */
  tl.to(S.l12, { autoAlpha: 0, y: -14, duration: .3 }, 2.0)
    .fromTo(S.l3, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .3 }, 2.08)
    .to(tok, toSlot('.slot.s-hd', { duration: .45 }), 2.0)
    .to(qa('.tk-s.s2'), { opacity: 0, duration: .12 }, 2.22)
    .to(qa('.tk-s.s3'), { opacity: 1, duration: .12 }, 2.3)
    .to(q('.tk-b .b2'), { opacity: 0, duration: .12 }, 2.22)
    .to(q('.tk-b .b3'), { opacity: 1, duration: .12 }, 2.3)
    .to(q('.l3-act'), { opacity: 1, duration: .2 }, 2.4)
    .fromTo(qa('.l3-act .btn-a'), { scale: .8 }, { scale: 1, stagger: .08, duration: .2, ease: 'back.out(2)' }, 2.4)
    .to(q('.cv'), { opacity: 1, y: 0, duration: .25 }, 2.38)
    .to(qa('.wave i'), { scaleY: 1, stagger: { each: .008, from: 'center' }, duration: .25 }, 2.48)
    .to(qa('.tr p'), { opacity: 1, y: 0, stagger: .1, duration: .2 }, 2.6)
    .to(qa('.hist .hi'), { opacity: 1, x: 0, stagger: .08, duration: .18 }, 2.5);

  /* ===== Scene 4 — plan the next action (3 → 4) ===== */
  tl.to(S.l3, { autoAlpha: 0, y: -14, duration: 0.218 }, 3)
    .fromTo(S.l4, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.218 }, 3.062)
    .to(tok, toSlot('.slot.s-rel', { duration: 0.296 }), 3.031)
    .to(qa('.tk-s.s3'), { opacity: 0, duration: 0.078 }, 3.078)
    .to(q('.tk-b .b3'), { opacity: 0, duration: 0.078 }, 3.078)
    .to(qa('.tk-form,.mt-form'), { opacity: 1, y: 0, stagger: 0.078, duration: 0.172 }, 3.078)
    .to(qa('.cal'), { opacity: 1, y: 0, duration: 0.195 }, 3.109);
  RS.typeTo(tl, q('.tk-form .typed'), 'Send brochure and fees to Priya', 3.25, 0.203);
  tl.to(q('.seg .hi-p'), { backgroundColor: '#fee2e2', color: '#b91c1c', fontWeight: 700, duration: 0.117 }, 3.468)
    .fromTo(cTask, { opacity: 0, x: () => center(q('.tk-form')).x - center(q('.dc[data-d="22"]')).x, y: () => center(q('.tk-form')).y - center(q('.dc[data-d="22"]')).y, scale: 1.8 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.187, ease: 'power3.out' }, 3.515)
    .fromTo(cMeet, { opacity: 0, x: () => center(q('.mt-form')).x - center(q('.dc[data-d="23"]')).x, y: () => center(q('.mt-form')).y - center(q('.dc[data-d="23"]')).y, scale: 1.8 }, { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.187, ease: 'power3.out' }, 3.593)
    .fromTo(cCall, { opacity: 0, y: -8, scale: .6 }, { opacity: 1, y: 0, scale: 1, duration: 0.156, ease: 'back.out(2)' }, 3.671);

  /* ===== Scene 5 — manage the opportunity (4 → 5) ===== */
  tl.to(S.l4, { autoAlpha: 0, y: -14, duration: 0.235 }, 4)
    .fromTo(S.l56, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.235 }, 4.067)
    .to(q('.kb-top'), { opacity: 1, duration: 0.168 }, 4.101)
    .to(qa('.kc'), { opacity: 1, y: 0, stagger: 0.05, duration: 0.185 }, 4.101)
    .to(tok, toSlot('.slot.s-k0', { duration: 0.353 }), 4)
    .to(qa('.tk-s.s5'), { opacity: 1, duration: 0.101 }, 4.252)
    .to(q('.tk-h'), { opacity: 1, duration: 0.126 }, 4.353)
    .to(q('.slot.s-k0'), { height: 0, duration: 0.21 }, 4.462)
    .to(q('.slot.s-k1'), { height: 70, duration: 0.21 }, 4.462)
    .to(tok, toSlot('.slot.s-k1', { duration: 0.252 }), 4.462)
    .to(q('.pop'), { opacity: 1, y: 0, duration: 0.185 }, 4.655);

  /* ===== Scene 6 — complete the conversion and measure it (5 → 6) ===== */
  tl.to(q('.pop'), { opacity: 0, y: 8, duration: .15 }, 5.0)
    .to(q('.slot.s-k1'), { height: 0, duration: .25 }, 5.05)
    .to(q('.slot.s-k3'), { height: 70, duration: .25 }, 5.05)
    .to(tok, toSlot('.slot.s-k3', { duration: .3 }), 5.05)
    .to(q('.tk-h'), { opacity: 0, duration: .12 }, 5.18)
    .to(q('.tk-w'), { opacity: 1, duration: .12 }, 5.22)
    .to(tok, { borderColor: '#16a34a', duration: .15 }, 5.2)
    .to(S.l56, { autoAlpha: 0, y: -14, duration: .26 }, 5.42)
    .fromTo(S.l6, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .26 }, 5.5)
    .to(tok, toSlot('.slot.s-en', { duration: .3 }), 5.42)
    .to(tok.querySelectorAll('.tk-t,.tk-w,.tk-b'), { opacity: 0, duration: .1 }, 5.48)
    .to(q('.l6-top'), { opacity: 1, duration: .2 }, 5.56)
    .to(qa('.kp-i'), { opacity: 1, y: 0, stagger: .05, duration: .2 }, 5.56)
    .to(qa('.l6-b .cd'), { opacity: 1, y: 0, stagger: .08, duration: .22 }, 5.62);
  qa('.kp-i b[data-n]').forEach(b => {
    const to = +b.dataset.n, from = b.dataset.from ? +b.dataset.from : 0;
    RS.countTo(tl, b, 0, from || to, 5.56, .16);
  });
  qa('.fr').forEach((r, i) => {
    const bi = $('.fb i', r), w = +bi.dataset.w;
    tl.to(bi, { width: (i === 3 ? 14.6 : w) + '%', duration: .2 }, 5.56 + i * .04);
  });
  tl.to(tok, { opacity: 0, duration: .1 }, 5.72)
    .to(q('.kp-en'), { boxShadow: '0 0 0 3px rgba(247,153,35,.45)', borderColor: '#f79923', duration: .15 }, 5.72);
  RS.countTo(tl, q('.kp-en b'), 7, 8, 5.74, .12);
  tl.to(q('.enp'), { opacity: 1, duration: .1 }, 5.74)
    .to(q('.fr:last-child .fb i'), { width: '16.7%', duration: .15 }, 5.76);
  tl.to({}, { duration: .2 }, 5.8); // keep total length at 6

  /* ---- ui sync (step list, caption, progress, sidebar) ---- */
  let cur = -1;
  function ui(p) {
    const t = p * 6, i = Math.min(5, Math.max(0, Math.floor(t + 0.0001)));
    bar.style.transform = `scaleX(${p})`;
    if (i !== cur) {
      cur = i;
      steps.forEach((li, j) => { li.classList.toggle('on', j === i); $('button', li).setAttribute('aria-current', j === i ? 'step' : 'false'); });
      capNo.textContent = String(i + 1).padStart(2, '0'); capT.textContent = NAMES[i];
    }
    sidebarSet(navAt(t));
  }
  steps.forEach((li, i) => {
    $('button', li).addEventListener('click', () => {
      const y = st.start + ((i + .9) / 6) * (st.end - st.start);
      gsap.to(window, { scrollTo: { y, autoKill: true }, duration: .7, ease: 'power2.inOut' });
    });
  });
  ui(0);

  /* ---- automatic cycle: runs from 3 s after load, even if the section has not been scrolled to ---- */
  let autoTw = null, autoScroll = null;
  const stepNow = () => Math.min(5, Math.floor(tl.progress() * 6 + 0.0001));
  const auto = RS.autoCycle({
    root: $('#workflow'), count: 6, dwell: 3600, index: stepNow,
    takeover: () => { autoTw && autoTw.kill(); autoTw = null; autoScroll && autoScroll.kill(); autoScroll = null; },
    step: n => {
      if (st.isActive) {
        // the visitor is inside the pinned story: move the page itself so scroll position and scene stay in step
        auto.ignoreScroll(1200);
        autoScroll = gsap.to(window, { scrollTo: { y: st.start + ((n + .9) / 6) * (st.end - st.start), autoKill: false }, duration: n === 0 ? 1.1 : .9, ease: 'power2.inOut', overwrite: true });
      } else {
        autoTw && autoTw.kill();
        autoTw = gsap.to(tl, { progress: (n + .9) / 6, duration: n === 0 ? .9 : 1.6, ease: 'power2.inOut', onUpdate: () => ui(tl.progress()) });
      }
    }
  });
})();
