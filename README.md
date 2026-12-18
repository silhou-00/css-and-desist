# design-maxxing

A design studio for Claude Code. A product repo brings a brief; this repo picks the right open-source
design skill for that kind of page, runs it step by step, and checks the result in a real browser.

```
git clone <this repo> && cd design-maxxing
npm install && npx playwright install chromium
node sync.mjs          # fetch the pinned skills into vendor/
```

Then read [`ROUTER.md`](ROUTER.md).

| Page | Built with |
|---|---|
| Landing and marketing | [taste-skill](https://github.com/Leonxlnx/taste-skill) |
| Dashboards | [baseline-ui](https://github.com/ibelick/skills) + [dashboard-design](https://github.com/abdiraimov-otabek/dashboard-design-skill) |
| Other app screens | [impeccable](https://github.com/pbakaus/impeccable) |

Around those: [extract-taste](https://github.com/ibelick/skills) for a direction from any reference,
[Emil Kowalski's skills](https://github.com/emilkowalski/skills) for prototypes and motion,
[unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (CC BY 4.0),
[make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better),
[web-design-guidelines](https://github.com/vercel-labs/agent-skills) and
[imagegen-skills](https://github.com/Leonxlnx/imagegen-skills). Exact versions and licences are in
[`sources.json`](sources.json). None of their files are copied into this repo.

## Checking a page

```
node tools/audit.mjs http://localhost:5173 --lane dashboard
node tools/look.mjs http://localhost:5173 --mobile --blur
```

The earlier version, with 12 style packs, is at the tag `v1-presets`.
