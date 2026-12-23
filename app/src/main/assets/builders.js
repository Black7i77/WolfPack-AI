if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...items){this.textContent="";this.append(...items)};
if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return this.split(a).join(b)};
/* The offline engine recognises a small vocabulary and emits portable HTML.
 * Only trusted, unmodified starter programs get the automatic click tests. */
'use strict';
const Kit=(()=>{
  const colors={purple:'#b291ff',violet:'#b291ff',lavender:'#c2aeff',blue:'#71b5ff',pink:'#ff8bc9',red:'#ff7885',orange:'#ff9c61',yellow:'#ffda68',gold:'#ffd97d',green:'#6beab1',mint:'#75f2ce',aqua:'#63e8e8',teal:'#47d9ce',cyan:'#68e7ff',white:'#f2f4ff'};
  const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function space(){
    const c=document.querySelector('canvas'),ctx=c.getContext('2d');
    const start=document.querySelector('#start'),panel=document.querySelector('section'),score=document.querySelector('#points');
    let rocks=[],stars=[],t=0,last=0,run=false,x=180,target=180,elapsed=0,cmd=0,spawn=0;
    for(let i=0;i<85;i++)stars.push([Math.random()*360,Math.random()*540,Math.random()*1.8+.6]);
    function aim(e){
      const r=c.getBoundingClientRect();
      target=(e.clientX-r.left)*360/r.width;
    }
    c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);aim(e)};
    c.onpointermove=e=>{if(e.buttons)aim(e)};
    document.onkeydown=e=>{if(e.key==='ArrowLeft')cmd=-1;if(e.key==='ArrowRight')cmd=1};
    document.onkeyup=()=>{cmd=0};
    start.onclick=()=>{
      panel.hidden=true;
      x=target=180;rocks=[];elapsed=0;spawn=0;run=true;last=performance.now();score.textContent='0';
      document.body.dataset.started='yes';c.focus();
    };
    function square(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
    function ship(x,y){
      const jet=8+Math.floor(Math.sin(t/75)*4);
      square(x-4,y+8,8,jet,'#fe7c52');square(x-2,y+8,4,jet+4,'#ffda72');
      square(x-14,y+3,28,7,accent);square(x-9,y-2,18,11,accent);
      square(x-6,y-9,12,19,'#d9ebff');square(x-3,y-15,6,14,'#ffffff');
      square(x-3,y-6,6,9,'#232042');square(x-2,y-5,4,4,accent);
      square(x-14,y+7,4,5,'#d9dfff');square(x+10,y+7,4,5,'#d9dfff');
    }
    function frame(now){
      let dt=Math.min((now-last)/1000,.05);last=now;t=now;
      let sky=ctx.createLinearGradient(0,0,0,540);
      sky.addColorStop(0,'#080a22');sky.addColorStop(.63,'#1d174b');sky.addColorStop(1,'#422269');
      square(0,0,360,540,sky);
      for(const star of stars){
        star[1]=(star[1]+star[2]*dt*(run?92:12))%540;
        square(star[0],star[1],star[2],star[2],star[2]>2?'#eeeaff':'#9387cb');
      }
      ctx.fillStyle='#9259c466';ctx.beginPath();ctx.arc(265,140,45,0,7);ctx.fill();
      ctx.strokeStyle='#c3a0ff99';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(265,140,67,11,-.4,0,7);ctx.stroke();
      if(run){
        elapsed+=dt;spawn-=dt;
        if(spawn<=0){
          rocks.push({x:15+Math.random()*330,y:-15,r:9+Math.random()*10,v:Math.min(400,127*speed+elapsed*4+Math.random()*30)});
          spawn=Math.max(.25,.73/speed-elapsed*.012);
        }
        target=Math.min(344,Math.max(16,target+cmd*dt*285));
        x+=(target-x)*Math.min(1,dt*14);score.textContent=String(Math.floor(elapsed*10));
        rocks=rocks.filter(r=>r.y<566);
      }
      for(const rock of rocks){
        if(run)rock.y+=rock.v*dt;
        const r=rock.r,a=rock.x,b=rock.y;
        square(a-r,b-r*.57,r*2,r*1.14,'#8c6f96');
        square(a-r*.66,b-r,1.32*r,r*2,'#a284a5');
        square(a-r*.52,b-r,r*.95,4,'#e9acac');
        square(a-r*.6,b-r*.4,r*.6,r*.55,'#604976');
        square(a+r*.1,b+r*.22,r*.5,r*.5,'#664d77');
        if(run&&Math.hypot(x-a,469-b)<r+9){
          run=false;panel.hidden=false;
          document.querySelector('h1').textContent='Score '+score.textContent;
          start.textContent='Fly again';
        }
      }
      ship(x,469);requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function clock(){
    const timer=document.querySelector('#timer'),start=document.querySelector('#start'),field=document.querySelector('#minutes');
    let seconds=minutes*60,end=0;
    function render(){
      timer.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
      document.querySelector('#ring').style.setProperty('--angle',(seconds/(minutes*60)*360)+'deg');
      start.textContent=end?'Pause':seconds===0?'Start again':seconds<minutes*60?'Resume':'Start';
    }
    function reset(){
      end=0;minutes=Math.round(Math.min(99,Math.max(1,Number(field.value)||25)));
      field.value=minutes;seconds=minutes*60;render();
    }
    field.onchange=reset;
    document.querySelector('#reset').onclick=reset;
    start.onclick=()=>{
      if(end)end=0;
      else{if(!seconds)reset();end=Date.now()+seconds*1000}
      render();
    };
    setInterval(()=>{
      if(end){
        seconds=Math.max(0,Math.ceil((end-Date.now())/1000));
        if(!seconds)end=0;
        render();
      }
    },200);render();
  }
  function tasks(){
    const form=document.querySelector('#entry'),input=document.querySelector('input'),list=document.querySelector('ul');
    let rows=[];
    try{rows=JSON.parse(localStorage.getItem('pack:'+document.title)||'[]')}catch{}
    function render(){
      list.replaceChildren();
      rows.forEach((item,i)=>{
        const row=document.createElement('li'),check=document.createElement('input'),label=document.createElement('span'),del=document.createElement('button');
        check.type='checkbox';check.checked=item.done;check.setAttribute('aria-label','Complete '+item.title);
        check.onchange=()=>{item.done=check.checked;render()};
        label.textContent=item.title;
        if(item.done)label.style.cssText='text-decoration:line-through;color:#89849c';
        del.textContent='×';del.setAttribute('aria-label','Remove '+item.title);
        del.onclick=()=>{rows.splice(i,1);render()};
        row.append(check,label,del);list.append(row);
      });
      document.querySelector('small').textContent=rows.length?rows.filter(r=>r.done).length+' / '+rows.length+' done':'Add your first task';
      try{localStorage.setItem('pack:'+document.title,JSON.stringify(rows))}catch{}
    }
    input.onkeydown=e=>{if(e.key==='Enter')form.querySelector('button').click()};
    form.querySelector('button').onclick=e=>{
      e.preventDefault();if(!input.value.trim())return;
      rows.push({title:input.value.trim(),done:false});input.value='';render();
    };
    render();
  }
  function memory(){
    const board=document.querySelector('#board'),note=document.querySelector('p');
    let selected=[],won=0,moves=0,timeout;
    function deal(){
      clearTimeout(timeout);board.replaceChildren();won=moves=0;selected=[];
      const pairs=speed>1?8:speed<1?4:6;
      const set=Array.from('☽★●◆✿☀▲♥').slice(0,pairs),deck=[...set,...set];
      for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
      note.textContent='Find '+pairs+' pairs';
      deck.forEach(symbol=>{
        const card=document.createElement('button');
        card.textContent='?';
        card.onclick=()=>{
          if(selected.length===2||card.disabled)return;
          card.textContent=symbol;card.disabled=true;selected.push(card);
          if(selected.length===2){
            moves++;note.textContent='Moves · '+moves;
            if(selected[0].textContent===symbol){
              won++;selected=[];if(won===pairs)note.textContent='All pairs found in '+moves+' moves!';
            }else timeout=setTimeout(()=>{selected.forEach(b=>{b.disabled=false;b.textContent='?'});selected=[]},750);
          }
        };
        board.append(card);
      });
    }
    document.querySelector('#reset').onclick=deal;deal();
  }
  function pad(){
    const c=document.querySelector('canvas'),pen=c.getContext('2d');
    pen.lineCap='round';pen.lineWidth=14;pen.strokeStyle=accent;
    function point(e){const b=c.getBoundingClientRect();return [(e.clientX-b.left)*720/b.width,(e.clientY-b.top)*720/b.height]}
    function draw(e){if(c.hasPointerCapture(e.pointerId)){pen.lineTo(...point(e));pen.stroke()}}
    c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pen.beginPath();let [x,y]=point(e);pen.moveTo(x,y);pen.lineTo(x+.1,y);pen.stroke()};
    c.onpointermove=draw;
    document.querySelector('input').oninput=e=>pen.strokeStyle=e.target.value;
    document.querySelector('#reset').onclick=()=>pen.clearRect(0,0,720,720);
  }
  function arcade(make){
    const c=document.querySelector('canvas'),g=c.getContext('2d'),panel=document.querySelector('section'),btn=document.querySelector('#start');
    const box=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
    const disc=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
    const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
    const s={x:180,t:0,points:0,lives:mods.shield?5:3};
    const rand=n=>Math.random()*n;
    let live=false,frame,prev,dir=0,best=0;
    const stars=Array.from({length:120},()=>[rand(360),rand(540),1+rand(2)]);
    function finish(title){
      live=false;best=Math.max(best,s.points);panel.hidden=false;
      panel.querySelector('h1').textContent=title;
      panel.querySelector('p').textContent='Score '+s.points+'   •   Best this session '+best;
      btn.textContent='Play again';
    }
    function hit(){if(--s.lives<=0)finish('Run over')}
    function aim(e){let r=c.getBoundingClientRect();s.x=clamp(360*(e.clientX-r.left)/r.width,20,340)}
    c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);aim(e)};
    c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))aim(e)};
    document.onkeydown=e=>{dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0};
    document.onkeyup=()=>dir=0;
    function loop(now){
      let dt=Math.min(.035,(now-prev)/1000);prev=now;
      if(window.wpPaused){requestAnimationFrame(loop);return}
      if(live){s.t+=dt;s.x=clamp(s.x+dir*dt*320,20,340)}
      let sky=g.createLinearGradient(0,0,0,540);
      sky.addColorStop(0,'#060a21');sky.addColorStop(1,'#342052');box(0,0,360,540,sky);
      for(const [x,y,r] of stars)box(x,(y+now*r*.018)%540,r,r,'#b1cafa99');
      if(live){
        frame(dt);
        box(0,0,360,37,'#08091feb');g.font='bold 15px monospace';g.fillStyle=accent;
        g.fillText('◆ '+s.points,14,24);g.fillText('LIFE '+s.lives,278,24);
      }
      requestAnimationFrame(loop);
    }
    btn.onclick=()=>{
      Object.assign(s,{x:180,t:0,points:0,lives:mods.shield?5:3});
      frame=make({s,g,box,disc,rand,hit,finish,clamp});live=true;panel.hidden=true;
      document.body.dataset.started='yes';c.focus();
    };
    prev=performance.now();requestAnimationFrame(loop);
  }
  function salvo({s,g,box,disc,rand,hit,finish}){
    let shots=[],foes=[],dust=[],cool=0,spawn=0,kills=0,boss=false,attack=0,bullets=[];
    return dt=>{
      if(!boss&&(kills>=10||s.t>23)){boss=true;foes=[{x:180,y:90,hp:22,big:true}]}
      if(!boss&&(spawn-=dt)<=0){spawn=.8/speed;foes.push({x:22+rand(316),y:22,hp:1})}
      if((cool-=dt)<=0){cool=.17;for(const dx of mods.split?[-80,0,80]:[0])shots.push({x:s.x,y:463,dx})}
      for(const b of shots){b.y-=dt*460;b.x+=dt*b.dx;box(b.x-2,b.y,4,14,accent)}
      for(const a of foes){
        if(a.big){
          a.x=180+110*Math.sin(s.t*1.7);
          if((attack-=dt)<0){attack=.8/speed;bullets.push({x:a.x,y:110,v:(s.x-a.x)*.52})}
          box(82,46,196,4,'#54204c');box(82,46,196*a.hp/22,4,'#ff547c');
        }else a.y+=dt*speed*(85+s.t*2);
        let r=a.big?36:14;
        box(a.x-r,a.y-5,2*r,10,'#ff4f87');box(a.x-r*.5,a.y-r/2,r,r,'#b94bb2');
        box(a.x-6,a.y-4,12,6,'#ffec98');
        for(const b of shots)if(b.y>0&&Math.abs(a.x-b.x)<r+2&&Math.abs(a.y-b.y)<r*.65+6){
          b.y=-40;a.hp--;s.points+=10;
          for(let k=0;k<9;k++)dust.push({x:a.x,y:a.y,v:rand(180)-90,w:rand(180)-90,t:.32});
          if(!a.hp){kills++;if(a.big){s.points+=500;finish('Sector clear');return}break}
        }
        if(a.hp&&Math.abs(a.y-477)<19&&Math.abs(a.x-s.x)<25){hit();a.hp=0}
      }
      for(let b of bullets){b.x+=dt*b.v;b.y+=dt*205;disc(b.x,b.y,6,'#ffaf65');if(Math.hypot(b.x-s.x,b.y-477)<19){hit();b.y=600}}
      for(let p of dust){p.x+=dt*p.v;p.y+=dt*p.w;p.t-=dt;disc(p.x,p.y,2,'#ffb874')}
      dust=dust.filter(p=>p.t>0);bullets=bullets.filter(b=>b.y<540);foes=foes.filter(a=>a.hp&&a.y<540);shots=shots.filter(b=>b.y>0);
      box(s.x-3,490,6,12+rand(10),'#ffa84a');
      g.fillStyle=accent;g.beginPath();g.moveTo(s.x,454);g.lineTo(s.x+21,494);g.lineTo(s.x,487);g.lineTo(s.x-21,494);g.fill();disc(s.x,476,5,'white');
    }
  }
  function sprint({s,box,disc,rand,hit,finish,clamp}){
    let traffic=[],next=0,distance=0;
    function car(x,y,color){
      box(x-16,y-28,32,56,color);box(x-13,y-16,26,27,'#131530');
      box(x-10,y-9,20,15,color);for(let k of [-12,7]){box(x+k,y-26,5,4,'#fff');box(x+k,y+22,5,4,'#ff4354')}
    }
    return dt=>{
      let v=speed*(185+s.t*4);distance+=dt*v;s.x=clamp(s.x,62,298);
      box(36,0,288,540,'#17182e');
      for(let x of [37,319])box(x,0,4,540,'#ff69b5');
      for(let y=distance%74-74;y<540;y+=74){
        for(let x of [131,227])box(x,y,3,39,'#707091');
        for(let x of [17,339])box(x,y,4,26,accent)
      }
      if((next-=dt)<0){next=205/v;traffic.push({x:84+96*Math.floor(rand(3)),y:-32,coin:rand(1)<.35})}
      for(const a of traffic){
        a.y+=dt*v;
        if(a.coin){disc(a.x,a.y,13,'#ffd884');disc(a.x,a.y,7,'#d38525')}else car(a.x,a.y,'#ed5c87');
        if(Math.abs(a.y-455)<(a.coin?35:53)&&Math.abs(s.x-a.x)<30){if(a.coin)s.points+=50;else hit();a.gone=true}
        if(a.y>570){s.points+=5;a.gone=true}
      }
      traffic=traffic.filter(a=>!a.gone);car(s.x,455,accent);
      box(0,38,360*Math.min(1,distance/7000),4,accent);if(distance>=7000&&s.lives)finish('Finish line');
    }
  }
  function rebound({s,box,disc,hit,finish,clamp}){
    let x=180,y=400,vx=133,vy=-218,tiles=[],w=mods.wide?118:80;
    for(let i=0;i<42;i++)tiles.push({x:13+i%7*48,y:75+Math.floor(i/7)*24,color:[accent,'#ff85b0','#fcd782'][i%3]});
    return dt=>{
      s.x=clamp(s.x,w/2,360-w/2);x+=vx*dt*speed;y+=vy*dt*speed;
      if(x<7||x>353){vx=-vx;x=clamp(x,7,353)}
      if(y<47)vy=Math.abs(vy);
      if(y>=473&&y<492&&vy>0&&Math.abs(x-s.x)<w/2+5){vy=-Math.abs(vy);vx=330*(x-s.x)/w}
      if(y>547){hit();x=s.x;y=420;vy=-218;vx=133}
      for(const b of tiles){
        box(b.x,b.y,44,19,b.color);box(b.x,b.y,44,3,'#ffffff60');
        if(Math.abs(x-b.x-22)<27&&Math.abs(y-b.y-9)<15){b.dead=true;vy=-vy;s.points+=25;break}
      }
      tiles=tiles.filter(b=>!b.dead);if(!tiles.length)finish('Board cleared');
      box(s.x-w/2,480,w,10,accent);disc(x,y,12,'#ffffff33');disc(x,y,7,'white')
    }
  }
  const games=[
    ['salvo','Nova Siege','Space shooter',/shoot|laser|boss battle|galactic war|invader|blaster|space combat|enemy ship/i,'cyan','Drag to steer. Auto-fire through the wave and defeat the mothership.',salvo,'Build a space shooter with a triple laser and shields.'],
    ['sprint','Midnight Circuit','Road racer',/\b(race|racer|racing|traffic|highway|driving|cars?)\b/i,'mint','Drag to steer. Dodge traffic, collect coins and cross the finish line.',sprint,'Build a fast car racing game with shields.'],
    ['rebound','Prism Drop','Brick breaker',/brick|breakout|paddle|rebound/i,'pink','Drag the paddle. Clear all 42 bricks without dropping the ball.',rebound,'Make an easy brick breaker with a wide paddle.']
  ].map(([id,name,kind,key,color,hint,run,prompt])=>({id,name,kind,key,default:color,hint,run,prompt,arcade:true,icon:id==='salvo'?'rocket':id==='sprint'?'bolt':'grid',
    html:'<canvas width="360" height="540" tabindex="0" aria-label="'+kind+'"></canvas><section><small>WOLF STUDIO • '+kind.toUpperCase()+'</small><h1>@title</h1><p>'+hint+'</p><button id="start">Play</button></section>',
    css:'body{background:#060a21}main{position:relative;width:min(100vw,66.66vh);padding:0}canvas{width:100%;display:block;touch-action:none;outline:none}section{position:absolute;top:50%;transform:translateY(-50%);left:6%;width:88%;padding:24px 15px;border:1px solid #ffffff38;border-radius:24px;background:#14132bea}small{display:block;color:var(--accent);letter-spacing:2px;margin-bottom:18px}button{width:80%}',
    checks:'const b=q("#start");b.click();return [!!q("canvas").getContext("2d"),document.body.dataset.started==="yes" && q("section").hidden]',labels:['Canvas ready','Play starts '+kind]}));
  const modes=[
    {id:'space',name:'Orbit Rush',kind:'Space game',icon:'rocket',hint:'Speed and ship colour',prompt:'Build a space game with a purple ship that dodges asteroids.',key:/space|asteroid|rocket|alien|galax|cosmo|dodge|starship|orbit|spaceship/i,default:'purple',run:space,
    html:'<canvas width="360" height="540" tabindex="0" aria-label="Space game"></canvas><div id="score">SCORE &nbsp; <b id="points">0</b></div><section><h1>@title</h1><p>Drag the ship to dodge asteroids.</p><button id="start">Launch</button></section>',
    css:'body{background:#080a22}main{width:min(100vw,66.66vh);position:relative;overflow:hidden;padding:0}canvas{display:block;width:100%;touch-action:none;outline:none}section{position:absolute;top:31%;width:100%;background:#191435ca;padding:20px 10px}#score{position:absolute;top:20px;left:22px;font:14px monospace;pointer-events:none}b{color:var(--accent)}',
    checks:'const launch=q("#start");launch.click();return [!!q("canvas").getContext("2d"),document.body.dataset.started==="yes" && q("section").hidden]',labels:['Game canvas initialised','Launch starts the game']},
    {id:'clock',name:'Focus Flow',kind:'Focus timer',icon:'timer',hint:'Minutes and ring colour',prompt:'Make a 25 minute mint focus timer.',key:/timer|pomodoro|focus|countdown/i,default:'mint',run:clock,
    html:'<h1>@title</h1><div id="ring"><b id="timer"></b></div><p><label><input type="number" id="minutes" min="1" max="99" value="@minutes"> min</label></p><button id="start">Start</button> <button id="reset">Reset</button>',
    css:'#ring{background:conic-gradient(var(--accent) var(--angle),#302943 0deg);border-radius:50%;width:min(65vw,240px);aspect-ratio:1;display:grid;place-items:center;margin:25px auto}#timer{display:grid;place-items:center;width:94%;height:94%;border-radius:50%;background:#171528;font: bold clamp(28px,10vw,54px) monospace}#minutes{width:72px;text-align:center}#reset{background:#312c48;color:white}button{margin:4px}',
    checks:'const start=q("#start");start.click();let on=start.textContent==="Pause";q("#reset").click();return [on,start.textContent==="Start" && q("#timer").textContent.endsWith(":00")]',labels:['Start switches to pause','Reset restores the clock']},
    {id:'tasks',name:'Day List',kind:'Task list',icon:'list',hint:'List name and accent colour',prompt:'Create a blue to-do list called "Day List".',key:/to-? ?do|tasks?|checklist|shopping list|list app/i,default:'blue',run:tasks,
    html:'<h1>@title</h1><div id="entry"><input aria-label="New task" placeholder="New task" required maxlength="120"><button>Add</button></div><ul></ul><small></small>',
    css:'main{text-align:left}ul{list-style:none;padding:0}li,#entry{display:flex;gap:10px;align-items:center;margin:10px 0}li{background:#211e36;padding:10px 12px;border-radius:14px}li span,#entry input{flex:1;min-width:0;overflow-wrap:anywhere}li button{padding:6px 12px;color:#ffa7b7;background:#37233c;font-size:22px}input[type=checkbox]{width:24px;height:24px;accent-color:var(--accent)}small{color:var(--accent);font-size:14px}',
    checks:'q("input").value="Task";q("#entry button").click();let made=!!q("li");q("li input").click();let done=q("li input").checked;q("li button").click();return [made,done&&!q("li")]',labels:['New task appears','Complete and remove work']},
    {id:'memory',name:'Twin Stars',kind:'Memory game',icon:'cards',hint:'Difficulty and card colour',prompt:'Build a pink memory matching game on easy.',key:/memory|pairs|match(ing)? (game|card)|flip card/i,default:'pink',run:memory,
    html:'<h1>@title</h1><p></p><div id="board"></div><button id="reset">Shuffle</button>',
    css:'#board{display:grid;gap:8px;grid-template-columns:repeat(4,1fr);margin:24px 0}#board button{aspect-ratio:1;background:#25213e;color:var(--accent);font-size:26px;border:1px solid #514865;padding:0}#board button:disabled{background:var(--accent);color:#141328;opacity:1}',
    checks:'let b=q("#board button");b.click();let flip=b.disabled&&b.textContent!=="?";q("#reset").click();return [flip,!q("#board button").disabled]',labels:['Card reveals its symbol','Shuffle clears the board']},
    {id:'pad',name:'Glow Ink',kind:'Sketch pad',icon:'pen',hint:'Canvas name and pen colour',prompt:'Make a sketch pad with a gold pen.',key:/draw|sketch|paint|doodle/i,default:'gold',run:pad,
    html:'<h1>@title</h1><canvas width="720" height="720" aria-label="Drawing area"></canvas><input aria-label="Ink colour" type="color" value="@accent"> <button id="reset">Clear</button>',
    css:'canvas{background:#0a0a19;display:block;border:1px solid #363150;border-radius:16px;width:100%;margin:20px 0;touch-action:none}input{vertical-align:middle;width:60px;height:46px;padding:4px}',
    checks:'const c=q("canvas").getContext("2d");c.fillRect(0,0,1,1);let ink=c.getImageData(0,0,1,1).data[3];q("#reset").click();return [!!ink,!c.getImageData(0,0,1,1).data[3]]',labels:['Ink appears on canvas','Clear removes ink']}
  ];
  modes.push(...games);
  function plan(prompt,choice){
    let t=prompt.toLowerCase().replace(/["“][^"”]*["”]/g,'');
    let m=modes.find(x=>x.id===choice);
    if(!m){
      if(/\b(3d|multiplayer|open world|rpg|platformer|chess|football|zombies?|minecraft|snake|fps|first.person)\b/.test(t))return null;
      const matches=games.filter(x=>x.key.test(t));
      if(matches.length>1)return null;
      m=matches[0]||modes.slice(1,5).find(x=>x.key.test(t))||(/\b(space|asteroids?|rocket|alien|galaxy|starship|orbit|spaceship)\b/.test(t)?modes[0]:null);
    }
    if(!m)return null;
    let name=prompt.match(/["“]([^"”\n]{1,38})["”]/)?.[1]||prompt.match(/(?:called|named)\s+([^.,!\n]{1,38})/i)?.[1]?.split(/\s+with\s+/i)[0]||m.name;
    name=name.trim().slice(0,38)||m.name;
    const minutes=Number(t.match(/\b([1-9]\d?)\s*-?\s*min/)?.[1]||25);
    const color=t.match(new RegExp('\\b('+Object.keys(colors).join('|')+')\\b'))?.[1]||m.default;
    const speed=/hard|fast|difficult/.test(t)?1.45:/easy|slow|relax/.test(t)?.72:1;
    const detail=({space:(speed>1?'Fast':speed<1?'Slow':'Normal')+' flight, '+color+' ship',clock:minutes+' min, '+color+' dial',memory:(speed>1?8:speed<1?4:6)+' pairs, '+color+' cards',tasks:color+' accents',pad:color+' ink'})[m.id];
    const mods={shield:!!m.arcade&&/\b(shields?|extra lives)\b/.test(t),split:m.id==='salvo'&&/triple|spread|three lasers/.test(t),wide:m.id==='rebound'&&/wide|big paddle/.test(t)};
    const specs=[m.hint,speed>1?'Fast':speed<1?'Easy':'Normal',mods.shield?'5 lives':'3 lives',mods.split?'Triple laser':'',mods.wide?'Wide paddle':''].filter(Boolean).join(' · ');
    return {id:m.id,name,minutes,color,speed,mods,accent:colors[color],summary:m.kind+' · '+(m.arcade?specs:detail)+'. One HTML file with touch controls.'};
  }
  function* write(p){
    const m=modes.find(x=>x.id===p.id), title=escapeText(p.name);
    yield '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>'+title+'</title>\n';
    yield '<style>\n:root { --accent: '+p.accent+'; color-scheme: dark }\n* { box-sizing: border-box }\nbody { margin:0; min-height:100vh; display:grid; place-items:center; font-family:system-ui,sans-serif; color:#f8f6ff; background:radial-gradient(ellipse at top,#292247,#10101e 68%) }\nmain { width:min(100%,440px); text-align:center; padding:20px }\nh1 { font-size:clamp(25px,8vw,38px); line-height:1.12; letter-spacing:-1px; margin:5px 0 15px; overflow-wrap:anywhere }\np { color:#d5cfea; margin:16px auto }\nbutton,input { font:inherit; border:0; border-radius:12px; padding:13px 16px; background:#292642; color:white }\nbutton { font-weight:bold; cursor:pointer; background:var(--accent); color:#171427; touch-action:manipulation }\n';
    yield m.css.replaceAll('}','}\n')+'</style>\n</head>\n<body>\n<main>\n';
    yield m.html.replaceAll('><','>\n<').replaceAll('@minutes',p.minutes).replaceAll('@accent',p.accent).replaceAll('@title',()=>title)+'\n</main>\n';
    yield '<script>\n"use strict";\nconst accent = "'+p.accent+'";\nlet minutes = '+p.minutes+';\nconst speed = '+p.speed+';\n';
    if(m.arcade)yield 'const mods='+JSON.stringify(p.mods)+';\n'+arcade.toString()+'\n';
    const lines=m.run.toString().split('\n');
    for(let i=0;i<lines.length;i+=5)yield lines.slice(i,i+5).join('\n')+'\n';
    yield (m.arcade?'arcade('+m.id+')':m.id+'()')+';\n</script>\n</body>\n</html>';
  }
  function check(source){
    const doc=new DOMParser().parseFromString(source,'text/html');
    return [
      {test:'HTML document and title',ok:/<!doctype html/i.test(source)&&!!doc.title&&/<\/html>/i.test(source)},
      {test:'Mobile viewport',ok:!!doc.querySelector('meta[name="viewport"]')},
      {test:'Self-contained assets',ok:!doc.querySelector('script[src],link[rel="stylesheet"],img[src^="http"],iframe,object,embed')},
      {test:'Interactive controls',ok:!!doc.querySelector('button,canvas,input,textarea,[role="button"],select,a[href]')}
    ];
  }
  return {modes,colors,plan,write,check,escapeText};
})();
