/**
 * walk.mjs — the part of audit.mjs that scrolls the page like a visitor.
 *
 * A page measured without scrolling cannot tell a held, moving scene from an empty one, and says
 * nothing about blurry pictures. `walk` goes down the page a quarter of a screen at a time and
 * compares each picture of the screen with the one before. `sharpness` measures every large picture
 * at the size it is shown. `story` compares the page with its storyboard.json. `premium` measures how
 * quiet the system is: typefaces, heading sizes, accents, labels.
 *
 * All pixel work happens in a blank browser page (`pad`), so nothing extra is installed.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const STEP = 0.25;                                          // of a screen
const MAX_SCREENS = 45;

export async function walk(page, browser, sheetsDir) {
  const { width, height } = page.viewportSize();
  const pad = await browser.newPage();
  await pad.setContent('<canvas></canvas>');
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const end = Math.min(total, MAX_SCREENS * height), dy = Math.round(height * STEP);
  const steps = [], sheet = [];
  for (let y = 0, i = 0; ; i++, y = Math.min(end, y + dy)) {
    await page.evaluate(y => new Promise(r => {
      window.lenis?.scrollTo ? window.lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' });
      requestAnimationFrame(() => requestAnimationFrame(r));
    }), y);
    await page.waitForTimeout(i ? 160 : 400);
    const shot = (await page.screenshot({ type: 'jpeg', quality: 62 })).toString('base64');
    const s = await pad.evaluate(async ({ shot, step }) => {
      const W = 384, H = 216, TX = 16, TY = 9, tw = W / TX, th = H / TY;
      const bm = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + shot)).blob());
      const c = new OffscreenCanvas(W, H), g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high'; g.drawImage(bm, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data, cur = new Float32Array(W * H);
      for (let i = 0; i < cur.length; i++) cur[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2];
      const tiles = f => { const o = []; for (let y = 0; y < TY; y++) for (let x = 0; x < TX; x++) o.push(f(x * tw, y * th)); return o; };
      const spread = a => tiles((x0, y0) => { let s = 0, q = 0; for (let y = y0; y < y0 + th; y++) for (let x = x0; x < x0 + tw; x++) { const v = a[y * W + x]; s += v; q += v * v; } const n = tw * th; return Math.sqrt(Math.max(0, q / n - (s / n) ** 2)); });
      const busy = spread(cur), out = { busy: busy.filter(v => v > 4).length / busy.length };
      const prev = globalThis.prev;
      if (prev) {
        const diff = shift => tiles((x0, y0) => { if (y0 + th + shift > H) return null; let s = 0; for (let y = y0; y < y0 + th; y++) for (let x = x0; x < x0 + tw; x++) s += Math.abs(cur[y * W + x] - prev.a[(y + shift) * W + x]); return s / (tw * th); });
        const same = diff(0), moved = diff(Math.round(H * step));
        let n = 0, held = 0, slid = 0;
        for (let i = 0; i < busy.length; i++) { if (moved[i] === null || Math.max(busy[i], prev.busy[i]) < 4) continue; n++; if (same[i] < 2.5) held++; else if (moved[i] < Math.max(5, busy[i] * .4)) slid++; }
        out.held = n ? held / n : 0; out.slid = n ? slid / n : 0; out.tiles = n;
      }
      globalThis.prev = { a: cur, busy };
      return out;
    }, { shot, step: (steps.length && y === end ? (y - steps.at(-1).y) / height : STEP) });
    s.y = y; s.at = +(y / height).toFixed(2);
    s.kind = s.held === undefined ? 'start' : s.tiles < 4 ? 'empty' : s.held > .97 ? 'held' : s.slid + s.held > .72 && s.slid > .3 ? 'slid' : 'staged';
    steps.push(s);
    if (sheetsDir && i % 2 === 0) sheet.push({ shot, at: s.at });
    if (y >= end) break;
  }
  const paths = [];
  if (sheetsDir) {
    mkdirSync(sheetsDir, { recursive: true });
    for (let i = 0; i < sheet.length; i += 12) {
      const url = await pad.evaluate(async ({ list, r }) => {
        const w = 600, h = Math.round(w * r), c = document.createElement('canvas'); c.width = w * 3; c.height = h * Math.ceil(list.length / 3);
        const g = c.getContext('2d'); g.font = '600 18px sans-serif';
        for (const [k, s] of list.entries()) {
          const bm = await createImageBitmap(await (await fetch('data:image/jpeg;base64,' + s.shot)).blob()), x = (k % 3) * w, y = Math.floor(k / 3) * h;
          g.drawImage(bm, x, y, w, h); g.fillStyle = '#000'; g.fillRect(x, y, 58, 26); g.fillStyle = '#fff'; g.fillText(String(s.at), x + 7, y + 19);
        }
        return c.toDataURL('image/jpeg', .82);
      }, { list: sheet.slice(i, i + 12), r: height / width });
      const f = path.join(sheetsDir, `walk-${width}-${String(i / 12 + 1).padStart(2, '0')}.jpg`);
      writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); paths.push(f);
    }
  }
  await pad.close();
  const share = k => steps.filter(s => s.kind === k).length / Math.max(1, steps.length - 1);
  let run = 0, longest = 0, longestAt = 0;
  for (const s of steps) { run = s.kind === 'held' ? run + STEP : 0; if (run > longest) { longest = run; longestAt = s.at; } }
  return {
    screens: +(total / height + 1).toFixed(1), slid: +share('slid').toFixed(2), staged: +share('staged').toFixed(2), held: +share('held').toFixed(2),
    slidScreens: +(share('slid') * total / height).toFixed(1), longestHeld: longest, longestHeldAt: longestAt,
    empty: steps.filter(s => s.busy < .05).map(s => s.at), sheets: paths, steps: steps.map(({ at, kind, busy }) => ({ at, kind, busy: +busy.toFixed(2) })),
  };
}

/** Large pictures on the page: where the file is, and the width it is really painted at. */
export const pictures = page => page.evaluate(async () => {
  const imgs = [...document.querySelectorAll('img')];
  imgs.forEach(i => { i.loading = 'eager'; });
  await Promise.race([Promise.all(imgs.map(i => i.decode().catch(() => {}))), new Promise(r => setTimeout(r, 6000))]);
  const out = [];
  for (const i of imgs) {
    const w = i.offsetWidth, h = i.offsetHeight, nw = i.naturalWidth, nh = i.naturalHeight;
    if (!w || !h || !nw || /\.svg(\?|$)|^data:image\/svg/.test(i.currentSrc)) continue;
    const fit = getComputedStyle(i).objectFit, s = fit === 'cover' ? Math.max(w / nw, h / nh) : fit === 'contain' ? Math.min(w / nw, h / nh) : w / nw;
    // naturalWidth is divided by the srcset density, so ask the file itself for its size
    out.push({ src: i.currentSrc, area: w * h / (innerWidth * innerHeight), painted: Math.round(nw * s), w });
  }
  for (const e of document.querySelectorAll('body *')) {
    const m = /url\("?([^")]+)"?\)/.exec(getComputedStyle(e).backgroundImage), w = e.offsetWidth, h = e.offsetHeight;
    if (!m || !w || w * h < innerWidth * innerHeight * .2 || getComputedStyle(e).backgroundSize !== 'cover' || /svg/.test(m[1].slice(0, 40))) continue;
    out.push({ src: m[1], area: w * h / (innerWidth * innerHeight), cover: [w, h], w });
  }
  return out;
});

