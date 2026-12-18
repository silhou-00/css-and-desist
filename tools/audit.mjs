#!/usr/bin/env node
/**
 * audit.mjs — mechanical checks for a built page. An agent grading its own work
 * passes itself; this turns the checkable part into numbers.
 *
 *   node audit.mjs http://localhost:5173 --lane landing|dashboard|app
 *   node audit.mjs http://localhost:5173 --plan output/<product>/assets.plan.json
 *   node audit.mjs http://localhost:5173 --widths 390,768,1280,1920 --json report.json
 *
 * --lane landing (default) adds the marketing-page checks: density, length, grounds.
 * --lane dashboard|app adds the notes/ui-rules.md checks: gaps, icons, accent count.
 * Data graphics are exempt: svg, canvas, table, [role=img], [data-viz].
 */
import { createRequire } from 'node:module';
import { writeFileSync, readFileSync } from 'node:fs';
import path from 'node:path';

// ── resolve playwright from the caller's project, not from this file ──────────
let chromium;
try {
  const req = createRequire(path.join(process.cwd(), 'package.json'));
  ({ chromium } = req('playwright'));
} catch {
  try { ({ chromium } = await import('playwright')); }
  catch {
    console.error(
      'Cannot resolve `playwright`.\n' +
      'Run this from a repo that has it installed:\n' +
      '  cd <product-repo> && node D:/GithubRepo/design-maxxing/tools/audit.mjs <url>\n' +
      'or install it there:  npm i -D playwright && npx playwright install chromium'
    );
    process.exit(2);
  }
}

// ── args ─────────────────────────────────────────────────────────────────────
const argv = process.argv.slice(2);
const url = argv.find(a => !a.startsWith('--'));
const flag = (n, d) => {
  const i = argv.indexOf(`--${n}`);
  return i === -1 ? d : (argv[i + 1] ?? d);
};
if (!url) { console.error('usage: node audit.mjs <url> [--lane landing|dashboard|app] [--widths a,b,c] [--json out]'); process.exit(2); }

const lane     = flag('lane', 'landing');
if (!['landing', 'dashboard', 'app'].includes(lane)) { console.error('--lane must be landing, dashboard or app (got "' + lane + '")'); process.exit(2); }
if (argv.includes('--pack')) console.error('  ! --pack was removed with the style packs; ignored. Use --lane.');
const marketing = lane === 'landing';
const widths   = flag('widths', '390,768,1280,1920').split(',').map(Number);
const primary  = Number(flag('primary', 1440));
const jsonOut  = flag('json', null);
const settle   = Number(flag('settle', 2500));   // ms for boot/intro animations

// ── thresholds — one place for every number ───────────────────────
const T = {
  charsPerViewportMax : 420,   // ≤8-word headline + ≤25-word sub per section
  charsPerViewportWarn: 300,
  largestBlockMax     : 320,   // one paragraph past this is a wall; ~25 words is ~160
  deadViewportChars   : 60,    // below this, with no media, the viewport is dead
  deadMediaAreaPct    : 12,    // media covering ≥ this % rescues a low-text viewport
  maxPageViewports    : 9,     // a landing page past this is asking a lot
  maxDeadViewports    : 1,
  techniqueMaxShare   : 0.75,  // if >75% of animated els use one technique it's monotone
  minFontPx           : 12,
  absoluteMinFontPx   : 9,     // below this it is not small type, it is a broken unit
  minTapPx            : 44,    // WCAG 2.5.8 target size (minimum) is 24; 44 is the usable bar
  mobileLengthMultiplierMax: 2.5,  // mobile may be longer than desktop, not 4× longer
  gutterAsymmetryPct  : 40,    // right gutter may differ from left by at most this %
  marketing,                   // lane, readable inside the page
  edgeBleedPx         : 8,     // closer than this to the viewport edge = touching it
  measureMinCh        : 45,
  measureMaxCh        : 75,
  measureCeilingCh    : 80,    // WCAG 1.4.8 — a standard, not a taste
  headlineMaxWords    : 8,
  buttonLabelMaxWords : 3,
  targetSizeMinPx     : 24,    // WCAG 2.5.8 floor, fails; minTapPx is the comfort bar, warns
  // notes/ui-rules.md
  gapScale            : [4, 8, 16, 24, 32, 48],
  gapGridPx           : 4,
  offGridValuesFail   : 3,     // one stray 13px is a slip; three different ones is no system
  accentMax           : 3,
};



// Real device heights. A width times a constant ratio is wrong and badly so:
// 390 x 0.62 is a 242px-tall window, which made a normal page look ~3.5x longer
// on "mobile" than it is. Phones are tall, desktops are wide.
const viewportHeight = (w) =>
  w <= 430  ? 844  :   // iPhone 14/15 class
  w <= 820  ? 1024 :   // tablet portrait
  w <= 1440 ? 800  :   // laptop
              1080;    // desktop

// ── scaffolding that is not the design ────────────────────────────────────────
// Marked subtrees are REMOVED, not hidden. On a product page there is no such attribute
// and this is a no-op.
const strip = pg => pg.evaluate(() => {
  const n = [...document.querySelectorAll('[data-audit-ignore], .no-audit')];
  n.forEach(e => e.remove());
  return n.length;
});

