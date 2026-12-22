/* ==================== RUN BOY · 第二关：雨夜加油站 ====================
   本文件只声明函数与常量，不读取引擎全局（它在引擎内联脚本之前加载）。
   引擎通过 makeStationLevel() 把本关装配进关卡表。 */

/* 新瓦片 id（接在第一关 0..16 之后） */
const L2T={ASP:17,CONC:18,ROAD:19,PUD:20,SWALL:21,MWALL:22,GLASS:23,
           PUMP:24,TRUCK:25,TANK:26,DUMP:27,BOX:28,GATE:29,BARREL:30,GATEO:31};
const L2SOLID=[L2T.SWALL,L2T.MWALL,L2T.GLASS,L2T.PUMP,L2T.TRUCK,L2T.TANK,
               L2T.DUMP,L2T.BOX,L2T.GATE,L2T.BARREL];
/* 本关运行时状态 */
const L2TIME=240;   // 关卡总时长（秒）
const L2REP=5;      // 修车需要的秒数（长按 E，进度可中断保留）
const L2PARTN=['电瓶','轮胎','传动轴'];
const L2S={parts:[],held:0,done:0,rep:0,repOn:false,truckKey:false,engine:false,boarded:0,moto:false,motoSfx:0,markHint:false,
           power:true,powerT:0,blackout:0,boxes:[],puddles:[],rumble:0,phone1:false,phone2:false};

function l2Rng(seed){
  let a=seed>>>0;
  return ()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
}

/* ==================== 地表绘制 ==================== */
function l2TileDraw(c,tx,ty,t){
  const A=L2T;
  const rng=mulberry32((hash2(tx,ty)*1e9)|0);
  const sp=(n,cols,min,max)=>{for(let i=0;i<n;i++){const x=rng()*30,y=rng()*30;
    const s=1+(rng()*((max||2)-(min||1))|0);P(c,x,y,s,s,cols[(rng()*cols.length)|0]);}};
  switch(t){
    case A.ASP: case A.PUD:{
      P(c,0,0,32,32,'#20222b');
      for(let i=0;i<5;i++){const x=rng()*28|0,y=rng()*28|0,s=3+(rng()*5|0);P(c,x,y,s,s,rng()<0.5?'#1d1f27':'#272a34');}
      sp(7,['#191b22','#2c303b'],1,2);
      if(rng()<0.3){const y=4+(rng()*24|0);P(c,2,y,28,1,'#171921');P(c,2,y+1,28,1,'#282c36');}
      if(rng()<0.22){const x=3+(rng()*26|0);P(c,x,3,1,20,'#171921');}
      if(rng()<0.4){const x=2+(rng()*22|0),y=2+(rng()*24|0);P(c,x,y,6+(rng()*6|0),1,'rgba(120,150,200,0.10)');}
      break;}
    case A.CONC:{
      P(c,0,0,32,32,'#2b2d36');
      sp(8,['#262831','#32353f'],1,2);
      if(tx%3===0) P(c,31,0,1,32,'#23252d');
      if(ty%3===0) P(c,0,31,32,1,'#23252d');
      if(rng()<0.3){const x=4+(rng()*20|0),y=4+(rng()*20|0);P(c,x,y,8,1,'#22242b');P(c,x+6,y,1,6,'#22242b');}
      if(rng()<0.35){const x=2+(rng()*22|0),y=2+(rng()*24|0);P(c,x,y,7,1,'rgba(140,170,220,0.07)');}
      break;}
    case A.ROAD:{
      P(c,0,0,32,32,'#191b22');
      sp(6,['#14161c','#22252e'],1,2);
      if(ty===31&&tx%3<2){P(c,4,14,24,3,'#7d6f34');P(c,4,14,24,1,'#a8954a');}
      if(ty===30) P(c,0,0,32,2,'#7f8694');
      if(ty===33) P(c,0,30,32,2,'#7f8694');
      if(rng()<0.55){const y=4+(rng()*22|0);P(c,2,y,28,2,'rgba(90,125,175,0.16)');}
      break;}
    case A.SWALL: case A.MWALL: case A.GLASS:
      P(c,0,0,32,32,'#20222b'); sp(6,['#1d1f27','#272a34'],1,2); break;
    case A.PUMP: case A.TRUCK: case A.TANK: case A.DUMP: case A.BOX: case A.BARREL:
      P(c,0,0,32,32,'#2b2d36'); sp(7,['#262831','#32353f'],1,2);
      if(tx%3===0) P(c,31,0,1,32,'#23252d');
      break;
    case A.GATE: case A.GATEO:
      P(c,0,0,32,32,'#20222b'); sp(6,['#1d1f27','#272a34'],1,2); break;
    default: drawTileType(c,tx,ty,t); return;
  }
}
function l2TileCol(t){
  const A=L2T;
  if(t===A.CONC||t===A.PUMP||t===A.TRUCK||t===A.TANK||t===A.DUMP||t===A.BOX||t===A.BARREL) return '#2b2d36';
  return '#20222b';
}

/* ==================== 地面涂装（烘焙进底图） ==================== */
function l2Blob(g,cx,cy,rx,ry,seed,fn){
  const rng=l2Rng(seed), j=[];
  for(let i=0;i<16;i++) j.push(0.72+rng()*0.46);
  for(let y=cy-ry;y<=cy+ry;y+=2)for(let x=cx-rx;x<=cx+rx;x+=2){
    const a=Math.atan2(y-cy,x-cx), k=(((a/6.283185)+0.5)*16)|0;
    const d=Math.hypot((x-cx)/(rx*j[k&15]),(y-cy)/(ry*j[(k+5)&15]));
    if(d<=1) fn(x,y,d);
  }
}
function l2Decal(g){
  const rng=l2Rng(90210);
  // 停车位划线（旅馆前院 + 东南客房 + 便利店前）
  const stalls=[[17,17,33,22,4],[53,57,71,59,4],[57,21,80,22,5]];
  for(const st of stalls){
    const n=st[4], x0=st[0]*32, x1=st[2]*32, y0=st[1]*32, y1=st[3]*32;
    for(let i=0;i<=n;i++){
      const x=x0+Math.round((x1-x0)*i/n);
      for(let y=y0;y<y1;y+=2){
        if(rng()<0.12) continue;
        P(g,x+(rng()<0.3?1:0),y,2,2,'rgba(190,196,208,0.16)');
      }
    }
  }
  // 路缘黄线
  for(let x=4;x<92;x++){
    if(x%4>2) continue;
    P(g,x*32+6,29*32+13,20,2,'rgba(190,160,60,0.20)');
    P(g,x*32+6,34*32+16,20,2,'rgba(190,160,60,0.20)');
  }
  // 入口导向箭头（褪色）
  for(let y=52;y<58;y++){P(g,47*32+14,y*32,4,32,'rgba(200,205,215,0.10)');}
  P(g,47*32+6,51*32+8,20,4,'rgba(200,205,215,0.10)');
  P(g,47*32+10,51*32+4,12,4,'rgba(200,205,215,0.10)');
  // 刹车痕
  for(const sk of [[52,31,66,31],[70,32,84,32]]){
    for(let x=sk[0]*32;x<sk[2]*32;x+=3){
      const w=Math.sin(x*0.05)*2;
      P(g,x,sk[1]*32+8+w,3,3,'rgba(10,10,14,0.42)');
      P(g,x,sk[1]*32+18+w,3,3,'rgba(10,10,14,0.34)');
    }
  }
  // 油渍：车库口、油罐车下、皮卡下、加油岛
  const oils=[[19,54,54,26],[70,40,86,30],[42,38,34,18],[64,26,26,12]];
  for(const o of oils){
    l2Blob(g,o[0]*32,o[1]*32,o[2],o[3],(o[0]*97+o[1])|0,(x,y,d)=>{
      P(g,x,y,2,2,d<0.5?'rgba(8,8,12,0.55)':d<0.85?'rgba(10,10,16,0.42)':'rgba(14,14,20,0.26)');
      if(d>0.55&&d<0.72&&((x+y)&7)===0) P(g,x,y,2,2,'rgba(80,60,120,0.18)');
    });
  }
  // 水洼
  for(const p of L2S.puddles){
    const cx=p[0]*32+16, cy=p[1]*32+16, rx=p[2]*32*0.9, ry=p[2]*32*0.62;
    l2Blob(g,cx,cy,rx,ry,(p[0]*131+p[1]*17)|0,(x,y,d)=>{
      P(g,x,y,2,2,d<0.62?'#16222f':d<0.92?'#1a2836':(d>0.94?'rgba(60,86,120,0.5)':'#243a4e'));
    });
    for(let i=0;i<7;i++){
      const x=cx-rx*0.7+rx*1.4*rng(), y=cy-ry*0.5+ry*rng();
      P(g,x,y,2,2+((rng()*3)|0),'rgba(150,185,235,0.16)');
    }
    for(let i=0;i<3;i++){
      const x=cx-rx*0.6+rx*1.2*rng(), y=cy-ry*0.6+ry*1.2*rng(), r=2+((rng()*3)|0);
      g.strokeStyle='rgba(170,200,240,0.14)'; g.lineWidth=1;
      g.beginPath(); g.ellipse(x,y,r,r*0.45,0,0,6.283); g.stroke();
    }
  }
  // 湿地反光：灯光在沥青上拉出的竖向光带
  const refl=[[58,20,79,25,'rgba(220,150,60,0.10)'],[84,23,87,28,'rgba(255,140,60,0.10)'],
              [60,28,76,30,'rgba(150,180,225,0.07)'],[16,22,34,25,'rgba(150,130,190,0.06)']];
  for(const r of refl){
    for(let x=r[0]*32;x<r[2]*32;x+=6){
      const h=(r[3]*32-r[1]*32)*(0.4+rng()*0.6);
      for(let y=r[1]*32;y<r[1]*32+h;y+=2) P(g,x+((y*0.7)|0)%3,y,2,2,r[4]);
    }
  }
  // 散落杂物
  for(let i=0;i<26;i++){
    const x=(4+rng()*88)*32, y=(4+rng()*56)*32;
    if(isSolidTile((x/32)|0,(y/32)|0)) continue;
    P(g,x,y,3,2,['#2c2e38','#3a3140','#25282f'][(rng()*3)|0]);
    if(rng()<0.3) P(g,x+4,y+2,2,2,'#3d3a2c');
  }
}

