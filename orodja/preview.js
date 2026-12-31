// En sam HTML za predogled: brez storitve za offline, z vgrajeno pisavo.
const fs=require('fs'),[,,app,out]=process.argv;let h=fs.readFileSync(app+'/index.html','utf8');
for(const f of ['baloo-ext','baloo-latin'])h=h.replace(`url(${f}.woff2)`,`url(data:font/woff2;base64,${fs.readFileSync(`${app}/${f}.woff2`,'base64')})`);
h=h.replace(/<link rel="(manifest|icon|apple-touch-icon)".*\n/g,'').replace('<html lang="sl">','<html lang="sl" data-preview="1">')
.replace('<section id="backup">','<section id="backup" hidden>')
.replace('<main>','<main>\n<p class="soft">To je predogled. Preizkusi vse, a pravih vnosov še ne shranjuj sem.</p>');
h=h.replace('</body>',()=>fs.readFileSync(__dirname+'/hot.html','utf8')+'</body>');
fs.writeFileSync(out,h);