// ── in-page measurement ──────────────────────────────────────────────────────
async function measure(page) {
  return page.evaluate((T) => {
    const vw = innerWidth, vh = innerHeight;
    const H = document.documentElement.scrollHeight;

    const visible = el => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const all = [...document.querySelectorAll('body *')].filter(visible);
    const y0 = scrollY;
    const abs = el => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top + y0, b: r.bottom + y0, w: r.width, h: r.height }; };

    // ---- per-viewport density -------------------------------------------------
    const leaves = all.filter(e => e.childElementCount === 0 && e.textContent.trim().length);
    const media  = all.filter(e => /^(IMG|VIDEO|CANVAS|SVG|PICTURE)$/.test(e.tagName));
    const slices = [];
    for (let i = 0; i < Math.ceil(H / vh); i++) {
      const a = i * vh, b = a + vh;
      let chars = 0, mediaArea = 0, largestBlock = 0, blocks = 0;
      for (const e of leaves) {
        const g = abs(e);
        if (g.b > a && g.t < b) {
          const n = e.textContent.trim().length;
          chars += n;
          if (n > 60) blocks++;
          if (n > largestBlock) largestBlock = n;
        }
      }
      for (const e of media)  { const g = abs(e); if (g.b > a && g.t < b) mediaArea += g.w * Math.min(g.b, b) - g.w * Math.max(g.t, a); }
      slices.push({ i, chars, largestBlock, blocks, mediaPct: Math.round(Math.max(0, mediaArea) / (vw * vh) * 100) });
    }

    // ---- gutters & edge bleed -------------------------------------------------
    // establish the page's dominant content left edge
    // An element inside a clipping or scrolling ancestor is MEANT to extend past
    // the viewport — a marquee, a horizontal card rail. Measuring its right
    // gutter against the page gutter reports the technique as a layout bug, and
    // did: neo-brutalism's scroll-marquee failed three times for working.
    const clipped = el => {
      // body and html are excluded on purpose: clipping at the root is how a
      // page-level overflow bug gets HIDDEN, so counting it as a legitimate
      // clipper would silence the exact finding this check exists for.
      for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (/hidden|clip|auto|scroll/.test(cs.overflowX + ' ' + cs.overflowY)) return true;
      }
      return false;
    };
    // An app's sidebar is a column of its own: a tall panel flush to the left edge.
    // Gutters are measured from its inner edge, or every app with a sidebar reads
    // as lopsided.
    const rail = all.filter(e => { const g = abs(e); return g.l <= 2 && g.w >= 48 && g.w < vw * 0.4 && g.h >= vh * 0.8; })
                    .sort((a, b) => abs(b).w - abs(a).w)[0];
    const x0 = rail ? abs(rail).r : 0;
    const blocks = all.filter(e => !(rail && rail.contains(e)))
                      .filter(e => { const g = abs(e); return g.w > 160 && g.h > 24 && e.textContent.trim().length > 0; })
                      .filter(e => !clipped(e));
    const lefts = {};
    blocks.forEach(e => { const l = Math.round((abs(e).l - x0) / 4) * 4; if (l >= 0 && l < vw / 2) lefts[l] = (lefts[l] || 0) + 1; });
    // On a landing page the commonest left edge is the gutter. On an app screen it is
    // the padding inside the cards, so take the outermost edge that repeats.
    const edges = Object.entries(lefts).map(([l, n]) => [Number(l), n]);
    const gutter = (T.marketing ? edges.sort((a, b) => b[1] - a[1])[0]
      : edges.filter(([l, n]) => l > 2 && n > 1).sort((a, b) => a[0] - b[0])[0])?.[0] ?? 0;

    const isFullBleed = g => g.l <= x0 + 2 && g.r >= vw - 2;
    const bleeders = [], asym = [];
    for (const e of blocks) {
      const g = abs(e);
      if (isFullBleed(g)) continue;
      const rightGutter = vw - g.r;
      if (rightGutter <= T.edgeBleedPx && g.l - x0 > T.edgeBleedPx) {
        bleeders.push({ tag: e.tagName, cls: (e.className || '').toString().slice(0, 48), left: Math.round(g.l), rightGutter: Math.round(rightGutter) });
      } else if (gutter > 8 && rightGutter < gutter * (1 - T.gutterAsymmetryPct / 100) && g.l - x0 >= gutter * 0.5) {
        asym.push({ tag: e.tagName, cls: (e.className || '').toString().slice(0, 48), left: Math.round(g.l), rightGutter: Math.round(rightGutter) });
      }
    }

    // ---- overflow -------------------------------------------------------------
    const overflowX = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const overflowers = all.filter(e => abs(e).r > vw + 1 && !clipped(e)).slice(0, 8)
      .map(e => ({ tag: e.tagName, cls: (e.className || '').toString().slice(0, 48), right: Math.round(abs(e).r) }));

    // ---- type & targets -------------------------------------------------------
    const tiny = leaves.filter(e => parseFloat(getComputedStyle(e).fontSize) < T.minFontPx)
      .slice(0, 8).map(e => ({ px: parseFloat(getComputedStyle(e).fontSize), text: e.textContent.trim().slice(0, 32) }));
    const targets = [...document.querySelectorAll('a,button,[role="button"],input,select')].filter(visible)
      .map(e => { const g = abs(e); return { tag: e.tagName, w: Math.round(g.w), h: Math.round(g.h), text: (e.textContent || '').trim().slice(0, 24) }; })
      .filter(t => t.h < T.minTapPx || t.w < T.minTapPx);

    // ---- motion ---------------------------------------------------------------
    // Count distinct ANIMATIONS, not distinct timeline functions. `view()` is the
    // timeline nearly every scroll technique runs on — reveal, text-reveal, path
    // draw, stacking and parallax all use it — so counting timelines reports a
    // varied page as monotone. The keyframe name is the technique.
    const tl = {};
    all.forEach(e => {
      const cs = getComputedStyle(e);
      const t = cs.animationTimeline;
      if (t && t !== 'auto' && t !== 'none') {
        const name = (cs.animationName || 'unnamed').split(',')[0].trim();
        tl[name] = (tl[name] || 0) + 1;
      }
    });
    const anims = document.getAnimations();
    const kinds = {};
    anims.forEach(a => { const k = a.timeline?.constructor?.name || 'none'; kinds[k] = (kinds[k] || 0) + 1; });
    const sticky = all.filter(e => getComputedStyle(e).position === 'sticky').length;
    // Staging: sticky AND fixed. The experience genre runs 16-32; below ~10 a long
    // page reads as a document — content arrives, sits, leaves, never held.
    const pinned = all.filter(e => { const p = getComputedStyle(e).position; return p === 'sticky' || p === 'fixed'; }).length;

    // Grounds: distinct full-width background colours. A ground change is how a page
    // says "a new section starts here". Measured 0 on a page that read as formless,
    // 1-10 across every professional site sampled.
    const groundSet = new Set();
    for (const e of all) {
      const g = abs(e);
      if (g.w < vw * 0.9 || g.h < 200) continue;
      const bg = getComputedStyle(e).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') groundSet.add(bg);
    }
    const grounds = groundSet.size;

    // ---- assets: real rasters vs objects hand-drawn in CSS ---------------------
    const rasters = all.filter(e => /^(IMG|VIDEO|PICTURE)$/.test(e.tagName)).length;
    const bgImages = all.filter(e => /url\(/.test(getComputedStyle(e).backgroundImage)).length;
    const inlineSvg = document.querySelectorAll('svg').length;

    // A "CSS object" is a large, text-free, image-free element whose visual
    // substance is a solid painted gradient / thick border — i.e. a physical
    // thing rendered as a box. Calibrated against a real failure: a CRT monitor
    // shipped as ONE div, 37.8% of the viewport, 0 children, 0 text, one opaque
    // linear-gradient. Child count is irrelevant; a single div is worse.
    //
    // Deliberately NOT flagged: repeating-* gradients and gradients whose stops
    // are all translucent — those are textures, scanlines and scrims, which are
    // legitimately CSS.
    const cssObjects = [];
    for (const e of all) {
      if (!/^(DIV|SECTION|FIGURE|ASIDE|SPAN)$/.test(e.tagName)) continue;
      const g = abs(e);
      const areaPct = (g.w * g.h) / (vw * vh) * 100;
      if (areaPct < 8 || areaPct > 95) continue;
      if (e.textContent.trim().length > 40) continue;
      if (e.querySelector('img,video,picture,canvas,svg')) continue;

      const cs = getComputedStyle(e);
      const bg = cs.backgroundImage || 'none';
      const hasGradient = /gradient/.test(bg);
      const isTexture = /repeating-/.test(bg);
      // all colour stops translucent => scrim/overlay, not a painted body
      const stops = bg.match(/rgba?\([^)]*\)/g) || [];
      const allTranslucent = stops.length > 0 && stops.every(s => {
        const m = /rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/.exec(s);
        return m ? parseFloat(m[1]) < 1 : false;
      });
      const thickBorder = parseFloat(cs.borderTopWidth) >= 6 || parseFloat(cs.borderLeftWidth) >= 6;
      const painted = (hasGradient && !isTexture && !allTranslucent) || thickBorder;
      if (!painted) continue;

      cssObjects.push({
        tag: e.tagName, cls: (e.className || '').toString().slice(0, 52),
        areaPct: Math.round(areaPct), children: e.querySelectorAll('*').length,
        why: thickBorder ? `border ${cs.borderTopWidth}` : 'opaque gradient body',
      });
    }

    // ---- placeholders that were never replaced --------------------------------
    // The failure this catches: a build shipped `<div data-plate="placeholder">`
    // with a comment saying "replace this when the plate exists". The plate never
    // arrived, nobody noticed, and the page shipped with a CSS-drawn stand-in for
    // a photograph. A placeholder that announces itself should not be able to hide.
    const PLACEHOLDER_RE = /placeholder|fallback|\bstub\b|\bfpo\b|coming-soon|temp-asset/i;
    const TODO_RE = /\bTODO\b/;                          // capitals only: `todo` is a real feature name
    const placeholders = [];
    for (const e of all) {
      const g = abs(e);
      if (g.w * g.h < vw * vh * 0.02) continue;          // ignore trivia
      const cls = (e.className || '').toString();
      // Only class, id and data-* count. `placeholder` is a legitimate native
      // attribute on form controls and is not a stand-in for a missing asset.
      const attrs = [...e.attributes]
        .filter(a => a.name === 'id' || a.name.startsWith('data-'))
        .map(a => `${a.name}=${a.value}`).join(' ');
      if (!PLACEHOLDER_RE.test(cls + ' ' + attrs) && !TODO_RE.test(cls + ' ' + attrs)) continue;
      placeholders.push({
        tag: e.tagName,
        cls: cls.slice(0, 48),
        marker: (PLACEHOLDER_RE.exec(cls) || PLACEHOLDER_RE.exec(attrs) || [''])[0],
        areaPct: Math.round((g.w * g.h) / (vw * vh) * 100),
      });
    }

    // ---- measure (WCAG 1.4.8) -------------------------------------------------
    // The one content rule with a formal standard behind it, and the only one
    // this file never checked. Measured off the RENDERED line boxes, not the
    // container: a 900px-wide column whose text wraps at 60ch is fine, and a
    // 400px column set in 11px type is not.
    const chCtx = document.createElement('canvas').getContext('2d');
    const chOf = cs => {
      chCtx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      return chCtx.measureText('0').width || parseFloat(cs.fontSize) * 0.5;
    };
    // Rects come back per inline fragment, so a paragraph containing a link
    // yields several per line. Band them by top edge and take each line's extent.
    const lineWidths = el => {
      const rg = document.createRange(); rg.selectNodeContents(el);
      const bands = {};
      for (const q of rg.getClientRects()) {
        if (q.width < 1 || q.height < 1) continue;
        const k = Math.round(q.top / 2);
        const bd = bands[k] || (bands[k] = { l: q.left, r: q.right });
        bd.l = Math.min(bd.l, q.left); bd.r = Math.max(bd.r, q.right);
      }
      return Object.values(bands).map(b => b.r - b.l);
    };
    const measures = [];
    for (const e of leaves) {
      if (e.textContent.trim().length < 200) continue;     // a label has no measure
      const cs = getComputedStyle(e);
      const ws = lineWidths(e);
      if (ws.length < 2) continue;                         // one line — not wrapped copy
      ws.sort((a, b) => b - a);
      measures.push({
        ch: Math.round(ws[0] / chOf(cs)),
        px: Math.round(ws[0]), font: Math.round(parseFloat(cs.fontSize)),
        text: e.textContent.trim().slice(0, 40),
      });
    }
    measures.sort((a, b) => b.ch - a.ch);

    // ---- copy budgets ---------------------------------------------------------
    const wordsIn = e => (e.value || e.textContent || '').trim().split(/\s+/).filter(Boolean).length;
    const longHeads = [...document.querySelectorAll('h1,h2,h3')].filter(visible)
      .map(e => ({ tag: e.tagName, words: wordsIn(e), text: e.textContent.trim().slice(0, 40) }))
      .filter(x => x.words > T.headlineMaxWords);
    const longLabels = [...document.querySelectorAll('button,[role="button"],input[type=submit],.btn,.button')]
      .filter(visible)
      .map(e => ({ words: wordsIn(e), text: (e.value || e.textContent || '').trim().slice(0, 32) }))
      .filter(x => x.words > T.buttonLabelMaxWords);

    // ---- targets under the WCAG floor, not merely under the comfort bar -------
    // 2.5.8 exempts a target that is inline in a sentence, so an anchor whose
    // parent carries substantially more text than the anchor does is skipped.
    const undersized = [...document.querySelectorAll('a,button,[role="button"],input,select')].filter(visible)
      .filter(e => {
        // A link is exempt only if it sits INSIDE a sentence. The precise test
        // is whether its parent holds loose text of its own: `<p>see <a>this</a>
        // page</p>` does, `<nav><a>..</a><a>..</a></nav>` does not. Comparing
        // parent text length instead exempts every nav bar, which is wrong.
        if (e.tagName !== 'A' || !e.parentElement) return true;
        if (!getComputedStyle(e).display.startsWith('inline')) return true;
        return ![...e.parentElement.childNodes]
          .some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
      })
      .map(e => { const g = abs(e); return { tag: e.tagName, w: Math.round(g.w), h: Math.round(g.h), text: (e.textContent || '').trim().slice(0, 24) }; })
      .filter(t => t.h < T.targetSizeMinPx || t.w < T.targetSizeMinPx);

    // ---- ui rules: gaps, icons, accent (notes/ui-rules.md) --------------------
    const DATA = 'svg,canvas,table,[role="img"],[data-viz]';
    const inData = e => !!e.closest(DATA);
    const px = v => Math.round((parseFloat(v) || 0) * 2) / 2;
    const gapUse = {};
    const noteGap = (v, e) => {
      if (v < 2) return;                                   // a hairline gap is a divider
      const u = gapUse[v] || (gapUse[v] = { px: v, n: 0, at: '' });
      u.n++; u.at = u.at || (e.tagName.toLowerCase() + (e.className && e.className.toString ? '.' + e.className.toString().split(' ')[0] : ''));
    };
    for (const e of [document.body, ...all]) {
      if (inData(e) || e.closest('button,a,input,select,textarea,label,p')) continue;
      const kids = [...e.children].filter(k => visible(k) && !/^(absolute|fixed)$/.test(getComputedStyle(k).position) && getComputedStyle(k).display !== 'inline');
      if (kids.length < 2) continue;
      const cs = getComputedStyle(e);
      const flex = cs.display.includes('flex'), grid = cs.display.includes('grid');
      if (flex || grid) { if (cs.columnGap !== 'normal') noteGap(px(cs.columnGap), e); }
      // vertical gaps come off the rendered boxes, so margins count as much as `gap`
      if (/space-|evenly/.test(flex && cs.flexDirection.startsWith('column') ? cs.justifyContent : grid ? cs.alignContent : '')) continue;
      if (flex && !cs.flexDirection.startsWith('column')) continue;
      const tops = [...new Map(kids.map(k => { const r = k.getBoundingClientRect(); return [Math.round(r.top), r]; })).values()].sort((a, b) => a.top - b.top);
      for (let i = 1; i < tops.length; i++) {
        const rowBottom = Math.max(...kids.map(k => k.getBoundingClientRect()).filter(r => r.top < tops[i].top - 1).map(r => r.bottom));
        noteGap(Math.round((tops[i].top - rowBottom) * 2) / 2, e);
      }
    }
    const gaps = Object.values(gapUse).sort((a, b) => b.n - a.n);

    const strokes = {}, iconSets = {};
    for (const i of document.querySelectorAll('svg')) {
      const r = i.getBoundingClientRect();
      if (!visible(i) || r.width > 40 || r.height > 40 || i.closest('[data-viz],[role="img"][data-viz]')) continue;
      const c = (i.getAttribute('class') || '') + ' ' + (i.getAttribute('data-slot') || '');
      const set = /\blucide\b/.test(c) ? 'lucide' : /tabler-icon/.test(c) ? 'tabler' : /iconoir/.test(c) ? 'iconoir' : /\bph\b|phosphor/.test(c) ? 'phosphor' : /heroicon/.test(c) ? 'heroicons' : null;
      if (set) iconSets[set] = (iconSets[set] || 0) + 1;
      const shape = [...i.querySelectorAll('path,line,circle,rect,polyline,polygon,ellipse')].find(p => getComputedStyle(p).stroke !== 'none');
      if (!shape) continue;                                // a filled icon has no stroke to compare
      const vb = i.viewBox.baseVal, k = vb && vb.width ? r.width / vb.width : 1;
      const w = (Math.round(parseFloat(getComputedStyle(shape).strokeWidth) * k * 4) / 4).toFixed(2);
      strokes[w] = (strokes[w] || 0) + 1;
    }

    // accent: saturated colour on chrome in the first screen. Data graphics do not count.
    const sat = c => {
      const x = document.createElement('canvas'); x.width = x.height = 1;
      const g = x.getContext('2d', { willReadFrequently: true }); g.fillStyle = c; g.fillRect(0, 0, 1, 1);
      const [r, gg, b, a] = g.getImageData(0, 0, 1, 1).data;
      return a > 100 && Math.max(r, gg, b) - Math.min(r, gg, b) > 70;
    };
    const seenSat = {}, isSat = c => seenSat[c] ?? (seenSat[c] = sat(c));
    const accents = [];
    for (const e of all) {
      const g = abs(e);
      if (g.t >= vh || inData(e) || e.closest('[data-status]') || accents.some(a => a.el.contains(e))) continue;
      const cs = getComputedStyle(e), own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
      const why = isSat(cs.backgroundColor) ? 'fill' : own && isSat(cs.color) ? 'text' : null;
      if (why) accents.push({ el: e, why, text: (e.textContent || '').trim().slice(0, 24), tag: e.tagName });
    }
    const ui = { gaps, strokes, iconSets, accents: accents.map(({ el, ...a }) => a) };

    // ---- hero -----------------------------------------------------------------
    const heroChars = slices[0]?.chars ?? 0;
    const h1 = document.querySelector('h1');

    return {
      vw, vh, H, viewports: +(H / vh).toFixed(1),
      slices, gutter, bleeders, asym,
      overflowX, overflowers, tiny, targets: targets.slice(0, 10), targetCount: targets.length,
      timelines: tl, animationKinds: kinds, animationTotal: anims.length, sticky, pinned, grounds,
      ui, heroChars, h1Words: h1 ? h1.textContent.trim().split(/\s+/).length : null,
      measures: measures.slice(0, 6), measureMax: measures[0]?.ch ?? null, measureCount: measures.length,
      longHeads: longHeads.slice(0, 6), longHeadCount: longHeads.length,
      longLabels: longLabels.slice(0, 6), longLabelCount: longLabels.length,
      undersized: undersized.slice(0, 8), undersizedCount: undersized.length,
      rasters, bgImages, inlineSvg, cssObjects: cssObjects.slice(0, 8), cssObjectCount: cssObjects.length,
      placeholders: placeholders.slice(0, 8), placeholderCount: placeholders.length,
      naturalSizes: [...document.querySelectorAll('img')].map(i => ({
        src: (i.currentSrc || i.src || '').split('/').pop().split('?')[0],
        natural: i.naturalWidth, rendered: Math.round(i.getBoundingClientRect().width),
      })).filter(x => x.natural > 0 && x.rendered > 0),
    };
  }, T);
}

