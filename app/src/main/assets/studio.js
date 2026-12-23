'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=Kit.escapeText;
const icons={
  gear:'M10 2h4l.7 2.7 2 .99 2.7-.8 2 3.5-2 2 .1 3 1.8 2-2 3.5-2.8-.8-2 1.2L14 22h-4l-.7-2.7-2-1.2-2.8.8-2-3.5 2-2v-2.9l-2-2 2-3.5 2.8.8 2-1.1z M15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0',
  down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',plus:'M12 4v16m-8-8h16',close:'M5 5l14 14M5 19L19 5',arrow:'M4 12h16m-6-6 6 6-6 6',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
  code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  office:'M3 21V5q0-2 2-2h9q2 0 2 2v16M16 9h4q1 0 1 1v11M7 7h1m3 0h1m-5 4h1m3 0h1M8 21v-5h3v5M2 21h20',
  preview:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8l6 4-6 4z',
  play:'M6 4q0-1 1-1l13 8q1 1 0 2l-13 8q-1 0-1-1z',
  folder:'M3 6q0-2 2-2h5l3 3h7q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V6zm0 4h18',
  copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2zM15 5q0-2-2-2H5q-2 0-2 2v8q0 2 2 2',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
  html:'M5 3h9l5 5v13H5zM14 3v6h5M10 12l-2 2 2 2m4-4 2 2-2 2',
  pen:'m4 16 13-13 4 4-13 13-5 1zM14 6l4 4',
  restart:'M4 4v6h6M4 10a8 8 0 1 1 1 6',
  expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  tick:'m4 12 5 5L20 6',check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
  stop:'M6 6h12v12H6z',trash:'M3 6h18M9 5V3h6v2M6 6l1 15h10l1-15M10 10v7m4-7v7',
  more:'M5 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0m8 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0m8 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  rocket:'M7 11C10 4 14 3 21 3c0 7-2 11-8 14zM7 11H3l4-5 5 1m1 10v4l5-4-1-5m-2-3h.1M7 15l-3 5 5-3',
  timer:'M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 9v5l3 2M9 2h6',
  list:'m3 6 2 2 3-4m3 3h10M3 13l2 2 3-4m3 3h10M3 20h18',
  cards:'M10 3h11v14H10zM7 6l-5 2 4 13 10-2m-3-9h5m-2-3v6',
  cloud:'M6 18a5 5 0 0 1-1-10A7 7 0 0 1 18 9a4.5 4.5 0 0 1 0 9z',
  local:'M4 4h16v12H4zM2 20h20',spark:'M12 2Q11 11 2 12q9 1 10 10 1-9 10-10-9-1-10-10z'
};
function ico(k){return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','bolt','stop','more'].includes(k)?'currentColor':'none')+'"><path d="'+icons[k]+'"/></svg>'}
$$('[data-i]').forEach(n=>n.outerHTML=ico(n.dataset.i==='play'&&n.closest('nav')?'preview':n.dataset.i));
const crew=[
  {name:'Alpha',role:'Planner',title:'Project lead',intro:'Give me a brief. I’ll lay out the plan, send it to Shadow and keep track of the build.'},
  {name:'Shadow',role:'Developer',title:'Developer',intro:'I turn the plan into a single HTML file. Watch it take shape in Code, then make your own edits.'},
  {name:'Hunter',role:'Tester',title:'Test engineer',intro:'I check the page structure and try the controls on offline templates. See my results here after a build.'}
];
let page='office',drawing=true,session=null,active=0,job=null,showResult=false,editProject=null,modal='',selected=0,focusBefore=null,notice,saving=false;
const store={
  get(k,d){try{const s=localStorage.getItem('wp1.'+k);return s===null?d:JSON.parse(s)}catch{return d}},
  set(k,v){try{localStorage.setItem('wp1.'+k,JSON.stringify(v));return true}catch{return false}}
};
let projects=store.get('projects',[]),motion=store.get('motion',!matchMedia('(prefers-reduced-motion: reduce)').matches);
function key(){return Date.now().toString(36)+Math.random().toString(36).slice(2,10)}
function samples(){
  return Kit.modes.slice(0,2).map(m=>{
    const p=Kit.plan(m.prompt),source=[...Kit.write(p)].join('');
    return {key:m.id,name:p.name,kind:m.kind,summary:p.summary,source,id:p.id,accent:p.accent,example:true,checks:Kit.check(source),prompt:m.prompt};
  });
}
const starter=samples(),all=()=>projects.concat(starter);
let current=all().find(p=>p.key===store.get('active','space'))||all()[0];
function selectProject(p){current=p;store.set('active',p.key)}
function notify(text,ms=2800){clearTimeout(notice);$('#toast').textContent=text;$('#toast').classList.add('show');notice=setTimeout(()=>$('#toast').classList.remove('show'),ms)}
function saveProject(p){
  projects.unshift(p);selectProject(p);
  if(!store.set('projects',projects)){p.temp=true;notify('Storage full. Export this session-only project before closing.',6000)}
  recent();
}
function colour(k){return HQ.swatches[k][0]}
let seats=[0,1,2];
const pack=crew.concat([{name:'Luna',role:'Designer',title:'Design review'},{name:'Ghost',role:'Security',title:'Security review'}]);
function desks(){
  $('#desks').innerHTML=seats.map(i=>'<button class="desk" data-wolf="'+i+'" aria-label="'+pack[i].name+', '+pack[i].title+'" style="--agent:'+colour(i)+'"><b>'+pack[i].name+'</b><span>'+pack[i].role+'</span></button>').join('');
  drawStatus();
}
function drawStatus(){
  $$('.desk').forEach(n=>{const i=+n.dataset.wolf;
    n.classList.toggle('live',job?.step===i);
    n.querySelector('span').textContent=job&&i<3?job.step===i?['Planning','Coding','Testing'][i]:job.step>i?'Done':'Waiting':pack[i].role;
  });
  repaint();
}
function repaint(t=performance.now()){if(page==='office') HQ.paint($('#hq'),motion?t:800,job?.step??-1,-1,seats)}
let lastFrame=0;
function loop(t){
  if(!drawing)return;
  if(t-lastFrame>85){lastFrame=t;repaint(t)}
  requestAnimationFrame(loop);
}
function animate(){
  let on=motion&&page==='office'&&!document.hidden;
  if(on&&!drawing){drawing=true;requestAnimationFrame(loop)}
  drawing=on;repaint();
}
document.addEventListener('visibilitychange',animate);
function thumbnail(canvas){
  const c=canvas.getContext('2d'),kind=canvas.dataset.thumb;
  const fill=(x,y,w,h,s)=>{c.fillStyle=s;c.fillRect(x,y,w,h)};
  if(kind==='space'){
    for(let [x,y] of [[2,12],[5,4],[19,16],[17,20],[1,18],[12,1],[3,7],[21,9]])fill(x,y,1,1,'#b794ff');
    const colors={w:'#f0eaff',p:'#ab8af8',b:'#4a266b',c:'#4ce8ff',o:'#ff9a63',r:'#fb5a7f',a:'#faf18d'};
    ['.............ww','..........wwwww','.........wwwwwp','.......wwccwwpp','......wwcbcwppp','...p.wwwwcwppp.','..ppwwwwwwppp..','.pppwpwwwppp...','..pwwppppp.....','....ppp.pp.....','..ro...ppp.....','.oar....pp.....','ro.............'].forEach((row,y)=>[...row].forEach((s,x)=>{if(colors[s])fill(x+3,y+4,1,1,colors[s])}));
    fill(3,18,2,1,'#ff955f');fill(2,19,1,1,'#ff507b');
  }else{
    fill(9,2,5,2,'#68eed2');fill(10,4,3,2,'#339d93');fill(17,5,2,2,'#80f5db');
    for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++)if(x*x+y*y<66)fill(11+x,13+y,1,1,x*x+y*y>42?'#55dbbf':'#162a38');
    fill(11,8,1,6,'#c8fff5');fill(12,13,2,1,'#c8fff5');fill(14,14,2,1,'#c8fff5');
  }
}
function cards(list,extra){
  return list.map(p=>{
    const m=Kit.modes.find(m=>m.id===p.id),accent=p.accent||'#b095ff';
    let img=m&&['space','clock'].includes(m.id)?'<canvas data-thumb="'+m.id+'" width="23" height="23"></canvas>':ico(m?.icon||'code');
    let when=p.example?'Example':p.temp?'Session only':new Date(p.date).toLocaleDateString('en-AU',{day:'numeric',month:'short'});
    return '<div class="project"><button class="open" data-project="'+p.key+'"><div class="thumb" style="color:'+accent+';background:linear-gradient(135deg,'+accent+'42,'+accent+'12)">'+img+'</div><span class="grow"><b>'+esc(p.name)+'</b><small>'+esc(p.kind)+' · '+when+'</small></span></button><button class="play" data-run="'+p.key+'" aria-label="Preview '+esc(p.name)+'">'+ico('play')+'</button>'+(extra?'<button class="more" data-more="'+p.key+'" aria-label="Options for '+esc(p.name)+'">'+ico('more')+'</button>':'')+'</div>';
  }).join('');
}
function recent(){
  $('#recentList').innerHTML=cards(all().slice(0,2),false);
  $('#list').innerHTML=cards(all(),true);
  $$('[data-thumb]').forEach(thumbnail);
}
function tabs(dest,force=false){
  if(editProject&&dest!=='code'&&!force){leaveEdit(dest);return}
  if(dest===page&&!force){if(page==='office')$('#office').scrollTop=0;return}
  if(dest!=='preview'){$('#shell').classList.remove('full');$('#stage').replaceChildren()}
  page=dest;
  $$('.view').forEach(el=>el.hidden=el.id!==dest);
  $$('[data-tab]').forEach(el=>{el.classList.toggle('on',el.dataset.tab===dest);el.setAttribute('aria-current',el.dataset.tab===dest?'page':'false')});
  if(page==='preview')preview();
  if(page==='code')showCode();
  if(page==='projects')recent();
  animate();
}
function sheet(title,html,what='general'){
  if(!modal) focusBefore=document.activeElement;
  $('#toast').classList.remove('show');
  modal=what;$('#heading').textContent=title;$('#body').innerHTML=html;
  $('#backdrop').hidden=false;$('#shell').setAttribute('inert','');
  $('#body').scrollTop=0;$('#drawer .icon').focus({preventScroll:true});
}
function dismiss(){
  $('#backdrop').hidden=true;$('#shell').removeAttribute('inert');modal='';$('#body').replaceChildren();
  if(focusBefore?.isConnected&&focusBefore.tagName==='BUTTON')focusBefore.focus({preventScroll:true});
}
function button(key,label,icon,cls='secondary'){return '<button class="'+cls+'" data-act="'+key+'">'+(icon?ico(icon):'')+esc(label)+'</button>'}
function option(key,title,sub,icon){return '<button class="choice" data-act="'+key+'">'+ico(icon)+'<span class="grow">'+esc(title)+'<small>'+esc(sub)+'</small></span>'+ico('right')+'</button>'}
function tests(p){
  return (p.checks||[]).map(c=>'<div class="test"><span class="'+(c.ok?'good':'bad')+'">'+ico(c.ok?'check':'close')+'</span>'+esc(c.test)+'</div>').join('');
}
function report(s){return '<div class="report">'+esc(s)+'</div>'}
function agent(i){if(i>=3){if(job)chat();else reviews();return}
  active=i;let w=crew[i];
  sheet(w.name,'<div class="mark"><canvas id="portrait"></canvas><div><h2 style="color:'+colour(i)+'">'+w.title+'</h2><small id="duty"></small></div></div><p>'+w.intro+'</p><div id="report"></div>','agent');
  HQ.portrait($('#portrait'),i);renderAgent();
}
function renderAgent(){
  if(modal!=='agent')return;
  const p=job||current,i=active;
  $('#duty').textContent=job?(job.step===i?'Working':job.step>i?'Finished':'Queued'):'Available';
  let status=job?['Working out the plan…','Writing index.html…','Checking the build…'][i]:'';
  let html='<h3>'+esc(p.name||'Current brief')+'</h3>';
  if(i===0)html+=report(p.prompt)+report(p.summary||status);
  if(i===1)html+=p.source?report('index.html · '+p.source.split('\n').length+' lines')+button('code','See code','code','primary wide'):'<p>'+(job?.step<1?'Waiting for Alpha’s plan.':status)+'</p>';
  if(i===2)html+=p.checks?.length?tests(p)+(p.review?report(p.review):'')+'<p>'+(p.example||p.id==='custom'?'Structure checks only. Try the controls in Preview.':'Checks cover the starter’s structure and main controls.')+'</p>':'<p>'+(job?.step<2?'Waiting for Shadow’s code.':status)+'</p>';
  if(!job)html+=button('preview','Preview project','play','secondary wide');
  $('#report').innerHTML=html;
}

