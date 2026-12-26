/*
 * moves.js — section changes that work, written for this studio. Plain JavaScript, no dependencies.
 * Copy what the storyboard names into the product repo; do not link to this file.
 * README.md says when to use each one and how it goes wrong. tools/fixtures/landing-good.html runs them.
 *
 * Every move is `make(element, options)` and returns a function that takes progress 0 → 1.
 * Moves.stage() holds a section still and feeds it that progress from the scroll position.
 *
 *   <section class="mv"><div class="mv-stage"> … </div></section>
 *   .mv{position:relative} .mv-stage{position:sticky;top:0;height:100vh;overflow:hidden}
 */
const Moves = (() => {
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const inOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const list = [];

  /* Hold a section. `hold` = screens it stays, `enter` = how it arrives over the one before,
     `over` = screens that arrival takes, `during` = what the scroll does while it is held. */
  function stage(section, { hold = 1, enter = null, over = .8, during = null } = {}) {
    list.push({ section, box: section.firstElementChild, hold, enter, over: enter ? over : 0, during });
    return section;
  }
  let H = 1, last = -1;
  function layout() {
    if (still) return;
    H = list[0]?.box.offsetHeight || innerHeight;
    list.forEach((s, i) => {
      const next = list[i + 1]?.over ?? 0;                   // stay held while the next one arrives on top
      s.section.style.height = (s.over + s.hold + next + 1) * H + 'px';
      s.section.style.marginTop = s.over ? -(1 + s.over) * H + 'px' : '';
      s.section.style.zIndex = i + 1;
      s.section.style.pointerEvents = 'none';
    });
    list.forEach(s => { s.top = s.section.getBoundingClientRect().top + scrollY; });
    last = -1;
  }
  function draw() {
    requestAnimationFrame(draw);
    const y = scrollY; if (y === last) return; last = y;
    for (const s of list) {
      const p = (y - s.top) / H, near = p > -.05 && p < s.over + s.hold + 2;
      s.box.style.visibility = near && (p > 0 || !s.over) ? 'visible' : 'hidden';   // unseen stages cost nothing and catch no clicks
      s.box.style.pointerEvents = p >= s.over * .7 ? 'auto' : 'none';
      if (!near) continue;
      s.enter?.(cl(p / (s.over || 1)));
      s.during?.(cl((p - s.over) / s.hold));
    }
  }
  function start() {
    if (still) { document.documentElement.classList.add('mv-still'); list.forEach(s => { s.enter?.(1); s.during?.(1); }); return; }
    layout(); requestAnimationFrame(draw);
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(layout, 120); });
    addEventListener('load', layout); document.fonts?.ready.then(layout);
  }

  /* ── arriving ─────────────────────────────────────────────────────────────── */

  /* A line appears, then opens to the whole screen. */
  const slit = (el, { at = .6, line = 3 } = {}) => p => {
    const h = el.clientHeight, x = mix(50, 0, smooth(0, .4, p)), y = inOut(cl((p - .3) / .7)), c = at * h;
    el.style.clipPath = p >= 1 ? 'none' : `inset(${mix(c - line / 2, 0, y)}px ${x}% ${mix(h - c - line / 2, 0, y)}px ${x}%)`;
  };

  /* Opens as a circle from a point that already means something: a plate, a lamp, a button. */
  const iris = (el, { x = .5, y = .5 } = {}) => p => {
    const w = el.clientWidth, h = el.clientHeight, r = Math.hypot(Math.max(x, 1 - x) * w, Math.max(y, 1 - y) * h);
    el.style.clipPath = p >= 1 ? 'none' : `circle(${inOut(p) * r}px at ${x * 100}% ${y * 100}%)`;
  };

  /* The next section comes up behind a real outline: a hill, a skyline, a chart, a wave.
     `shape` = heights from 0 to 1, left to right. */
  const rise = (el, { shape, height = .35 } = {}) => p => {
    if (p >= 1) { el.style.clipPath = 'none'; return; }
    const e = inOut(p), base = mix(1.02, -height, e);        // where the lowest point of the outline sits
    el.style.clipPath = `polygon(${shape.map((v, i) => `${(i / (shape.length - 1) * 100).toFixed(2)}% ${((base + (1 - v) * height) * 100).toFixed(2)}%`).join(',')},100% 101%,0 101%)`;
  };

  /* Bands cross from alternate sides until they are the new ground. `bands` = [[height, colour], …] */
  const weave = (el, { bands, spread = .45 } = {}) => {
    const box = document.createElement('div'), n = bands.length;
    box.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;z-index:-1';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = bands.map(([g, c], i) => `<i style="flex:${g} 1 0;background:${c};margin-bottom:-1px;transform-origin:${i % 2 ? 100 : 0}% 50%"></i>`).join('');
    el.style.isolation = 'isolate'; el.style.background = 'none'; el.prepend(box);
    const words = [...el.children].filter(c => c !== box), bars = [...box.children];
    return p => {
      bars.forEach((b, i) => { const wait = ((i * 7) % n) / n * spread; b.style.transform = `scaleX(${inOut(cl((p - wait) / (1 - spread)))})`; });
      const v = smooth(.8, 1, p); words.forEach(w => { w.style.opacity = v; });
    };
  };

  /* ── while held ───────────────────────────────────────────────────────────── */

  /* Panels hinged to each other fold away to the two sides. progress 0 = shut, 1 = open.
     Run it on load to open the page, and backwards at the end to close it. */
  function fold(box, { image, colour = '#2a120a', ratio = .29 } = {}) {
    const n = Math.max(2, 2 * Math.round(box.clientWidth / (box.clientHeight * ratio) / 2)), w = box.clientWidth / n;
    box.innerHTML = ''; box.style.perspective = '1500px'; box.style.overflow = 'hidden'; box.style.pointerEvents = 'none';
    const leaves = Array.from({ length: n }, (_, i) => {
      const e = document.createElement('div'), right = i >= n / 2;
      e.style.cssText = `position:absolute;top:-1%;height:102%;width:${w + 1}px;${right ? 'right' : 'left'}:0;transform-origin:${right ? 100 : 0}% 50%;background:${colour}${image ? ` url(${image}) center/100% 100%` : ''}`;
      e.innerHTML = '<i style="position:absolute;inset:0;background:#0d0502;opacity:0"></i>'; box.append(e); return e;
    });
    return p => {
      const a = p * 1.535, c = Math.cos(a), s = Math.sin(a);
      leaves.forEach((e, i) => {
        const right = i >= n / 2, k = right ? n - 1 - i : i, odd = k % 2, d = right ? -1 : 1;
        e.style.transform = `translate3d(${d * k * w * c}px,0,${odd ? -w * s : 0}px) rotateY(${d * (odd ? -a : a)}rad)`;
        e.firstElementChild.style.opacity = (odd ? .72 : .4) * s;
      });
    };
  }

  /* Short facts tied by a line to the thing they describe in the picture.
     each item: { el, x, y } where x and y are places in the picture, 0 to 1. The css places el. */
  function callouts(svg, items, { image } = {}) {
    let ps = [], cs = [];
    const lay = () => {
      const W = svg.clientWidth, h = svg.clientHeight, s = Math.max(W / image.naturalWidth, h / image.naturalHeight);
      const ox = (W - image.naturalWidth * s) / 2, oy = (h - image.naturalHeight * s) / 2;
      svg.innerHTML = items.map(({ el, x, y }) => {
        const px = ox + x * image.naturalWidth * s, py = oy + y * image.naturalHeight * s, l = el.offsetLeft, t = el.offsetTop, b = t + el.offsetHeight, r = l + el.offsetWidth;
        // leave from the edge of the note that faces the target, so the line never crosses its own words
        const sx = px < l ? l - 12 : px > r ? r + 12 : cl(px, l, l + 90), sy = px < l || px > r ? (py > b ? b + 6 : t + 18) : py > b ? b + 8 : t - 8;
        const a = Math.atan2(py - sy, px - sx);
        return `<path pathLength="1" stroke-dasharray="1 1" d="M${sx},${sy}L${px - Math.cos(a) * 10},${py - Math.sin(a) * 10}"/><circle cx="${px}" cy="${py}" r="10"/>`;
      }).join('');
      ps = [...svg.querySelectorAll('path')]; cs = [...svg.querySelectorAll('circle')];
    };
    let key = '';
    return p => {
      const k = svg.clientWidth + 'x' + svg.clientHeight; if (k !== key && image.naturalWidth) { key = k; lay(); }
      const each = 1 / (items.length + .6);
      items.forEach(({ el }, i) => {
        const a = (p - i * each) / each;
        el.style.opacity = smooth(.3, .9, a); if (!ps[i]) return;
        ps[i].style.strokeDashoffset = 1 - smooth(.15, .8, a); cs[i].style.opacity = smooth(0, .3, a);
      });
    };
  }

  /* Down becomes sideways. `onMove(position 0-1, index of the panel in the middle)` drives a map. */
  const track = (row, { onMove } = {}) => p => {
    const max = row.scrollWidth - row.parentElement.clientWidth, x = p * max, mid = x + row.parentElement.clientWidth * mix(.3, .7, p);
    row.style.transform = `translate3d(${-x}px,0,0)`;
    onMove?.(p, Math.max(0, [...row.children].findIndex(c => mid < c.offsetLeft + c.offsetWidth)));
  };

  /* One thing turns into another: a layer shrinks onto the matching object in the picture beneath.
     from and to: { x, y, r } in pixels, or a function that returns it (so a resize stays right). */
  const becomes = (top, { from, to, tint = '#fff0b8' } = {}) => {
    const wash = document.createElement('i'); wash.style.cssText = `position:absolute;inset:0;background:${tint};opacity:0`; top.append(wash);
    const get = v => typeof v === 'function' ? v() : v;
    return p => {
      const a = get(from), b = get(to), m = inOut(cl(p / .85));
      top.style.clipPath = `circle(${mix(a.r, b.r, m)}px at ${mix(a.x, b.x, m)}px ${mix(a.y, b.y, m)}px)`;
      wash.style.opacity = smooth(.05, .45, p);                // lose the first picture before the shapes disagree
      top.style.opacity = 1 - smooth(.86, 1, p); top.style.visibility = p >= 1 ? 'hidden' : 'visible';
    };
  };

  /* Day to night: the bright parts of the second picture come on one by one, not as a cross-fade.
     Both pictures should share a horizon. Falls back to a plain fade without WebGL. */
  function lightsOn(canvas, day, night) {
    let gl, u = {}, ready = false, size = '';
    const fragment = `precision highp float;uniform sampler2D a,b;uniform vec2 r;uniform vec4 ca,cb;uniform float t;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=vec2(v.x,1.-v.y)*r,ua=(p-ca.xy)/ca.zw,ub=(p-cb.xy)/cb.zw;vec3 A=texture2D(a,ua).rgb,B=texture2D(b,ub).rgb;
float l=dot(B,vec3(.3,.59,.11));vec3 D=mix(A,A*vec3(.30,.33,.62),smoothstep(0.,.42,t));D=mix(D,B*.55,smoothstep(.32,.6,t));
float o=h(floor(ub*vec2(520.,294.)));float on=smoothstep(o,o+.08,(t-.3)/.62)*smoothstep(.10,.30,l);
gl_FragColor=vec4(mix(D,B,max(on,smoothstep(.72,1.,t))),1.);}`;
    try {
      gl = canvas.getContext('webgl', { alpha: false, antialias: false }); if (!gl) throw 'no webgl';
      const add = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, 35713)) throw gl.getShaderInfoLog(s); return s; };
      const g = gl.createProgram(); gl.attachShader(g, add(35633, 'attribute vec2 q;varying vec2 v;void main(){v=q*.5+.5;gl_Position=vec4(q,0.,1.);}')); gl.attachShader(g, add(35632, fragment)); gl.linkProgram(g); gl.useProgram(g);
      gl.bindBuffer(34962, gl.createBuffer()); gl.bufferData(34962, new Float32Array([-1, -1, 3, -1, -1, 3]), 35044);
      const q = gl.getAttribLocation(g, 'q'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 2, 5126, false, 0, 0);
      for (const n of ['a', 'b', 'r', 'ca', 'cb', 't']) u[n] = gl.getUniformLocation(g, n);
      Promise.all([day, night].map((im, i) => im.decode().then(() => createImageBitmap(im)).then(bm => {
        gl.activeTexture(33984 + i); gl.bindTexture(3553, gl.createTexture()); gl.texImage2D(3553, 0, 6407, 6407, 5121, bm);
        for (const [k, v] of [[10241, 9729], [10240, 9729], [10242, 33071], [10243, 33071]]) gl.texParameteri(3553, k, v);
        gl.uniform1i(u['ab'[i]], i);
      }))).then(() => { ready = true; last = -1; }).catch(off);
    } catch (e) { off(e); }
    function off(e) { console.info('lights off, plain pictures instead:', String(e).slice(0, 120)); gl = null; canvas.style.display = 'none'; last = -1; }
    const fit = (im, w, h) => { const s = Math.max(w / im.naturalWidth, h / im.naturalHeight), a = im.naturalWidth * s, b = im.naturalHeight * s; return [(w - a) / 2, (h - b) / 2, a, b]; };
    return p => {
      if (!gl || !ready) { night.style.opacity = smooth(0, 1, p); return; }
      const w = canvas.clientWidth, h = canvas.clientHeight, k = w + 'x' + h;
      if (k !== size && w) { size = k; const d = Math.min(devicePixelRatio || 1, 1.5); canvas.width = w * d; canvas.height = h * d; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u.r, w, h); gl.uniform4f(u.ca, ...fit(day, w, h)); gl.uniform4f(u.cb, ...fit(night, w, h)); }
      gl.uniform1f(u.t, p); gl.drawArrays(4, 0, 3);
    };
  }

  return { stage, start, layout, slit, iris, rise, weave, fold, callouts, track, becomes, lightsOn, cl, mix, smooth, inOut, still };
})();