/* ==================== 建筑与物件素材 ==================== */
function l2DrawStore(){
  const W=21*32,H=12*32;
  const body=makeCanvas(W,H), g=body.getContext('2d');
  const top=makeCanvas(W,H), t=top.getContext('2d');
  P(g,0,96,W,H-96,'#3b3a46');
  for(let y=108;y<H-14;y+=13){P(g,0,y,W,2,'#2f2e38');}
  for(let x=0;x<W;x+=26){P(g,x,96,2,H-110,'#34333f');}
  P(g,0,96,W,5,'#4b4a58');
  P(g,0,H-16,W,16,'#211f27');
  P(g,0,104,W,40,'#141d2b');
  P(g,0,104,W,4,'#26364d');
  P(g,6,110,W-12,28,'#0d141f');
  g.font='bold 20px '+FONT; g.textAlign='center';
  g.fillStyle='#8a5f22'; g.fillText('GAS · FOOD · 24H',W/2,132);
  g.fillStyle='#e09a3a'; g.fillText('GAS · FOOD · 24H',W/2,131);
  g.textAlign='left';
  const gx=22,gw=W-44,gy=170,gh=H-212;
  P(g,gx,gy,gw,gh,'#0f1419');
  P(g,gx+3,gy+3,gw-6,gh-6,'#3a2a14');
  P(g,gx+3,gy+3,gw-6,gh-6,'rgba(220,150,60,0.16)');
  for(let i=0;i<6;i++){
    const sx=gx+14+i*((gw-40)/6);
    P(g,sx,gy+30,26,gh-36,'#241c14');
    P(g,sx,gy+38,26,2,'#4a3a20'); P(g,sx,gy+58,26,2,'#4a3a20'); P(g,sx,gy+78,26,2,'#4a3a20');
    for(let j=0;j<4;j++) P(g,sx+3+j*6,gy+32,4,5,['#8a6f2e','#7a4028','#39536a','#5a6f3a'][j]);
  }
  P(g,gx+gw-96,gy+16,60,gh-22,'#5a4018');
  P(g,gx+gw-96,gy+16,60,6,'#7a5a24');
  P(g,W-70,gy+8,52,gh-14,'#0f1419');
  P(g,W-67,gy+11,46,gh-20,'#4a3a1c');
  P(g,W-67,gy+11,46,gh-20,'rgba(255,200,110,0.14)');
  P(g,W-45,gy+11,3,gh-20,'#2b2118');
  P(g,W-40,gy+50,4,16,'#c8b478');
  for(let x=gx;x<gx+gw;x+=54) P(g,x,gy,3,gh,'#2b2a33');
  P(g,gx,gy+26,gw,3,'#2b2a33');
  P(g,gx,gy,gw,3,'#45434f');
  P(t,0,44,W,60,'#2a2933');
  P(t,0,44,W,7,'#3a3946');
  P(t,0,98,W,10,'#201f27');
  P(t,10,26,W-20,20,'#33323e');
  P(t,10,26,W-20,4,'#43424f');
  P(t,W-150,4,58,26,'#3d3c48');
  P(t,W-150,4,58,4,'#4c4b58');
  for(let i=0;i<3;i++) P(t,W-142+i*18,10,10,16,'#26252e');
  P(t,60,10,40,20,'#37364a');
  P(t,64,14,32,12,'#1c1b23');
  return {body,top};
}
function l2DrawMotel(w,h,wing){
  const W=w*32,H=h*32;
  const body=makeCanvas(W,H), g=body.getContext('2d');
  const top=makeCanvas(W,H), t=top.getContext('2d');
  P(g,0,60,W,H-60,'#4a3f4a');
  for(let y=70;y<H-12;y+=11){P(g,0,y,W,2,'#3a313a');}
  P(g,0,60,W,5,'#5b4d5b');
  P(g,0,H-14,W,14,'#221d26');
  const fy=H-104;
  P(g,0,fy,W,10,'#2f2833');
  P(g,0,fy,W,3,'#443a48');
  for(let x=6;x<W-4;x+=16){P(g,x,fy-26,3,26,'#5b4d3a');P(g,x,fy-26,3,3,'#6e5c46');}
  P(g,0,fy-28,W,4,'#4a3f30');
  for(let x=18;x<W-30;x+=76){
    P(g,x,fy-96,30,96,'#1b1620');
    P(g,x+2,fy-94,26,92,'#5d3f2e');
    P(g,x+2,fy-94,26,3,'#71503b');
    P(g,x+22,fy-52,4,4,'#c8b878');
    P(g,x+6,fy-88,18,14,'#12141c');
    P(g,x+6,fy-88,18,3,'#8a7a4a');
    P(g,x,H-70,30,56,'#1b1620');
    P(g,x+2,H-68,26,52,'#43302a');
    P(g,x+2,H-68,26,3,'#57402f');
    P(g,x+22,H-46,4,4,'#8a7a5a');
  }
  for(let x=40;x<W-40;x+=76){
    P(g,x,84,34,30,'#12141c');
    const lit=((x*7+(wing?3:1))%5)<2;
    P(g,x+2,86,30,26,lit?'#6a4f22':'#171a22');
    if(lit){P(g,x+2,86,30,8,'#8a6a30');P(g,x+2,86,30,26,'rgba(255,190,90,0.16)');}
    P(g,x+16,84,2,30,'#2b2a33');
    P(g,x-2,80,38,4,'#3a3240');
  }
  P(t,0,10,W,54,'#231f2a');
  P(t,0,10,W,6,'#332d3c');
  for(let y=20;y<62;y+=12){P(t,0,y,W,2,'#1a1721');}
  P(t,-2,58,W+4,10,'#2c2634');
  P(t,-2,58,W+4,2,'#3d3646');
  if(!wing){P(t,W/2-30,0,60,14,'#2a2532');P(t,W/2-30,0,60,3,'#3a3446');}
  return {body,top};
}
function l2DrawGarage(){
  const W=15*32,H=11*32;
  const body=makeCanvas(W,H), g=body.getContext('2d');
  const top=makeCanvas(W,H), t=top.getContext('2d');
  P(g,0,120,W,H-120,'#3d3b45');
  for(let y=132;y<H-14;y+=14) P(g,0,y,W,2,'#312f38');
  P(g,0,120,W,5,'#4d4b57');
  P(g,0,H-16,W,16,'#201e26');
  const dx=44,dw=150;
  P(g,dx,150,dw,H-166,'#08080d');
  for(let y=150;y<200;y+=8){P(g,dx,y,dw,6,'#55535e');P(g,dx,y,dw,2,'#6b6976');}
  P(g,dx-6,144,dw+12,10,'#2b2a33');
  P(g,W-70,190,44,H-206,'#241f27');
  P(g,W-66,194,36,H-214,'#4a3320');
  P(g,W-62,200,28,20,'#0f1218');
  P(g,W-62,200,28,4,'#6a5a2a');
  for(let i=0;i<7;i++){const x=8+(i*47)%(W-20),y=150+(i*29)%(H-200);P(g,x,y,10,14,'rgba(60,24,18,0.45)');}
  P(t,0,44,W,84,'#2a2733');
  for(let x=0;x<W;x+=24){P(t,x,44,2,84,'#221f2a');}
  P(t,0,44,W,6,'#3a3646');
  P(t,0,120,W,10,'#1e1b25');
  P(t,W/2-60,16,120,34,'#332f3f');
  P(t,W/2-60,16,120,4,'#443f52');
  P(t,W/2-84,100,168,26,'#141d2b');
  t.font='bold 17px '+FONT; t.textAlign='center'; t.fillStyle='#8f8a5e';
  t.fillText('R E P A I R',W/2,120); t.textAlign='left';
  return {body,top};
}
function l2DrawPump(){
  const c=makeCanvas(34,46), g=c.getContext('2d');
  P(g,2,10,26,34,'#7d2c28');
  P(g,2,10,26,4,'#a63d34');
  P(g,4,16,22,12,'#12151c');
  P(g,6,18,18,3,'#3fae9c');
  P(g,6,23,10,3,'#c8c0a8');
  P(g,2,30,26,3,'#521d1b');
  P(g,4,36,8,6,'#25242c'); P(g,16,36,8,6,'#25242c');
  P(g,26,14,7,20,'#201f27');
  P(g,29,20,2,16,'#3a3944');
  P(g,0,42,32,4,'#16151b');
  P(g,2,10,2,34,'#5e1f1c');
  return c;
}
function l2DrawTruck(){
  const c=makeCanvas(136,84), g=c.getContext('2d');
  P(g,4,34,52,26,'#5d3f34');
  P(g,4,34,52,4,'#755243');
  P(g,8,40,44,14,'#3f2a22');
  P(g,56,20,44,40,'#6b4738');
  P(g,56,20,44,5,'#835744');
  P(g,62,26,30,14,'#101820');
  P(g,64,28,26,10,'#24303f');
  P(g,100,18,32,8,'#95644f');
  P(g,100,26,32,4,'#7d5342');
  P(g,104,32,24,16,'#151218');
  P(g,106,36,6,4,'#8a2f2f'); P(g,116,38,8,6,'#3f4a52');
  P(g,130,44,5,14,'#9a9aa8');
  P(g,0,44,5,14,'#9a9aa8');
  for(const wx of [14,88]){
    P(g,wx,54,20,18,'#111016');
    P(g,wx+4,58,12,12,'#3a3944');
    P(g,wx+7,61,6,6,'#57565f');
  }
  P(g,4,68,128,4,'#0b0a10');
  P(g,20,50,6,3,'#2f2418'); P(g,70,56,8,3,'#2f2418');
  P(g,8,36,4,24,'#3a2620'); P(g,52,36,4,24,'#3a2620');
  return c;
}
function l2DrawTanker(){
  const W=17*32,H=4*32;
  const c=makeCanvas(W,H), g=c.getContext('2d');
  P(g,8,60,86,64,'#2f4a6b');
  P(g,8,60,86,6,'#3f6288');
  P(g,20,70,58,22,'#0f1620');
  P(g,24,74,50,14,'#26364a');
  P(g,8,96,86,4,'#1d2f45');
  P(g,92,74,10,50,'#263f5c');
  P(g,110,52,W-140,66,'#7f818a');
  P(g,110,52,W-140,10,'#9ea1aa');
  P(g,110,108,W-140,10,'#555760');
  for(let x=126;x<W-30;x+=44){P(g,x,52,3,66,'#63656e');}
  P(g,118,64,26,4,'#63656e');
  P(g,W-40,60,8,50,'#555760');
  for(let i=0;i<10;i++) P(g,120+i*40,86+(i%3)*8,10,4,'rgba(96,48,24,0.5)');
  for(const wx of [26,120,150,W-70]){
    P(g,wx,112,26,22,'#111016');
    P(g,wx+6,118,14,12,'#3a3944');
  }
  P(g,8,132,W-16,6,'#0a0a0f');
  P(g,150,70,26,18,'#8d2f2a'); P(g,154,74,18,10,'#c8b45a');
  return c;
}
function l2DrawDumpster(){
  const c=makeCanvas(72,50), g=c.getContext('2d');
  P(g,2,14,68,30,'#2f5a3a');
  P(g,2,14,68,5,'#3d7449');
  P(g,0,10,72,6,'#254a2f');
  for(let x=10;x<68;x+=16) P(g,x,20,3,22,'#264a31');
  P(g,6,42,10,8,'#1b1b20'); P(g,56,42,10,8,'#1b1b20');
  P(g,10,4,18,8,'#3a3644'); P(g,30,2,14,10,'#4a4436'); P(g,46,6,16,6,'#2f3a44');
  P(g,20,26,20,4,'#1f3f28');
  return c;
}
function l2DrawPowerBox(){
  const c=makeCanvas(28,38), g=c.getContext('2d');
  P(g,2,6,24,30,'#4a4b52');
  P(g,2,6,24,4,'#5f6068');
  P(g,4,12,20,18,'#2b2c31');
  P(g,6,14,16,3,'#7a7c86');
  P(g,6,20,10,3,'#7a7c86');
  P(g,0,34,28,4,'#26262b');
  P(g,20,24,4,4,'#c8b45a');
  P(g,4,2,20,4,'#33343a');
  return c;
}
function l2DrawSign(){
  const c=makeCanvas(96,190), g=c.getContext('2d');
  P(g,42,60,12,130,'#3b3a42');
  P(g,42,60,4,130,'#4d4c56');
  P(g,0,0,96,66,'#141d2b');
  P(g,3,3,90,60,'#0d141f');
  g.font='bold 26px '+FONT; g.textAlign='center';
  g.fillStyle='#c06a28'; g.fillText('GAS',48,30);
  g.font='bold 22px '+FONT; g.fillStyle='#a8913a'; g.fillText('99\u00a2',48,56);
  g.textAlign='left';
  P(g,0,0,96,4,'#2b3a52');
  P(g,0,62,96,4,'#2b3a52');
  P(g,36,180,24,10,'#26252e');
  return c;
}
function l2DrawWreck(){
  const c=makeCanvas(104,60), g=c.getContext('2d');
  P(g,6,22,88,26,'#453a42');
  P(g,6,22,88,4,'#584a54');
  P(g,26,10,44,14,'#382f38');
  P(g,30,12,34,10,'#0f0e13');
  P(g,14,30,16,12,'#241f24'); P(g,62,30,20,12,'#241f24');
  for(const wx of [16,70]){P(g,wx,44,18,14,'#141318');P(g,wx+5,48,8,8,'#2b2a30');}
  P(g,40,26,12,8,'#121014'); P(g,66,20,8,6,'#121014');
  for(let i=0;i<9;i++) P(g,10+i*10,34+(i%3)*4,6,3,'rgba(120,60,28,0.55)');
  P(g,6,48,88,4,'#0b0a0e');
  P(g,6,22,2,26,'#5c4d58'); P(g,92,22,2,26,'#2e272e');
  return c;
}
function l2DrawBarrel(){
  const c=makeCanvas(26,34), g=c.getContext('2d');
  P(g,2,4,22,28,'#6b4a2a');
  P(g,2,4,22,4,'#8a6236');
  P(g,2,12,22,3,'#4e3520'); P(g,2,24,22,3,'#4e3520');
  P(g,4,6,4,26,'#8a6236');
  P(g,2,30,22,4,'#332618');
  P(g,14,16,6,10,'rgba(30,20,10,0.5)');
  return c;
}
function l2DrawPart(kind){
  const c=makeCanvas(26,26), g=c.getContext('2d');
  if(kind===0){
    P(g,3,7,20,14,'#2f4a6b'); P(g,3,7,20,3,'#3f6288');
    P(g,6,4,4,3,'#c8c8d2'); P(g,16,4,4,3,'#c8c8d2');
    P(g,6,12,14,6,'#1d2f45');
    P(g,8,13,2,4,'#ffd23e'); P(g,12,13,2,4,'#ffd23e');
  }else if(kind===1){
    P(g,3,3,20,20,'#14131a');
    P(g,7,7,12,12,'#3a3944');
    P(g,10,10,6,6,'#57565f');
    for(let i=0;i<4;i++){P(g,3+i*5,2,2,3,'#2b2a33');P(g,3+i*5,21,2,3,'#2b2a33');}
  }else{
    P(g,4,10,16,5,'#8d8f97'); P(g,4,10,16,2,'#adb0b8');
    P(g,16,6,7,13,'#6e7078'); P(g,18,8,4,9,'#2b2c31');
    P(g,2,11,4,3,'#adb0b8');
  }
  return c;
}
function l2DrawDesk(){
  const c=makeCanvas(32,30), g=c.getContext('2d');
  P(g,1,8,30,4,'#4a3626');            // 桌面
  P(g,1,8,30,1,'#6b4d33');
  P(g,3,12,26,10,'#3a2a1e');          // 抽屉柜
  P(g,5,14,10,3,'#5a4030'); P(g,17,14,10,3,'#5a4030');
  P(g,9,15,2,1,'#c8b45a'); P(g,21,15,2,1,'#c8b45a');
  P(g,3,22,4,7,'#2b1f16'); P(g,25,22,4,7,'#2b1f16');
  P(g,6,2,12,6,'#e6e0c8');            // 散开的纸
  P(g,7,3,10,1,'#b8b2a0'); P(g,7,5,8,1,'#b8b2a0');
  P(g,20,4,8,5,'#2f3a44');            // 台灯
  P(g,21,5,6,3,'#ffd27a');
  P(g,19,9,10,2,'#3a3944');
  P(g,2,4,4,4,'#57565f');             // 打字机
  P(g,3,3,2,1,'#8d8f97');
  g.globalAlpha=0.14; P(g,18,10,10,12,'#ffd27a'); g.globalAlpha=1;
  return c;
}
/* 戴森的摩托：76x34，侧视/正视/后视，两轮 2 帧滚动。画在人物之上盖住双腿 */
function l2MotoSprite(dir,frame){
  const c=makeCanvas(76,34), g=c.getContext('2d');
  const tyre='#0e0d13', rim='#7a7e88', hub='#2b2c31', body='#8d2f2a', bodyL='#c04a3a',
        bodyD='#5c1f1c', chrome='#b6bac4', chromeD='#5a5d66', dark='#25242c',
        lamp='#fff3cf', lampG='#ffd23e', line='#15141a';
  const R=(x,y,w,h,col)=>{P(g,x,y,w,h,col);};
  const wheel=(cx,cy)=>{
    R(cx-9,cy-9,18,18,tyre); R(cx-7,cy-10,14,2,tyre); R(cx-7,cy+8,14,2,tyre);
    R(cx-1,cy-11,2,2,tyre); R(cx-1,cy+9,2,2,tyre);
    R(cx-6,cy-6,12,12,hub);
    if(frame){ R(cx-1,cy-6,2,12,rim); R(cx-6,cy-1,12,2,rim); }
    else{ R(cx-5,cy-5,3,3,rim); R(cx+2,cy+2,3,3,rim); R(cx+2,cy-5,3,3,rim); R(cx-5,cy+2,3,3,rim); }
    R(cx-2,cy-2,4,4,chromeD);
  };
  if(dir===2||dir===3){
    if(dir===2){ g.translate(76,0); g.scale(-1,1); }
    wheel(13,25); wheel(63,25);
    R(11,20,12,3,dark); R(22,21,34,3,line);                       // 后摇臂 / 底梁
    R(30,15,16,8,chromeD); R(31,16,4,6,chrome); R(37,16,4,6,chrome); // 发动机
    R(33,7,16,8,body); R(33,7,16,2,bodyL); R(36,9,3,5,bodyD);     // 油箱
    R(19,10,15,5,dark); R(19,9,15,1,'#3a3944'); R(8,11,12,3,bodyD);   // 座椅 / 后挡泥
    R(4,17,16,3,chrome); R(4,16,16,1,chromeD);                    // 排气管
    R(56,12,4,13,chrome); R(61,12,3,11,chromeD);                  // 前叉
    R(54,18,18,3,dark); R(54,17,18,1,'#3a3944');                  // 前挡泥
    R(56,3,4,10,dark); R(50,1,16,3,chromeD); R(47,0,4,4,dark); R(65,0,4,3,dark); // 车把
    R(64,4,11,9,body); R(65,5,9,7,lamp); R(67,6,6,5,lampG);       // 大灯罩
    g.globalAlpha=0.45; R(74,6,2,3,lamp); g.globalAlpha=1;
  }else if(dir===0){
    wheel(38,25);
    R(26,19,24,4,dark); R(26,18,24,1,'#3a3944');        // 前挡泥
    R(24,14,5,12,chrome); R(47,14,5,12,chrome);         // 前叉
    R(28,10,20,10,body); R(28,10,20,2,bodyL);           // 大灯罩
    R(31,11,14,9,lamp); R(33,12,10,7,lampG); R(35,13,6,4,'#fff8e0');
    R(2,7,72,4,dark); R(2,6,72,1,'#3a3944');            // 车把
    R(0,4,5,7,chromeD); R(71,4,5,7,chromeD);            // 把手套
    R(10,2,4,5,chrome); R(62,2,4,5,chrome);             // 后视镜
    R(18,16,7,6,chromeD); R(51,16,7,6,chromeD);         // 发动机两侧
  }else{
    wheel(38,25);
    R(28,19,20,4,dark);                                 // 后挡泥
    R(26,11,24,9,dark); R(26,10,24,2,'#3a3944');        // 车尾 / 座椅
    R(30,8,16,4,bodyD);
    R(32,17,12,4,'#e03a2a'); R(34,18,8,2,'#ff7a5a');    // 尾灯
    R(8,17,10,7,chrome); R(58,17,10,7,chrome);          // 双排气管
    R(10,18,7,5,chromeD); R(60,18,7,5,chromeD);
    R(2,7,72,4,dark); R(2,6,72,1,'#3a3944');
    R(0,4,5,7,chromeD); R(71,4,5,7,chromeD);
    R(20,13,5,10,chromeD); R(51,13,5,10,chromeD);
  }
  return c;
}
function l2MotoSprites(){
  const o=[];
  for(let d=0;d<4;d++) o.push([l2MotoSprite(d,0),l2MotoSprite(d,1)]);
  return o;
}
function buildStationArt(){
  if(ART.st) return;
  ART.st={
    store:l2DrawStore(),
    motel:l2DrawMotel(25,8,false),
    motelW:l2DrawMotel(6,8,true),
    motelS:l2DrawMotel(19,7,false),
    garage:l2DrawGarage(),
    pump:l2DrawPump(),
    truck:l2DrawTruck(),
    tanker:l2DrawTanker(),
    dump:l2DrawDumpster(),
    pbox:l2DrawPowerBox(),
    sign:l2DrawSign(),
    wreck:l2DrawWreck(),
    barrel:l2DrawBarrel(),
    parts:[l2DrawPart(0),l2DrawPart(1),l2DrawPart(2)],
    desk:l2DrawDesk(),
    moto:l2MotoSprites(),
    hound:[[l2HoundSprite(0,0),l2HoundSprite(0,1)],[l2HoundSprite(1,0),l2HoundSprite(1,1)],
           [l2HoundSprite(2,0),l2HoundSprite(2,1)],[l2HoundSprite(3,0),l2HoundSprite(3,1)]],
  };
}

