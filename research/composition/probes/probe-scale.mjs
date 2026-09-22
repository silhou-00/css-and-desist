import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire(path.join(process.cwd(),'package.json'))('playwright');
const SITES=[['zajno','https://motion.zajno.com/'],['koto','https://koto.studio/work/polkadot/'],['drake','https://www.drakedesign.work/']];
const b=await chromium.launch();
for (const [name,url] of SITES){
  const ctx=await b.newContext({viewport:{width:1440,height:900}}); const p=await ctx.newPage();
  try{
    await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000}); await p.waitForTimeout(4500);
    const snap=async f=>p.evaluate(fr=>{scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*fr);
      return new Promise(res=>setTimeout(()=>{const m={};
        document.querySelectorAll('body *').forEach((e,i)=>{const r=e.getBoundingClientRect(); if(r.width<80||r.height<40)return;
          const cs=getComputedStyle(e);
          m['n'+i]={t:cs.transform,tag:e.tagName,cls:(e.className||'').toString().slice(0,34),
            txt:(e.textContent||'').trim().slice(0,28), img:!!e.querySelector('img,video,canvas')||/IMG|VIDEO|CANVAS/.test(e.tagName)};
        }); res(m);},1300));},f);
    const a=await snap(0.25), c=await snap(0.6);
    const changed=[];
    for(const k of Object.keys(a)){ if(!(k in c))continue;
      const ma=/matrix\(([-\d.]+)/.exec(a[k].t), mc=/matrix\(([-\d.]+)/.exec(c[k].t);
      if(ma&&mc){const d=Math.abs(parseFloat(ma[1])-parseFloat(mc[1])); if(d>0.03) changed.push({d:d.toFixed(2),...a[k]});}
    }
    const byKind={};
    changed.forEach(x=>{const kind = x.img?'media':(x.txt.length>3?'text':'block'); byKind[kind]=(byKind[kind]||0)+1;});
    console.log(`\n=== ${name} — ${changed.length} elements change scale ===`);
    console.log('by kind:', JSON.stringify(byKind));
    console.log('top scale deltas:');
    changed.sort((x,y)=>y.d-x.d).slice(0,6).forEach(x=>console.log(`  Δ${x.d}  ${x.tag}.${x.cls}  ${x.img?'[media]':''} "${x.txt}"`));
  }catch(e){console.log(name,'FAIL',e.message.slice(0,50));}
  await ctx.close();
}
await b.close();
