/* ==================== 第六关 · 巨影：序幕 ==================== */
const L6_BEATS=[
  {who:'维特',shot:'dawn',cue:'dawn',text:'太阳出来了。'},
  {who:'维特',shot:'dawn',cue:'phone',text:'跟着手机上的箭头走，就能到市中心。'},
  {who:'维特',shot:'shadow',cue:'dim',text:'……怎么突然暗了？'},
  {who:'维特',shot:'wide',cue:'turn',text:'什么东西把太阳挡住了……'},
  {who:'维特',shot:'giant',cue:'reveal',text:'那不是人。'},
  {who:'维特',shot:'giant',cue:'roar',text:'见鬼……跑！'},
];
const L6I={
  active:false,ended:false,i:-1,who:'维特',text:'',chars:0,acc:0,pause:0,t:0,
  shot:'dawn',shotT:0,titleOn:false,titleT:0,
  phoneT:-1,dimT:-1,roarT:-1,flash:0,shake:0,nextStep:0.7,footT:0,povStepT:1.23,
  parts:[]
};
const L6_SHOT_LABEL={
  dawn:'C 城 · 中央大道 · 05:47',
  shadow:'C 城 · 中央大道 · 05:47',
  wide:'C 城 · 中央大道 · 日出',
  giant:'C 城 · 中央大道 · 日出'
};
const L6_POV_WALK=6.2;   // 黑影从街道尽头走到镜头前用多久
const L6_POV_LOCK=4.8;   // 走近途中先不让“继续”跳过，免得动画刚起就被点掉

function l6IntroActive(){ return !!(L6I.active&&GAME.state==='CINE'); }

function l6IntroStart(){
  const E=L6I;
  if(E.active) return;
  E.active=true; E.ended=false; E.i=-1;
  E.t=0; E.shot='dawn'; E.shotT=0;
  E.who='维特'; E.text=''; E.chars=0; E.acc=0; E.pause=0;
  E.titleOn=false; E.titleT=0;
  E.phoneT=-1; E.dimT=-1; E.roarT=-1;
  E.flash=0; E.shake=0; E.nextStep=0.7; E.footT=0; E.povStepT=1.23;
  E.parts=[];
  if(typeof L5END!=='undefined'){
    L5END.active=false; L5END.ended=true; L5END.titleOn=false;
  }
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  GAME.tut=false; GAME.tutPending=false;
  player.aiming=false; player.panHeld=false; player.moving=false;
  l6IntroShow(0);
}

function l6IntroShow(i){
  const E=L6I, B=L6_BEATS;
  E.i=clamp(i,0,B.length-1);
  const b=B[E.i];
  E.who=b.who; E.text=b.text;
  E.chars=0; E.acc=0; E.pause=0;
  if(b.shot&&b.shot!==E.shot){
    E.shot=b.shot; E.shotT=0;
    E.parts=[]; E.nextStep=0.7;
  }
  if(b.cue) l6IntroCue(b.cue);
}

function l6IntroCue(cue){
  const E=L6I;
  if(cue==='dawn'){
    sfx('wind',{vol:0.8}); sfx('bird',{vol:0.5,pan:-0.35});
  }else if(cue==='phone'){
    E.phoneT=0;
    sfx('sms',{vol:0.38}); sfx('rustle',{vol:0.3});
  }else if(cue==='dim'){
    E.dimT=0; E.povStepT=1.23;
    sfx('rumble',{vol:0.55}); sfx('growl',{vol:0.26});
  }else if(cue==='turn'){
    sfx('giantstep',{vol:0.42,pan:0.25}); sfx('wind',{vol:0.55});
  }else if(cue==='reveal'){
    E.shake=4;
    sfx('giantstep',{vol:0.92}); sfx('rumble',{vol:0.45});
  }else if(cue==='roar'){
    E.roarT=0; E.shake=10; E.flash=1;
    sfx('roar',{vol:1}); sfx('screech',{vol:0.55,pan:-0.45});
    for(let i=0;i<22;i++){
      const a=0.15+Math.random()*1.25, sp=26+Math.random()*70;
      E.parts.push({x:316+Math.random()*54,y:196,vx:Math.cos(a)*sp*(Math.random()<0.7?-1:1),
        vy:-Math.sin(a)*sp*0.5, grav:80, t:0, life:0.45+Math.random()*0.55,
        size:1+Math.floor(Math.random()*3), col:Math.random()<0.6?'#d8cfae':'#8f9a7c',a:0.8});
    }
    for(let i=0;i<12;i++){
      E.parts.push({x:180+Math.random()*300,y:226+Math.random()*6,vx:-30-Math.random()*60,
        vy:-4-Math.random()*16, grav:26, t:0, life:0.7+Math.random()*0.6,
        size:2+Math.floor(Math.random()*3), col:'#6c6252',a:0.55});
    }
  }
}

function l6IntroAdvance(){
  const E=L6I;
  if(!E.active||E.ended) return;
  if(E.titleOn){ l6IntroFinish(); return; }
  if(E.chars<E.text.length){ E.chars=E.text.length; E.pause=0; return; }
  if(E.shot==='shadow'&&E.dimT>=0&&E.dimT<L6_POV_LOCK) return;
  if(E.i>=L6_BEATS.length-1){
    if(E.roarT>=0&&E.roarT<1.4) return;
    E.chars=E.text.length;
    E.titleOn=true; E.titleT=0;
    sfx('wind',{vol:0.6}); sfx('ui',{vol:0.45});
    return;
  }
  l6IntroShow(E.i+1);
  sfx('ui',{vol:0.3});
}

function l6IntroSkip(){
  const E=L6I;
  if(!E.active||E.ended) return;
  l6IntroFinish();
}

function l6IntroFinish(){
  const E=L6I;
  if(!E.active||E.ended) return;
  E.ended=true; E.active=false;
  if(typeof L5END!=='undefined'){ L5END.active=false; L5END.ended=true; L5END.titleOn=false; }
  // 序幕结束直接接上第六关战斗，不再多插一张第五关结算
  if(typeof makeColossusLevel==='function'&&LEVELS[5]){
    unlockLevel(5);
    startGame(true,5);
    GAME.fade=1; GAME.fadeTarget=0;
    GAME.tut=false; GAME.tutPending=true;
    return;
  }
  finishCine(true);
}

function l6IntroReset(){
  const E=L6I;
  E.active=false; E.ended=false; E.i=-1;
  E.titleOn=false; E.titleT=0; E.shot='dawn'; E.shotT=0;
  E.phoneT=-1; E.dimT=-1; E.roarT=-1; E.flash=0; E.shake=0;
  E.povStepT=1.23;
  E.parts=[];
}

function l6IntroUpdate(dt){
  const E=L6I;
  if(!E.active) return;
  E.t+=dt; E.shotT+=dt;
  if(E.phoneT>=0) E.phoneT+=dt;
  if(E.dimT>=0) E.dimT+=dt;
  if(E.roarT>=0) E.roarT+=dt;
  if(E.shake>0) E.shake=Math.max(0,E.shake-dt*13);
  if(E.flash>0) E.flash=Math.max(0,E.flash-dt*3.4);
  if(E.titleOn){
    E.titleT+=dt;
    if(E.titleT>6.0) l6IntroFinish();
    return;
  }
  for(let i=E.parts.length-1;i>=0;i--){
    const p=E.parts[i];
    p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=p.grav*dt;
    if(p.t>=p.life) E.parts.splice(i,1);
  }
  // 第一人称的脚步声（黑影出现后维特停下，脚步声让给巨人）
  if((E.shot==='dawn'||E.shot==='shadow')&&E.dimT<0){
    E.footT+=dt;
    if(E.footT>0.55){
      E.footT=0;
      sfx('footstep',{vol:0.26});
    }
  }
  // 黑影越走越近的沉重脚步
  if(E.shot==='shadow'&&E.dimT>=0&&E.dimT<L6_POV_WALK){
    const g=l6PovGiant(E);
    E.povStepT-=dt;
    if(E.povStepT<=0){
      E.povStepT+=1.232;   // 与抬脚周期同步：每 π/2.55 秒落一只脚
      sfx('giantstep',{vol:0.12+0.5*g.ap,pan:0});
      E.shake=Math.max(E.shake,0.5+2.1*g.ap);
    }
  }
  // 全景里巨人的脚步
  if(E.shot==='wide'&&E.shotT>E.nextStep){
    E.nextStep+=1.05;
    const k=clamp(E.shotT/5,0,1);
    const gx=lerp(536,378,l6Ease(k));
    sfx('giantstep',{vol:Math.min(0.9,0.34+E.shotT*0.14),pan:0.3});
    E.shake=Math.max(E.shake,1.6+Math.min(3.4,E.shotT*0.9));
    for(let i=0;i<7;i++){
      E.parts.push({x:gx-10+Math.random()*34,y:214,vx:-18-Math.random()*46,
        vy:-6-Math.random()*22, grav:40, t:0, life:0.6+Math.random()*0.5,
        size:2+Math.floor(Math.random()*3), col:'#7f7260',a:0.45});
    }
  }
  if(E.chars<E.text.length){
    if(E.pause>0) E.pause-=dt;
    else{
      E.acc+=dt*30;
      while(E.acc>=1&&E.chars<E.text.length){
        E.acc-=1;
        const ch=E.text[E.chars++];
        if('，。！？…；：—'.includes(ch)){ E.pause=0.11; break; }
      }
    }
  }
}

/* ==================== 绘制 ==================== */
function l6Ease(p){ p=clamp(p,0,1); return p*p*(3-2*p); }
function l6Rng(seed){ return mulberry32(seed); }

function l6Limb(x1,y1,x2,y2,w,col){
  const dx=x2-x1, dy=y2-y1, len=Math.hypot(dx,dy);
  if(len<0.01) return;
  ctx.save();
  ctx.translate(x1,y1); ctx.rotate(Math.atan2(dy,dx));
  ctx.fillStyle=col;
  ctx.fillRect(0,-w/2,len,w);
  ctx.restore();
}

function l6SunBloom(x,y,r,a){
  a=clamp(a,0,1);
  if(a<=0.002) return;
  const g=ctx.createRadialGradient(x,y,1,x,y,r);
  g.addColorStop(0,'rgba(255,246,214,'+a.toFixed(3)+')');
  g.addColorStop(0.12,'rgba(255,214,150,'+(a*0.72).toFixed(3)+')');
  g.addColorStop(0.4,'rgba(238,156,96,'+(a*0.26).toFixed(3)+')');
  g.addColorStop(1,'rgba(200,110,80,0)');
  ctx.fillStyle=g;
  ctx.fillRect(Math.round(x-r),Math.round(y-r),Math.round(r*2),Math.round(r*2));
}

function l6Cloud(x,y,rx,ry,a){
  if(rx<=0||ry<=0) return;
  ctx.globalAlpha=a;
  ctx.fillStyle='#3a3547';
  ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#6c5258';
  ctx.beginPath(); ctx.ellipse(x+rx*0.06,y+ry*0.55,rx*0.86,ry*0.28,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
}

function l6Bird(x,y,s,flap){
  ctx.strokeStyle='#2a2628'; ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(x-s,y);
  ctx.lineTo(x,y-s*0.5-flap);
  ctx.lineTo(x+s,y);
  ctx.stroke();
}

/* ---------- 第一人称：日出的街道 ---------- */
function l6PovFacadeSide(side){
  const X=z=> side<0 ? lerp(-150,260,Math.pow(z,1.5)) : lerp(790,380,Math.pow(z,1.5));
  const T=z=> lerp(-64,78,Math.pow(z,1.5));
  const B=z=> lerp(560,182,Math.pow(z,1.5));
  const slabs=[
    {a:0.30,b:0.50,roof:18,c:'#151a24'},
    {a:0.50,b:0.66,roof:-10,c:'#181e29'},
    {a:0.66,b:0.80,roof:8,c:'#141a25'},
    {a:0.80,b:0.90,roof:-6,c:'#1a202c'},
    {a:0.90,b:1.00,roof:2,c:'#161c27'}
  ];
  for(let si=slabs.length-1;si>=0;si--){
    const s=slabs[si];
    const xa=X(s.a), xb=X(s.b);
    const ta=T(s.a)+s.roof, tb=T(s.b)+s.roof;
    const ba=B(s.a), bb=B(s.b);
    ctx.fillStyle=s.c;
    ctx.beginPath();
    ctx.moveTo(xa,ta); ctx.lineTo(xb,tb); ctx.lineTo(xb,bb); ctx.lineTo(xa,ba);
    ctx.closePath(); ctx.fill();
    // 窗
    const cols=5;
    for(let c=0;c<cols;c++){
      const za=lerp(s.a,s.b,c/cols), zb=lerp(s.a,s.b,(c+1)/cols);
      const wa=Math.min(X(za),X(zb)), wb=Math.max(X(za),X(zb));
      const ta2=T(za)+s.roof, ba2=B(za);
      const rows=18, fh=(ba2-ta2)/rows;
      const rng=l6Rng(3100+si*53+c*11+(side>0?977:0)+Math.round(s.a*100));
      for(let r=0;r<rows;r++){
        const wy=ta2+(r+0.3)*fh;
        const wh=Math.max(1.5,fh*0.36);
        if(wy<18||wy+wh>233) continue;
        const lit=rng()<0.08;
        ctx.globalAlpha=lit?0.48:0.72;
        ctx.fillStyle=lit?(rng()<0.5?'#dfae72':'#c9925e'):'#090d14';
        const ww=Math.max(2,(wb-wa)*0.46);
        ctx.fillRect(wa+(wb-wa)*0.27,wy,ww,wh);
      }
    }
    ctx.globalAlpha=1;
    // 楼层横带
    ctx.strokeStyle='rgba(138,150,166,0.055)';
    ctx.lineWidth=1;
    for(let v=0.14;v<0.94;v+=0.13){
      ctx.beginPath();
      for(let k=0;k<=4;k++){
        const z=lerp(s.a,s.b,k/4);
        const xx=X(z), yy=lerp(T(z)+s.roof,B(z),v);
        k?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);
      }
      ctx.stroke();
    }
    // 立柱把窗格切开
    ctx.strokeStyle='rgba(8,11,17,0.9)';
    for(let c=1;c<5;c++){
      const z=lerp(s.a,s.b,c/5);
      const xx=Math.round(X(z));
      ctx.beginPath();
      ctx.moveTo(xx,Math.round(T(z)+s.roof));
      ctx.lineTo(xx,Math.round(B(z)));
      ctx.stroke();
    }
    // 屋顶受光的边
    ctx.strokeStyle='rgba(255,190,130,0.16)';
    ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(xa,ta); ctx.lineTo(xb,tb); ctx.stroke();
    // 楼角
    ctx.fillStyle='rgba(7,9,14,0.85)';
    ctx.fillRect(Math.round(Math.max(xa,xb))-1,Math.round(tb),1,Math.round(bb-tb));
    // 屋顶天线/水箱
    if(si===2){
      const ax=X((s.a+s.b)*0.5), ay=T((s.a+s.b)*0.5)+s.roof;
      ctx.strokeStyle='#0c1017'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(ax,ay-14); ctx.stroke();
    }
  }
}

function l6PovColossus(cx,fy,h,dim,t,ph,wa){
  if(h<4) return;
  const u=h/100;
  const sw=ph==null?0:Math.sin(ph)*(wa==null?1:wa);
  const liftL=Math.max(0,sw)*9, liftR=Math.max(0,-sw)*9;
  ctx.save();
  ctx.translate(cx,fy); ctx.scale(u,u);
  const col='#080c13', col2='#0c1119', col3='#131a24';
  // 腿和脚
  P(ctx,-15,-48,12,Math.max(8,48-liftL),col); P(ctx,4,-48,12,Math.max(8,48-liftR),col);
  P(ctx,-17,-42,15,14,col3); P(ctx,3,-42,15,14,col3);
  P(ctx,-23,-4-liftL,23,4,'#06090e'); P(ctx,2,-4-liftR,25,4,'#06090e');
  // 骨盆和腰
  P(ctx,-21,-59,42,15,col2);
  P(ctx,-17,-66,34,8,col2);
  // 躯干，驼起的肩背
  P(ctx,-26,-88,52,26,col2);
  P(ctx,-32,-96,64,12,col2);
  P(ctx,-22,-98,16,8,col2);
  // 胸口
  P(ctx,-14,-82,20,20,col3);
  // 头、脖子
  P(ctx,-9,-104,18,9,col);
  P(ctx,-12,-120,24,18,col2);
  P(ctx,-14,-122,28,5,col2);
  P(ctx,-10,-107,20,4,col3);
  P(ctx,-12,-113,4,4,'#1a2330');
  // 左臂垂下
  P(ctx,-44,-93,10,30,col);
  P(ctx,-45,-66,14,17,col2);
  P(ctx,-45,-51,14,9,col2);
  // 右臂抓电线杆
  P(ctx,33,-95,10,25,col);
  P(ctx,30,-72,15,16,col2);
  // 电线杆武器
  ctx.strokeStyle=col; ctx.lineWidth=2.8; ctx.lineCap='butt';
  ctx.beginPath(); ctx.moveTo(37,-60); ctx.lineTo(58,-146); ctx.stroke();
  ctx.lineWidth=1.7;
  ctx.beginPath(); ctx.moveTo(47,-125); ctx.lineTo(73,-132); ctx.stroke();
  ctx.lineWidth=1;
  for(let i=0;i<3;i++){
    const x=50+i*10, y=-127-i*1.8;
    ctx.beginPath(); ctx.moveTo(x,y+2); ctx.lineTo(x+1.5,y+16); ctx.stroke();
  }
  // 背上的小丧尸
  P(ctx,14,-120,12,20,col);
  P(ctx,17,-130,9,11,col2);
  P(ctx,15,-131,8,3,col);
  P(ctx,13,-114,16,7,col2);
  P(ctx,24,-118,5,14,col);
  // 逆光勾出的边
  ctx.globalAlpha=0.62;
  ctx.fillStyle='#c07a4e';
  P(ctx,-33,-94,1.5,10);
  P(ctx,-27,-86,1.3,24);
  P(ctx,-15,-46,1.3,30);
  P(ctx,29,-93,1.5,10);
  P(ctx,24,-84,1.3,22);
  P(ctx,8,-46,1.3,28);
  P(ctx,-13,-121,1.4,15);
  P(ctx,12,-118,1.4,10);
  P(ctx,-44,-92,1.2,24);
  ctx.globalAlpha=1;
  // 眼睛
  if(dim>0.45){
    ctx.globalAlpha=(0.35+0.35*Math.sin(t*5))*dim;
    ctx.fillStyle='#f0d488';
    P(ctx,-9,-115,2,2); P(ctx,5,-115,2,2);
    P(ctx,19,-127,1.4,1.4);
    ctx.globalAlpha=1;
  }
  ctx.restore();
}

function l6PovPhone(E){
  const pt=E.phoneT;
  if(pt<0) return;
  const k=l6Ease(clamp(pt/0.45,0,1));
  const dy=(1-k)*96;
  const sway=Math.sin(E.t*2.1)*1.6;
  ctx.save();
  ctx.translate(524+sway,156+dy);
  ctx.rotate(-0.10);
  // 屏幕光
  const gl=ctx.createRadialGradient(0,30,2,0,30,74);
  gl.addColorStop(0,'rgba(90,220,200,'+(0.20*k).toFixed(3)+')');
  gl.addColorStop(1,'rgba(90,220,200,0)');
  ctx.fillStyle=gl; ctx.fillRect(-78,-40,156,150);
  // 手
  P(ctx,-35,24,12,40,'#c08f74'); P(ctx,-39,18,10,18,'#d8a88a');
  P(ctx,33,28,11,44,'#d8a88a'); P(ctx,30,22,9,14,'#e0b092');
  P(ctx,-26,74,58,24,'#b98a70');
  // 手机
  P(ctx,-28,2,68,116,'#080b0f');
  P(ctx,-25,7,62,105,'#11181d');
  P(ctx,-22,12,56,92,'#081a1e');
  // 状态栏
  ctx.fillStyle='#3a7a76'; ctx.fillRect(-19,16,10,1);
  P(ctx,26,15,4,2,'#3a7a76'); P(ctx,31,14,2,3,'#3a7a76');
  // 地图
  ctx.strokeStyle='rgba(42,102,100,0.8)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(-18,44); ctx.lineTo(28,40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-12,68); ctx.lineTo(30,66); ctx.stroke();
  ctx.strokeStyle='rgba(42,102,100,0.55)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(-4,26); ctx.lineTo(-2,96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18,30); ctx.lineTo(20,92); ctx.stroke();
  // 路线
  ctx.strokeStyle='#54e0c6'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-2,98); ctx.lineTo(-2,54); ctx.stroke();
  // 箭头
  ctx.fillStyle='#7af0d6';
  ctx.beginPath(); ctx.moveTo(-2,34); ctx.lineTo(-11,52); ctx.lineTo(-2,47); ctx.lineTo(7,52); ctx.closePath(); ctx.fill();
  // 目的地
  P(ctx,10,54,5,5,'#ffcf7a');
  ctx.font='6px '+FONT; ctx.fillStyle='#8fd8cc'; ctx.textAlign='left';
  ctx.fillText('中央大厦',-19,34);
  ctx.font='6px '+FONT; ctx.fillStyle='#5fa89e';
  ctx.fillText('2.4 km',-19,43);
  ctx.textAlign='left';
  ctx.restore();
}

/* 第一人称里，黑影从街道尽头一步步走近：脚往下走、个头跟着长 */
function l6PovGiant(E){
  const d=E.dimT>=0?E.dimT:0;
  const ap=clamp(d/L6_POV_WALK,0,1);
  return {
    ap:ap,
    x:320,
    y:lerp(185,228,Math.pow(ap,1.3)),
    h:lerp(32,150,Math.pow(ap,1.55)),
    ph:Math.min(d,L6_POV_WALK)*2.55,
    wa:1-l6Ease(clamp((ap-0.86)/0.14,0,1))
  };
}