/* ==================== 地图 ==================== */
function buildStationMap(){
  const A=L2T;
  const set=(tx,ty,v)=>{if(tx>=0&&ty>=0&&tx<MW&&ty<MH)MAP.tiles[ty*MW+tx]=v;};
  const fill=(x0,y0,x1,y1,v)=>{for(let x=x0;x<x1;x++)for(let y=y0;y<y1;y++)set(x,y,v);};
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=A.ASP;
  for(let x=0;x<MW;x++)for(let y=0;y<MH;y++){
    if(x<2||x>=MW-2||y<2||y>=MH-2) set(x,y,T_TREE);
  }
  const rng=l2Rng(4711);
  for(let x=3;x<93;x++)for(const y of [3,4,59,60]){ if(rng()<0.45) set(x,y,T_GRASS); }
  for(let y=4;y<60;y++)for(const x of [3,4,91,92]){ if(rng()<0.45) set(x,y,T_GRASS); }
  fill(2,30,94,34,A.ROAD);
  fill(2,29,94,30,A.CONC); fill(2,34,94,35,A.CONC);
  fill(46,35,50,60,A.ROAD);
  fill(45,35,46,60,A.CONC); fill(50,35,51,60,A.CONC);
  fill(58,8,79,20,A.SWALL);
  for(let x=58;x<79;x++) set(x,19,A.GLASS);
  fill(56,20,82,23,A.CONC);
  fill(56,23,80,29,A.CONC);
  for(const px of [60,67,74]){ set(px,24,A.PUMP); set(px,27,A.PUMP); }
  set(85,22,A.BOX);
  fill(10,6,35,14,A.MWALL);
  fill(10,14,16,22,A.MWALL);
  fill(16,15,36,25,A.CONC);
  fill(12,42,27,53,A.SWALL);
  fill(12,53,30,56,A.CONC);
  fill(62,38,79,42,A.TANK);
  fill(52,50,71,57,A.MWALL);
  fill(52,57,74,60,A.CONC);
  fill(82,36,93,48,T_GRASS);
  L2S.puddles=[];
  const puddle=(cx,cy,r)=>{
    L2S.puddles.push([cx,cy,r]);
    for(let x=cx-r;x<=cx+r;x++)for(let y=cy-r;y<=cy+r;y++){
      if(Math.hypot((x-cx)/r,(y-cy)/r)>1.1) continue;
      const t=MAP.tiles[clamp(y,0,MH-1)*MW+clamp(x,0,MW-1)];
      if(!isBlockedForPuddle(t)) set(x,y,A.PUD);
    }
  };
  puddle(30,44,3); puddle(56,36,2); puddle(72,32,3); puddle(20,26,2);
  puddle(64,46,2); puddle(42,58,3); puddle(86,26,2); puddle(38,31,2);
  L2S.gates=[
    {tx:40,ty:44,tw:2,horiz:true,closed:false,bT:0},
    {tx:52,ty:48,tw:2,horiz:false,bT:0,closed:false},
    {tx:84,ty:34,tw:1,horiz:true,bT:0,closed:false},
  ];
  for(const g of L2S.gates){
    g.x=g.tx*32+(g.horiz?g.tw*16:16); g.y=g.ty*32+(g.horiz?16:g.tw*16);
    for(let i=0;i<g.tw;i++){
      if(g.horiz) set(g.tx+i,g.ty,A.GATEO);
      else set(g.tx,g.ty+i,A.GATEO);
    }
  }
  for(let x=27;x<46;x++){ if(x!==40&&x!==41) set(x,44,T_FENCE); }
  for(let y=35;y<50;y++){ if(y!==48&&y!==49) set(52,y,T_FENCE); }
  for(let x=79;x<94;x++){ if(x!==84) set(x,34,T_FENCE); }
  const junk=[
    ['dump',33,26],['dump',80,25],['dump',28,55],
    ['wreck',19,19],['wreck',26,21],['wreck',85,40],['wreck',88,44],
    ['barrel',15,55],['barrel',55,22],['barrel',78,44],['barrel',13,41],
    ['pbox',54,29],['pbox',38,47],['pbox',68,58],
  ];
  for(const j of junk){
    const t=j[0]==='wreck'?A.TRUCK:(j[0]==='dump'?A.DUMP:(j[0]==='pbox'?A.BOX:A.BARREL));
    set(j[1],j[2],t);
  }
  // 办公桌：房间门口、收银台、车库里各摆几张，零件就刷在它们附近
  const desks=[[20,15],[31,17],[60,21],[77,21],[57,24],[56,58],[25,54]];
  for(const d of desks) set(d[0],d[1],A.BOX);
  for(const t of [[8,30],[9,52],[88,8],[90,12],[6,34],[4,48],[92,58],[86,58]]) set(t[0],t[1],T_TREE);
  PLAYER_SPAWN={x:66*32+16,y:21*32+16};
  DYSON_DOOR={x:19*32+8,y:53*32+16};
  DYSON_SPAWN={x:19*32+8,y:53*32+16};
  DYSON_RETREAT={x:19*32+16,y:53*32+16};
  STRUCTS=[];
  STRUCTS.push({type:'store',x:58*32,y:8*32,w:21*32,h:12*32});
  STRUCTS.push({type:'motel',x:10*32,y:6*32,w:25*32,h:8*32});
  STRUCTS.push({type:'motelW',x:10*32,y:14*32,w:6*32,h:8*32});
  STRUCTS.push({type:'garage',x:12*32,y:42*32,w:15*32,h:11*32});
  STRUCTS.push({type:'motelS',x:52*32,y:50*32,w:19*32,h:7*32});
  STRUCTS.push({type:'tanker',x:62*32,y:38*32,w:17*32,h:4*32});
  STRUCTS.push({type:'truck',x:40*32,y:36*32,w:4*32,h:2*32});
  STRUCTS.push({type:'sign',x:85*32-32,y:22*32,w:32,h:32});
  for(const px of [60,67,74]) for(const py of [24,27]) STRUCTS.push({type:'pump',x:px*32,y:py*32,w:32,h:32});
  for(const j of junk) STRUCTS.push({type:j[0],x:j[1]*32,y:j[2]*32,w:32,h:32});
  for(const d of desks) STRUCTS.push({type:'desk',x:d[0]*32,y:d[1]*32,w:32,h:32});
  for(const g of L2S.gates) STRUCTS.push({type:'gate',ref:g,x:g.tx*32,y:g.ty*32,w:g.tw*32,h:(g.horiz?32:g.tw*32)});
}
function isBlockedForPuddle(t){
  const A=L2T;
  return t===A.SWALL||t===A.MWALL||t===A.GLASS||t===A.PUMP||t===A.TRUCK||t===A.TANK||
         t===A.DUMP||t===A.BOX||t===A.GATE||t===A.BARREL||t===T_TREE||t===T_FENCE||
         t===T_FENCEC||t===T_WALLB||t===T_WALLH||t===T_DOOR||t===T_WATER;
}

