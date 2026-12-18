#!/usr/bin/env node
/**
 * sync.mjs — fetch the pinned skills, and install a lane's skills into a product repo.
 *
 *   node sync.mjs                               fetch everything in sources.json into vendor/
 *   node sync.mjs --list                        every skill and the SKILL.md path to open
 *   node sync.mjs --outdated                    compare each pin with upstream
 *   node sync.mjs --install <lane|skill> <repo> [--dry-run] [--force]
 *
 * vendor/ is gitignored and never edited: a changed file is restored on the next sync.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const VENDOR = join(ROOT, 'vendor');
const { sources, lanes } = JSON.parse(readFileSync(join(ROOT, 'sources.json'), 'utf8'));
const args = process.argv.slice(2);
const has = f => args.includes(`--${f}`);
const die = msg => { console.error(`error: ${msg}`); process.exit(1); };

function git(cwd, ...a) {
  const r = spawnSync('git', a, { cwd, encoding: 'utf8', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${(r.stderr || r.error?.message || '').trim()}`);
  return r.stdout.trim();
}

/** name -> { source, dir } for every skill present in vendor/ */
function skillIndex() {
  const out = {};
  for (const [id, s] of Object.entries(sources)) {
    const base = join(VENDOR, id);
    for (const [name, p] of Object.entries(s.skills ?? {})) out[name] = { source: id, dir: join(base, p) };
    if (s.skillsDir && existsSync(join(base, s.skillsDir)))
      for (const name of readdirSync(join(base, s.skillsDir))) {
        const dir = join(base, s.skillsDir, name);
        if (existsSync(join(dir, 'SKILL.md'))) out[name] = { source: id, dir };
      }
  }
  return out;
}

function sync() {
  let failed = 0;
  for (const [id, s] of Object.entries(sources)) {
    const dir = join(VENDOR, id);
    try {
      if (!/^[0-9a-f]{40}$/.test(s.commit)) throw new Error('commit must be a full 40-character SHA');
      if (!existsSync(join(dir, '.git'))) {
        mkdirSync(dir, { recursive: true });
        git(dir, 'init', '-q');
        git(dir, 'remote', 'add', 'origin', s.repo);
      }
      // own settings, so a global autocrlf or symlink setting cannot change the files
      git(dir, 'config', 'core.autocrlf', 'false');
      git(dir, 'config', 'core.symlinks', 'false');
      git(dir, 'config', 'core.longpaths', 'true');
      git(dir, 'remote', 'set-url', 'origin', s.repo);
      let head = '';
      try { head = git(dir, 'rev-parse', '--verify', '-q', 'HEAD'); } catch { /* nothing checked out yet */ }
      if (head !== s.commit) git(dir, 'fetch', '-q', '--depth', '1', 'origin', s.commit);
      git(dir, 'checkout', '-q', '--force', '--detach', s.commit);
      for (const p of [...Object.values(s.skills ?? {}), s.skillsDir].filter(Boolean))
        if (!existsSync(join(dir, p))) throw new Error(`path not found at this commit: ${p}`);
      console.log(`ok    ${id.padEnd(24)} ${s.commit.slice(0, 7)}${head === s.commit ? '' : '  (fetched)'}`);
    } catch (e) { failed++; console.error(`FAIL  ${id.padEnd(24)} ${e.message}`); }
  }
  if (!failed) for (const [lane, names] of Object.entries(lanes))
    for (const n of names) if (!skillIndex()[n]) { failed++; console.error(`FAIL  lane ${lane}: no skill named ${n}`); }
  process.exit(failed ? 1 : 0);
}

function outdated() {
  for (const [id, s] of Object.entries(sources)) {
    try {
      const head = git(ROOT, 'ls-remote', s.repo, 'HEAD').split(/\s/)[0];
      console.log(`${head === s.commit ? 'current ' : 'newer   '} ${id.padEnd(24)} pinned ${s.commit.slice(0, 7)} · upstream ${head.slice(0, 7)}`);
    } catch (e) { console.log(`unknown  ${id.padEnd(24)} ${e.message}`); }
  }
}

const MARK = '.studio-pin';
function install() {
  const [what, repo] = args.slice(args.indexOf('--install') + 1).filter(a => !a.startsWith('--'));
  if (!what || !repo) die('usage: node sync.mjs --install <lane|skill> <repo> [--dry-run] [--force]');
  const target = resolve(repo);
  if (!existsSync(target)) die(`no such folder: ${target}`);
  if (target === ROOT) die('install into a product repo, not into design-maxxing');
  const index = skillIndex(), names = lanes[what] ?? [what], dry = has('dry-run');
  for (const n of names) if (!index[n] || !existsSync(join(index[n].dir, 'SKILL.md'))) die(`skill "${n}" is not in vendor/ — run: node sync.mjs`);

  // decide everything first, so a refusal leaves the repo untouched
  const jobs = names.map(n => {
    const dest = join(target, '.claude', 'skills', n), commit = sources[index[n].source].commit;
    const pin = existsSync(join(dest, MARK)) ? readFileSync(join(dest, MARK), 'utf8').trim() : null;
    if (existsSync(dest) && !pin && !has('force')) die(`${dest} exists and was not installed by this script. Nothing was changed. Check it, then pass --force to replace it.`);
    return { n, dest, commit, pin, src: index[n].dir };
  });
  for (const j of jobs) {
    if (j.pin === j.commit && !has('force')) { console.log(`same      ${j.n} ${j.commit.slice(0, 7)}`); continue; }
    console.log(`${existsSync(j.dest) ? 'replace  ' : 'install  '} ${j.n} ${j.commit.slice(0, 7)} -> ${relative(target, j.dest)}`);
    if (dry) continue;
    rmSync(j.dest, { recursive: true, force: true });
    cpSync(j.src, j.dest, { recursive: true });
    writeFileSync(join(j.dest, MARK), j.commit + '\n');
  }
  // the tools' scratch folders: reported, never written, because .gitignore is the product repo's file
  const scratch = { 'design-taste-frontend': ['.taste-skill/'], impeccable: ['.impeccable/build/', '.impeccable/mocks/', '.impeccable/questions/'] };
  const missing = names.flatMap(n => scratch[n] ?? []).filter(p => spawnSync('git', ['check-ignore', '-q', p + 'x'], { cwd: target }).status === 1);
  if (missing.length) console.log(`\nNot ignored yet in this repo's .gitignore:\n${missing.map(m => '  ' + m).join('\n')}`);
  if (dry) console.log('\nDry run, nothing written.');
}

if (has('list')) {
  for (const [n, s] of Object.entries(skillIndex()).sort()) console.log(`${n.padEnd(30)} ${relative(ROOT, join(s.dir, 'SKILL.md')).replaceAll('\\', '/')}`);
  console.log(`\nlanes: ${Object.entries(lanes).map(([l, s]) => `${l} = ${s.join(' + ')}`).join(' · ')}`);
} else if (has('outdated')) outdated();
else if (has('install')) install();
else if (args.length) die(`unknown option ${args[0]}; see the top of sync.mjs`);
else sync();
