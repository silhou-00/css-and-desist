import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire(path.join(process.cwd(),'package.json'))('playwright');
const SITES = ['http://localhost:5173/',
 'https://gojilabs.com/',
];
const b = await chromium.launch();
console.log('site\tvp\tanims\tlenis\tgsap\tSTrig\tcssTL\tsticky\tgrounds\tfonts');
for (const url of SITES) {
  const ctx = await b.newContext({ viewport:{width:1440,height:900} });
  const p = await ctx.newPage();
  const reqs = [];
  p.on('request', r => { const u=r.url(); if(/lenis|gsap|scrolltrigger|locomotive|three|motion|barba|swiper/i.test(u)) reqs.push(u.split('/').pop().split('?')[0]); });
  try {
    await p.goto(url, { waitUntil:'domcontentloaded', timeout:25000 });
    await p.waitForTimeout(4000);
    for (let i=0;i<6;i++){ await p.evaluate(y=>scrollTo(0,y), i*900); await p.waitForTimeout(350); }
    await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const tl={}; let sticky=0; const grounds=new Set();
      document.querySelectorAll('body *').forEach(e=>{
        const cs=getComputedStyle(e);
        const t=cs.animationTimeline; if(t&&t!=='auto'&&t!=='none') tl[t]=(tl[t]||0)+1;
        if(cs.position==='sticky') sticky++;
        const rect=e.getBoundingClientRect();
        if(rect.width>innerWidth*0.9 && rect.height>200){ const bg=cs.backgroundColor; if(bg&&bg!=='rgba(0, 0, 0, 0)') grounds.add(bg); }
      });
      const fonts=new Set(); document.querySelectorAll('h1,h2,p,body').forEach(e=>fonts.add(getComputedStyle(e).fontFamily.split(',')[0].replace(/["']/g,'')));
      return { vp:+(document.documentElement.scrollHeight/innerHeight).toFixed(1),
        anims:document.getAnimations().length, cssTL:Object.values(tl).reduce((a,c)=>a+c,0),
        lenis: !!window.lenis || /lenis/i.test(document.documentElement.className) || !!document.querySelector('[class*=lenis]'),
        gsap: !!window.gsap, st: !!(window.ScrollTrigger||window.gsap?.plugins?.ScrollTrigger||window.gsap?.core?.globals?.().ScrollTrigger),
        sticky, grounds:[...grounds].length, fonts:[...fonts].slice(0,2).join('/') };
    });
    const lib = [...new Set(reqs)].join(',').slice(0,28);
    console.log(`${url.replace(/https?:\/\/(www\.)?/,'').slice(0,26)}\t${r.vp}\t${r.anims}\t${r.lenis||/lenis/i.test(lib)}\t${r.gsap||/gsap/i.test(lib)}\t${r.st||/scrolltrigger/i.test(lib)}\t${r.cssTL}\t${r.sticky}\t${r.grounds}\t${r.fonts}`);
  } catch(e){ console.log(`${url.slice(0,34)}\tFAIL ${e.message.slice(0,40)}`); }
  await ctx.close();
}
await b.close();