function l6DrawPov(E){
  const dim=E.dimT>=0?l6Ease(clamp(E.dimT/2.4,0,1)):0;
  const t=E.t;
  const bob=Math.sin(t*6.1)*1.2;
  ctx.save();
  ctx.translate(0,bob);
  // 天空
  const sky=ctx.createLinearGradient(0,0,0,182);
  sky.addColorStop(0,'#1d2942');
  sky.addColorStop(0.42,'#3b465f');
  sky.addColorStop(0.68,'#8a6a72');
  sky.addColorStop(0.88,'#d99a72');
  sky.addColorStop(1,'#f4c891');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,182);
  // 太阳
  l6SunBloom(320,156,196,0.44*(1-dim*0.72));
  ctx.fillStyle='rgba(255,248,220,'+(0.95*(1-dim*0.42)).toFixed(3)+')';
  ctx.beginPath(); ctx.arc(320,156,13,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.20*(1-dim);
  ctx.fillStyle='#ffd9a0'; ctx.fillRect(196,154.5,248,3);
  ctx.globalAlpha=1;
  // 云
  l6Cloud(120,64,74,7,0.55);
  l6Cloud(276,44,96,6,0.4);
  l6Cloud(430,84,82,7,0.5);
  l6Cloud(544,48,66,5,0.38);
  // 远处的城市
  ctx.fillStyle='#2a3040';
  P(ctx,286,164,16,18,'#2a3040'); P(ctx,304,168,12,14,'#2a3040');
  P(ctx,318,158,15,24,'#2a3040'); P(ctx,335,166,14,16,'#2a3040');
  ctx.globalAlpha=0.45; ctx.fillStyle='#e8b070';
  P(ctx,322,164,2,2); P(ctx,340,172,2,2); P(ctx,308,174,2,2);
  ctx.globalAlpha=1;
  // 路面
  ctx.fillStyle='#262934';
  ctx.beginPath();
  ctx.moveTo(292,182); ctx.lineTo(348,182); ctx.lineTo(830,360); ctx.lineTo(-190,360);
  ctx.closePath(); ctx.fill();
  // 朝阳在路面上的反光（往镜头方向散开）
  const rg=ctx.createLinearGradient(0,182,0,248);
  rg.addColorStop(0,'rgba(255,202,142,'+(0.20*(1-dim*0.85)).toFixed(3)+')');
  rg.addColorStop(0.5,'rgba(255,184,122,'+(0.085*(1-dim*0.85)).toFixed(3)+')');
  rg.addColorStop(1,'rgba(255,184,122,0)');
  ctx.fillStyle=rg;
  ctx.beginPath();
  ctx.moveTo(298,182); ctx.lineTo(342,182);
  ctx.lineTo(406,248); ctx.lineTo(234,248);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha=0.13*(1-dim*0.8); ctx.fillStyle='#ffd9a0';
  for(let i=0;i<3;i++) ctx.fillRect(320-(20+i*18)/2,186+i*5,20+i*18,1);
  ctx.globalAlpha=1;
  // 中线
  for(let i=0;i<9;i++){
    const q=(i/9+0.04)%1;
    const y=182+Math.pow(q,1.8)*92;
    const w=1.4+Math.pow(q,1.8)*8;
    const hh=2+Math.pow(q,1.8)*11;
    ctx.globalAlpha=0.16+q*0.2;
    ctx.fillStyle='#c8bd9a';
    ctx.fillRect(320-w/2,y,w,hh);
  }
  ctx.globalAlpha=1;
  // 斑马线
  for(let i=0;i<7;i++){
    const x=246+i*22;
    ctx.globalAlpha=0.10;
    ctx.fillStyle='#d6d0bf';
    ctx.beginPath();
    ctx.moveTo(x,216); ctx.lineTo(x+8,216); ctx.lineTo(x+15,232); ctx.lineTo(x+6,232);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha=1;
  // 挡住太阳的黑影（逆光在边缘烧出一圈光）
  if(E.dimT>=0){
    const g=l6PovGiant(E);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    l6SunBloom(320,152,150,0.34*dim);
    ctx.restore();
    l6PovColossus(g.x,g.y,g.h,dim,t,g.ph,g.wa);
  }
  // 两侧高楼
  l6PovFacadeSide(-1);
  l6PovFacadeSide(1);
  // 楼缝里的辉光
  if(dim<0.9){
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    l6SunBloom(320,156,146,0.10*(1-dim));
    ctx.restore();
  }
  // 鸟
  for(let i=0;i<5;i++){
    const bx=250+i*19+Math.sin(t*0.6+i)*4;
    const by=70+i*11+Math.sin(t*1.3+i*1.7)*2;
    l6Bird(bx,by,2.5,Math.sin(t*6+i)*1.4);
  }
  // 风里的碎屑
  for(let i=0;i<9;i++){
    const x=((i*97+t*28)%780)-70;
    const y=176+((i*53+t*11)%52);
    ctx.globalAlpha=0.12+((i*7)%4)*0.03;
    ctx.fillStyle='#cdbf9c';
    ctx.fillRect(x,y,3,1);
    ctx.globalAlpha=1;
  }
  // 巨大的影子铺过来
  if(dim>0){
    ctx.globalAlpha=0.5*dim;
    ctx.fillStyle='#070a12';
    ctx.beginPath();
    ctx.moveTo(296,190); ctx.lineTo(344,190); ctx.lineTo(760,360); ctx.lineTo(-120,360);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.30*dim;
    ctx.fillRect(0,0,VW,VH);
    ctx.globalAlpha=1;
  }
  // 手机（只在前两句）
  if(E.shot==='dawn') l6PovPhone(E);
  ctx.restore();
}

/* ---------- 全景：巨人踏着晨光走来 ---------- */
function l6WideBuilding(x,w,y,top,col,seed){
  P(ctx,x,top,w,y-top,col);
  P(ctx,x,top,w,3,'#3c4353');
  ctx.globalAlpha=0.16; P(ctx,x,top,w,1,'#ffc48c'); ctx.globalAlpha=1;
  const rng=l6Rng(seed);
  const cols=Math.max(2,Math.floor(w/16));
  const rows=Math.max(3,Math.floor((y-top-18)/15));
  const cw=(w-12)/cols, rh=(y-top-22)/rows;
  for(let r=0;r<rows;r++){
    for(let c=0;c<cols;c++){
      const lit=rng()<0.13;
      const wx=x+6+c*cw, wy=top+13+r*rh;
      ctx.globalAlpha=lit?0.46:0.42;
      ctx.fillStyle=lit?(rng()<0.5?'#e8b06c':'#ce9258'):'#111722';
      ctx.fillRect(wx,wy,Math.max(2,cw*0.5),Math.max(2,rh*0.42));
    }
  }
  ctx.globalAlpha=1;
  // 屋顶设备
  if(seed%3===0){
    P(ctx,x+w*0.18,top-7,11,7,'#1c2230');
    P(ctx,x+w*0.2,top-9,2,2,'#2b3242');
    P(ctx,x+w*0.7,top-12,2,12,'#232936');
  }
  // 被太阳照亮的一侧
  ctx.globalAlpha=0.25; P(ctx,x+w-2,top,2,y-top,'#eda86a'); ctx.globalAlpha=1;
}

function l6WidePole(gx,gy,gh){
  const s=gh/100;
  const bx=gx+10*s, by=gy-8*s;
  const tx=gx+100*s, ty=gy-118*s;
  // 杆身
  ctx.strokeStyle='#10151d'; ctx.lineWidth=Math.max(3,5.2*s); ctx.lineCap='butt';
  ctx.beginPath(); ctx.moveTo(bx,by); ctx.lineTo(tx,ty); ctx.stroke();
  // 横担
  const cx=gx+82*s, cy=gy-103*s;
  ctx.strokeStyle='#11161e'; ctx.lineWidth=Math.max(2.4,3.4*s);
  ctx.beginPath(); ctx.moveTo(cx-30*s,cy-2*s); ctx.lineTo(cx+30*s,cy+3*s); ctx.stroke();
  // 绝缘子
  for(let i=-1;i<=1;i++){
    P(ctx,cx+i*24*s-1.5,cy+1-3*s*0.5,3,5,'#2a2f36');
  }
  // 垂下的线
  ctx.strokeStyle='rgba(14,19,26,0.85)'; ctx.lineWidth=Math.max(1,1.4*s);
  for(let i=-1;i<=1;i++){
    const wx=cx+i*24*s, wy=cy+6;
    ctx.beginPath();
    ctx.moveTo(wx,wy);
    ctx.quadraticCurveTo(wx-12*s,wy+40*s,wx-24*s,wy+78*s);
    ctx.stroke();
  }
  // 杆上的锈迹和脚钉
  ctx.globalAlpha=0.35; ctx.strokeStyle='#6b5236'; ctx.lineWidth=1;
  for(let i=0;i<5;i++){
    const q=i/5;
    const xx=lerp(bx,tx,q), yy=lerp(by,ty,q);
    ctx.beginPath(); ctx.moveTo(xx-4,yy); ctx.lineTo(xx+4,yy-2); ctx.stroke();
  }
  ctx.globalAlpha=1;
}

// 骑在背上的小丧尸本体，局部原点在臀部
function l6RiderBody(col,limp){
  P(ctx,-7,-6,14,20,col);
  P(ctx,-5,-16,11,11,col);
  P(ctx,-5,-17,11,3,'#2a2f28');
  P(ctx,-7,-11,3,3,'#6b5a3c');
  P(ctx,3,-11,3,3,'#6b5a3c');
  if(limp>0.45){ P(ctx,-3,-14,4,1,'#12161a'); P(ctx,2,-14,4,1,'#12161a'); }
  else{ P(ctx,-2,-14,2,2,'#1a1d1a'); P(ctx,3,-14,2,2,'#1a1d1a'); }
  P(ctx,-1,-9,5,2,'#3a1f1c');
  P(ctx,-4,-4,8,4,'#181e20');
}

// limp：被打晕后发软；slide：顺着驼峰往下滑
function l6GiantRider(col,limp,slide){
  ctx.save();
  ctx.translate(19+slide*15,-90+slide*11);
  ctx.rotate(limp*0.42+slide*0.5);
  l6RiderBody(col,limp);
  ctx.restore();
}

function l6GiantSide(gx,gy,gh,t,opt){
  opt=opt||{};
  const detail=opt.detail||0;
  const reach=opt.reach||0;
  const kE=l6Ease(opt.kneel||0);   // 跪倒：上半身下沉并前倾，大腿缩短
  const kD=24*kE;
  const hu=opt.headUp||0;          // 抬头：头绕颈向上转
  const armAng=opt.armAng||0;      // 前臂绕肩旋转，0=垂落
  const fin=opt.fingers||0;
  const s=gh/100;
  const step=Math.sin(t*2.15);
  const bob=-Math.abs(Math.sin(t*2.15))*1.4;
  ctx.save();
  ctx.translate(gx,gy+bob); ctx.scale(s,s);
  const col='#37423f', col2='#4e5e54', col3='#657769';
  // 晨光勾边（画在局部坐标里，尺寸换算回世界像素，才能跟着姿势走）
  const rim=(x,y,w,h)=>{
    ctx.globalAlpha=0.55; ctx.fillStyle='#e09a64';
    ctx.fillRect(x,y,w/s,h/s); ctx.globalAlpha=1;
  };
  // 后腿
  const liftB=Math.max(0,-step)*3.6;
  P(ctx,3,-42+liftB+kD,13,42-liftB-kD,col);
  P(ctx,1,-4,22,4,'#1b2325');
  // 前腿
  const liftA=Math.max(0,step)*3.6;
  P(ctx,-17,-42+liftA+kD,14,42-liftA-kD,col2);
  P(ctx,-26,-4-liftA,24,4,'#1d2527');
  if(kE>0.04){
    ctx.globalAlpha=kE;
    P(ctx,-25,-14,13,12,'#333f3a');
    P(ctx,-24,-13,10,3,'#46534c');
    ctx.globalAlpha=1;
  }
  // ===== 上半身 =====
  ctx.save();
  ctx.translate(0,kD);
  if(kE>0.001){ ctx.translate(0,-46); ctx.rotate(-0.13*kE); ctx.translate(0,46); }
  // 背上的小丧尸
  if(!opt.riderGone) l6GiantRider(col,opt.limp||0,opt.slide||0);
  // 骨盆
  P(ctx,-21,-53,44,17,col2);
  // 躯干
  P(ctx,-25,-82,52,34,col2);
  // 背部的驼峰
  P(ctx,4,-92,27,24,col);
  P(ctx,-27,-90,56,13,col3);
  // 体侧明暗、裸露的肋骨与血痂
  P(ctx,-25,-80,7,32,'#414f47');
  P(ctx,18,-80,9,32,'#3f4c45');
  P(ctx,-22,-74,12,2,'#c8bf9e');
  P(ctx,-22,-69,9,2,'#b3aa89');
  P(ctx,-22,-64,11,2,'#9a9278');
  P(ctx,-26,-59,9,3,'#5a2320');
  P(ctx,-23,-56,3,6,'#4a1c1a');
  P(ctx,-30,-49,12,2,'#3f1a18');
  P(ctx,10,-83,7,5,'#71835f');
  P(ctx,12,-81,3,2,'#93a47c');
  // 前胸的破布
  P(ctx,-28,-78,12,28,'#3e443a');
  P(ctx,-30,-66,7,7,'#343a31');
  if(detail>0.25){
    ctx.globalAlpha=0.5*detail;
    P(ctx,-24,-74,8,3,'#7a8a63');
    P(ctx,-24,-66,10,2,'#7a8a63');
    P(ctx,-23,-58,7,2,'#7a8a63');
    ctx.globalAlpha=1;
  }
  // 后臂：抓着电线杆 → 抬到头顶去摸
  if(reach<=0.001){
    P(ctx,20,-84,11,25,col);
    P(ctx,27,-101,10,21,col);
  }else{
    const e=l6Ease(reach);
    P(ctx,lerp(20,16,e),lerp(-84,-104,e),11,lerp(25,22,e),col);
    P(ctx,lerp(27,-20,e),lerp(-101,-107,e),lerp(10,34,e),lerp(21,8,e),col);
    if(e>0.55){
      const wob=Math.sin(opt.scratch||0)*2.2;
      P(ctx,-27+wob,-109,10,9,col3);
      P(ctx,-25+wob,-101,8,3,col2);
    }
  }
  // 前臂：绕肩抬起，伸向天空或身后的尸体
  ctx.save();
  ctx.translate(-29,-82); ctx.rotate(armAng);
  P(ctx,-5,0,10,34,col2);
  P(ctx,-9,30,13,14,col2);
  if(fin>0.02){
    ctx.globalAlpha=fin;
    for(let i=0;i<3;i++) P(ctx,-8+i*4,43,3,8,col3);
    ctx.globalAlpha=1;
  }
  ctx.restore();
  // 头，前探的下颚让侧脸更像活物
  ctx.save();
  if(hu>0.001){ ctx.translate(-12,-80); ctx.rotate(0.85*hu); ctx.translate(12,80); }
  P(ctx,-36,-96,24,22,col3);
  P(ctx,-39,-99,20,7,col3);
  P(ctx,-15,-90,10,16,col2);
  P(ctx,-42,-83,14,7,col3);
  P(ctx,-41,-94,12,4,col3);
  P(ctx,-39,-90,4,4,'#232d26');
  // 下颚和眼
  P(ctx,-38,-80,22,4,'#161d20');
  if(detail>0.2){
    ctx.globalAlpha=0.8;
    P(ctx,-32,-92,3,3,'#ffe08a'); P(ctx,-23,-92,3,3,'#ffe08a');
    ctx.globalAlpha=1;
  }
  rim(-13,-96,1.6,20);
  rim(-12,-99,12,1.4);
  ctx.restore();
  // 躯干与后臂的晨光边
  rim(26,-82,1.6,44);
  rim(2,-92,22,1.6);
  if(reach<0.5) rim(31,-101,1.4,20);
  else rim(-18,-107,30,1.4);
  rim(25,-110,1.2,16);
  ctx.restore();
  ctx.restore();
  // 握杆的手
  if(reach<0.5){
    const hx=gx+31*s, hy=gy-72*s+bob*s+kD*s;
    ctx.fillStyle=col2;
    ctx.fillRect(hx-8*s,hy-6*s,16*s,13*s);
    for(let i=0;i<3;i++){
      ctx.fillRect(hx-7*s+i*5*s,hy+4*s,4*s,7*s);
    }
  }
  // 腿上的阳光边
  ctx.globalAlpha=0.55;
  ctx.fillStyle='#e09a64';
  ctx.fillRect(gx+16*s,gy-42*s+bob*s+kD*s,1.4,Math.max(0,40-kD)*s);
  ctx.fillRect(gx-3*s,gy-42*s+bob*s+kD*s,1.4,Math.max(0,40-kD)*s);
  ctx.globalAlpha=1;
}

function l6WideVett(x,gy,h,t,shield){
  const u=h/48;
  const bob=Math.sin(t*2.4)*0.5*u;
  const skin='#d8a88a', skinD='#c08f72';
  // 背包
  P(ctx,x-11*u,gy-37*u+bob,7*u,16*u,'#3b3428');
  P(ctx,x-11*u,gy-37*u+bob,7*u,2*u,'#574b38');
  // 腿
  P(ctx,x-6*u,gy-15*u+bob,6*u,15*u,'#28313d');
  P(ctx,x+1*u,gy-15*u+bob,6*u,15*u,'#303b48');
  P(ctx,x-8*u,gy-3*u,8*u,3*u,'#171b22');
  P(ctx,x+1*u,gy-3*u,8*u,3*u,'#1d222a');
  // 身体
  P(ctx,x-7*u,gy-38*u+bob,15*u,24*u,'#33424d');
  P(ctx,x-7*u,gy-38*u+bob,15*u,3*u,'#455863');
  P(ctx,x-7*u,gy-16*u+bob,15*u,3*u,'#283540');
  // 头
  P(ctx,x-3*u,gy-49*u+bob,9*u,11*u,skin);
  P(ctx,x-4*u,gy-51*u+bob,11*u,5*u,'#241f1c');
  P(ctx,x-4*u,gy-51*u+bob,11*u,2*u,'#332a24');
  P(ctx,x+4*u,gy-45*u+bob,2*u,2*u,skinD);
  P(ctx,x+6*u,gy-46*u+bob,2*u,2*u,skinD);
  // 垂下的手
  P(ctx,x+5*u,gy-35*u+bob,4*u,14*u,'#2b3944');
  P(ctx,x+5*u,gy-22*u+bob,4*u,4*u,skinD);
  // 抬手遮阳
  const sx=x+6*u, sy=gy-35*u+bob;
  const ex=lerp(x+7*u,x+11*u,shield), ey=lerp(gy-20*u,gy-33*u,shield)+bob;
  const hx=lerp(x+9*u,x+8*u,shield), hy=lerp(gy-8*u,gy-46*u,shield)+bob;
  l6Limb(sx,sy,ex,ey,4.8*u,'#33424d');
  l6Limb(ex,ey,hx,hy,4*u,'#b8866c');
  // 抬起的整只手掌，手指并拢挡在额前
  P(ctx,hx-3.4*u,hy-2.2*u,7.2*u,4.4*u,'#b8866c');
  P(ctx,hx-3.4*u,hy-2.2*u,7.2*u,1.2*u,'#d8a88a');
  for(let i=0;i<3;i++) P(ctx,hx+1.6*u+i*1.5*u,hy-2*u,1.4*u,3.8*u,'#a9785f');
  ctx.globalAlpha=0.55;
  P(ctx,hx+3.8*u,hy-2.2*u,1.2*u,4.4*u,'#e2a376');
  ctx.globalAlpha=1;
  // 画面右侧的受光边
  ctx.globalAlpha=0.55;
  P(ctx,x+7*u,gy-38*u+bob,1.4*u,20*u,'#d99a6a');
  P(ctx,x+6*u,gy-49*u+bob,1.4*u,9*u,'#e2a376');
  ctx.globalAlpha=1;
}

function l6WideShadow(x,gy,len,w,a){
  ctx.globalAlpha=a;
  ctx.fillStyle='#141820';
  ctx.beginPath();
  ctx.moveTo(x-w*0.5,gy-0.5);
  ctx.lineTo(x+w*0.4,gy-0.5);
  ctx.lineTo(x-len+10,gy+10);
  ctx.lineTo(x-len,gy+10);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
}

function l6DrawWideShot(E){
  const t=E.shotT;
  // 天空
  const sky=ctx.createLinearGradient(0,0,0,216);
  sky.addColorStop(0,'#25304a');
  sky.addColorStop(0.4,'#5f566a');
  sky.addColorStop(0.68,'#b97e6e');
  sky.addColorStop(0.9,'#eaa878');
  sky.addColorStop(1,'#f3c48c');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,216);
  // 太阳
  l6SunBloom(486,122,170,0.5);
  ctx.fillStyle='rgba(255,248,220,0.92)';
  ctx.beginPath(); ctx.arc(486,122,16,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.2; ctx.fillStyle='#ffd9a0'; ctx.fillRect(366,120.5,246,3); ctx.globalAlpha=1;
  // 云
  l6Cloud(84,52,78,6,0.55);
  l6Cloud(250,36,100,7,0.42);
  l6Cloud(400,68,72,5,0.36);
  l6Cloud(590,44,64,5,0.4);
  // 最远处的地平线
  ctx.fillStyle='#303748';
  for(let i=0;i<12;i++){
    const r=l6Rng(5200+i*37);
    const bw=40+r()*60, bh=18+r()*34;
    P(ctx,i*56-12,216-bh,bw,bh,'#303748');
  }
  ctx.globalAlpha=0.4; ctx.fillStyle='#e8b070';
  for(let i=0;i<14;i++){
    const r=l6Rng(5400+i*23);
    P(ctx,r()*620,196+r()*16,2,2,'#e8b070');
  }
  ctx.globalAlpha=1;
  // 中央大厦的尖顶
  ctx.fillStyle='#242b38';
  P(ctx,336,42,24,174,'#242b38');
  ctx.beginPath();
  ctx.moveTo(348,16); ctx.lineTo(354,42); ctx.lineTo(342,42); ctx.closePath(); ctx.fill();
  P(ctx,344,8,2,10,'#242b38');
  ctx.globalAlpha=0.4; ctx.fillStyle='#f0c07a';
  for(let i=0;i<4;i++) P(ctx,341,50+i*8,3,3,'#f0c07a');
  ctx.globalAlpha=1;
  // 中景楼群
  l6WideBuilding(-30,126,216,58,'#222938',6101);
  l6WideBuilding(196,90,216,104,'#1f2634',6102);
  l6WideBuilding(294,88,216,78,'#242b3a',6103);
  l6WideBuilding(390,66,216,108,'#202736',6104);
  l6WideBuilding(520,78,216,92,'#222938',6105);
  l6WideBuilding(606,58,216,70,'#1e2533',6106);
  // 太阳左侧的楼，稍微压暗
  ctx.globalAlpha=0.25; ctx.fillStyle='#1a202c';
  P(ctx,456,108,62,108,'#1a202c');
  ctx.globalAlpha=1;
  // 地面
  P(ctx,0,216,VW,8,'#43434d');
  P(ctx,0,216,VW,1,'#5c5b62');
  P(ctx,0,224,VW,2,'#6b665c');
  P(ctx,0,226,VW,VH-226,'#232630');
  for(let i=0;i<8;i++){
    const x=30+i*82;
    ctx.globalAlpha=0.18;
    P(ctx,x,219,26,1,'#2c2d34');
    ctx.globalAlpha=1;
  }
  // 地面上的碎纸
  for(let i=0;i<6;i++){
    const x=((i*113+t*22)%760)-60;
    ctx.globalAlpha=0.35;
    P(ctx,x,224,4,2,'#b7ad98');
    ctx.globalAlpha=1;
  }
  // 影子和人物
  const k=clamp(t/5,0,1);
  const gx=lerp(536,378,l6Ease(k));
  const gh=lerp(124,176,l6Ease(k));
  const vx=162-Math.min(7,Math.max(0,(t-2.4)*7));
  const shield=l6Ease(clamp(t/0.7,0,1));
  l6WideShadow(vx,216,92,20,0.34);
  l6WideShadow(gx,216,318,gh*0.62,0.30);
  // 巨人背后的逆光
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  l6SunBloom(gx+8,216-gh*0.52,gh*0.95,0.13);
  ctx.restore();
  // 电线杆在巨人身后
  l6WidePole(gx,216,gh);
  // 巨人
  l6GiantSide(gx,216,gh,t,{detail:clamp((t-0.4)/2.2,0,1)});
  // 维特
  l6WideVett(vx,216,72,t,shield);
  // 太阳的余晖压在人和楼的边缘
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  l6SunBloom(486,124,120,0.15);
  ctx.restore();
  // 鸟被脚步惊起
  const fly=clamp((t-0.7)/0.8,0,1);
  for(let i=0;i<6;i++){
    const bx=236+i*17+(fly>0?fly*(90+i*13):0);
    const by=92+i*7-(fly>0?fly*(34+i*8):0);
    ctx.globalAlpha=fly>0?1:(0.5+0.5*Math.sin(t*3+i));
    l6Bird(bx,by,2.6,Math.sin(t*8+i)*1.6);
    ctx.globalAlpha=1;
  }
  // 尘
  for(const p of E.parts){
    const kk=1-p.t/p.life;
    ctx.globalAlpha=kk*(p.a||1);
    ctx.fillStyle=p.col;
    ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
  }
  ctx.globalAlpha=1;
  // 下半部的薄雾
  const haze=ctx.createLinearGradient(0,180,0,234);
  haze.addColorStop(0,'rgba(255,190,140,0)');
  haze.addColorStop(1,'rgba(255,190,140,0.10)');
  ctx.fillStyle=haze; ctx.fillRect(0,180,VW,54);
}

/* ---------- 近景：巨人仰视咆哮 ---------- */
function l6Teeth(x,y,w,n,h,col,down){
  for(let i=0;i<n;i++){
    const tx=x+ (i+0.5)*(w/n);
    const tw=w/n*0.62;
    ctx.fillStyle=col;
    ctx.beginPath();
    if(down){
      ctx.moveTo(tx-tw/2,y); ctx.lineTo(tx+tw/2,y); ctx.lineTo(tx,y+h);
    }else{
      ctx.moveTo(tx-tw/2,y+h); ctx.lineTo(tx+tw/2,y+h); ctx.lineTo(tx,y);
    }
    ctx.closePath(); ctx.fill();
  }
}

function l6DrawGiantShot(E){
  const t=E.shotT;
  const roaring=E.roarT>=0;
  const open=roaring?l6Ease(clamp(E.roarT/0.28,0,1))*(1-clamp((E.roarT-2.7)/1.3,0,1)*0.45):0.12+0.04*Math.sin(t*2);
  const headShake=roaring&&E.roarT<2.6?Math.sin(t*36)*1.3:0;
  const push=1+0.018*clamp(t/5,0,1);
  // 天空
  const sky=ctx.createLinearGradient(0,0,0,VH);
  sky.addColorStop(0,'#2a3046');
  sky.addColorStop(0.36,'#6b5a64');
  sky.addColorStop(0.62,'#bd8068');
  sky.addColorStop(0.8,'#e0a074');
  sky.addColorStop(1,'#2a2326');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,VH);
  // 太阳在右肩后
  l6SunBloom(534,82,180,0.46);
  ctx.fillStyle='rgba(255,244,208,0.85)';
  ctx.beginPath(); ctx.arc(534,82,15,0,Math.PI*2); ctx.fill();
  // 远处的楼影
  ctx.globalAlpha=0.55; ctx.fillStyle='#2c2f3c';
  for(let i=0;i<8;i++){
    const r=l6Rng(6600+i*29);
    const bw=50+r()*70, bh=30+r()*54;
    P(ctx,i*92-20,VH-bh,bw,bh,'#2c2f3c');
  }
  ctx.globalAlpha=1;
  ctx.save();
  ctx.translate(320,180); ctx.scale(push,push); ctx.translate(-320,-180);
  // 电线杆（在巨人身后）
  ctx.strokeStyle='#3d3128'; ctx.lineWidth=17; ctx.lineCap='butt';
  ctx.beginPath(); ctx.moveTo(626,360); ctx.lineTo(452,-26); ctx.stroke();
  ctx.strokeStyle='#544234'; ctx.lineWidth=8;
  ctx.beginPath(); ctx.moveTo(620,344); ctx.lineTo(458,-6); ctx.stroke();
  ctx.strokeStyle='rgba(120,88,58,0.5)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(612,330); ctx.lineTo(462,6); ctx.stroke();
  // 横担
  ctx.strokeStyle='#3f3329'; ctx.lineWidth=9;
  ctx.beginPath(); ctx.moveTo(432,44); ctx.lineTo(530,54); ctx.stroke();
  ctx.strokeStyle='#584536'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(434,42); ctx.lineTo(528,52); ctx.stroke();
  // 绝缘子
  for(let i=0;i<3;i++){
    const ix=444+i*35, iy=47+i*2;
    P(ctx,ix-3,iy-1,6,11,'#c8c0a8');
    P(ctx,ix-4,iy+2,8,3,'#8e8672');
  }
  // 垂下的电线
  ctx.strokeStyle='rgba(20,24,28,0.8)'; ctx.lineWidth=1.6;
  const wires=[[444,58,420,150],[479,60,505,168],[514,62,570,132]];
  for(const w of wires){
    ctx.beginPath();
    ctx.moveTo(w[0],w[1]);
    ctx.quadraticCurveTo(w[0]-16,w[1]+58,w[2],w[3]);
    ctx.stroke();
  }
  // 电线杆上的变压器
  P(ctx,492,116,30,46,'#3b3b36');
  P(ctx,489,112,36,8,'#4a4a42');
  P(ctx,496,162,22,4,'#23241f');
  ctx.globalAlpha=0.35; ctx.fillStyle='#7b6a50';
  P(ctx,492,120,30,2); P(ctx,492,140,30,2);
  ctx.globalAlpha=1;
  // 肩膀
  const sh=roaring?Math.sin(Math.min(E.roarT,1.2)*4)*2:0;
  ctx.fillStyle='#3c4438';
  ctx.beginPath();
  ctx.moveTo(30,234); ctx.lineTo(58,214); ctx.lineTo(132,201); ctx.lineTo(226,192);
  ctx.lineTo(410,192); ctx.lineTo(492,204); ctx.lineTo(568,220); ctx.lineTo(606,234);
  ctx.closePath(); ctx.fill();
  // 肩膀的厚度与破布
  P(ctx,64,210,486,9,'#48513f');
  ctx.fillStyle='#2e342c';
  ctx.beginPath();
  ctx.moveTo(64,224); ctx.lineTo(96,214); ctx.lineTo(118,228); ctx.lineTo(144,216);
  ctx.lineTo(168,232); ctx.lineTo(196,218); ctx.lineTo(214,234); ctx.closePath(); ctx.fill();
  // 脖子
  P(ctx,272,174,88,54,'#3a4235');
  P(ctx,278,180,74,10,'#2f362c');
  // 左肩上的伤
  ctx.globalAlpha=0.5;
  P(ctx,74,216,26,4,'#6b2a24'); P(ctx,86,210,4,16,'#6b2a24');
  ctx.globalAlpha=1;
  // 右臂抓着电线杆
  const armY=214+sh;
  ctx.fillStyle='#47503f';
  ctx.beginPath();
  ctx.moveTo(482,234); ctx.lineTo(506,206+sh); ctx.lineTo(546,198+sh); ctx.lineTo(566,218+sh); ctx.lineTo(542,234);
  ctx.closePath(); ctx.fill();
  P(ctx,548,190+sh,32,18,'#4a5342');
  for(let i=0;i<4;i++){
    P(ctx,553+i*6,196+sh,5,16,'#39412f');
  }
  P(ctx,544,190+sh,10,5,'#55604a');
  // 背上的小丧尸（先画，被肩膀挡住下半身）
  const sc=roaring?clamp(E.roarT/0.3,0,1):0;
  const rb=roaring?Math.sin(t*22)*1.2:Math.sin(t*2.2)*0.8;
  ctx.save();
  ctx.translate(0,rb);
  // 压在肩头上的阴影和绑带
  ctx.globalAlpha=0.4; P(ctx,126,200,58,8,'#232a20'); ctx.globalAlpha=1;
  P(ctx,118,206,64,5,'#2b251c');
  P(ctx,122,212,20,8,'#332c21');
  P(ctx,174,208,10,6,'#4a3c29');
  // 身体
  P(ctx,134,168,46,42,'#44503f');
  P(ctx,140,176,34,30,'#37422f');
  P(ctx,140,182,34,12,'#2f372a');
  P(ctx,146,188,10,6,'#4a5340');
  // 腿环住肩膀
  P(ctx,128,196,18,10,'#39432f'); P(ctx,176,198,16,9,'#39432f');
  // 手臂
  P(ctx,120,166,12,34,'#56624a'); P(ctx,186,162,12,32,'#56624a');
  // 头
  P(ctx,140,124,38,46,'#71805f');
  P(ctx,136,120,44,12,'#7f8e6c');
  P(ctx,136,150,6,14,'#5d6a50'); P(ctx,176,148,6,14,'#5d6a50');
  P(ctx,142,134,10,6,'#5b674e');
  P(ctx,142,148,32,4,'#4f5a44');
  // 头发
  P(ctx,138,118,24,7,'#22201c'); P(ctx,166,116,14,9,'#22201c');
  P(ctx,160,128,6,12,'#2a2720'); P(ctx,172,132,4,9,'#2a2720');
  // 眼窝
  P(ctx,146,140,12,10,'#252b22'); P(ctx,164,140,12,10,'#252b22');
  ctx.globalAlpha=0.8;
  P(ctx,149,142,5,5,'#e8de9a'); P(ctx,167,142,5,5,'#e8de9a');
  ctx.globalAlpha=1;
  // 嘴
  const rmh=4+sc*18;
  P(ctx,150,158,28,rmh,'#2c1112');
  l6Teeth(150,158,28,5,3,'#d8cfae',true);
  if(sc>0.2){
    P(ctx,152,158+rmh-4,24,4,'#6e2724');
    l6Teeth(150,157+rmh-3,28,5,3,'#c0b79c',false);
    ctx.globalAlpha=0.35; P(ctx,158,158+rmh,2,9,'#cfd8c2'); ctx.globalAlpha=1;
  }
  ctx.restore();
  // 巨大的头
  ctx.save();
  ctx.translate(320,196);
  ctx.rotate(-0.045*open+headShake*0.004);
  ctx.translate(-320,-196);
  const skin='#5a6250', skinD='#444c3d', skinL='#6f775e', shadow='#343b2f';
  // 头骨：额头收窄、颧骨外扩、下颚再收回来
  P(ctx,244,56,136,46,skin);
  P(ctx,232,70,166,54,skin);
  P(ctx,226,98,180,62,skin);
  P(ctx,238,158,156,30,skinD);
  P(ctx,254,184,124,24,'#4d5544');
  P(ctx,268,204,96,12,'#474f3d');
  P(ctx,246,50,132,14,skinL);
  // 太阳穴与鬓角的暗部
  P(ctx,220,100,14,54,skinD);
  P(ctx,412,96,14,58,skinD);
  P(ctx,230,72,12,78,'#3b4235');
  P(ctx,402,76,12,72,'#3b4235');
  // 头发，两侧垂下的乱发贴着太阳穴
  P(ctx,238,42,40,24,'#222019');
  P(ctx,280,38,34,16,'#222019');
  P(ctx,316,44,46,20,'#222019');
  P(ctx,362,40,28,16,'#222019');
  P(ctx,394,50,18,16,'#222019');
  P(ctx,300,34,8,18,'#28251d');
  P(ctx,352,36,5,14,'#28251d');
  P(ctx,226,64,12,46,'#222019');
  P(ctx,238,84,6,30,'#1c1a15');
  P(ctx,400,60,14,44,'#222019');
  P(ctx,408,94,8,30,'#1c1a15');
  // 额头的皱纹
  ctx.globalAlpha=0.4; ctx.fillStyle='#3d4434';
  P(ctx,264,84,34,3); P(ctx,310,78,28,2); P(ctx,342,86,36,3); P(ctx,286,94,50,2);
  ctx.globalAlpha=1;
  // 眉骨
  P(ctx,238,114,158,18,'#39402f');
  P(ctx,238,112,158,4,'#545e47');
  P(ctx,242,132,70,4,'#2c3328'); P(ctx,336,132,66,4,'#2c3328');
  P(ctx,300,120,20,10,'#4a5340');
  // 眼窝（上眼睑压得更低，显得凶）
  P(ctx,252,132,48,28,'#1d231b');
  P(ctx,334,132,48,28,'#1d231b');
  P(ctx,252,132,48,8,'#151a13');
  P(ctx,334,132,48,8,'#151a13');
  ctx.globalAlpha=roaring?1:0.9;
  P(ctx,258,138,22,14,'#d8ca8a'); P(ctx,346,138,22,14,'#d8ca8a');
  P(ctx,265,141,9,9,'#191c12'); P(ctx,353,141,9,9,'#191c12');
  P(ctx,266,142,3,3,'#fff6d0'); P(ctx,354,142,3,3,'#fff6d0');
  ctx.globalAlpha=1;
  // 眼下的褶子
  P(ctx,252,160,46,5,skinD); P(ctx,336,160,46,5,skinD);
  P(ctx,258,166,32,3,'#3a4133'); P(ctx,344,166,32,3,'#3a4133');
  // 鼻梁和鼻翼
  P(ctx,300,146,18,22,'#616951');
  P(ctx,296,158,26,10,'#4a5241');
  P(ctx,292,170,12,8,'#2a3024'); P(ctx,316,170,12,8,'#2a3024');
  // 嘴（嘴唇包着深不见底的喉咙）
  const mh=8+open*32;
  P(ctx,258,172,130,mh+4,'#3a1412');
  const mg=ctx.createLinearGradient(0,174,0,174+mh);
  mg.addColorStop(0,'#401514'); mg.addColorStop(0.55,'#280d0e'); mg.addColorStop(1,'#180809');
  ctx.fillStyle=mg; ctx.fillRect(262,174,122,mh);
  P(ctx,266,176,114,3,'#4a1210');
  l6Teeth(262,174,122,8,6,'#cdc1a0',true);
  const lowerY=174+mh-5;
  l6Teeth(262,lowerY,122,7,6,'#bcb090',false);
  // 缺掉的牙
  P(ctx,301,174,10,7,'#2a0f10'); P(ctx,352,174,9,7,'#2a0f10');
  if(open>0.35){
    P(ctx,276,lowerY-10,94,8+open*5,'#6d201d');
    P(ctx,296,lowerY-6,52,4,'#8a3029');
  }
  if(open>0.55){
    ctx.fillStyle='#7c2a26';
    ctx.beginPath(); ctx.ellipse(322,174+mh-13,34,9,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#a44a40'; ctx.fillRect(302,174+mh-18,40,3);
  }
  P(ctx,264,174+mh-2,118,3,'#3a0f0d');
  // 嘴角的裂口
  P(ctx,254,176,10,16,'#52130f'); P(ctx,382,176,10,14,'#52130f');
  P(ctx,250,180,6,10,'#43100d'); P(ctx,388,180,5,9,'#43100d');
  // 左脸伤口
  P(ctx,252,146,5,34,'#6b2a24');
  P(ctx,258,152,18,3,'#6b2a24'); P(ctx,260,170,16,2,'#5a201c');
  P(ctx,250,160,6,12,'#c8bfa2');
  ctx.globalAlpha=0.7;
  P(ctx,255,148,2,2,'#d8cfae'); P(ctx,255,160,2,2,'#d8cfae'); P(ctx,255,172,2,2,'#d8cfae');
  ctx.globalAlpha=1;
  // 右脸缝合的疤
  P(ctx,394,142,3,34,'#4a3a2e');
  for(let i=0;i<4;i++) P(ctx,390,148+i*8,10,2,'#4a3a2e');
  // 牙床上的唾液
  if(open>0.55){
    ctx.globalAlpha=0.35;
    P(ctx,290,182+mh*0.2,2,10+open*8,'#cfd8c2');
    P(ctx,342,180+mh*0.3,2,8+open*6,'#cfd8c2');
    ctx.globalAlpha=1;
  }
  // 脸的受光面：左暗右暖，把平面撑出体积
  const faceShade=ctx.createLinearGradient(220,0,420,0);
  faceShade.addColorStop(0,'rgba(26,32,24,0.45)');
  faceShade.addColorStop(0.42,'rgba(26,32,24,0)');
  faceShade.addColorStop(0.8,'rgba(255,182,112,0.05)');
  faceShade.addColorStop(1,'rgba(255,182,112,0.16)');
  ctx.fillStyle=faceShade;
  ctx.fillRect(220,52,200,126);
  ctx.globalAlpha=0.5;
  P(ctx,390,104,12,52,'#6d755a');
  P(ctx,242,152,20,10,'#4a523f');
  P(ctx,372,150,24,10,'#4d5542');
  ctx.globalAlpha=1;
  // 右耳，被晨光打透
  P(ctx,402,126,10,26,'#4a5241');
  P(ctx,405,132,7,15,'#5f674f');
  P(ctx,408,138,4,8,'#3d4435');
  // 下巴的胡茬
  ctx.globalAlpha=0.35; ctx.fillStyle='#2f362a';
  P(ctx,266,198,78,3); P(ctx,276,192,20,2); P(ctx,318,194,30,2);
  ctx.globalAlpha=1;
  // 阳光勾出的边
  ctx.globalAlpha=0.55;
  P(ctx,414,96,3,52,'#d38a58');
  P(ctx,404,58,44,3,'#c47c4e');
  P(ctx,252,50,134,2,'#b87048');
  P(ctx,388,198,16,3,'#b87a50');
  ctx.globalAlpha=1;
  ctx.restore();
  // 巨人吐出的血沫和灰
  for(const p of E.parts){
    const kk=1-p.t/p.life;
    ctx.globalAlpha=kk*(p.a||1);
    ctx.fillStyle=p.col;
    ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
  }
  ctx.globalAlpha=1;
  // 前景：维特挡光的手
  ctx.globalAlpha=0.94;
  const hand='#151a23', handRim='#7e5236';
  ctx.fillStyle=hand;
  ctx.beginPath();
  ctx.moveTo(0,240); ctx.lineTo(0,206); ctx.lineTo(34,178); ctx.lineTo(52,182);
  ctx.lineTo(44,204); ctx.lineTo(20,236);
  ctx.closePath(); ctx.fill();
  P(ctx,44,158,36,38,hand);
  for(let i=0;i<4;i++){
    l6Limb(50+i*9,168,44+i*9,136-i*2,8,hand);
  }
  l6Limb(72,186,96,174,9,hand);
  ctx.globalAlpha=0.5;
  ctx.fillStyle=handRim;
  ctx.fillRect(78,160,2,28); ctx.fillRect(64,138,2,26); ctx.fillRect(94,176,2,12);
  ctx.globalAlpha=1;
  // 仰拍颗粒
  ctx.globalAlpha=0.12; ctx.fillStyle='#e8c090';
  for(let i=0;i<14;i++){
    const r=l6Rng(6800+i*17);
    P(ctx,r()*640,60+r()*170,1,1,'#e8c090');
  }
  ctx.globalAlpha=1;
  // 暗角
  const vg=ctx.createRadialGradient(320,150,80,320,180,420);
  vg.addColorStop(0,'rgba(0,0,0,0)');
  vg.addColorStop(1,'rgba(4,6,10,0.58)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
}

/* ---------- 字幕框 ---------- */
function l6DrawChrome(E){
  P(ctx,0,0,VW,16,'rgba(4,6,8,0.82)');
  P(ctx,0,16,VW,1,'rgba(150,170,160,0.16)');
  P(ctx,14,5,2,8,'#8a6a5e');
  ctx.font='9px '+FONT; ctx.fillStyle='#c3c0b4'; ctx.textAlign='left';
  ctx.fillText(L6_SHOT_LABEL[E.shot]||'',20,12);
  ctx.textAlign='right'; ctx.font='8px '+FONT; ctx.fillStyle='#6c6c74';
  ctx.fillText('RUN BOY · 第六章',VW-14,11);
  ctx.textAlign='left';
  drawStoryBox(E);
  ctx.font='10px '+FONT; ctx.fillStyle='#6a6574'; ctx.textAlign='center';
  let hint=E.chars<E.text.length?'点击 / 空格 显示全文':'点击 / 空格 继续';
  if(E.shot==='shadow'&&E.dimT>=0&&E.dimT<L6_POV_LOCK) hint='巨人正从街道尽头走来……';
  ctx.fillText(hint,VW/2,351);
  ctx.textAlign='left';
  ctx.font='9px '+FONT; ctx.fillStyle='#55525e';
  ctx.fillText((E.i+1)+' / '+L6_BEATS.length,16,351);
  const hov=mouse.x>=516&&mouse.x<=624&&mouse.y>=338&&mouse.y<=356;
  uiRects.push({id:'cineSkipBtn',x:516,y:338,w:108,h:18});
  ctx.fillStyle=hov?'#efe9d8':'#8a8794'; ctx.font='11px '+FONT; ctx.textAlign='right';
  ctx.fillText('跳过过场 »',622,351);
  ctx.textAlign='left';
}

/* ---------- 标题 ---------- */
function l6DrawTitle(E){
  const k=l6Ease(clamp(E.titleT/0.9,0,1));
  const bg=ctx.createLinearGradient(0,0,0,VH);
  bg.addColorStop(0,'#0a0c12'); bg.addColorStop(0.55,'#151218'); bg.addColorStop(1,'#231a18');
  ctx.fillStyle=bg; ctx.fillRect(0,0,VW,VH);
  // 霞光
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  l6SunBloom(492,142,170,0.22*k);
  ctx.restore();
  ctx.fillStyle='rgba(255,214,150,'+(0.35*k).toFixed(3)+')';
  ctx.beginPath(); ctx.arc(492,142,17,0,Math.PI*2); ctx.fill();
  // 城市剪影
  ctx.globalAlpha=0.65;
  ctx.fillStyle='#191720';
  for(let i=0;i<10;i++){
    const r=l6Rng(7200+i*31);
    const bw=44+r()*64, bh=30+r()*74;
    P(ctx,i*70-24,330-bh,bw,bh,'#191720');
  }
  ctx.globalAlpha=1;
  // 压暗下半部
  const fade=ctx.createLinearGradient(0,44,0,VH);
  fade.addColorStop(0,'rgba(9,9,14,0)');
  fade.addColorStop(0.18,'rgba(10,9,14,0.62)');
  fade.addColorStop(0.34,'rgba(10,9,14,0.9)');
  fade.addColorStop(1,'rgba(11,10,16,0.985)');
  ctx.fillStyle=fade; ctx.fillRect(0,44,VW,VH-44);
  // 巨人剪影（画在压暗之后，才不会被一起吃掉）
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  l6SunBloom(492,142,140,0.24*k);
  ctx.restore();
  ctx.globalAlpha=0.97*k;
  l6WidePole(486,330,236);
  l6GiantSide(486,330,236,0,{detail:0});
  ctx.globalAlpha=1;
  // 眼里的光
  ctx.globalAlpha=(0.35+0.35*Math.sin(E.titleT*2.4))*k;
  P(ctx,408,111,5,4,'#e8c06a'); P(ctx,428,110,5,4,'#e8c06a');
  P(ctx,521,90,3,3,'#e8c06a'); P(ctx,531,90,3,3,'#e8c06a');
  ctx.globalAlpha=1;
  // 标题
  ctx.textAlign='center';
  ctx.globalAlpha=clamp(E.titleT/0.7,0,1);
  ctx.font='10px '+FONT; ctx.fillStyle='#a89c88';
  ctx.fillText('第 六 关',320,124);
  ctx.globalAlpha=clamp((E.titleT-0.3)/0.8,0,1);
  ctx.font='bold 32px '+FONT; ctx.fillStyle='#efe4cc';
  ctx.fillText('巨 影',320,168);
  ctx.font='10px '+FONT; ctx.fillStyle='#a08f7a';
  ctx.fillText('T H E   C O L O S S U S',320,190);
  P(ctx,252,204,136,1,'rgba(200,180,150,0.35)');
  ctx.font='10px '+FONT; ctx.fillStyle='#8a8478';
  ctx.fillText('电线杆 · 背上的小丧尸',320,224);
  ctx.globalAlpha=0.7+0.3*Math.sin(E.titleT*3);
  ctx.font='11px '+FONT; ctx.fillStyle='#c8b895';
  ctx.fillText('— 巨 影 拦 路 —',320,278);
  ctx.globalAlpha=1;
  ctx.font='9px '+FONT; ctx.fillStyle='#767170';
  ctx.fillText('点击任意处继续',320,338);
  ctx.textAlign='left';
}

function l6IntroDraw(){
  const E=L6I;
  if(!E.active) return;
  if(E.titleOn){ l6DrawTitle(E); return; }
  ctx.save();
  if(E.shake>0.15){
    ctx.translate((Math.random()*2-1)*E.shake,(Math.random()*2-1)*E.shake*0.55);
  }
  if(E.shot==='dawn'||E.shot==='shadow') l6DrawPov(E);
  else if(E.shot==='wide') l6DrawWideShot(E);
  else l6DrawGiantShot(E);
  ctx.restore();
  if(E.flash>0){
    ctx.fillStyle='rgba(255,236,210,'+(E.flash*0.075).toFixed(3)+')';
    ctx.fillRect(0,0,VW,VH);
  }
  l6DrawChrome(E);
}

/* ==================== 第六关 · Boss 战 ==================== */
const L6_BOSS_HP=1000, L6_BODY_H=210, L6_POLE_LEN=190, L6_CHARGE_DIST=480;
const L6_RAGE_HP=500, L6_RAGE3_HP=200, L6_HARDEN_TIME=5, L6_CHARGE_HALF=68;
const L6_SCYTHE_DMG=20, L6_SCYTHE_VS_GIANT=2;   // 巨人杀手：对丧尸巨人双倍，一刀 40
const L6_END_WALK=4.2;                          // 结局：抱起血清箱后往右一直走多久，然后直接结算
const L6_SPAWN={x:10*32+16,y:34*32+16};
const L6_BOSS_SPAWN={x:18*32+16,y:33*32+16};
/* 出生点旁汽修厂墙根的保温箱：第五关送来的那一只，只做场景，不参与玩法 */
const L6_CASE={tx:7,ty:24};

const L6_VEH=[
  {kind:'bus',   x:8*32, y:30*32, w:224,h:96},
  {kind:'taxi',  x:13*32,y:36*32, w:64, h:128},
  {kind:'wreckH',x:21*32,y:34*32, w:128,h:64},
  {kind:'truck', x:28*32,y:27*32, w:160,h:96},
  {kind:'police',x:35*32,y:36*32, w:64, h:128},
  {kind:'wreckV',x:42*32,y:32*32, w:64, h:128},
  {kind:'wreckH',x:48*32,y:36*32, w:128,h:64},
  {kind:'taxi',  x:56*32,y:28*32, w:64, h:128},
  {kind:'wreckH',x:58*32,y:34*32, w:128,h:64},
  {kind:'truck', x:64*32,y:37*32, w:160,h:96},
  {kind:'bus',   x:72*32,y:31*32, w:224,h:96},
  {kind:'wreckV',x:82*32,y:28*32, w:64, h:128},
  {kind:'police',x:87*32,y:35*32, w:64, h:128},
  {kind:'taxi',  x:9*32, y:36*32, w:64, h:128},
];
const L6_BINS=[
  {x:20*32,y:25*32},{x:40*32,y:42*32},{x:57*32,y:25*32},
  {x:72*32,y:42*32},{x:90*32,y:25*32},
];
const L6_BOARDS=[
  {x:24*32,y:24*32,ad:0},{x:48*32,y:41*32,ad:1},
  {x:76*32,y:24*32,ad:2},{x:86*32,y:41*32,ad:0},
];
const L6_LAMPS=[
  [5,26],[15,26],[26,26],[37,26],[50,26],[62,26],[70,26],[84,26],
  [5,41],[20,41],[33,41],[45,41],[59,41],[70,41],[84,41],[92,41],
];
const L6_AMMO_SPOTS=[
  {x:16*32+16,y:35*32+16},{x:30*32,y:30*32+16},{x:47*32,y:35*32},
  {x:63*32,y:36*32},{x:80*32,y:34*32},{x:86*32,y:32*32},
];
const L6_PILL_SPOTS=[
  {x:20*32+30,y:25*32+88},{x:40*32+30,y:42*32-30},{x:57*32+30,y:25*32+88},
  {x:72*32+30,y:42*32-30},{x:90*32+30,y:25*32+88},
];
const L6_SHIELD_SPOTS=[
  {x:25*32,y:26*32+16},{x:49*32,y:41*32},
  {x:77*32,y:26*32+16},{x:88*32,y:41*32},
];
const L6_WEAPON_SPOTS=[
  {x:11*32+16,y:35*32,kind:'pistol'},
  {x:7*32+16,y:34*32+8,kind:'pan'},
  {x:26*32,y:31*32,kind:'katana'},
  {x:16*32,y:37*32,kind:'pistol'},
  {x:33*32,y:34*32,kind:'katana'},
  {x:45*32,y:30*32,kind:'pan'},
  {x:53*32,y:34*32,kind:'pistol'},
  {x:66*32,y:34*32,kind:'katana'},
  {x:80*32,y:37*32,kind:'pan'},
  {x:89*32,y:33*32,kind:'pistol'},
  {x:23*32,y:31*32,kind:'katana'},
];

const L6S={
  ready:false,hp:3,iframe:0,slowT:0,slowSrcT:0,weapon:null,ammo:0,panArmed:false,
  fireCd:0,boss:null,covers:[],pickups:[],popups:[],tracers:[],cracks:[],
  startT:0,banner:null,bannerT:0,alertT:0,enrageFx:0,seenBoss:false,woke:false,
  over:false,panWasHeld:false,backstabs:0,damageDealt:0,winCine:null,lastCause:'',
  ammoT:0,rageCine:null,riderGone:false,riderCorpse:null,
  ragePending:false,rage3Pending:false,rage3Cine:null,hardenHint:false,
  scythePick:null,endT:0,eHeld:false,caseTaken:false,
};

/* ---------- 街道小素材 ---------- */
function l6PistolSprite(){
  const c=makeCanvas(20,12), g=c.getContext('2d');
  P(g,0,3,13,4,'#3a4148'); P(g,1,2,11,2,'#59636b'); P(g,12,2,6,3,'#2a3036');
  P(g,4,7,4,5,'#2b2f34'); P(g,3,9,6,3,'#1c1f23'); P(g,13,3,2,1,'#8a949c');
  P(g,2,4,2,2,'#15181c');
  return c;
}
function l6KatanaSprite(){
  const c=makeCanvas(26,8), g=c.getContext('2d');
  P(g,0,3,5,3,'#3a2a22'); P(g,1,4,3,1,'#7a5a42');
  P(g,5,2,2,4,'#9a8a58'); P(g,6,3,19,2,'#c8ced2'); P(g,7,3,17,1,'#eef2f4');
  P(g,24,4,2,1,'#b0b6ba');
  return c;
}
function l6ScytheSprite(){
  const c=makeCanvas(34,40), g=c.getContext('2d');
  // 长柄
  P(g,13,12,3,27,'#43301f'); P(g,13,12,1,27,'#6d4e35'); P(g,15,13,1,26,'#2b1d12');
  P(g,12,35,5,4,'#2f2015'); P(g,12,35,5,1,'#59422c');
  // 刃座
  P(g,11,9,7,5,'#3a4148'); P(g,12,10,5,2,'#59636b');
  // 弯刃：从刃座扫出的新月，越往刃尖越薄
  for(let i=0;i<=15;i++){
    const t=i/15;
    const x=Math.round(15+t*16), y=Math.round(11-Math.sin(t*Math.PI*0.92)*9);
    const th=t>0.78?1:(t>0.4?2:3);
    P(g,x,y,2,th,t>11?'#aeb7bf':'#c6ced6');
    P(g,x,y-1,2,1,'#eef3f8');
  }
  P(g,30,9,3,2,'#dfe7ee');
  // 柄上没擦干净的血
  P(g,13,15,3,3,'#5e1412'); P(g,14,19,2,2,'#6b201c');
  return c;
}
function l6AmmoSprite(){
  const c=makeCanvas(16,13), g=c.getContext('2d');
  P(g,1,3,13,9,'#4a4436'); P(g,2,4,11,7,'#6b624a'); P(g,1,2,13,2,'#8a7d58');
  for(let i=0;i<3;i++){ P(g,4+i*3,5,2,4,'#d8b45a'); P(g,4+i*3,4,2,1,'#efe0a0'); }
  P(g,3,7,9,1,'#3a352a');
  return c;
}
function l6PainSprite(){
  const c=makeCanvas(12,17), g=c.getContext('2d');
  P(g,3,0,6,3,'#cfd4d8'); P(g,2,3,8,2,'#e8ecef'); P(g,1,5,10,12,'#d7dde2');
  P(g,2,6,8,10,'#eef2f5'); P(g,4,8,4,7,'#b23a3a'); P(g,5,9,2,5,'#e06060');
  P(g,2,14,8,2,'#aab2b8');
  return c;
}
function l6BoardSprite(ad){
  const W=112,H=150,c=makeCanvas(W,H),g=c.getContext('2d');
  // 立柱
  P(g,12,62,9,88,'#343a40'); P(g,91,62,9,88,'#343a40');
  P(g,14,62,3,88,'#4a5259'); P(g,93,62,3,88,'#4a5259');
  P(g,8,142,17,8,'#23282d'); P(g,87,142,17,8,'#23282d');
  // 面板
  P(g,0,6,112,66,'#1b1f24');
  P(g,3,9,106,60,'#2a3037');
  P(g,5,11,102,56,ad===1?'#3f2f2a':(ad===2?'#243a3a':'#2c3240'));
  P(g,5,11,102,3,'#545b63');
  // 广告内容
  if(ad===0){
    P(g,16,24,80,7,'#d8cdb0'); P(g,16,35,54,4,'#9a927e');
    P(g,16,44,68,3,'#7f7868'); P(g,70,44,26,3,'#7f7868');
    P(g,78,54,20,9,'#b23a34');
  }else if(ad===1){
    P(g,16,22,26,26,'#c8b070'); P(g,22,28,14,14,'#4a3a20');
    P(g,50,24,46,6,'#e0d6bd'); P(g,50,34,34,4,'#a89a80');
    P(g,50,44,40,3,'#7f7564'); P(g,50,51,28,3,'#7f7564');
  }else{
    P(g,16,24,80,5,'#9ad6d0'); P(g,16,33,60,4,'#6f9a96');
    P(g,16,43,72,3,'#557a78'); P(g,18,52,16,10,'#d8cfb0'); P(g,40,52,16,10,'#d8cfb0');
  }
  // 锈迹、破损
  const rng=l6Rng(7711+ad*97);
  for(let i=0;i<16;i++) P(g,6+rng()*98,12+rng()*54,1+rng()*5,1,'rgba(12,14,16,0.35)');
  P(g,8,58,22,2,'#20252a'); P(g,72,16,3,8,'#1a1e22');
  // 顶灯
  P(g,28,2,56,4,'#3a4148'); P(g,38,3,36,2,'#8a949c');
  return c;
}

function l6BuildArt(){
  if(typeof l5BuildArt==='function') l5BuildArt();
  if(ART.l6) return;
  ART.l6={
    board:[l6BoardSprite(0),l6BoardSprite(1),l6BoardSprite(2)],
    pistol:l6PistolSprite(), katana:l6KatanaSprite(), scythe:l6ScytheSprite(),
    ammo:l6AmmoSprite(), pain:l6PainSprite(),
  };
}

/* ---------- 地图 ---------- */
function l6BuildMap(){
  const A=L5T;
  const set=(tx,ty,v)=>{if(tx>=0&&ty>=0&&tx<MW&&ty<MH)MAP.tiles[ty*MW+tx]=v;};
  const fill=(x0,y0,x1,y1,v)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)set(x,y,v);};
  STRUCTS=[];
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=A.BD;
  // 长街：车行道 26..41，两侧人行道
  fill(2,23,93,44,A.AS);
  fill(2,23,93,25,A.SW);
  fill(2,42,93,44,A.SW);
  // 两侧建筑
  for(const b of L5_BUILDINGS) fill(b.tx,b.ty,b.tx+b.tw-1,b.ty+b.th-1,A.BD);
  // 被碎石封死的小巷口（把战场留在中央大道）
  for(const b of [[21,23,22,25],[36,23,37,25],[51,23,52,25],[68,23,69,25],[74,23,84,25]]){
    fill(b[0],b[1],b[2],b[3],A.RB);
  }
  for(const b of [[20,42,21,44],[34,42,35,44],[49,42,50,44],[65,42,67,44]]){
    fill(b[0],b[1],b[2],b[3],A.RB);
  }
  // 街道两端的封路碎石
  fill(2,26,3,41,A.RB);
  fill(92,26,93,41,A.RB);
  // 建筑立面结构
  for(const b of L5_BUILDINGS){
    STRUCTS.push({type:'l5bld',key:b.key,x:b.tx*32,y:b.ty*32,w:b.tw*32,h:b.th*32,
      roadSide:b.side==='n'?'s':'n'});
  }
  // 车辆残骸
  for(const v of L6_VEH){
    const x0=(v.x/32)|0, y0=(v.y/32)|0;
    fill(x0,y0,x0+((v.w/32)|0)-1,y0+((v.h/32)|0)-1,A.VEH);
    STRUCTS.push({type:'l5veh',kind:v.kind,x:v.x,y:v.y,w:v.w,h:v.h});
  }
  // 垃圾桶
  for(const b of L6_BINS){
    const x0=(b.x/32)|0, y0=(b.y/32)|0;
    fill(x0,y0,x0+1,y0+1,A.VEH);
    STRUCTS.push({type:'l5dump',x:b.x,y:b.y,w:48,h:40});
  }
  // 广告牌（脚下有基座，可以挡冲撞）
  L6_BOARDS.forEach((b,i)=>{
    const x0=(b.x/32)|0, y0=(b.y/32)|0;
    fill(x0,y0,x0+3,y0,A.VEH);
    STRUCTS.push({type:'l6board',x:b.x,y:b.y,w:112,h:28,ad:b.ad,idx:i});
  });
  // 路灯
  for(const l of L6_LAMPS){
    STRUCTS.push({type:'l5lamp',x:l[0]*32,y:l[1]*32-80,w:16,h:112});
  }
  // 战场上的花坛碎块
  for(const p of [[31,35],[54,32],[78,36]]){
    fill(p[0],p[1],p[0],p[1],A.PL);
    STRUCTS.push({type:'l5dump',x:p[0]*32+8,y:p[1]*32-6,w:32,h:34});
  }
  // 出生点旁汽修厂墙根的保温箱（一格实心碰撞）
  fill(L6_CASE.tx,L6_CASE.ty,L6_CASE.tx,L6_CASE.ty,A.VEH);
  STRUCTS.push({type:'l6case',x:L6_CASE.tx*32+2,y:L6_CASE.ty*32,w:28,h:32});
  PLAYER_SPAWN={x:L6_SPAWN.x,y:L6_SPAWN.y};
  // 掩体矩形（只用来挡巨人冲撞，不挡子弹）
  L6S.covers=[];
  for(const s of STRUCTS){
    if(s.type==='l5veh') L6S.covers.push({x:s.x+6,y:s.y+8,w:s.w-12,h:s.h-14});
    else if(s.type==='l5dump') L6S.covers.push({x:s.x+4,y:s.y+4,w:s.w-8,h:s.h-10});
    else if(s.type==='l6board') L6S.covers.push({x:s.x+6,y:s.y-2,w:s.w-12,h:22});
  }
}

