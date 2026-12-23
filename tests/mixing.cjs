const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
try{
const p=await b.newPage({viewport:{width:400,height:860},isMobile:true,hasTouch:true});
const errors=[];p.on('pageerror',e=>{errors.push(String(e));console.error(e.message)});
p.setDefaultTimeout(12000);
await p.route('**/*',r=>r.fulfill({path:path.resolve(__dirname,'../app/src/main/assets',new URL(r.request().url()).pathname.slice(1))}));
await p.goto('https://wolfpack.invalid/index.html');
    await p.evaluate(()=>{
      const pair=new MessageChannel();
      window.calls=[];
      window.mock=pair.port1;
      mock.onmessage=e=>{
        const req=JSON.parse(e.data);
        if(req.type!=='call')return;
        calls.push(req);
        function reply(type,text){mock.postMessage(JSON.stringify({type,text,key:req.key}))}
        if(req.role==='alpha')reply('done','Meteor\nBuild a page');
        if(req.role==='shadow'){
          reply('chunk','<!doctype html><html><title>Meteor</title>');
          reply('chunk','<meta name="viewport" content="width=device-width"><button>Hello</button></html>');
          reply('done','');
        }
        if(req.role==='hunter')reply('done','Check the Hello button.');
      };
      window.postMessage('wolfpack:ready',location.origin,[pair.port2]);
    });
    await p.waitForFunction(()=>nativePort!==null);
await p.evaluate(()=>session={url:'https://test.invalid',token:'test'});
await p.click('[data-act=mix]');await p.fill('#frag','<b>TEST_SNIPPET</b>');await p.click('[data-act=mixAI]');
assert.equal(await p.evaluate(()=>calls.length),0);
await p.click('[data-act=sendMix]');await p.waitForFunction(()=>showResult&&!job);
assert.deepEqual(await p.evaluate(()=>calls.map(x=>x.role)),['alpha','shadow','hunter']);
assert(await p.evaluate(()=>calls[1].data.base.includes('TEST_SNIPPET')&&calls[1].data.base.includes('function space')&&!calls[0].data.base));
assert.deepEqual(errors,[]);console.log('PASS mix consent and message data');
}finally{await b.close()}
})();
