const {chromium}=require('/opt/node-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const [f,s,r,k] of [['icon-192',192,20,1],['icon-512',512,20,1],['icon-maskable',512,0,.8]]){
const p=await b.newPage({viewport:{width:s,height:s}});
await p.setContent(`<style>body{margin:0}</style><svg width="${s}" height="${s}" viewBox="0 0 100 100" style="display:block"><rect width="100" height="100" rx="${r}" fill="#1b3554"/><g transform="translate(50 50) scale(${k}) translate(-50 -50)"><path d="M66 45L82 16" stroke="#80aad3" stroke-width="6" stroke-linecap="round"/><rect x="36" y="78" width="28" height="8" fill="#80aad3"/><path id="b" d="M12 40H88C87 64 71 81 50 81S13 64 12 40Z" fill="#c0e6fd"/><clipPath id="c"><path d="M12 40H88C87 64 71 81 50 81S13 64 12 40Z"/></clipPath><g clip-path="url(#c)"><path d="M0 54Q8 50 16 54T33 54T50 54T67 54T84 54T101 54V90H0Z" fill="#5b86b6"/><path d="M79 38C78 62 66 78 44 82H95V38Z" fill="#000f22" opacity=".13"/></g><rect x="9" y="37" width="82" height="6" rx="3" fill="#c0e6fd"/></g></svg>`);
await p.screenshot({path:process.argv[2]+'/'+f+'.png',omitBackground:true});}
await b.close()})()
