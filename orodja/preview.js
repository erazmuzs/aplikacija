// En sam HTML za predogled, brez storitve za offline.
const fs=require('fs'),[,,app,out]=process.argv;let h=fs.readFileSync(app+'/index.html','utf8');
h=h.replace(/<link rel="(manifest|icon|apple-touch-icon)".*\n/g,'').replace('<html lang="sl">','<html lang="sl" data-preview="1">')
.replace('<section id="backup">','<section id="backup" hidden>')
.replace('<main>','<main>\n<p class="soft">To je predogled z izmišljenimi obroki. Pravih vnosov ne shranjuj sem.</p>');
h=h.replace('</body>',()=>fs.readFileSync(__dirname+'/hot.html','utf8')+'</body>');
// izmišljeni podatki, da predogled ni prazen
h=h.replace('<script>\n{',()=>'<script>'+fs.readFileSync(__dirname+'/primer.js','utf8')+'</script>\n<script>\n{');
fs.writeFileSync(out,h);
