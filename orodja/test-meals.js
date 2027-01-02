// Sestavljanje obrokov. Uporaba: node test-meals.js <app> <mapa za slike>
const {chromium}=require('/opt/node-tools/node_modules/playwright'),http=require('http'),fs=require('fs'),assert=require('assert');
const app=process.argv[2],shots=process.argv[3];
const s=http.createServer((q,r)=>{const f=q.url.slice(1)||'index.html';try{const b=fs.readFileSync(app+'/'+f);r.writeHead(200,{'content-type':{html:'text/html',js:'text/javascript'}[f.split('.').pop()]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(8124);
(async()=>{const br=await chromium.launch({executablePath:'/usr/bin/google-chrome'}),c=await br.newContext({viewport:{width:360,height:780},deviceScaleFactor:2,hasTouch:true,serviceWorkers:'block'}),p=await c.newPage();
p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));const t=i=>p.textContent('#'+i),ok=m=>console.log('ok',m),open=()=>p.locator('#build').evaluate(d=>d.open),drzi=async q=>{await p.locator(q).first().hover();await p.mouse.down();await p.waitForTimeout(650);await p.mouse.up()};
await p.goto('http://localhost:8124/');
await p.click('#compose');await p.click('#go-build');await p.waitForTimeout(200);await p.screenshot({path:shots+'/m0.png'});await p.fill('#b-name','Testenine s tuno');await p.check('#m-items');
await p.fill('#b-find','testenine suhe');await p.click('#b-found button');await p.keyboard.type('150');await p.keyboard.press('Enter');
await p.keyboard.type('tuna v ol');await p.keyboard.press('Enter');await p.keyboard.type('80');
assert.equal(await t('b-sum'),'694 kcal · 42 g beljakovin');ok('izracun iz sestavin');
await p.screenshot({path:shots+'/m1.png'});
// z embalaze, na 100 g; zapomni si jo
await p.fill('#b-find','Pesto Barilla');assert.match(await t('b-found'),/ni na seznamu/);await p.click('#b-ownopen');assert.equal(await p.inputValue('#o-name'),'Pesto Barilla');
await p.fill('#o-kcal','500');await p.fill('#o-prot','4,5');await p.fill('#o-g','40');await p.locator('#b-own').scrollIntoViewIfNeeded();await p.screenshot({path:shots+'/m2.png'});await p.click('#o-add');
assert.equal(await t('b-sum'),'894 kcal · 44 g beljakovin');
// cela kolicina brez teze
await p.click('#b-ownopen');await p.fill('#o-name','Omaka');await p.selectOption('#o-per','all');await p.fill('#o-kcal','106');await p.click('#o-add');assert.match(await t('b-sum'),/^1\.000 kcal/);ok('embalaza');
// pridrzana sestavina: popravek na 100 g, preklic, celota
await drzi('#b-items .hold');assert.equal(await p.inputValue('#o-name'),'Testenine, suhe');assert(await p.locator('#o-g').isHidden());const k0=await p.inputValue('#o-kcal');await p.waitForTimeout(200);await p.screenshot({path:shots+'/m4.png'});
await p.fill('#o-kcal','200,5');await p.click('#o-no');assert.match(await t('b-sum'),/^1\.000 kcal/);
await drzi('#b-items .hold');await p.fill('#o-kcal','');await p.click('#o-add');assert(await p.locator('#b-own').isVisible());await p.fill('#o-kcal','200');await p.click('#o-add');assert(await p.locator('#b-own').isHidden());assert.match(await t('b-items'),/300 kcal/);assert.equal(await p.locator('#b-items li').count(),4);assert.equal(await p.inputValue('#b-items input'),'150');
await drzi('#b-items .hold');assert.equal(await p.inputValue('#o-kcal'),'200');await p.fill('#o-kcal',k0);await p.click('#o-add');assert.match(await t('b-sum'),/^1\.000 kcal/);
await drzi('#b-items li:last-child .hold');assert.match(await t('o-kl'),/skupaj/);await p.fill('#o-kcal','206');await p.click('#o-add');assert.match(await t('b-sum'),/^1\.100 kcal/);await drzi('#b-items li:last-child .hold');await p.fill('#o-kcal','106');await p.click('#o-add');assert.match(await t('b-sum'),/^1\.000 kcal/);ok('urejanje sestavine');
// izhod z gumbom nazaj in ponovno odprtje aplikacije: osnutek ostane
await p.keyboard.press('Escape');await p.reload();await p.click('#compose');await p.click('#go-build');assert.match(await t('b-sum'),/^1\.000 kcal/);assert.equal(await p.inputValue('#b-name'),'Testenine s tuno');ok('osnutek ostane');
const n=await p.locator('#meals button').count();
await p.click('#buildform .main');assert.equal(await t('left'),'1.500');assert.equal(await p.locator('#meals button').count(),n+1);ok('stalni obrok');
// enkraten
await p.click('#compose');await p.click('#go-build');assert.equal(await p.inputValue('#b-name'),'');await p.fill('#b-name','Rojstni dan <b>');await p.check('#m-items');await p.fill('#b-find','pesto');assert.match(await t('b-found'),/Barilla/);await p.click('#b-found button');
await p.check('#b-once');await p.click('#buildform .main');assert(await open());await p.fill('#b-items input','100');await p.click('#buildform .main');
assert.equal(await t('left'),'1.000');assert.equal(await p.locator('#meals button').count(),n+1);await p.click('#once-t');assert.match(await t('once'),/Rojstni dan <b>/);
await p.click('#once button');assert.equal(await t('left'),'500');await p.waitForTimeout(500);await p.locator('#once-box').scrollIntoViewIfNeeded();await p.screenshot({path:shots+'/m3.png'});ok('enkraten obrok in zgodovina');
// uredi: enkraten postane stalen, dnevnik ostane
await p.click('#once [data-edit]');await p.check('#b-fav');await p.fill('#b-items input','50');await p.click('#b-save');assert.equal(await t('left'),'500');assert.equal(await p.locator('#meals button').count(),n+2);assert(await p.locator('#once-box').isHidden());
await drzi('#meals button');assert(await p.isChecked('#m-items'));await p.check('#m-sum');await p.fill('#b-kcal','700');await p.check('#b-once');await p.click('#b-save');assert.equal(await p.locator('#meals button').count(),n+1);assert.equal(await t('left'),'500');
ok('urejanje');
// pretekli dan: s puscico
for(let i=0;i<3;i++)await p.click('#prev');await p.click('#compose');await p.click('#go-build');assert.match(await t('b-log'),/^Shrani in dodaj za /);await p.fill('#b-kcal','300');await p.check('#b-once');await p.click('#buildform .main');assert.equal(await t('left'),'2.200');
await p.click('#next');await p.click('#next');assert.equal(await t('day'),'Včeraj');assert.equal(await t('compose-t'),'Dodaj za včeraj');await p.click('#meals button');assert.equal(await t('left'),'2.250');await p.click('#next');assert.equal(await t('left'),'500');ok('pretekli dan');
await p.reload();assert.equal(await p.locator('#meals button').count(),n+1);assert.equal(await t('left'),'500');
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360);
const src=fs.readFileSync(app+'/index.html','utf8').match(/FOODS = `([^`]+)`/)[1].split('\n').map(l=>l.split('|'));
for(const [a,k,b] of src)assert(+k>0&&+k<=900&&+b*4<=+k*1.1+3,a);assert.equal(new Set(src.map(x=>x[0])).size,src.length);ok(src.length+' zivil');
assert.deepEqual(errs,[]);await br.close();s.closeAllConnections();s.close();console.log('VSE OK')})().catch(e=>{console.error(e);process.exit(1)});