function l6Decal(g){
  const P2=(x,y,w,h,c)=>P(g,x,y,w,h,c);
  // 车道标线
  for(let x=4;x<92;x+=4){
    if(x>=66&&x<=80) continue;
    P2(x*32,33*32+14,42,3,'rgba(215,212,196,0.32)');
  }
  for(let x=4;x<92;x+=7){
    if(x>=67&&x<=79) continue;
    P2(x*32,33*32+2,60,2,'rgba(186,164,74,0.24)');
    P2(x*32,33*32+26,60,2,'rgba(186,164,74,0.24)');
  }
  // 斑马线
  for(const cx of [18,80]){
    for(let y=27;y<=40;y+=2) P2(cx*32+2,y*32+4,94,12,'rgba(220,220,210,0.30)');
  }
  // 停止线
  P2(22*32,26*32+2,4,16*32,'rgba(215,215,205,0.18)');
  P2(86*32,26*32+2,4,16*32,'rgba(215,215,205,0.18)');
  // 窨井盖
  for(const m of [[17,31],[34,32],[55,33],[76,34],[90,30]]){
    P2(m[0]*32+8,m[1]*32+8,16,16,'#202226');
    P2(m[0]*32+10,m[1]*32+10,12,12,'#2c2f32');
    for(let i=0;i<4;i++) P2(m[0]*32+12,m[1]*32+12+i*3,8,1,'#383b3e');
  }
  // 巨人拖出来的脚印和裂缝
  for(let i=0;i<8;i++){
    const rng=l6Rng(8100+i*37);
    const x=(15+rng()*9)*32, y=(28+rng()*12)*32;
    P2(x,y,10+rng()*12,3+rng()*4,'rgba(8,8,10,0.32)');
    P2(x+4,y+4,5,2,'rgba(8,8,10,0.28)');
  }
  for(let i=0;i<26;i++){
    const rng=l6Rng(8600+i*53);
    const x=(4+rng()*88)*32, y=(26+rng()*16)*32;
    if(rng()<0.6) P2(x,y,3+rng()*9,1+rng()*3,'rgba(8,8,10,0.26)');
    else P2(x,y,1,4+rng()*9,'rgba(8,8,10,0.22)');
  }
  // 车辆下的油渍
  for(const v of L6_VEH){
    P2(v.x+6,v.y+v.h-12,v.w-14,8,'rgba(6,6,8,0.32)');
  }
  // 封路警示条
  for(let x=2;x<=3;x++){
    for(let y=26;y<=41;y++){
      P2(x*32,y*32,32,32,'rgba(210,120,50,0.20)');
      P2(x*32+2,y*32+8,28,4,'rgba(230,230,220,0.18)');
      P2(x*32+2,y*32+20,28,4,'rgba(230,230,220,0.18)');
    }
  }
  for(let x=92;x<=93;x++){
    for(let y=26;y<=41;y++){
      P2(x*32,y*32,32,32,'rgba(210,120,50,0.20)');
      P2(x*32+2,y*32+8,28,4,'rgba(230,230,220,0.18)');
      P2(x*32+2,y*32+20,28,4,'rgba(230,230,220,0.18)');
    }
  }
  // 地面路名
  ctx.save();
  ctx.globalAlpha=0.10; ctx.fillStyle='#ded9c6';
  ctx.font='bold 22px '+FONT; ctx.fillText('C E N T R A L   A V E',42*32,40*32-8);
  ctx.restore();
}