/**
 * How crisp the edges are at the size shown. For every strong edge, how much of the brightness change
 * happens inside two pixels. 1 is a razor edge. The score is the 75th percentile, so a photograph with
 * a soft background passes as long as its subject is sharp.
 */
export async function sharpness(page, browser, list) {
  const pad = await browser.newPage(), seen = new Map();
  for (const p of list) { if (p.area < .2) continue; const k = p.src, o = seen.get(k); if (!o || (p.painted ?? 0) > (o.painted ?? 0)) seen.set(k, p); }
  const out = [];
  for (const p of seen.values()) {
    let b64;
    try { b64 = p.src.startsWith('data:') ? p.src.split(',')[1] : p.src.startsWith('file:') ? (await import('node:fs')).readFileSync(new URL(p.src)).toString('base64') : (await (await page.request.get(p.src)).body()).toString('base64'); }
    catch { continue; }
    const r = await pad.evaluate(async ({ b64, painted, cover }) => {
      let bm; try { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); bm = await createImageBitmap(new Blob([u])); } catch { return null; }
      const pw = Math.min(2800, painted ?? Math.round(bm.width * Math.max(cover[0] / bm.width, cover[1] / bm.height))), W = pw, H = Math.round(bm.height * pw / bm.width);
      const c = new OffscreenCanvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(bm, 0, 0, W, H);
      const d = g.getImageData(0, 0, W, H).data, row = new Float32Array(W), q = []; let n = 0;
      for (let y = 0; y < H; y += 2) {
        for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; row[x] = .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; }
        const gr = x => Math.abs(row[x + 1] - row[x - 1]);
        for (let x = 7; x < W - 7; x++) {
          n++; const v = gr(x); if (v < 20 || v < gr(x - 1) || v < gr(x + 1)) continue;
          let lo = 255, hi = 0; for (let k = -5; k <= 5; k++) { const a = row[x + k]; if (a < lo) lo = a; if (a > hi) hi = a; }
          if (hi - lo > 70) q.push(v / (hi - lo));
        }
      }
      q.sort((a, b) => a - b);
      return { file: bm.width, painted: W, edges: +(q.length / n * 100).toFixed(2), score: q.length > 200 ? +q[Math.floor(q.length * .75)].toFixed(3) : null };
    }, { b64, painted: p.painted, cover: p.cover });
    if (r) out.push({ name: p.src.startsWith('data:') ? 'inline picture' : decodeURIComponent(p.src.split('/').pop().split('?')[0]), area: +p.area.toFixed(2), ...r });
  }
  await pad.close();
  return out;
}