// ── run ──────────────────────────────────────────────────────────────────────
const browser = await chromium.launch();
const report = { url, lane, generatedAt: new Date().toISOString(), widths: {}, findings: [] };
const add = (level, area, msg, data) => report.findings.push({ level, area, msg, ...(data ? { data } : {}) });

for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: viewportHeight(w) } });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
  await page.waitForTimeout(settle);
  await strip(page);
  const m = await measure(page);
  report.widths[w] = m;

  const at = `@${w}px`;
  if (m.overflowX > 1) add('FAIL', 'responsive', `horizontal overflow of ${m.overflowX}px ${at}`, m.overflowers);
  if (m.bleeders.length) add('FAIL', 'gutter', `${m.bleeders.length} element(s) flush to the viewport edge while the page gutter is ${m.gutter}px ${at}`, m.bleeders.slice(0, 5));
  if (m.asym.length) add('WARN', 'gutter', `${m.asym.length} element(s) with right gutter far below the ${m.gutter}px left gutter ${at}`, m.asym.slice(0, 5));
  const smallest = Math.min(...m.tiny.map(t => t.px), Infinity);
  if (smallest < T.absoluteMinFontPx) add('FAIL', 'type', `text rendering at ${smallest.toFixed(1)}px ${at} — unreadable, almost always a vw/cqw unit with no floor`, m.tiny);
  else if (m.tiny.length) add('WARN', 'type', `${m.tiny.length} text node(s) under ${T.minFontPx}px ${at}`, m.tiny);
  if (w <= 768 && m.targetCount) add('WARN', 'targets', `${m.targetCount} tap target(s) under ${T.minTapPx}px ${at}`, m.targets);

  await ctx.close();
}

