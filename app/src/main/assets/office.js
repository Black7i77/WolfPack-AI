/* Hand-pixelled sprites and lighting for WolfPack HQ. No network assets. */
'use strict';
const HQ = (() => {
  const swatches = [
    ['#ac8cff','#7954e2','#483393','#d8beff','#eeecff','#c0c6f5','#8b90ce','#666ca3','#49446f','#ffafae','#191b37'],
    ['#52e4f0','#17a9cc','#22609b','#b2fcff','#8c9abd','#596783','#424768','#303354','#20203d','#ae78a0','#71e6ff'],
    ['#ffae68','#ee733d','#963853','#ffe3ad','#fff0cf','#ffca95','#e88555','#c1533c','#743043','#ff9894','#301935']
,['#ff9eca','#de62ad','#913e85','#ffdde9','#fff3fa','#ffdaec','#da95be','#ad698f','#633f67','#de7495','#442143'],
    ['#75efbd','#20b99e','#26687c','#ccffee','#e3fff5','#a9d5d1','#699896','#477577','#264856','#8ccac4','#123b49']
  ];
  let ctx, seed=37;
  const ink='#101127';
  function rng() {seed=(seed*16807)%2147483647;return seed/2147483647}
  function box(x,y,w,h,c) {
    ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h));
  }
  function stroke(x,y,w,h,c) {box(x,y,w,1,c);box(x,y+h-1,w,1,c);box(x,y,1,h,c);box(x+w-1,y,1,h,c)}
  function line(x,y,x2,y2,c,th=1) {
    let n=Math.max(1,Math.abs(x2-x),Math.abs(y2-y));
    for(let i=0;i<=n;i++) box(Math.round(x+(x2-x)*i/n),Math.round(y+(y2-y)*i/n),th,th,c);
  }
  function dot(x,y,r,c) {
    for(let j=-r;j<=r;j++){
      const w=Math.floor(Math.sqrt(r*r-j*j+.15));box(x-w,y+j,2*w+1,1,c);
    }
  }
  function grad(y,end,colors) {
    let g=ctx.createLinearGradient(0,y,0,end);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  }
  function glow(x,y,r,c,alpha=.5) {
    ctx.save();ctx.globalAlpha*=alpha;
    let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c+'00');
    box(x-r,y-r,2*r,2*r,g);ctx.restore();
  }
  function mirror(fn){ctx.save();fn();ctx.scale(-1,1);fn();ctx.restore()}
  function buildSky(){
    seed=321;
    box(0,0,240,146,grad(0,80,['#171648','#483592','#8960c5','#e77fb6','#ffb498']));
    glow(173,34,46,'#eea7ff',.22);
    for(let i=0;i<118;i++)box(rng()*240,rng()*52,1,1,['#d5b7ff','#917add','#6159ad'][i%3]);
    for(let i=0;i<24;i++){
      let x=rng()*242-15,y=21+rng()*30,w=10+rng()*22;
      box(x,y,w,1,'#f9aafa42');box(x+4,y-1,w-11,1,'#df91fb40');
      box(x+9,y-2,w-17,1,'#c17beb42');
    }
    glow(150,23,22,'#ffd8ee',.5);
    for(let j=-9;j<=9;j++)for(let k=-9;k<=9;k++){
      if(k*k+j*j<=77&&(k-4)*(k-4)+(j+3)*(j+3)>70) box(150+k,23+j,1,1,j>5?'#ffdbdb':'#fff6df');
    }
    // Far mountain silhouettes against the last light.
    for(let x=0;x<240;x++){
      let y=54+Math.sin(x*.14)*3+Math.sin(x*.07)*4+rng()*2;
      box(x,y,1,40,'#8851a3');
    }
    for(let j=0;j<3;j++){
      let x=-2;
      while(x<240){
        let w=Math.floor(3+rng()*7+j*4),y=Math.floor(42+j*8+rng()*(14+j*4));
        let c=['#694594','#463779','#2c285b'][j],s=['#9459a5','#5c488b','#3b376d'][j];
        box(x,y,w,76,c);box(x,y,2,70,s);box(x,y,w,1,s);
        if (rng()<.6)box(x+1,y-2,w-4,2,c);
        for(let ry=y+3;ry<y+27;ry+=3)for(let rx=x+2;rx<x+w-1;rx+=3)if(rng()>.58)
          box(rx,ry,rng()<.3?2:1,1,['#ef97bb','#f8b894','#9583d5','#8bd2ff'][Math.floor(rng()*4)]);
        x+=w+Math.floor(rng()*3);
      }
    }
    function tower(x,y,w,accent){
      box(x+w/2,y-12,1,17,'#3c3268');box(x+w/2,y-12,1,1,'#ff84a6');
      box(x+2,y-3,w-4,6,'#514080');box(x+2,y-3,w-4,1,accent);
      box(x,y,w,68-y,'#342c6b');box(x,y,w,1,'#9361bc');box(x+1,y,2,67-y,'#534799');
      box(x+w-3,y+1,2,63-y,'#241f54');box(x+w-2,y+1,1,18,accent);
      for(let k=3;k<60-y;k+=3)box(x+2,y+k,w-6,1,k%2===0?accent:'#6757b1');
    }
    tower(26,34,11,'#ea8ec3');tower(91,41,9,'#ad96ea');tower(187,29,13,'#ae84ff');tower(210,43,9,'#77c6f9');
    for(let i of [5,74,161,229]){
      box(i,0,5,83,ink);box(i,0,1,77,'#342566');box(i+4,0,1,77,'#6c4da2');
      box(i+1,20,1,10,'#352c63');box(i+3,36,1,14,'#2f2755');
    }
    for(let x of [10,79,166]) {
      ctx.save();ctx.beginPath();ctx.rect(x,0,x===79?82:64,68);ctx.clip();
      for(let w of [0,1,2,3,4,7]) line(x+43+w,0,x-6+w,65,'#ceb1ff10');ctx.restore();
    }
    box(0,0,240,4,ink);box(0,4,240,1,'#4a3971');box(0,5,240,2,'#171436');
    for(let x of [38,111,183]){box(x,1,19,2,'#7540ab');box(x+1,2,17,1,'#dc9bff');glow(x+10,3,11,'#b353ff',.18)}
    box(0,72,240,18,'#171535');box(0,71,240,2,'#403469');box(0,72,240,1,'#1f1c40');box(0,70,240,1,'#8f5cb7');
    // Ceiling wires and trailing plants.
    function cord(x,len,drop){
      for(let k=0;k<len;k++){let v=k/len; box(x+k,2+drop*4*v*(1-v),1,2,'#121331')}
    }
    cord(-9,64,9);cord(31,46,7);cord(173,61,10);cord(188,65,13);
    for(let i of [15,58,173,221]){
      box(i,2,1,9,ink);box(i-1,11,3,3,'#312956');box(i-1,14,3,1,'#ffc2ab');glow(i,14,7,'#ff886c',.4);
    }
    for(let x of [0,5,11,17,221,229,235,239]){
      let end=10+rng()*22;box(x,1,1,end,ink);
      for(let i=3;i<end;i+=3){
        let d=rng()>.5?1:-1;
        box(x+(d<0?-3:0),i,4,2,'#122247');box(x+(d<0?-3:1),i,3,1,rng()>.6?'#336889':'#22436a');
        box(x+d*2,i+2,1,1,'#1c3254');
      }
    }
    // Floor.
    box(0,86,240,60,grad(86,146,['#26214c','#373057','#1d1a37','#0d0e1a']));
    for(let y of [90,98,110,126,145]) {box(0,y,240,1,'#100e2690');box(0,y+1,240,1,'#7966aa3b')}
    for(let x=-30;x<270;x+=21)line(x,86,x+Math.round((x-120)/2),145,'#13122b8c');
    for(let x of [0,231]){
      box(x,37,9,57,ink);box(x+1,39,7,54,'#282350');
      for(let y=41;y<89;y+=7){
        box(x+1,y,7,5,'#11112b');box(x+2,y+1,5,1,'#4c457b');box(x+2,y+3,1,1,y%2?'#f176ab':'#67e7e3');
      }
    }
  }
  // The palette follows each wolf from its fur to its workstation.
  function face(id,blink){
    const [a,b,d,h,light,f,mid,low,dark,pink,eye]=swatches[id];
    mirror(()=>{
      // Upright, tipped ears.
      for(let y=-19;y<-4;y++){
        let k=y+19,r=14+Math.min(2,Math.floor(k/5)),l=Math.max(1,12-Math.floor(k*.93));
        box(l,y,r-l,1,ink);
        if(k>=2)box(l+1,y,r-l-2,1,low);
        if(k>4)box(l+2,y,r-l-4,1,dark);
        if(k>5&&k<13)box(l+3,y,Math.max(1,r-l-6),1,pink);
        if(k>=2&&k<12)box(r-2,y,1,1,mid);
      }
      // Fluffy cheeks with a dark silhouette.
      const widths=[5,9,11,13,14,14,15,15,15,16,17,16,15,16,17,18,16,15,16,13,11,9,7,5];
      const centres=[4,5,5,5,4,4,4,3,3,2,2,2,2,2,1,1,0,0,0,0,0,0,0,0];
      const mask=[0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,6,10,12,9,10,9,7,6,3];
      const rim=[0,0,1,2,2,3,3,3,3,3,3,3,3,2,3,4,4,3,4,2,2,1,0,0];
      widths.forEach((w,k)=>{
        let y=k-11;box(0,y,w,1,ink);
        if(k===0||k===23)return;
        box(0,y,w-1,1,low);
        box(0,y,w-1-rim[k],1,mid);
        if(k<15)box(0,y,centres[k],1,f);
        if(k>11&&k<20)box(0,y,Math.max(1,w-4),1,f);
        if(mask[k])box(0,y,mask[k],1,light);
        if(k>=3&&k<=6)box(w-2,y,1,1,f);
      });
      // Brow, muzzle, eye.
      box(4,-3,5,1,low);box(6,-4,4,1,f);box(9,-4,2,1,f);
      box(5,-1,5,2,dark);
      if(!blink){
        box(5,0,4,4,eye);box(4,0,1,3,ink);box(5,0,3,3,ink);box(5,0,1,1,'#fff');box(6,3,2,1,a);
      } else box(4,1,5,1,ink);
      box(10,4,2,1,pink);
      box(0,5,3,1,ink);box(0,6,2,1,ink);
      box(0,7,1,1,dark);box(1,8,2,1,dark);
      if(id===1){
        box(14,-5,4,10,ink);box(14,-4,3,8,d);box(15,-3,2,6,b);box(16,-2,1,4,h);
        box(12,-7,3,2,ink);box(11,-8,3,2,b);
      }
      if(id===2){
        box(2,-8,10,5,ink);box(3,-7,8,3,d);box(4,-7,6,2,'#3b2d50');box(4,-7,2,1,h);box(9,-7,1,1,b);
        box(0,-7,3,2,ink);box(12,-7,3,2,dark);
      }
    });
    if(id===3){dot(-11,-9,4,"#ce4995");dot(-11,-9,2,"#ffddac")}if(id===4){box(-8,7,16,4,"#214857");box(-5,8,10,1,a)}if(id===0){box(-1,-12,4,3,f);box(-3,-13,3,2,f);box(-4,-14,2,2,mid);box(0,-9,2,3,light);box(0,-6,1,2,light)}
    if(id===1){line(16,3,12,8,ink,2);box(8,8,5,2,ink);box(8,8,2,1,a)}
  }
  function wolf(id,x,y,time,active){
    const [a,b,d,h,f,fur]=swatches[id];
    ctx.save();ctx.translate(x,y);
    mirror(()=>{
      box(0,0,17,23,ink);box(0,1,16,19,'#282747');box(15,4,2,9,d);
      box(12,5,3,1,a);box(0,10,12,13,ink);box(1,12,10,11,d);box(2,14,5,8,'#272645');
      box(2,12,7,2,b);box(1,11,7,2,a);box(3,14,1,5,h);box(7,14,2,4,d);
    });
    box(-1,13,2,6,a);box(-2,14,4,2,h);
    const tick=Math.floor(time/115)+id,blink=Math.floor((time+1122*id)%4190)<125;
    ctx.save();
    ctx.translate(active?(Math.floor(time/1140)%3-1):0,Math.sin(time/(active?265:600)+id)>.3?-1:0);face(id,blink);ctx.restore();
    for(let side of [-1,1]){
      let p=side==-1?-13:7,ty=19+(active?((tick+(side==1?1:0))%2):0);
      box(p-1,ty-1,8,5,ink);box(p,ty,6,3,fur);box(p+1,ty,4,1,f);box(p+4,ty+2,1,1,d);
    }
    ctx.restore();
  }
  function plant(x,y){
    box(x-4,y-5,8,5,'#222443');box(x-3,y-4,5,4,'#535080');box(x-4,y-5,8,1,'#ab85c3');
    for(let i=0;i<5;i++){
      let dx=(i-2)*2,l=y-8-Math.floor(2.7*(2-Math.abs(i-2)));
      line(x,y-7,x+dx,l,'#16445b',2);line(x,y-6,x+dx,l-1,'#309594');box(x+dx,l-1,1,2,'#6bd0af');
    }
  }
  function desk(id,x,t,active){
    let [a,b,d,h]=swatches[id];
    ctx.save();ctx.translate(x,0);
    glow(0,102,38,d,.4);box(-31,111,62,6,'#101129');box(-28,113,56,6,'#100e24');
    for(let xx of [-29,23]){
      box(xx,95,6,20,ink);box(xx+1,102,3,10,'#303050');box(xx+1,102,1,9,d);box(xx,113,6,1,a);
    }
    box(-25,97,50,12,'#121329');box(-22,99,44,9,'#292345');
    for(let z=-18;z<20;z+=3)box(z,101,1,5,'#181731');
    for(let w=0;w<6;w++)box(-30-w,86+w*2,60+w*2,2,w<2?'#746193':'#463c69');
    box(-35,96,70,6,ink);box(-34,96,68,1,'#8075ab');box(-33,97,66,1,d);box(-31,98,62,1,a);
    box(-25,99,50,1,d);
    glow(0,98,17,a,.14);
    box(-15,89,30,5,ink);box(-14,90,28,2,d);
    for(let k=-13;k<14;k+=3){box(k,90,2,1,(k+Math.floor(t/150))%4?a:h);box(k,92,2,1,b)}
    // Two angled displays leave the wolf's face visible.
    for(let side of [-1,1]) {
      ctx.save();ctx.scale(side,1);
      box(21,85,3,8,ink);box(18,92,10,2,ink);box(19,92,6,1,'#9983ab');
      let sy=side<0?74:78;
      box(13,sy,19,13,ink);box(12,sy+1,21,11,ink);box(14,sy+1,17,10,'#28274b');
      box(14,sy+1,17,1,d);box(15,sy+2,15,8,'#10142b');box(15,sy+2,1,8,d);
      box(16,sy+2,13,1,d);
      if(side===-1) {
        for(let i=0;i<3;i++) {
          let w=3+(id+i+Math.floor(t/(active?150:1100)))%5;
          box(17,sy+4+i*2,w,1,i===1?h:a);box(18+w,sy+4+i*2,Math.max(1,10-w),1,i===0?'#867bd1':d);
        }
      }else{
        for(let k=0;k<6;k++) {
          let l=1+Math.floor(2+Math.sin(t/(active?185:1000)+id+k)*2);
          box(17+k*2,sy+9-l,1,l,k>3?h:a);
        }
      }
      box(28,sy+11,2,1,a);glow(22,sy+6,10,a,active?.27:.13);ctx.restore();
    }
    if(id===1)plant(-31,95);
    else {
      box(-33,89,7,6,ink);box(-32,90,5,4,id?b:'#bb90dc');box(-32,90,1,4,h);
      box(-34,90,2,3,h);box(-32,89,5,1,h);
      for(let s=0;s<2;s++){let off=Math.floor(t/430+s*3)%7;box(-31+off%2,87-off,1,2,'#ffe6ec91')}
    }
    ctx.restore();
  }
  const mid=[42,120,198];
  let sky;
  function paint(canvas,time,working,focus=-1,ids=[0,1,2]) {
    if(!sky){
      sky=document.createElement('canvas');sky.width=240;sky.height=142;
      ctx=sky.getContext('2d');buildSky();
    }
    ctx=canvas.getContext('2d',{alpha:false});ctx.drawImage(sky,0,0);
    [[43,24],[69,16],[110,29],[132,14],[182,24],[206,31],[24,14]].forEach(([x,y],i)=>{
      let k=Math.sin(i*13+time/510);
      if(k>.44){box(x-1,y,3,1,'#ffdeef');box(x,y-1,1,3,'#ffdeef')}
      box(x,y,1,1,k>0?'#fff':'#bdb5ff');
    });
    for(let i=0;i<2;i++){
      let x=(time/(i?120:80)+22+i*125)%269-14,y=i?40:32;
      box(x,y,7,1,'#e2a3fe');box(x+4,y-1,5,1,'#f3cdfc');box(x+7,y,3,1,'#aafcff');
    }
    for(let i=0;i<3;i++){
      const id=ids[i],x=mid[i],act=working===id,c=swatches[id][0];
      glow(x,76,36,c,act?.44:.12);
      wolf(id,x,66,time,act);desk(id,x,time,act);
      if(act||i===focus) {
        const y=38+Math.floor(Math.sin(time/223)*1.5);
        for(let j=0;j<4;j++)box(x-4+j,y+j,8-j*2,1,c);
      }
    }
    plant(81,88);plant(159,88);
    box(0,113,240,29,grad(113,142,['#0e102000','#0d102298','#0b0c17']));
  }
  function portrait(canvas,id){
    canvas.width=44;canvas.height=44;ctx=canvas.getContext('2d');ctx.save();
    ctx.translate(22,26);face(id,false);ctx.restore();
  }
  return {paint,portrait,swatches};
})();
