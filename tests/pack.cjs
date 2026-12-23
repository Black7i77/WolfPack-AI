const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try{
const p=await b.newPage({viewport:{width:400,height:860},isMobile:true,hasTouch:true});
const errors=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e.message)});
p.setDefaultTimeout(12000);
await p.route('**/*',r=>r.fulfill({path:path.resolve(__dirname,'../app/src/main/assets',new URL(r.request().url()).pathname.slice(1))}));
await p.goto('https://wolfpack.invalid/index.html');
await p.click('#floor');assert.match(await p.innerText('#desks'),/Luna/);
await p.click('#talk');assert.match(await p.innerText('#body'),/Ghost/);await p.click('[data-act=close]');
await p.click('#floor');await p.locator('#brief button').last().click();
await p.waitForFunction(()=>showResult&&!job);
console.log(await p.evaluate(()=>current.checks));
await p.click('#talk');await p.screenshot({path:'/tmp/chat.png'});await p.click('[data-act=close]');
await p.evaluate(()=>{tabs('code');startEditing()});await p.fill('#editing','<html>saved draft</html>');
await p.reload();await p.click('[data-act=restoreDraft]');assert.equal(await p.inputValue('#editing'),'<html>saved draft</html>');
assert.deepEqual(errors,[]);console.log('PASS');
}finally{await b.close()}
})();
