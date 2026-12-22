/* Core helpers shared by every section. */
(function () {
  const RS = (window.RS = window.RS || {});
  RS.pins = RS.pins || {};
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
  gsap.ticker.lagSmoothing(0); // wall-clock time: the 3-second Teams transitions must last 3 seconds even on a busy frame
  // we refresh ScrollTrigger ourselves after our own layout work (see RS.refresh)
  ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load', ignoreMobileResize: true });

  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const mqMobile = matchMedia('(max-width:760px)');
  const mqNarrow = matchMedia('(max-width:900px)');
  RS.reduce = mqReduce.matches;
  RS.mobile = () => mqMobile.matches;
  RS.narrow = () => mqNarrow.matches;
  document.documentElement.classList.toggle('reduce', RS.reduce);
  mqReduce.addEventListener && mqReduce.addEventListener('change', () => location.reload());

  RS.$ = (s, r = document) => r.querySelector(s);
  RS.$$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  RS.vh = () => window.innerHeight;
  RS.lerp = (a, b, t) => a + (b - a) * t;
  RS.clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /** layout position of el relative to root (ignores transforms) */
  RS.layoutPos = (el, root) => {
    let x = 0, y = 0, e = el;
    while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight };
  };

  /** scale fixed-size design surfaces (.win windows and .fit boxes) to their container */
  function fitOne(el) {
    if (el.classList.contains('win')) {
      const m = RS.mobile();
      const W = +(m ? el.dataset.mw : el.dataset.w), H = +(m ? el.dataset.mh : el.dataset.h);
      const inn = el.firstElementChild, w = el.clientWidth;
      if (!w) return;
      const s = w / W;
      inn.style.width = W + 'px'; inn.style.height = H + 'px';
      inn.style.transform = `scale(${s})`;
      el.style.height = H * s + 'px';
      el._s = s;
    } else {
      const inn = el.firstElementChild, W = +el.dataset.w, H = +el.dataset.h, w = el.clientWidth;
      if (!w) return;
      inn.style.transform = `scale(${w / W})`;
      el._s = w / W;
    }
  }
  RS.fit = (root = document) => root.querySelectorAll('.win,.fit').forEach(fitOne);
  const ro = new ResizeObserver(es => es.forEach(e => fitOne(e.target)));
  RS.observeFit = (root = document) => root.querySelectorAll('.win,.fit').forEach(el => { fitOne(el); ro.observe(el); });

  let rt;
  RS.refresh = () => { clearTimeout(rt); rt = setTimeout(() => { RS.fit(); ScrollTrigger.refresh(); }, 120); };
  addEventListener('resize', RS.refresh);
  addEventListener('orientationchange', RS.refresh);

  /** split an element's text into masked words (keeps <mark> wrappers) */
  RS.splitWords = el => {
    const out = [];
    const walk = node => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.className = 'wi'; i.textContent = p;
            w.appendChild(i); frag.appendChild(w); out.push(i);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return out;
  };

  /** typing effect driven by a tween (scrub-safe) */
  RS.typeTo = (tl, el, text, at, dur) => {
    const o = { n: 0 };
    el.textContent = '';
    tl.to(o, { n: text.length, duration: dur, ease: 'none', onUpdate() { el.textContent = text.slice(0, Math.round(o.n)); } }, at);
  };
  /** number counter driven by a tween (scrub-safe) */
  // Counters are written from a ticker, not from tween callbacks: scrubbed timelines that jump (page reload mid-scroll,
  // scrollbar drag) render without firing callbacks, which used to leave the numbers at 0.
  const counters = [];
  gsap.ticker.add(() => {
    for (let i = counters.length - 1; i >= 0; i--) if (!counters[i].el.isConnected) counters.splice(i, 1);
    for (const c of counters) {
      const v = Math.round(c.o.n);
      if (v !== c.last) { c.last = v; c.el.textContent = c.fmt ? c.fmt(v) : v; }
    }
  });
  RS.countTo = (tl, el, from, to, at, dur, fmt) => {
    const o = { n: from };
    el.textContent = fmt ? fmt(from) : Math.round(from);
    counters.push({ o, el, fmt, last: Math.round(from) });
    tl.to(o, { n: to, duration: dur, ease: 'power1.out' }, at);
  };

  /** Shared-element bridge: a clone of `from` glides to `to` while the page scrolls. */
  RS.bridge = o => {
    let clone = null, last = -1;
    const ease = o.ease || (p => p * p * (3 - 2 * p));
    const mk = () => {
      clone = o.from.cloneNode(true);
      clone.removeAttribute('id');
      const r = o.from.getBoundingClientRect();
      clone.style.cssText += `;position:fixed;left:0;top:0;margin:0;width:${r.width}px;height:${r.height}px;z-index:70;pointer-events:none;transform-origin:0 0;will-change:transform,opacity;visibility:hidden`;
      clone.setAttribute('aria-hidden', 'true');
      document.body.appendChild(clone);
    };
    const apply = raw => {
      const p = ease(RS.clamp(raw, 0, 1));
      if (!clone) mk();
      if (p <= 0.002) { o.from.style.visibility = ''; o.to.style.visibility = 'hidden'; clone.style.visibility = 'hidden'; o.onP && o.onP(0); return; }
      if (p >= 0.998) { o.from.style.visibility = 'hidden'; o.to.style.visibility = ''; clone.style.visibility = 'hidden'; o.onP && o.onP(1); return; }
      const a = o.from.getBoundingClientRect(), b = o.to.getBoundingClientRect();
      const cw = parseFloat(clone.style.width) || a.width;
      const w = RS.lerp(a.width, b.width, p), s = w / cw;
      const cx = RS.lerp(a.left + a.width / 2, b.left + b.width / 2, p), cy = RS.lerp(a.top + a.height / 2, b.top + b.height / 2, p);
      const ch = parseFloat(clone.style.height) || a.height;
      clone.style.visibility = 'visible';
      clone.style.opacity = '1';
      clone.style.transform = `translate(${cx - (cw * s) / 2}px,${cy - (ch * s) / 2}px) scale(${s}) rotate(${RS.lerp(o.rot0 || 0, 0, p)}deg)`;
      o.from.style.visibility = 'hidden'; o.to.style.visibility = 'hidden';
      o.onP && o.onP(p);
    };
    const st = ScrollTrigger.create({
      trigger: o.trigger, start: o.start, end: o.end,
      onUpdate: s => apply(s.progress),
      onRefresh: s => apply(s.progress)
    });
    return st;
  };

  /** Wire a hover-parallax tilt (pointer fine devices only) */
  RS.canHover = matchMedia('(hover:hover) and (pointer:fine)').matches;

  /** simple scroll-in helper: add data-rv attr items, reveal with stagger on enter */
  RS.reveal = (targets, vars = {}, trig) => {
    const els = typeof targets === 'string' ? RS.$$(targets) : targets;
    if (!els.length) return;
    if (RS.reduce) { gsap.set(els, { opacity: 1 }); return; }
    gsap.set(els, { opacity: 0, y: vars.y ?? 36 });
    ScrollTrigger.batch(els, {
      start: vars.start || 'top 88%', once: true,
      onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: vars.duration || .9, ease: 'power3.out', stagger: vars.stagger || .1, overwrite: true })
    });
  };
  /** animate the orange marker highlights inside a heading when scrolled into view */
  RS.marks = (scope, start = 'top 82%') => {
    const mk = typeof scope === 'string' ? RS.$$(scope) : scope;
    mk.forEach(m => {
      if (RS.reduce) { m.style.setProperty('--mk', 1); return; }
      gsap.set(m, { '--mk': 0 });
      ScrollTrigger.create({ trigger: m, start, once: true, onEnter: () => gsap.to(m, { '--mk': 1, duration: .9, ease: 'power3.inOut', delay: .25 }) });
    });
  };
})();
