const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),exec=require('child_process').execFileSync;
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try {
const p=await b.newPage({viewport:{width:432,height:900}});
const java=fs.readFileSync('app/src/main/java/dev/wolfpack/studio/MainActivity.java','utf8');
const pattern=new RegExp('^(?:'+JSON.parse(java.match(/name.matches\(("[^"]+")/)[1])+')$');
const png=java.includes('name.equals("wolf.png")||name.matches')&&java.includes('name.equals("wolf.png")?"image/png"');
const origin='https://wolfpack.invalid';
await p.route('**/*',route=>{
const u=new URL(route.request().url()),name=u.pathname.slice(1);
if(u.origin!==origin||!(pattern.test(name)||(png&&name==='wolf.png')))return route.abort();
return route.fulfill({body:exec('unzip',['-p',process.argv[2],'assets/'+name]),contentType:{png:'image/png',html:'text/html',js:'application/javascript',css:'text/css',ttf:'font/ttf'}[name.split('.').pop()]});
});
await p.goto(origin+'/index.html');
assert.equal(await p.evaluate(()=>document.querySelector('.brand img').naturalWidth),192);
console.log('PASS header decoded from APK');
}finally{await b.close()}
})();