// User code always runs in an opaque-origin child frame, without the native port.
function frameFor(html,label){
  const iframe=document.createElement('iframe');
  iframe.title=label;
  iframe.setAttribute('sandbox','allow-scripts');
  iframe.setAttribute('referrerpolicy','no-referrer');
  iframe.setAttribute('allow',"camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'");
  const policy='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; media-src data: blob:; base-uri \'none\'; form-action \'none\'; connect-src \'none\'; frame-src \'none\';">';
  iframe.srcdoc='<!doctype html>'+policy+html.replace(/^\s*<!doctype html>/i,'');
  return iframe;
}
async function runTests(p){
  const base=Kit.check(p.source);
  const m=Kit.modes.find(x=>x.id===p.id);
  if(!m||p.source!==[...Kit.write(p)].join(''))return base;
  return new Promise(resolve=>{
    const token=key();
    let frame,timeout;
    function finish(values){
      clearTimeout(timeout);window.removeEventListener('message',onMessage);
      if(frame)frame.remove();
      resolve(base.concat(m.labels.map((test,i)=>({test,ok:!!values[i]}))));
    }
    function onMessage(e){if(e.source===frame.contentWindow&&e.data?.id===token)finish(e.data.results)}
    let harness='<script>(()=>{const q=s=>document.querySelector(s);let results=[];try{results=(()=>{'+m.checks+'})()}catch{} parent.postMessage({id:"'+token+'",results},"*")})();</script>';
    frame=frameFor(p.source.replace('</body>',()=>harness+'</body>'),'Offline control tests');
    frame.style.cssText='position:fixed;left:-2000px;top:0;width:350px;height:525px;opacity:0;pointer-events:none';
    frame.tabIndex=-1;
    window.addEventListener('message',onMessage);timeout=setTimeout(()=>finish([]),3500);
    document.body.append(frame);
  });
}
function preview(confirmed=false){
  const p=current;
  $('#previewName').textContent=p.name;
  $('#previewInfo').textContent=p.id==='custom'?'Sandboxed HTML':'Sandboxed preview · Restarts on exit';
  const stage=$('#stage');stage.replaceChildren();
  if(p.id==='custom'&&!confirmed) {
    stage.innerHTML='<div class="padded"><h2>Run this code?</h2><p>This is a custom HTML file. Review the code before running it. Use sample data only. An infinite loop can freeze the preview.</p>'+button('runCode','Run in sandbox','play','primary wide')+button('code','Review code','code','secondary wide')+'</div>';return;
  }
  stage.append(frameFor(p.source,p.name));
}
function highlight(text,numbered){
  if(text.length>90000||text.split('\n',4001).length>4000)return esc(text);
  const re=/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$|<\/?[A-Za-z][\w-]*|\b(?:return|if|let|const|function|for|while|new|true|false|else|var|class)\b|\b[0-9]+\b)/g;
  return text.split('\n').map((line,i)=>{
    let prefix=numbered?'<span>'+(i+1)+'</span>':'';
    if(line.length>600)return prefix+esc(line);
    return prefix+line.split(re).map((s,index)=>{
      if(!(index%2))return esc(s);
      let tag=/^['"]/.test(s)?'u':s[0]==='<'?'b':/^\d/.test(s)?'em':'i';
      return '<'+tag+'>'+esc(s)+'</'+tag+'>';
    }).join('');
  }).join('\n');
}
function showCode(){
  const p=job||current;
  $('#codeName').textContent=editProject?.name||p.name||'Planning';
  $('#codeSummary').textContent=editProject?(editProject.fresh?'Paste a single HTML document':'Editing a copy'):job?crew[job.step].name+' · '+['Planning','Writing code','Checking build'][job.step]:p.kind+' · '+(p.example?'Example':p.temp?'Session only':'Saved');
  $('#lineCount').textContent=(editProject?$('#editing').value:p.source||'').split('\n').length+' lines';
  $('#edit').hidden=!!editProject||!!job;
  $('#cancelEdit').hidden=$('#saveEdit').hidden=!editProject;
  $('#source').hidden=!!editProject;$('#editing').hidden=!editProject;
  $$('#code [data-act="export"],#code [data-act="copy"]').forEach(b=>b.disabled=!!job||!!editProject);
  if(!editProject){
    let box=$('#source');box.innerHTML=p.source?highlight(p.source,true):'  Waiting for Alpha’s plan…';
    box.scrollTop=job?box.scrollHeight:0;
    box.scrollLeft=0;
  }
  $('#codeActions').hidden=!!editProject;
  $('#codeActions').innerHTML=job?button('office','Back to office','office')+button('stop','Stop','stop','danger'):
    button('checks','Checks','check')+button('preview','Preview','play','primary');
}
function startEditing(){
  if(job||editProject)return;
  editProject=current;$('#editing').value=current.source;showCode();$('#editing').focus();
}
function saveEdit(){
  if(!editProject)return;
  const source=$('#editing').value;
  if(!source.trim()||source.length>180000){notify('Enter between 1 and 180,000 characters.');return}
  if(source===editProject.source){editProject=null;showCode();notify('No changes to save');return}
  const name=editProject.fresh?(source.match(/<title[^>]*>([^<]{1,120})<\/title>/i)?.[1].trim().slice(0,40)||'Pasted HTML'):editProject.name.slice(0,35)+' edit';
  const p={key:key(),name,date:Date.now(),id:'custom',kind:editProject.fresh?'Pasted HTML':'Edited HTML',source,accent:'#b29aff',prompt:editProject.prompt,summary:editProject.fresh?'Added from the editor.':'Edited copy of '+editProject.name+'.',checks:Kit.check(source)};
  store.set('draft','');editProject=null;saveProject(p);showResult=false;home();showCode();if(!p.temp)notify('Saved an editable copy');
}
function leaveEdit(dest){
  if(!editProject)return;
  if(dest==='code'&&editProject.fresh)dest='projects';
  if($('#editing').value===editProject.source){editProject=null;tabs(dest,true);return}
  sheet('Unsaved edits','<p>Save a new project or discard your changes. Your original stays in Projects.</p>'+button('saveAndGo','Save copy','check','primary wide')+button('discard','Discard changes','trash','danger wide'),'editing');
  $('#body').dataset.dest=dest;
}
function review(p){
  sheet('Hunter’s checks','<h2>'+esc(p.name)+'</h2>'+tests(p)+(p.review?report(p.review):'')+'<p>'+(p.example||p.id==='custom'?'These checks inspect the HTML structure. Test the behaviour yourself in Preview.':'Hunter also ran two control checks on this template. Try it in Preview before sharing.')+'</p>'+button('preview','Preview','play','primary wide'));
}
function templates(reason=false){
  let txt=reason?'That brief doesn’t match an offline template. Choose one below or connect your own AI server.':'Choose a starting point. Offline builds recognise these project types. Try a colour, a name in quotes, easy or hard, or a timer length in minutes.';
  sheet('Templates','<p>'+txt+'</p>'+Kit.modes.map(m=>option('template_'+m.id,m.kind,m.hint,m.icon)).join('')+button('mode','Build mode','gear','secondary wide'));
}
function mode(){
  sheet('Build mode','<p>Choose how the pack works on each brief.</p>'+
    option('offline','Offline templates'+(!session?'  ·  Active':''),'Eight customisable starters. No account or API calls.','local')+
    option('setup','Connected AI'+(session?'  ·  Active':''),'Use your own WolfPack server for custom projects.','cloud')+
    (session?button('offline','Disconnect server','close','danger wide'):''));
}
function setup(){
  sheet('Connect AI','<p>Run the relay in the source package on your own HTTPS server. Choose Ollama on your computer or OpenAI when starting the relay. Only enter your relay token here.</p>'+
    '<label>Server address<input type="url" placeholder="https://your-server.example" id="server" spellcheck="false" autocapitalize="off" autocomplete="off"></label>'+
    '<label>WolfPack pairing token<input id="token" type="password" placeholder="Server token, never an API key" autocomplete="off" spellcheck="false"></label>'+
    '<p>Connection details stay in memory for this session. Each confirmed build sends your brief and generated work to that server and its configured model. API costs may apply.</p>'+
    button('connect','Use this server','cloud','primary wide')+button('offline','Stay offline','local','secondary wide'));
}
function updateMode(){
  $('#mode span').textContent=session?'AI server':'Offline';
  $('#mode i').style.background=session?'var(--violet)':'var(--mint)';
  $('#build span').textContent=session?'Build with AI':'Start build';
}
function settings(){
  sheet('Settings',option('lab_py','Code lab','Python, C++ and JavaScript scratchpads','code')+option('gh','GitHub upload','Choose a repository in your browser','folder')+option('mode','Build mode',session?'Connected AI · session only':'Offline templates · no API calls',session?'cloud':'local')+
    '<label class="choice">'+ico('spark')+'<span class="grow"><b>Office animation</b><small>City lights, typing and blinking</small></span><input id="motion" type="checkbox" '+(motion?'checked':'')+'></label>'+
    (store.get('draft','')&&!editProject&&!job?option('restoreDraft','Restore draft','Open saved code','code'):'')+option('about','About WolfPack AI','Android prototype · v0.4.0','code'));
  $('#motion').onchange=e=>{motion=e.target.checked;store.set('motion',motion);animate()};
}
function about(){
  sheet('WolfPack AI v0.4.0','<h3>Offline templates</h3><p>Alpha reads keywords, Shadow assembles a local starter, and Hunter checks the actual file. These roles run as code on your phone.</p><h3>Connected AI</h3><p>Three separate model calls handle planning, coding and review through a server you control. No ChatGPT sign-in is used.</p><h3>Your files</h3><p>Projects live on this device. Preview sessions reset when you leave. Export a copy before clearing storage or uninstalling the app. A saved file runs outside the preview sandbox.</p><h3>Type</h3><p>DM Sans, DM Mono and Space Grotesk. SIL Open Font License 1.1. Full licences are bundled in the app.</p>');
}
function projectActions(p){
  selected=p;
  sheet(p.name,option('seeCode','Open code',p.kind,'code')+option('seePreview','Open preview','Run in a sandbox','play')+option('saveFile','Save HTML','Export this project','download')+(p.example?'':option('rename','Rename','Change the project label','pen')+button('remove','Delete project','trash','danger wide')));
}
function codeSnippet(p) {
  const lines=p.source.split('\n').filter(l=>l.trim()).slice(-4);
  return '<button data-act="code" class="log"><span class="row">index.html '+ico('expand')+'</span><pre>'+highlight(lines.map(l=>l.slice(0,84)).join('\n'),false)+'</pre></button>';
}
function activity(p,step=3){
  const messages=[
    step===0?'Reading your brief':'Sent the plan to Shadow',
    step<1?'Waiting for the plan':step===1?'Writing index.html':'Sent '+p.source.split('\n').length+' lines to Hunter',
    step<2?'Waiting for the code':step===2?'Checking the build':(p.checks||[]).filter(t=>t.ok).length+' of '+(p.checks||[]).length+' checks passed'
  ];
  return '<div class="activity">'+crew.map((w,i)=>'<button data-wolf="'+i+'"><b style="color:'+colour(i)+'">'+w.name+'</b><span>'+esc(messages[i])+'</span>'+ico('right')+'</button>').join('')+'</div>';
}
function home(){speak();$('#mixbar').hidden=!!job;
  const w=$('#work'),busy=!!job,summary=busy||showResult;
  $('#brief').hidden=summary;w.hidden=!summary;$('#recents').hidden=busy;
  if(!summary){w.innerHTML='';return}
  if(!job){
    const p=current,ok=p.checks.filter(c=>c.ok).length;
    w.innerHTML='<div class="row"><div class="grow"><h2>'+esc(p.name)+'</h2><small>'+(p.temp?'Session only':'Build complete')+'</small></div>'+button('new','New build','plus','link')+'</div>'+
      '<p>'+esc(p.summary.slice(0,155))+'</p><div class="row"><button class="link" data-act="checks">'+ico('check')+ok+' of '+p.checks.length+' checks passed</button>'+button('activity','Build log','list','link')+'</div>'+
      '<div class="row">'+button('code','View code','code')+button('preview','Preview','play','primary')+'</div>';return;
  }
  const i=job.step,actions=['is planning','is coding','is testing'];
  w.innerHTML='<div class="row"><div class="grow"><h2><span style="color:'+colour(i)+'">'+crew[i].name+'</span> '+actions[i]+'</h2></div>'+button('stop','Stop','stop','secondary')+'</div>'+
    '<div class="progress">'+crew.map((wolf,j)=>'<i class="'+(i===j?'busy':'')+'" style="'+(i>=j?'background:'+colour(j):'')+'"></i>').join('')+'</div>'+
    '<p id="summaryText">'+esc(job.summary||job.prompt)+'</p>'+
    (job.source?codeSnippet(job):'<p>'+(job.remote?'Waiting for the AI server…':i===0?'Reading your brief…':'Creating index.html…')+'</p>')+
    activity(job,i);
}

