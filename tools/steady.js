/* Text that changes keeps room for its longest version, so nothing around it moves.
   steady(element, () => [every version it can show, as HTML], 'width' to hold the width instead) */
window.steady = (el, all, side) => {
  let seen = -1;
  const fit = () => {
    const c = el.cloneNode(false), w = el.getBoundingClientRect().width; let most = 0;
    c.removeAttribute('aria-live'); c.style.cssText = `position:absolute;visibility:hidden;min-width:0;min-height:0;${side ? 'width:max-content;white-space:nowrap' : `width:${w}px`}`;
    el.after(c);
    for (const v of new Set(all())) { c.innerHTML = v; most = Math.max(most, side ? c.getBoundingClientRect().width : c.offsetHeight); }
    c.remove();
    const p = getComputedStyle(el.parentElement), room = el.parentElement.clientWidth - parseFloat(p.paddingLeft) - parseFloat(p.paddingRight);
    el.style[side ? 'minWidth' : 'minHeight'] = side && most > room ? '' : Math.ceil(most) + 'px';
  };
  new ResizeObserver(() => { const w = innerWidth; if (w !== seen) { seen = w; fit(); } }).observe(el.parentElement);
  document.fonts.ready.then(fit); return fit;
};