function l6Props(){
  const out=[];
  const cones=[[12,36.6],[19.5,35.2],[27.5,33.4],[34,41.1],[44,35.9],[52,31.4],[63,33.2],[75,35.4],[83,34.1],[89,38.5]];
  for(const c of cones) out.push({type:'cone',x:c[0]*32,y:c[1]*32,phase:Math.random()*6});
  out.push({type:'corpse',x:15*32,y:35*32,rot:1.4});
  out.push({type:'corpse',x:37*32,y:33*32,rot:2.1});
  out.push({type:'corpse',x:62*32,y:35*32,rot:0.6});
  out.push({type:'bag',x:22*32,y:32*32,phase:1});
  out.push({type:'bag',x:47*32,y:33*32,phase:2});
  out.push({type:'bag',x:79*32,y:35*32,phase:3});
  return out;
}

/* ---------- 拾取物 ---------- */
function l6MakePickup(kind,x,y){
  return {type:'l6pick',kind,x,y,active:true,phase:Math.random()*6.28};
}
function l6Shuffle(a){
  for(let i=a.length-1;i>0;i--){
    const j=(Math.random()*(i+1))|0;
    const t=a[i]; a[i]=a[j]; a[j]=t;
  }
  return a;
}
function l6InitPickups(){
  L6S.pickups=[];
  const ws=L6_WEAPON_SPOTS;
  L6S.pickups.push(l6MakePickup('pistol',ws[0].x,ws[0].y));
  L6S.pickups.push(l6MakePickup('pan',ws[1].x,ws[1].y));
  L6S.pickups.push(l6MakePickup('katana',ws[2].x,ws[2].y));
  const ammoSpots=l6Shuffle(L6_AMMO_SPOTS.slice()).slice(0,3);
  for(const s of ammoSpots) L6S.pickups.push(l6MakePickup('ammo',s.x,s.y));
  L6_PILL_SPOTS.forEach(s=>L6S.pickups.push(l6MakePickup('pill',s.x,s.y)));
  L6_SHIELD_SPOTS.forEach(s=>L6S.pickups.push(l6MakePickup('shield',s.x,s.y)));
  L6S.ammoT=0;
}

function l6Reset(){
  L6S.ready=true;
  L6S.hp=3; L6S.iframe=0; L6S.slowT=0; L6S.slowSrcT=0;
  L6S.weapon=SAVE.scythe?'scythe':null; L6S.ammo=0; L6S.panArmed=false; L6S.fireCd=0;
  L6S.scythePick=null; L6S.endT=0; L6S.eHeld=false; L6S.caseTaken=false;
  L6S.popups=[]; L6S.tracers=[]; L6S.cracks=[]; L6S.slash=null;
  L6S.startT=0; L6S.banner=null; L6S.bannerT=0; L6S.alertT=0;
  L6S.enrageFx=0; L6S.seenBoss=false; L6S.woke=false; L6S.over=false;
  L6S.panWasHeld=false; L6S.backstabs=0; L6S.damageDealt=0; L6S.winCine=null;
  L6S.lastCause=''; L6S.boss=l6MakeBoss(L6_BOSS_SPAWN.x,L6_BOSS_SPAWN.y);
  L6S.rageCine=null; L6S.riderGone=false; L6S.riderCorpse=null;
  L6S.ragePending=false; L6S.rage3Pending=false; L6S.rage3Cine=null; L6S.hardenHint=false;
  l6InitPickups();
  player.panHeld=false; player.aiming=false;
  player.shoeT=0; player.shield=false; player.shieldT=0; player.slowT=0;
  player.carrying=false;
  if(typeof l6WinReset==='function') l6WinReset();
}
function l6MakeBoss(x,y){
  return {x,y,face:-1,faceWant:-1,hp:L6_BOSS_HP,maxHp:L6_BOSS_HP,
    state:'dormant',stateT:0,cooldown:1.6,walkT:Math.random()*3,stepT:0.4,
    hitFlash:0,turnT:0,poleHeld:true,poleAng:-2.2,
    slam:null,throwTarget:null,poleFly:null,poleGround:null,
    charge:null,chargeCd:3.4,enraged:false,ragePending:false,rageDone:false,
    rage3:false,hardenT:0,hardenPending:false,
    deathT:0,dead:false,attackN:0,slamDone:false,throwLaunched:false,
    pose:{kneel:0,headUp:0,armAng:0,fingers:0,shake:0},
    throwRecovered:false,retrieveT:0,retrieveMax:7,chargeHit:false,blocked:false,fell:false};
}

function makeColossusLevel(){
  return {
    id:'colossus', name:'中央大道',
    hint:'日出。长街的尽头，丧尸巨人提着电线杆挡住了去中央大厦的路。用手枪、平底锅和武士刀把它打倒。',
    time:999999, objective:'boss',
    rain:[0,1,1],
    solid:L5SOLID,
    noDyson:true,
    noCrosshair:false,
    hideItemsHud:true,
    hideTimer:true,
    flashSize:22, flashY:104,
    buildArt:l6BuildArt,
    buildMap:l6BuildMap,
    tileDraw:l5TileDraw, tileCol:l5TileCol,
    decal:l6Decal,
    underWorld:l6UnderWorld,
    lightRadius:()=>330,
    darkAlpha:()=>0.10,
    camBiasY:-84,
    overlay:l6Overlay,
    hud:l6Hud,
    items:[],
    props:l6Props,
    reset:l6Reset,
    events:[
      {t:0.6,run:()=>{ if(!L6S.woke) l6Say('前面就是中央大厦……可它挡在路中间。',3.4); }},
      {t:1.8,run:()=>{ if(!L6S.woke){ l6WakeBoss(); } }},
    ],
    update:l6Update,
    hitExtra:l6PanHit,
    onPanLand:l6PanLand,
    onPlayerClick:l6PlayerClick,
    entities:l6Entities,
    drawEntity:l6DrawEntity,
    storyUpdate:l6StoryUpdate,
    storyCue:l6StoryCue,
    drawProp:l6DrawProp,
    drawStruct:l6DrawStruct,
    drawPlayerExtra:l6PlayerExtra,
    playerMul:l6PlayerMul,
    dangerDist:l6DangerDist,
    goalDone:l6GoalDone,
    onGoalDone:l6StartWinCine,
    cineUpdate:l6WinUpdate,
    cineDraw:l6WinDraw,
    cineAdvance:l6WinAdvance,
    cineSkip:l6WinSkip,
    winMsg:'巨人倒下了',
    startMsg:'它就在前面',
    resultStats:l6ResultStats,
    resultTitleWin:'巨人倒下了',
    resultTitleFail:'你倒在中央大道上',
    menu:{cx:13*32,cy:34*32,patrol:[
      {x:17*32,y:33*32,p:2.2},{x:20*32,y:35*32,p:2.8},
    ]},
    menuChar:l6MenuChar,
    dysonSpawn:()=>L6_BOSS_SPAWN,
    dysonSpeed:()=>0,
    introQuick:true,
    hintText:'WASD 移动 · 左键攻击 / 投锅 · 靠近拾取武器和补给 · Esc 暂停',
    hintExit:{x:-9999,y:-9999},
    introDoor:{x:-9999,y:-9999},
    tutTitle:'巨 影 拦 路',
    tut:[
      '目标：打倒挡在中央大道上的丧尸巨人。它没有血条，但会倒下',
      '你只有 3 滴血：左上角的血滴暗掉一滴，就少一次机会',
      '手枪：每发 5 伤害，打一发要等 2 秒；射程中等偏近，汽车和垃圾桶会挡住子弹',
      '平底锅：命中 30，从背后砸中暴击 60；投出后消失',
      '武士刀：靠近后左键挥砍，20 伤害，间隔 0.5 秒',
      '巨人举杆时快跑出红圈；电线杆砸地会溅碎石，踩中会减速',
      '它去捡电线杆的 7 秒不会攻击——趁现在绕到背后',
      '它剩 500 血会暴怒冲撞：躲到汽车、广告牌或垃圾桶后面',
      '只剩 200 血时每冲撞一次就硬化 5 秒——那 5 秒打不动，先躲',
      '护盾挡一次伤害，止痛药回 1 血；补给一次性，子弹约每分钟在汽车旁补 1 个',
      'WASD 移动 · 左键攻击 / 按住瞄准投锅 · M 静音 · Esc 暂停',
    ],
    story:{
      failTitle:'你被拍碎了',
      fail:'电线杆落下的风压先把人掀倒。最后看到的是灰白的天空，和一双越走越近的、没有眼睛的脸。',
      timeoutTitle:'', timeout:'', eatenTitle:'', eaten:'',
      win:'巨人倒下的声音像一栋楼塌了。中央大厦就在前面，太阳已经完全升起来。',
    },
  };
}

/* ---------- 战斗：总更新 ---------- */
function l6Say(text,dur){
  L6S.banner=text; L6S.bannerT=Math.max(0.8,dur||2.2);
}
function l6SetAlert(text,dur){
  L6S.banner=text; L6S.bannerT=Math.max(0.6,dur||1.2); L6S.alertT=Math.max(L6S.alertT,L6S.bannerT);
}
function l6PlayerMul(){ return L6S.slowT>0?0.5:1; }
function l6DangerDist(){
  const b=L6S.boss;
  if(!b||b.dead) return 9999;
  return Math.max(0,dist(player.x,player.y,b.x,b.y)-95);
}

function l6Update(dt){
  if(GAME.state!=='PLAY'||!L6S.ready||!L6S.boss) return;
  L6S.iframe=Math.max(0,L6S.iframe-dt);
  L6S.fireCd=Math.max(0,L6S.fireCd-dt);
  L6S.alertT=Math.max(0,L6S.alertT-dt);
  L6S.enrageFx=Math.max(0,L6S.enrageFx-dt*1.25);
  if(L6S.bannerT>0){
    L6S.bannerT-=dt;
    if(L6S.bannerT<=0) L6S.banner=null;
  }
  if(L6S.slowT>0){
    L6S.slowT=Math.max(0,L6S.slowT-dt);
    if(L6S.slowT<=0) l6Say('脚步恢复了',1.1);
  }
  // 平底锅：引擎负责瞄准和投掷，这里只确认锅已经脱手
  if(L6S.weapon==='pan'){
    if(player.panHeld) L6S.panWasHeld=true;
    else if(L6S.panWasHeld){
      L6S.weapon=null; L6S.panArmed=false; L6S.panWasHeld=false;
      l6Say('锅脱手了——找下一件武器',1.5);
    }
  }
  l6UpdatePickups(dt);
  l6UpdateScythe(dt);
  l6UpdateBoss(dt);
  // 巨人的脚不能踩进玩家身体里
  const b=L6S.boss;
  if(b&&!b.dead&&b.state!=='dormant'){
    const dx=player.x-b.x, dy=player.y-b.y;
    if(Math.abs(dx)<74&&Math.abs(dy)<30){
      const push=(30-Math.abs(dy))+2;
      moveWithCollision(player,0,dy>=0?push:-push);
      if(Math.abs(player.y-b.y)<26) moveWithCollision(player,dx>=0?push:-push,0);
    }
  }
  l6UpdateFx(dt);
}

/* ---------- 巨人状态机 ---------- */
function l6WakeBoss(){
  const b=L6S.boss;
  if(!b||b.state!=='dormant'||L6S.woke) return;
  L6S.woke=true; L6S.seenBoss=true;
  b.state='wake'; b.stateT=0; b.cooldown=1.2;
  GAME.shake=10; sfx('roar',{vol:0.95}); sfx('giantstep',{vol:0.9});
  l6SetAlert('丧尸巨人 · 它把电线杆举了起来',2.8);
  spawnParticles(b.x,b.y-20,{n:20,cols:['#6c6252','#8a8070','#4a4238'],spd:60,life:0.8,size:2,grav:80});
}

function l6UpdateBoss(dt){
  const b=L6S.boss;
  if(!b) return;
  b.hitFlash=Math.max(0,b.hitFlash-dt);
  b.stateT+=dt;
  b.cooldown-=dt;
  b.chargeCd-=dt;
  if(b.hardenT>0){
    b.hardenT=Math.max(0,b.hardenT-dt);
    if(b.hardenT===0&&!b.dead){
      l6SetAlert('硬化退了——趁现在能打！',1.8);
      sfx('rustle',{vol:0.6,pan:panFor(b)});
    }
  }
  if(b.poleFly) l6UpdatePoleFly(dt);
  if(b.state==='dying'){
    b.deathT+=dt;
    if(!b.fell&&b.deathT>1.55){
      b.fell=true;
      GAME.shake=12; GAME.hitstop=0.07;
      sfx('slam',{vol:1}); sfx('stones',{vol:0.75});
      for(let i=0;i<28;i++){
        const a=Math.random()*Math.PI*2, sp=35+Math.random()*120;
        particles.push({x:b.x+(Math.random()-0.5)*170,y:b.y+(Math.random()-0.5)*24,
          vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.35-24,life:0.55+Math.random()*0.6,maxLife:1.2,
          col:['#7f7260','#6c6252','#8a8070','#4a4238'][(Math.random()*4)|0],size:2+((Math.random()*3)|0),grav:80});
      }
      L6S.cracks.push({x:b.x+b.face*54,y:b.y,ang:Math.random()*3,t:0,life:30});
    }
    if(b.deathT<3.4&&Math.random()<0.4){
      spawnParticles(b.x+(Math.random()-0.5)*95,b.y-8,{n:1,cols:['#7f7260','#5a5040','#8a8070'],spd:12,life:0.9,size:2,grav:26});
    }
    return;
  }
  if(b.state==='dormant') return;
  if(b.state==='wake'){
    if(b.stateT>1.55){ b.state='walk'; b.stateT=0; b.cooldown=0.9; }
    return;
  }
  if(L6S.ragePending&&!b.enraged&&!b.dead&&b.poleHeld&&b.state!=='rage'&&b.state!=='charge'&&b.state!=='stunned'){
    l6StartRageCine();
    return;
  }
  if(L6S.rage3Pending&&b.enraged&&!b.rage3&&!b.dead&&b.poleHeld
    &&b.state!=='charge'&&b.state!=='chargeWind'&&b.state!=='stunned'&&b.state!=='rageCine'){
    l6StartRage3Cine();
    return;
  }
  if(b.state==='walk'){
    const want=player.x<b.x?-1:1;
    if(want!==b.face){
      b.turnT+=dt;
      if(b.turnT>0.8){ b.face=want; b.turnT=0; sfx('giantstep',{vol:0.22}); }
    }else b.turnT=0;
  }
  switch(b.state){
    case 'walk': l6BossWalk(dt); break;
    case 'slam': l6BossSlam(dt); break;
    case 'throw': l6BossThrow(dt); break;
    case 'retrieve': l6BossRetrieve(dt); break;
    case 'chargeWind': l6BossChargeWind(dt); break;
    case 'charge': l6BossCharge(dt); break;
    case 'stunned': l6BossStunned(dt); break;
    case 'rage': l6BossRage(dt); break;
  }
}

function l6BossMoveToward(tx,ty,speed,dt){
  const b=L6S.boss;
  const d=dist(b.x,b.y,tx,ty);
  if(d<1) return;
  const dx=(tx-b.x)/d*speed*dt, dy=(ty-b.y)/d*speed*dt;
  b.x=clamp(b.x+dx,5*32,91*32);
  b.y=clamp(b.y+dy,26*32,42*32);
  b.walkT+=dt*(speed/17);
  b.stepT-=dt;
  if(b.stepT<=0){
    b.stepT=b.enraged?0.62:0.88;
    const pd=dist(b.x,b.y,player.x,player.y);
    sfx('giantstep',{vol:clamp(1.05-pd/900,0.12,0.8),pan:panFor(b)});
    GAME.shake=Math.max(GAME.shake,clamp(4-pd/240,0,3.4));
    spawnParticles(b.x+(Math.random()-0.5)*70,b.y+2,{n:3,cols:['#6c6252','#8a8070','#4a4238'],spd:22,life:0.5,size:2,grav:50});
  }
}

function l6BossWalk(dt){
  const b=L6S.boss;
  if(!b.poleHeld&&b.poleGround){
    b.state='retrieve'; b.stateT=0; b.retrieveT=0;
    return;
  }
  const d=dist(b.x,b.y,player.x,player.y);
  if(b.cooldown<=0){
    if(b.enraged&&b.chargeCd<=0&&b.poleHeld&&d>95&&d<440&&Math.abs(player.y-b.y)<150){
      l6BossStartCharge(); return;
    }
    if(b.poleHeld&&d<204){ l6BossStartSlam(); return; }
    if(b.poleHeld){ l6BossStartThrow(); return; }
  }
  if(d>152) l6BossMoveToward(player.x,player.y,b.enraged?54:38,dt);
  else if(b.cooldown>0) l6BossMoveToward(player.x,player.y,15,dt);
}

function l6BossStartSlam(){
  const b=L6S.boss;
  const px=player.x, py=player.y-6;
  const ang=Math.atan2(py-b.y,px-b.x);
  b.state='slam'; b.stateT=0; b.slamDone=false; b.attackN++;
  b.cooldown=b.enraged?1.75:2.6;
  b.face=Math.cos(ang)>=0?1:-1;
  b.slam={ang,x:b.x,y:b.y,len:190,half:80,windup:b.enraged?0.9:1.2,hit:false};
  l6SetAlert('它举起了电线杆——跑出红圈！',1.5);
  sfx('growl',{vol:0.6,pan:panFor(b)});
}

