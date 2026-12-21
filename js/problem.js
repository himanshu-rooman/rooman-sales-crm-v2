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

  /* Autonomous showcase: a timed, looping "video" built from live elements. It never touches the scroll position:
     the page scrolls freely, and the loop simply plays while the section is on screen. */
  const rows = $$('.pc-r, .pc-t .cd', crmMount);
  const enq = A.find(a => a.k === 'enq').el;
  const arts = A.map(a => a.el), others = A.filter(a => a.k !== 'enq');
  const flags = A.map(a => $('.flag', a.el));
  const dots = items.map(li => $('i', li));

  const dTo = (el, target) => {
    const a = el.getBoundingClientRect(), b = target.getBoundingClientRect();
    return { x: b.left + b.width / 2 - (a.left + a.width / 2), y: b.top + b.height / 2 - (a.top + a.height / 2) };
  };
  // initial frame: the CRM dashboard alone, the problem list neutral, only the new-enquiry card hidden too
  function reset() {
    gsap.set(arts, { opacity: 0, scale: .85, x: 0, y: 0 });
    A.forEach(a => gsap.set(a.el, { rotation: a.r }));
    gsap.set(flags, { opacity: 0, scale: .6 });
    gsap.set(crmMount, { opacity: 1, y: 0 });
    gsap.set(rows, { opacity: 1, y: 0 });
    gsap.set(items, { clearProps: 'opacity,backgroundColor,borderColor' });
    gsap.set(dots, { clearProps: 'backgroundColor,boxShadow' });
    gsap.set('.p-h1', { autoAlpha: 1, y: 0 });
    gsap.set('.p-h2', { autoAlpha: 0, y: 0 });
    gsap.set('.p-h2 .mk', { '--mk': 0 });
  }
  reset();

  const tl = gsap.timeline({ paused: true, repeat: -1, repeatRefresh: true, defaults: { ease: 'power2.out' } });
  // STAGE 1 (0 – 1.8s): the CRM dashboard with its leads and activity
  tl.fromTo(crmMount, { opacity: 0, y: 28, scale: .97 }, { opacity: 1, y: 0, scale: 1, duration: .8 }, 0)
    .fromTo(rows, { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: .1, duration: .45 }, .25);
  // STAGE 2 (1.8 – 3.8s): customer activity from everywhere appears around it
  tl.to(arts, { opacity: 1, scale: 1, duration: .6, stagger: { each: .14, from: 'random' }, ease: 'back.out(1.5)' }, 1.8);
  // STAGE 3 (3.8 – 6.2s): the problems are named, one by one, in red
  const bad = { opacity: 1, backgroundColor: '#fff5f5', borderColor: '#fecaca', duration: .3 };
  const dotBad = { backgroundColor: '#dc2626', boxShadow: '0 0 0 4px rgba(220,38,38,.15)', duration: .3 };
  items.forEach((li, k) => {
    const t = 3.8 + k * .3;
    tl.to(li, bad, t).to(dots[k], dotBad, t);
    A.filter(a => a.p === k).forEach(a => tl.to($('.flag', a.el), { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2)' }, t));
  });
  tl.to($('.flag', enq), { opacity: 1, scale: 1, duration: .35, ease: 'back.out(2)' }, 3.9);
  // STAGE 4 (6.6 – 9s): everything gathers into one organised CRM, every problem turns into a solved one
  const T4 = 6.6;
  tl.to(flags, { opacity: 0, scale: .6, duration: .3 }, T4 - .1)
    .to('.p-h1', { autoAlpha: 0, y: -22, duration: .5 }, T4)
    .to('.p-h2', { autoAlpha: 1, duration: .1 }, T4 + .3)
    .fromTo('.p-h2', { y: 22 }, { y: 0, duration: .6 }, T4 + .3)
    .to('.p-h2 .mk', { '--mk': 1, duration: .7, ease: 'power3.inOut' }, T4 + .9);
  others.forEach((a, i) => {
    tl.to(a.el, {
      x: () => gsap.getProperty(a.el, 'x') + dTo(a.el, win).x,
      y: () => gsap.getProperty(a.el, 'y') + dTo(a.el, win).y,
      scale: .25, rotation: 0, opacity: 0, duration: 1.1, ease: 'power3.in'
    }, T4 + .1 + i * .08);
  });
  tl.to(enq, { opacity: 0, duration: .6 }, T4 + .2)
    .fromTo(rows, { opacity: .55, y: 8 }, { opacity: 1, y: 0, stagger: .08, duration: .4 }, T4 + 1.1);
  items.forEach((li, k) => {
    const t = T4 + .9 + k * .16;
    tl.to(li, { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', duration: .3 }, t)
      .to(dots[k], { backgroundColor: '#16a34a', boxShadow: '0 0 0 4px rgba(22,163,74,.15)', duration: .3 }, t);
  });
  // hold the finished state, then fade out and loop
  tl.to([crmMount, '.p-h2', items], { opacity: 0, duration: .5, ease: 'power1.inOut' }, T4 + 3.3)
    .add(reset, T4 + 3.85)
    .to({}, { duration: .15 }, T4 + 3.85);

  // plays only while the section is on screen; leaving it pauses the loop (nothing here moves or pins the page)
  let started = false;
  ScrollTrigger.create({
    trigger: stage, start: 'top 85%', end: 'bottom 10%',
    onToggle: s => {
      if (s.isActive) { if (!started) { started = true; tl.restart(); } else tl.play(); }
      else tl.pause();
    }
  });
  // the page was loaded already scrolled to / past this section: pause until it is visible
  RS.problemEnq = enq;
})();