// ── cross-breakpoint: does the page explode on small screens? ────────────────
{
  const vps = Object.entries(report.widths).map(([w, m]) => [Number(w), m.viewports]).sort((a, b) => a[0] - b[0]);
  const smallest = vps[0], largest = vps[vps.length - 1];
  add('INFO', 'responsive', `page length by width — ${vps.map(([w, v]) => `${w}px:${v}vp`).join('  ')}`);
  if (smallest && largest && smallest[1] > largest[1] * T.mobileLengthMultiplierMax) {
    add('FAIL', 'responsive',
      `page is ${smallest[1]} viewports at ${smallest[0]}px vs ${largest[1]} at ${largest[0]}px ` +
      `(${(smallest[1] / largest[1]).toFixed(1)}× — ceiling ${T.mobileLengthMultiplierMax}×). ` +
      `Desktop columns are stacking instead of recomposing.`);
  }
}

// density / motion judged at the primary desktop width
const ctx = await browser.newContext({ viewport: { width: primary, height: viewportHeight(primary) } });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(settle);
report.strippedNodes = await strip(page);
if (report.strippedNodes)
  add('INFO', 'scope', `${report.strippedNodes} [data-audit-ignore] subtree(s) removed before measuring — page scaffolding, not the design`);
const m = await measure(page);
report.primary = m;

