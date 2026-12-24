/* Features: an animated tour of the nine real modules. Each module has its own composition. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$, ic = RS.ic;
  const tabsEl = $('#trk'), box = $('#ftWin'), stage = $('#ftStage');

  const MODS = [
    { key: 'home', nav: 'home', name: 'Home', h: 'Start every day knowing where to look.', p: 'Buying signals, hottest leads, pipeline and recent activity, all on one screen.', call: ['Hottest lead', 'Priya Sharma · score 72', 'bolt'], at: '.hm-s .sn' },
    { key: 'leads', nav: 'leads', name: 'Leads', h: 'Capture it, qualify it, convert it.', p: 'Search, filter, import and prioritise every enquiry from the first hello.', call: ['Import leads', 'Bring your list in', 'upload'], at: '.ls-btn .btn-a.ghost' },
    { key: 'contacts', nav: 'contacts', name: 'Contacts & Accounts', h: 'Every customer and organisation, connected.', p: 'See the person, their organisation and the owner together.', call: ['Record owner', 'Arjun N.', 'user'], at: '.ca-c dl dd:last-of-type' },
    { key: 'deals', nav: 'deals', name: 'Deals', h: 'See which deals need you today.', p: 'Stages, health scores and risk flags show where to step in.', call: ['Health 27', '4 risks flagged', 'warn'], at: '.dl-r .hp-bad' },
    { key: 'tasks', nav: 'tasks', name: 'Tasks', h: 'Never let a follow-up slip.', p: 'Owners, due dates, priorities and overdue counts keep promises visible.', call: ['Overdue', 'Cleared one just now', 'clock'], at: '.rl.od' },
    { key: 'calendar', nav: 'calendar', name: 'Calendar & Meetings', h: 'Your whole day in one calendar.', p: 'Tasks, meetings and calls land on the day they are due.', call: ['Meeting added', 'Online · 11:00 AM', 'meetings'], at: '.di.m' },
    { key: 'calls', nav: 'calls', name: 'Calls & Recordings', h: 'Every call on the record.', p: 'Type, duration, result and status, with recordings alongside.', call: ['Outbound · 03:00', 'Result: interested', 'calls'], at: '.cl-r[data-i="0"]' },
    { key: 'live', nav: 'live', name: 'Live AI Calls', h: 'Listen in while the AI is on the line.', p: 'Watch the live transcript of any AI call across your organisation.', call: ['Listening in', 'Live transcript', 'headset'], at: '.lv-h .btn-a.li' },
    { key: 'cockpit', nav: 'cockpit', name: 'Cockpit & Reports', h: 'See what is working, as it happens.', p: 'Funnel, speed to first contact and results by source, course and rep.', call: ['First contact', 'Target 60 min', 'target'], at: '.kp-i:last-child' }
  ];

  /* ---- ONE storyline: six stages, each demonstrating one or two CRM modules (single source of truth) ----
     Priya Sharma's Data Science enquiry is followed through every stage; module indexes refer to MODS above. */
  const STAGES = [
    { name: 'Capture', t: 'Capture the opportunity', p: 'Every customer journey starts with an enquiry. Capture customer information from connected channels and bring it into one organised sales workspace.', mods: [1], ag: '' },
    { name: 'Identify', t: 'Recognise the intent', p: 'Understand who is showing genuine interest. Surface buying signals and prioritise the customers who need attention.', mods: [0, 1], ag: 'Disha scores and prioritises the lead.' },
    { name: 'Connect', t: 'Connect intelligently', p: 'Turn customer interest into meaningful conversations. Keep call outcomes, transcripts and interaction history connected to the customer.', mods: [7, 6], ag: 'Vani places AI calls · Shruti reads the conversation.' },
    { name: 'Plan', t: 'Turn conversations into action', p: 'Every conversation deserves a next step. Create follow-up tasks, schedule meetings and organise upcoming activities in one place.', mods: [4, 5], ag: '' },
    { name: 'Manage', t: 'Move the opportunity forward', p: 'Keep customer relationships and sales opportunities connected. Track deal stages, understand deal health and identify risks before they slow progress.', mods: [2, 3], ag: 'Lakshya scores deal health.' },
    { name: 'Convert', t: 'Convert and measure success', p: 'Turn opportunities into measurable outcomes. Understand conversions, team performance and the health of your sales funnel.', mods: [8], ag: '' }
  ];
  const SLOTS = [];                                   // the walkthrough as a flat list of (stage, module) steps
  STAGES.forEach((st, si) => st.mods.forEach(mi => SLOTS.push({ s: si, m: mi })));
  const slotOf = (si, mi) => SLOTS.findIndex(x => x.s === si && x.m === mi);

  // journey tracker: Capture, Identify, Connect, Plan, Manage, Convert
  tabsEl.innerHTML = '<li class="tr-line" aria-hidden="true"><i></i></li>' + STAGES.map((st, i) =>
    `<li><button type="button" class="tr-b" data-s="${i}" aria-label="Stage ${i + 1} of 6: ${st.name}"><span class="tr-d">${i + 1}</span><span class="tr-l">${st.name}</span></button></li>`).join('');
  const trBtns = $$('.tr-b', tabsEl), trFill = $('.tr-line i', tabsEl);
  const card = $('#stCard'), stMods = $('#stMods');
  const tabs = trBtns;
  trBtns.forEach((b, i) => b.addEventListener('click', () => go(slotOf(i, STAGES[i].mods[0]))));
  let curStage = -1;
  function paintStage(si, mi, animate) {
    const st = STAGES[si], newStage = si !== curStage;
    curStage = si;
    document.getElementById('tour').dataset.stage = si;
    trBtns.forEach((b, i) => { b.classList.toggle('on', i === si); b.classList.toggle('done', i < si); b.setAttribute('aria-current', i === si ? 'step' : 'false'); });
    if (newStage) {
      $('.st-n', card).textContent = `Stage ${si + 1} of 6`;
      $('.st-h', card).textContent = st.t; $('.st-p', card).textContent = st.p;
      $('.st-ag', card).textContent = st.ag; $('.st-ag', card).style.display = st.ag ? '' : 'none';
      stMods.innerHTML = st.mods.map(m => `<button type="button" role="tab" class="st-m" data-m="${m}">${MODS[m].name}</button>`).join('');
      $$('.st-m', stMods).forEach(b => b.addEventListener('click', () => go(slotOf(curStage, +b.dataset.m))));
      if (animate && !RS.reduce) {
        gsap.fromTo($('.st-h', card), { yPercent: 105 }, { yPercent: 0, duration: .55, ease: 'power3.out', overwrite: true });
        gsap.fromTo([$('.st-n', card), $('.st-p', card), $('.st-ag', card), ...$$('.st-m', stMods)], { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5, stagger: .06, ease: 'power2.out', overwrite: true });
      }
    }
    $$('.st-m', stMods).forEach(b => { const on = +b.dataset.m === mi; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  }
  function paintLine(k, frac) {                       // orange journey line: continuous through the stages
    const sl = SLOTS[k], inStage = STAGES[sl.s].mods.length, idx = STAGES[sl.s].mods.indexOf(sl.m);
    const f = (sl.s + (idx + frac) / inStage) / (STAGES.length - 1);
    gsap.to(trFill, { scaleX: RS.clamp(f, 0, 1), duration: .35, overwrite: true, ease: 'power1.out' });
  }

  // ---- window shell (shared frame, swapped content) ----
  box.innerHTML = RS.win('<div class="ft-host"></div>', { active: 'home', cls: 'win-ft', w: 860, h: 510, mw: 480, mh: 430 });
  RS.observeFit(box);
  const win = $('.win', box), host = $('.ft-host', win);
  host.style.cssText = 'position:absolute;inset:0';
  const callEl = document.createElement('div'); callEl.className = 'ft-call'; stage.appendChild(callEl);
  const callPos = [{ right: '-1.5%', top: '9%' }, { left: '-1%', bottom: '14%' }, { right: '-2%', bottom: '16%' }, { left: '-1.5%', top: '40%' }, { right: '-1.5%', top: '14%' }, { left: '-1%', bottom: '20%' }, { right: '-2%', top: '16%' }, { left: '-1.5%', bottom: '26%' }, { right: '-1.5%', bottom: '12%' }];

  let cur = -1, anim = null, timer = null, paused = false, hovering = false, inView = false, userPick = false, extra = [];

  const A = {}; // per-module animations: (el) => timeline
  const set = (tl, sel, from, to, at, root) => tl.fromTo($$(sel, root), from, to, at);

  A.home = el => {
    const tl = gsap.timeline();
    set(tl, '.hm-t', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .08, duration: .4 }, 0, el);
    $$('.hm-t b[data-n]', el).forEach(b => b.dataset.n && RS.countTo(tl, b, 0, +b.dataset.n, .1, .8));
    set(tl, '.hm-c, .hm-d', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .1, duration: .4 }, .3, el);
    tl.fromTo($$('.a-line,.a-line2', el), { strokeDasharray: 600, strokeDashoffset: 600 }, { strokeDashoffset: 0, duration: 1.3, stagger: .15, ease: 'power2.inOut' }, .5)
      .fromTo($('.a-fill', el), { opacity: 0 }, { opacity: 1, duration: .8 }, 1.1)
      .fromTo($('.d1', el), { strokeDasharray: '0 214' }, { strokeDasharray: '120 214', duration: 1, ease: 'power2.out' }, .6)
      .fromTo($('.d2', el), { strokeDasharray: '0 214', rotation: 0, svgOrigin: '50 50' }, { strokeDasharray: '60 214', duration: 1, ease: 'power2.out' }, .8);
    gsap.set($('.d2', el), { rotation: 160, svgOrigin: '50 50' });
    set(tl, '.sn', { opacity: 0, x: -24 }, { opacity: 1, x: 0, stagger: .22, duration: .45, ease: 'power3.out' }, .9, el);
    set(tl, '.ra', { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: .15, duration: .35 }, 1.4, el);
    return tl;
  };
  A.leads = el => {
    const tl = gsap.timeline();
    set(tl, '.ls-f, .ls-m', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .1, duration: .4 }, 0, el);
    set(tl, '.ls-r', { opacity: 0, x: 18 }, { opacity: 1, x: 0, stagger: .07, duration: .35 }, .2, el);
    RS.typeTo(tl, $('.typed', el), 'priya', 1.0, .6);
    // filtering: non-matching rows collapse, the match highlights
    tl.to($$('.ls-r:not(.match)', el), { height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, stagger: .06, duration: .35, ease: 'power2.inOut' }, 1.8)
      .to($('.ls-r.match', el), { backgroundColor: '#fff7e0', duration: .3 }, 2.0)
      .fromTo($('.ls-float', el), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .45, ease: 'back.out(2)' }, 2.5)
      .to($('.ls-float', el), { opacity: 0, y: -8, duration: .3 }, 4.4);
    return tl;
  };
  A.contacts = el => {
    const tl = gsap.timeline();
    set(tl, '.ca-c', { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: .55, ease: 'power3.out' }, 0, el);
    set(tl, '.ca-a', { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .55, ease: 'power3.out' }, .15, el);
    set(tl, 'dl dt, dl dd', { opacity: 0, y: 6 }, { opacity: 1, y: 0, stagger: .03, duration: .3 }, .45, el);
    set(tl, '.ca-rel .cd', { opacity: 0, y: 14, scale: .9 }, { opacity: 1, y: 0, scale: 1, stagger: .1, duration: .4, ease: 'back.out(2)' }, 1.0, el);
    set(tl, '.ca-find', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .4 }, 1.3, el);
    RS.typeTo(tl, $('.ca-find .typed', el), 'Sunrise', 1.6, .5);
    tl.to($('.ca-a', el), { boxShadow: '0 0 0 3px rgba(247,153,35,.5)', borderColor: '#f79923', duration: .3, yoyo: true, repeat: 1 }, 2.2);
    return tl;
  };
  A.deals = el => {
    const tl = gsap.timeline();
    set(tl, '.dl-top,.dl-t,.dl-b .cd', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .09, duration: .4 }, 0, el);
    set(tl, '.dl-r', { opacity: 0, x: 16 }, { opacity: 1, x: 0, stagger: .08, duration: .35 }, .3, el);
    tl.fromTo($$('.hb', el), { '--s': 0 }, { '--s': 1, stagger: .1, duration: .7, ease: 'power2.out' }, .7)
      .fromTo($$('.fc-bars i', el), { scaleY: 0 }, { scaleY: 1, stagger: .09, duration: .6, ease: 'back.out(1.4)' }, .9)
      .fromTo($$('.rk li', el), { opacity: 0, scale: .85 }, { opacity: 1, scale: 1, stagger: .12, duration: .3 }, 1.4)
      .to($('.dl-r[data-i="2"]', el), { backgroundColor: '#fef2f2', duration: .3 }, 1.5)
      .to($('.dl-r[data-i="2"] .hp', el), { scale: 1.25, yoyo: true, repeat: 3, duration: .25 }, 1.6);
    return tl;
  };
  A.tasks = el => {
    const tl = gsap.timeline();
    set(tl, '.tk-rail,.tk-l', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .1, duration: .4 }, 0, el);
    const rows = $$('.tr-r:not(.new)', el), nw = $('.tr-r.new', el);
    set(tl, '.tr-r:not(.new)', { opacity: 0, x: 14 }, { opacity: 1, x: 0, stagger: .06, duration: .3 }, .25, el);
    tl.fromTo(nw, { height: 0, opacity: 0 }, { height: 44, opacity: 1, duration: .5, ease: 'power3.out' }, 1.0)
      .fromTo($('.pl-high', nw), { scale: .4 }, { scale: 1, duration: .4, ease: 'back.out(3)' }, 1.3);
    RS.countTo(tl, $('.rl.on b', el), 37, 38, 1.1, .1);
    // complete one task
    const first = rows[0];
    tl.add(() => first.classList.add('done-t'), 2.2)
      .to($('.st', first), { backgroundColor: '#dcfce7', color: '#15803d', borderColor: '#bbf7d0', duration: .3 }, 2.2)
      .to($('b', first), { opacity: .45, textDecoration: 'line-through', duration: .3 }, 2.25);
    tl.call(() => { $('.st', first).textContent = 'Completed'; }, null, 2.3);
    RS.countTo(tl, $('.odn', el), 5, 4, 2.4, .2);
    RS.countTo(tl, $('.rl.cmp b', el), 0, 1, 2.4, .2);
    tl.fromTo($('.rl.od', el), { x: 0 }, { x: 5, yoyo: true, repeat: 3, duration: .08 }, 2.6);
    return tl;
  };
  A.calendar = el => {
    const tl = gsap.timeline();
    set(tl, '.fc-m,.fc-d', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .1, duration: .4 }, 0, el);
    const mk = (d, cls, txt) => { const c = document.createElement('span'); c.className = 'chip ' + cls; c.textContent = txt; $(`.dc[data-d="${d}"]`, el).appendChild(c); return c; };
    const cs = [mk(14, 't', 'Due Understand n…'), mk(16, 'c', '9:46 Intro call'), mk(18, 't', 'Due Provide Sales…'), mk(21, 'c', '4:00 Call Priya'), mk(22, 't', 'Due Send brochure'), mk(23, 'm', '11:00 Walkthrough'), mk(25, 't', 'Due Follow up')];
    tl.fromTo(cs, { opacity: 0, y: -30, scale: .6 }, { opacity: 1, y: 0, scale: 1, stagger: .17, duration: .45, ease: 'bounce.out' }, .6);
    set(tl, '.di', { opacity: 0, x: 18 }, { opacity: 1, x: 0, stagger: .14, duration: .4 }, 1.4, el);
    tl.to($('.dc[data-d="23"]', el), { backgroundColor: '#fff7ed', duration: .3, yoyo: true, repeat: 3 }, 2.0);
    return tl;
  };
  A.calls = el => {
    const tl = gsap.timeline();
    set(tl, '.cl-l,.cl-p', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .1, duration: .4 }, 0, el);
    set(tl, '.cl-r', { opacity: 0, x: 16 }, { opacity: 1, x: 0, stagger: .1, duration: .35 }, .3, el);
    tl.fromTo($('.ring', el), { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(3)' }, .6)
      .to($('.ring', el), { boxShadow: '0 0 0 14px rgba(79,70,229,0)', duration: .9, repeat: 2, ease: 'power1.out', startAt: { boxShadow: '0 0 0 0 rgba(79,70,229,.5)' } }, .8)
      .to($('.ring', el), { rotation: 14, duration: .06, yoyo: true, repeat: 15 }, .8)
      .to($('.ring', el), { opacity: 0, scale: .4, duration: .3 }, 2.6)
      .to($('.cl-r[data-i="0"]', el), { backgroundColor: '#f5f6ff', duration: .3 }, 2.8)
      .fromTo($$('.pw-b i', el), { scaleY: .2 }, { scaleY: 1, stagger: { each: .012, from: 'center' }, duration: .4 }, 1.0);
    const bars = $$('.pw-b i', el), h = $('.pw-h', el), t = $('.pt', el), o = { p: 0 };
    tl.to(o, { p: 1, duration: 3.2, ease: 'none', onUpdate() {
      const n = Math.round(o.p * bars.length);
      bars.forEach((b, i) => b.classList.toggle('pl-on', i < n));
      h.style.left = `calc(8px + ${o.p} * (100% - 16px))`;
      const s = Math.round(o.p * 180); t.textContent = `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} / 03:00`;
    } }, 3.0);
    return tl;
  };
  A.live = el => {
    const tl = gsap.timeline();
    set(tl, '.lv-top,.lv-l,.lv-r', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .1, duration: .4 }, 0, el);
    // pulse: waveform breathes
    const wv = $$('.lv-w i', el);
    tl.to(wv, { scaleY: () => .25 + Math.random() * .75, duration: .28, ease: 'sine.inOut', repeat: 17, yoyo: true, stagger: { each: .015, repeat: 17, yoyo: true } }, .4);
    const msgs = $$('.lv-tr p', el);
    gsap.set(msgs, { opacity: 0, y: 12 });
    msgs.forEach((m, i) => tl.to(m, { opacity: 1, y: 0, duration: .4, ease: 'power3.out' }, .9 + i * 1.0));
    const tt = $('.lv-t', el), o = { s: 0 };
    tl.to(o, { s: 74, duration: 5, ease: 'none', onUpdate() { const s = Math.round(o.s); tt.textContent = `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; } }, .3);
    const li = $('.li', el);
    tl.to(li, { scale: .92, duration: .12, yoyo: true, repeat: 1 }, 2.6)
      .call(() => { li.classList.add('on'); $('em', li).textContent = 'Listening'; }, null, 2.72);
    return tl;
  };
  A.cockpit = el => {
    const tl = gsap.timeline();
    set(tl, '.cd-top,.kp-i,.ck-b .cd', { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: .06, duration: .4 }, 0, el);
    const D = RS.cockpitData, keys = ['e', 'c', 'i', 'n', 'm'];
    const st = { cur: { e: 0, c: 0, i: 0, n: 0, m: 0, f0: 0, f1: 0, f2: 0, f3: 0, ws: 0, wsn: 0, wa: 0, wan: 0, em: 0, emn: 0 } };
    const SRC = { 7: [6, 0, 5, 0, 3, 0], 30: [20, 3, 17, 4, 11, 1], 90: [54, 9, 46, 8, 31, 4] };
    const paint = () => {
      const c = st.cur;
      keys.forEach(k => { const e = $(`[data-k="${k}"]`, el); e && (e.textContent = Math.round(c[k])); });
      for (let i = 0; i < 4; i++) { const f = $(`[data-f="${i}"]`, el); f && (f.style.width = c['f' + i] + '%'); }
      ['ws', 'wsn', 'wa', 'wan', 'em', 'emn'].forEach(k => { const e = $(`[data-s="${k}"]`, el); e && (e.textContent = Math.round(c[k])); });
    };
    const to = r => {
      const d = D[r], s = SRC[r];
      return gsap.to(st.cur, { e: d.e, c: d.c, i: d.i, n: d.n, m: d.m, f0: d.f[0], f1: d.f[1], f2: d.f[2], f3: d.f[3], ws: s[0], wsn: s[1], wa: s[2], wan: s[3], em: s[4], emn: s[5], duration: .9, ease: 'power2.out', onUpdate: paint });
    };
    const setR = r => $$('.rng span', el).forEach(s => s.classList.toggle('on', +s.dataset.r === r));
    tl.add(() => { setR(30); to(30); }, .3);
    tl.fromTo($$('.bands i', el), { scaleY: 0 }, { scaleY: 1, stagger: .1, duration: .6, ease: 'back.out(1.4)' }, .8);
    tl.add(() => { setR(90); to(90); }, 2.6).add(() => { setR(7); to(7); }, 4.4).add(() => { setR(30); to(30); }, 6.2);
    tl.to({}, { duration: 1 }, 6.4);
    $$('.rng span', el).forEach(s => s.addEventListener('click', () => { setR(+s.dataset.r); to(+s.dataset.r); }));
    return tl;
  };

  /* Floating call-out that is visibly tied to the thing it describes: the target is ringed, a line draws from it, and the card grows out of the line's end. */
  const NS = 'http://www.w3.org/2000/svg';
  const link = document.createElementNS(NS, 'svg'); link.setAttribute('class', 'ft-link'); link.setAttribute('aria-hidden', 'true');
  const lpath = document.createElementNS(NS, 'path'), ldot = document.createElementNS(NS, 'circle');
  ldot.setAttribute('r', 4.5); link.append(lpath, ldot); stage.appendChild(link);
  const ring = document.createElement('div'); ring.className = 'ft-ring'; ring.setAttribute('aria-hidden', 'true'); stage.appendChild(ring);
  let linkTl = null, linkTimer = null;
  function hideLink() {
    linkTimer && linkTimer.kill(); linkTl && linkTl.kill();
    gsap.killTweensOf([callEl, ring, lpath, ldot]);
    gsap.to([callEl, ring, lpath, ldot], { opacity: 0, duration: .2, overwrite: true });
  }
  function linkCall(m, el) {
    hideLink();
    const c = m.call;
    callEl.className = 'ft-call'; callEl.removeAttribute('style');
    callEl.innerHTML = `<span class="dot"></span><div>${c[0]}<small>${c[1]}</small></div>`;
    linkTimer = gsap.delayedCall(1.3, () => {
      const t = m.at && $(m.at, el); if (!t || !callEl.isConnected) return;
      const sr = stage.getBoundingClientRect(), tr = t.getBoundingClientRect();
      if (!tr.width || !sr.width || getComputedStyle(callEl).display === 'none') return;
      const tx = tr.left - sr.left, ty = tr.top - sr.top, tw = tr.width, th = tr.height;
      // card goes to the nearer side edge of the stage, level with the target (kept inside the stage)
      callEl.style.cssText = 'left:0;top:0;opacity:0'; callEl.style.display = 'flex';
      const cw = callEl.offsetWidth, ch = callEl.offsetHeight;
      const right = tx + tw / 2 > sr.width / 2;
      let cx = right ? sr.width - cw - 6 : 6, cy = RS.clamp(ty + th / 2 - ch / 2 + (ty + th / 2 > sr.height / 2 ? -ch * .9 : ch * .9), 6, sr.height - ch - 6);
      // never sit on top of the target itself
      if (cy < ty + th && cy + ch > ty && cx < tx + tw && cx + cw > tx) cy = ty + th / 2 > sr.height / 2 ? ty - ch - 14 : ty + th + 14;
      cy = RS.clamp(cy, 6, sr.height - ch - 6);
      callEl.style.left = cx + 'px'; callEl.style.top = cy + 'px';
      // line from the card's edge to the target's edge
      const sx = right ? cx : cx + cw, sy = cy + ch / 2;
      const ex = right ? tx + tw : tx, ey = ty + th / 2;
      const dx = (ex - sx) * .5;
      lpath.setAttribute('d', `M${sx} ${sy} C${sx + dx} ${sy} ${ex - dx} ${ey} ${ex} ${ey}`);
      ldot.setAttribute('cx', ex); ldot.setAttribute('cy', ey);
      Object.assign(ring.style, { left: tx - 4 + 'px', top: ty - 4 + 'px', width: tw + 8 + 'px', height: th + 8 + 'px' });
      const len = lpath.getTotalLength();
      lpath.style.strokeDasharray = len;
      linkTl = gsap.timeline();
      linkTl.fromTo(ring, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: .45, ease: 'back.out(2)' }, 0)
        .fromTo(ldot, { opacity: 0, scale: 0, transformOrigin: ex + 'px ' + ey + 'px' }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(3)' }, .2)
        .fromTo(lpath, { opacity: 1, strokeDashoffset: len }, { strokeDashoffset: 0, duration: .55, ease: 'power2.inOut' }, .3)
        .fromTo(callEl, { opacity: 0, scale: .6, transformOrigin: (right ? 'left' : 'right') + ' center' }, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(1.8)' }, .75)
        .to(ring, { boxShadow: '0 0 0 8px rgba(244,148,38,0)', duration: 1.1, repeat: -1, ease: 'power1.out' }, 1.1);
    });
  }

  function select(k, manual) {                          // k = step in SLOTS (stage + module)
    if (k === cur) return;
    cur = k;
    const cnt = document.getElementById('ftCnt'); if (cnt) cnt.textContent = (k + 1) + ' / ' + SLOTS.length;
    const pv = document.getElementById('ftPrev'), nx = document.getElementById('ftNext');
    if (pv) pv.disabled = k === 0; if (nx) nx.disabled = k === SLOTS.length - 1;
    const i = SLOTS[k].m, m = MODS[i];
    paintStage(SLOTS[k].s, i, true);
    paintLine(k, 0);
    $$('.sb-i', win).forEach(n => n.classList.toggle('on', n.dataset.nav === m.nav));
    anim && anim.kill();
    hideLink();
    clearTimeout(timer);
    extra.forEach(t => t.kill()); extra = [];
    // swap content
    // sweep: anything still left from a faster-than-fade switch goes now, so screens never stack
    while (host.children.length > 1) { gsap.killTweensOf(host.firstElementChild); host.firstElementChild.remove(); }
    const old = host.lastElementChild;
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;inset:0';
    el.innerHTML = RS.features[m.key]();
    host.appendChild(el);
    if (old) { old.style.pointerEvents = 'none'; gsap.killTweensOf(old); gsap.to(old, { opacity: 0, y: -10, duration: .25, onComplete: () => old.remove() }); gsap.delayedCall(.5, () => old.remove()); }
    gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: .3 });
    if (RS.reduce) { progressTab(); return; }
    anim = A[m.key](el);
    linkCall(m, el);
    progressTab();
  }

  const prog = $('.ft-prog i');
  function progressTab() { gsap.to(prog, { scaleX: (cur + 1) / SLOTS.length, duration: .5, overwrite: true }); } // the automatic cycle (RS.autoCycle, below) replaces the old per-tab timer
  const sync = () => {};

  // keyboard: arrow keys move between stages when the tracker has focus
  tabsEl.addEventListener('keydown', e => {
    const k = e.key; let n = null;
    if (k === 'ArrowRight' || k === 'ArrowDown') n = Math.min(STAGES.length - 1, curStage + 1);
    else if (k === 'ArrowLeft' || k === 'ArrowUp') n = Math.max(0, curStage - 1);
    else if (k === 'Home') n = 0; else if (k === 'End') n = STAGES.length - 1;
    if (n !== null) { e.preventDefault(); go(slotOf(n, STAGES[n].mods[0])); trBtns[n].focus(); }
  });
  /* Product tour playback.
     Desktop / laptop: the whole section is pinned in one viewport; scrolling steps through the six stages
     (nine module steps), then plays the closing transition inside the same pin and releases it.
     Phones, short screens and reduced motion: no pin. Stage buttons work, and a gentle timer advances the tour,
     pausing while the visitor interacts (resumes after RESUME ms of inactivity). */
  const STEP = 5000, RESUME = 5000;
  const PIN = !RS.reduce && innerHeight >= 520 && !RS.narrow();   // desktop: only the closing hand-over to Intelligence is scroll-driven (the modules play by themselves)     // desktop: the closing fade-out is scroll-driven inside a short pin
  const OUT = 1.25, PER = 0;                                       // closing outro length / scroll per module step, in viewports
  const STEPS_VH = SLOTS.length * PER, UNIT = STEPS_VH + OUT, SPLIT = STEPS_VH / UNIT;   // pin = module steps, then the outro
  RS.tourSplit = SPLIT;
  let ftST = null, scrollSlot = -1;
  const tourEl = document.getElementById('tour');
  const outEl = $('#tourBridge'), grid = $('.ft-grid'), chips = $$('.fo-c', outEl);
  chips.forEach(c => c.addEventListener('click', () => { const on = c.classList.contains('on'); chips.forEach(x => x.classList.remove('on')); c.classList.toggle('on', !on); }));   // touch: tap holds a pill still and fills it
  const seg = (t, a, b) => RS.clamp((t - a) / (b - a), 0, 1);
  function applyOut(t) {                                  // t: 0..1 through the pin. The tour fades out, then the closing line appears.
    const g = seg(t, 0, .35);
    gsap.set(grid, { opacity: 1 - g, pointerEvents: g > .6 ? 'none' : 'auto' });
    gsap.set(win, { scale: 1 - .04 * g });
    const l = seg(t, .35, .55), b = seg(t, .45, .65), m = seg(t, .6, .78), p = seg(t, .7, .88);
    gsap.set('.fo-l', { opacity: l, y: (1 - l) * 18 });
    gsap.set('.fo-b', { opacity: b, y: (1 - b) * 18 });
    $('.fo-b .mk').style.setProperty('--mk', m);
    gsap.set('.fo-p', { opacity: p, y: (1 - p) * 14 });
    gsap.set('.fo-bg', { opacity: seg(t, .15, .4) }); gsap.set('.fo-dd', { opacity: seg(t, .35, .6) });         // the hero's grey waves come up behind the closing line
    chips.forEach((c, i) => {                             // the ten AI agents pop in one after another around it
      const k = seg(t, .42 + i * .03, .56 + i * .03);
      gsap.set(c, { opacity: k, scale: .6 + k * .4 });
    });
    outEl.style.visibility = t > 0 ? 'visible' : 'hidden';
  }
  function go(k) { select(k, true); touch(); }       // stage clicks never move the page
  if (PIN) {
    tourEl.classList.add('ft-pinned');
    applyOut(0);
    ftST = ScrollTrigger.create({
      id: 'tour', trigger: '.ft-pin', start: 'top top', end: () => '+=' + Math.round(innerHeight * UNIT),
      pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: self => {
        const p = self.progress;
        if (p < SPLIT) {                                  // scrolling steps through the nine modules (the timer still runs when idle)
          applyOut(0);
          const k = Math.min(SLOTS.length - 1, Math.floor(p / SPLIT * SLOTS.length));
          if (k !== scrollSlot && !(p === 0 && scrollSlot === -1)) { select(k, true); touch(); }
          scrollSlot = k;
        } else { scrollSlot = SLOTS.length - 1; applyOut((p - SPLIT) / (1 - SPLIT)); }
      }
    });
    RS.pins.tour = RS.pins.workflow = RS.pins.features = ftST;
  }

  /* timer-based tour for the unpinned layouts */
  let tick = null, resumeT = null, hidden = false;
  const scrollTour = false;     // phones: the page scroll steps through the modules (no timer)
  const auto = !RS.reduce && !scrollTour;
  const dwell = k => STEP / STAGES[SLOTS[k].s].mods.length;     // a stage gets STEP in total: two modules share it, so 5 s becomes 2.5 s + 2.5 s
  function advance() {
    tick = null;
    if (hidden) return;
    const k = (cur + 1) % SLOTS.length;
    select(k); syncScroll(k);
    schedule(dwell(k));
  }
  function schedule(ms) { clearTimeout(tick); tick = auto ? setTimeout(advance, ms) : null; }
  function touch() {
    if (!auto) return;
    clearTimeout(tick); tick = null; clearTimeout(resumeT);
    resumeT = setTimeout(() => { resumeT = null; advance(); }, RESUME);   // idle for RESUME ms: the tour moves on, then every STEP ms
  }
  ['pointerdown', 'keydown', 'focusin', 'touchstart'].forEach(ev => tourEl.addEventListener(ev, touch, { passive: true }));
  win.addEventListener('click', e => {                   // CRM sidebar tabs open the matching module
    const n = e.target.closest('.sb-i'); if (!n) return;
    const mi = MODS.findIndex(m => m.nav === n.dataset.nav); if (mi < 0) return;
    const si = STAGES.findIndex(st => st.mods.includes(mi));
    go(slotOf(si, mi));
  });
  win.classList.add('ft-interactive');
  document.addEventListener('visibilitychange', () => { hidden = document.hidden; if (!hidden && auto && !resumeT) schedule(STEP); });

  select(0);
  schedule(dwell(0));
  // previous / next buttons: the same walkthrough without scrolling (pinned layouts scroll to the step so the page and the buttons stay in step)
  // while the tour is pinned the scroll position is invisible (the content stays put), so it can be moved straight to a step without any flicker
  function syncScroll(k, select_) {
    if (select_) go(k);
    return;                                   // the tour never moves the page: it plays by itself
    if (!ftST || !ftST.isActive) return;
    const y = ftST.start + (k + .5) / SLOTS.length * SPLIT * (ftST.end - ftST.start);
    scrollSlot = k; if (select_) go(k);
    window.scrollTo(0, y);
  }
  function stepTo(k) {
    if (k < 0 || k >= SLOTS.length) return;
    if (ftST && ftST.isActive) syncScroll(k, true); else go(k);
  }
  document.getElementById('ftPrev').addEventListener('click', () => stepTo(cur - 1));
  document.getElementById('ftNext').addEventListener('click', () => stepTo(cur + 1));
  if (scrollTour) {
    ScrollTrigger.create({
      id: 'tourScroll', trigger: '#tour', start: 'top 45%', end: 'bottom 70%',
      onUpdate: self => {
        const k = Math.min(SLOTS.length - 1, Math.floor(self.progress * SLOTS.length));
        if (k !== scrollSlot) { scrollSlot = k; select(k, true); }
      }
    });
  }
  // content animations only start while the section is on screen
  ScrollTrigger.create({
    trigger: '#tour', start: 'top 85%', end: 'bottom 20%',
    onToggle: s => { inView = s.isActive; if (s.isActive && auto && !resumeT) schedule(dwell(cur)); else if (!s.isActive) { clearTimeout(tick); tick = null; } sync(); anim && (inView ? anim.play() : anim.pause()); }
  });
  if (!inView) anim && anim.pause(0);   // only hold the first module back if the section is not already on screen
  // jumping here from a link (Explore CRM, nav): start the screen now and skip its empty first frames, so it is already filled in when the glide lands
  RS.tourLanded = () => { if (auto && inView && !resumeT) schedule(dwell(cur)); };   // the glide has finished: give the first screen its full time
  RS.tourPrime = () => { if (!anim || RS.reduce) return; if (anim.time() < .9) anim.time(.9); anim.play(); };

  // module links elsewhere on the page (footer) open the matching stage and module
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-mod]'); if (!a) return;
    const mi = MODS.findIndex(m => m.key === a.dataset.mod); if (mi < 0) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const k = SLOTS.findIndex(x => x.m === mi);
    select(k, true); touch(); tourEl.scrollIntoView({ behavior: RS.reduce ? 'auto' : 'smooth' });
  }, true);
  // exit line: the walkthrough hands over to the Intelligence section

  // closing line after the tour: reveals once when it scrolls into view, then the Intelligence section follows
  if (!PIN) {
    const mkEl = $('.fo-b .mk');
    if (RS.reduce) mkEl.style.setProperty('--mk', 1);
    else {
      gsap.set(['.fo-l', '.fo-b', '.fo-p'], { opacity: 0, y: 18 });
      gsap.set('.fo-dd', { opacity: 0 });
      const o = { m: 0 };
      gsap.timeline({ scrollTrigger: { trigger: outEl, start: 'top 80%', once: true } })
        .to('.fo-l', { opacity: 1, y: 0, duration: .7, ease: 'power3.out' })
        .to('.fo-b', { opacity: 1, y: 0, duration: .7, ease: 'power3.out' }, .2)
        .to(o, { m: 1, duration: .8, ease: 'power3.inOut', onUpdate: () => mkEl.style.setProperty('--mk', o.m) }, .6)
        .to('.fo-p', { opacity: 1, y: 0, duration: .7, ease: 'power3.out' }, .8)
        .to('.fo-dd', { opacity: 1, duration: .8 }, .5)
        .fromTo(chips, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .5, stagger: .06, ease: 'back.out(1.8)' }, .9);
    }
  }
  // reveal (unpinned layouts only: when pinned, the section is already in place and nothing should move)
  if (!RS.reduce && !PIN) {
    gsap.from(win, { y: 40, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: stage, start: 'top 90%', once: true } });
  }
})();