function l6BossSlam(dt){
  const b=L6S.boss, s=b.slam;
  if(!s) { b.state='walk'; return; }
  if(!s.hit&&b.stateT>=s.windup){
    s.hit=true;
    const ex=s.x+Math.cos(s.ang)*s.len*0.86;
    const ey=s.y+Math.sin(s.ang)*s.len*0.86;
    GAME.shake=11; GAME.hitstop=0.06;
    sfx('slam',{vol:0.95,pan:panFor(b)}); sfx('stones',{vol:0.45});
    for(let i=0;i<22;i++){
      const a=Math.random()*Math.PI*2, sp=30+Math.random()*110;
      particles.push({x:ex+(Math.random()-0.5)*50,y:ey+(Math.random()-0.5)*24,
        vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-20,life:0.5+Math.random()*0.5,maxLife:1,
        col:['#6c6252','#8a8070','#4a4238','#a89a80'][(Math.random()*4)|0],size:2+((Math.random()*2)|0),grav:70});
    }
    L6S.cracks.push({x:ex,y:ey,ang:s.ang,t:0,life:16});
    if(L6S.cracks.length>10) L6S.cracks.shift();
    const px=player.x-s.x, py=(player.y-6)-s.y;
    const along=px*Math.cos(s.ang)+py*Math.sin(s.ang);
    const perp=Math.abs(-px*Math.sin(s.ang)+py*Math.cos(s.ang));
    if(along>18&&along<s.len+22&&perp<s.half) l6HurtPlayer(1,'slam');
  }
  if(b.stateT>=s.windup+1.0){ b.state='walk'; b.stateT=0; b.slam=null; }
}

function l6BossStartThrow(){
  const b=L6S.boss;
  let tx=clamp(player.x+(Math.random()*2-1)*235,6*32,90*32);
  let ty=clamp(player.y+(Math.random()*2-1)*115,27*32,41*32);
  let safe=false;
  for(let i=0;i<18;i++){
    if(!isSolidTile((tx/32)|0,(ty/32)|0)){ safe=true; break; }
    tx=clamp(player.x+(Math.random()*2-1)*235,6*32,90*32);
    ty=clamp(player.y+(Math.random()*2-1)*115,27*32,41*32);
  }
  if(!safe){ tx=clamp(player.x,6*32,90*32); ty=clamp(player.y,27*32,41*32); }
  b.state='throw'; b.stateT=0; b.attackN++;
  b.throwLaunched=false; b.throwRecovered=false;
  b.throwTarget={x:tx,y:ty};
  b.face=tx>=b.x?1:-1;
  b.cooldown=3.0;
  l6SetAlert('它把电线杆掷了过来——看落点！',1.6);
  sfx('growl',{vol:0.7,pan:panFor(b)}); sfx('polewhoosh',{vol:0.4});
}

function l6BossThrow(dt){
  const b=L6S.boss;
  if(!b.throwLaunched&&b.stateT>=0.55){
    b.throwLaunched=true; b.poleHeld=false;
    const hx=b.x+b.face*26, hy=b.y-150;
    b.poleFly={x0:hx,y0:hy,x1:b.throwTarget.x,y1:b.throwTarget.y,t:0,dur:0.82,spin:0,landed:false};
    sfx('polewhoosh',{vol:0.7,pan:panFor(b)});
  }
  if(!b.throwRecovered&&b.poleGround&&b.stateT>=1.45){
    b.throwRecovered=true;
    b.state='retrieve'; b.stateT=0; b.retrieveT=0;
    l6Say('它去捡电线杆了——7 秒内不会攻击',2.6);
    sfx('growl',{vol:0.45,pan:panFor(b)});
  }
}

function l6UpdatePoleFly(dt){
  const b=L6S.boss, f=b.poleFly;
  if(!f) return;
  f.t+=dt; f.spin+=dt*11;
  if(f.t>=f.dur&&!f.landed){
    f.landed=true;
    l6PoleLand(f.x1,f.y1);
    b.poleFly=null;
  }
}

function l6PoleLand(x,y){
  const b=L6S.boss;
  b.poleGround={x,y,ang:Math.random()*Math.PI};
  GAME.shake=10; GAME.hitstop=0.05;
  sfx('slam',{vol:0.9,pan:panFor(b)}); sfx('stones',{vol:0.8,pan:panFor(b)});
  for(let i=0;i<30;i++){
    const a=Math.random()*Math.PI*2, sp=40+Math.random()*150;
    particles.push({x:x+(Math.random()-0.5)*36,y:y+(Math.random()-0.5)*18,
      vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.7-30,life:0.45+Math.random()*0.55,maxLife:1,
      col:['#7f7260','#6c6252','#9a9182','#4a4238'][(Math.random()*4)|0],size:2+((Math.random()*3)|0),grav:90});
  }
  L6S.cracks.push({x,y,ang:Math.random()*3,t:0,life:14});
  if(L6S.cracks.length>10) L6S.cracks.shift();
  const pd=dist(player.x,player.y-8,x,y);
  if(pd<67) l6HurtPlayer(1,'pole');
  else if(pd<110){
    L6S.slowT=1.5;
    l6Say('碎石溅了一脚——移动变慢',1.4);
    spawnParticles(player.x,player.y-6,{n:7,cols:['#7f7260','#a89a80'],spd:35,life:0.4,size:2,grav:60});
  }
}

function l6BossRetrieve(dt){
  const b=L6S.boss;
  b.retrieveT+=dt;
  if(!b.poleGround){
    b.poleHeld=true; b.state='walk'; b.stateT=0; b.cooldown=1.0; return;
  }
  const d=dist(b.x,b.y,b.poleGround.x,b.poleGround.y);
  if(d<44||b.retrieveT>=b.retrieveMax){
    b.poleHeld=true; b.poleGround=null;
    b.state='walk'; b.stateT=0; b.cooldown=0.8;
    sfx('woodcrack',{vol:0.6,pan:panFor(b)}); sfx('giantstep',{vol:0.6,pan:panFor(b)});
    l6Say('它重新握住了电线杆',1.8);
    GAME.shake=Math.max(GAME.shake,4);
    return;
  }
  l6BossMoveToward(b.poleGround.x,b.poleGround.y,b.retrieveT>5.4?92:64,dt);
  if(b.retrieveT>0.1&&b.retrieveT<0.2) l6Say('它去捡电线杆了——绕到背后打它',2.2);
}

function l6BossStartCharge(){
  const b=L6S.boss;
  const dir=player.x>=b.x?1:-1;
  b.state='chargeWind'; b.stateT=0;
  b.face=dir;
  b.charge={dir,windup:b.enraged?0.82:1.02,startX:b.x,startY:b.y,
    traveled:0,hitPlayer:false,blocked:false,half:L6_CHARGE_HALF};
  // 三阶段的间隔多给一个硬化时长，否则硬化刚结束就又是冲撞，等于全程打不动
  b.chargeCd=b.rage3?7.5+L6_HARDEN_TIME:7.5; b.cooldown=4.0; b.attackN++;
  l6SetAlert(b.rage3?'冲撞——躲到掩体后面！它撞完会硬化':'暴怒冲撞——躲到掩体后面！',2.0);
  sfx('roar',{vol:0.7,pan:panFor(b)}); sfx('rumble',{vol:0.55});
}

function l6BossChargeWind(dt){
  const b=L6S.boss;
  if(b.stateT>=b.charge.windup){
    b.state='charge'; b.stateT=0;
    sfx('charge',{vol:0.95,pan:panFor(b)}); GAME.shake=7;
    spawnParticles(b.x,b.y,{n:14,cols:['#6c6252','#8a8070'],spd:70,life:0.6,size:2,grav:30});
  }
}

function l6BossCharge(dt){
  const b=L6S.boss, c=b.charge;
  if(!c){ b.state='walk'; return; }
  const speed=620, step=speed*dt;
  // 最近的掩体边缘
  let edge=null;
  for(const cv of L6S.covers){
    if(cv.y>b.y+c.half||cv.y+cv.h<b.y-c.half) continue;
    if(c.dir>0){
      if(cv.x>b.x+38&&(edge===null||cv.x<edge)) edge=cv.x;
    }else{
      const e=cv.x+cv.w;
      if(e<b.x-38&&(edge===null||e>edge)) edge=e;
    }
  }
  let allowed=step;
  let blockedHere=false;
  if(edge!==null){
    if(c.dir>0){
      const room=edge-38-b.x;
      if(room<=step){ allowed=Math.max(0,room); blockedHere=true; }
    }else{
      const room=b.x-(edge+38);
      if(room<=step){ allowed=Math.max(0,room); blockedHere=true; }
    }
  }
  const bx0=b.x;
  b.x+=c.dir*allowed;
  const bx1=b.x;
  c.traveled+=allowed;
  // 撞到街尾
  if(b.x<=5*32||b.x>=91*32){ b.x=clamp(b.x,5*32,91*32); blockedHere=true; }
  // 撞到玩家
  if(!c.hitPlayer){
    const inLane=Math.abs((player.y-6)-b.y)<c.half+10;
    const inPath=c.dir>0?((player.x+10)>bx0&&(player.x-10)<bx1+24)
                        :((player.x-10)<bx0&&(player.x+10)>bx1-24);
    if(inLane&&inPath){
      c.hitPlayer=true;
      l6HurtPlayer(3,'charge');
    }
  }
  // 脚步与尘
  if(Math.random()<0.75){
    spawnParticles(b.x-c.dir*20+(Math.random()-0.5)*30,b.y+2,
      {n:2,cols:['#8a8070','#6c6252'],spd:26,life:0.45,size:2,grav:40});
  }
  GAME.shake=Math.max(GAME.shake,4.5);
  if(blockedHere){
    c.blocked=true;
    GAME.shake=13; GAME.hitstop=0.08;
    sfx('slam',{vol:1,pan:panFor(b)}); sfx('woodcrack',{vol:0.9,pan:panFor(b)}); sfx('stones',{vol:0.7});
    l6SetAlert('它撞在掩体上，踉跄了！',2.0);
    const ex=b.x+c.dir*42;
    for(let i=0;i<26;i++){
      const a=Math.random()*Math.PI*2, sp=40+Math.random()*120;
      particles.push({x:ex,y:b.y-20+(Math.random()-0.5)*40,
        vx:Math.cos(a)*sp+c.dir*30,vy:Math.sin(a)*sp*0.5-30,life:0.5+Math.random()*0.5,maxLife:1,
        col:['#b9bec4','#7f7260','#6c6252','#d8cfae'][(Math.random()*4)|0],size:2+((Math.random()*2)|0),grav:80});
    }
    b.state='stunned'; b.stateT=0; b.stunDur=1.9; b.charge=null;
    if(b.rage3) b.hardenPending=true;
    return;
  }
  if(c.traveled>=L6_CHARGE_DIST){
    b.state='stunned'; b.stateT=0; b.stunDur=0.85; b.charge=null;
    if(b.rage3) b.hardenPending=true;
    sfx('giantstep',{vol:0.7,pan:panFor(b)});
  }
}

function l6BossStunned(dt){
  const b=L6S.boss;
  if(b.stateT>=(b.stunDur||0.9)){
    b.state='walk'; b.stateT=0; b.cooldown=Math.max(b.cooldown,0.7);
    if(b.hardenPending&&b.rage3) l6BossHarden();
  }
}

/* 三阶段：冲撞（含撞停）僵直结束后硬化 5 秒，期间正常行动但打不动 */
function l6BossHarden(){
  const b=L6S.boss;
  b.hardenPending=false; b.hardenT=L6_HARDEN_TIME;
  L6S.hardenHint=false;
  l6SetAlert('它的皮肤硬成了一块铁！'+L6_HARDEN_TIME+' 秒',2.4);
  sfx('shield',{vol:0.75,pan:panFor(b)}); sfx('rumble',{vol:0.7,pan:panFor(b)});
  GAME.shake=Math.max(GAME.shake,6);
  spawnParticles(b.x,b.y-70,{n:26,cols:['#c9d2da','#8f9aa6','#6b7480','#e8eef4'],spd:120,life:0.7,size:2,grav:90});
}

function l6StartRage(){
  const b=L6S.boss;
  L6S.ragePending=false; b.enraged=true; b.rageDone=true;
  b.state='rage'; b.stateT=0; b.slam=null; b.charge=null;
  b.face=player.x<b.x?-1:1;
  GAME.shake=14; GAME.hitstop=0.08; L6S.enrageFx=3.2;
  sfx('roar',{vol:1}); sfx('rumble',{vol:0.8}); sfx('screech',{vol:0.45});
  l6SetAlert('它暴怒了！冲撞会直接撞碎三滴血',3.2);
  for(let i=0;i<34;i++){
    const a=Math.random()*Math.PI*2, sp=50+Math.random()*160;
    particles.push({x:b.x+(Math.random()-0.5)*70,y:b.y-30+(Math.random()-0.5)*50,
      vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.5-40,life:0.6+Math.random()*0.7,maxLife:1.2,
      col:['#b23a34','#e06050','#8a2a26'][(Math.random()*3)|0],size:2+((Math.random()*2)|0),grav:60});
  }
}

function l6BossRage(dt){
  const b=L6S.boss;
  if(b.stateT>2.35){
    b.state='walk'; b.stateT=0; b.cooldown=0.45; b.chargeCd=1.9;
    l6Say('它更快了——找好掩体',2.0);
  }
}

/* ---------- 暴怒过场：摸头，发现背上的小丧尸已经凉了 ---------- */
const L6_RAGE_BEATS=[
  {who:'',text:'',silent:true},
  {who:'丧尸巨人',text:'哄！',cue:'giantRoar'},
  {who:'维特',text:'听不懂。'},
  {who:'丧尸巨人',text:'哄！哄！',cue:'giantRoar2'},
  {who:'维特',text:'真的听不懂，别叫了。'},
  {who:'丧尸巨人',text:'……',cue:'giantSilence'},
];

function l6StartRageCine(){
  const b=L6S.boss;
  L6S.ragePending=false;
  b.state='rageCine'; b.stateT=0; b.slam=null; b.charge=null;
  b.face=player.x<b.x?-1:1;
  L6S.riderGone=false; L6S.riderCorpse=null;
  L6S.tracers.length=0; L6S.popups.length=0; L6S.slash=null;
  L6S.banner=null; L6S.bannerT=0; L6S.alertT=0;
  L6S.rageCine={t:0,reach:0,limp:0,slide:0,scratch:0,pole:0,armDown:0,advanced:false,
    cam0:{x:cam.x,y:cam.y}};
  sfx('woodcrack',{vol:0.8,pan:panFor(b)});
  sfx('stones',{vol:0.4,pan:panFor(b)});
  GAME.shake=Math.max(GAME.shake,6);
  startMidStory({beats:L6_RAGE_BEATS,title:'中央大道 · 巨人的背',scene:'street',
    overWorld:true,returnTo:'PLAY',onDone:l6RageCineDone});
}

function l6RiderDrop(){
  const b=L6S.boss, s=L6_GH/100;
  L6S.riderGone=true;
  L6S.riderCorpse={x:b.x-b.face*34*s,y:b.y-79*s,vy:0,vx:-b.face*34,
    gy:b.y+3,rot:0,rest:-b.face*1.5,spin:-b.face*2.4,landed:false,landT:0};
}

function l6RageCineUpdate(dt){
  const b=L6S.boss, rc=L6S.rageCine;
  if(!b||!rc) return;
  rc.t+=dt; b.stateT+=dt;
  b.hitFlash=Math.max(0,b.hitFlash-dt);
  const t=rc.t;
  const up=clamp(t/0.6,0,1);
  rc.reach=rc.armDown>0?up*(1-clamp((t-rc.armDown)/0.4,0,1)):up;
  rc.pole=clamp((t-0.12)/0.55,0,1);
  if(t>0.75) rc.scratch+=dt*6.2;
  rc.limp=clamp((t-1.75)/0.5,0,1);
  if(rc.limp>0.2&&!rc.slumped){
    rc.slumped=true; sfx('rustle',{vol:0.8,pan:panFor(b)});
  }
  rc.slide=clamp((t-2.3)/0.55,0,1);
  if(rc.slide>0.99&&!L6S.riderGone) l6RiderDrop();
  const r=L6S.riderCorpse;
  if(r&&!r.landed){
    r.vy+=880*dt; r.y+=r.vy*dt; r.x+=r.vx*dt; r.rot+=r.spin*dt;
    if(r.y>=r.gy){
      r.y=r.gy; r.landed=true; r.landT=t;
      sfx('mudstep',{vol:1.1,pan:panFor(b)}); sfx('stones',{vol:0.35,pan:panFor(b)});
      GAME.shake=Math.max(GAME.shake,5);
      spawnParticles(r.x,r.gy,{n:16,cols:['#7f7260','#8a8070','#5a5040','#c9bda0'],
        spd:70,life:0.7,size:2,grav:150});
    }
  }else if(r&&r.landed){
    r.rot=lerp(r.rot,r.rest,Math.min(1,dt*7));
  }
  // 镜头压到巨人的上半身，把摸头和小丧尸的滑落框在一起
  const p=l6Ease(clamp(t/1.3,0,1));
  const tx=clamp(b.x-VW/2,0,Math.max(0,MW*32-VW));
  const ty=clamp(b.y-296,0,Math.max(0,MH*32-VH));
  cam.x=Math.round(lerp(rc.cam0.x,tx,p));
  cam.y=Math.round(lerp(rc.cam0.y,ty,p));
  if(!rc.advanced&&STORY&&STORY.i===0&&STORY.phase==='talk'){
    if((r&&r.landed&&t>r.landT+0.5)||t>4.4){ rc.advanced=true; advanceStory(); }
  }
}

function l6RageCue(cue){
  const b=L6S.boss, rc=L6S.rageCine;
  if(!b||!rc) return;
  if(cue==='giantRoar'){
    rc.armDown=rc.t;
    sfx('roar',{vol:0.95,pan:panFor(b)});
    sfx('screech',{vol:0.3,pan:panFor(b)});
    GAME.shake=Math.max(GAME.shake,10);
    l6RageBreath(20);
  }else if(cue==='giantRoar2'){
    sfx('growl',{vol:0.95,pan:panFor(b)});
    sfx('growl',{vol:0.7,pan:clamp(panFor(b)+0.3,-1,1)});
    GAME.shake=Math.max(GAME.shake,7);
    l6RageBreath(14);
  }else if(cue==='giantSilence'){
    sfx('growl',{vol:0.4,pan:panFor(b)});
    sfx('rumble',{vol:0.5});
    GAME.shake=Math.max(GAME.shake,4);
  }
}

function l6RageBreath(n){
  const b=L6S.boss, s=L6_GH/100;
  const mx=b.x+b.face*38*s, my=b.y-88*s;
  for(let i=0;i<n;i++){
    const a=(-Math.PI*0.5)+(Math.random()-0.5)*1.5, sp=60+Math.random()*150;
    particles.push({x:mx+(Math.random()-0.5)*16,y:my+(Math.random()-0.5)*10,
      vx:Math.cos(a)*sp*b.face,vy:Math.sin(a)*sp,life:0.5+Math.random()*0.5,maxLife:1,
      col:['#7d3f2c','#a3543c','#5a2a20'][(Math.random()*3)|0],size:2+((Math.random()*2)|0),grav:-30});
  }
}

function l6RageCineDone(){
  const b=L6S.boss;
  L6S.rageCine=null;
  if(!b||b.dead||b.state!=='rageCine') return;
  l6StartRage();
}

/* ---------- 三阶段过场：它的皮在变硬 ---------- */
const L6_RAGE3_BEATS=[
  {who:'丧尸巨人',text:'呜……',cue:'giantGroan'},
  {who:'维特',text:'看来他真的生气了，要小心了。'},
];

function l6StartRage3Cine(){
  const b=L6S.boss;
  L6S.rage3Pending=false;
  b.state='rage3Cine'; b.stateT=0; b.slam=null; b.charge=null;
  b.hardenT=0; b.hardenPending=false;
  b.face=player.x<b.x?-1:1;
  L6S.tracers.length=0; L6S.popups.length=0; L6S.slash=null;
  L6S.banner=null; L6S.bannerT=0; L6S.alertT=0;
  L6S.rage3Cine={t:0,puff:0};
  sfx('growl',{vol:0.9,pan:panFor(b)});
  sfx('rumble',{vol:0.6});
  GAME.shake=Math.max(GAME.shake,7);
  startMidStory({beats:L6_RAGE3_BEATS,title:'中央大道 · 皮在变硬',scene:'street',
    overWorld:true,returnTo:'PLAY',onDone:l6Rage3CineDone});
}

function l6Rage3CineUpdate(dt){
  const b=L6S.boss, rc=L6S.rage3Cine;
  if(!b||!rc) return;
  rc.t+=dt; b.stateT+=dt;
  b.hitFlash=Math.max(0,b.hitFlash-dt);
  rc.puff-=dt;
  if(rc.puff<=0){
    rc.puff=0.22+Math.random()*0.2;
    const s=L6_GH/100;
    spawnParticles(b.x+(Math.random()-0.5)*92*s,b.y-(30+Math.random()*70)*s,
      {n:2,cols:['#c9d2da','#8f9aa6','#6b7480'],spd:16,life:0.9,size:1,grav:22});
  }
}

function l6Rage3Cue(cue){
  const b=L6S.boss, rc=L6S.rage3Cine;
  if(!b||!rc) return;
  if(cue==='giantGroan'){
    sfx('growl',{vol:0.95,pan:panFor(b)});
    sfx('screech',{vol:0.25,pan:panFor(b)});
    GAME.shake=Math.max(GAME.shake,8);
    l6RageBreath(16);
  }
}

function l6Rage3CineDone(){
  const b=L6S.boss;
  L6S.rage3Cine=null;
  if(!b||b.dead||b.state!=='rage3Cine') return;
  l6StartRage3();
}

function l6StartRage3(){
  const b=L6S.boss;
  b.rage3=true;
  b.state='walk'; b.stateT=0; b.cooldown=0.6; b.chargeCd=2.6;
  L6S.enrageFx=2.2;
  GAME.shake=Math.max(GAME.shake,10);
  sfx('roar',{vol:1}); sfx('rumble',{vol:0.8});
  l6SetAlert('它冲撞后的皮会硬成铁——那 5 秒打不动',3.4);
  spawnParticles(b.x,b.y-70,{n:22,cols:['#c9d2da','#8f9aa6','#6b7480','#e8eef4'],spd:100,life:0.8,size:2,grav:70});
}

function l6StoryUpdate(dt){
  if(L6S.rageCine) l6RageCineUpdate(dt);
  else if(L6S.rage3Cine) l6Rage3CineUpdate(dt);
}

function l6StoryCue(cue){
  if(L6S.rageCine) l6RageCue(cue);
  else if(L6S.rage3Cine) l6Rage3Cue(cue);
}