/** The page against its storyboard. Returns [level, message, data] rows. */
export async function story(page, plan, mode = 'premium') {
  const rows = [], secs = plan.sections ?? [], qs = plan.questions ?? [];
  const found = await page.evaluate(ids => ids.map(i => { try { return !!document.querySelector(i); } catch { return false; } }), secs.map(s => s.id));
  const gone = secs.filter((s, i) => !found[i]);
  if (!secs.length) rows.push(['FAIL', 'the storyboard has no sections']);
  if (gone.length) rows.push(['FAIL', `${gone.length} storyboard section(s) are not on the page`, gone.map(s => s.id)]);
  const text = await page.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll('script,style,noscript').forEach(e => e.remove()); return c.textContent; });
  const flat = s => s.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim(), hay = flat(text);
  const open = qs.filter(q => q.why), missing = qs.filter(q => q.says ? !hay.includes(flat(q.says)) : !q.why);
  if (!qs.length) rows.push(['FAIL', 'the storyboard lists no visitor questions; start from research/pages/visitor-questions.md']);
  if (missing.length) rows.push(['FAIL', `${missing.length} visitor question(s) the page does not answer`, missing.map(q => `${q.q}${q.says ? ` — looked for "${q.says}"` : ''}`)]);
  else if (qs.length) rows.push(['INFO', `${qs.filter(q => q.says).length} visitor question(s) answered on the page`]);
  if (open.length) rows.push(['INFO', `${open.length} question(s) left open, wholly or partly`, open.map(q => `${q.q} — ${q.why}`)]);
  const need = secs.filter(s => s.need);
  if (need.length) rows.push(['WARN', `${need.length} picture(s) still to get from the client`, need.map(s => `${s.id}: ${s.need}`)]);
  const noHook = secs.filter(s => !s.hook);
  if (noHook.length) rows.push(['WARN', `${noHook.length} section(s) with no reason to keep reading (no hook)`, noHook.map(s => s.id)]);
  if (mode === 'premium') return rows.concat(quiet(secs, flat));
  const mv = secs.map(s => flat(s.move ?? 'none')), real = mv.filter(m => m !== 'none'), count = {};
  real.forEach(m => { count[m] = (count[m] || 0) + 1; });
  const all = { ...count }; secs.flatMap(s => [].concat(s.inside ?? [])).map(flat).forEach(m => { all[m] = (all[m] || 0) + 1; });
  const twice = mv.flatMap((m, i) => i && m !== 'none' && m === mv[i - 1] ? [`${secs[i - 1].id} → ${secs[i].id}: ${m}`] : []);
  if (twice.length) rows.push(['FAIL', 'the same move twice in a row', twice]);
  const worn = Object.entries(all).filter(([, n]) => n > 2);
  if (worn.length) rows.push(['WARN', 'one move used more than twice', worn.map(([m, n]) => `${m} ×${n}`)]);
  const want = Math.min(4, Math.max(1, secs.length - 2));
  if (Object.keys(all).length < want) rows.push(['FAIL', `only ${Object.keys(all).length} different move(s) across ${secs.length} sections, wants ${want} or more`, Object.keys(all)]);
  else rows.push(['INFO', `${Object.keys(all).length} different moves: ${Object.keys(all).join(', ')}`]);
  return rows;
}