const dead = m.slices.filter(s => s.chars < T.deadViewportChars && s.mediaPct < T.deadMediaAreaPct);
const heavy = m.slices.filter(s => s.chars > T.charsPerViewportMax);
const charsSorted = m.slices.map(s => s.chars).sort((a, b) => a - b);
const median = charsSorted[Math.floor(charsSorted.length / 2)] ?? 0;

if (marketing && m.viewports > T.maxPageViewports) add('WARN', 'length', `page is ${m.viewports} viewports tall (soft ceiling ${T.maxPageViewports})`);
if (marketing && dead.length > T.maxDeadViewports) add('FAIL', 'density', `${dead.length} dead viewport(s) — under ${T.deadViewportChars} chars and under ${T.deadMediaAreaPct}% media`, dead.map(d => `vp ${d.i}: ${d.chars} chars, ${d.mediaPct}% media`));
// A wall of text and a dense list are different problems. One 500-char paragraph
// is unreadable; eight 80-char spec items in the same viewport are scannable and
// fine. FAIL on an oversized single block; only WARN on a high viewport total.
const walls = m.slices.filter(s => s.largestBlock > T.largestBlockMax);
if (marketing && walls.length) add('FAIL', 'density',
  `${walls.length} viewport(s) with a single text block over ${T.largestBlockMax} chars — aim for ≤25 words per sub-paragraph`,
  walls.map(h => `vp ${h.i}: largest block ${h.largestBlock} chars`));
