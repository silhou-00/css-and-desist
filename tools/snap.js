/* Stops inside a held section: one flick of the wheel, or one key, plays the whole move and rests at the next stop.
   It always goes the way the reader was going and never pulls back. A finger scrolls freely, and the page goes on to the
   next stop once it rests. Outside the stops the page scrolls as usual.
   const s = snap(section, [0, .9])   stops in screen heights from the section's top, in rising order
   The section is at least 100svh + the last stop + about .25 of a screen tall, and what it shows follows the scroll.
   Third argument: { when: media query it works in, slow: ms for a long move, quick: ms for a short one }
   s.go(1) moves to a stop, s.off() removes it. */
window.snap = (el, stops, { when = '(min-width: 1000px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)', slow = 1400, quick = 420 } = {}) => {
  const fits = matchMedia(when), end = new AbortController(), NEAR = 3, REACH = .25, last = stops[stops.length - 1];
  let aim = null, tween = 0, way = 0, used = false, finger = false, idle = 0, lastY = scrollY, doneAt = 0, dir = 0, lastAt = 0, lastD = 0, free = true;
  const top = () => el.getBoundingClientRect().top + scrollY, at = () => (scrollY - top()) / innerHeight, drop = () => { cancelAnimationFrame(tween); aim = null; };
  const on = (type, fn, passive = true) => addEventListener(type, fn, { passive, signal: end.signal });

  const go = i => {
    drop(); used = false; aim = i;
    const from = scrollY, to = Math.round(top() + stops[i] * innerHeight), far = Math.abs(to - from) / innerHeight, long = far > .3, ms = long ? slow * Math.min(1, far / .9) : quick, t0 = performance.now();
    const step = t => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = long ? k * k * (3 - 2 * k) : 1 - (1 - k) ** 3;
      scrollTo({ top: from + (to - from) * e, behavior: 'instant' });
      if (k < 1) tween = requestAnimationFrame(step); else { aim = null; lastY = scrollY; doneAt = performance.now(); }
    };
    tween = requestAnimationFrame(step);
  };
  const next = d => {
    const u = at(), e = NEAR / innerHeight; if (!fits.matches || u < -REACH || u > last + REACH) return -1;
    if (d > 0) return stops.findIndex(s => s > u + e);
    for (let i = stops.length - 1; i >= 0; i--) if (stops[i] < u - e) return i;
    return -1;
  };
  /* a list that can still scroll, or an open dialog, keeps its own wheel and keys */
  const busy = (e, d) => {
    if (e.defaultPrevented || e.target.closest?.('dialog, [aria-modal=true]')) return true;
    for (let n = e.target; n && n !== document.body && n.nodeType === 1; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY) && (d > 0 ? n.scrollTop + n.clientHeight < n.scrollHeight - 1 : n.scrollTop > 0)) return true;
    return false;
  };

  /* a flick is many small wheel events. The first one moves the page, the rest are let go, until the page has stopped and the wheel is turned again */
  on('wheel', e => {
    if (e.ctrlKey || e.shiftKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !fits.matches || busy(e, e.deltaY)) return;
    const d = Math.sign(e.deltaY), a = Math.abs(e.deltaY), t = e.timeStamp, harder = (a > 15 && a > lastD * 1.3) || (a >= 50 && a >= lastD);
    const again = d !== dir || t - lastAt > 180 || (aim === null && t - doneAt > 160 && harder); lastAt = t; lastD = a;
    if ((!again && !free) || (aim !== null && d === dir)) { e.preventDefault(); return; }
    const i = next(d); dir = d; free = i < 0;
    if (free) { if (aim !== null) drop(); return; }
    e.preventDefault(); go(i);
  }, false);
  on('keydown', e => {
    if (e.key === 'Home' || e.key === 'End') { drop(); return; }
    const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
    if (!d || e.ctrlKey || e.altKey || e.metaKey || busy(e, d) || e.target.closest?.('input, textarea, select, [contenteditable], [role=slider], [role=listbox], [role=menu], [role=tablist], [role=radiogroup]') || (e.key === ' ' && e.target.closest?.('button, a, summary, [role=button]'))) return;
    if (aim !== null && d === dir) { e.preventDefault(); return; }
    const i = next(d); if (i < 0) { drop(); return; }
    dir = d; e.preventDefault(); go(i);
  }, false);

  const rest = () => {
    if (aim !== null || !used || finger) return; used = false; const u = at();
    if (!way || stops.some(s => Math.abs(s - u) < NEAR / innerHeight)) return;
    const i = next(way); if (i >= 0) go(i);
  };
  const soon = () => { clearTimeout(idle); if (used) idle = setTimeout(rest, 140); };
  for (const k of ['touchstart', 'touchmove']) on(k, () => { drop(); used = finger = true; });
  for (const k of ['touchend', 'touchcancel']) on(k, e => { finger = e.touches.length > 0; soon(); });
  on('scroll', () => { if (aim === null && scrollY !== lastY) way = Math.sign(scrollY - lastY); lastY = scrollY; soon(); });
  return { go, off() { drop(); clearTimeout(idle); end.abort(); } };
};