function l6DrawRiderWorld(r){
  const u=L6_GH/100;
  ctx.globalAlpha=r.landed?0.3:0.16; ctx.fillStyle='#05060a';
  ctx.beginPath();
  ctx.ellipse(r.x,r.gy+2,(r.landed?19:11),4,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  ctx.save();
  ctx.translate(Math.round(r.x),Math.round(r.y));
  ctx.rotate(r.rot); ctx.scale(u,u);
  l6RiderBody('#37423f',1);
  ctx.restore();
}

function l6DamageBoss(amount,source,opt){
  opt=opt||{};
  const b=L6S.boss;
  if(!b||b.dead||b.state==='dying'||b.state==='dormant') return 0;
  if(b.state==='wake'&&!L6S.woke) return 0;
  if(b.hardenT>0){
    const hx=opt.x!==undefined?opt.x:b.x;
    const hy=opt.y!==undefined?opt.y:b.y-40;
    if(!opt.silent){
      spawnParticles(hx,hy,{n:7,cols:['#c9d2da','#8f9aa6','#e8eef4','#6b7480'],spd:110,life:0.35,size:2,grav:200});
      if(source==='pistol'||source==='katana'||source==='scythe'||source==='pan'){
        sfx('panclink',{vol:0.55,pan:panFor(b)});
        if(!L6S.hardenHint){ L6S.hardenHint=true; l6Popup(hx,hy-14,'铛！打不动','#aeb8c2'); }
      }
    }
    return 0;
  }
  b.hp=Math.max(0,b.hp-amount);
  L6S.damageDealt+=amount;
  b.hitFlash=0.16;
  GAME.hitstop=Math.max(GAME.hitstop,0.035);
  sfx('bosshit',{vol:0.7,pan:panFor(b)});
  const hx=opt.x!==undefined?opt.x:b.x;
  const hy=opt.y!==undefined?opt.y:b.y-40;
  if(!opt.silent) spawnParticles(hx,hy,{n:9,cols:['#5e1412','#8a2a26','#3a3030','#b9bec4'],spd:80,life:0.45,size:2,grav:140});
  if(!opt.silent&&(source==='pistol'||source==='katana'||source==='scythe'))
    l6Popup(hx,hy-10,'-'+amount,(source==='pistol'?'#ffffff':source==='scythe'?'#ff8a76':'#ffe27a'));
  if(b.hp<=0){ l6BossDie(); return amount; }
  if(!b.enraged&&!L6S.ragePending&&b.hp<=L6_RAGE_HP){
    L6S.ragePending=true;
    l6Say('它的伤口在冒烟……它在积蓄力气',2.2);
    GAME.shake=Math.max(GAME.shake,4);
  }
  if(b.enraged&&!b.rage3&&!L6S.rage3Pending&&b.hp<=L6_RAGE3_HP){
    L6S.rage3Pending=true;
    l6Say('它的皮在变硬……颜色不对',2.2);
    GAME.shake=Math.max(GAME.shake,5);
  }
  return amount;
}

function l6BossDie(){
  const b=L6S.boss;
  if(b.dead) return;
  b.dead=true; L6S.over=true;
  b.state='dying'; b.stateT=0; b.deathT=0;
  b.slam=null; b.charge=null; b.poleFly=null; b.poleGround=null; b.poleHeld=false;
  GAME.shake=14; GAME.hitstop=0.12;
  sfx('roar',{vol:1}); sfx('slam',{vol:0.8});
  l6SetAlert('它倒下了',3.0);
  player.aiming=false; player.panHeld=false;
  spawnParticles(b.x,b.y-80,{n:30,cols:['#5e1412','#8a2a26','#6c6252','#8a8070'],spd:130,life:0.9,size:2,grav:100});
}

/* ---------- 玩家受伤 ---------- */
function l6HurtPlayer(n,cause){
  if(GAME.state!=='PLAY'||player.caught||L6S.over) return;
  if(L6S.iframe>0) return;
  L6S.iframe=1.25;
  if(player.shield){
    player.shield=false; player.shieldT=0.55;
    GAME.stats.shields++;
    sfx('shieldbreak',{vol:0.9});
    spawnParticles(player.x,player.y-22,{n:14,cols:['#ff9ec7','#ffffff','#ffd6e8'],spd:90,life:0.5,size:2,grav:90});
    GAME.shake=Math.max(GAME.shake,5);
    l6Say('护盾替你挡了一下',1.6);
    return;
  }
  L6S.hp=Math.max(0,L6S.hp-n);
  L6S.lastCause=cause||'';
  GAME.shake=Math.max(GAME.shake,n>=3?13:7);
  GAME.hitstop=0.08;
  sfx('catch',{vol:n>=3?1:0.75,pan:panFor(player)});
  spawnParticles(player.x,player.y-24,{n:n>=3?22:12,cols:['#6e1a1a','#8a2a26','#4a1010'],spd:90,life:0.6,size:2,grav:160});
  const b=L6S.boss;
  if(b&&!b.dead){
    const d=Math.max(1,dist(b.x,b.y,player.x,player.y));
    moveWithCollision(player,(player.x-b.x)/d*(n>=3?70:28),(player.y-b.y)/d*(n>=3?70:28));
  }
  l6Popup(player.x,player.y-44,'-'+n+(n>=3?' 生命':' 生命'),'#ff5a4a');
  if(L6S.hp<=0){ l6PlayerDown(cause); return; }
  l6Say(cause==='charge'?'被撞飞了——还剩 '+L6S.hp+' 滴血':'被击中了——还剩 '+L6S.hp+' 滴血',1.8);
}

function l6PlayerDown(cause){
  if(GAME.state!=='PLAY') return;
  L6S.over=true;
  GAME.state='FAIL'; GAME.failT=0; GAME.timeout=false; GAME.shake=12;
  GAME.hitstop=0.1;
  player.caught=true; player.torn=false; player.aiming=false;
  player.panHeld=false; L6S.weapon=null;
  GAME.gore=null;
  dyson.state='hidden';
  sfx('rip',{vol:1}); sfx('bang',{vol:0.7});
}

/* ---------- 拾取物 ---------- */
function l6AmmoActive(){
  let n=0;
  for(const p of L6S.pickups) if(p.kind==='ammo'&&p.active) n++;
  return n;
}
function l6SpawnAmmo(){
  if(l6AmmoActive()>=3) return false;
  const slot=L6S.pickups.find(p=>p.kind==='ammo'&&!p.active);
  if(!slot) return false;
  const used=L6S.pickups.filter(p=>p.kind==='ammo'&&p.active);
  let pool=L6_AMMO_SPOTS.filter(s=>!used.some(p=>Math.abs(p.x-s.x)<8&&Math.abs(p.y-s.y)<8));
  const far=pool.filter(s=>dist(s.x,s.y,player.x,player.y)>170);
  if(far.length) pool=far;
  if(!pool.length) return false;
  const s=pool[(Math.random()*pool.length)|0];
  slot.x=s.x; slot.y=s.y; slot.active=true; slot.phase=Math.random()*6.28;
  spawnParticles(slot.x,slot.y-8,{n:6,cols:['#ffffff','#ffcf6a'],spd:24,life:0.35,size:1});
  return true;
}
function l6UpdateAmmoTimer(dt){
  if(L6S.ammoT<=0) return;
  L6S.ammoT-=dt;
  if(L6S.ammoT>0) return;
  L6S.ammoT=0;
  if(l6SpawnAmmo()&&l6AmmoActive()<3) L6S.ammoT=60;
}
function l6UpdatePickups(dt){
  l6UpdateAmmoTimer(dt);
  for(const p of L6S.pickups){
    if(!p.active||p.requireKey) continue;
    if(dist(player.x,player.y,p.x,p.y)<24){
      const ok=l6TryPickup(p);
      if(ok){
        p.active=false;
        if(p.kind==='ammo'&&L6S.ammoT<=0) L6S.ammoT=60;
      }
    }
  }
}

/* 巨人杀手：走近按 E 才捡，捡了永久存进存档 */
function l6UpdateScythe(dt){
  const p=L6S.scythePick;
  if(p&&p.active){
    const e=!!keys['e'];
    if(e&&!L6S.eHeld&&dist(player.x,player.y,p.x,p.y)<52){
      p.active=false; L6S.scythePick=null;
      if(!SAVE.scythe){ SAVE.scythe=1; persistProgress(); }
      l6EquipWeapon('scythe');
      l6PickupFx(p); sfx('woodcrack',{vol:0.5});
      GAME.shake=Math.max(GAME.shake,3);
      spawnParticles(p.x,p.y-16,{n:16,cols:['#ff5a4a','#ffe27a','#ffffff'],spd:78,life:0.6,size:2,grav:130});
      l6Say('巨人杀手 · 拿着吧，大家伙们都怕它。',2.8);
      L6S.endT=1.4;
    }
    L6S.eHeld=e;
  }
  if(L6S.endT>0){
    L6S.endT-=dt;
    if(L6S.endT<=0){ L6S.endT=0; l6StartEndCine(); }
  }
}

function l6TryPickup(p){
  const k=p.kind;
  if(k==='pistol'){
    l6EquipWeapon('pistol'); L6S.ammo=15;
    l6PickupFx(p); l6Say('手枪 · 15 发子弹',1.8);
    return true;
  }
  if(k==='pan'){
    l6EquipWeapon('pan'); l6PickupFx(p); l6Say('平底锅 · 背后砸中伤害翻倍',1.8);
    return true;
  }
  if(k==='katana'){
    l6EquipWeapon('katana'); l6PickupFx(p); l6Say('武士刀 · 左键挥砍',1.8);
    return true;
  }
  if(k==='ammo'){
    L6S.ammo=15;
    if(!L6S.weapon) l6EquipWeapon('pistol');
    l6PickupFx(p); l6Say('子弹补满了',1.5);
    return true;
  }
  if(k==='pill'){
    if(L6S.hp>=3) return false;
    L6S.hp=Math.min(3,L6S.hp+1);
    l6PickupFx(p); sfx('heal',{vol:0.7});
    l6Say('止痛药 · 恢复一滴血',1.6);
    return true;
  }
  if(k==='shield'){
    if(player.shield) return false;
    player.shield=true; player.shieldT=0;
    l6PickupFx(p); l6Say('护盾 · 可以挡一次伤害',1.6);
    return true;
  }
  return false;
}
function l6EquipWeapon(kind){
  if(L6S.weapon==='pan'){
    player.panHeld=false; player.aiming=false;
  }
  L6S.weapon=kind; L6S.panArmed=(kind==='pan');
  L6S.panWasHeld=false;
  player.panHeld=(kind==='pan');
  player.aiming=false;
}
function l6PickupFx(p){
  sfx('pickup',{vol:0.8});
  spawnParticles(p.x,p.y-8,{n:10,cols:['#ffffff','#ffe27a','#cfe0ff'],spd:45,life:0.42,size:2});
}

/* ---------- 武器 ---------- */
function l6PlayerClick(){
  if(GAME.state!=='PLAY'||!L6S.ready||player.caught) return false;
  if(L6S.weapon==='pistol'){ l6FirePistol(); return true; }
  if(L6S.weapon==='katana'){ l6SwingKatana(); return true; }
  if(L6S.weapon==='scythe'){ l6SwingScythe(); return true; }
  return false;
}

function l6RayBlock(sx,sy,ang,maxD){
  const ca=Math.cos(ang), sa=Math.sin(ang);
  for(let d=4;d<=maxD;d+=4){
    if(isSolidTile(((sx+ca*d)/32)|0,((sy+sa*d)/32)|0)) return d-2;
  }
  return maxD;
}

function l6FirePistol(){
  if(L6S.fireCd>0) return;
  if(L6S.ammo<=0){
    L6S.fireCd=0.5;
    sfx('empty',{vol:0.7}); l6Say('没有子弹了——去汽车旁找弹药',1.8);
    return;
  }
  L6S.fireCd=2.0;
  L6S.ammo--;
  const m=mWorld();
  let ang=Math.atan2(m.y-(player.y-14),m.x-player.x);
  player.facing=ang; player.dir=dirIndex(ang);
  const sx=player.x+Math.cos(ang)*14, sy=player.y-14+Math.sin(ang)*14;
  const range=293;
  const blockD=l6RayBlock(sx,sy,ang,range);
  let ex=sx+Math.cos(ang)*blockD, ey=sy+Math.sin(ang)*blockD;
  let hit=false, blocked=blockD<range;
  const b=L6S.boss;
  if(b&&!b.dead&&b.state!=='dying'&&b.state!=='dormant'){
    // 巨人的身体很高，按腿、躯干、头三段判定
    const parts=[{x:b.x,y:b.y-34,r:42},{x:b.x,y:b.y-96,r:56},{x:b.x,y:b.y-158,r:40}];
    let bestT=Infinity, bestP=null;
    for(const c of parts){
      const rx=c.x-sx, ry=c.y-sy;
      const tc=rx*Math.cos(ang)+ry*Math.sin(ang);
      if(tc<=0||tc>blockD) continue;
      const px=sx+Math.cos(ang)*tc, py=sy+Math.sin(ang)*tc;
      if(dist(px,py,c.x,c.y)<c.r+10) bestT=Math.min(bestT,tc);
    }
    if(bestT<Infinity){
      hit=true; blocked=false;
      ex=sx+Math.cos(ang)*bestT; ey=sy+Math.sin(ang)*bestT;
      l6DamageBoss(5,'pistol',{x:ex,y:ey});
    }
  }
  if(blocked){
    spawnParticles(ex,ey,{n:5,cols:['#cfc7ae','#8a8578','#5a564c'],spd:50,life:0.3,size:1,grav:70});
    sfx('panclink',{vol:0.3,pan:sfxPan(ex-player.x)});
  }
  L6S.tracers.push({x1:sx,y1:sy,x2:ex,y2:ey,t:0.11,life:0.11,hit});
  spawnParticles(sx,sy,{n:4,cols:['#ffe27a','#ffffff','#ffb04a'],spd:55,life:0.16,size:1});
  sfx('gunshot',{vol:0.85,pan:sfxPan(player.x-player.x)});
  GAME.shake=Math.max(GAME.shake,hit?3.2:1.1);
}

function l6SwingKatana(){
  if(L6S.fireCd>0) return;
  L6S.fireCd=0.5;
  player.aiming=false;
  const m=mWorld();
  let ang=Math.atan2(m.y-(player.y-14),m.x-player.x);
  const b=L6S.boss;
  if(b&&!b.dead&&b.state!=='dying'&&dist(player.x,player.y,b.x,b.y-20)<150){
    ang=Math.atan2(b.y-24-(player.y-14),b.x-player.x);
    l6DamageBoss(20,'katana',{x:player.x+Math.cos(ang)*54,y:player.y-24+Math.sin(ang)*54});
    GAME.shake=Math.max(GAME.shake,3);
  }
  player.facing=ang; player.dir=dirIndex(ang);
  L6S.slash={x:player.x,y:player.y-20,ang,t:0,life:0.2};
  sfx('slash',{vol:0.85,pan:0});
}

function l6SwingScythe(){
  if(L6S.fireCd>0) return;
  L6S.fireCd=0.62;
  player.aiming=false;
  const m=mWorld();
  let ang=Math.atan2(m.y-(player.y-14),m.x-player.x);
  const b=L6S.boss;
  if(b&&!b.dead&&b.state!=='dying'&&dist(player.x,player.y,b.x,b.y-20)<176){
    ang=Math.atan2(b.y-24-(player.y-14),b.x-player.x);
    l6DamageBoss(L6_SCYTHE_DMG*L6_SCYTHE_VS_GIANT,'scythe',{x:player.x+Math.cos(ang)*62,y:player.y-24+Math.sin(ang)*62});
    GAME.shake=Math.max(GAME.shake,3.4);
  }
  player.facing=ang; player.dir=dirIndex(ang);
  L6S.slash={x:player.x,y:player.y-20,ang,t:0,life:0.26,sc:1.5,col:'#ffb0a0'};
  sfx('slash',{vol:0.95,pan:0}); sfx('woodcrack',{vol:0.28});
}

function l6PanHit(pr){
  const b=L6S.boss;
  if(!b||b.dead||b.state==='dying') return false;
  if(dist(pr.x,pr.y,b.x,b.y-24)>108&&dist(pr.x,pr.y,b.x,b.y-80)>96) return false;
  const behind=(pr.x-b.x)*b.face<0;
  const dmg=behind?60:30;
  if(behind) L6S.backstabs++;
  l6DamageBoss(dmg,behind?'panBack':'pan',{x:pr.x,y:pr.y});
  l6Popup(pr.x,pr.y-16,behind?'背刺 60':'30',behind?'#ffe27a':'#ffffff');
  sfx('panhit',{vol:0.95,pan:panFor(b)});
  GAME.hitstop=Math.max(GAME.hitstop,0.05);
  GAME.shake=Math.max(GAME.shake,6);
  spawnParticles(pr.x,pr.y,{n:12,cols:['#ffffff','#ffe27a','#b9bec4','#5e1412'],spd:95,life:0.4,size:2,grav:160});
  return true;
}
function l6PanLand(pr){
  sfx('panclink',{vol:0.5,pan:panFor(pr)});
  spawnParticles(pr.x,pr.y,{n:5,cols:['#b9bec4','#ffffff'],spd:35,life:0.3,size:1});
}

function l6UpdateFx(dt){
  const rc0=L6S.riderCorpse;
  if(rc0&&rc0.landed&&rc0.rot!==rc0.rest){
    rc0.rot=lerp(rc0.rot,rc0.rest,Math.min(1,dt*7));
    if(Math.abs(rc0.rest-rc0.rot)<0.01) rc0.rot=rc0.rest;
  }
  for(let i=L6S.popups.length-1;i>=0;i--){
    const p=L6S.popups[i];
    p.t+=dt; p.y-=22*dt;
    if(p.t>=p.life) L6S.popups.splice(i,1);
  }
  for(let i=L6S.tracers.length-1;i>=0;i--){
    L6S.tracers[i].t-=dt;
    if(L6S.tracers[i].t<=0) L6S.tracers.splice(i,1);
  }
  if(L6S.slash){
    L6S.slash.t+=dt;
    if(L6S.slash.t>=L6S.slash.life) L6S.slash=null;
  }
  for(let i=L6S.cracks.length-1;i>=0;i--){
    L6S.cracks[i].life-=dt;
    if(L6S.cracks[i].life<=0) L6S.cracks.splice(i,1);
  }
}
function l6Popup(x,y,text,col){
  L6S.popups.push({x,y,text,col:col||'#ffffff',t:0,life:0.9});
  if(L6S.popups.length>26) L6S.popups.shift();
}

/* ---------- 胜负 ---------- */
function l6GoalDone(){
  return !!(L6S.boss&&L6S.boss.dead&&L6S.boss.deathT>0.18&&!L6S.winCine);
}
function l6ResultStats(win){
  const b=L6S.boss||{maxHp:L6_BOSS_HP,hp:L6_BOSS_HP};
  return [
    '战斗用时　'+fmtTime(Math.round(GAME.elapsed)),
    '造成伤害　'+(b.maxHp-b.hp)+' / '+b.maxHp,
    '剩余生命　'+L6S.hp+' / 3',
    '背刺命中　×'+L6S.backstabs,
    SAVE.scythe?'战利品　巨人杀手（已永久持有）':'战利品　巨人杀手（去它头边捡）',
    win?'评价：'+(GAME.elapsed<150?'干净利落的猎杀':'硬碰硬活下来了'):'提示：先找掩体，再找它背对你的时机',
  ];
}

/* ==================== 第六关 · 渲染 ==================== */
const L6_GH=210;
const L6_PICK_INFO={
  pistol:{label:'手枪',col:'#ffe27a'}, pan:{label:'平底锅',col:'#e8dcc0'}, katana:{label:'武士刀',col:'#cfe0ff'},
  scythe:{label:'巨人杀手',col:'#ff5a4a'},
  ammo:{label:'子弹',col:'#ffcf6a'}, pill:{label:'止痛药',col:'#ff9a8a'}, shield:{label:'护盾',col:'#ff9ec7'},
};

function l6DrawPoleSeg(x0,y0,x1,y1,wid,shadow){
  const dx=x1-x0, dy=y1-y0, len=Math.hypot(dx,dy)||1;
  const px=-dy/len, py=dx/len;
  const line=(ox,oy,col,lw)=>{
    ctx.strokeStyle=col; ctx.lineWidth=lw; ctx.lineCap='butt';
    ctx.beginPath(); ctx.moveTo(x0+ox,y0+oy); ctx.lineTo(x1+ox,y1+oy); ctx.stroke();
  };
  if(shadow){
    ctx.globalAlpha=0.28;
    line(5,5,'#07080b',wid+4);
    ctx.globalAlpha=1;
  }
  line(0,0,'#221a12',wid+4);
  line(0,0,'#443424',wid);
  line(-px*1.4,-py*1.4,'#6e5838',Math.max(1,wid*0.34));
  for(let q=0.22;q<0.96;q+=0.17){
    const bx=lerp(x0,x1,q), by=lerp(y0,y1,q);
    ctx.strokeStyle='#201810'; ctx.lineWidth=Math.max(1,wid*0.5);
    ctx.beginPath();
    ctx.moveTo(bx-px*wid*0.6,by-py*wid*0.6);
    ctx.lineTo(bx+px*wid*0.6,by+py*wid*0.6);
    ctx.stroke();
  }
  const q=0.87, cx=lerp(x0,x1,q), cy=lerp(y0,y1,q);
  const arm=Math.max(9,wid*2.2);
  ctx.strokeStyle='#352818'; ctx.lineWidth=Math.max(2,wid*0.8); ctx.lineCap='butt';
  ctx.beginPath(); ctx.moveTo(cx-px*arm,cy-py*arm); ctx.lineTo(cx+px*arm,cy+py*arm); ctx.stroke();
  ctx.strokeStyle='#5c4830'; ctx.lineWidth=Math.max(1,wid*0.36);
  ctx.beginPath(); ctx.moveTo(cx-px*arm,cy-py*arm-1); ctx.lineTo(cx+px*arm,cy+py*arm-1); ctx.stroke();
  for(const k of [-0.66,0,0.66]){
    const ix=cx+px*arm*k, iy=cy+py*arm*k;
    ctx.fillStyle='#1b2228'; ctx.fillRect(ix-1.5,iy-1.5,3,3);
    ctx.fillStyle='#39434a'; ctx.fillRect(ix-1,iy-1,1,1);
  }
}

function l6BossHand(b){
  const s=L6_GH/100;
  return {x:b.x-b.face*31*s, y:b.y-72*s, s};
}
function l6IdlePoleAng(b){ return b.face>0?-2.31:-0.83; }

function l6DrawBossPole(b){
  if(!b.poleHeld) return;
  const h=l6BossHand(b);
  const ia=l6IdlePoleAng(b);
  const idle={x:h.x+Math.cos(ia)*168,y:h.y+Math.sin(ia)*168};
  const butt={x:h.x-Math.cos(ia)*48,y:h.y-Math.sin(ia)*48};
  if(b.state==='dormant'){
    const bx=b.x+(b.face>0?-52:52);
    l6DrawPoleSeg(bx,b.y+2,bx+8,b.y-L6_GH-34,7,true);
    return;
  }
  if(b.state==='slam'&&b.slam){
    const sl=b.slam;
    const raised={x:h.x-Math.cos(sl.ang)*115,y:b.y-L6_GH-30};
    const impact={x:sl.x+Math.cos(sl.ang)*sl.len*0.86,y:sl.y+Math.sin(sl.ang)*sl.len*0.86};
    let tip;
    if(b.stateT<sl.windup){
      const p=Math.min(1,l6Ease(clamp(b.stateT/sl.windup,0,1))*1.12);
      tip={x:lerp(idle.x,raised.x,p),y:lerp(idle.y,raised.y,p)};
    }else{
      const q=l6Ease(clamp((b.stateT-sl.windup)/0.2,0,1));
      tip={x:lerp(raised.x,impact.x,q),y:lerp(raised.y,impact.y,q)};
    }
    const ddx=tip.x-h.x, ddy=tip.y-h.y, dl=Math.hypot(ddx,ddy)||1;
    const L=L6_POLE_LEN+12;
    l6DrawPoleSeg(tip.x-(ddx/dl)*L,tip.y-(ddy/dl)*L,tip.x,tip.y,7,false);
    return;
  }
  if(b.state==='throw'){
    const p=l6Ease(clamp(b.stateT/0.62,0,1));
    const raised={x:h.x+(b.face>0?-26:26),y:h.y-190};
    const tip={x:lerp(idle.x,raised.x,p),y:lerp(idle.y,raised.y,p)};
    l6DrawPoleSeg(butt.x,butt.y,tip.x,tip.y,7,false);
    return;
  }
  if(b.state==='chargeWind'||b.state==='charge'){
    const dir=b.charge?b.charge.dir:b.face;
    l6DrawPoleSeg(h.x-dir*56,h.y+18,h.x+dir*176,h.y+34,7,true);
    return;
  }
  if(b.state==='stunned'){
    const groundX=b.x+b.face*182, groundY=b.y+6;
    l6DrawPoleSeg(h.x,h.y,groundX,groundY,7,true);
    return;
  }
  if(b.state==='rageCine'){
    const rc=L6S.rageCine, p=l6Ease(clamp(rc?rc.pole:1,0,1));
    const dir=-b.face;
    l6DrawPoleSeg(lerp(butt.x,b.x+dir*14,p),lerp(butt.y,b.y-24,p),
      lerp(idle.x,b.x+dir*196,p),lerp(idle.y,b.y+12,p),7,true);
    return;
  }
  if(b.state==='retrieve') return;
  if(b.state==='wake'||b.state==='rage'){
    const ang=b.face>0?-1.98:-1.16;
    const tip={x:h.x+Math.cos(ang)*196,y:h.y+Math.sin(ang)*196};
    l6DrawPoleSeg(h.x-Math.cos(ang)*54,h.y-Math.sin(ang)*54,tip.x,tip.y,7,false);
    return;
  }
  l6DrawPoleSeg(butt.x,butt.y,idle.x,idle.y,6.5,false);
}

function l6DrawBossEyes(b){
  if(!b||b.dead||b.state==='dormant') return;
  const s=L6_GH/100;
  const mir=b.face>0;
  const hard=b.hardenT>0;
  const pulse=0.55+0.35*Math.sin(GAME.time*(hard?16:(b.enraged?10:3.4)));
  for(const lx of [-32,-23]){
    const wx=b.x+(mir?-lx:lx)*s;
    const wy=b.y-91*s;
    const r=hard?13:(b.enraged?15:8);
    ctx.globalAlpha=(hard?0.9:(b.enraged?0.95:0.5))*pulse;
    const g=ctx.createRadialGradient(wx,wy,1,wx,wy,r);
    g.addColorStop(0,hard?'rgba(214,232,246,0.95)':(b.enraged?'rgba(255,90,60,0.95)':'rgba(232,206,134,0.75)'));
    g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(wx,wy,r,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=hard?1:(b.enraged?1:0.72);
    ctx.fillStyle=hard?'#dff0ff':(b.enraged?'#ff4a36':'#e8ce86');
    ctx.fillRect(wx-2,wy-2,4,4);
    ctx.globalAlpha=1;
  }
}

function l6DrawBoss(b){
  if(!b) return;
  const ps=b.pose||{};
  const fall=ps.fall!==undefined?ps.fall:(b.state==='dying'?l6Ease(clamp(b.deathT/1.55,0,1)):0);
  ctx.globalAlpha=0.34; ctx.fillStyle='#05060a';
  ctx.beginPath(); ctx.ellipse(b.x,b.y+1,88,26,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  if(b.enraged&&!b.dead){
    const a=0.09+0.05*Math.sin(GAME.time*7);
    const g=ctx.createRadialGradient(b.x,b.y-65,12,b.x,b.y-65,155);
    g.addColorStop(0,'rgba(210,46,28,'+a+')'); g.addColorStop(1,'rgba(210,46,28,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.ellipse(b.x,b.y-55,155,112,0,0,Math.PI*2); ctx.fill();
  }
  if(b.hardenT>0&&!b.dead){
    const a=0.10+0.06*Math.sin(GAME.time*9);
    const g2=ctx.createRadialGradient(b.x,b.y-65,16,b.x,b.y-65,170);
    g2.addColorStop(0,'rgba(208,230,248,'+a+')'); g2.addColorStop(1,'rgba(150,178,200,0)');
    ctx.fillStyle=g2;
    ctx.beginPath(); ctx.ellipse(b.x,b.y-58,170,122,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(226,240,252,0.5)'; ctx.lineWidth=2;
    for(let i=0;i<7;i++){
      const t=GAME.time*0.9+i*0.9, ang=i*(Math.PI*2/7)+GAME.time*0.35;
      const cx0=b.x+Math.cos(ang)*(134+9*Math.sin(t*1.7));
      const cy0=b.y-60+Math.sin(ang)*(100+7*Math.cos(t*1.3));
      ctx.beginPath(); ctx.moveTo(cx0-7,cy0-5); ctx.lineTo(cx0+7,cy0+5); ctx.stroke();
    }
  }
  const gt=(b.state==='walk'?b.walkT:(b.state==='dying'?b.deathT*0.5:b.stateT*0.6+GAME.time*0.18));
  const rc=L6S.rageCine;
  const gopt={detail:1, reach:rc?rc.reach:0, limp:rc?rc.limp:0, slide:rc?rc.slide:0,
    scratch:rc?rc.scratch:0, riderGone:!!L6S.riderGone,
    kneel:ps.kneel||0, headUp:ps.headUp||0, armAng:ps.armAng||0, fingers:ps.fingers||0};
  const sh=ps.shake||0;
  ctx.save();
  ctx.translate(Math.round(b.x)+(sh?Math.sin(GAME.time*33)*sh:0),
    Math.round(b.y)+(sh?Math.cos(GAME.time*26)*sh*0.55:0));
  if(b.face>0) ctx.scale(-1,1);
  if(fall>0) ctx.rotate(fall*1.5);
  if(b.state==='dormant') ctx.globalAlpha=0.94;
  l6GiantSide(0,0,L6_GH,gt,gopt);
  if(b.hitFlash>0){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=clamp(b.hitFlash/0.16,0,1)*0.62;
    l6GiantSide(0,0,L6_GH,gt,gopt);
    ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
  }
  if(b.hardenT>0&&!b.dead){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=0.13+0.05*Math.sin(GAME.time*8);
    l6GiantSide(0,0,L6_GH,gt,gopt);
    ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
  }
  ctx.globalAlpha=1;
  ctx.restore();
  if(!b.dead) l6DrawBossEyes(b);
  if(b.state==='dying'){
    const dir=b.face>0?-1:1;
    const px=b.x+dir*92, py=b.y+8;
    l6DrawPoleSeg(px,py,px+dir*150,py+9,6.5,true);
    if(b.deathT>1.15){
      const k=clamp((b.deathT-1.15)/1.6,0,1);
      ctx.globalAlpha=0.42*k; ctx.fillStyle='#3a0b0b';
      ctx.beginPath(); ctx.ellipse(b.x+dir*72,b.y+9,22+68*k,5+15*k,0,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=0.5*k; ctx.fillStyle='#5e1414';
      ctx.beginPath(); ctx.ellipse(b.x+dir*60,b.y+8,8+36*k,3+8*k,0,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
    }
  }else if(b.poleHeld){
    l6DrawBossPole(b);
  }
}

function l6DrawGroundPole(p){
  const dx=Math.cos(p.ang)*L6_POLE_LEN*0.5;
  const dy=Math.sin(p.ang)*L6_POLE_LEN*0.24;
  l6DrawPoleSeg(p.x-dx,p.y-dy,p.x+dx,p.y+dy,6.5,true);
  ctx.globalAlpha=0.18; ctx.fillStyle='#0b0c10';
  ctx.beginPath(); ctx.ellipse(p.x,p.y+3,58,13,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  const b=L6S.boss;
  if(b&&b.state==='retrieve'){
    const a=0.42+0.3*Math.sin(GAME.time*6.2);
    ctx.globalAlpha=a; ctx.strokeStyle='#ffe27a'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.ellipse(p.x,p.y,35,13,0,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=a*0.6;
    ctx.fillStyle='#ffe27a';
    ctx.fillRect(p.x-1,p.y-29,2,5);
    ctx.globalAlpha=1;
  }
}

function l6DrawPoleFly(f){
  const p=clamp(f.t/f.dur,0,1);
  const x=lerp(f.x0,f.x1,p), y=lerp(f.y0,f.y1,p);
  const h=Math.sin(p*Math.PI)*104;
  ctx.globalAlpha=0.3;
  ctx.fillStyle='#07080b';
  ctx.beginPath(); ctx.ellipse(x,y+3,42-p*8,11,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  ctx.save();
  ctx.translate(x,y-h); ctx.rotate(f.spin);
  ctx.globalAlpha=0.22; l6DrawPoleSeg(-95,0,95,0,6,false); ctx.globalAlpha=1;
  l6DrawPoleSeg(-95,0,95,0,6,false);
  ctx.restore();
  ctx.globalAlpha=0.5; ctx.strokeStyle='#d8cfae'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(x,y-h-8); ctx.lineTo(x,y-h-20); ctx.stroke();
  ctx.globalAlpha=1;
}

function l6DrawPickup(p){
  if(!p.active) return;
  const info=L6_PICK_INFO[p.kind]||{label:'',col:'#ffffff'};
  const bob=Math.sin(GAME.time*3+p.phase)*2;
  shadow(p.x,p.y-2,7);
  ctx.globalAlpha=(p.requireKey?0.20:0.10)+0.05*Math.sin(GAME.time*2.6+p.phase);
  ctx.fillStyle=info.col;
  ctx.fillRect(p.x-(p.requireKey?11:7),p.y-(p.requireKey?46:36),p.requireKey?22:14,p.requireKey?44:34);
  ctx.globalAlpha=0.34;
  ctx.strokeStyle=info.col; ctx.lineWidth=1;
  ctx.beginPath(); ctx.ellipse(p.x,p.y-1,10,4,0,0,Math.PI*2); ctx.stroke();
  ctx.globalAlpha=1;
  const spr=p.kind==='pistol'?ART.l6.pistol:p.kind==='katana'?ART.l6.katana:p.kind==='scythe'?ART.l6.scythe:
    p.kind==='pan'?ART.pan:p.kind==='ammo'?ART.l6.ammo:p.kind==='pill'?ART.l6.pain:ART.sugar;
  let ox=0,oy=0;
  if(p.kind==='pistol'){ ox=-10; oy=-16; }
  else if(p.kind==='katana'){ ox=-13; oy=-13; }
  else if(p.kind==='scythe'){ ox=-16; oy=-40; }
  else if(p.kind==='ammo'){ ox=-8; oy=-16; }
  else if(p.kind==='pill'){ ox=-6; oy=-20; }
  else { ox=-9; oy=-19; }
  ctx.drawImage(spr,p.x+ox,p.y+oy+bob);
  if(p.requireKey){
    ctx.globalAlpha=0.5+0.3*Math.sin(GAME.time*4+p.phase);
    ctx.strokeStyle=info.col; ctx.lineWidth=1;
    ctx.strokeRect(p.x+ox-2.5,p.y+oy+bob-2.5,spr.width+5,spr.height+5);
    ctx.globalAlpha=1;
  }
  if(Math.sin(GAME.time*4+p.phase)>0.55){
    ctx.fillStyle='rgba(255,255,255,0.9)';
    ctx.fillRect(p.x+5,p.y-22+bob,2,2);
  }
  const pd=dist(player.x,player.y,p.x,p.y);
  if(pd<132){
    ctx.font='bold 8px '+FONT; ctx.textAlign='center';
    const lab=p.requireKey&&pd<52? info.label+' · 按 E 拾取' : info.label;
    const cy=p.kind==='scythe'?p.y-56+bob:p.y-32+bob;
    const tw=ctx.measureText(lab).width+8;
    ctx.globalAlpha=0.66; ctx.fillStyle='rgba(8,8,12,0.8)';
    ctx.fillRect(p.x-tw/2,cy,tw,12);
    ctx.globalAlpha=1; ctx.fillStyle=info.col;
    ctx.fillText(lab,p.x,cy+9);
    ctx.textAlign='left';
  }
}

function l6DrawEntity(e){
  if(e.type==='l6boss') l6DrawBoss(L6S.boss);
  else if(e.type==='l6pick') l6DrawPickup(e.pickup);
  else if(e.type==='l6pole') l6DrawGroundPole(e.pole);
  else if(e.type==='l6polefly') l6DrawPoleFly(e.fly);
  else if(e.type==='l6rider') l6DrawRiderWorld(e.r);
}
function l6Entities(){
  const out=[];
  const b=L6S.boss;
  if(b) out.push({type:'l6boss',x:b.x,y:b.y});
  if(L6S.riderCorpse){
    const r=L6S.riderCorpse;
    out.push({type:'l6rider',x:r.x,y:r.landed?r.gy:r.y,r});
  }
  for(const p of L6S.pickups) if(p.active) out.push({type:'l6pick',x:p.x,y:p.y,pickup:p});
  if(b&&b.poleGround) out.push({type:'l6pole',x:b.poleGround.x,y:b.poleGround.y,pole:b.poleGround});
  if(b&&b.poleFly){
    const f=b.poleFly, p=clamp(f.t/f.dur,0,1);
    out.push({type:'l6polefly',x:lerp(f.x0,f.x1,p),y:lerp(f.y0,f.y1,p),fly:f});
  }
  return out;
}

function l6UnderWorld(){
  const b=L6S.boss;
  // 地面裂缝
  for(const c of L6S.cracks){
    const fade=clamp(c.life/3,0,1);
    ctx.globalAlpha=0.42*fade;
    const rng=l6Rng(((c.x*31+c.y*17+c.ang*90)|0)>>>0);
    for(let i=0;i<7;i++){
      const a=c.ang+i*0.9+rng()*0.5, len=9+rng()*34;
      ctx.strokeStyle='#121317'; ctx.lineWidth=1+rng()*1.2;
      ctx.beginPath();
      ctx.moveTo(c.x,c.y);
      ctx.lineTo(c.x+Math.cos(a)*len*0.5,c.y+Math.sin(a)*len*0.28);
      ctx.lineTo(c.x+Math.cos(a+0.23)*len,c.y+Math.sin(a+0.23)*len*0.4);
      ctx.stroke();
    }
    ctx.globalAlpha=0.25*fade; ctx.fillStyle='#0a0b0e';
    ctx.beginPath(); ctx.ellipse(c.x,c.y,20,7,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  if(!b) return;
  if(b.dead&&b.deathT>1.15){
    const dir=b.face>0?-1:1, k=clamp((b.deathT-1.15)/1.6,0,1);
    ctx.globalAlpha=0.28*k; ctx.fillStyle='#2e0808';
    ctx.beginPath(); ctx.ellipse(b.x+dir*78,b.y+10,26+88*k,6+18*k,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  if(GAME.state!=='PLAY'&&GAME.state!=='INTRO') return;
  // 砸击预警
  if(b.state==='slam'&&b.slam&&!b.slam.hit){
    const sl=b.slam;
    const pulse=0.10+0.07*Math.sin(GAME.time*11);
    ctx.save(); ctx.translate(sl.x,sl.y); ctx.rotate(sl.ang);
    const g=ctx.createLinearGradient(0,0,sl.len,0);
    g.addColorStop(0,'rgba(210,40,30,0.02)');
    g.addColorStop(0.55,'rgba(230,50,32,'+pulse+')');
    g.addColorStop(1,'rgba(255,90,50,'+(pulse+0.06)+')');
    ctx.fillStyle=g; ctx.fillRect(10,-sl.half,sl.len,sl.half*2);
    ctx.globalAlpha=0.55; ctx.strokeStyle='#ff5a3c'; ctx.lineWidth=1;
    ctx.strokeRect(10.5,-sl.half+0.5,sl.len-1,sl.half*2-1);
    ctx.globalAlpha=0.4;
    for(let i=0;i<4;i++){
      const bx=70+i*46;
      ctx.beginPath(); ctx.moveTo(bx,-9); ctx.lineTo(bx+13,0); ctx.lineTo(bx,9); ctx.stroke();
    }
    ctx.globalAlpha=1; ctx.restore();
  }
  // 冲撞预警
  if((b.state==='chargeWind'||b.state==='charge')&&b.charge){
    const c=b.charge;
    const pulse=b.state==='charge'?0.2:0.11+0.07*Math.sin(GAME.time*10);
    ctx.save();
    ctx.translate(b.x,b.y);
    if(c.dir<0) ctx.scale(-1,1);
    const g=ctx.createLinearGradient(0,0,L6_CHARGE_DIST,0);
    g.addColorStop(0,'rgba(230,44,28,'+pulse+')');
    g.addColorStop(0.7,'rgba(255,90,50,'+pulse+')');
    g.addColorStop(1,'rgba(255,90,50,0.03)');
    ctx.fillStyle=g; ctx.fillRect(36,-c.half,L6_CHARGE_DIST,c.half*2);
    ctx.globalAlpha=0.55; ctx.strokeStyle='#ff5a3c'; ctx.lineWidth=1;
    ctx.strokeRect(36.5,-c.half+0.5,L6_CHARGE_DIST-1,c.half*2-1);
    ctx.globalAlpha=0.5;
    for(let i=0;i<6;i++){
      const bx=90+i*62;
      ctx.beginPath(); ctx.moveTo(bx,-10); ctx.lineTo(bx+15,0); ctx.lineTo(bx,10); ctx.stroke();
    }
    ctx.globalAlpha=1; ctx.restore();
  }
  // 落杆位置
  if(b.state==='throw'&&b.throwTarget&&!b.poleGround){
    const tg=b.throwTarget;
    const pulse=0.55+0.4*Math.sin(GAME.time*8);
    ctx.globalAlpha=0.13; ctx.fillStyle='#ff4a32';
    ctx.beginPath(); ctx.arc(tg.x,tg.y,67,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.45*pulse; ctx.strokeStyle='#ff6a4a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(tg.x,tg.y,67,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=0.2; ctx.strokeStyle='#ffb08a'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(tg.x,tg.y,110,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=0.8*pulse; ctx.fillStyle='#ff6a4a';
    ctx.fillRect(tg.x-1,tg.y-18,2,12); ctx.fillRect(tg.x-1,tg.y+8,2,8);
    ctx.fillRect(tg.x-18,tg.y-1,12,2); ctx.fillRect(tg.x+8,tg.y-1,8,2);
    ctx.globalAlpha=1;
  }
}

function l6DrawStruct(s){
  if(s.type==='l6case'){
    if(L6S.caseTaken) return;
    ctx.globalAlpha=0.3; ctx.fillStyle='#05060a';
    ctx.beginPath(); ctx.ellipse(s.x+14,s.y+31,15,4,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    if(ART.l5&&ART.l5.cooler) ctx.drawImage(ART.l5.cooler,s.x,s.y+8);
    // 在墙根搁了一夜：底部落灰，十字旁边蹭了道血
    ctx.globalAlpha=0.32; ctx.fillStyle='#4a4238';
    ctx.fillRect(s.x+2,s.y+24,24,6);
    ctx.globalAlpha=0.5; ctx.fillStyle='#5e201c';
    ctx.fillRect(s.x+6,s.y+18,3,4); ctx.fillRect(s.x+18,s.y+22,2,3);
    ctx.globalAlpha=1;
    return;
  }
  if(s.type==='l6board'){
    const a=ART.l6&&ART.l6.board[s.ad];
    if(a) ctx.drawImage(a,s.x,s.y-122);
    ctx.globalAlpha=0.3; ctx.fillStyle='#05060a';
    ctx.beginPath(); ctx.ellipse(s.x+s.w/2,s.y+22,s.w*0.42,9,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    return;
  }
  if(s.type==='l5lamp'){
    ctx.drawImage(ART.l5.lamp,s.x,s.y);
    const idx=((s.x/32)|0)%3;
    const fl=idx===1?(0.35+0.5*Math.abs(Math.sin(GAME.time*7+idx))):1;
    ctx.globalAlpha=fl*0.8; ctx.fillStyle='#ffe2a8';
    ctx.fillRect(s.x+4,s.y+6,8,3);
    ctx.globalAlpha=1;
    return;
  }
  if(typeof l5DrawStruct==='function') l5DrawStruct(s);
}
function l6DrawProp(pr){
  if(typeof l5DrawProp==='function'&&l5DrawProp(pr)) return true;
  return false;
}

function l6PlayerExtra(p){
  if(p.carrying&&ART.l5&&ART.l5.cooler){
    let ox=0,oy=0;
    if(p.dir===2) ox=-10; else if(p.dir===3) ox=10; else if(p.dir===1) oy=-5;
    P(ctx,p.x-14+ox,p.y-26+oy,7,10,'#3b3a40');
    P(ctx,p.x+7+ox,p.y-26+oy,7,10,'#3b3a40');
    ctx.drawImage(ART.l5.cooler,p.x-14+ox,p.y-33+oy);
    P(ctx,p.x-15+ox,p.y-16+oy,4,3,'#d8a88a');
    P(ctx,p.x+11+ox,p.y-16+oy,4,3,'#d8a88a');
  }
  if(L6S.slowT>0){
    const a=0.35+0.2*Math.sin(GAME.time*9);
    ctx.globalAlpha=a; ctx.strokeStyle='#7fb2d8'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(p.x,p.y-2,15,6,0,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=a*0.5; ctx.fillStyle='#9ad6ff';
    ctx.fillRect(p.x-18,p.y-5,3,2); ctx.fillRect(p.x+13,p.y-1,3,2);
    ctx.globalAlpha=1;
  }
  if(L6S.iframe>0){
    const k=L6S.iframe/1.25;
    ctx.globalAlpha=0.25+0.25*Math.sin(GAME.time*24);
    ctx.strokeStyle='#efe9d8'; ctx.lineWidth=1;
    ctx.setLineDash([3,3]);
    ctx.beginPath(); ctx.arc(p.x,p.y-24,20+4*(1-k),0,Math.PI*2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha=1;
  }
  const w=L6S.weapon;
  if(!w||p.caught) return;
  const a=p.facing;
  const hx=p.x+Math.cos(a)*11, hy=p.y-22+Math.sin(a)*11;
  ctx.save();
  ctx.translate(hx,hy);
  ctx.rotate(a);
  if(Math.abs(a)>Math.PI/2) ctx.scale(1,-1);
  if(w==='pistol') ctx.drawImage(ART.l6.pistol,0,-6);
  else if(w==='katana') ctx.drawImage(ART.l6.katana,0,-4);
  else if(w==='scythe') ctx.drawImage(ART.l6.scythe,-14,-26);
  else if(w==='pan') ctx.drawImage(ART.pan,2,-9);
  ctx.restore();
}

function l6Overlay(){
  // 晨光
  const dawn=ctx.createLinearGradient(0,0,0,VH);
  dawn.addColorStop(0,'rgba(255,178,112,0.14)');
  dawn.addColorStop(0.5,'rgba(255,146,88,0.07)');
  dawn.addColorStop(1,'rgba(90,108,140,0.05)');
  ctx.globalCompositeOperation='lighter';
  ctx.fillStyle=dawn; ctx.fillRect(0,0,VW,VH);
  ctx.globalCompositeOperation='source-over';
  ctx.save();
  ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  for(const tr of L6S.tracers){
    const a=clamp(tr.t/tr.life,0,1);
    ctx.globalAlpha=a;
    ctx.strokeStyle=tr.hit?'#ffd06a':'#ffe9b0'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(tr.x1,tr.y1); ctx.lineTo(tr.x2,tr.y2); ctx.stroke();
    ctx.globalAlpha=a*0.45;
    ctx.strokeStyle='#fff4d8'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(tr.x1,tr.y1); ctx.lineTo(tr.x2,tr.y2); ctx.stroke();
    ctx.globalAlpha=a*0.9; ctx.fillStyle='#fff4d8';
    ctx.fillRect(tr.x1-1,tr.y1-1,2,2);
    if(tr.hit){
      ctx.globalAlpha=a;
      ctx.strokeStyle='#ff9a6a'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(tr.x2,tr.y2,4+(1-a)*7,0,Math.PI*2); ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  if(L6S.slash){
    const sl=L6S.slash, a=1-sl.t/sl.life, rs=(sl.sc||1);
    ctx.globalAlpha=a;
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.arc(sl.x,sl.y,55*rs,sl.ang-1.18,sl.ang+1.05); ctx.stroke();
    ctx.globalAlpha=a*0.55; ctx.strokeStyle=sl.col||'#ffe27a'; ctx.lineWidth=8;
    ctx.beginPath(); ctx.arc(sl.x,sl.y,48*rs,sl.ang-0.95,sl.ang+0.85); ctx.stroke();
    ctx.globalAlpha=1;
  }
  for(const p of L6S.popups){
    const a=clamp(1-p.t/p.life,0,1);
    ctx.globalAlpha=a;
    ctx.font='bold 9px '+FONT; ctx.textAlign='center';
    ctx.fillStyle='rgba(8,8,12,0.8)';
    ctx.fillText(p.text,p.x+1,p.y+1);
    ctx.fillStyle=p.col;
    ctx.fillText(p.text,p.x,p.y);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  ctx.restore();

  // 暴怒红边
  const b=L6S.boss;
  if(b&&b.enraged&&!b.dead&&GAME.state==='PLAY'){
    const a=0.08+0.04*Math.sin(GAME.time*6)+(L6S.enrageFx>0?0.12*clamp(L6S.enrageFx/3.2,0,1):0);
    const g=ctx.createRadialGradient(VW/2,VH/2,VH*0.34,VW/2,VH/2,VH*0.92);
    g.addColorStop(0,'rgba(120,10,8,0)');
    g.addColorStop(1,'rgba(150,16,10,'+a+')');
    ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  }
  // 硬化冷光边
  if(b&&b.hardenT>0&&!b.dead&&GAME.state==='PLAY'){
    const a2=0.10+0.05*Math.sin(GAME.time*11);
    const g2=ctx.createRadialGradient(VW/2,VH/2,VH*0.36,VW/2,VH/2,VH*0.92);
    g2.addColorStop(0,'rgba(30,60,86,0)');
    g2.addColorStop(1,'rgba(158,206,242,'+a2+')');
    ctx.fillStyle=g2; ctx.fillRect(0,0,VW,VH);
  }
  // 屏幕外的巨人指示
  if(b&&!b.dead&&L6S.woke&&(GAME.state==='PLAY'||GAME.state==='INTRO')){
    const sx=b.x-cam.x, sy=b.y-100-cam.y;
    const m=26;
    if(sx<-m||sx>VW+m||sy<-30||sy>VH-m+30){
      const cx=VW/2, cy=VH/2;
      const adx=Math.max(0.001,Math.abs(sx-cx)), ady=Math.max(0.001,Math.abs(sy-cy));
      const tt=Math.min((VW/2-m)/adx,(VH/2-m)/ady);
      const ix=cx+(sx-cx)*tt, iy=cy+(sy-cy)*tt;
      const ang=Math.atan2(sy-cy,sx-cx);
      const pulse=0.6+0.3*Math.sin(GAME.time*6);
      ctx.save(); ctx.translate(ix,clamp(iy,112,VH-24)); ctx.rotate(ang);
      ctx.globalAlpha=pulse; ctx.fillStyle='#ff6a4a';
      ctx.beginPath(); ctx.moveTo(9,0); ctx.lineTo(-6,-7); ctx.lineTo(-2,0); ctx.lineTo(-6,7); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.globalAlpha=0.85; ctx.font='bold 8px '+FONT; ctx.textAlign='center';
      ctx.fillStyle='#ff8a6a';
      ctx.fillText('巨人',clamp(ix,30,VW-30),clamp(iy,112,VH-26)+14);
      ctx.textAlign='left'; ctx.globalAlpha=1;
    }
  }
  // 中央提示
  if(L6S.banner&&L6S.bannerT>0){
    ctx.font='bold 10px '+FONT; ctx.textAlign='center';
    let tw=ctx.measureText(L6S.banner).width;
    let fs=10;
    if(tw>VW-120){ fs=9; ctx.font='bold 9px '+FONT; tw=ctx.measureText(L6S.banner).width; }
    const bw=Math.min(VW-40,tw+26);
    const a=clamp(L6S.bannerT/0.3,0,1);
    ctx.globalAlpha=a*0.82;
    ctx.fillStyle='#080910'; ctx.fillRect(VW/2-bw/2,36,bw,20);
    ctx.globalAlpha=a; ctx.strokeStyle=L6S.alertT>0?'rgba(255,86,60,0.75)':'rgba(170,158,136,0.4)';
    ctx.lineWidth=1; ctx.strokeRect(VW/2-bw/2+0.5,36.5,bw-1,19);
    ctx.fillStyle=L6S.alertT>0?'#ffb2a0':(fs===9?'#efe9d8':'#efe9d8');
    ctx.fillText(L6S.banner,VW/2,50);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}

function l6BloodDrop(x,y,full,pulse){
  const rows=['00100','00100','01110','11111','11111','01110'];
  const cell=2;
  const alpha=pulse?0.65+0.35*Math.sin(GAME.time*8):1;
  ctx.globalAlpha=alpha;
  ctx.fillStyle=full?'rgba(8,6,9,0.8)':'rgba(8,6,9,0.55)';
  for(let r=0;r<rows.length;r++)for(let c=0;c<5;c++){
    if(rows[r][c]==='1') ctx.fillRect(x+c*cell-1,y+r*cell-1,cell+2,cell+2);
  }
  for(let r=0;r<rows.length;r++)for(let c=0;c<5;c++){
    if(rows[r][c]!=='1') continue;
    ctx.fillStyle=full?'#c93a34':'#372832';
    ctx.fillRect(x+c*cell,y+r*cell,cell,cell);
  }
  if(full){
    ctx.fillStyle='#f0705e';
    ctx.fillRect(x+2,y+2,cell,cell);
    ctx.fillRect(x+2,y+6,cell,cell);
    ctx.fillStyle='#ffa08a';
    ctx.fillRect(x+2,y+2,cell,cell);
  }
  ctx.globalAlpha=1;
}

function l6Hud(){
  if(!L6S.ready) return;
  // 生命 + 弹药面板
  ctx.globalAlpha=0.42; ctx.fillStyle='#07080d';
  ctx.fillRect(6,30,126,94);
  ctx.globalAlpha=0.55; ctx.strokeStyle='#4b4350'; ctx.lineWidth=1;
  ctx.strokeRect(6.5,30.5,125,93);
  ctx.globalAlpha=1;
  for(let i=0;i<3;i++){
    l6BloodDrop(14+i*18,37,i<L6S.hp,L6S.hp===1&&i===0);
  }
  // 子弹
  ctx.drawImage(ART.l6.pistol,14,56);
  ctx.font='bold 10px '+FONT; ctx.textAlign='left';
  ctx.fillStyle=L6S.ammo>0?'#ffe27a':'#a05a50';
  ctx.fillText(String(L6S.ammo).padStart(2,'0')+' / 15',42,66);
  for(let i=0;i<15;i++){
    ctx.fillStyle=i<L6S.ammo?'#e8c76a':'#3a3038';
    ctx.fillRect(14+i*5,74,3,7);
  }
  // 当前武器
  const w=L6S.weapon;
  const wn=w==='pistol'?'手枪':w==='katana'?'武士刀':w==='scythe'?'巨人杀手':w==='pan'?'平底锅':'空手';
  ctx.font='9px '+FONT;
  ctx.fillStyle=w?(w==='scythe'?'#ff8a76':'#efe9d8'):'#8a8494';
  ctx.fillText('武器 · '+wn,14,89);
  const hx=22+ctx.measureText('武器 · '+wn).width;
  if(w==='katana'||w==='scythe'){ ctx.fillStyle='#8a8494'; ctx.fillText(w==='scythe'?'左键挥砍 · 对巨人双倍':'左键挥砍',hx,89); }
  else if(w==='pan'){ ctx.fillStyle='#8a8494'; ctx.fillText('按住瞄准',hx,89); }
  // 护盾
  const sy=99;
  ctx.globalAlpha=player.shield?1:0.32;
  ctx.fillStyle='#ff9ec7';
  ctx.beginPath();
  ctx.moveTo(15,sy); ctx.lineTo(23,sy+2); ctx.lineTo(21,sy+10); ctx.lineTo(15,sy+13);
  ctx.lineTo(9,sy+10); ctx.lineTo(7,sy+2); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#8a3a60';
  ctx.fillRect(14,sy+3,2,6);
  ctx.globalAlpha=1;
  ctx.font='9px '+FONT; ctx.fillStyle=player.shield?'#ffc2cf':'#6c6474';
  ctx.fillText(player.shield?'护盾 · 可挡一次':'无护盾',28,sy+9);
  if(L6S.slowT>0){
    ctx.font='bold 9px '+FONT; ctx.fillStyle='#9ad6ff';
    ctx.fillText('减速 '+L6S.slowT.toFixed(1)+'s',28,sy+21);
  }
  // 顶部状态
  const b=L6S.boss;
  let stxt='', scol='#b8b2c2';
  if(b&&b.dead){ stxt='巨人倒下了'; scol='#ffe27a'; }
  else if(b&&b.hardenT>0){ stxt='硬化 '+b.hardenT.toFixed(1)+'s · 打不动'; scol='#cfe4f6'; }
  else if(b&&b.state==='retrieve'){
    stxt='它正在捡电线杆 · '+Math.ceil(Math.max(0,b.retrieveMax-b.retrieveT))+'s';
    scol='#9ad6ff';
  }else if(b&&b.rage3){ stxt='三阶段 · 冲撞后它会硬化'; scol='#b9c6d8'; }
  else if(b&&b.enraged){ stxt='暴怒 · 躲到汽车或广告牌后'; scol='#ff6a5a'; }
  else if(L6S.woke){ stxt='击倒丧尸巨人'; }
  if(stxt){
    ctx.font='bold 9px '+FONT; ctx.textAlign='center';
    const tw=ctx.measureText(stxt).width+20;
    ctx.globalAlpha=0.55; ctx.fillStyle='#08090f';
    ctx.fillRect(VW/2-tw/2,11,tw,15);
    ctx.globalAlpha=1; ctx.fillStyle=scol;
    ctx.fillText(stxt,VW/2,22);
    ctx.textAlign='left';
  }
  ctx.textAlign='left';
}

function l6MenuChar(sx,sy,pose,bob){
  const sway=Math.sin(menuT*1.15)*2;
  ctx.save();
  ctx.translate(sx+sway,sy+28);
  ctx.scale(0.44,0.44);
  l6GiantSide(0,0,L6_GH,menuT*0.55,{detail:1});
  l6DrawPoleSeg(-78,0,-68,-L6_GH-30,8,false);
  ctx.restore();
  const ex=sx+sway, ey=sy+28-100;
  const pulse=0.55+0.3*Math.sin(menuT*4.2);
  for(const ox of [-13,13]){
    ctx.globalAlpha=pulse*0.5;
    const g=ctx.createRadialGradient(ex+ox,ey,1,ex+ox,ey,10);
    g.addColorStop(0,'rgba(255,90,60,0.9)'); g.addColorStop(1,'rgba(255,90,60,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ex+ox,ey,10,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=pulse; ctx.fillStyle='#ff6a4a';
    ctx.fillRect(ex+ox-2,ey-1,4,3);
    ctx.globalAlpha=1;
  }
}

/* ==================== 第六关 · 击败巨人：死亡过场 → 巨人杀手 → 结局 ==================== */
const L6_WIN_LINES=[
  {who:'维特',text:'看来是真的死透了。'},
  {who:'维特',text:'这家伙的头附近好像掉了什么东西出来，去看看吧。'},
];
const L6W={active:false,kind:'death',ended:false,t:0,st:0,stage:'flash',line:0,chars:0,acc:0,pause:0,
  parts:[],dustT:0,stepT:0,flash:0,reach:5.1,fxDone:false,cutDone:false,arrived:false,
  outT:0};

function l6wGo(stage){ L6W.stage=stage; L6W.st=0; }

/* 巨人身体的局部坐标（100 单位制，原点在脚下，+x 是背）→ 世界坐标 */
function l6GiantLocal(b,lx,ly,fall){
  const phi=1.5*(fall!==undefined?fall:(b.pose.fall||0)), c=Math.cos(phi), s=Math.sin(phi), sc=L6_GH/100;
  const rx=lx*c-ly*s, ry=lx*s+ly*c;
  return {x:b.x+(b.face>0?-rx:rx)*sc, y:b.y+ry*sc};
}
function l6GiantHead(b){ return l6GiantLocal(b,-30,-95); }
function l6GiantShoulder(b,fall){ return l6GiantLocal(b,-29,-82,fall); }

/* 前臂只有一根转轴：在 2.3~5.75 之间试出世界方向最指向 (tx,ty) 的那个角度 */
function l6ArmAngTo(b,tx,ty,fall){
  const sh=l6GiantShoulder(b,fall);
  const want=Math.atan2(ty-sh.y,tx-sh.x);
  const phi=1.5*(fall!==undefined?fall:(b.pose.fall||0)), c=Math.cos(phi), s=Math.sin(phi), m=b.face>0?-1:1;
  let best=5.1,bd=1e9;
  for(let a=2.3;a<=5.75;a+=0.05){
    const lx=-Math.sin(a), ly=Math.cos(a);
    const d=Math.atan2(lx*s+ly*c,m*(lx*c-ly*s))-want;
    const e=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));
    if(e<bd){ bd=e; best=a; }
  }
  return best;
}

function l6CamTo(tx,ty,dt,k){
  const cx=clamp(tx,0,MW*32-VW), cy=clamp(ty,0,MH*32-VH);
  const f=Math.min(1,dt*(k||3));
  cam.x+=(cx-cam.x)*f; cam.y+=(cy-cam.y)*f;
  cam.x=Math.round(cam.x); cam.y=Math.round(cam.y);
}
function l6CineWalk(dt,tx,ty,speed){
  const p=player, dx=tx-p.x, dy=ty-p.y, d=Math.hypot(dx,dy);
  if(d<7){ p.moving=false; return true; }
  const step=Math.min(d,speed*dt);
  moveWithCollision(p,dx/d*step,dy/d*step);
  p.facing=Math.atan2(dy,dx); p.dir=dirIndex(p.facing);
  p.moving=true; p.animT+=dt*(speed/16); p.frame=(p.animT|0)%4;
  L6W.stepT-=dt;
  if(L6W.stepT<=0){ L6W.stepT=0.34; sfx('footstep',{vol:0.4}); }
  return false;
}
function l6StandStill(){ player.moving=false; player.frame=0; }
/* 沿 (x,y)→(tx,ty) 找到第一个不Solid的落脚点（过场里跳切用） */
function l6FreeToward(x,y,tx,ty){
  const dx=tx-x, dy=ty-y, dl=Math.hypot(dx,dy)||1;
  const ux=dx/dl, uy=dy/dl;
  for(let d=0;d<=Math.min(dl,480);d+=16){
    const px=x+ux*d, py=y+uy*d;
    if(!isSolidTile((px/32)|0,(py/32)|0)) return {x:px,y:py};
  }
  return {x:tx,y:ty};
}

function l6WinReset(){
  const W=L6W;
  W.active=false; W.kind='death'; W.ended=false; W.t=0; W.st=0; W.stage='flash';
  W.line=0; W.chars=0; W.acc=0; W.pause=0; W.parts=[]; W.dustT=0; W.stepT=0;
  W.flash=0; W.reach=5.1; W.fxDone=false; W.cutDone=false; W.arrived=false;
  W.outT=0; W.laneY=0; W.progT=0; W.lastX=0;
}

function l6WinFreeze(){
  L6S.tracers.length=0; L6S.popups.length=0; L6S.slash=null;
  L6S.banner=null; L6S.bannerT=0;
  GAME.tut=false; GAME.tutPending=false;
  player.aiming=false; player.panHeld=false; player.moving=false;
}

function l6StartWinCine(){
  const W=L6W, b=L6S.boss;
  if(!b||W.active||W.ended) return;
  l6WinReset();
  W.active=true; W.kind='death'; W.stage='flash'; W.flash=1;
  L6S.winCine={kind:'death'};
  b.fell=true; b.charge=null; b.slam=null; b.poleFly=null;
  b.pose.fall=0; b.pose.kneel=0; b.pose.headUp=0; b.pose.armAng=0; b.pose.fingers=0; b.pose.shake=0;
  l6WinFreeze();
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0.12; GAME.fadeTarget=0; GAME.shake=0;
  sfx('wind',{vol:0.6}); sfx('rumble',{vol:0.7});
}

/* ---------- 过场里的一团浮尘（屏幕层） ---------- */
function l6WinDust(dt){
  const W=L6W;
  W.dustT+=dt;
  if(W.dustT>0.2){
    W.dustT=0;
    W.parts.push({x:Math.random()*VW,y:120+Math.random()*220,vx:5+Math.random()*14,
      vy:-1-Math.random()*6,t:0,life:1.6+Math.random()*1.6,size:1+((Math.random()*2)|0),
      col:Math.random()<0.5?'#d8cfae':'#9a9182',a:0.18+Math.random()*0.18});
  }
  for(let i=W.parts.length-1;i>=0;i--){
    const p=W.parts[i];
    p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt;
    if(p.t>=p.life) W.parts.splice(i,1);
  }
}

function l6WinCam(dt){
  const W=L6W, b=L6S.boss;
  if(W.kind==='end'){
    // 全程跟着他走：锁死摄像机的话他会直接走出画面，观众只能盯一条空街
    l6CamTo(player.x-VW/2,player.y-VH*0.58,dt,4);
    return;
  }
  if(!b) return;
  const dir=b.face>0?-1:1;
  const lean=(b.pose.fall||0)>0.5?dir*84:0;
  const early=W.stage==='flash'||W.stage==='kneel'||W.stage==='wobble';
  const cx=early?Math.min(b.x+lean,player.x+190):(player.x+b.x+lean)/2;
  l6CamTo(cx-VW/2,b.y-VH*0.60,dt,3);
}

function l6CollapseFx(b){
  const dir=b.face>0?-1:1, hx=b.x+dir*180;
  GAME.shake=13;
  sfx('slam',{vol:1}); sfx('stones',{vol:0.8}); sfx('rumble',{vol:0.6});
  for(let i=0;i<30;i++){
    const a=Math.random()*Math.PI*2, sp=35+Math.random()*120;
    particles.push({x:hx+(Math.random()-0.5)*150,y:b.y+(Math.random()-0.5)*20,
      vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.3-26,life:0.6+Math.random()*0.7,maxLife:1.3,
      col:['#7f7260','#6c6252','#8a8070','#4a4238'][(Math.random()*4)|0],
      size:2+((Math.random()*3)|0),grav:70});
  }
  L6S.cracks.push({x:hx,y:b.y,ang:Math.random()*3,t:0,life:30});
}

function l6SlamFx(b){
  const dir=b.face>0?-1:1, hx=b.x+dir*196;
  GAME.shake=17;
  sfx('slam',{vol:1}); sfx('stones',{vol:0.9}); sfx('woodcrack',{vol:0.6}); sfx('roar',{vol:0.5});
  for(let i=0;i<38;i++){
    const a=Math.random()*Math.PI*2, sp=60+Math.random()*170;
    particles.push({x:hx+(Math.random()-0.5)*70,y:b.y+(Math.random()-0.5)*18,
      vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*0.34-40,life:0.7+Math.random()*0.8,maxLife:1.5,
      col:['#7f7260','#8a2a26','#5e1412','#8a8070'][(Math.random()*4)|0],
      size:2+((Math.random()*3)|0),grav:90});
  }
  L6S.cracks.push({x:hx,y:b.y,ang:Math.random()*3,t:0,life:30});
}

function l6SpawnScythe(b){
  if(L6S.scythePick) return null;
  const dir=b.face>0?-1:1;
  const head=l6GiantHead(b);
  const spot=l6FreeToward(head.x+dir*30,head.y+30,b.x,b.y+12);
  const p=l6MakePickup('scythe',spot.x,spot.y);
  p.requireKey=true;
  L6S.pickups.push(p); L6S.scythePick=p;
  spawnParticles(spot.x,spot.y-10,{n:12,cols:['#c6ced6','#8a8070','#d8cfae'],spd:55,life:0.5,size:2,grav:150});
  sfx('panclink',{vol:0.7});
  return p;
}

/* 死亡过场结束：回到 PLAY，镰刀掉在头边等着捡 */
function l6DeathOut(){
  const W=L6W, b=L6S.boss;
  if(b){
    b.pose.fall=1; b.pose.kneel=0; b.pose.headUp=0; b.pose.armAng=0; b.pose.fingers=0; b.pose.shake=0;
    l6SpawnScythe(b);
  }
  player.caught=false; player.torn=false; l6StandStill();
  W.active=false; W.kind='death'; W.stage='done';
  L6S.winCine={kind:'loot'};
  GAME.state='PLAY'; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  l6SetAlert('它头边掉了把镰刀 · 走近按 E 拾取',3.4);
  sfx('wind',{vol:0.5}); sfx('bird',{vol:0.3});
}

function l6StartEndCine(){
  const W=L6W;
  if(W.active) return;
  l6WinReset();
  W.active=true; W.kind='end'; W.stage='walk';
  L6S.winCine={kind:'end'}; L6S.endT=0;
  l6WinFreeze();
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0.85; GAME.fadeTarget=0; GAME.shake=0;
  sfx('bird',{vol:0.32}); sfx('wind',{vol:0.4});
}

function l6WinFinish(){
  const W=L6W;
  if(!W.active||W.ended) return;
  W.ended=true; W.active=false; W.stage='done'; L6S.winCine=null;
  player.carrying=false;
  finishCine(true);
}

function l6WinAdvance(){
  const W=L6W;
  if(!W.active||W.ended||W.kind!=='death'||W.stage!=='talk') return;
  const line=L6_WIN_LINES[W.line];
  if(W.chars<line.text.length){ W.chars=line.text.length; W.acc=0; W.pause=0; return; }
  if(W.line<L6_WIN_LINES.length-1){
    W.line++; W.chars=0; W.acc=0; W.pause=0; sfx('ui',{vol:0.3}); return;
  }
  l6DeathOut();
}
function l6WinSkip(){
  const W=L6W;
  if(!W.active||W.ended) return;
  if(W.kind==='death'){ l6DeathOut(); sfx('ui',{vol:0.5}); }
  else l6WinFinish();
}

function l6TalkUpdate(dt){
  const W=L6W, line=L6_WIN_LINES[W.line];
  if(W.chars>=line.text.length) return;        // 打完字停住，等空格或左键
  if(W.pause>0){ W.pause-=dt; return; }
  W.acc+=dt*24;
  while(W.acc>=1&&W.chars<line.text.length){
    W.acc-=1;
    const ch=line.text[W.chars++];
    if('，。！？…；：—'.includes(ch)){ W.pause=0.12; break; }
  }
}

function l6WinUpdate(dt){
  const W=L6W, b=L6S.boss;
  if(!W.active||!b) return;
  W.t+=dt; W.st+=dt;
  W.flash=Math.max(0,W.flash-dt*2.2);
  l6WinDust(dt);
  l6WinCam(dt);
  if(W.kind==='end'){ l6EndUpdate(dt,b); return; }
  const ps=b.pose, dir=b.face>0?-1:1;
  switch(W.stage){
    case 'flash':
      if(W.st>1.15){ l6wGo('kneel'); sfx('rumble',{vol:0.5}); }
      break;
    case 'kneel':
      ps.kneel=l6Ease(clamp(W.st/1.05,0,1)); ps.shake=1.2;
      if(W.st>0.3&&W.st<1.0&&Math.random()<0.4)
        spawnParticles(b.x-20+Math.random()*44,b.y-2,{n:2,cols:['#8a8070','#6c6252','#d8cfae'],spd:26,life:0.5,size:2,grav:60});
      if(W.st>1.05){ l6wGo('wobble'); sfx('giantstep',{vol:0.8}); }
      break;
    case 'wobble':
      ps.kneel=1-0.07*Math.sin(W.st*11); ps.shake=3.4*(1-W.st);
      if(Math.random()<0.3)
        spawnParticles(b.x+dir*30,b.y-118,{n:1,cols:['#5a5040','#7f7260'],spd:14,life:0.9,size:2,grav:18});
      if(W.st>1.0){ l6wGo('collapse'); sfx('polewhoosh',{vol:0.45}); }
      break;
    case 'collapse':{
      const k=clamp(W.st/0.95,0,1);
      ps.kneel=0; ps.fall=l6Ease(k); ps.shake=k<0.55?2.4:0;
      if(k>=1&&!W.fxDone){ W.fxDone=true; l6CollapseFx(b); }
      if(W.st>1.7){ W.fxDone=false; W.arrived=false; l6wGo('approach'); }
      break;}
    case 'approach':{
      const head=l6GiantHead(b);
      if(!W.arrived) W.arrived=l6CineWalk(dt,head.x-dir*30,b.y+18,118);
      if(W.arrived||W.st>8){
        l6StandStill();
        const r=L6S.riderCorpse;
        const tx=r?r.x:b.x-dir*70, ty=r?(r.landed?r.gy:r.y):b.y+6;
        W.reach=l6ArmAngTo(b,tx,ty,0.6);
        l6wGo('rise');
        sfx('roar',{vol:0.85}); sfx('rumble',{vol:0.6}); GAME.shake=6;
      }
      break;}
    case 'rise':
      ps.fall=1-0.4*l6Ease(clamp(W.st/0.7,0,1));
      ps.headUp=l6Ease(clamp(W.st/0.4,0,1));
      ps.armAng=2.75*l6Ease(clamp((W.st-0.1)/0.8,0,1));
      ps.fingers=l6Ease(clamp((W.st-0.2)/0.5,0,1));
      ps.shake=W.st<0.9?1.8:0.7;
      if(W.st>0.55) l6wGo('retreat');
      break;
    case 'retreat':{
      const away=(player.x>=b.x)?1:-1;
      const done=l6CineWalk(dt,b.x+away*308,player.y,190);
      if(done||W.st>2.2){ l6StandStill(); l6wGo('reach'); sfx('wind',{vol:0.45}); }
      break;}
    case 'reach':{
      const k=l6Ease(clamp(W.st/1.1,0,1));
      ps.fall=0.6-0.06*k; ps.headUp=1-0.15*k;
      ps.armAng=2.75+(W.reach-2.75)*k; ps.fingers=1; ps.shake=0.8;
      if(W.st>1.15){ l6wGo('hang'); }
      break;}
    case 'hang':
      ps.fall=0.54; ps.headUp=0.85; ps.armAng=W.reach; ps.fingers=1;
      ps.shake=0.5+0.4*Math.sin(W.st*9);
      if(Math.random()<0.2)
        spawnParticles(b.x,b.y-120,{n:1,cols:['#5a5040','#8a2a26'],spd:12,life:0.9,size:2,grav:20});
      if(W.st>1.5){ l6wGo('slam'); }
      break;
    case 'slam':{
      const k=l6Ease(clamp(W.st/0.2,0,1));
      ps.fall=0.54+(1-0.54)*k;
      ps.headUp=0.85*(1-k);
      ps.armAng=W.reach*(1-l6Ease(clamp((W.st-0.02)/0.22,0,1)));
      ps.fingers=1-clamp(W.st/0.2,0,1);
      ps.shake=k<0.5?2.2:0;
      if(k>=1&&!W.fxDone){
        W.fxDone=true;
        l6SlamFx(b);
        const away=(player.x>=b.x)?1:-1;
        moveWithCollision(player,away*24,0);
        player.caught=true; player.torn=false; l6StandStill();
      }
      if(W.st>1.6){ W.fxDone=false; l6wGo('getup'); }
      break;}
    case 'getup':
      if(W.st>0.45){ player.caught=false; l6StandStill(); }
      if(W.st>1.05){ W.line=0; W.chars=0; W.acc=0; W.pause=0; l6wGo('talk'); sfx('ui',{vol:0.3}); }
      break;
    case 'talk':
      l6StandStill();
      l6TalkUpdate(dt,L6W,L6_WIN_LINES,l6WinAdvance);
      break;
  }
}

function l6EndUpdate(dt){
  const W=L6W;
  const tgt={x:L6_CASE.tx*32+16,y:(L6_CASE.ty+1)*32+16};
  switch(W.stage){
    case 'walk':{
      const d=dist(player.x,player.y,tgt.x,tgt.y);
      if(!W.cutDone&&d>560&&W.st>2.8){
        W.cutDone=true;
        const p=l6FreeToward(tgt.x-(tgt.x-player.x)*(300/d),tgt.y-(tgt.y-player.y)*(300/d),tgt.x,tgt.y);
        player.x=p.x; player.y=p.y; cam.x=Math.round(clamp(p.x-VW/2,0,MW*32-VW));
        cam.y=Math.round(clamp(p.y-VH*0.58,0,MH*32-VH));
        GAME.fade=1; GAME.fadeTarget=0; sfx('wind',{vol:0.5});
      }
      if(l6CineWalk(dt,tgt.x,tgt.y,150)||W.st>11){
        l6StandStill(); player.dir=1; player.facing=-Math.PI/2; l6wGo('grab');
      }
      break;}
    case 'grab':
      if(W.st>0.6){
        player.carrying=true; L6S.caseTaken=true;
        sfx('pickup',{vol:0.8}); sfx('crate',{vol:0.7});
        spawnParticles(tgt.x,tgt.y-12,{n:12,cols:['#8a7d58','#d8cfae','#4a4238'],spd:55,life:0.5,size:2,grav:130});
        player.dir=3; player.facing=0;
        l6wGo('leave');
      }
      break;
    case 'leave':
      player.dir=3; player.facing=0;
      if(W.st>0.75) l6ExitWalk(dt);
      if(W.st>0.75+L6_END_WALK){ GAME.fadeTarget=1; l6wGo('out'); }
      break;
    case 'out':
      player.dir=3; player.facing=0;
      l6ExitWalk(dt);                       // 黑幕落下来的时候他还在走
      W.outT+=dt;
      if(W.outT>0.3&&GAME.fade>0.92) l6WinFinish();
      break;
  }
}
/* 走出画面：先挪到一条能直通右侧的干净车道，再一路向东 */
function l6ExitLane(){
  const p=player, x1=cam.x+VW+80;
  for(const dy of [0,16,-16,32,-32,48,-48,64,-64,80,-80]){
    const y=p.y+dy;
    if(y<96||y>MH*32-96) continue;
    let ok=true;
    for(let x=p.x;x<=x1;x+=16) if(boxCollide(p,x,y)){ ok=false; break; }
    if(ok) for(let t=Math.min(p.y,y);t<=Math.max(p.y,y)&&ok;t+=8)
      if(boxCollide(p,p.x,t)) ok=false;
    if(ok) return y;
  }
  return p.y;
}
function l6ExitWalk(dt){
  const W=L6W, p=player;
  if(!W.laneY) W.laneY=l6ExitLane();
  if(Math.abs(p.y-W.laneY)>6){ l6CineWalk(dt,p.x,W.laneY,150); return; }
  p.y=W.laneY;
  const x0=p.x;
  l6CineWalk(dt,cam.x+VW+72,W.laneY,168);
  if(p.x-x0<1) W.laneY=0;      // 顶到停在路上的车：换一条能走通的车道，别原地踏步
}

/* ---------- 过场绘制 ---------- */
function l6WinTitle(){
  const W=L6W;
  if(W.kind!=='death') return;
  const t=W.t;
  const a=t<0.3? t/0.3 : (t>2.4? clamp(1-(t-2.4)/0.55,0,1) : 1);
  if(a<=0.01) return;
  ctx.save();
  ctx.textAlign='center';
  const cy=126;
  for(let i=0;i<3;i++){
    const k=l6Ease(clamp((t-0.3-i*0.1)/0.3,0,1));
    if(k<=0.01) continue;
    const x=VW/2-44+i*44, y=cy-(1-k)*44;
    ctx.globalAlpha=a*Math.min(1,k*1.4);
    ctx.font='bold 44px '+FONT;
    ctx.fillStyle='rgba(18,7,5,0.9)'; ctx.fillText('WIN'[i],x+3,y+3);
    ctx.fillStyle=i===1?'#ffe9a0':'#ffd24a'; ctx.fillText('WIN'[i],x,y);
  }
  const sk=l6Ease(clamp((t-0.75)/0.45,0,1));
  if(sk>0.01){
    ctx.globalAlpha=a*sk;
    ctx.font='bold 19px '+FONT; ctx.fillStyle='rgba(18,7,5,0.85)';
    ctx.fillText('巨 人 倒 下 了',VW/2+2,cy+33);
    ctx.fillStyle='#f4e7cd'; ctx.fillText('巨 人 倒 下 了',VW/2,cy+31);
    ctx.globalAlpha=a*sk*0.75; ctx.fillStyle='#ffb84a';
    ctx.fillRect(VW/2-88*sk,cy+42,176*sk,1.5);
    ctx.globalAlpha=a*sk*(0.45+0.25*Math.sin(t*3.4));
    ctx.font='9px '+FONT; ctx.fillStyle='#e8dcc0';
    ctx.fillText('第 六 关 · 巨 影 拦 路',VW/2,cy+62);
  }
  ctx.restore();
  ctx.globalAlpha=1; ctx.textAlign='left';
}

function l6WinCineUI(){
  const W=L6W;
  uiRects.push({id:'cineSkipBtn',x:VW-76,y:12,w:64,h:18});
  ctx.globalAlpha=0.7; ctx.fillStyle='#0b0c12'; ctx.fillRect(VW-76,12,64,18);
  ctx.globalAlpha=0.9; ctx.strokeStyle='#5c5662'; ctx.lineWidth=1;
  ctx.strokeRect(VW-75.5,12.5,63,17);
  ctx.globalAlpha=0.9; ctx.fillStyle='#cfc8b4'; ctx.font='9px '+FONT; ctx.textAlign='center';
  ctx.fillText('跳过 »',VW-44,24);
  ctx.textAlign='left'; ctx.globalAlpha=1;
  ctx.globalAlpha=0.5; ctx.font='8px '+FONT; ctx.fillStyle='#e8dcc0';
  ctx.fillText(W.kind==='end'?'C 城 · 汽修厂门口':'C 城 · 中央大道 · 06:12',18,24);
  ctx.globalAlpha=1;
}

function l6WinTalkBox(){
  const W=L6W, line=L6_WIN_LINES[W.line];
  const bx=34,by=286,bw=VW-68,bh=48;
  ctx.globalAlpha=0.76; ctx.fillStyle='#080910'; ctx.fillRect(bx,by,bw,bh);
  ctx.globalAlpha=0.65; ctx.strokeStyle='#4a4350'; ctx.lineWidth=1;
  ctx.strokeRect(bx+0.5,by+0.5,bw-1,bh-1);
  ctx.globalAlpha=1;
  ctx.font='bold 10px '+FONT; ctx.fillStyle='#ffe27a';
  ctx.fillText(line.who,bx+12,by-4);
  const txt=line.text.slice(0,W.chars);
  const lines=storyWrap(txt,'12px '+FONT,bw-28);
  ctx.font='12px '+FONT; ctx.fillStyle='#efe9d8';
  for(let i=0;i<lines.length;i++) ctx.fillText(lines[i],bx+14,by+21+i*16);
  ctx.textAlign='right'; ctx.font='8px '+FONT; ctx.fillStyle='#6f6878';
  ctx.fillText(W.chars<line.text.length?'点击 / 空格 显示全文':'点击 / 空格 继续',bx+bw-12,by+bh-8);
  ctx.textAlign='left';
}

function l6WinDraw(){
  const W=L6W;
  if(!W.active) return;
  worldRender();
  drawVignette();
  drawFog();
  for(const p of W.parts){
    const k=1-p.t/p.life;
    ctx.globalAlpha=k*(p.a||0.3);
    ctx.fillStyle=p.col;
    ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
  }
  ctx.globalAlpha=1;
  l6WinCineUI();
  if(W.flash>0.01){
    ctx.globalAlpha=Math.min(1,W.flash); ctx.fillStyle='#fff6e0';
    ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  }
  l6WinTitle();
  if(W.kind==='death'&&W.stage==='talk') l6WinTalkBox();
  if(GAME.fade>0.01){
    ctx.fillStyle='rgba(0,0,0,'+clamp(GAME.fade,0,1)+')';
    ctx.fillRect(0,0,VW,VH);
  }
}