const denseOnly = heavy.filter(h => h.largestBlock <= T.largestBlockMax);
if (marketing && denseOnly.length) add('WARN', 'density',
  `${denseOnly.length} dense viewport(s) over ${T.charsPerViewportMax} chars, but no single block is oversized — a list, not a wall. Check it scans.`,
  denseOnly.map(h => `vp ${h.i}: ${h.chars} chars across ${h.blocks} blocks, largest ${h.largestBlock}`));
add('INFO', 'density', `median ${median} chars/viewport (warn above ${T.charsPerViewportWarn}), max ${Math.max(...charsSorted)}`);

const tlEntries = Object.entries(m.timelines);
const tlTotal = tlEntries.reduce((s, [, n]) => s + n, 0);
if (tlTotal) {
  const [topName, topN] = tlEntries.sort((a, b) => b[1] - a[1])[0];
  if (topN / tlTotal > T.techniqueMaxShare && tlTotal > 20)
    add('WARN', 'motion', `${topN}/${tlTotal} scroll-animated elements run the same keyframe (${topName}) — monotone`, m.timelines);
}
add('INFO', 'motion', `${m.animationTotal} animations · timelines ${JSON.stringify(m.animationKinds)} · sticky ${m.sticky}`);

// ── composition: grounds and staging ──────────────────────────────────────────
// research/composition/grounds-and-rhythm.md and pinning-and-staging.md
add('INFO', 'composition', `${m.grounds} ground(s) · ${m.pinned} pinned element(s)`);
if (marketing && m.viewports > 4 && m.grounds === 0)
  add('FAIL', 'composition',
    `0 full-width ground changes across ${m.viewports} viewports — nothing reads as a section, ` +
    `so spacing reads as emptiness. Professional range is 1-10; see research/composition/grounds-and-rhythm.md`);