/* ==================== 关卡专属绘制 ==================== */
function stationStructAlpha(s){
  return (player.y<s.y+s.h*0.45||dyson.y<s.y+s.h*0.45)?0.45:1;
}
function stationDrawStruct(s){
  const S=ART.st, a=stationStructAlpha(s);
  switch(s.type){
    case 'store': case 'motel': case 'motelW': case 'garage': case 'motelS':
      ctx.drawImage(S[s.type].body,s.x,s.y);
      ctx.globalAlpha=a; ctx.drawImage(S[s.type].top,s.x,s.y); ctx.globalAlpha=1;
      break;
    case 'tanker': ctx.drawImage(S.tanker,s.x,s.y+16); break;
    case 'truck': {
      const jx=L2S.engine?Math.round(Math.sin(GAME.time*46)*1.8):0;
      const jy=L2S.engine?Math.round(Math.sin(GAME.time*38+1.7)*1.2):0;
      ctx.drawImage(S.truck,s.x-4+jx,s.y-24+jy);
      if(L2S.engine){
        ctx.globalAlpha=0.95; ctx.fillStyle='#ffe27a';
        ctx.fillRect(s.x+s.w-10+jx,s.y-8+jy,6,6); ctx.fillRect(s.x+s.w-10+jx,s.y+6+jy,6,6);
        ctx.globalAlpha=1;
      }
      break;
    }
    case 'pump':
      ctx.drawImage(S.pump,s.x-1,s.y-14);
      if(L2S.power){
        ctx.globalAlpha=0.55+0.25*Math.sin(GAME.time*2.2+s.x*0.1);
        ctx.fillStyle='#4fd0bb'; ctx.fillRect(s.x+5,s.y+4,18,3);
        ctx.globalAlpha=1;
      }
      break;
    case 'gate': stationDrawGate(s); break;
    case 'desk':
      ctx.drawImage(S.desk,s.x,s.y+4);
      if(L2S.parts.some(p=>!p.taken&&Math.abs(p.x-s.x-16)<26&&Math.abs(p.y-s.y-16)<26)){
        ctx.globalAlpha=0.22+0.12*Math.sin(GAME.time*3);
        ctx.fillStyle='#ffd23e'; ctx.fillRect(s.x+2,s.y+6,28,22); ctx.globalAlpha=1;
      }
      break;
    case 'dump': ctx.drawImage(S.dump,s.x-20,s.y-16); break;
    case 'wreck': ctx.drawImage(S.wreck,s.x-36,s.y-26); break;
    case 'barrel': ctx.drawImage(S.barrel,s.x+3,s.y-2); break;
    case 'pbox':
      ctx.drawImage(S.pbox,s.x+2,s.y-6);
      if(!L2S.power){
        ctx.globalAlpha=0.4+0.4*Math.sin(GAME.time*6);
        ctx.fillStyle='#ff5a3c'; ctx.fillRect(s.x+18,s.y+2,4,4); ctx.globalAlpha=1;
      }
      break;
    case 'sign':{
      ctx.drawImage(S.sign,s.x,s.y-158);
      const bl=L2S.power?((Math.sin(GAME.time*7)>-0.35)?1:0.25):0.12;
      ctx.globalAlpha=bl*0.4; ctx.fillStyle='#ff8a3a';
      ctx.fillRect(s.x+6,s.y-152,84,60); ctx.globalAlpha=1;
      break;}
    default: break;
  }
}
function stationDrawProp(pr){
  if(pr.type!=='part') return false;
  const bob=Math.sin(GAME.time*2.4+pr.phase)*2;
  shadow(pr.x,pr.y-1,8);
  ctx.globalAlpha=0.3; ctx.fillStyle='#ffd23e';
  ctx.fillRect(pr.x-11,pr.y-13,22,22); ctx.globalAlpha=1;
  ctx.drawImage(ART.st.parts[pr.kind],pr.x-13,pr.y-19+bob);
  if(Math.sin(GAME.time*3+pr.phase)>0.7){
    ctx.fillStyle='rgba(255,220,120,0.85)'; ctx.fillRect(pr.x+6,pr.y-24+bob,2,2);
  }
  return true;
}
/* 戴森的摩托：车盖住他的双腿，人坐在上面；扑击时下车 */
function stationDrawRide(d){
  if(!L2S.moto||d.state==='hidden'||d.state==='grab'||d.state==='tearhold') return;
  const f=d.moving?((GAME.time*11|0)&1):0;
  const lean=(d.state==='windup'||d.state==='recover')?2:0;
  ctx.drawImage(ART.st.moto[d.dir][f],Math.round(d.x-38),Math.round(d.y-28+lean));
  if(d.moving){
    const a=[1.5708,-1.5708,3.1416,0][d.dir];
    ctx.globalAlpha=0.16; ctx.fillStyle='#a8c0e0';
    for(let i=1;i<=3;i++) ctx.fillRect(Math.round(d.x-Math.cos(a)*(14+i*9))-2,Math.round(d.y-4-i)-1,5,2);
    ctx.globalAlpha=1;
  }
}