// The Android activity gives a MessagePort only to the trusted outer document.
let nativePort=null,request=null;
function send(message){
  if(!nativePort)return false;
  nativePort.postMessage(JSON.stringify(message));return true;
}
window.addEventListener('message',e=>{
  if(e.source!==window&&e.source!==null)return;
  if(nativePort||e.data!=='wolfpack:ready'||e.ports.length!==1)return;
  nativePort=e.ports[0];
  nativePort.onmessage=event=>{
    let m;
    try{m=JSON.parse(event.data)}catch{return}
    if(m.type==='notice'){saving=false;notify(m.text);return}
    if(m.type==='back'){goBack();return}
    if(!request||m.key!==request.key)return;
    if(m.type==='chunk'){
      if(request.onChunk)request.onChunk(m.text);
      return;
    }
    let currentRequest=request;request=null;
    if(m.type==='error')currentRequest.reject(new Error(m.text));
    else currentRequest.resolve(m.text||'');
  };
  nativePort.start();
});
function ask(role,data,onChunk){
  return new Promise((resolve,reject)=>{
    if(!session||!nativePort){reject(new Error('Reconnect your server from the Android app.'));return}
    const id=key();request={key:id,resolve,reject,onChunk};
    send({type:'call',key:id,role,data,url:session.url,token:session.token});
  });
}
function exportHtml(p){
  if(saving){notify('Finish saving the current file first.');return}
  const name=(p.name.replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')||'WolfPack')+'.html';
  if(send({type:'save',name,text:p.source})){saving=true;return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([p.source],{type:'text/html'}));
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500);
}
async function copyCode(){
  if(send({type:'copy',text:current.source}))return;
  try{await navigator.clipboard.writeText(current.source);notify('Code copied')}catch{notify('Select the code to copy it.')}
}
const delay=ms=>new Promise(done=>setTimeout(done,ms));
function refreshJob(j){
  if(job!==j)return;
  drawStatus();home();renderAgent();
  if(page==='code')showCode();
}
function stopJob(){
  if(!job)return;
  job=null;
  if(request){send({type:'cancel'});request.reject(new Error('Stopped'));request=null}
  updateAfterBuild();notify('Build stopped. Your previous projects are safe.');
}
function updateAfterBuild(){
  drawStatus();home();renderAgent();recent();
  if(page==='code')showCode();
}
function startBuild(){
  if(job||editProject)return;
  const prompt=$('#idea').value.trim();
  if(!prompt){notify('Describe a project or choose a template.');$('#idea').focus();return}
  if(session){
    sheet('Send this brief?',report(prompt)+'<p>Send this brief and the generated work through '+esc(session.url)+' to its configured model (local or OpenAI) for planning, coding and review? Up to three API calls may incur charges, even if stopped.</p>'+button('approve','Send and build','cloud','primary wide')+button('close','Cancel','','secondary wide'));
  }else{
    const p=Kit.plan(prompt);
    if(!p){templates(true);return}
    build(prompt,p);
  }
}
async function build(prompt,plan=null,base=null){
  if(job)return;
  const j={key:key(),prompt,remote:!plan,step:0,source:'',summary:'',name:plan?.name||'AI build',accent:plan?.accent||'#b99bff',id:plan?.id||'custom',kind:plan?Kit.modes.find(m=>m.id===plan.id).kind:'AI project'};
  job=j;showResult=false;$('#idea').blur();$('#office').scrollTop=0;refreshJob(j);
  try{
    if(plan){
      await delay(540);if(job!==j)return;
      j.summary=plan.summary;refreshJob(j);await delay(720);
    }else{
      let result=await ask('alpha',{prompt});
      if(job!==j)return;
      j.summary=result.trim().slice(0,1200);
      j.name=(j.summary.split('\n')[0].replace(/^[*#\s]+/,'').replace(/\*+$/,'').slice(0,38)||'AI project');
    }
    if(job!==j)return;j.step=1;refreshJob(j);
    if(plan){
      const chunks=[...Kit.write(plan)];
      for(const chunk of chunks){
        await delay(Math.min(320,Math.round(3850/chunks.length)));
        if(job!==j)return;j.source+=chunk;refreshJob(j);
      }
    }else{
      let stamp=0;
      let code=await ask('shadow',base?{prompt,plan:j.summary,base}:{prompt,plan:j.summary},s=>{
        if(job!==j)return;j.source+=s;
        if(performance.now()-stamp>170){stamp=performance.now();refreshJob(j)}
      });
      if(job!==j)return;
      j.source=(code||j.source).trim().replace(/^.?\x60\x60\x60(?:html)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'');
      if(!j.source||j.source.length>180000||!/<html[\s>]/i.test(j.source))throw new Error('Shadow did not return a complete HTML app. Try a smaller project.');
    }
    if(job!==j)return;j.step=2;refreshJob(j);
    if(plan){
      j.checks=await runTests({...plan,source:j.source});
      await delay(750);
    }else{
      j.checks=Kit.check(j.source);
      try{j.review=await ask('hunter',{prompt,source:j.source})}
      catch(e){j.review='Model review unavailable. '+e.message;}
    }
    if(job!==j)return;
    j.date=Date.now();job=null;
    saveProject(j);showResult=true;updateAfterBuild();
    if(page==='office')$('#office').scrollTop=0;
    if(!j.temp&&page!=='office'&&!modal)notify('Build complete · '+j.name,1500);
  }catch(e){
    if(job!==j)return;
    job=null;updateAfterBuild();
    sheet('Build interrupted','<p>'+esc(e.message)+'</p><p>Your saved projects are unchanged. You can try again or switch to offline templates.</p>'+button('offline','Use offline templates','local','primary wide'));
  }
}
function goBack(){
  if(modal){dismiss();return}
  if($('#shell').classList.contains('full')){$('#shell').classList.remove('full');return}
  if(editProject){leaveEdit('code');return}
  if(page!=='office'){tabs('office');return}
  if(showResult){showResult=false;home();return}
  if(job){
    sheet('Build in progress','<p>Leave the app open while the pack is working.</p>'+button('close','Keep building','bolt','primary wide')+button('stop','Stop build','stop','danger wide'));
    return;
  }
  send({type:'exit'});
}
function newBuild(){
  if(job){tabs('office');return}
  showResult=false;home();tabs('office');$('#office').scrollTop=0;
  $('#idea').value='';$('#idea').style.height='';$('#idea').focus();
}
function route(action){
  if(!action)return;
  if(action.startsWith('game_')){dismiss();newBuild();$('#idea').value=Kit.modes.find(m=>m.id===action.slice(5)).prompt;resizeIdea();return}
  if(action.startsWith('lab_')){lab(action.slice(4));return}
  if(action.startsWith('template_')){
    const mode=Kit.modes.find(x=>x.id===action.slice(9));dismiss();$('#idea').value=mode.prompt;resizeIdea();return;
  }
  switch(action){
    case 'close':dismiss();break;
    case 'settings':settings();break;
    case 'saveLab':if(!saving){const f=$('#scratch');saving=send({type:'save',name:'main.'+f.dataset.ext,text:f.value});if(!saving)notify('Open the Android app to export.')}break;
    case 'gh':github();break;
    case 'openRepo':{
      const repo=$('#repo').value.trim();
      if(!/^[a-zA-Z0-9-]{1,39}\/[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,99}$/.test(repo)){notify('Enter owner/repository');return}
      if(!send({type:'github',text:repo}))notify('Open in the Android app');break;
    }
    case 'floor':seats=seats[0]===0?[3,0,4]:[0,1,2];$('#floor').textContent=seats[0]===0?'Review ↗':'Studio ↙';desks();break;
    case 'mix':mixer();break;
    case 'games':gamesMenu();break;
    case 'demoMix':demoMix();break;
    case 'importJS':{const src=store.get('lab_js','');if(src)$('#logic').value=src;else notify('Save JavaScript in Code lab first.');break}
    case 'merge':combine(false);break;
    case 'mixAI':combine(true);break;
    case 'talk':chat();break;
    case 'restoreDraft':if(job||editProject)return;dismiss();tabs('code');startEditing();$('#editing').value=store.get('draft','');$('#editing').oninput();break;
    case 'reviews':reviews();break;
    case 'about':about();break;
    case 'mode':mode();break;
    case 'setup':setup();break;
    case 'offline':
      if(job){notify('Finish or stop this build first.');return}
      session=null;updateMode();dismiss();notify('Offline templates enabled');break;
    case 'connect':{
      if(job){notify('Finish or stop this build first.');return}
      let u,token=$('#token').value.trim();
      try{u=new URL($('#server').value.trim())}catch{}
      if(!u||!u.hostname.match(/^[a-zA-Z0-9.-]+$/)||u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash||u.origin==='https://wolfpack.invalid'){
        notify('Use your HTTPS server origin without a path.');return
      }
      if(!/^[a-zA-Z0-9_-]{24,160}$/.test(token)||/^sk-/i.test(token)){notify('Use the relay token from your server, never an API key.');return}
      if(!nativePort){notify('Connected mode requires the Android app.');return}
      session={url:u.origin,token};updateMode();dismiss();notify('Server selected. The next build will ask first.');break;
    }
    case 'approve':dismiss();if(session)build($('#idea').value.trim());break;
    case 'templates':templates();break;
    case 'stop':dismiss();stopJob();break;
    case 'activity':sheet('Build log','<p>'+esc(current.name)+' · '+(current.remote?'Connected AI':'Offline templates')+'</p>'+activity(current)+'<p>Tap an entry to inspect that stage.</p>');break;
    case 'checks':review(current);break;
    case 'new':newBuild();break;
    case 'saveAndGo':case 'discard':{if(action==='discard')store.set('draft','');
      let dest=$('#body').dataset.dest;dismiss();
      if(action==='saveAndGo')saveEdit();else editProject=null;
      if(!editProject)tabs(dest,true);break;
    }
    case 'paste':{
      editProject={name:'Pasted HTML',source:'',prompt:'Pasted HTML',fresh:true};
      $('#editing').value='';tabs('code',true);$('#editing').focus();break;
    }
    case 'edit':startEditing();break;
    case 'saveEdit':saveEdit();break;
    case 'cancelEdit':leaveEdit('code');break;
    case 'seeCode':case 'seePreview':
      selectProject(selected);showResult=false;home();dismiss();tabs(action==='seeCode'?'code':'preview',true);break;
    case 'code':case 'projects':case 'office':case 'preview':
      if(job&&['preview','projects'].includes(action)){notify('Finish or stop the build first.');return}
      if(modal)dismiss();tabs(action);break;
    case 'export':exportHtml(current);break;
    case 'saveFile':dismiss();exportHtml(selected);break;
    case 'copy':copyCode();break;
    case 'runCode':preview(true);break;
    case 'refresh':preview();break;
    case 'expand':$('#shell').classList.toggle('full');break;
    case 'rename':
      sheet('Rename project','<input aria-label="Project name" id="newName" maxlength="40" value="'+esc(selected.name)+'">'+button('renamed','Rename','tick','primary wide'));break;
    case 'renamed':{
      const name=$('#newName').value.trim();
      if(!name){notify('Enter a name');return}
      selected.name=name;if(!store.set('projects',projects))notify('Storage full. Name changed for this session only.');
      dismiss();recent();home();break;
    }
    case 'remove':
      sheet('Delete project?','<p>This removes “'+esc(selected.name)+'” from this device.</p>'+button('removeFinal','Delete project','trash','danger wide')+button('close','Cancel','','secondary wide'));break;
    case 'removeFinal':
      projects=projects.filter(p=>p.key!==selected.key);
      if(!store.set('projects',projects))notify('Storage unavailable. Deletion is temporary.');
      if(current.key===selected.key){selectProject(all()[0]);showResult=false;home()}
      dismiss();recent();break;
  }
}
document.addEventListener('click',e=>{
  if(e.target===$('#backdrop')){dismiss();return}
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.wolf!==undefined){agent(+d.wolf);return}
  if(d.run||d.project||d.more){
    const p=all().find(p=>p.key===(d.run||d.project||d.more));
    if(!p||job)return;
    if(d.more){projectActions(p);return}
    selectProject(p);showResult=false;home();tabs(d.run?'preview':'code',true);return;
  }
  route(d.tab||d.act);
});
function resizeIdea(){
  const t=$('#idea');t.style.height='auto';t.style.height=Math.min(120,Math.max(52,t.scrollHeight))+'px';
}
$('#idea').addEventListener('input',resizeIdea);
$('#brief').onsubmit=e=>{e.preventDefault();startBuild()};
$('#editing').oninput=()=>{if(!store.set('draft',$('#editing').value))notify('Could not save draft');$('#lineCount').textContent=$('#editing').value.split('\n').length+' lines'};
document.addEventListener('keydown',e=>{if(e.key==='Escape')goBack()});
let turn=0;desks();recent();home();updateMode();drawing=false;animate();
document.fonts.ready.then(resizeIdea);

function reviews(){
 const p=current,src=p.source||'';
 if(!src)return sheet('Project review','<p>Build or select a project first.</p>');
 const item=(ok,a,b)=>report((ok?'✓  ':'Review  · ')+(ok?a:b));
 sheet('Luna + Ghost','<h2>'+esc(p.name)+'</h2><p>Local checks on saved HTML. These look for patterns and can miss problems.</p>'+
 '<h3 style="color:#c4aaff">Luna · Design</h3>'+
 item(/<meta[^>]+viewport/i.test(src),'Mobile viewport found','Add a mobile viewport tag')+
 item(/@media|clamp\(|vmin|vw|flex-wrap|grid-template/i.test(src),'Responsive layout rules found','Try the preview in portrait and landscape')+
 item(!/<img\b(?![^>]*\balt\s*=)/i.test(src),'No missing image alt attributes detected','Add alt text to images')+
 '<h3 style="color:#66e6c9">Ghost · Security</h3>'+
 item(!/https?:\/\/|fetch\s*\(|WebSocket|XMLHttpRequest/i.test(src),'No obvious network references','Inspect external links and network calls')+
 item(!/\beval\s*\(|new Function\s*\(|\.innerHTML\s*=/i.test(src),'No obvious dynamic code or HTML insertion','Check dynamic code and HTML for untrusted input')+
 item(!/localStorage|indexedDB|document\.cookie/i.test(src),'No common persistent storage markers','Check what data the project stores')+
 '<p>Review the code before sharing. These checks cannot certify safety.</p>');
}

function exchange(){
 if(!job&&!showResult)return [[0,'What shall we make?'],[1,'A moon rover?'],[3,'With pink headlights!'],[4,'And a seat belt.'],[2,'I’ll test the jumps.'],[1,'You mean the landings?'],[2,'Those too!']];
 const p=job||current, name=p.name, checks=p.checks||[],bad=checks.filter(c=>!c.ok);
 if(job&&p.step===0)return [[0,'Pack, new brief!'],[3,'Touch controls, Alpha?'],[0,'Let’s check the plan.']];
 const lines=[[0,'Shadow, ready for '+name+'?'],[1,'On it, Alpha.'],[3,'Leave room for thumbs!']];
 if(job&&p.step===1)return lines.concat([[1,'Writing the page now.'],[2,'Save a test run for me!']]);
 lines.push([1,'Hunter, your turn.']);
 if(job)return lines.concat([[2,'Running checks now.']]);
 lines.push([2,bad.length?'Flagged '+bad.length+' check(s).':checks.length?checks.length+' checks passed!':'No test results yet.']);
 if(bad.length)lines.push([1,'First up — '+bad[0].test]);
 lines.push([3, /viewport/i.test(p.source)?'Mobile viewport is in.':'Check the viewport, Shadow.'],[4,/https?:|fetch\s*\(/i.test(p.source)?'Review the network references.':'No obvious web links.'],[0,'Who’s trying Preview?'],[2,'You take the first run!']);
 return lines;
}
function speak(){
 const lines=exchange(),[i,msg]=lines[job?(job.step===0?0:job.step===1?1+turn%3:4):turn%lines.length];
 $('#talk').innerHTML='<b style="color:'+colour(i)+'">'+pack[i].name+'</b><span>'+esc(msg)+'</span>';
 if(modal==='talk')chat();
}
function chat(){
 const p=job||current;
 const thread=exchange().map(([i,t])=>'<div class="line"><b style="color:'+colour(i)+'">'+pack[i].name+'</b>'+esc(t)+'</div>').join('');
 const html='<p>'+esc(p.name)+' · Scripted team chat</p>'+thread+
 (p.remote&&p.summary?'<h3>Alpha · Model plan</h3>'+report(p.summary):'')+
 (p.review?'<h3>Hunter · Model review</h3>'+report(p.review):'');
 if(modal==='talk'){if($('#body').dataset.last!==html){$('#body').innerHTML=html;$('#body').dataset.last=html}return}
 sheet('Pack chat',html,'talk');$('#body').dataset.last=html;
}
setInterval(()=>{if(motion&&!document.hidden&&!modal&&page==='office'){turn++;speak()}},2400);
if(store.get('draft',''))sheet('Unsaved code',report('Restore the last editor draft as a copy?')+button('restoreDraft','Restore draft','code','primary wide')+button('close','Later','','secondary wide'));

function lab(ext='py'){
 const defaults={py:'def greet(name):\n    print(f"Hello, {name}!")\n\ngreet("Pack")',cpp:'#include <iostream>\nint main() {\n    std::cout << "Hello, Pack!";\n    return 0;\n}',js:'function greet(name) {\n  return "Hello, " + name;\n}\nconsole.log(greet("Pack"));'};
 sheet('Code lab','<p>Local scratchpads · autosaved on this device. Export to run with your own tools.</p><div class="row">'+['py','cpp','js'].map(k=>button('lab_'+k,{py:'Python',cpp:'C++',js:'JS'}[k],'',ext===k?'primary':'secondary')).join('')+'</div><textarea id="scratch" maxlength="170000" aria-label="Source code" spellcheck="false"></textarea>'+button('saveLab','Export main.'+ext,'download','primary wide')+button('gh','Open GitHub upload','folder','secondary wide'));
 const field=$('#scratch');field.value=store.get('lab_'+ext,defaults[ext]);field.dataset.ext=ext;
 field.oninput=()=>{if(!store.set('lab_'+ext,field.value))notify('Storage full. Export now.')};
}
function github(){
 sheet('GitHub upload','<p>Export your file first. Enter an existing repository to open its main branch upload page. Choose the file and confirm the commit on GitHub. No code is sent automatically.</p><input id="repo" placeholder="owner/repository">'+button('openRepo','Open GitHub','right','primary wide'));
}

function gamesMenu(){
 if(job||editProject)return;
 const ids=['salvo','sprint','rebound','space','memory'];
 sheet('Game library','<p>Pick a game to fill in a new brief. Offline builds use presets. Try “triple laser”, “wide paddle” or “shields” in the new arcade games.</p>'+ids.map(id=>{
 const m=Kit.modes.find(x=>x.id===id);
 return option('game_'+id,m.kind,id==='space'?'Steer through asteroids. No weapons.':m.hint,m.icon)
 }).join(''));
}
function mixer(){
 if(job||editProject)return;
 sheet('Mix code','<div id="mixbox"><p>Choose a project. Your original stays unchanged. Only use code you trust.</p><select id="base" aria-label="Base project">'+all().map((p,i)=>'<option value="'+i+'" '+(p===current?'selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select>'+
 button('demoMix','Try a pause button','play','secondary wide')+
 '<label>HTML fragment<textarea id="frag" maxlength="16000" placeholder="Buttons or other elements"></textarea></label><label>CSS<textarea id="styles" maxlength="16000" placeholder="Styles for the new elements"></textarea></label><label>JavaScript<textarea id="logic" maxlength="24000" placeholder="Events and game logic"></textarea></label>'+
 button('importJS','Load Code lab JavaScript','code','secondary wide')+
 button('merge','Combine offline as a copy','plus','primary wide')+
 (session?'<label>Instructions for Shadow<textarea id="change" maxlength="800" placeholder="Explain how the pieces should work together"></textarea></label>'+button('mixAI','Review AI request','cloud','secondary wide'):'<p>Connect a v0.4 relay from Build mode to ask Shadow to integrate your code with AI.</p>')+'</div>','mix');
}
function demoMix(){
 $('#frag').value='<button id="wpPause">Pause</button>';
 $('#styles').value='#wpPause{position:fixed;bottom:8px;right:8px;z-index:10;font:600 13px system-ui;background:#24213b;color:white;padding:10px 16px;border:1px solid #8e88cf;border-radius:30px}';
 $('#logic').value="const pause=document.querySelector('#wpPause');\npause.onclick=()=>{window.wpPaused=!window.wpPaused;pause.textContent=window.wpPaused?'Resume':'Pause'};";
 notify('Pause works on the new arcade games.',1100);
}
function combine(ai){
 const p=all()[Number($('#base').value)],html=$('#frag').value.trim(),css=$('#styles').value.trim(),js=$('#logic').value.trim();
 if(!p||job)return;
 if(!html&&!css&&!js&&!ai){notify('Add some code first.');return}
 if(/<\/?script\b|<\/?style\b/i.test(html)||/<\/style/i.test(css)||/<\/script/i.test(js)){notify('Use separate fields without script or style tags.');return}
 if(js.includes('window.wpPaused')&&!p.source.includes('if(window.wpPaused)')&&!ai){notify('Choose a v0.4 shooter, racer or brick breaker.');return}
 const end=p.source.toLowerCase().lastIndexOf('</body>');
 const source=p.source.slice(0,end<0?undefined:end)+'\n<style>\n'+css+'\n</style>\n'+html+'\n<script>\n(()=>{\n'+js+'\n})();\n</script>\n'+(end<0?'':p.source.slice(end));
 if(source.length>180000){notify('Combined project exceeds 180,000 characters.');return}
 if(ai&&session){
   const prompt=$('#change').value.trim()||'Integrate these additions into the project. Keep existing gameplay and controls.';
   sheet('Send project to AI?',report(prompt)+'<p>Send the full source of '+esc(p.name)+' and all three additions ('+source.length+' characters) to '+esc(session.url)+' and its model. Remove secrets first. Up to three calls may cost money.</p>'+button('sendMix','Send and build a copy','cloud','primary wide')+button('close','Cancel','','secondary wide'));
   $('[data-act=sendMix]').onclick=()=>{dismiss();build(prompt,null,source)};
   return;
 }
 const copy={key:key(),id:'custom',kind:'Code mix',name:p.name.slice(0,31)+' remix',date:Date.now(),source,summary:'HTML, CSS and JavaScript combined locally. Structure checks only. Review before running.',prompt:'Mix code',accent:p.accent,checks:Kit.check(source)};
 clearTimeout(notice);$('#toast').classList.remove('show');dismiss();saveProject(copy);showResult=true;home();$('#office').scrollTop=0;
}