else if (marketing && m.viewports > 8 && m.grounds === 1)
  add('WARN', 'composition',
    `only 1 ground across ${m.viewports} viewports — the page has no punctuation`);
if (marketing && m.viewports > 10 && m.pinned < 6)
  add('WARN', 'composition',
    `${m.pinned} pinned element(s) on a ${m.viewports}-viewport page — content scrolls past ` +
    `rather than being staged. The experience genre runs 16-32; see pinning-and-staging.md`);
if (m.h1Words && m.h1Words > T.headlineMaxWords)
  add('WARN', 'copy', `h1 is ${m.h1Words} words (wants ≤${T.headlineMaxWords})`);
if (marketing && m.longHeadCount)
  add('WARN', 'copy', `${m.longHeadCount} heading(s) over ${T.headlineMaxWords} words`, m.longHeads.map(h => `${h.tag} ${h.words}w — "${h.text}"`));
if (m.longLabelCount)
  add('WARN', 'copy', `${m.longLabelCount} button label(s) over ${T.buttonLabelMaxWords} words`, m.longLabels.map(l => `${l.words}w — "${l.text}"`));

// ── measure — WCAG 1.4.8 ─────────────────────────────────────────────────
if (!m.measureCount) {
  add('INFO', 'measure', `no wrapped body block over 200 chars — nothing to measure`);
} else {
  const over = m.measures.filter(x => x.ch > T.measureCeilingCh);
  if (over.length) add('FAIL', 'measure',
    `${over.length} body block(s) set past ${T.measureCeilingCh}ch — WCAG 1.4.8 is a ceiling, not a preference`,
    over.map(x => `${x.ch}ch at ${x.font}px (${x.px}px wide) — "${x.text}"`));
  const wide = m.measures.filter(x => x.ch > T.measureMaxCh && x.ch <= T.measureCeilingCh);
  if (wide.length) add('WARN', 'measure',
    `${wide.length} body block(s) wider than ${T.measureMaxCh}ch`,
    wide.map(x => `${x.ch}ch at ${x.font}px — "${x.text}"`));
  const narrow = m.measures.filter(x => x.ch < T.measureMinCh);
  if (narrow.length) add('WARN', 'measure',
    `${narrow.length} body block(s) narrower than ${T.measureMinCh}ch — short lines break the eye's return sweep`,
    narrow.map(x => `${x.ch}ch at ${x.font}px — "${x.text}"`));
  add('INFO', 'measure', `longest line ${m.measureMax}ch across ${m.measureCount} block(s) · target ${T.measureMinCh}-${T.measureMaxCh}ch · WCAG ceiling ${T.measureCeilingCh}ch`);
}
if (m.undersizedCount) add('FAIL', 'targets',
  `${m.undersizedCount} target(s) under ${T.targetSizeMinPx}px at ${primary}px — WCAG 2.5.8 minimum (inline links exempt)`,
  m.undersized.map(t => `${t.tag} ${t.w}x${t.h} — "${t.text}"`));

// ── ui rules (notes/ui-rules.md): dashboards and app screens only ─────────────
if (!marketing) {
  const { gaps, strokes, iconSets, accents } = m.ui;
  const show = g => `${g.px}px ×${g.n} — first at ${g.at}`;
  const offGrid = gaps.filter(g => g.px % T.gapGridPx !== 0);
  const offScale = gaps.filter(g => g.px % T.gapGridPx === 0 && g.px < 64 && !T.gapScale.includes(g.px));
  if (offGrid.length) add(offGrid.length >= T.offGridValuesFail ? 'FAIL' : 'WARN', 'spacing',
    `${offGrid.length} gap size(s) off the ${T.gapGridPx}px grid`, offGrid.map(show));
  if (offScale.length) add('WARN', 'spacing', `${offScale.length} gap size(s) not on the scale ${T.gapScale.join('/')}`, offScale.map(show));
  add('INFO', 'spacing', `${gaps.length} distinct gap size(s): ${gaps.slice(0, 10).map(g => g.px).join(', ') || 'none'}`);
  if (Object.keys(iconSets).length > 1) add('FAIL', 'icons', `${Object.keys(iconSets).length} icon sets mixed — one set per product`, [iconSets]);
  if (Object.keys(strokes).length > 1) add('WARN', 'icons', `${Object.keys(strokes).length} icon stroke widths — pick one`, Object.entries(strokes).map(([w, n]) => `${w}px ×${n}`));
  if (accents.length > T.accentMax) add('WARN', 'accent', `${accents.length} accent-coloured elements on the first screen (aim for ≤${T.accentMax}; mark real status colours with data-status, charts with data-viz)`, accents.map(a => `${a.tag} ${a.why} — "${a.text}"`));
  else add('INFO', 'accent', `${accents.length} accent-coloured element(s) on the first screen`);
}