/** Storyboard rules for premium pages: few moves, one or two showpieces, pictures nearly everywhere. */
function quiet(secs, flat) {
  const rows = [], moves = [...new Set(secs.flatMap(s => [s.move ?? 'none'].concat(s.inside ?? [])).map(flat))].filter(m => m !== 'none');
  rows.push(moves.length > 3 ? ['FAIL', `${moves.length} different moves; a premium page has three at most, the small one reused everywhere`, moves] : ['INFO', `${moves.length} move(s): ${moves.join(', ') || 'none'}`]);
  const show = secs.filter(s => s.showpiece).map(s => s.id);
  if (!show.length) rows.push(['FAIL', 'no section is marked "showpiece": say where the product does something true']);
  else if (show.length > 2) rows.push(['FAIL', `${show.length} showpieces; two at most, or none of them is one`, show]);
  const bare = secs.filter(s => !s.picture).map(s => s.id);
  if (bare.length > 3) rows.push(['FAIL', `${bare.length} sections without a picture; only a statement, the details and the booking may be type alone`, bare]);
  return rows;
}

/** Copies of the product's window. The mark excuses what is inside, so it may not be put on the page itself. */
export async function appWindows(page) {
  const list = await page.evaluate(() => [...document.querySelectorAll('[data-app-window]')].filter(e => e.checkVisibility() && !e.parentElement.closest('[data-app-window]')).map(e => ({
    name: (e.id ? '#' + e.id : (e.closest('[id]') ? '#' + e.closest('[id]').id + ' ' : '') + e.tagName.toLowerCase()),
    share: e.offsetWidth * e.offsetHeight / (document.documentElement.scrollWidth * document.documentElement.scrollHeight),
    screens: e.offsetHeight / innerHeight,
    page: e.matches('body,main,section,header,footer') || !!e.querySelector('section h1,section h2,h1,main,footer'),
  })));
  if (!list.length) return [];
  const wrong = list.filter(w => w.page || w.screens > 1.5), all = list.reduce((s, w) => s + w.share, 0);
  if (wrong.length) return [['FAIL', `${wrong.length} data-app-window mark(s) on a part of the page; only a copy of the product's own window may carry it`, wrong.map(w => w.name)]];
  return [['INFO', `${list.length} app window(s), ${Math.round(all * 100)}% of the page. Colours, fonts, shadows and gaps inside belong to the product and are not counted: look at them`, list.map(w => w.name)]];
}

