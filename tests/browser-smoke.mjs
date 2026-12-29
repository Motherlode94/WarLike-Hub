import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true});
const paletteSelectors=[
 '.brand strong','.brand small','.sideLabel','.nav button','.nav button span',
 '.sideNote strong','.sideNote p','.sideNote a','.footSide','.crumb','.toplinks a',
 '.hero h1','.hero em','.hero p','.hero .primary','.eyebrow','.info',
 '.card h3','.card p','.card .tag','.cardFoot a','.cardFoot small','.card .fav',
 '.roadmapIntro','.roadmapCard h3','.roadmapCard p','.roadmapMeta span',
 '.roadmapLaunch','.notice strong','.notice p','.inner>footer',
 '.mobileBrand','.mobileBrand span','.mobileExplore','.menuToggle','.sideClose',
 '.warlike-update-notice summary','.warlike-update-notice p'
];
async function assertTextContrast(page,selectors=paletteSelectors){
 const results=await page.evaluate(selectors=>{
  const rgb=color=>{const parts=color.match(/[0-9.]+/g)?.map(Number);return parts&&parts.length>=3?parts:null};
  const luminance=color=>color.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const background=el=>{
   for(let p=el;p;p=p.parentElement){
    const c=getComputedStyle(p),stops=(c.backgroundImage.match(/rgba?\([^)]+\)/g)||[]).map(rgb).filter(v=>v&&(v[3]??1)===1);
    if(stops.length)return stops;
    const b=rgb(c.backgroundColor);if(b&&(b[3]??1)===1)return [b];
   }
   return [[255,255,255]];
  };
  return selectors.flatMap(sel=>[...document.querySelectorAll(sel)].filter(el=>el.getClientRects().length&&getComputedStyle(el).visibility==='visible').map(el=>{
   const fg=rgb(getComputedStyle(el).color);
   return {selector:sel, label:el.textContent.trim().slice(0,50),ratio:Math.min(...background(el).map(bg=>ratio(fg,bg)))};
  }));
 },selectors);
 assert.ok(results.length>0,'Expected visible text to check');
 const failures=results.filter(r=>r.ratio<4.5);
 assert.deepEqual(failures,[], 'Visible labels, links and status text must meet 4.5:1 contrast');
 return results.length;
}

try{
 const page=await browser.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'load'});
 await page.waitForFunction(()=>document.querySelectorAll('.card').length>0);
 const count=await page.locator('.card').count();
 assert.equal(count,43,'Hub must list the complete audited catalog');
 await page.waitForFunction(()=>document.querySelectorAll('.roadmapCard').length===10);
 const surfaces=await page.evaluate(()=>({
  catalog:getComputedStyle(document.querySelector('.card')).backgroundColor,
  roadmap:getComputedStyle(document.querySelector('.roadmapCard')).backgroundColor
 }));
 assert.equal(surfaces.roadmap,surfaces.catalog,'Roadmap and catalog must use the same themed surface');
 const desktopContrast=await assertTextContrast(page);
 await page.locator('.warlike-update-notice summary').click();
 await assertTextContrast(page,['.warlike-update-notice summary','.warlike-update-notice p']);
 await page.locator('.warlike-update-notice summary').click();
 await page.locator('.card .fav').first().click();
 await assertTextContrast(page,['.card .fav[aria-pressed="true"]']);
 await page.locator('.card .fav').first().click();
 // Recheck the exact same visual contract with the responsive navigation open.
 await page.setViewportSize({width:390,height:844});
 await page.locator('#menuToggle').click();
 await page.locator('#sidebar').waitFor({state:'visible'});
 const mobileContrast=await assertTextContrast(page);
 await page.locator('#menuClose').click();
 await page.setViewportSize({width:1280,height:720});
 console.log('PASS: consistent surfaces and WCAG AA text contrast, desktop/mobile ('+desktopContrast+'/'+mobileContrast+' labels)');

 for(const [name,url] of [["WarLike Heart","https://warlike-heart.pages.dev/"],["WarLike Rig Studio","https://warlike-rig-studio.pages.dev/"],["WarLike Ebook","https://warlike-ebook.pages.dev/"],["WarLike Academy","https://warlike-academy.pages.dev/"],["WarLike Business","https://warlike-business.pages.dev/"],["WarLike Records","https://warlike-records.pages.dev/"],["WarLike HelianA","https://warlike-heliana.pages.dev/"],["WarLike Tower","https://warlike-tower.pages.dev/"],["WarLike Networks","https://warlike-networks.pages.dev/"],["WarLike Telecom","https://warlike-telecom.pages.dev/"],["WarLike Control Center","https://warlike-control-center.pages.dev/"],["WarLike MCP","https://warlike-mcp.pages.dev/"],["WarLike Online","https://warlike-online.pages.dev/"],["WarLike Virtual Idols","https://github.com/Motherlode94/WarLike-Virtual-Idols"],["WarLike Music Industry Center","https://github.com/Motherlode94/WarLike-Music-Industry-Center"],["WarLike Bible","https://github.com/Motherlode94/WarLike-Bible-"],["WarLike Themes","https://github.com/Motherlode94/WarLike-Themes"],["WarLike Hub","https://warlike-hub.pages.dev/"],["WarLike Visual Code","https://w-visual-code.pages.dev/"],["WarScripts","https://warscripts.pages.dev/"],["WarWebAssembly","https://warwebassembly.pages.dev/"]]){const heading=page.getByRole('heading',{name,exact:true});assert.equal(await heading.count(),1,name);assert.equal(await heading.locator('..').locator('.cardFoot a').getAttribute('href'),url,name)}
 assert.equal(await page.getByRole('heading',{name:'WarLike Academy',exact:true}).count(),1);
 assert.equal(await page.getByRole('heading',{name:'WarLike Business',exact:true}).count(),1);
 const pdf=page.getByRole('heading',{name:'WarLike PDF'}).locator('..').locator('.cardFoot a');
 assert.equal(await pdf.getAttribute('href'),'https://warlike-pdf.pages.dev/');
 const vault=page.getByRole('heading',{name:'WarLike Crypte'}).locator('..').locator('.cardFoot a');
 assert.equal(await vault.getAttribute('href'),'https://warlike-crypte.pages.dev/');
 await page.locator('#search').fill('recherche-qa-inexistante');
 assert.equal(await page.locator('.card').count(),0);
 await page.locator('#search').fill('');
 await page.waitForFunction(()=>document.querySelectorAll('.card').length>0);
 await page.locator('.card .fav').first().click();
 await page.getByRole('button',{name:/Mes favoris/}).click();
 assert.equal(await page.locator('.card').count(),1);
 assert.deepEqual(errors,[]);
 console.log('PASS: Hub catalogue, independent service links, search, favorites');
}finally{await browser.close()}