// ── assets: did anything get hand-drawn in CSS that wanted to be a photograph? ──
add('INFO', 'assets', `${m.rasters} raster element(s) · ${m.bgImages} css background image(s) · ${m.inlineSvg} inline svg`);
if (m.cssObjectCount) {
  // WARN, not FAIL: a large opaque-gradient box is *either* a physical object
  // that should have been a photograph, *or* a legitimate decorative backdrop.
  // CSS cannot tell those apart, and pretending otherwise produces false
  // positives (verified: a parallax backdrop trips it). The verdict lives in
  // the --plan check below, which is deterministic. This is a prompt to look.
  add('WARN', 'assets',
    `${m.cssObjectCount} CSS-object candidate(s) — large, text-free, image-free elements painted as solid bodies. ` +
    `If any of these is a real thing (a device, a room, a product) it should be a real image. ` +
    `If it is a backdrop, ignore this.`,
    m.cssObjects.map(o => `${o.tag}.${o.cls || '(no class)'} — ${o.areaPct}% of viewport, ${o.children} children, ${o.why}`));
}
if (marketing && m.rasters + m.bgImages === 0)
  add('WARN', 'assets', `page places zero image assets — confirm the brief really names nothing physical`);

// placeholders that announced themselves and were never replaced
if (m.placeholderCount) {
  add('FAIL', 'assets',
    `${m.placeholderCount} unreplaced placeholder(s) still rendering. A stand-in that names itself must not ship.`,
    m.placeholders.map(p => `${p.tag}.${p.cls || '(no class)'} — marker "${p.marker}", ${p.areaPct}% of viewport`));
}

// an image upscaled past its source resolution looks worse than the CSS it replaced
const upscaled = (m.naturalSizes || []).filter(i => i.rendered > i.natural * 1.15);
if (upscaled.length) {
  add('WARN', 'assets',
    `${upscaled.length} image(s) rendering larger than their source — soft on screen`,
    upscaled.map(i => `${i.src}: ${i.natural}px source rendered at ${i.rendered}px (${(i.rendered / i.natural).toFixed(2)}×)`));
}

// declared asset plan honoured?
const planPath = flag('plan', null);
if (planPath) {
  try {
    const plan = JSON.parse(readFileSync(planPath, 'utf8'));
    const declared = plan.assets ?? [];
    const srcs = await page.evaluate(() => {
      const out = new Set();
      document.querySelectorAll('img,video,source,picture').forEach(e => { if (e.src || e.srcset) out.add((e.src || e.srcset).split('?')[0]); });
      document.querySelectorAll('*').forEach(e => { const m = /url\("?([^")]+)"?\)/.exec(getComputedStyle(e).backgroundImage); if (m) out.add(m[1].split('?')[0]); });
      return [...out];
    });
    report.assetPlan = { declared: declared.length, found: srcs.length };
    const missing = declared.filter(a => a.path && !srcs.some(s => s.includes(a.path.split('/').pop())));
    if (missing.length) add('FAIL', 'assets', `${missing.length} declared asset(s) never placed on the page`, missing.map(a => `${a.id} → ${a.path}`));
    else if (declared.length) add('INFO', 'assets', `all ${declared.length} declared asset(s) present`);
  } catch (e) { add('WARN', 'assets', `could not read asset plan at ${planPath}: ${e.message}`); }
}

// reduced-motion honoured?
const rmCtx = await browser.newContext({ viewport: { width: primary, height: viewportHeight(primary) }, reducedMotion: 'reduce' });
const rmPage = await rmCtx.newPage();
await rmPage.goto(url, { waitUntil: 'networkidle' }).catch(() => rmPage.goto(url));
await rmPage.waitForTimeout(settle);
await strip(rmPage);
const rmCount = await rmPage.evaluate(() => document.getAnimations().length);
report.reducedMotionAnimations = rmCount;
if (m.animationTotal > 0 && rmCount >= m.animationTotal * 0.9)
  add('FAIL', 'a11y', `prefers-reduced-motion barely changes anything: ${m.animationTotal} → ${rmCount} animations`);
else
  add('INFO', 'a11y', `prefers-reduced-motion: ${m.animationTotal} → ${rmCount} animations`);
await rmCtx.close();

await ctx.close();
await browser.close();

// ── output ───────────────────────────────────────────────────────────────────
const C = { FAIL: '\x1b[31m', WARN: '\x1b[33m', INFO: '\x1b[36m', off: '\x1b[0m', dim: '\x1b[2m' };
const counts = { FAIL: 0, WARN: 0, INFO: 0 };
console.log(`\n  audit  ${url}  ·  lane: ${lane}`);
console.log(`  ${m.viewports} viewports · ${m.vw}×${m.vh} · gutter ${m.gutter}px\n`);
for (const f of report.findings) {
  counts[f.level]++;
  console.log(`  ${C[f.level]}${f.level.padEnd(4)}${C.off}  ${C.dim}${(f.area + ' ').padEnd(12)}${C.off}${f.msg}`);
  if (f.data) for (const d of (Array.isArray(f.data) ? f.data : [f.data]).slice(0, 5))
    console.log(`        ${C.dim}${typeof d === 'string' ? d : JSON.stringify(d)}${C.off}`);
}
console.log(`\n  ${counts.FAIL} fail · ${counts.WARN} warn\n`);
if (jsonOut) { writeFileSync(jsonOut, JSON.stringify(report, null, 2)); console.log(`  wrote ${jsonOut}\n`); }
process.exit(counts.FAIL > 0 ? 1 : 0);