/** One quiet system, measured on the page itself. Returns [level, message, data] rows. */
export async function premium(page, unreleased = false) {
  const m = await page.evaluate(() => {
    const px = v => parseFloat(v) || 0, cs = e => getComputedStyle(e), words = e => e.textContent.trim().split(/\s+/).filter(Boolean).length;
    const shown = e => e.offsetWidth && e.offsetHeight && cs(e).visibility !== 'hidden' && !e.closest('svg,canvas,[data-viz],[data-status]');
    const all = [...document.querySelectorAll('body *')].filter(e => shown(e) && !e.parentElement.closest('[data-app-window]')), fam = {}, hues = [];
    const hue = c => {
      const n = c.match(/[\d.]+/g)?.map(Number); if (!n || !c.startsWith('rgb') || (n[3] ?? 1) < .5) return null;
      const [r, g, b] = n.map(v => v / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo;
      if (l < .12 || l > .9 || d / (1 - Math.abs(2 * l - 1)) < .35) return null;
      return Math.round((hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60);
    };
    for (const e of all) {
      const s = cs(e), own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('');
      if (own) { const f = s.fontFamily.split(',')[0].replace(/["']/g, ''); fam[f] = (fam[f] || 0) + own.length; }
      if (s.webkitTextFillColor === 'rgba(0, 0, 0, 0)') continue;
      for (const c of [own ? s.color : '', s.backgroundColor]) { const h = c && hue(c); if (h === null || h === '') continue; if (!hues.some(o => Math.min(Math.abs(o.h - h), 360 - Math.abs(o.h - h)) < 25)) hues.push({ h, c, on: (e.id || e.className || e.tagName).toString().slice(0, 30) }); }
    }
    const heads = all.filter(e => /^H[12]$/.test(e.tagName)), sizes = [];
    heads.map(e => px(cs(e).fontSize)).sort((a, b) => a - b).forEach(v => { if (!sizes.length || v > sizes.at(-1) * 1.16) sizes.push(Math.round(v)); });
    const label = heads.filter(e => e.tagName === 'H2').map(e => e.previousElementSibling).filter(p => p && shown(p) && !p.querySelector('img,video') && words(p) > 0 && words(p) <= 5 && px(cs(p).fontSize) < 24);
    const total = Object.values(fam).reduce((a, b) => a + b, 0);
    return {
      fonts: Object.entries(fam).filter(([, n]) => n > total * .02).map(([f]) => f), sizes, weights: [...new Set(heads.map(e => cs(e).fontWeight))], hues,
      long: heads.filter(e => words(e) > 6).map(e => e.textContent.trim().slice(0, 60)), labels: label.map(e => e.textContent.trim()),
      shadows: all.filter(e => cs(e).boxShadow !== 'none' && e.offsetWidth * e.offsetHeight > innerWidth * innerHeight * .02).length,
      reach: [...document.querySelectorAll('body *')].some(e => /fixed|sticky/.test(cs(e).position) && e.offsetHeight < innerHeight * .4 && e.querySelector('a[href],button')),
    };
  });
  const rows = [], over = (n, warn, fail, msg, d) => { if (n > warn) rows.push([n > fail ? 'FAIL' : 'WARN', msg, d]); };
  over(m.fonts.length, 1, 2, `${m.fonts.length} typefaces; one family is the rule`, m.fonts);
  over(m.sizes.length, 3, 4, `${m.sizes.length} heading sizes; one opening line, one size for every section, one closing line`, m.sizes.map(s => s + 'px'));
  over(m.weights.length, 1, 2, `${m.weights.length} heading weights; pick one`, m.weights);
  over(m.hues.length, 1, 2, `${m.hues.length} accent colours; one, and only on what can be pressed or is chosen`, m.hues.map(h => `${h.c} on ${h.on}`));
  over(m.labels.length, 0, 1, `${m.labels.length} small label(s) above a heading; the heading says it`, m.labels);
  over(m.long.length, 0, 99, `${m.long.length} heading(s) over six words`, m.long);
  over(m.shadows, 0, 99, `${m.shadows} large element(s) with a shadow`);
  if (!m.reach && unreleased) rows.push(['INFO', 'not released yet, so no button has to stay in reach; the first screen says so instead']);
  else if (!m.reach) rows.push(['WARN', 'nothing sticky holds the main button; keep the price and the button in reach']);
  rows.push(['INFO', `${m.fonts.join(', ')} · headings ${m.sizes.join('/')}px at ${m.weights.join('/')} · ${m.hues.length} accent(s)`]);
  return rows;
}

// ── spacing: how many different gaps the page was given ─────────────────────
// Reads the padding, margin and gap set on each box, 12px and up. Controls, data graphics, centring
// margins and percentages that follow a picture are not gaps anyone chose. A copy of the product's window keeps its own.
export const spacing = page => page.evaluate(() => {
  const props = ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'marginTop', 'marginBottom', 'rowGap', 'columnGap'], used = {};
  for (const e of document.querySelectorAll('body *')) {
    if (!e.checkVisibility() || e.parentElement.closest('[data-app-window]') || e.closest('button,a,input,select,textarea,label,svg,canvas,table,[role="img"],[data-viz],script,style')) continue;
    const s = getComputedStyle(e);
    for (const k of props) {
      const v = Math.round(parseFloat(s[k])); if (!(v >= 12)) continue;
      const u = used[v] || (used[v] = { px: v, n: 0, at: (e.id ? '#' + e.id : (e.closest('[id]') ? '#' + e.closest('[id]').id + ' ' : '') + e.tagName.toLowerCase()) + ' ' + k });
      u.n++;
    }
  }
  return Object.values(used).sort((a, b) => a.px - b.px);
});

// ── steady: press each choice and see whether the rest of the page jumps ────
// Only controls that say they are a choice (aria-pressed, tab, radio, select). Never a link, a submit
// button or a plain button: on a real page those can order, send or delete.
export const steady = page => page.evaluate(async () => {
  const wait = t => new Promise(r => setTimeout(r, t)), name = e => (e.closest('[id]') ? '#' + e.closest('[id]').id + ' ' : '') + e.tagName.toLowerCase();
  // a bar, a badge or a caption laid over a picture is placed by hand and pushes nothing
  const floats = e => { for (let a = e; a && a !== document.body; a = a.parentElement) if (/fixed|sticky|absolute/.test(getComputedStyle(a).position)) return true; return false; };
  const groups = new Map();
  for (const e of document.querySelectorAll('button[aria-pressed]:not([type=submit]),[role=tab]:not(a),[role=radio]:not(a),input[type=radio],select')) {
    if (!e.checkVisibility() || e.disabled) continue;
    const g = e.tagName === 'SELECT' ? e : e.closest('[role=tablist],[role=radiogroup],[role=group],ul,ol,fieldset') || e.parentElement;
    groups.set(g, [...(groups.get(g) || []), e]);
  }
  const rows = [];
  for (const [g, list] of [...groups].slice(0, 12)) {
    const rest = [...document.querySelectorAll('section,footer,h1,h2,h3,p,figure,ul,ol,dl,form,button')].filter(e => e.checkVisibility() && !g.contains(e) && !e.contains(g) && !floats(e)).slice(0, 400);
    const at = () => [document.documentElement.scrollHeight, ...rest.map(e => e.isConnected ? e.getBoundingClientRect().top + scrollY : null)];
    const steps = g.tagName === 'SELECT' ? [...g.options].slice(0, 12).map(o => () => { g.value = o.value; for (const t of ['input', 'change']) g.dispatchEvent(new Event(t, { bubbles: true })); }) : list.slice(0, 16).map(e => () => e.click());
    let first = null, page = 0, most = 0, what = '';
    for (const press of steps) {
      press(); await wait(90); const now = at();
      if (!first) { first = now; continue; }
      page = Math.max(page, Math.abs(now[0] - first[0]));
      now.forEach((v, i) => { const d = i && v !== null && first[i] !== null ? Math.abs(v - first[i]) : 0; if (d > most) { most = d; what = name(rest[i - 1]); } });
    }
    rows.push({ group: name(g), pressed: steps.length, page: Math.round(page), most: Math.round(most), what });
  }
  return rows;
});
