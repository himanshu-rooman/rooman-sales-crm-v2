/* Problem: scattered leads, messages, calls, tasks and spreadsheets gather into Rooman Sales CRM. */
(function () {
  const RS = window.RS, $ = RS.$, $$ = RS.$$, ic = RS.ic;
  RS.pins = RS.pins || {};
  const field = $('#pField'), crmMount = $('#pCrm');
  crmMount.innerHTML = RS.problemCrm();

  const A = [
    { k: 'wa', cls: 'wa', x: 14, y: 24, r: -5, mx: 26, my: 22, p: 0, flag: 'Missed enquiry', html: `<i>${ic('chat')}</i><div><b>WhatsApp · unread</b><small>“Hi, can someone call me back?”</small></div>` },
    { k: 'mc', cls: 'mc', x: 85, y: 18, r: 4, mx: 74, my: 40, p: 0, flag: 'No callback', html: `<i>${ic('calls')}</i><div><b>Missed call</b><small>+91 98••• ••210 · 2 days ago</small></div>` },
    { k: 'sheet', cls: 'sheet m-hide', x: 12, y: 68, r: -3, mx: 20, my: 70, p: 1, flag: 'Scattered info', html: `<div class="sh-h">leads_final_v7.xlsx</div><table><tr><td>Name</td><td>Phone</td><td>Status</td></tr><tr><td>Priya S.</td><td class="x">???</td><td>—</td></tr><tr><td>Rohan V.</td><td>9771…</td><td class="x">dup?</td></tr></table>` },
    { k: 'mail', cls: 'mail', x: 86, y: 58, r: 3, mx: 70, my: 62, p: 2, flag: 'Delayed', html: `<i>${ic('mail')}</i><div><b>Re: Data Science brochure?</b><small>Unanswered · 3 days</small></div>` },
    { k: 'sticky', cls: 'sticky', x: 37, y: 80, r: 7, mx: 22, my: 84, p: 3, flag: 'Forgotten', html: `Call Priya back?? (Tue?)` },
    { k: 'chats', cls: 'chats', x: 67, y: 84, r: -4, mx: 74, my: 84, p: 4, flag: 'Unorganised', html: `<i>${ic('chat')}</i><div><b>14 chats · 6 voice notes</b><small>Who said what?</small></div>` },
    { k: 'deal', cls: 'deal', x: 30, y: 46, r: 2, mx: 28, my: 62, p: 5, flag: 'Stalled', html: `<i>${ic('deals')}</i><div><b>Cloud batch · Rohan</b><small>No activity for 21 days</small></div>` },
    { k: 'chart', cls: 'chart m-hide', x: 73, y: 38, r: -2, mx: 50, my: 50, p: 6, flag: 'No visibility', html: `<i>${ic('reports')}</i><div><b>Which source works?</b><small>Nobody can tell</small></div>` },
    { k: 'enq', cls: 'enq', x: 50, y: 12, r: 0, mx: 50, my: 8, p: -1, flag: 'Unassigned', html: `<i>${ic('globe')}</i><div><b>New enquiry</b><small>Priya Sharma · Website form</small></div>` }
  ];
  A.forEach(a => {
    const d = document.createElement('div');
    d.className = 'art ' + a.cls;
    d.dataset.k = a.k;
    d.style.cssText = `left:${a.x}%;top:${a.y}%`;
    d.style.setProperty('--mx', a.mx + '%'); d.style.setProperty('--my', a.my + '%');
    d.innerHTML = a.html + `<span class="flag">${a.flag}</span>`;
    d.setAttribute('aria-hidden', 'true');
    field.insertBefore(d, crmMount);
    a.el = d;
  });
  const mobCss = document.createElement('style');
  mobCss.textContent = '@media(max-width:760px){.p-field .art{left:var(--mx)!important;top:var(--my)!important}}';
  document.head.appendChild(mobCss);

  const stage = $('.p-stage'), win = $('.win', crmMount), items = $$('#pList li');
  RS.observeFit(crmMount);

  gsap.set(A.map(a => a.el), { xPercent: -50, yPercent: -50, rotation: i => 0 });
  A.forEach(a => gsap.set(a.el, { rotation: a.r }));
  gsap.set(crmMount, { xPercent: -50, yPercent: -50, y: 50, opacity: 0 });

  if (RS.reduce) {
    // static composition: show the resolved state
    gsap.set(A.map(a => a.el), { opacity: 0 }); gsap.set(crmMount, { opacity: 1, y: 0 });
    $('.p-h1').style.display = 'none'; gsap.set('.p-h2', { autoAlpha: 1 }); $('.p-h2 .mk').style.setProperty('--mk', 1);
    items.forEach(li => li.classList.add('fixed'));
    $('.problem').style.height = 'auto';
    return;
  }

  const rows = $$('.pc-r:not([data-pr="1"]), .pc-t .cd', crmMount);
  gsap.set(rows, { opacity: 0, y: 16 });
  const row1 = $('.pc-r[data-pr="1"]', crmMount), slot = $('.slot', row1);
  const enq = A.find(a => a.k === 'enq').el;

  const dTo = (el, target) => {
    const a = el.getBoundingClientRect(), b = target.getBoundingClientRect();
    return { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2) };
  };

  const tl = gsap.timeline({
    scrollTrigger: {
      id: 'problem', trigger: stage, start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.6),
      pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true
    }
  });
  RS.pins.problem = tl.scrollTrigger;

  // Phase 1: name the problems, one by one
  const bad = { opacity: 1, backgroundColor: '#fff5f5', borderColor: '#fecaca', duration: .3 };
  const dotBad = { backgroundColor: '#dc2626', boxShadow: '0 0 0 4px rgba(220,38,38,.15)', duration: .3 };
  items.forEach((li, k) => {
    const t = .15 + k * .55;
    tl.to(li, bad, t).to($('i', li), dotBad, t);
    A.filter(a => a.p === k).forEach(a => {
      tl.to($('.flag', a.el), { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2.4)' }, t)
        .to(a.el, { rotation: a.r + 4, duration: .1, yoyo: true, repeat: 3, ease: 'sine.inOut' }, t);
    });
  });
  tl.to($('.flag', enq), { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2.4)' }, 1.0);

  // Phase 2: heading changes and everything gathers into the CRM
  const T2 = 4.6;
  tl.to($('.p-h1'), { autoAlpha: 0, y: -26, duration: .6 }, T2)
    .to(A.map(a => $('.flag', a.el)), { opacity: 0, scale: .6, duration: .3 }, T2 - .1)
    .to(crmMount, { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out' }, T2 + .3)
    .to('.p-h2', { autoAlpha: 1, duration: .1 }, T2 + .6)
    .fromTo('.p-h2', { y: 26 }, { y: 0, duration: .7 }, T2 + .6)
    .to('.p-h2 .mk', { '--mk': 1, duration: .8, ease: 'power3.inOut' }, T2 + 1.3);
  const others = A.filter(a => a.k !== 'enq');
  others.forEach((a, i) => {
    tl.to(a.el, {
      x: () => gsap.getProperty(a.el, 'x') + dTo(a.el, win).x,
      y: () => gsap.getProperty(a.el, 'y') + dTo(a.el, win).y,
      scale: .25, rotation: 0, opacity: 0, duration: 1.5, ease: 'power3.in'
    }, T2 + .5 + i * .12);
  });
  tl.to(enq, {
    x: () => gsap.getProperty(enq, 'x') + dTo(enq, slot).x,
    y: () => gsap.getProperty(enq, 'y') + dTo(enq, slot).y,
    scale: .82, rotation: 0, duration: 1.6, ease: 'power2.inOut'
  }, T2 + .8);
  tl.to(row1, { borderColor: '#f79923', boxShadow: '0 0 0 3px rgba(247,153,35,.35)', duration: .4 }, T2 + 2.2);

  // Phase 3: the CRM fills in and each problem turns into a solved one
  const T3 = T2 + 2.1;
  tl.to(rows, { opacity: 1, y: 0, stagger: .14, duration: .5 }, T3);
  items.forEach((li, k) => {
    const t = T3 + .15 + k * .22;
    tl.to(li, { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', duration: .3 }, t)
      .to($('i', li), { backgroundColor: '#16a34a', boxShadow: '0 0 0 4px rgba(22,163,74,.15)', duration: .3 }, t);
  });
  tl.to({}, { duration: .9 }, T3 + 1.7);

  // shared element: the hero's "New enquiry" card travels into the scattered field
  RS.bridge({
    from: $('.fnode[data-n="0"]'), to: enq, trigger: '#home', start: 'top top', end: () => RS.pins.problem.start,
    ease: p => { const q = RS.clamp((p - .3) / .7, 0, 1); return q * q * (3 - 2 * q); }
  });
  // bridge #2 (problem → workflow) is created in workflow.js once the token exists
  RS.problemEnq = enq;
})();
