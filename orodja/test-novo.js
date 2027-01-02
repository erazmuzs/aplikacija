// Okna, črtna koda, slika, kompleti, predlogi, pregled, niz. Uporaba: node test-novo.js <app>
const {chromium}=require('/opt/node-tools/node_modules/playwright'),http=require('http'),fs=require('fs'),assert=require('assert');
const app=process.argv[2];
const s=http.createServer((q,r)=>{const f=q.url.slice(1)||'index.html';try{const b=fs.readFileSync(app+'/'+f);r.writeHead(200,{'content-type':{html:'text/html',js:'text/javascript'}[f.split('.').pop()]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8125);
(async()=>{const br=await chromium.launch({executablePath:'/usr/bin/google-chrome'}),c=await br.newContext({viewport:{width:360,height:780},hasTouch:true,serviceWorkers:'block'}),p=await c.newPage();
p.setDefaultTimeout(6000);const errs=[];p.on('pageerror',e=>errs.push(e.stack));const t=i=>p.textContent('#'+i),ok=m=>console.log('ok',m),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('kalorije-v1'))),esc=()=>p.keyboard.press('Escape');
const drzi=async q=>{await p.locator(q).first().hover();await p.mouse.down();await p.waitForTimeout(650);await p.mouse.up()};
await p.clock.install({time:new Date(2027,0,20,19,0)});
await p.addInitScript(()=>{window.__tracks=0;window.__code=null;
 navigator.mediaDevices.getUserMedia=async()=>{const cv=document.createElement('canvas');cv.width=cv.height=50;cv.getContext('2d').fillRect(0,0,9,9);window.__tracks++;const m=cv.captureStream(5),[a]=m.getTracks(),x=a.stop.bind(a);a.stop=()=>{window.__tracks--;x()};return m};
 window.BarcodeDetector=class{async detect(){return window.__code?[{rawValue:window.__code}]:[]}};
 navigator.canShare=()=>true;navigator.share=async d=>{window.__share={text:d.text,n:d.files?.length,type:d.files?.[0]?.type}};
 let clip='';Object.defineProperty(navigator,'clipboard',{value:{writeText:async x=>{clip=x},readText:async()=>window.__clip??clip}})});
let calls=0;await p.route('https://world.openfoodfacts.org/**',r=>{calls++;const u=r.request().url(),j=o=>r.fulfill({status:o.product?200:404,headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify(o)});
 if(u.includes('/3830000000017.'))return j({product:{product_name:'Skyr <i>',brands:'Mlekarna,Druga',nutriments:{'energy-kcal_100g':63.4,proteins_100g:'11'}}});
 if(u.includes('/3830000000024.'))return j({product:{product_name:'Kosmiči',nutrition:{aggregated_set:{per:'100g',nutrients:{'energy-kcal':{value:375},proteins:{value:13}}}}}});
 if(u.includes('/3830000000031.'))return r.abort();return j({status:'failure'})});
await p.goto('http://localhost:8125/');
// poljubna vsota
await p.click('#compose');await p.click('#quick .main');assert(await p.locator('#addd').evaluate(d=>d.open));await p.fill('#q-kcal','350,4');await p.fill('#q-prot','12');await p.click('#quick .main');assert.equal(await t('sum'),'350');ok('poljubna vsota');
// crtna koda: kamera, popravek, stalni obrok
await p.click('#compose');await p.click('#go-scan');await p.waitForFunction(()=>document.getElementById('cam').hidden===false);assert.equal(await p.evaluate(()=>__tracks),1);await p.evaluate(()=>{window.__code='3830000000017'});
await p.clock.runFor(400);await p.waitForSelector('#scanform:not([hidden])');assert.equal(await p.evaluate(()=>__tracks),0);assert.equal(await p.inputValue('#s-name'),'Skyr <i>, Mlekarna');assert.equal(await p.inputValue('#s-kcal'),'63,4');assert.equal(await p.inputValue('#s-prot'),'11');
await p.fill('#s-kcal','65');await p.fill('#s-g','200');assert.equal(await t('s-add'),'Dodaj 130 kcal in 22 g');await p.check('#s-fav');await p.click('#s-add');assert.equal(await t('sum'),'480');assert.equal(await p.locator('#meals button').count(),1);assert.match(await t('meals'),/Skyr <i>/);
await p.click('#undo');assert.equal(await t('sum'),'350');assert.equal(await p.locator('#meals button').count(),0);
const koda=async k=>{await p.evaluate(()=>{window.__code=null});await p.click('#compose');await p.click('#go-scan');await p.fill('#s-code',k);await p.click('#codeform button');await p.waitForSelector('#scanform:not([hidden])')};
await koda('3830000000017');await p.fill('#s-kcal','65');await p.fill('#s-g','200');await p.check('#s-fav');await p.click('#s-add');const n=calls;
await koda('3830000000017');assert.equal(calls,n);assert.equal(await p.inputValue('#s-kcal'),'65');await esc();
await koda('3830000000024');assert.equal(await p.inputValue('#s-kcal'),'375');assert.equal(await p.inputValue('#s-prot'),'13');await p.click('#s-again');assert(await p.locator('#scanform').isHidden());await esc();await p.waitForFunction(()=>__tracks===0,null,{polling:50});await new Promise(r=>setTimeout(r,300));assert.equal(await p.evaluate(()=>__tracks),0);
await koda('3830000000031');assert.match(await t('scan-m'),/ne odziva/);await esc();await koda('3830000000048');assert.match(await t('scan-m'),/ni v bazi/);await esc();ok('crtna koda');
// slika kroznika
await p.click('#compose');await p.click('#go-photo');await p.setInputFiles('#p-file2',app+'/icon-512.png');await p.waitForSelector('#p-img:not([hidden])');await p.fill('#p-desc','velika porcija');await p.click('#p-send');await p.waitForFunction(()=>window.__share);
const sh=await p.evaluate(()=>__share);assert.equal(sh.n,1);assert.equal(sh.type,'image/jpeg');assert.match(sh.text,/velika porcija/);
await p.evaluate(()=>{window.__clip='Vidim testenine.\n**IME=Testenine z mesom; KCAL=1.080; BELJAKOVINE=43,5**'});await p.click('#p-paste');assert.equal(await p.inputValue('#p-kcal'),'1080');assert.equal(await p.inputValue('#p-prot'),'44');assert.equal(await p.inputValue('#p-name'),'Testenine z mesom');
await p.check('#p-fav');await p.click('#photoform .main');assert.equal(await t('sum'),'1.560');assert.equal(await p.locator('#meals button').count(),2);
await p.click('#compose');await p.click('#go-photo');assert.equal(await p.inputValue('#p-desc'),'');await p.evaluate(()=>{window.__clip='nič'});await p.click('#p-paste');await p.fill('#p-text','Približno 640 kcal in 30 g beljakovin.');assert.equal(await p.inputValue('#p-kcal'),'640');await esc();ok('slika kroznika');
// kompleti
await p.click('#compose');await p.click('#go-sets');await p.click('#set-new');await p.fill('#set-name','Faks');await p.click('#set-add');await p.locator('#set-list input').nth(1).check();await p.locator('#set-list input').nth(0).check();assert.equal(await t('set-add'),'Shrani in dodaj 1.210 kcal');await p.click('#set-save');assert.equal(await t('sum'),'1.560');
await p.click('#compose');await p.click('#go-sets');await p.click('#sets button');assert.equal(await t('sum'),'2.770');assert.equal(await t('left'),'Dovolj!');assert.equal(await p.locator('#conf').count(),1);await p.click('#undo');assert.equal(await t('sum'),'1.560');
await p.click('#compose');await p.click('#go-sets');await drzi('#sets button');assert.equal(await p.inputValue('#set-name'),'Faks');await p.click('#set-del');assert.equal((await st()).sets.length,0);ok('kompleti');
// predlogi
await drzi('#meals button');await p.selectOption('#b-min','30');await p.click('#b-save');await p.click('#what-go');assert.match(await t('what-c'),/Najboljše ujemanje/);assert.match(await t('what-c'),/Večerna rešitev/);await p.click('[data-min="30"]');assert.match(await t('what-c'),/Skyr/);
await p.locator('[data-home]').first().click();assert.match(await t('what-c'),/Imaš vse/);assert.equal((await st()).home.length,1);await p.locator('#what-c .dark button').click();assert((await st()).entries.length===4);ok('kaj naj pojem');
// niz z enim slabim dnem, stari cilj velja za stare dni, pregled, kopija, tema
await p.evaluate(()=>{const e=[];for(let i=1;i<=12;i++){if(i===4)continue;e.push({id:'x'+i,name:'Dan',kcal:2500,prot:130,day:`2027-01-${String(20-i).padStart(2,'0')}`,at:1})}localStorage.setItem('kalorije-v1',JSON.stringify({version:2,goal:2500,goalSet:true,entries:e,meals:[],weights:[{day:'2026-12-10',kg:70},{day:'2027-01-16',kg:71.1}]}))});await p.reload();
assert.equal(await t('st-n'),'11 dni');await p.click('#openset');await p.fill('#goal','3000');await p.click('#goalform .main');assert.equal(await t('left'),'3.000');assert.equal(await t('st-n'),'11 dni');await p.click('#prev');assert.equal(await t('left'),'Dovolj!');await p.click('#next');
assert.match(await t('badges'),/Prvi kilogram/);assert(await p.locator('#bk').isHidden());
await p.click('#stats-go');assert.match(await t('stats-c'),/2\.500/);assert.match(await t('stats-c'),/liter mleka/);await p.check('[name=range][value="30"]');assert.equal(await p.locator('#stats-c .bars button').count(),30);await p.click('[data-m="-1"]');assert.match(await t('stats-c'),/december 2026/);await p.click('[data-m="1"]');await p.click('.cal [data-day="2027-01-16"]');assert.equal(await t('sum'),'0');assert.match(await t('day'),/16\. 1\./);ok('niz, cilj in pregled');
await p.click('#openset');await p.locator('[name=theme][value=dark]').check();assert.equal(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(0, 15, 34)');await p.reload();assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'dark');await p.click('#openset');await p.locator('[name=theme][value=light]').check();assert.equal(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(255, 255, 255)');await esc();ok('tema');
await p.clock.setSystemTime(new Date(2027,1,14,10));await p.reload();assert(await p.locator('#bk').isVisible());await p.click('#bk-no');assert(await p.locator('#bk').isHidden());ok('opomnik za kopijo');
await p.click('#compose');await p.mouse.click(180,20);assert(!await p.locator('#addd').evaluate(d=>d.open));
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360);
assert.deepEqual(errs,[]);await br.close();s.closeAllConnections();s.close();console.log('VSE OK')})().catch(e=>{console.error(e);process.exit(1)});
