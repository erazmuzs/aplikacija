// En sam HTML za predogled, brez storitve za offline.
const fs=require('fs'),[,,app,out]=process.argv;let h=fs.readFileSync(app+'/index.html','utf8');
h=h.replace(/<link rel="(manifest|icon|apple-touch-icon)".*\n/g,'').replace('<html lang="sl">','<html lang="sl" data-preview="1">')
.replace('<section id="backup">','<section id="backup" hidden>')
.replace('<main>','<main>\n<p class="soft">To je predogled. Preizkusi vse, a pravih vnosov še ne shranjuj sem.</p>');
h=h.replace('</body>',()=>fs.readFileSync(__dirname+'/hot.html','utf8')+'</body>');
fs.writeFileSync(out,h);
