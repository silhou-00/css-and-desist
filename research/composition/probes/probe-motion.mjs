import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire(path.join(process.cwd(),'package.json'))('playwright');
const SITES = [
 ['cosmic-pk','http://localhost:5173/'],
 ['zajno','https://motion.zajno.com/'],
 ['lenis','https://lenis.dev/'],
 ['nathan.tokyo','https://nathan.tokyo/'],
 ['holke79','https://holke79.com/index.html'],
 ['drakedesign','https://www.drakedesign.work/'],
 ['koto/polkadot','https://koto.studio/work/polkadot/'],
 ['admove','https://www.admove.ai/'],
 ['museumofmoney','https://www.museumofmoney.com/'],
];
const b = await chromium.launch();
console.log('site\tvp\tmoving\tscaling\tmasking\tpinned\tLenis\tGSAP');
for (const [name,url] of SITES) {
  const ctx = await b.newContext({ viewport:{width:1440,height:900} });
  const p = await ctx.newPage();
  const reqs=[]; p.on('request',r=>{const u=r.url(); if(/lenis|gsap|scrolltrigger/i.test(u))reqs.push(u);});
  try {
    await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
    await p.waitForTimeout(4500);
    // snapshot transform/clip/opacity of every sizeable element at 3 scroll depths
    const snap = async (frac) => p.evaluate(f => {
      scrollTo(0, (document.documentElement.scrollHeight-innerHeight)*f);
      return new Promise(res=>setTimeout(()=>{
        const m={};
        document.querySelectorAll('body *').forEach((e,i)=>{
          const r=e.getBoundingClientRect(); if(r.width<60||r.height<30) return;
          const cs=getComputedStyle(e);
          m['n'+i]=[cs.transform, cs.clipPath, cs.opacity, Math.round(r.width)+'x'+Math.round(r.height)].join('|');
        });
        res(m);
      }, 1400));
    }, frac);
    const a = await snap(0.20), c = await snap(0.55);
    let moving=0, scaling=0, masking=0;
    for (const k of Object.keys(a)) {
      if (!(k in c)) continue;
      const [ta,ca,oa,sa]=a[k].split('|'), [tc,cc,oc,sc]=c[k].split('|');
      if (ta!==tc) { moving++;
        const ma=/matrix\(([-\d.]+)/.exec(ta), mc=/matrix\(([-\d.]+)/.exec(tc);
        if (ma&&mc && Math.abs(parseFloat(ma[1])-parseFloat(mc[1]))>0.02) scaling++;
      }
      if (ca!==cc) masking++;
      if (sa!==sc) scaling++;
    }
    const pinned = await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e);return c.position==='sticky'||c.position==='fixed';}).length);
    const vp = await p.evaluate(()=>+(document.documentElement.scrollHeight/innerHeight).toFixed(1));
    const lib=reqs.join(' ');
    console.log(`${name}\t${vp}\t${moving}\t${scaling}\t${masking}\t${pinned}\t${/lenis/i.test(lib)}\t${/gsap/i.test(lib)}`);
  } catch(e){ console.log(`${name}\tFAIL ${e.message.slice(0,45)}`); }
  await ctx.close();
}
await b.close();
