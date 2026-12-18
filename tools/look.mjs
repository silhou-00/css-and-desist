#!/usr/bin/env node
/**
 * look.mjs — screenshot a built page so the agent can actually SEE it.
 *
 * audit.mjs measures. This one looks. A page can pass every mechanical check
 * and still be ugly: numbers catch broken, eyes catch bad. The design agent has
 * Bash and Read, so it can run this and then Read the PNGs — no new tool needed,
 * it just was never told to.
 *
 *   node tools/look.mjs http://localhost:5173
 *   node tools/look.mjs http://localhost:5173 --shots 6 --width 1440
 *   node tools/look.mjs http://localhost:5173 --mobile        # 390px too
 *   node tools/look.mjs http://localhost:5173 --blur          # blur test: three flat zones, or confetti?
 *   node tools/look.mjs http://localhost:5173 --out output/<product>/shots/<run>
 *
 * Then Read every path it prints. Looking at them is the point; running it is not.
 */

import { createRequire } from 'node:module';
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let chromium;
try { ({ chromium } = createRequire(path.join(HERE, 'package.json'))('playwright')); }
catch {
  try { ({ chromium } = await import('playwright')); }
  catch {
    try { ({ chromium } = createRequire(path.join(process.cwd(), 'package.json'))('playwright')); }
    catch {
      console.error('Cannot resolve `playwright`. From design-maxxing: npm install && npx playwright install chromium');
      process.exit(2);
    }
  }
}

const argv = process.argv.slice(2);
const url = argv.find(a => !a.startsWith('--'));
const flag = (n, d) => { const i = argv.indexOf(`--${n}`); return i === -1 ? d : (argv[i + 1] ?? d); };
const has  = n => argv.includes(`--${n}`);
if (!url) {
  console.error('usage: node look.mjs <url> [--shots N] [--width px] [--mobile] [--blur] [--out dir] [--settle ms]');
  process.exit(2);
}

const shots  = Number(flag('shots', 4));
const width  = Number(flag('width', 1440));
const settle = Number(flag('settle', 3500));
const scratch = path.join(HERE, '..', '.look');
const outDir = path.resolve(flag('out', scratch));

const heightFor = w => w <= 430 ? 844 : w <= 820 ? 1024 : w <= 1440 ? 900 : 1080;

// only our own scratch folder is ever emptied; a folder passed with --out is added to
if (outDir === path.resolve(scratch) && existsSync(outDir)) rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const paths = [];

async function shoot(w, label) {
  const ctx = await browser.newContext({ viewport: { width: w, height: heightFor(w) } });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
  await page.waitForTimeout(settle);

  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const n = max < 40 ? 1 : shots;

  for (let i = 0; i < n; i++) {
    const frac = n === 1 ? 0 : i / (n - 1);
    await page.evaluate(y => window.scrollTo(0, y), Math.round(max * frac));
    // let scroll-linked work settle; a scrubbed page needs more than a paint
    await page.waitForTimeout(900);
    const pct = Math.round(frac * 100);
    const file = path.join(outDir, `${label}-${String(pct).padStart(3, '0')}.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 72 });
    paths.push({ file, label, pct });
  }
  if (has('blur')) {
    await page.evaluate(() => { scrollTo(0, 0); document.documentElement.style.filter = 'blur(14px)'; });
    await page.waitForTimeout(300);
    const file = path.join(outDir, `${label}-blur.jpg`);
    await page.screenshot({ path: file, type: 'jpeg', quality: 72 });
    await page.evaluate(() => { document.documentElement.style.filter = ''; });
    paths.push({ file, label: label + ' blur', pct: 0 });
  }
  const vp = await page.evaluate(() => +(document.documentElement.scrollHeight / innerHeight).toFixed(1));
  await ctx.close();
  return vp;
}

const vpDesktop = await shoot(width, `d${width}`);
let vpMobile = null;
if (has('mobile')) vpMobile = await shoot(390, 'm390');

await browser.close();

console.log(`\n  ${url}`);
console.log(`  ${vpDesktop} viewports at ${width}px${vpMobile ? ` · ${vpMobile} at 390px` : ''}\n`);
paths.forEach(p => console.log(`  ${p.label}  ${String(p.pct).padStart(3)}%   ${p.file}`));
console.log(`
  Now READ every file above — that is the whole point of this script.
  Ask of each frame, in order:
    1. Does anything read as a SECTION here, or is it content floating in a field?
       (audit.mjs gives you the ground count as a number)
    2. Is anything being HELD and transformed, or does it all just scroll past?
    3. Would a designer ship this frame?
    4. In a blur frame: three flat zones (background, panels, one accent), or confetti?
  A page that passes every audit check can still fail all of these.
`);
