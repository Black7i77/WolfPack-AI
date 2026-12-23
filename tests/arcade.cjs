const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try{
const p=await b.newPage({viewport:{width:400,height:860},isMobile:true,hasTouch:true});
const errors=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e.message)});
p.setDefaultTimeout(12000);
await p.route('**/*',r=>r.fulfill({path:path.resolve(__dirname,'../app/src/main/assets',new URL(r.request().url()).pathname.slice(1))}));
await p.goto('https://wolfpack.invalid/index.html');
assert.equal(await p.evaluate(()=>Kit.plan('build a chess game')),null);
for(const id of ['salvo','sprint','rebound']){
 await p.click('[data-act=games]');await p.click('[data-act=game_'+id+']');
 await p.click('#build');
 await p.waitForFunction(()=>showResult&&!job);
 const result=await p.evaluate(()=>[current.id,current.checks.map(c=>c.ok)]);
 console.log(result);assert.equal(result[0],id);assert.deepEqual(result[1],[true,true,true,true,true,true]);
 await p.click('[data-act=mix]');await p.click('[data-act=demoMix]');await p.click('[data-act=merge]');
 assert.equal(await p.evaluate(()=>current.id),'custom');
 await p.click('#work [data-act=preview]');await p.click('[data-act=runCode]');
 const f=p.frameLocator('#stage iframe');
 await f.locator('#start').click();await f.locator('canvas').click({position:{x:124,y:220}});
 await f.locator('#wpPause').click();
 assert.equal(await f.locator('#wpPause').textContent(),'Resume');
 const before=await f.locator('canvas').evaluate(c=>c.toDataURL());
 await p.waitForTimeout(180);
 assert.equal(await f.locator('canvas').evaluate(c=>c.toDataURL()),before);
 await f.locator('#wpPause').click();await p.waitForTimeout(850);
 assert.notEqual(await f.locator('canvas').evaluate(c=>c.toDataURL()),before);
 await p.screenshot({path:'/tmp/'+id+'.png'});
 await p.click('[data-tab=office]');
}
assert.deepEqual(errors,[]);console.log('PASS');
}finally{await b.close()}
})();