/* ==================== 关卡逻辑 ==================== */
/* 零件刷新锚点：旅馆房间门口、办公桌/收银台旁、车库、加油机等「屋里屋外」的位置 */
const L2ANCH=[
  {tx:18,ty:14,t:'旅馆房门口'},{tx:23,ty:14,t:'旅馆房门口'},{tx:28,ty:14,t:'旅馆房门口'},{tx:33,ty:14,t:'旅馆房门口'},
  {tx:17,ty:24,t:'旅馆前院'},{tx:30,ty:22,t:'旅馆停车位'},{tx:13,ty:23,t:'旅馆背巷'},
  {tx:61,ty:21,t:'办公桌旁'},{tx:76,ty:21,t:'收银台前'},{tx:70,ty:20,t:'商店门口'},
  {tx:57,ty:25,t:'商店侧门'},{tx:85,ty:23,t:'配电箱旁'},{tx:63,ty:25,t:'加油机之间'},{tx:70,ty:27,t:'加油机旁'},
  {tx:24,ty:54,t:'车库办公桌'},{tx:28,ty:48,t:'车库侧墙'},{tx:14,ty:54,t:'车库门口'},
  {tx:55,ty:58,t:'南旅馆前台'},{tx:58,ty:58,t:'办公桌旁'},{tx:70,ty:58,t:'南旅馆房门口'},
  {tx:37,ty:46,t:'废料斗旁'},{tx:33,ty:27,t:'废纸堆旁'},{tx:70,ty:42,t:'油罐车旁'},{tx:80,ty:26,t:'杂物角'},
];
function l2ReachMap(){
  const seen=new Uint8Array(MW*MH);
  const sx=(PLAYER_SPAWN.x/32)|0, sy=(PLAYER_SPAWN.y/32)|0;
  const st=[sy*MW+sx];
  if(!isSolidTile(sx,sy)) seen[sy*MW+sx]=1;
  while(st.length){
    const k=st.pop(), x=k%MW, y=(k/MW)|0;
    for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=x+d[0], ny=y+d[1];
      if(nx<2||ny<2||nx>=MW-2||ny>=MH-2) continue;
      const nk=ny*MW+nx;
      if(seen[nk]||isSolidTile(nx,ny)) continue;
      seen[nk]=1; st.push(nk);
    }
  }
  return seen;
}
function l2PartSpots(){
  const seen=l2ReachMap();
  const tx=41*32+16, ty=37*32+8;
  const pool=L2ANCH.filter(a=>{
    if(isSolidTile(a.tx,a.ty)||!seen[a.ty*MW+a.tx]) return false;
    const x=a.tx*32+16, y=a.ty*32+16;
    if(dist(x,y,PLAYER_SPAWN.x,PLAYER_SPAWN.y)<170) return false;
    if(dist(x,y,tx,ty)<150) return false;
    return true;
  });
  const out=[];
  for(const gap of [260,180,120,0]){
    const cand=pool.slice();
    for(let i=cand.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;const t=cand[i];cand[i]=cand[j];cand[j]=t;}
    for(const a of cand){
      if(out.length>=3) break;
      if(out.indexOf(a)>=0) continue;
      if(gap&&out.some(o=>dist(o.tx*32,o.ty*32,a.tx*32,a.ty*32)<gap)) continue;
      out.push(a);
    }
    if(out.length>=3) break;
  }
  return out;
}
function stationProps(){
  const out=[{type:'backpack',x:PLAYER_SPAWN.x-30,y:PLAYER_SPAWN.y+30,phase:0}];
  L2S.parts=[];
  const spots=l2PartSpots();
  for(let i=0;i<3;i++){
    const a=spots[i]||L2ANCH[(i*7)%L2ANCH.length];
    const p={type:'part',kind:i,x:a.tx*32+16+(Math.random()*10-5),y:a.ty*32+16+(Math.random()*8-4),
             phase:Math.random()*6.28,taken:false,name:L2PARTN[i],tag:a.t};
    out.push(p); L2S.parts.push(p);
  }
  return out;
}
function stationReset(){
  L2S.held=0; L2S.done=0; L2S.rep=0; L2S.repOn=false; L2S.truckKey=false; L2S.rumble=0;
  L2S.engine=false; L2S.boarded=0; L2S.phone1=false; L2S.phone2=false;
  L2S.power=true; L2S.powerT=26; L2S.blackout=0; L2S.gateKey=false;
  L2S.moto=false; L2S.motoSfx=0; L2S.markHint=false;
  houndReset();
  for(const g of (L2S.gates||[])) gateSet(g,false);
  L2S.boxes=[{x:54*32+16,y:29*32+16},{x:38*32+16,y:47*32+16},{x:68*32+16,y:58*32+16}];
}
function stationGoalDone(){ return L2S.boarded>=1.6; }
/* 倒计时剩 1.5 分钟：他骑上摩托，比男主快 1.25 倍 */
function l2MotoRelease(){
  if(L2S.moto) return;
  L2S.moto=true; L2S.motoSfx=0;
  sfx('rev',{vol:1}); GAME.shake=7;
  flashMsg='引擎轰鸣——他骑摩托来找你了！'; flashT=2.3;
  spawnParticles(dyson.x,dyson.y-6,{n:12,cols:['#adb0b8','#57565f','#2b2a33'],spd:90,life:0.6,size:2,grav:60});
}
/* 倒计时剩 1 分钟：手电扫过院子，零件位置被标出来 */
function l2MarkHint(){
  if(L2S.markHint) return;
  L2S.markHint=true;
  sfx('beep',{vol:0.7});
  flashMsg='手电扫过院子——剩下零件的位置被照亮了'; flashT=2.1;
}
function stationDysonSpeed(){
  if(L2S.moto) return P_SPEED*1.25;
  const tier=[68,76,86,96][L2S.done]||96;
  return tier*(L2S.engine?1.04:1);
}
function stationLight(){ return L2S.power?140:86; }
function stationTileMul(t){ return t===L2T.PUD?0.8:1; }
function stationStepSfx(t){ return t===L2T.PUD?'splash':null; }
function stationUpdate(dt){
  gateUpdate(dt);
  for(const p of L2S.parts){
    if(p.taken) continue;
    if(dist(player.x,player.y,p.x,p.y)<20){
      p.taken=true; L2S.held++;
      sfx('pickup',{vol:0.9,pan:panFor(player)});
      flashMsg='拿到'+(p.name||'零件')+'（'+L2S.held+'/3）· 送去皮卡'; flashT=1.3;
      spawnParticles(p.x,p.y-10,{n:8,cols:['#ffd23e','#c8b45a'],spd:70,life:0.45,size:2,grav:160});
      // 电瓶接上手机：屏幕亮起，收到绫音的消息
      if(p.kind===0&&!L2S.phone1){
        L2S.phone1=true;
        startPhoneStory('battery','电瓶装好了 · 继续找零件');
      }
    }
  }
  const tx=41*32+16, ty=38*32+8;
  const nearTruck=dist(player.x,player.y,tx,ty)<80;
  const holdE=!!(keys['e']||keys['f']);
  const allParts=L2S.parts.length>0&&!L2S.parts.some(p=>!p.taken);
  // 长按 E 修车：进度只增不减，松手或走开都保留
  L2S.repOn=!L2S.engine&&allParts&&nearTruck&&holdE;
  if(L2S.repOn){
    if(L2S.rep<=0){ sfx('woodcrack',{vol:0.3,pan:panFor(player)}); flashMsg='开始修车……按住 E 别松手'; flashT=1.2; }
    L2S.rep=Math.min(L2REP,L2S.rep+dt);
    if(Math.random()<0.45) spawnParticles(tx+(Math.random()-0.5)*26,ty-18,{n:1,cols:['#c8b45a','#8d8f97','#57565f'],spd:36,life:0.35,size:1,grav:140});
    const nd=Math.min(3,Math.floor(L2S.rep/L2REP*3+0.0001));
    if(nd>L2S.done){
      L2S.done=nd;
      sfx('panclink',{vol:0.85,pan:panFor(player)}); GAME.shake=3;
      spawnParticles(tx,ty-24,{n:9,cols:['#c8b45a','#8d8f97','#57565f'],spd:90,life:0.5,size:2,grav:220});
      flashMsg='修好 '+nd+'/3'; flashT=1;
      if(nd===1) houndRelease();
      if(nd===2){
        L2S.power=false; L2S.blackout=0; L2S.powerT=26;
        sfx('bang',{vol:0.8}); GAME.shake=6;
        flashMsg='他拉了电闸……去电箱恢复供电'; flashT=1.9;
      }
    }
    if(L2S.rep>=L2REP){
      L2S.engine=true; L2S.done=3; L2S.held=0; L2S.truckKey=true; L2S.rumble=0;
      sfx('rev',{vol:1}); GAME.shake=9;
      flashMsg='引擎轰鸣！按 E 上车'; flashT=2.2;
      spawnParticles(tx,ty-18,{n:16,cols:['#adb0b8','#57565f','#2b2a33'],spd:90,life:0.7,size:2,grav:50});
      // 引擎启动的同时，手机又震了一下
      if(!L2S.phone2){ L2S.phone2=true; startPhoneStory('engine','引擎已经修好 · 按 E 上车'); }
    }
  }
  // 修好后按 E 上车（修完那一下的按键不算，要重新按）
  if(!holdE) L2S.truckKey=false;
  else if(L2S.engine&&nearTruck&&!L2S.truckKey){
    L2S.truckKey=true; L2S.boarded=1.6;
    sfx('rev',{vol:0.85}); GAME.shake=6;
    flashMsg='你发动了车，冲进雨里'; flashT=1.6;
  }
  if(!L2S.power&&holdE){
    for(const b of L2S.boxes){
      if(dist(player.x,player.y,b.x,b.y)<44){
        L2S.power=true; L2S.blackout=0; L2S.powerT=22;
        sfx('rev',{vol:0.6}); flashMsg='电来了！'; flashT=1.2; break;
      }
    }
  }
}
function stationEnemies(dt){
  houndUpdate(dt);
  gateSteer();
  if(L2S.moto&&dyson.state==='chase'){
    L2S.motoSfx-=dt;
    if(L2S.motoSfx<=0){
      L2S.motoSfx=1.5;
      sfx('rev',{vol:clamp(0.5-dist(dyson.x,dyson.y,player.x,player.y)/900,0.08,0.5),pan:panFor(dyson)});
    }
    if(dyson.moving&&Math.random()<0.6){
      const wet=tileAt(dyson.x,dyson.y)===L2T.PUD;
      spawnParticles(dyson.x,dyson.y+2,{n:2,cols:wet?['#6f8fb8','#a8c0e0']:['#3a3944','#2b2a33'],
        spd:70,life:0.35,size:2,grav:130});
    }
  }
  if(!L2S.power) L2S.blackout+=dt;
  if(L2S.engine&&L2S.boarded<1.6){
    L2S.rumble-=dt;
    if(L2S.rumble<=0){
      L2S.rumble=1.5;
      const tk={x:41*32+16,y:38*32+8};
      sfx('rev',{vol:clamp(0.6-dist(player.x,player.y,tk.x,tk.y)/900,0.08,0.55),pan:panFor(tk)});
      spawnParticles(tk.x+14,tk.y-16,{n:2,cols:['#3a3944','#57565f'],spd:24,life:0.8,size:2,grav:-14});
    }
  }
  if(L2S.power&&L2S.done>=2&&L2S.powerT>0){
    L2S.powerT-=dt;
    if(L2S.powerT<=0){ L2S.power=false; sfx('bang',{vol:0.7}); GAME.shake=4; flashMsg='停电了……去找电箱'; flashT=1.6; }
  }
}
function stationExtraLight(dg){
  dg.globalCompositeOperation='destination-out';
  const on=L2S.power;
  const holes=[[85*32,22*32-120,on?170:40],[67*32,25*32,on?130:40],
               [68*32,19*32,on?210:60],[41*32+16,37*32+16,L2S.engine?170:80],
               [19*32,53*32,90]];
  if(L2S.moto&&dyson.state!=='hidden') holes.push([dyson.x,dyson.y-10,165]);
  for(const h of holes){
    const x=h[0]-cam.x, y=h[1]-cam.y;
    if(x<-280||x>VW+280||y<-280||y>VH+280) continue;
    const gr=dg.createRadialGradient(x,y,10,x,y,h[2]);
    gr.addColorStop(0,'rgba(0,0,0,0.9)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    dg.fillStyle=gr; dg.fillRect(x-h[2],y-h[2],h[2]*2,h[2]*2);
  }
  dg.globalCompositeOperation='source-over';
}
function stationHud(){
  const x=VW/2-46, y=38;
  ctx.font='10px '+FONT; ctx.textAlign='center'; ctx.fillStyle='#a8a4b4';
  ctx.fillText(L2S.engine?'引擎响了——按 E 上车':(L2S.rep>0?'修车中':'修好那辆车'),VW/2,y-4);
  for(let i=0;i<3;i++){
    const bx=x+i*32;
    ctx.globalAlpha=0.9; ctx.fillStyle='#12121a'; ctx.fillRect(bx,y,26,22);
    ctx.strokeStyle=(i<L2S.done)?'#ffe27a':'#4a4856'; ctx.lineWidth=1;
    ctx.strokeRect(bx+0.5,y+0.5,25,21);
    ctx.globalAlpha=1;
    if(i<L2S.done) ctx.drawImage(ART.st.parts[i],bx+1,y-1);
    else if(L2S.parts[i]){
      ctx.globalAlpha=L2S.parts[i].taken?0.55:0.25;
      ctx.drawImage(ART.st.parts[i],bx+1,y-1); ctx.globalAlpha=1;
    }
  }
  if(L2S.held>0&&!L2S.engine){
    ctx.font='bold 11px '+FONT; ctx.fillStyle='#ffd23e';
    ctx.fillText('手持 '+L2S.held+'/3',VW/2,y+38);
  }
  // 皮卡旁：修理进度条 / 提示
  const tkx=41*32+16, tky=38*32+8;
  if(dist(player.x,player.y,tkx,tky)<96&&!L2S.engine){
    const sx=tkx-cam.x, sy=tky-cam.y-62;
    const allP=L2S.parts.length>0&&!L2S.parts.some(p=>!p.taken);
    if(allP){
      const w=104, h=9, bx=Math.round(sx-w/2), by=Math.round(sy);
      const f=clamp(L2S.rep/L2REP,0,1);
      ctx.globalAlpha=0.72; ctx.fillStyle='#0c0c12';
      ctx.fillRect(bx-8,by-16,w+16,h+30); ctx.globalAlpha=1;
      ctx.strokeStyle='#3a3542'; ctx.lineWidth=1; ctx.strokeRect(bx-7.5,by-15.5,w+15,h+29);
      ctx.fillStyle='#12121a'; ctx.fillRect(bx,by,w,h);
      ctx.strokeStyle=L2S.repOn?'#ffe27a':'#6b6570'; ctx.strokeRect(bx-0.5,by-0.5,w+1,h+1);
      ctx.fillStyle=L2S.repOn?'#ffd23e':'#c8b45a';
      ctx.fillRect(bx,by,Math.round(w*f),h);
      for(let i=1;i<3;i++){ ctx.fillStyle='rgba(12,12,18,0.85)'; ctx.fillRect(bx+Math.round(w*i/3),by,1,h); }
      ctx.font='bold 9px '+FONT; ctx.fillStyle='#ffe9b0';
      ctx.fillText((L2S.repOn?'修车中 ':'按住 E 修车  ')+Math.round(f*100)+'%',VW/2,by-5);
      ctx.font='8px '+FONT; ctx.fillStyle=L2S.repOn?'#8f8a9a':'#a8a4b4';
      ctx.fillText(L2S.repOn?'松开也不会白修':'进度会一直保留',VW/2,by+h+9);
    }else{
      const lack=L2S.parts.filter(p=>!p.taken).length;
      ctx.font='bold 10px '+FONT; ctx.fillStyle='#9ad6ff';
      ctx.fillText('还差 '+lack+' 个零件',VW/2,Math.round(sy));
    }
  }
  if(L2S.engine&&dist(player.x,player.y,tkx,tky)<96&&L2S.boarded<1.6){
    const sx=tkx-cam.x, sy=tky-cam.y-56;
    ctx.globalAlpha=0.6+0.4*Math.sin(GAME.time*6);
    ctx.font='bold 12px '+FONT; ctx.fillStyle='#ffe27a';
    ctx.fillText('E 上车',sx,sy); ctx.globalAlpha=1;
  }
  const ng=L2S.gates?gateNear(player.x,player.y,46):null;
  if(ng){
    const sx=ng.x-cam.x, sy=ng.y-cam.y-34;
    if(sx>-60&&sx<VW+60&&sy>46&&sy<VH-10){
      const label=ng.closed?'E 推开门':'E 关上门';
      ctx.font='bold 10px '+FONT;
      const tw=ctx.measureText(label).width+12;
      ctx.globalAlpha=0.78; ctx.fillStyle='#0c0c12'; ctx.fillRect(sx-tw/2,sy-9,tw,15);
      ctx.globalAlpha=1; ctx.strokeStyle='#4a4856'; ctx.lineWidth=1; ctx.strokeRect(sx-tw/2+0.5,sy-8.5,tw-1,14);
      ctx.fillStyle=ng.closed?'#9ad6ff':'#ffe27a'; ctx.fillText(label,sx,sy+2);
      ctx.globalAlpha=1;
    }
  }
  const tgt=l2GoalTarget();
  if(GAME.timer<=60){
    for(const p of L2S.parts){ if(!p.taken) stationMark(p.x,p.y,'#9ad6ff',(p.name||'零件')+'·'+(p.tag||'这里')); }
    if(L2S.engine||!L2S.parts.some(p=>!p.taken)) stationMark(41*32+16,37*32+16,'#ffe27a','皮卡');
  }else if(tgt){
    const sx=tgt.x-cam.x, sy=tgt.y-cam.y;
    if(sx<20||sx>VW-20||sy<64||sy>VH-20){
      const a=Math.atan2(sy-VH/2,sx-VW/2);
      const ex=VW/2+Math.cos(a)*140, ey=VH/2+Math.sin(a)*112;
      ctx.save(); ctx.translate(ex,ey); ctx.rotate(a);
      ctx.globalAlpha=0.5+0.3*Math.sin(GAME.time*4);
      ctx.fillStyle=tgt.c;
      ctx.beginPath(); ctx.moveTo(9,0); ctx.lineTo(-6,-6); ctx.lineTo(-3,0); ctx.lineTo(-6,6); ctx.closePath(); ctx.fill();
      ctx.restore(); ctx.globalAlpha=1;
    }
  }
  ctx.textAlign='left';
}
/* 零件指示：屏幕内是悬浮箭头，屏幕外贴在屏幕边，始终跟着玩家朝向 */
function stationMark(wx,wy,col,tag){
  const sx=wx-cam.x, sy=wy-cam.y;
  const inView=sx>18&&sx<VW-18&&sy>112&&sy<VH-40;
  const pul=0.55+0.35*Math.sin(GAME.time*4.2);
  if(inView){
    const bob=Math.sin(GAME.time*3+wx*0.01)*2;
    ctx.save(); ctx.translate(Math.round(sx),Math.round(sy-30+bob));
    ctx.globalAlpha=pul; ctx.fillStyle=col;
    ctx.beginPath(); ctx.moveTo(0,7); ctx.lineTo(-6,-2); ctx.lineTo(-2.5,-2); ctx.lineTo(-2.5,-7);
    ctx.lineTo(2.5,-7); ctx.lineTo(2.5,-2); ctx.lineTo(6,-2); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.5; ctx.strokeStyle=col; ctx.lineWidth=1;
    ctx.beginPath(); ctx.ellipse(0,26,11,4,0,0,6.283); ctx.stroke();
    ctx.restore();
    ctx.globalAlpha=0.85; ctx.font='8px '+FONT; ctx.textAlign='center'; ctx.fillStyle=col;
    ctx.fillText(tag,sx,sy-42+bob); ctx.globalAlpha=1; ctx.textAlign='left';
    return;
  }
  const a=Math.atan2(sy-VH/2,sx-VW/2);
  const cx=VW/2, cy=VH/2;
  const m=22;
  let ex=cx+Math.cos(a)*260, ey=cy+Math.sin(a)*200;
  ex=clamp(ex,m,VW-m); ey=clamp(ey,72,VH-46);
  ctx.save(); ctx.translate(Math.round(ex),Math.round(ey)); ctx.rotate(a);
  ctx.globalAlpha=pul; ctx.fillStyle=col;
  ctx.beginPath(); ctx.moveTo(10,0); ctx.lineTo(-6,-7); ctx.lineTo(-2,0); ctx.lineTo(-6,7); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.globalAlpha=0.8; ctx.font='8px '+FONT; ctx.textAlign='center'; ctx.fillStyle=col;
  ctx.fillText(tag,clamp(ex,44,VW-44),clamp(ey+13,70,VH-34)); ctx.globalAlpha=1; ctx.textAlign='left';
}
function l2GoalTarget(){
  if(L2S.engine||!L2S.parts.some(p=>!p.taken)) return {x:41*32+16,y:37*32+16,c:'#ffe27a'};
  for(const p of L2S.parts){ if(!p.taken) return {x:p.x,y:p.y,c:'#9ad6ff'}; }
  return null;
}

/* ==================== 装配 ==================== */
/* ==================== 铁丝网门（可开关，戴森能撞开） ==================== */
function gateTiles(g,v){
  for(let i=0;i<g.tw;i++){
    const tx=g.horiz?g.tx+i:g.tx, ty=g.horiz?g.ty:g.ty+i;
    if(tx>=0&&ty>=0&&tx<MW&&ty<MH) MAP.tiles[ty*MW+tx]=v;
  }
}
function gateNear(x,y,r){
  let best=null,bd=r;
  for(const g of L2S.gates){ const d=dist(x,y,g.x,g.y); if(d<bd){bd=d;best=g;} }
  return best;
}
function gateSet(g,closed){
  if(g.closed===closed) return false;
  g.closed=closed; g.bT=0;
  gateTiles(g,closed?L2T.GATE:L2T.GATEO);
  return true;
}
function gateToggle(g){
  if(!g.closed){
    const onX=(player.x/32)|0, onY=(player.y/32)|0;
    for(let i=0;i<g.tw;i++){
      const tx=g.horiz?g.tx+i:g.tx, ty=g.horiz?g.ty:g.ty+i;
      if(tx===onX&&ty===onY){ flashMsg='你站在门中间'; flashT=0.9; return; }
    }
    if(dist(dyson.x,dyson.y,g.x,g.y)<30){ flashMsg='他正守在门口'; flashT=0.9; return; }
    gateSet(g,true); sfx('woodcrack',{vol:0.6,pan:panFor(g)}); flashMsg='门闩上了'; flashT=0.8;
  }else{
    gateSet(g,false); sfx('woodcrack',{vol:0.45,pan:panFor(g)}); flashMsg='门推开了'; flashT=0.8;
  }
}
function gateBashTime(g){
  let t=null;
  if(dyson.state==='chase'&&dist(dyson.x,dyson.y,g.x,g.y)<46) t=L2S.moto?0.7:1.5;
  const h=L2S.hound;
  if(h&&h.state==='run'&&dist(h.x,h.y,g.x,g.y)<40) t=Math.min(t===null?99:t,0.9);
  return t;
}
function gateUpdate(dt){
  const k=keys['e']||keys['f'];
  if(k&&!L2S.gateKey){
    L2S.gateKey=true;
    const g=gateNear(player.x,player.y,46);
    if(g) gateToggle(g);
  }else if(!k) L2S.gateKey=false;
  for(const g of L2S.gates){
    if(!g.closed){ g.bT=0; continue; }
    const need=gateBashTime(g);
    if(need){
      g.bT+=dt;
      if(g.bT>0.5&&g.bT-dt<=0.5) sfx('growl',{vol:0.5,pan:panFor(g)});
      if(g.bT>=need){
        gateSet(g,false); GAME.shake=7; sfx('bang',{vol:0.8});
        flashMsg='他把铁门撞开了'; flashT=1.4;
        spawnParticles(g.x,g.y-8,{n:10,cols:['#8a7454','#5a4a38','#c8b45a'],spd:110,life:0.5,size:2,grav:220});
      }
    }else g.bT=Math.max(0,g.bT-dt*2);
  }
}
// 门关着、他和你在两侧：把他引到门前，而不是绕远路
function gateSteer(){
  if(dyson.state!=='chase') return;
  for(const g of L2S.gates){
    if(!g.closed) continue;
    if(dist(dyson.x,dyson.y,g.x,g.y)>280) continue;
    const sD=g.horiz?(dyson.y>g.y?1:-1):(dyson.x>g.x?1:-1);
    const sP=g.horiz?(player.y>g.y?1:-1):(player.x>g.x?1:-1);
    if(sD===sP) continue;
    let ix,iy;
    if(g.horiz){ ix=clamp((dyson.x/32)|0,g.tx,g.tx+g.tw-1); iy=g.ty+(sD>0?1:-1); }
    else { ix=g.tx+(sD>0?1:-1); iy=clamp((dyson.y/32)|0,g.ty,g.ty+g.tw-1); }
    if(ix<0||iy<0||ix>=MW||iy>=MH||isSolidTile(ix,iy)) continue;
    const p=aStar((dyson.x/32)|0,(dyson.y/32)|0,ix,iy);
    if(p&&p.length>1){ dyson.path=p; dyson.pathI=1; dyson.repathT=0.55; }
    return;
  }
}
function stationDrawGate(s){
  const g=s.ref, len=g.tw*32, horiz=g.horiz;
  const st='#8b95a1', stD='#39404a', stL='#c0cad6', dark='#171b21';
  // u 沿门方向，v 垂直门方向（横门时 u=x、v=y；竖门时互换）
  const R=(u,v,w,h,c)=>{ if(horiz) P(ctx,s.x+u,s.y+v,w,h,c); else P(ctx,s.x+v,s.y+u,h,w,c); };
  const post=(u)=>{ R(u-3,0,6,24,dark); R(u-3,0,6,3,stL); R(u-2,22,4,4,'#0d1014'); };
  post(0); post(len);
  if(g.closed){
    const sh=(g.bT>0.15)?Math.round(Math.sin(GAME.time*42)*Math.min(2,g.bT)):0;
    R(1+sh,3,len-2,2,stL); R(1+sh,19,len-2,2,dark);
    let k=0;
    for(let u=3;u<len-3;u+=3){
      for(let v=6;v<19;v+=3) R(u+sh,v,2,2,((k++ +((u/3)|0))&1)?st:stD);
    }
    R(len*0.5-3+sh,7,7,10,'#b8933a'); R(len*0.5-2+sh,8,5,2,'#ffe9a8');
    R(len*0.5-2+sh,13,3,3,'#2b2f36');
    if(sh) R(1+sh,3,len-2,1,'#e4ecf4');
  }else{
    // 敞开的门扇：斜挂在左侧立柱外
    for(let i=0;i<13;i++){
      const u=-1-i*2, v=-12+i*2;
      R(u,v,3,3,(i%2)?stD:st);
      if(i%3===0) R(u,v,3,1,stL);
    }
    R(2,20,len-4,2,'#191d23');
  }
}

/* ==================== 戴森的猎犬 ==================== */
const HOUND={spd:90,lunge:270,lungeT:0.38,cool:2.6,biteR:17,holdT:1.6,koT:8};
function l2HoundSprite(dir,frame){
  const c=makeCanvas(46,34), g=c.getContext('2d');
  const fur='#6d604d', fur2='#938165', furD='#4a4133', red='#a63d34', eye='#ffd23e';
  const side=(dir===2||dir===3), r=(dir===3);
  const R=(x,y,w,h,col)=>{P(g,side?(r?x:46-x-w):x,y,w,h,col);};
  const sw=frame?2:-2;
  if(side){
    R(9,12,25,10,fur); R(9,12,25,3,fur2); R(11,21,21,3,furD);
    for(let i=0;i<3;i++) R(14+i*5,14,1,7,fur2);
    R(20,12,4,3,'#4d4335');
    R(31,7,10,10,fur); R(39,10,6,6,fur2); R(43,13,2,2,'#efe8d6');
    R(33,9,3,3,eye); R(29,3,4,5,fur); R(27,8,4,12,red);
    R(3,9,7,3,fur); R(0,6,4,3,fur);
    R(12+sw,22,3,9,furD); R(18-sw,22,3,9,furD);
    R(25+sw,22,3,9,furD); R(30-sw,22,3,9,furD);
  }else if(dir===1){
    R(13,6,20,8,fur); R(14,3,4,5,fur); R(28,3,4,5,fur);
    R(12,10,22,12,fur); R(12,10,22,3,fur2);
    for(let i=0;i<3;i++) R(15+i*6,13,1,7,fur2);
    R(15,19,16,11,fur); R(15,19,16,3,fur2);
    R(19,28,8,4,fur2); R(20,30,2,2,'#efe8d6'); R(24,30,2,2,'#efe8d6');
    R(16,21,3,3,eye); R(27,21,3,3,eye); R(14,16,18,3,red);
    R(12,22,4,9,furD); R(30,22,4,9,furD);
    R(13+sw,9,4,7,furD); R(29-sw,9,4,7,furD);
  }else{
    R(15,4,16,6,fur); R(14,2,4,4,fur); R(28,2,4,4,fur);
    R(12,8,22,16,fur); R(12,8,22,4,fur2); R(15,20,16,4,furD);
    for(let i=0;i<3;i++) R(16+i*6,11,1,8,fur2);
    R(14,9,18,3,red);
    R(20,24,6,4,furD); R(21,28,4,4,fur2);
    R(12+sw,22,4,9,furD); R(30-sw,22,4,9,furD);
  }
  g.globalAlpha=0.1; P(g,0,11,46,2,'#a8c0e0'); g.globalAlpha=1;
  return c;
}
function houndReset(){
  L2S.hound={released:false,state:'hidden',stateT:0,cool:0,x:0,y:0,dir:1,frame:0,ft:0,
             ang:0,on:false,left:false,barkT:0,box:{w:16,h:14}};
}
function houndRelease(){
  const h=L2S.hound;
  if(!h||h.released) return;
  h.released=true; h.state='run';
  h.x=34*32+16; h.y=24*32+24;
  GAME.shake=4; sfx('bark',{vol:1});
  flashMsg='汽车旅馆那边——狗链松了！'; flashT=1.9;
}
function houndUpdate(dt){
  const h=L2S.hound;
  if(!h||h.state==='hidden') return;
  h.ft+=dt; if(h.ft>0.1){h.ft=0; h.frame^=1;}
  if(h.barkT>0) h.barkT-=dt;
  if(h.state==='ko'){
    h.stateT-=dt;
    if(h.stateT<=0){ h.state='run'; h.cool=1.2; }
    return;
  }
  if(h.state==='bite'){
    h.stateT-=dt;
    h.x=player.x+(h.left?15:-15); h.y=player.y+3; h.dir=h.left?3:2;
    if(h.stateT<=0){
      h.on=false; h.state='run'; h.cool=HOUND.cool;
      sfx('bark',{vol:0.6,pan:panFor(h)});
    }
    return;
  }
  if(h.cool>0) h.cool-=dt;
  const d=Math.max(1,dist(h.x,h.y,player.x,player.y));
  h.ang=Math.atan2(player.y-h.y,player.x-h.x);
  if(h.state==='lunge'){
    h.stateT-=dt;
    moveWithCollision(h,Math.cos(h.ang)*HOUND.lunge*dt,Math.sin(h.ang)*HOUND.lunge*dt);
    if(h.stateT<=0){ h.state='run'; h.cool=1.8; }
  }else{
    moveWithCollision(h,(player.x-h.x)/d*HOUND.spd*dt,(player.y-h.y)/d*HOUND.spd*dt);
    if(d<140&&h.cool<=0&&hasLOS(h.x,h.y,player.x,player.y)){
      h.state='lunge'; h.stateT=HOUND.lungeT; h.barkT=0;
      sfx('bark',{vol:0.9,pan:panFor(h)});
    }else if(d<280&&h.barkT<=0){
      h.barkT=1.8+Math.random();
      sfx('growl',{vol:0.35,pan:panFor(h)});
    }
  }
  h.dir=dirIndex(h.ang);
  if(d<HOUND.biteR){
    h.state='bite'; h.stateT=HOUND.holdT; h.on=true; h.left=(player.x-h.x<0);
    GAME.shake=6; sfx('bite',{vol:0.95,pan:panFor(h)});
    spawnParticles(player.x,player.y-12,{n:7,cols:[COL.blood,COL.bloodD,'#8a2020'],spd:70,life:0.45,size:2,grav:180});
  }
}
function houndEntities(){
  const h=L2S.hound;
  return (!h||h.state==='hidden')?[]:[h];
}
function l2DrawHound(h){
  const ko=h.state==='ko';
  shadow(h.x,h.y-1,11);
  if(ko){
    ctx.save(); ctx.translate(Math.round(h.x),Math.round(h.y-8)); ctx.rotate(1.4);
    ctx.drawImage(ART.st.hound[h.dir][0],-23,-14); ctx.restore();
    ctx.globalAlpha=0.55+0.45*Math.sin(GAME.time*7); ctx.fillStyle='#ffe27a';
    ctx.fillRect(h.x-4,h.y-22,2,2); ctx.fillRect(h.x+3,h.y-25,2,2); ctx.globalAlpha=1;
    return;
  }
  if(h.state==='lunge'){
    ctx.globalAlpha=0.22;
    ctx.drawImage(ART.st.hound[h.dir][h.frame],Math.round(h.x-23-Math.cos(h.ang)*10),Math.round(h.y-31-Math.sin(h.ang)*10));
    ctx.globalAlpha=1;
  }
  ctx.drawImage(ART.st.hound[h.dir][h.frame],Math.round(h.x-23),Math.round(h.y-31));
}
function stationPanHit(pr){
  const h=L2S.hound;
  if(!h||h.state==='hidden'||h.state==='ko') return false;
  if(dist(pr.x,pr.y,h.x,h.y-12)>22) return false;
  h.state='ko'; h.stateT=HOUND.koT; h.on=false;
  GAME.stats.pansHit++; GAME.hitstop=0.05; GAME.shake=5;
  spawnParticles(h.x,h.y-12,{n:11,cols:['#ffffff','#ffe27a','#5a4f42'],spd:95,life:0.4,size:2,grav:220});
  sfx('yelp',{vol:0.9,pan:panFor(h)});
  flashMsg='一锅砸退了猎犬'; flashT=1.1;
  return true;
}
function stationPlayerMul(){ return (L2S.hound&&L2S.hound.on)?0.42:1; }

function makeStationLevel(){
  return {
    id:'station', name:'雨夜加油站',
    hint:'暴雨夜里，皮卡坏了。找齐三个零件修好它，在戴森赶到之前开走。',
    time:L2TIME, objective:'escape',
    rain:[150,3.4,1.5],
    solid:L2SOLID,
    buildArt:buildStationArt,
    buildMap:buildStationMap,
    tileDraw:l2TileDraw, tileCol:l2TileCol, tileMul:stationTileMul, stepSfx:stationStepSfx,
    drawStruct:stationDrawStruct,
    drawProp:stationDrawProp,
    extraLight:stationExtraLight,
    decal:l2Decal,
    hud:stationHud,
    items:['pan','pan','pan','shoe','shoe','shoe','sugar','sugar'],
    props:stationProps,
    reset:stationReset,
    events:[{t:L2TIME-90,run:l2MotoRelease},{t:L2TIME-60,run:l2MarkHint}],
    update:stationUpdate, updateEnemies:stationEnemies,
    drawRide:stationDrawRide,
    entities:houndEntities, drawEntity:l2DrawHound,
    playerMul:stationPlayerMul, hitExtra:stationPanHit,
    goalDone:stationGoalDone,
    winMsg:'你逃掉了！',
    storyScene:'road',
    storyIntro:{title:'9 号公路 · 雨夜',beats:[
      {who:'旁白',face:'right',text:'农场的灯被山脊吞掉了。碎石路硌着脚，我不敢回头。'},
      {who:'维特',face:'right',text:'呼……呼……那东西没有追上来。'},
      {who:'旁白',face:'right',text:'树林里有东西跟着我。我停下，它也停下；我走，它也走。'},
      {who:'维特',face:'right',text:'别回头。继续走，维特。'},
      {who:'旁白',face:'right',text:'雨把整座山浇得发亮。路边歪着一块牌子——「9 号公路 · 前方 2 公里」。'},
      {who:'维特',face:'right',text:'手机还是一块黑砖。绫音，你到底在哪儿。'},
      {who:'旁白',face:'right',text:'雨里趴着一辆皮卡，车头还在冒烟。再往前，加油站的灯亮着。'},
      {who:'维特',face:'right',text:'车还能修。修好了，就能下山。'},
      {who:'旁白',face:'right',text:'卷帘门后面，有什么东西在一下一下地挠。'},
    ]},
    menu:{cx:2128,cy:800,patrol:[{x:1960,y:748,p:1.4},{x:2280,y:748,p:1.2},{x:2280,y:840,p:1.4},{x:1960,y:840,p:1.2}]},
    introLines:['「皮卡在 9 号公路边上抛锚了……前面有间加油站。」',
      '「车库那边……有人在敲卷帘门。别出声。」','卷帘门轰然倒塌——他出来了！'],
    introDoor:{x:19*32+12,y:53*32+8},
    lightRadius:stationLight,
    dysonSpawn:()=>DYSON_SPAWN,
    dysonSpeed:stationDysonSpeed,
    tutTitle:'逃 脱 须 知',
    tut:['目标：找齐 3 个零件，修好皮卡，开车逃出去',
      '零件每次随机刷在房间门口、办公桌、车库这些角落',
      '走近零件自动拾取 · 找齐后站在皮卡旁长按 E 修车',
      '修车约 5 秒，中途走开也没关系，进度会保留',
      '修得越多他越快；修到三分之一，狗链会松开',
      '猎犬扑上来会咬住你——用平底锅砸晕它才能挣脱',
      '修到三分之二会停电：跑到电箱旁按住 E 恢复供电',
      '铁门旁按 E 关上门，能把他隔在外面一会儿',
      '剩 1 分半他会骑摩托追来；剩 1 分钟零件会被标出',
      'M 静音 · Esc 暂停 · 右键取消瞄准 · 齿轮调亮度'],
    story:{failTitle:'你被抓住了', eatenTitle:'', timeoutTitle:'天亮前没修好',
      win:'皮卡撞开铁丝网冲上 9 号公路。后视镜里，那个身影站在了雨里。',
      fail:'戴森把你从车斗上拽了下来。雨声盖住了一切……',
      eaten:'', timeout:'零件还差几个，车灯却先一步照在你背上……'},
  };
}
