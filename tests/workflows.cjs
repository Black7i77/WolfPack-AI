// Offline UI integration tests. No API key, deployed server or paid calls.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'../app/src/main/assets');
const origin='https://wolfpack.invalid';
(async ()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox']});
  try{
    const p=await browser.newPage({viewport:{width:390,height:822},hasTouch:true,isMobile:true});
    const errors=[],requests=[];
    p.setDefaultTimeout(9000);
    p.on('pageerror',e=>errors.push(String(e)));
    await p.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.origin!==origin){requests.push(url.href);return route.abort()}
      if(!/^\/[a-z.]+$/.test(url.pathname))return route.abort();
      return route.fulfill({path:path.join(root,url.pathname)});
    });
    const click=s=>p.locator(s).first().click(),act=a=>click('[data-act="'+a+'"]:visible'),tab=t=>click('[data-tab="'+t+'"]');
    const val=fn=>p.evaluate(fn);
    const frame=()=>p.frameLocator('#stage iframe');
    await p.goto(origin+'/index.html');
    await p.waitForFunction(()=>document.fonts.status==='loaded'&&document.querySelectorAll('.desk').length===3);
    await act('reviews');assert.match(await p.textContent('#body'),/Ghost · Security/);await act('close');
    for(const width of [320,360,390,430,610]){
      await p.setViewportSize({width,height:780});
      assert(await val(()=>document.querySelector('#office').scrollWidth===document.querySelector('#office').clientWidth),'width overflow: '+width);
      assert(await val(()=>document.querySelector('#build').getBoundingClientRect().right<=window.innerWidth));
    }
    await p.setViewportSize({width:390,height:815});
    for(const [i,who] of ['Alpha','Shadow','Hunter'].entries()){
      await click('[data-wolf="'+i+'"]');assert.equal(await p.textContent('#heading'),who);await act('close');
    }
    await act('settings');await click('#motion');await act('close');
    await click('#build');
    await p.waitForFunction(()=>job&&job.step===1&&job.source.length>200);
    await tab('code');assert((await p.textContent('#source')).includes('doctype'));
    await p.waitForFunction(()=>!job&&projects.length===1);
    assert.equal(await val(()=>current.name),'Nova Siege');
    assert.equal(await val(()=>current.accent),'#71b5ff');
    assert.equal(await val(()=>current.checks.filter(x=>x.ok).length),6);
    await act('checks');assert.equal(await p.locator('.test .good').count(),6);
    await click('#drawer [data-act="preview"]');
    await frame().locator('#start').click();
    assert.equal(await frame().locator('body').getAttribute('data-started'),'yes');
    await act('expand');await p.keyboard.press('Escape');
    if(await val(()=>document.querySelector('#shell').classList.contains('full')))await act('expand');
    await act('refresh');await frame().locator('#start').waitFor();
    await tab('code');
    const downloading=p.waitForEvent('download');await act('export');
    const dl=await downloading;assert.equal(dl.suggestedFilename(),'Nova-Siege.html');
    assert.equal(fs.readFileSync(await dl.path(),'utf8'),await val(()=>current.source));
    await p.reload();assert.equal(await val(()=>current.name),'Nova Siege');assert.equal(await val(()=>motion),false);
    console.log('PASS · phone widths, all wolf profiles, live build, tests, launch, restart, export and reload');
    await tab('office');await p.fill('#idea','Make a very different thing');await click('#build');
    await p.locator('#body [data-act=template_clock]').click();await click('#build');await act('stop');
    assert.equal(await val(()=>projects.length),1);
    await p.fill('#idea','A 7 minute pink focus timer called "Break Timer"');
    await click('#build');await p.waitForFunction(()=>!job&&projects.length===2);
    assert.equal(await val(()=>current.name),'Break Timer');
    await tab('preview');assert.equal(await frame().locator('#timer').textContent(),'07:00');
    await frame().locator('#start').click();await frame().locator('#reset').click();
    await tab('projects');await click('[data-more]');await act('rename');await p.fill('#newName','Desk break');await act('renamed');
    assert.equal(await val(()=>current.name),'Desk break');
    await click('[data-more]');await act('remove');await act('removeFinal');
    assert.equal(await val(()=>projects.length),1);
    console.log('PASS · unknown brief, template picker, cancellation, timer customisation, rename and deletion');
    await tab('code');await act('edit');await p.fill('#editing','changed');await tab('projects');
    await act('discard');assert.equal(await val(()=>projects.length),1);
    await act('paste');await p.fill('#editing','<!doctype html><html><head><title>Local demo</title><meta name="viewport" content="width=device-width"></head><body><button id="test">Ready</button></body></html>');
    await act('saveEdit');assert.equal(await val(()=>current.name),'Local demo');
    await act('preview');assert.equal(await p.locator('#stage iframe').count(),0);
    await act('runCode');assert.equal(await frame().locator('#test').textContent(),'Ready');
    assert.equal(await p.locator('#stage iframe').getAttribute('sandbox'),'allow-scripts');
    await tab('code');await act('edit');await p.fill('#editing','<!doctype html><html><title>Second</title></html>');await act('saveEdit');
    assert.equal(await val(()=>projects.length),3);
    console.log('PASS · discard, paste, preview consent, sandbox and edited copies');
    await tab('office');
    const checks=await val(async()=>{
      const out=[];
      for(const mode of Kit.modes){
        let plan=Kit.plan(mode.prompt),source=[...Kit.write(plan)].join('');
        const result=await runTests({...plan,source});
        out.push({id:mode.id,n:result.filter(x=>x.ok).length});
      }
      return out;
    });
    assert.equal(checks.length,5);assert(checks.every(x=>x.n===6));
    console.log('PASS · all 30 starter checks',checks);
    // Emulate the top-level Android MessagePort and stream a fixture. No network.
    await val(()=>{
      const pair=new MessageChannel();
      window.calls=[];
      window.mock=pair.port1;
      mock.onmessage=e=>{
        const req=JSON.parse(e.data);
        if(req.type!=='call')return;
        calls.push(req.role);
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
    await act('mode');await act('setup');await p.fill('#server','https://fixture.invalid');
    await p.fill('#token','test_pairing_token_only_fixture');await act('connect');
    await p.fill('#idea','Create a page called Meteor');await click('#build');
    assert.equal(await val(()=>calls.length),0);await act('approve');
    await p.waitForFunction(()=>!job&&current.name==='Meteor');
    assert.deepEqual(await val(()=>calls),['alpha','shadow','hunter']);
    assert.equal(await val(()=>current.review),'Check the Hello button.');
    assert(!await val(()=>JSON.stringify(localStorage).includes('test_pairing_token')));
    assert.equal(await val(()=>current.checks.filter(x=>x.ok).length),4);
    await p.reload();assert.equal(await val(()=>session),null);
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
    console.log('PASS · mock AI consent, message order, streamed code, review, token not stored, no external requests');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
