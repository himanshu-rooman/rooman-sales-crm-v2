/* Autonomous cycling for a section ("How it works", "Inside the CRM").
   - starts 3 s after the page loads, whether or not the section has been scrolled to
   - any interaction inside the section (pointer, touch, wheel, keys, focus, scrolling while it is on screen) takes priority:
     the cycle pauses, and resumes 1 s after the last interaction, from whichever step the visitor left it on
   - pauses while the browser tab is hidden; does nothing under prefers-reduced-motion
   One timer per section, so there are never two cycles fighting each other. */
(function () {
  const RS = (window.RS = window.RS || {});

  /**
   * opts: root (element), count, dwell (ms per step), index() → current step, step(n) → move to step n,
   *       takeover() (optional) → stop any in-flight automatic tween when the visitor takes over, delay (ms, default 3000)
   */
  RS.autoCycle = function (opts) {
    const { root, count, dwell, index, step, takeover = () => {}, delay = 3000 } = opts;
    let started = false, timer = null, idleTimer = null, locked = false, ignoreUntil = 0;
    const api = { ignoreScroll(ms) { ignoreUntil = performance.now() + ms; } };
    if (RS.reduce) return api;

    const hidden = () => document.hidden;
    const clear = () => { clearTimeout(timer); timer = null; };
    const schedule = ms => { clear(); if (started && !locked && !hidden()) timer = setTimeout(tick, ms); };
    function tick() {
      timer = null;
      if (!started || locked || hidden()) return;
      step((index() + 1) % count);
      schedule(dwell);
    }
    // an interaction: pause now, resume one second after the last one (the next step comes a normal dwell later)
    function poke(strong) {
      if (strong) takeover();
      locked = true; clear();
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { locked = false; schedule(dwell); }, 1000);
    }
    const onScreen = () => { const r = root.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

    // pointer movement only counts when the pointer really travels: hand jitter, and the synthetic mouse-move browsers send
    // after every scroll (same coordinates), must not keep resetting the idle timer
    let px = null, py = null;
    root.addEventListener('pointermove', e => {
      if (px !== null && Math.hypot(e.clientX - px, e.clientY - py) < 12) return;
      px = e.clientX; py = e.clientY; poke(false);
    }, { passive: true });
    root.addEventListener('focusin', () => poke(false), { passive: true });
    ['pointerdown', 'touchstart', 'touchmove', 'wheel', 'keydown', 'click'].forEach(e => root.addEventListener(e, () => poke(true), { passive: true }));
    addEventListener('scroll', () => { if (performance.now() > ignoreUntil && onScreen()) poke(true); }, { passive: true });
    document.addEventListener('visibilitychange', () => { if (hidden()) clear(); else poke(false); });

    const begin = () => setTimeout(() => { started = true; schedule(0); }, delay);
    document.readyState === 'complete' ? begin() : addEventListener('load', begin, { once: true });
    return api;
  };
})();
