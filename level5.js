/* ==================== 第五关：C 城 · 血清 ==================== */
const L5T={AS:50,SW:51,BD:52,AL:53,YD:54,FN:55,GT:56,GTO:57,RB:58,VEH:59,PL:60,CR:61,CL:62};
const L5SOLID=[L5T.BD,L5T.FN,L5T.GT,L5T.RB,L5T.VEH,L5T.PL,L5T.CR];
const L5TIME=240;
const L5_GREN_A=64; // 手榴弹 4×4 格爆炸：半宽 64px
const L5S={
  zoms:[],zomSpawns:[],gateOpen:false,holdE:0,
  box:null,drops:0,knocked:0,eEdge:false,fEdge:false,
  flow:null,flowT:0,noises:[],rings:[],nearest:9999,grabber:null,
  goal:{x:0,y:0},control:{x:0,y:0},ladder:{x:0,y:0,wx:0,ex:0},lamps:[],
  spawnX:0,spawnY:0,seenLadder:false,seenControl:false,openedAt:0,climbT:0,
  grenade:{state:'none',x:0,y:0,held:false,pr:null},
  grenadeDropT:0,grenadeProp:null,blasts:[],gibs:[],stains:[],scorches:[],
};

const L5_BUILDINGS=[
  {key:'garage', side:'n',tx:5, ty:9, tw:16,th:15,kind:'garage'},
  {key:'apt1',   side:'n',tx:23,ty:8, tw:13,th:16,kind:'apt'},
  {key:'shop',   side:'n',tx:38,ty:10,tw:13,th:14,kind:'shop'},
  {key:'market', side:'n',tx:53,ty:9, tw:15,th:15,kind:'market'},
  {key:'office', side:'n',tx:70,ty:9, tw:4, th:15,kind:'office'},
  {key:'clinic', side:'n',tx:85,ty:9, tw:9, th:15,kind:'clinic'},
  {key:'diner',  side:'s',tx:5, ty:44,tw:15,th:9, kind:'diner'},
  {key:'apt2',   side:'s',tx:22,ty:44,tw:12,th:9, kind:'apt'},
  {key:'laundry',side:'s',tx:36,ty:44,tw:13,th:9, kind:'laundry'},
  {key:'gas',    side:'s',tx:51,ty:44,tw:14,th:9, kind:'gas'},
  {key:'ware',   side:'s',tx:68,ty:44,tw:26,th:15,kind:'warehouse'},
];

const L5_PAL={
  garage:{wall:'#5c5147',wallD:'#443b33',trim:'#2c2622',win:'#1b232a',lit:'#d9a35a'},
  apt:{wall:'#6b5a52',wallD:'#4b3f39',trim:'#33302e',win:'#1a222d',lit:'#ffcf82'},
  shop:{wall:'#586064',wallD:'#3d4448',trim:'#2b3033',win:'#141d26',lit:'#9ad6ff'},
  market:{wall:'#6a5844',wallD:'#4a3c2d',trim:'#302a23',win:'#1a2228',lit:'#ffd27a'},
  office:{wall:'#4e5257',wallD:'#36393d',trim:'#25282b',win:'#111820',lit:'#cfe0ff'},
  clinic:{wall:'#b9c2c4',wallD:'#8e999c',trim:'#e3e8e8',win:'#16242c',lit:'#c9f0ff'},
  diner:{wall:'#6d4a44',wallD:'#4c332f',trim:'#2b2422',win:'#1a1a22',lit:'#ff9d68'},
  laundry:{wall:'#516168',wallD:'#39464c',trim:'#262f33',win:'#14202a',lit:'#8ee6d8'},
  gas:{wall:'#5b5f4e',wallD:'#414438',trim:'#2a2c24',win:'#141c1e',lit:'#ffe08a'},
  warehouse:{wall:'#4a4f52',wallD:'#34383b',trim:'#232628',win:'#0f151a',lit:'#ffd9a0'},
};

/* 固定丧尸布点：喂食者会蹲在尸体边，奔跑者更快 */
const L5_ZOMBIES=[
  {tx:21,ty:26,v:1},{tx:24,ty:41,v:0},{tx:31,ty:27,v:2},
  {tx:33,ty:38,v:1,runner:true},
  {tx:39,ty:25,v:0,feed:true},{tx:42,ty:26,v:2},{tx:45,ty:25,v:1,runner:true},
  {tx:52,ty:35,v:0},{tx:56,ty:38,v:1},{tx:59,ty:41,v:2},
  {tx:62,ty:28,v:0,runner:true},{tx:64,ty:34,v:1},{tx:66,ty:26,v:2},
  {tx:66,ty:51,v:0,feed:true},
  {tx:20,ty:55,v:1},{tx:40,ty:56,v:2,feed:true},{tx:55,ty:54,v:0,runner:true},
  {tx:77,ty:26,v:1},{tx:80,ty:39,v:2},{tx:74,ty:41,v:0},{tx:82,ty:31,v:1,runner:true},
  {tx:86,ty:33,v:0},{tx:90,ty:39,v:2},{tx:84,ty:21,v:1},
];

const L5_STORY_BEATS=[
  {who:'旁白',text:'天刚亮。救护车甩开尸群，在 C 城外的路口熄了火。'},
  {who:'旁白',text:'我瘫在驾驶座上，手还在抖。'},
  {who:'旁白',text:'忽然，副驾上的对讲机响了。',cue:'radio'},
  {who:'科研人员',text:'喂！'},
  {who:'旁白',text:'我抓起对讲机。',cue:'grab'},
  {who:'维特',text:'喂！你们是谁？'},
  {who:'科研人员',text:'你还是人类吗？'},
  {who:'维特',text:'当然！'},
  {who:'科研人员',text:'太好了，车上有血清，就在后座的保温箱里，能不能送来 C 城？'},
  {who:'维特',text:'我还要找我女朋友。'},
  {who:'科研人员',text:'先来送血清吧，等血清送到了研发出解药，一切都会恢复原样的。'},
  {who:'维特',text:'可是……'},
  {who:'科研人员',text:'没有时间了，如果再不来……'},
  {who:'旁白',text:'咔咔咔……',cue:'radioDie'},
  {who:'维特',text:'喂！喂！'},
  {who:'维特',text:'可恶，垃圾设备！'},
  {who:'旁白',text:'我把对讲机摔回仪表台，摸出手机。',cue:'phoneUp'},
  {who:'旁白',text:'信号只剩一格。地图上，C 城临时收容点在城东。'},
  {who:'旁白',text:'三公里。以现在的脚程——四分钟。'},
];

/* ==================== 美术 ==================== */
function l5Rng(seed){ return mulberry32(seed); }

function l5BuildArt(){
  if(ART.l5) return;
  l4BuildArt();
  const bld={};
  for(const b of L5_BUILDINGS) bld[b.key]=l5BldSprite(b);
  ART.l5={
    bld,
    amb:l5DrawAmbulance(),
    taxi:l5DrawCar(64,128,{body:'#c9a63c',bodyD:'#8f7426',roof:'#e0c25a',glass:'#1a2028',kind:'taxi'}),
    police:l5DrawCar(64,128,{body:'#3d4a5c',bodyD:'#28313e',roof:'#dfe4ea',glass:'#121820',kind:'police'}),
    bus:l5DrawBus(),
    truck:l5DrawTruck(),
    wreckH:l5DrawCar(128,64,{body:'#4d4038',bodyD:'#332b26',roof:'#3a322c',glass:'#121110',kind:'wreck'}),
    wreckV:l5DrawCar(64,128,{body:'#4b4640',bodyD:'#2f2b27',roof:'#3a3630',glass:'#111110',kind:'wreck2'}),
    tent:l5DrawTent(),
    gate:l5DrawGate(),
    ladder:l5DrawLadder(),
    kiosk:l5DrawKiosk(),
    contA:l5DrawContainer('#7a4c3e','#5c352b'),
    contB:l5DrawContainer('#3f5a66','#2c424b'),
    lamp:l5DrawLamp(),
    dump:l5DrawDumpster(),
    pump:l5DrawPump(),
    cooler:l5DrawCooler(),
    grenade:l5DrawGrenadeArt(),
    cone:l5DrawCone(),
    barrel:l5DrawBarrel(),
    sheep:null,
  };
}

function l5Sign(g,text,x,y,size,col,bg){
  g.font='bold '+(size||10)+'px '+FONT;
  const w=Math.ceil(g.measureText(text).width)+8;
  if(bg){ P(g,x-4,y-size-1,w,size+6,bg); }
  g.fillStyle=col||'#efe9d8'; g.textAlign='left';
  g.fillText(text,x,y);
  return w;
}

function l5BldLabel(kind){
  const labels={garage:'AUTO 修 理',apt:'C 城 公 寓',shop:'便 利 店',market:'东 街 市 场',
    office:'施 工 办 公 室',clinic:'C 城 诊 所',diner:'24H  D I N E R',laundry:'自 助 洗 衣',
    gas:'G A S · 加 油',warehouse:'物 流 仓 库'};
  return labels[kind]||'';
}
function l5Storefront(g,W,H,gf,pal,kind,rng){
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const baseY=gf+2;
  X(0,baseY,W,H-baseY,pal.wallD);
  X(0,baseY,W,3,'rgba(0,0,0,0.35)');
  const signY=baseY+22;
  X(10,baseY+4,W-20,20,'#1b1a1c');
  const lab=l5BldLabel(kind);
  if(lab){
    l5Sign(g,lab,18,signY,(kind==='clinic'?11:10),
      kind==='clinic'?'#dff3ff':(kind==='diner'?'#ffb08a':(kind==='gas'?'#ffe08a':'#cfc8b4')),null);
  }
  const doorW=44, doorH=H-baseY-34;
  if(kind==='garage'){
    const dw=Math.min(W-60,220);
    X(W/2-dw/2,baseY+30,dw,H-baseY-38,'#3e3a35');
    for(let y=baseY+34;y<H-8;y+=7) X(W/2-dw/2+2,y,dw-4,2,'#4c4740');
    X(W/2-10,baseY+30,20,4,'#8a7a5a');
    for(let i=0;i<5;i++) X(W/2-dw/2+8+rng()*(dw-20),baseY+44+rng()*(doorH-20),14,4,'#6e4a2c');
    X(14,baseY+34,34,doorH,'#262220');
  }else if(kind==='clinic'){
    X(10,baseY+28,W-20,H-baseY-36,'#7f8b8e');
    const gw=Math.min(W-56,260);
    X(W/2-gw/2,baseY+32,gw,H-baseY-40,'#1a2a32');
    X(W/2-gw/2+4,baseY+36,gw-8,H-baseY-48,'#bcd9de');
    X(W/2-2,baseY+36,4,H-baseY-46,'#5d6a6d');
    X(W/2-gw/2+10,baseY+40,gw/2-16,H-baseY-60,'rgba(255,255,255,0.20)');
    X(W/2+8,baseY+40,gw/2-18,H-baseY-60,'rgba(255,255,255,0.13)');
    // 玻璃门上的红十字
    X(W/2-9,baseY+52,18,5,'#b23a34'); X(W/2-2,baseY+45,5,19,'#b23a34');
    // 门口台阶
    X(W/2-gw/2-10,H-14,gw+20,6,'#9aa3a4');
  }else if(kind==='warehouse'){
    const dw=Math.min(W-40,260);
    X(W/2-dw/2,baseY+30,dw,H-baseY-36,'#2f3336');
    for(let y=baseY+34;y<H-6;y+=6) X(W/2-dw/2+2,y,dw-4,2,'#3d4246');
    for(let x=14;x<W-14;x+=8) X(x,baseY+27,2,4,'#23272a');
    X(W/2-26,H-20,52,8,'#1b1e20');
  }else{
    // 通用临街玻璃 + 门
    const gw=W-36;
    X(18,baseY+32,gw,H-baseY-40,'#151a1e');
    for(let x=18;x<W-18;x+=46) X(x,baseY+32,2,H-baseY-40,'#3a3a38');
    const lit=kind==='diner'||kind==='shop'||kind==='laundry'||kind==='gas';
    if(lit){
      X(22,baseY+36,gw-8,H-baseY-48,'rgba(255,190,120,0.10)');
      X(22,baseY+36,gw-8,6,'rgba(255,210,150,0.16)');
    }
    X(W/2-16,baseY+32,32,H-baseY-40,kind==='diner'?'#28211d':'#20242a');
    X(W/2-12,baseY+40,24,H-baseY-58,'rgba(255,220,170,0.16)');
    // 遮阳棚
    if(kind==='market'||kind==='diner'||kind==='apt'){
      const aw=Math.min(W-24,300);
      for(let x=12;x<12+aw;x+=16){
        X(x,baseY+22,16,8,kind==='diner'?'#b04a3c':'#4f6a4c');
        X(x+8,baseY+22,8,8,kind==='diner'?'#d8c7a8':'#c7c0a0');
      }
      X(12,baseY+30,aw,2,'rgba(0,0,0,0.35)');
    }
    if(kind==='diner'){
      for(let x=16;x<W-16;x+=12){ X(x,H-16,6,4,'#b04a3c'); X(x+6,H-16,6,4,'#d8c7a8'); }
    }
  }
  // 破损玻璃裂纹
  if(kind!=='clinic'){
    for(let i=0;i<3;i++){
      let cx=18+rng()*(W-36), cy=baseY+38+rng()*30;
      g.strokeStyle='rgba(190,210,220,0.35)'; g.lineWidth=1;
      g.beginPath(); g.moveTo(cx,cy);
      g.lineTo(cx-8-rng()*8,cy+8); g.lineTo(cx-2,cy+16); g.lineTo(cx-10,cy+26);
      g.stroke();
    }
  }
}

function l5BldSprite(b){
  const W=b.tw*32, H=b.th*32;
  const c=makeCanvas(W,H), g=c.getContext('2d');
  const pal=L5_PAL[b.kind]||L5_PAL.apt;
  const northSide=b.side!=='s';
  const rng=l5Rng(9001+b.tx*313+b.ty*77+b.tw*19);
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(0,0,W,H,pal.wall);
  for(let y=4;y<H;y+=9){
    for(let x=((y/9|0)%2)*8;x<W;x+=24){
      if(rng()<0.24) X(x,y,18,7,pal.wallD);
      if(rng()<0.07) X(x+2,y+1,10,2,'rgba(255,255,255,0.07)');
    }
  }
  X(0,0,W,10,'#1b1d20'); X(0,10,W,3,pal.trim); X(0,13,W,2,'rgba(0,0,0,0.35)');
  const gf=H-92;
  X(0,gf-6,W,3,pal.trim);
  const winW=22, winH=26;
  for(let y=24;y<gf-32;y+=44){
    for(let x=14;x+winW<W-12;x+=40){
      const lit=rng()<0.14;
      X(x-2,y-2,winW+4,winH+4,pal.trim);
      X(x,y,winW,winH,lit?pal.lit:pal.win);
      if(lit){
        X(x+2,y+2,winW-4,winH-4,'rgba(255,238,190,0.55)');
        X(x+5,y+5,4,winH-10,'rgba(90,64,32,0.35)');
      }else{
        X(x+2,y+2,winW-4,6,'rgba(150,180,210,0.10)');
        X(x+2,y+winH-8,winW-4,4,'rgba(0,0,0,0.22)');
      }
      X(x-4,y+winH+2,winW+8,3,pal.wallD);
      if(rng()<0.11){ X(x-1,y+3,winW+2,4,'#5a4531'); X(x-1,y+winH-8,winW+2,4,'#4a3828'); }
    }
  }
  l5Storefront(g,W,H,gf,pal,b.kind,rng);
  for(let i=0;i<Math.max(1,Math.round(W/70));i++){
    let cx=(rng()*W)|0, cy=gf-20+(rng()*70)|0;
    g.strokeStyle='rgba(18,16,14,0.55)'; g.lineWidth=1; g.beginPath(); g.moveTo(cx,cy);
    for(let k=0;k<4;k++){ cx+=(rng()*2-1)*11; cy+=rng()*10; g.lineTo(cx,cy); }
    g.stroke();
  }
  for(let x=0;x<W;x+=5){ const hh=3+(rng()*9|0); X(x,H-hh,4,hh,'rgba(10,8,8,0.35)'); }
  X(0,H-2,W,2,'rgba(0,0,0,0.5)');
  if(northSide) return c;
  // 南侧临街面朝北：整张立面翻转，再把招牌放正
  const out=makeCanvas(W,H), f=out.getContext('2d');
  f.save(); f.translate(0,H); f.scale(1,-1); f.drawImage(c,0,0); f.restore();
  P(f,10,64,W-20,22,'#1b1a1c');
  const lab=l5BldLabel(b.kind);
  if(lab){
    f.font='bold 10px '+FONT; f.textAlign='left';
    f.fillStyle=b.kind==='diner'?'#ffb08a':(b.kind==='gas'?'#ffe08a':'#cfc8b4');
    f.fillText(lab,18,80);
  }
  return out;
}

function l5DrawCar(W,H,o){
  const c=makeCanvas(W,H), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const vert=H>W;
  const L=vert?W:H, A=vert?H:W;
  if(vert){
    X(6,10,W-12,H-20,o.body);
    X(8,14,W-16,H-28,o.bodyD);
    X(10,16,W-20,H-32,o.body);
    X(2,26,8,26,'#15141a'); X(W-10,26,8,26,'#15141a');
    X(2,H-58,8,30,'#15141a'); X(W-10,H-58,8,30,'#15141a');
    X(10,30,W-20,26,o.glass);
    X(12,32,W-24,20,'rgba(140,180,210,0.22)');
    X(10,H-64,W-20,30,o.roof);
    X(12,H-60,W-24,22,'rgba(0,0,0,0.18)');
    X(12,H-26,W-24,8,o.bodyD);
    X(14,H-12,W-28,4,'#8f8f8a');
    if(o.kind==='taxi'){
      X(W/2-10,H-78,20,10,'#f2e4b0');
      X(W/2-8,H-76,16,6,'#2a2a26');
      X(10,44,6,10,o.body); X(W-16,44,6,10,o.body);
      for(let y=20;y<H-14;y+=8){ X(6,y,3,4,'#2c2a24'); X(W-9,y,3,4,'#2c2a24'); }
    }else if(o.kind==='police'){
      X(W/2-12,H-76,24,6,'#2a2e36');
      X(W/2-10,H-78,8,4,'#d8443c'); X(W/2+2,H-78,8,4,'#3c6ad8');
    }
  }else{
    X(10,6,W-20,H-12,o.body);
    X(14,8,W-28,H-16,o.bodyD);
    X(16,10,W-32,H-20,o.body);
    X(26,2,26,8,'#15141a'); X(26,H-10,26,8,'#15141a');
    X(W-58,2,30,8,'#15141a'); X(W-58,H-10,30,8,'#15141a');
    X(30,10,26,H-20,o.glass);
    X(64,10,30,H-20,o.roof);
    X(98,10,22,H-24,'rgba(0,0,0,0.12)');
    X(12,H/2-3,W-24,6,o.bodyD);
    X(12,H-10,W-24,4,'#8f8f8a');
    if(o.kind==='wreck'){
      for(let i=0;i<9;i++) X(18+Math.random()*0,0,0,0,'#000');
      X(20,14,20,8,'#251f1b'); X(70,H-24,18,8,'#251f1b');
      X(52,12,24,6,'rgba(255,120,60,0.10)');
    }
  }
  // 划痕和污点（确定性）
  const rng=l5Rng(W*31+H*7+o.body.length*13);
  for(let i=0;i<10;i++){
    X(8+rng()*(W-20),10+rng()*(H-24),2+rng()*5,1,'rgba(20,18,16,0.5)');
  }
  return c;
}

function l5DrawBus(){
  const W=224,H=96,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(10,10,W-20,H-20,'#5b6b74');
  X(12,12,W-24,H-24,'#3f4d55');
  X(16,16,W-32,H-32,'#4b5b63');
  X(16,16,30,H-32,'#2c3740');
  for(let x=54;x<W-44;x+=34){ X(x,18,26,H-40,'#17242c'); X(x+2,20,22,H-44,'rgba(150,190,210,0.15)'); }
  X(W-40,20,22,H-40,'#263640');
  X(10,H/2-3,W-20,6,'#c9a63c');
  X(10,14,W-20,4,'#c9a63c');
  X(30,2,26,10,'#131418'); X(30,H-12,26,10,'#131418');
  X(W-56,2,32,10,'#131418'); X(W-56,H-12,32,10,'#131418');
  X(16,H-28,W-32,10,'rgba(0,0,0,0.25)');
  X(24,30,44,6,'#8f8f88');
  return c;
}

function l5DrawTruck(){
  const W=160,H=96,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(8,10,W-16,H-20,'#8a8f92');
  X(10,12,110,H-24,'#9aa0a3');
  for(let x=16;x<112;x+=14) X(x,14,2,H-28,'#81878a');
  X(118,16,36,H-32,'#5a646b');
  X(122,20,28,22,'#16232c');
  X(122,H-44,28,18,'#30424c');
  X(22,4,24,10,'#141518'); X(96,4,24,10,'#141518');
  X(22,H-14,24,10,'#141518'); X(96,H-14,24,10,'#141518');
  X(118,6,20,10,'#141518'); X(118,H-16,20,10,'#141518');
  X(12,H-30,104,6,'#6b7275');
  return c;
}

function l5DrawAmbulance(){
  const W=192,H=160,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const body='#c9ccd2', bodyD='#8f949c', glass='#16232c';
  X(14,30,142,54,body);
  X(14,30,142,5,'#e4e7ec');
  X(14,78,142,6,'#6f747c');
  X(122,24,34,62,bodyD);
  X(126,28,26,16,glass);
  X(128,30,22,12,'#24303f');
  X(118,42,4,40,body);
  // 后门敞开
  X(8,34,8,46,'#2a2f36');
  X(4,30,10,8,bodyD); X(4,72,10,8,bodyD);
  X(0,26,8,18,body); X(0,76,8,18,body);
  // 侧门与红十字
  X(30,36,56,26,'#7f8694'); X(32,38,52,22,'#5d6570');
  X(54,44,32,3,'#b23a34'); X(64,36,12,3,'#b23a34');
  X(20,40,8,10,'#b23a34'); X(150,40,8,10,'#b23a34');
  // 车窗与警灯
  X(66,22,30,8,'#3a3f48');
  X(68,23,10,6,'#ff5a4a'); X(84,23,10,6,'#5a86ff');
  X(18,58,54,4,'#9aa2ac'); X(78,58,54,4,'#9aa2ac');
  // 文字
  g.font='bold 9px '+FONT; g.fillStyle='#f0f4f5';
  g.fillText('C 城 急 救',34,66);
  X(96,64,20,10,'#b23a34');
  X(103,60,6,18,'#b23a34');
  // 轮子
  for(let x=26;x<140;x+=36){ X(x,86,14,12,'#111016'); X(x+3,88,8,8,'#2d3034'); }
  X(70,86,46,6,'#2b2c31');
  X(154,50,10,12,'#cdd2d8');
  // 车头灯
  X(154,34,6,8,'#ffe9b0'); X(154,66,6,8,'#ffe9b0');
  // 刮痕
  X(46,34,18,2,'rgba(40,40,40,0.5)'); X(96,36,26,2,'rgba(40,40,40,0.4)');
  return c;
}

function l5DrawTent(){
  const W=192,H=120,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  // 后棚
  X(12,26,W-24,74,'#c9cfc9');
  X(18,32,W-36,62,'#dde2da');
  X(24,38,W-48,50,'#e8ece2');
  // 顶棚条纹
  for(let x=12;x<W-12;x+=20){ X(x,22,10,10,'#d8ddd4'); X(x+10,22,10,10,'#bfc7bd'); }
  X(8,18,W-16,6,'#9aa39a');
  // 支柱
  X(12,26,4,72,'#8b928a'); X(W-16,26,4,72,'#8b928a');
  // 入口
  X(W/2-32,54,64,46,'#20272a');
  X(W/2-26,60,52,40,'#3a464a');
  X(W/2-22,64,44,36,'#5d7474');
  X(W/2-4,54,8,46,'#9aa39a');
  // 红十字
  X(W/2-24,30,48,6,'#b23a34'); X(W/2-3,24,6,18,'#b23a34');
  // 横幅
  X(24,H-18,144,14,'#d9ddd2');
  g.font='bold 10px '+FONT; g.fillStyle='#3a4642'; g.textAlign='center';
  g.fillText('C 城 · 临 时 收 容 点',W/2,H-7);
  // 地面
  X(6,H-4,W-12,4,'#8f948c');
  return c;
}

function l5DrawGate(){
  const W=64,H=96,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(0,0,6,H,'#3a3f44'); X(W-6,0,6,H,'#3a3f44');
  X(0,0,W,5,'#4a5055');
  X(4,6,W-8,H-10,'#8f8a74');
  for(let y=8;y<H-8;y+=10){ X(6,y,W-12,6,'#7a755f'); X(8,y+2,W-16,2,'#9a947a'); }
  // 黄黑警示条
  for(let y=8;y<H-8;y+=16){
    for(let x=6;x<W-6;x+=16){
      X(x,y,8,8,'#b09a3a'); X(x+8,y,8,8,'#2a2a26');
    }
  }
  X(0,H-6,W,6,'#2a2d30');
  // 锁
  X(W/2-5,H/2-6,10,12,'#3d3f42'); X(W/2-2,H/2-2,4,5,'#1a1a1c');
  return c;
}

function l5DrawLadder(){
  const W=26,H=78,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  // 铁梯：亮色竖管 + 横档，顶端搭在围挡上
  X(2,0,5,H-3,'#38352a');
  X(3,1,3,H-5,'#a9a48f');
  X(3,1,1,H-5,'#dcd6bc');
  X(W-8,0,5,H-3,'#38352a');
  X(W-7,1,3,H-5,'#a9a48f');
  X(W-7,1,1,H-5,'#dcd6bc');
  // 搭在墙头的弯钩
  X(3,0,4,3,'#dcd6bc'); X(W-8,0,4,3,'#dcd6bc');
  X(0,0,3,2,'#8a8571'); X(W-2,0,2,2,'#8a8571');
  for(let y=8;y<H-8;y+=9){ X(4,y,W-8,3,'#b3ac93'); X(5,y,W-10,1,'#e2dcc0'); }
  // 锈斑
  X(4,36,4,6,'#8a5c3a'); X(W-8,56,4,5,'#8a5c3a'); X(12,46,5,3,'#8a5c3a');
  // 底脚与黄黑警示条
  X(1,H-4,9,4,'#2e2b22'); X(W-10,H-4,9,4,'#2e2b22');
  X(2,H-8,6,3,'#c9a13a'); X(W-8,H-8,6,3,'#c9a13a');
  X(4,H-8,2,3,'#2e2b22'); X(W-6,H-8,2,3,'#2e2b22');
  return c;
}

function l5DrawKiosk(){
  const W=48,H=64,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(6,10,W-12,H-16,'#4a5156');
  X(8,12,W-16,H-22,'#5d666b');
  X(10,16,W-20,18,'#16232c');
  X(12,18,W-24,12,'#20323a');
  X(12,40,10,10,'#b23a34');
  X(26,40,10,10,'#3f8a4a');
  X(6,H-8,W-12,6,'#2a2d30');
  X(20,2,8,10,'#3a3f44');
  X(18,0,12,4,'#ffb04a');
  return c;
}

function l5DrawContainer(a,b){
  const W=160,H=64,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(0,8,W,H-16,a);
  X(0,8,W,4,'rgba(255,255,255,0.14)');
  X(0,H-12,W,4,b);
  for(let x=4;x<W-4;x+=10) X(x,14,4,H-28,b);
  X(0,8,4,H-16,'#2a2a28'); X(W-4,8,4,H-16,'#2a2a28');
  for(let x=16;x<W-16;x+=22){ X(x,20,2,8,'rgba(0,0,0,0.3)'); }
  return c;
}

function l5DrawLamp(){
  const W=16,H=112,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(6,18,4,H-18,'#3a3f44');
  X(3,H-8,10,8,'#2a2d30');
  X(6,6,4,16,'#3a3f44');
  X(0,0,16,6,'#444b50');
  X(3,6,10,4,'#ffe2a8');
  return c;
}

function l5DrawDumpster(){
  const W=48,H=40,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(2,10,44,26,'#3f5a46');
  X(4,12,40,18,'#4d6b54');
  X(0,6,48,8,'#2f4436');
  X(4,34,8,6,'#1c1e1e'); X(36,34,8,6,'#1c1e1e');
  X(8,16,14,4,'#6a7f6c');
  return c;
}

function l5DrawPump(){
  const W=32,H=56,c=makeCanvas(W,H),g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(6,16,20,34,'#b7b9b2');
  X(8,18,16,14,'#232a2c');
  X(10,20,12,8,'#cfe2c8');
  X(9,36,14,8,'#8f928a');
  X(4,50,24,6,'#2a2d30');
  X(14,4,4,14,'#3a3f44');
  return c;
}

function l5DrawCooler(){
  const c=makeCanvas(28,24), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(2,7,24,15,'#cfd6d8');
  X(2,7,24,4,'#eef2f3');
  X(2,19,24,3,'#8a9295');
  X(5,4,4,4,'#3a3f43'); X(19,4,4,4,'#3a3f43');
  X(8,3,12,3,'#6e767a');
  X(11,11,6,8,'#b23a34'); X(9,13,10,3,'#b23a34');
  X(3,9,3,10,'#9aa2a5'); X(22,9,3,10,'#9aa2a5');
  return c;
}

function l5DrawCone(){
  const c=makeCanvas(16,20), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(5,4,6,12,'#d06a2e'); X(3,15,10,3,'#c25e28');
  X(1,18,14,2,'#2a2a26');
  X(5,8,6,2,'#e8e2d2'); X(6,12,4,2,'#e8e2d2');
  return c;
}

function l5DrawGrenadeArt(){
  const c=makeCanvas(16,18), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(5,1,6,3,'#454d47');
  X(4,4,8,9,'#3d4a3a');
  X(5,5,5,6,'#55684e');
  X(4,11,8,2,'#2a332a');
  X(6,13,4,2,'#22282a');
  X(12,2,2,4,'#c9a63c');
  X(10,3,3,1,'#e0c25a');
  return c;
}

function l5DrawBarrel(){
  const c=makeCanvas(26,34), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(3,6,20,26,'#5a3a2c');
  X(3,6,20,3,'#7a4c36');
  X(3,15,20,3,'#3a2620'); X(3,25,20,3,'#3a2620');
  X(6,2,14,5,'#2a2320');
  return c;
}

function l5DrawCoolerIcon(){ return l5DrawCooler(); }

/* ==================== 地表绘制 ==================== */
function l5TileCol(t){
  switch(t){
    case L5T.AS: case L5T.VEH: case L5T.GTO: return '#26282c';
    case L5T.SW: case L5T.CL: return '#4c4f52';
    case L5T.BD: return '#141518';
    case L5T.AL: return '#1e2023';
    case L5T.YD: return '#3a352b';
    case L5T.FN: case L5T.GT: return '#2a2c30';
    case L5T.RB: return '#3c3d3f';
    case L5T.PL: return '#3d3a33';
    case L5T.CR: return '#2c3238';
  }
  return '#26282c';
}

function l5TileDraw(g,tx,ty,t){
  const rng=l5Rng(hash2(tx,ty)*1e9|0);
  const SW=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  if(t===L5T.AS||t===L5T.VEH||t===L5T.GTO||t===L5T.GT){
    SW(0,0,32,32,'#26282c');
    for(let i=0;i<5;i++){
      const x=(rng()*30)|0, y=(rng()*30)|0;
      SW(x,y,2+rng()*3,1,rng()<0.5?'#202226':'#2d3034');
    }
    if(rng()<0.14) SW((rng()*20)|0,(rng()*20)|0,8,1,'#303236');
    return;
  }
  if(t===L5T.SW||t===L5T.CL){
    SW(0,0,32,32,t===L5T.CL?'#55585a':'#4c4f52');
    SW(0,0,32,1,'#5e6164');
    SW(0,16,32,1,'#3f4245');
    SW(16,0,1,32,'#45484b');
    for(let i=0;i<4;i++) SW((rng()*29)|0,(rng()*29)|0,2,1,'#3a3d40');
    // 路缘石
    if(ty>0&&MAP.tiles[(ty-1)*MW+tx]===L5T.AS) SW(0,0,32,4,'#6a6d70');
    if(ty<MH-1&&MAP.tiles[(ty+1)*MW+tx]===L5T.AS) SW(0,28,32,4,'#6a6d70');
    if(tx>0&&MAP.tiles[ty*MW+tx-1]===L5T.AS) SW(0,0,4,32,'#6a6d70');
    if(tx<MW-1&&MAP.tiles[ty*MW+tx+1]===L5T.AS) SW(28,0,4,32,'#6a6d70');
    return;
  }
  if(t===L5T.AL){
    SW(0,0,32,32,'#1e2023');
    for(let i=0;i<6;i++) SW((rng()*30)|0,(rng()*30)|0,2,2,'#25272a');
    if(rng()<0.18) SW((rng()*22)|0,(rng()*22)|0,10,2,'#2b2d30');
    SW(0,0,32,2,'rgba(0,0,0,0.25)');
    return;
  }
  if(t===L5T.YD){
    SW(0,0,32,32,'#3a352b');
    for(let i=0;i<12;i++) SW((rng()*31)|0,(rng()*31)|0,1+rng()*2,1,rng()<0.5?'#423c30':'#332e25');
    SW(0,(rng()*30)|0,32,1,'#332e25');
    return;
  }
  if(t===L5T.FN){
    SW(0,0,32,32,'#2a2c30');
    SW(0,0,32,2,'#565c62'); SW(0,30,32,2,'#565c62');
    for(let x=0;x<32;x+=4){ SW(x,2,1,28,'rgba(120,130,136,0.22)'); }
    for(let y=4;y<30;y+=4){ SW(0,y,32,1,'rgba(120,130,136,0.22)'); }
    SW(2,0,3,32,'#5a6168'); SW(27,0,3,32,'#5a6168');
    return;
  }
  if(t===L5T.GT){
    SW(0,0,32,32,'#2a2c30');
    return;
  }
  if(t===L5T.RB){
    SW(0,0,32,32,'#26282c');
    const cols=['#4a4a48','#5a5955','#3e3f3e','#6a655c'];
    for(let i=0;i<7;i++){
      const w=6+rng()*14, h=4+rng()*9;
      SW((rng()*(32-w))|0,(rng()*(32-h))|0,w,h,cols[(rng()*4)|0]);
    }
    for(let i=0;i<4;i++) SW((rng()*30)|0,(rng()*30)|0,3,2,'#7a7468');
    return;
  }
  if(t===L5T.PL){
    SW(0,10,32,22,'#5a574e');
    SW(2,12,28,18,'#3a352b');
    SW(2,12,28,5,'#494138');
    for(let i=0;i<7;i++){
      SW(4+rng()*22,4+rng()*12,2+rng()*3,2+rng()*3,rng()<0.5?'#4a5a34':'#3c4a2c');
    }
    SW(0,10,32,2,'#6a665a');
    return;
  }
  if(t===L5T.CR){
    SW(0,0,32,32,'#2c3238');
    for(let x=0;x<32;x+=8) SW(x,0,3,32,'#22272c');
    return;
  }
  if(t===L5T.BD){
    SW(0,0,32,32,'#141518');
    return;
  }
  SW(0,0,32,32,'#26282c');
}

function l5Decal(g){
  const P2=(x,y,w,h,c)=>P(g,x,y,w,h,c);
  // 车道虚线
  for(let x=4;x<93;x+=4){
    if(x>=15&&x<=20) continue;
    if(x>=37&&x<=45) continue;
    if(x>=83&&x<=88) continue;
    P2(x*32,33*32+14,42,3,'rgba(220,218,200,0.35)');
  }
  // 双黄线残段
  for(let x=4;x<93;x+=7){
    if(x>=15&&x<=21) continue;
    if(x>=37&&x<=45) continue;
    if(x>=83&&x<=88) continue;
    P2(x*32,33*32+4,60,2,'rgba(190,170,80,0.28)');
    P2(x*32,33*32+24,60,2,'rgba(190,170,80,0.28)');
  }
  // 斑马线
  for(const cx of [16,84]){
    for(let y=28;y<=39;y+=2) P2(cx*32+2,y*32+4,94,13,'rgba(225,225,215,0.42)');
  }
  // 停止线
  P2(20*32,28*32+2,5,12*32,'rgba(220,220,210,0.30)');
  P2(81*32,28*32+2,5,12*32,'rgba(220,220,210,0.30)');
  // 窨井盖
  for(const m of [[26,31],[57,34],[35,32],[75,29],[11,36]]){
    const rng=l5Rng(m[0]*97+m[1]*13);
    P2(m[0]*32+8,m[1]*32+8,16,16,'#202226');
    P2(m[0]*32+10,m[1]*32+10,12,12,'#2c2f32');
    for(let i=0;i<4;i++) P2(m[0]*32+12,m[1]*32+12+i*3,8,1,'#383b3e');
    if(rng()<0.3) P2(m[0]*32+6,m[1]*32+6,20,2,'#1a1c1f');
  }
  // 油渍与裂缝
  for(let i=0;i<40;i++){
    const rng=l5Rng(7001+i*53);
    const x=(3+rng()*90)*32, y=(24+rng()*34)*32;
    if(rng()<0.55) P2(x,y,3+rng()*9,1+rng()*4,'rgba(10,10,12,0.28)');
    else P2(x,y,1,4+rng()*10,'rgba(10,10,12,0.25)');
  }
  // 车底油渍
  for(const v of [[6,29,6,5],[14,29,2,4],[28,37,5,3],[48,36,4,2],[53,28,7,3],[66,29,2,4]]){
    P2(v[0]*32+4,v[1]*32+v[3]*32-8,v[2]*32-8,10,'rgba(8,8,10,0.35)');
  }
  // 血拖痕（喂食点）
  for(const c of [[39,26],[65,51],[41,57]]){
    for(let i=0;i<9;i++){
      const rng=l5Rng(c[0]*31+c[1]*7+i*11);
      P2(c[0]*32+4+rng()*20,c[1]*32+6+rng()*22,2+rng()*5,1+rng()*2,'rgba(90,20,18,0.4)');
    }
  }
  // 收容点地面喷涂
  P2(86*32,23*32+2,4*32,20,'rgba(60,110,80,0.18)');
  P2(86*32,23*32+2,4*32,2,'rgba(200,230,210,0.25)');
}

/* ==================== 地图 ==================== */
function buildTownMap(){
  const A=L5T;
  const set=(tx,ty,v)=>{if(tx>=0&&ty>=0&&tx<MW&&ty<MH)MAP.tiles[ty*MW+tx]=v;};
  const fill=(x0,y0,x1,y1,v)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)set(x,y,v);};
  STRUCTS=[];
  L5S.zoms=[]; L5S.zomSpawns=[]; L5S.noises=[]; L5S.rings=[]; L5S.lamps=[];
  L5S.gateOpen=false; L5S.holdE=0; L5S.eEdge=false; L5S.fEdge=false;
  L5S.drops=0; L5S.knocked=0; L5S.grabber=null;
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=A.BD;
  // 街道带
  fill(3,9,93,58,A.AS);
  fill(3,24,93,27,A.SW);
  fill(3,40,93,43,A.SW);
  fill(3,53,67,58,A.AL);
  // 北侧建筑
  for(const b of L5_BUILDINGS){
    if(b.side==='n') fill(b.tx,b.ty,b.tx+b.tw-1,b.ty+b.th-1,A.BD);
  }
  for(const b of L5_BUILDINGS){
    if(b.side==='s') fill(b.tx,b.ty,b.tx+b.tw-1,b.ty+b.th-1,A.BD);
  }
  // 建筑之间的小巷
  fill(21,9,22,23,A.AL);
  fill(36,9,37,23,A.AL);
  fill(51,9,52,23,A.AL);
  fill(68,9,69,23,A.AL);
  fill(84,9,84,23,A.SW);
  fill(20,44,21,52,A.AL);
  fill(34,44,35,52,A.AL);
  fill(49,44,50,52,A.AL);
  fill(65,44,67,52,A.AL);
  // 施工场地与围挡
  fill(74,9,83,43,A.YD);
  fill(74,24,83,27,A.YD);
  fill(74,40,83,43,A.YD);
  fill(72,24,73,43,A.FN);
  fill(72,33,73,34,A.GT);
  fill(72,30,73,30,A.FN);
  // 场地里的碎石
  fill(75,20,76,21,A.RB);
  fill(82,15,83,16,A.RB);
  fill(76,37,77,38,A.RB);
  fill(82,41,83,42,A.RB);
  // 街道上的碎石带（迫使绕人行道）
  fill(38,28,43,39,A.RB);
  fill(39,40,42,41,A.RB);
  // 花坛
  fill(21,25,21,26,A.PL);
  fill(47,25,47,26,A.PL);
  fill(67,41,67,42,A.PL);
  fill(56,41,56,42,A.PL);
  // 车辆
  const veh=(x0,y0,x1,y1)=>fill(x0,y0,x1,y1,A.VEH);
  veh(6,29,11,33);   // 救护车
  veh(14,29,15,32);  // 出租车
  veh(28,37,32,39);  // 卡车
  veh(48,36,51,37);  // 横向废车
  veh(53,28,59,30);  // 公交车
  veh(66,29,67,32);  // 纵向废车
  veh(33,29,34,32);  // 警车
  // 场地料箱
  fill(74,11,78,12,A.CR);
  fill(80,9,84,10,A.CR);
  fill(76,41,80,42,A.CR);
  fill(81,38,82,39,A.CR);
  // 目标帐前的诊所地面
  fill(85,24,90,26,A.CL);
  // 远端树线/边缘由 BD 保持
  // 场景结构
  for(const b of L5_BUILDINGS){
    STRUCTS.push({type:'l5bld',key:b.key,x:b.tx*32,y:b.ty*32,w:b.tw*32,h:b.th*32,
      roadSide:b.side==='n'?'s':'n'});
  }
  STRUCTS.push({type:'l5veh',kind:'amb',x:6*32,y:29*32-8,w:192,h:168});
  STRUCTS.push({type:'l5veh',kind:'taxi',x:14*32,y:29*32,w:64,h:128});
  STRUCTS.push({type:'l5veh',kind:'truck',x:28*32,y:37*32,w:160,h:96});
  STRUCTS.push({type:'l5veh',kind:'wreckH',x:48*32,y:36*32,w:128,h:64});
  STRUCTS.push({type:'l5veh',kind:'bus',x:53*32,y:28*32,w:224,h:96});
  STRUCTS.push({type:'l5veh',kind:'wreckV',x:66*32,y:29*32,w:64,h:128});
  STRUCTS.push({type:'l5veh',kind:'police',x:33*32,y:29*32,w:64,h:128});
  STRUCTS.push({type:'l5tent',x:85*32,y:22*32,w:192,h:112});
  STRUCTS.push({type:'l5gate',x:72*32,y:33*32-32,w:64,h:96});
  STRUCTS.push({type:'l5ladder',x:72*32-25,y:30*32-42,w:26,h:86});
  STRUCTS.push({type:'l5kiosk',x:81*32,y:38*32,w:48,h:64});
  STRUCTS.push({type:'l5cont',kind:'contA',x:74*32,y:11*32,w:160,h:64});
  STRUCTS.push({type:'l5cont',kind:'contB',x:80*32,y:9*32,w:160,h:64});
  STRUCTS.push({type:'l5cont',kind:'contA',x:76*32,y:41*32,w:160,h:64});
  for(const d of [[61,42,'dump'],[35,25,'dump'],[8,42,'dump']]){
    STRUCTS.push({type:'l5dump',x:d[0]*32,y:d[1]*32,w:48,h:40});
  }
  for(const p of [[52,42],[58,23]]){
    STRUCTS.push({type:'l5pump',x:p[0]*32,y:p[1]*32,w:32,h:56});
  }
  for(const l of [[12,26],[26,26],[44,26],[60,26],[70,26],[84,26],[12,41],[30,41],[46,41],[62,41],[84,41]]){
    STRUCTS.push({type:'l5lamp',x:l[0]*32,y:l[1]*32-80,w:16,h:112});
    L5S.lamps.push({x:l[0]*32+8,y:l[1]*32+4});
  }
  // 位置
  PLAYER_SPAWN={x:9*32+16,y:35*32+16};
  L5S.spawnX=PLAYER_SPAWN.x; L5S.spawnY=PLAYER_SPAWN.y;
  L5S.goal={x:88*32+16,y:27*32+16};
  L5S.control={x:81*32+16,y:40*32+16};
  L5S.ladder={x:72*32,y:31*32+16,wx:71*32+16,ex:74*32+16};
  L5S.spawnsDef=L5_ZOMBIES;
}

/* ==================== 道具 ==================== */
function townProps(){
  const out=[];
  const box={type:'cooler',x:PLAYER_SPAWN.x,y:PLAYER_SPAWN.y,phase:0,held:true};
  L5S.box=box; out.push(box);
  // 尸体（喂食点）
  out.push({type:'corpse',x:39*32+18,y:26*32+8,phase:1,rot:0.4});
  out.push({type:'corpse',x:65*32+10,y:50*32+16,phase:2,rot:-0.7});
  out.push({type:'corpse',x:41*32+22,y:57*32+6,phase:3,rot:1.8});
  // 街边杂物
  out.push({type:'cone',x:70*32+22,y:31*32+16,phase:0});
  out.push({type:'cone',x:71*32+4,y:32*32+10,phase:1.4});
  out.push({type:'cone',x:74*32+8,y:35*32+20,phase:2.6});
  out.push({type:'bag',x:37*32+8,y:25*32+18,phase:0.4});
  out.push({type:'bag',x:38*32+2,y:26*32+6,phase:1.7});
  out.push({type:'bag',x:64*32+18,y:42*32+4,phase:2.9});
  out.push({type:'barrel',x:12*32+18,y:27*32+16,phase:0});
  out.push({type:'barrel',x:63*32+6,y:42*32+12,phase:1.1});
  return out;
}

function townReset(){
  L5END.active=false; L5END.ended=false; L5END.titleOn=false; L5END.i=-1;
  if(typeof l6IntroReset==='function') l6IntroReset();
  L5S.gateOpen=false; L5S.holdE=0;
  L5S.eEdge=false; L5S.fEdge=false; L5S.climbT=0;
  L5S.grenadeDropT=0; L5S.blasts=[]; L5S.gibs=[]; L5S.stains=[]; L5S.scorches=[];
  L5S.grenade={state:'none',x:0,y:0,held:false,pr:null}; L5S.grenadeProp=null;
  player.grenadeHeld=false;
  L5S.noises=[]; L5S.rings=[]; L5S.nearest=9999; L5S.grabber=null;
  L5S.drops=0; L5S.knocked=0; L5S.flow=null; L5S.flowT=0;
  L5S.seenLadder=false; L5S.seenControl=false; L5S.openedAt=0;
  if(L5S.box){ L5S.box.held=true; L5S.box.x=PLAYER_SPAWN.x; L5S.box.y=PLAYER_SPAWN.y; }
  player.carrying=true;
  player.panHeld=false; player.aiming=false;
  player.shoeT=0; player.shield=false; player.shieldT=0;
  player.slowT=0;
  // 关死大门
  for(let x=72;x<=73;x++)for(let y=33;y<=34;y++) MAP.tiles[y*MW+x]=L5T.GT;
  if(typeof buildMapCanvas==='function') buildMapCanvas();
  // 丧尸
  L5S.zoms=[];
  for(const d of (L5S.spawnsDef||L5_ZOMBIES)){
    L5S.zoms.push(l5MakeZombie(d.tx*32+16,d.ty*32+16,d));
  }
}

function l5MakeZombie(x,y,d){
  return {x,y,dir:0,facing:d.face==='up'?-Math.PI/2:Math.PI/2,
    frame:0,animT:Math.random()*3,v:d.v|0,runner:!!d.runner,
    spd:d.runner?58.8:42,r:8,box:{w:12,h:8},
    state:d.feed?'feed':'idle',alert:false,path:null,pathI:0,repathT:0,
    invest:null,investT:0,koT:0,hitFlash:0,lostT:0,moving:false,feedT:Math.random()*2,
    idleT:1+Math.random()*3,turnT:0,lure:false,gibbed:false};
}

/* ==================== 交互：保温箱 / 梯子 / 控制器 ==================== */
function l5DropBox(){
  const p=player;
  if(!p.carrying) return false;
  let bx=p.x, by=p.y+2;
  if(isSolidTile((bx/32)|0,(by/32)|0)){ by=p.y-6; }
  if(isSolidTile((bx/32)|0,(by/32)|0)){ bx=p.x-10; by=p.y; }
  p.carrying=false; p.aiming=false;
  const box=L5S.box;
  box.held=false; box.x=bx; box.y=by;
  L5S.drops++;
  sfx('pickup',{vol:0.45});
  spawnParticles(bx,by-6,{n:6,cols:['#cfd6d8','#8a9295'],spd:26,life:0.35,size:2,grav:90});
  flashMsg='保温箱放下了 · 空手才能爬梯子或投锅'; flashT=1.5;
  return true;
}
function l5PickupBox(){
  const p=player, box=L5S.box;
  if(!box||box.held||p.carrying) return false;
  if(dist(p.x,p.y,box.x,box.y)>34) return false;
  if(isSolidTile((p.x/32)|0,(p.y/32)|0)) return false;
  box.held=true; p.carrying=true; p.aiming=false;
  sfx('pickup',{vol:0.7});
  spawnParticles(p.x,p.y-18,{n:6,cols:['#cfd6d8','#ffffff'],spd:30,life:0.4,size:2});
  flashMsg='保温箱抱稳了'; flashT=0.9;
  return true;
}
function l5NearLadder(){
  const l=L5S.ladder;
  return Math.abs(player.y-l.y)<50 && player.x>71*32 && player.x<75*32;
}
function l5TryClimb(){
  const l=L5S.ladder;
  if(!l5NearLadder()) return;
  if(player.carrying){
    flashMsg='抱着保温箱爬不了梯子——先按 E 放下'; flashT=1.8;
    sfx('ui',{vol:0.35});
    return;
  }
  if(L5S.climbT>0) return;
  const west=player.x<l.x;
  player.x=west?l.ex:l.wx; player.y=l.y;
  player.facing=west?0:Math.PI;
  L5S.climbT=0.5;
  sfx('rustle',{vol:0.75}); sfx('footstep',{vol:0.55}); GAME.shake=3;
  spawnParticles(player.x,player.y-10,{n:12,cols:['#8a8271','#5a5446','#9ad6ff'],spd:50,life:0.4,size:2,grav:130});
  flashMsg=west?'爬上梯子，翻过墙了':'爬上梯子，回到墙这边'; flashT=1.1;
}
function l5NearControl(){
  return dist(player.x,player.y,L5S.control.x,L5S.control.y)<46;
}
function l5OpenGate(){
  if(L5S.gateOpen) return;
  L5S.gateOpen=true; L5S.openedAt=GAME.elapsed; L5S.holdE=0;
  for(let x=72;x<=73;x++)for(let y=33;y<=34;y++) MAP.tiles[y*MW+x]=L5T.GTO;
  if(mapCanvas){
    const g=mapCanvas.getContext('2d');
    for(let x=72;x<=73;x++)for(let y=33;y<=34;y++){
      g.save(); g.translate(x*32,y*32); l5TileDraw(g,x,y,L5T.GTO); g.restore();
    }
  }
  sfx('bang',{vol:0.85}); sfx('rev',{vol:0.55}); sfx('doorcreak',{vol:0.7});
  GAME.shake=7;
  spawnParticles(73*32,33*32,{n:28,cols:['#7a7468','#4a4a48','#b09a3a','#cfd6d8'],spd:84,life:0.7,size:2,grav:180});
  flashMsg='墙开了——所有丧尸都朝墙这边涌来了！'; flashT=2.4;
  l5MakeNoise(73*32,34*32,760,6);
  l5LureAllToWall();
  L5S.grenadeDropT=0.9; L5S.grenade.state='wait';
}
function l5LureAllToWall(){
  const gx=73*32+16, gy=34*32+16;
  for(const z of L5S.zoms){
    if(z.koT>0||z.state==='hold') continue;
    const side=z.x>gx?1:-1;
    const tx=clamp(gx+side*(50+Math.random()*90),42,MW*32-42);
    const ty=clamp(gy+(Math.random()-0.5)*9*32,27*32,41*32);
    z.invest={x:tx,y:ty,t:9999};
    z.investT=9999;
    z.alert=false; z.path=null; z.repathT=0; z.lostT=0; z.lure=true;
    z.state='investigate';
  }
  sfx('growl',{vol:0.85}); sfx('growl',{vol:0.6,pan:-0.5});
}
function l5MakeNoise(x,y,r,dur){
  L5S.noises.push({x,y,r,t:dur,max:dur});
  for(const z of L5S.zoms){
    if(z.koT>0||z.state==='chase') continue;
    if(dist(z.x,z.y,x,y)>r) continue;
    z.invest={x,y,t:dur+1.5};
    z.investT=dur+1.5;
    z.alert=false;
    z.state='investigate';
    z.path=null; z.repathT=0;
  }
}
function townPanLand(pr){
  if(pr.kind==='grenade'){ l5GrenadeBoom(pr.x,pr.y); return; }
  l5MakeNoise(pr.x,pr.y,330,4.2);
  L5S.rings.push({x:pr.x,y:pr.y,t:0,max:0.6});
}
function townPanHit(pr){
  // 手榴弹只有真的碰到丧尸才起爆；否则让它像锅一样飞出去（落地/引信由别处处理）
  if(pr.kind==='grenade'){
    for(const z of L5S.zoms){
      if(z.koT>0||z.gibbed) continue;
      if(dist(pr.x,pr.y,z.x,z.y-20)>28) continue;
      l5GrenadeBoom(pr.x,pr.y);
      return true;
    }
    return false;
  }
  for(const z of L5S.zoms){
    if(z.koT>0) continue;
    if(dist(pr.x,pr.y,z.x,z.y-20)>28) continue;
    z.koT=3.6; z.state='ko'; z.alert=false; z.invest=null;
    GAME.stats.pansHit++; L5S.knocked++;
    sfx('panhit',{vol:0.9,pan:panFor(z)});
    GAME.hitstop=0.05; GAME.shake=5;
    spawnParticles(z.x,z.y-26,{n:12,cols:['#ffffff','#b9bec4','#5e1412'],spd:90,life:0.45,size:2,grav:170});
    return true;
  }
  return false;
}
/* ==================== 手榴弹 ==================== */
function l5GrenadeSpot(){
  const offs=[[0,0],[54,0],[0,-26],[-54,0],[0,26],[54,26],[-54,26]];
  for(const o of offs){
    const x=L5S.control.x-30+o[0], y=L5S.control.y+10+o[1];
    if(!isSolidTile((x/32)|0,(y/32)|0)) return {x,y};
  }
  return {x:L5S.control.x-30,y:L5S.control.y+10};
}
function l5DropGrenade(){
  const g=L5S.grenade;
  if(!g||g.state==='boom') return;
  const spot=l5GrenadeSpot();
  g.x=spot.x; g.y=spot.y; g.state='ground'; g.held=false;
  const prop={type:'grenade',x:g.x,y:g.y,phase:0};
  L5S.grenadeProp=prop; props.push(prop);
  sfx('panclink',{vol:0.7}); sfx('rustle',{vol:0.4});
  spawnParticles(g.x,g.y-6,{n:8,cols:['#ffd27a','#cfd6d8'],spd:30,life:0.4,size:2,grav:90});
  flashMsg='控制箱旁掉下一颗手榴弹 · 走过去捡'; flashT=2.2;
}
function l5PickupGrenade(){
  const g=L5S.grenade;
  if(!g||g.state!=='ground') return;
  g.state='held'; g.held=true;
  if(L5S.grenadeProp){
    const i=props.indexOf(L5S.grenadeProp);
    if(i>=0) props.splice(i,1);
    L5S.grenadeProp=null;
  }
  player.panHeld=true; player.grenadeHeld=true; player.aiming=false;
  sfx('pickup',{vol:0.85});
  spawnParticles(player.x,player.y-18,{n:6,cols:['#ffd27a','#ffffff'],spd:30,life:0.4,size:2});
  flashMsg='手榴弹到手 · 左键瞄准，松开投掷'; flashT=2;
}
function townCustomThrow(){
  const g=L5S.grenade;
  if(!g||g.state!=='held'||!g.held||player.carrying) return false;
  player.panHeld=false; player.aiming=false;
  g.held=false; g.state='flying';
  const a=player.facing;
  const pr={kind:'grenade',x:player.x+Math.cos(a)*14,y:player.y-14+Math.sin(a)*14,
    vx:Math.cos(a)*300,vy:Math.sin(a)*300,life:1.5,spin:0,fuse:0.9};
  g.pr=pr; projectiles.push(pr);
  player.grenadeHeld=false;
  sfx('throw',{vol:0.75});
  return true;
}
function l5SpawnGibs(z){
  L5S.stains.push({x:z.x+(Math.random()-0.5)*10,y:z.y+2,r:12+Math.random()*8,rot:Math.random()*6.28});
  const cols=['#8a2020','#5e1412','#a8564a','#d0b090','#4a3a34','#2a2422','#9aa878','#6e6e5a'];
  for(let i=0;i<13;i++){
    const a=Math.random()*Math.PI*2, sp=45+Math.random()*125;
    L5S.gibs.push({
      x:z.x+(Math.random()-0.5)*10, y:z.y+(Math.random()-0.5)*6,
      vx:Math.cos(a)*sp, vy:Math.sin(a)*sp*0.55,
      h:10+Math.random()*22, vh:70+Math.random()*150,
      rot:Math.random()*6.28, vr:(Math.random()-0.5)*11,
      s:1.5+Math.random()*2.6,
      col:cols[(Math.random()*cols.length)|0],
      bone:Math.random()<0.22
    });
  }
  if(L5S.gibs.length>500) L5S.gibs.splice(0,L5S.gibs.length-500);
}
function l5GrenadeBoom(x,y){
  const g=L5S.grenade;
  if(!g||g.state==='boom') return;
  g.state='boom'; g.held=false; g.pr=null;
  if(player) player.grenadeHeld=false;
  L5S.blasts.push({x,y,t:0,max:0.6});
  L5S.scorches.push({x,y,r:22+Math.random()*8,rot:Math.random()*6.28});
  let kills=0;
  for(const z of L5S.zoms){
    if(z.koT>0||z.state==='hold'||z.gibbed) continue;
    if(Math.abs(z.x-x)>L5_GREN_A||Math.abs(z.y-10-y)>L5_GREN_A) continue;
    z.koT=1e9; z.state='ko'; z.alert=false; z.invest=null; z.investT=0;
    z.path=null; z.moving=false; z.lure=false; z.gibbed=true;
    l5SpawnGibs(z);
    kills++; L5S.knocked++;
  }
  spawnParticles(x,y-8,{n:34,cols:['#ffe27a','#ff9a3a','#ff5a2a','#4a4a4c','#8a8a8e','#5e1412'],spd:170,life:0.7,size:2,grav:90});
  sfx('boom',{vol:1}); GAME.shake=12; GAME.hitstop=0.07;
  l5MakeNoise(x,y,560,5);
  flashMsg=kills>0?'轰——！尸群炸成了一地碎块':'轰——！手榴弹炸开了'; flashT=1.6;
}
function l5Catch(z){
  if(GAME.state!=='PLAY') return;
  if(player.shield){
    player.shield=false; player.shieldT=0.5; GAME.stats.shields++;
    z.koT=2.6; z.state='ko'; z.alert=false; z.invest=null;
    const a=Math.atan2(z.y-player.y,z.x-player.x);
    for(let k=0;k<36;k+=4) moveWithCollision(z,Math.cos(a)*4,Math.sin(a)*4);
    sfx('shieldbreak',{vol:0.95}); GAME.shake=6;
    spawnParticles(player.x,player.y-16,{n:14,cols:['#ff9ec7','#ffffff','#ffd6e8'],spd:100,life:0.5,size:2});
    flashMsg='糖纸替你挡了一下——快跑！'; flashT=1.5;
    return;
  }
  GAME.state='FAIL'; GAME.failT=0; GAME.shake=7;
  player.caught=true; player.torn=false; player.aiming=false; GAME.gore=null;
  z.state='hold'; z.holdT=0; z.alert=true;
  L5S.grabber=z;
  sfx('catch',{vol:1});
  spawnParticles(player.x,player.y-12,{n:10,cols:[COL.blood,COL.bloodD,'#8a2020'],spd:60,life:0.6,size:2,grav:120});
  flashMsg='被抓住了……'; flashT=2;
}

/* ==================== 丧尸 AI ==================== */
const L5DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
function l5BuildFlow(){
  if(!L5S.flow) L5S.flow=new Int16Array(MW*MH);
  const f=L5S.flow; f.fill(32000);
  const sx=clamp((player.x/32)|0,0,MW-1), sy=clamp((player.y/32)|0,0,MH-1);
  if(isSolidTile(sx,sy)) return;
  const q=[sy*MW+sx]; f[q[0]]=0;
  let head=0;
  while(head<q.length){
    const k=q[head++], x=k%MW, y=(k/MW)|0, d=f[k]+1;
    for(const o of L5DIRS){
      const nx=x+o[0], ny=y+o[1];
      if(nx<0||ny<0||nx>=MW||ny>=MH) continue;
      const nk=ny*MW+nx;
      if(f[nk]<=d) continue;
      if(isSolidTile(nx,ny)) continue;
      f[nk]=d; q.push(nk);
    }
  }
}
function l5FlowNext(x,y){
  if(!L5S.flow) l5BuildFlow();
  const f=L5S.flow;
  if(!f) return null;
  const here=f[y*MW+x];
  let best=null,bd=here;
  for(const o of L5DIRS){
    const nx=x+o[0], ny=y+o[1];
    if(nx<0||ny<0||nx>=MW||ny>=MH) continue;
    const v=f[ny*MW+nx];
    if(v<bd){ bd=v; best=[nx,ny]; }
  }
  return best;
}
function l5ZombieUpdate(z,dt){
  z.animT+=dt;
  if(z.hitFlash>0) z.hitFlash-=dt;
  if(z.koT>0){
    z.koT-=dt; z.moving=false;
    if(z.koT<=0){ z.state='chase'; z.alert=true; z.path=null; }
    return;
  }
  if(z.state==='hold'){ z.moving=false; z.holdT=(z.holdT||0)+dt; return; }
  if(GAME.state!=='PLAY'||player.caught){ z.moving=false; return; }
  const p=player;
  const d=dist(z.x,z.y,p.x,p.y);
  if(d<L5S.nearest) L5S.nearest=d;
  // 感知：近距离必然发现，中距离需要视线与朝向；静步时看不见也听不见
  const sneak=!!p.sneak;
  if(!sneak){
    if(d<58) z.alert=true;
    else if(d<200&&hasLOS(z.x,z.y-16,p.x,p.y-12)){
      const a=Math.atan2(p.y-z.y,p.x-z.x);
      if(Math.abs(angDiff(a,z.facing))<1.02) z.alert=true;
    }
  }else if(d<24){ z.alert=true; }
  if(z.alert&&sneak&&d>=24){
    z.lostT+=dt;
    if(z.lostT>0.9||d>420){
      z.alert=false; z.lostT=0; z.invest=null;
      if(z.state==='chase'){ z.state='idle'; z.path=null; z.idleT=1.4; }
    }
  }else if(z.alert){
    z.lostT=0;
    if(z.state!=='chase'){ z.state='chase'; z.path=null; }
  }else if(z.state==='chase'){
    z.lostT+=dt;
    if(z.lostT>4.5||d>520){ z.state='idle'; z.path=null; z.idleT=1.5; }
  }
  if(z.state==='feed'){
    z.feedT+=dt; z.moving=false;
    if(d<130||z.invest){ z.state=z.invest?'investigate':'idle'; z.feedT=0; z.idleT=1.2; }
    return;
  }
  if(z.invest&&!z.alert){
    z.investT-=dt;
    const di=dist(z.x,z.y,z.invest.x,z.invest.y);
    if(di<24||z.investT<=0){
      z.invest=null; z.lure=false;
      z.state='idle'; z.idleT=1.2+Math.random()*2;
    }else{
      const isp=z.lure?z.spd*1.05:z.spd*0.9;
      if(!z.path||z.repathT<=0){
        z.path=aStar((z.x/32)|0,(z.y/32)|0,(z.invest.x/32)|0,(z.invest.y/32)|0);
        z.pathI=1; z.repathT=0.8;
      }
      if(z.path&&z.pathI<z.path.length){
        const n=z.path[z.pathI];
        z.moving=moveToward(z,n[0]*32+16,n[1]*32+16,isp,dt);
        if(dist(z.x,z.y,n[0]*32+16,n[1]*32+16)<12) z.pathI++;
      }else{
        z.moving=moveToward(z,z.invest.x,z.invest.y,isp,dt);
      }
      z.repathT-=dt;
      if(d<18){ l5Catch(z); return; }
      return;
    }
  }
  if(z.alert){
    if(d<17){ l5Catch(z); return; }
    const spd=z.spd;
    const tx=clamp((z.x/32)|0,0,MW-1), ty=clamp((z.y/32)|0,0,MH-1);
    const n=l5FlowNext(tx,ty);
    if(n) z.moving=moveToward(z,n[0]*32+16,n[1]*32+16,spd,dt);
    else z.moving=moveToward(z,p.x,p.y,spd,dt);
    if(d<44) z.facing=Math.atan2(p.y-z.y,p.x-z.x);
    if(z.moving&&Math.random()<0.12){
      spawnParticles(z.x+(Math.random()-0.5)*10,z.y+1,{n:1,cols:['#3a4046','#4a5058'],spd:12,life:0.28,size:1,grav:90});
    }
    if(d<18){ l5Catch(z); return; }
    return;
  }
  // 待机徘徊
  z.idleT-=dt;
  if(z.idleT<=0){ z.idleT=2+Math.random()*3; z.facing=Math.random()*Math.PI*2; }
  if(Math.random()<0.55){
    const sp=z.spd*0.2;
    const ox=z.x, oy=z.y;
    moveWithCollision(z,Math.cos(z.facing)*sp*dt,Math.sin(z.facing)*sp*dt);
    z.moving=(Math.abs(z.x-ox)+Math.abs(z.y-oy))>0.02;
    if(!z.moving) z.idleT=0.25;
  }else z.moving=false;
}

/* ==================== 关卡更新 ==================== */
function townUpdate(dt){
  L5S.climbT=Math.max(0,L5S.climbT-dt);
  for(let i=L5S.rings.length-1;i>=0;i--){ const r=L5S.rings[i]; r.t+=dt; if(r.t>r.max) L5S.rings.splice(i,1); }
  for(let i=L5S.noises.length-1;i>=0;i--){ const n=L5S.noises[i]; n.t-=dt; if(n.t<=0) L5S.noises.splice(i,1); }
  for(let i=L5S.blasts.length-1;i>=0;i--){ const b=L5S.blasts[i]; b.t+=dt; if(b.t>b.max) L5S.blasts.splice(i,1); }
  for(const gb of L5S.gibs){
    if(gb.h>0||gb.vh>0){
      gb.x+=gb.vx*dt; gb.y+=gb.vy*dt;
      gb.h+=gb.vh*dt; gb.vh-=520*dt; gb.rot+=gb.vr*dt;
      if(gb.h<=0){ gb.h=0; gb.vh=0; gb.vx=0; gb.vy=0; }
    }
  }
  if(GAME.state!=='PLAY') return;
  const p=player;
  if(p.carrying&&p.aiming) p.aiming=false;
  // E：控制器长按开墙 / 放下、抱起保温箱
  const e=!!keys['e'];
  const nearCtl=!L5S.gateOpen&&!p.carrying&&l5NearControl();
  if(e&&nearCtl){
    L5S.eEdge=true;
    L5S.holdE+=dt;
    if(L5S.holdE>=1.2) l5OpenGate();
  }else{
    L5S.holdE=Math.max(0,L5S.holdE-dt*3);
    if(e&&!L5S.eEdge){
      L5S.eEdge=true;
      if(p.carrying) l5DropBox();
      else if(L5S.box&&!L5S.box.held&&dist(p.x,p.y,L5S.box.x,L5S.box.y)<34) l5PickupBox();
    }else if(!e) L5S.eEdge=false;
  }
  // F：靠近梯子攀爬
  const f=!!keys['f'];
  if(f&&!L5S.fEdge){
    L5S.fEdge=true;
    if(l5NearLadder()) l5TryClimb();
  }
  if(!f) L5S.fEdge=false;
  // 手榴弹：开门后落地 → 拾取 → 投掷 → 引信爆炸
  const gr=L5S.grenade;
  if(gr&&gr.state==='wait'){
    L5S.grenadeDropT-=dt;
    if(L5S.grenadeDropT<=0) l5DropGrenade();
  }
  if(gr&&gr.state==='ground'&&!p.carrying&&dist(p.x,p.y,gr.x,gr.y)<22) l5PickupGrenade();
  if(gr&&gr.state==='flying'&&gr.pr){
    gr.pr.fuse-=dt;
    if(gr.pr.fuse<=0){
      const pr=gr.pr;
      l5GrenadeBoom(pr.x,pr.y);
      const gi=projectiles.indexOf(pr);
      if(gi>=0) projectiles.splice(gi,1);
    }
  }
  // 进度提示
  if(!L5S.seenLadder&&p.x>66*32&&p.x<72*32&&!L5S.gateOpen){
    L5S.seenLadder=true;
    flashMsg='围挡封死了路——墙边有架梯子'; flashT=2.2;
    thinkSay(p.carrying?'抱着箱子爬不了梯子，先按 E 把箱子放下。':'靠近梯子按 F 爬过去。',4.6);
  }
  if(!L5S.gateOpen&&p.x>74*32&&!L5S.seenControl){
    L5S.seenControl=true;
    thinkSay('控制器应该在工地里……长按 E 把墙打开。',4.2);
  }
  if(!p.carrying&&L5S.box&&!L5S.box.held&&dist(p.x,p.y,L5S.box.x,L5S.box.y)>260&&GAME.elapsed-(L5S.hintCd||0)>8){
    L5S.hintCd=GAME.elapsed;
    flashMsg=L5S.gateOpen?'保温箱还落在墙那边':'保温箱还落在后面'; flashT=1.2;
  }
  if(p.carrying&&dist(p.x,p.y,L5S.goal.x,L5S.goal.y)<70&&GAME.elapsed-(L5S.hintCd||0)>6){
    L5S.hintCd=GAME.elapsed;
    flashMsg='把保温箱送进诊所！'; flashT=1.2;
  }
}
function townEnemies(dt){
  L5S.nearest=9999;
  const chasing=L5S.zoms.some(z=>z.alert&&z.koT<=0&&z.state!=='hold');
  L5S.flowT-=dt;
  if(chasing&&L5S.flowT<=0){ L5S.flowT=0.28; l5BuildFlow(); }
  for(const z of L5S.zoms){
    l5ZombieUpdate(z,dt);
    if(GAME.state!=='PLAY') break;
    if(z.koT<=0&&z.state!=='hold'){
      const d=dist(z.x,z.y,player.x,player.y);
      if(d<L5S.nearest) L5S.nearest=d;
    }
  }
  if(GAME.state==='PLAY'&&L5S.nearest<430&&Math.random()<0.012){
    sfx('growl',{vol:clamp(0.3-L5S.nearest/1900,0.04,0.3)});
  }
}
function townGoalDone(){
  return !!(player.carrying&&L5S.box&&L5S.box.held&&
    dist(player.x,player.y,L5S.goal.x,L5S.goal.y)<44);
}
function townPlayerMul(){ return player.carrying?0.72:1; }
function townDangerDist(){ return L5S.nearest; }
function townLightRadius(){ return 208; }
function townDarkAlpha(){ return 0.32; }

/* ==================== 绘制 ==================== */
function l5DrawStruct(s){
  switch(s.type){
    case 'l5bld':{
      const a=ART.l5.bld[s.key];
      if(a) ctx.drawImage(a,s.x,s.y);
      if(s.key==='clinic'){
        const pu=0.55+0.25*Math.sin(GAME.time*3.1);
        ctx.globalAlpha=pu; ctx.fillStyle='#ff6a5a';
        ctx.fillRect(s.x+s.w/2-7,s.y+70,14,4);
        ctx.fillRect(s.x+s.w/2-2,s.y+65,4,14);
        ctx.globalAlpha=1;
      }
      break;}
    case 'l5veh':{
      const a=ART.l5[s.kind];
      if(a) ctx.drawImage(a,s.x,s.y);
      break;}
    case 'l5tent':
      ctx.drawImage(ART.l5.tent,s.x,s.y);
      break;
    case 'l5gate':{
      if(L5S.gateOpen){
        const k=clamp((GAME.elapsed-L5S.openedAt)/0.6,0,1);
        ctx.globalAlpha=0.92;
        ctx.save();
        ctx.beginPath(); ctx.rect(s.x,s.y+32,64,64); ctx.clip();
        ctx.drawImage(ART.l5.gate,s.x,s.y-96*k);
        ctx.restore();
        // 卷起的帘片停在门楣
        ctx.drawImage(ART.l5.gate,0,0,64,16,s.x,s.y+16,64,16);
        ctx.globalAlpha=1;
        ctx.fillStyle='#3f8a4a';
        ctx.fillRect(s.x+10,s.y+8,4,4); ctx.fillRect(s.x+50,s.y+8,4,4);
        ctx.fillStyle='#2a2d30'; ctx.fillRect(s.x,s.y+90,64,6);
      }else{
        ctx.drawImage(ART.l5.gate,s.x,s.y);
        ctx.globalAlpha=0.5+0.4*Math.sin(GAME.time*4);
        ctx.fillStyle='#ffb04a'; ctx.fillRect(s.x+12,s.y+2,4,4);
        ctx.globalAlpha=1;
      }
      break;}
    case 'l5ladder':
      ctx.drawImage(ART.l5.ladder,s.x,s.y);
      break;
    case 'l5kiosk':
      ctx.drawImage(ART.l5.kiosk,s.x+8,s.y);
      if(!L5S.gateOpen){
        ctx.globalAlpha=0.45+0.45*Math.sin(GAME.time*5);
        ctx.fillStyle='#ff6a4a'; ctx.fillRect(s.x+22,s.y-4,4,4);
        ctx.globalAlpha=1;
      }
      break;
    case 'l5cont':{
      const a=ART.l5[s.kind];
      if(a) ctx.drawImage(a,s.x,s.y);
      break;}
    case 'l5dump':
      ctx.drawImage(ART.l5.dump,s.x,s.y);
      break;
    case 'l5pump':
      ctx.drawImage(ART.l5.pump,s.x,s.y);
      break;
    case 'l5lamp':{
      ctx.drawImage(ART.l5.lamp,s.x,s.y);
      const idx=L5S.lamps.findIndex(l=>Math.abs(l.x-(s.x+8))<2&&Math.abs(l.y-s.y)>60);
      const fl=(idx>=0&&idx%3===1)?(0.35+0.5*Math.abs(Math.sin(GAME.time*7+idx))):1;
      ctx.globalAlpha=fl*0.85; ctx.fillStyle='#ffe2a8';
      ctx.fillRect(s.x+4,s.y+6,8,3);
      ctx.globalAlpha=1;
      break;}
    default: break;
  }
}

function l5DrawProp(pr){
  if(pr.type==='grenade'){ l5DrawGrenadeProp(pr); return true; }
  if(pr.type==='cooler'){
    if(pr.held) return true;
    const bob=Math.sin(GAME.time*2.4+pr.phase)*1.2;
    shadow(pr.x,pr.y-1,10);
    ctx.globalAlpha=0.28; ctx.fillStyle='#9ad6ff'; ctx.fillRect(pr.x-16,pr.y-24,32,28); ctx.globalAlpha=1;
    ctx.drawImage(ART.l5.cooler,pr.x-14,pr.y-20+bob);
    if(Math.sin(GAME.time*3.4)>0.55){ ctx.fillStyle='#dff2ff'; ctx.fillRect(pr.x+8,pr.y-24+bob,2,2); }
    return true;
  }
  if(pr.type==='corpse'){
    const x=pr.x, y=pr.y;
    ctx.globalAlpha=0.42; ctx.fillStyle='#4a0e0e';
    ctx.beginPath(); ctx.ellipse(x,y+1,22,8,pr.rot*0.2,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    ctx.save(); ctx.translate(x,y-2); ctx.rotate(pr.rot*0.25);
    P(ctx,-16,-6,18,10,'#3a3030'); P(ctx,0,-5,14,9,'#2e2727');
    P(ctx,-22,-2,8,6,'#4a3a34'); P(ctx,10,-2,8,5,'#4a3a34');
    P(ctx,-12,-9,7,7,'#5a4a42'); P(ctx,-14,-11,10,4,'#2a2422');
    ctx.fillStyle='#5e1412'; ctx.fillRect(-6,-1,12,2); ctx.fillRect(4,2,8,1);
    ctx.restore();
    return true;
  }
  if(pr.type==='cone'){
    ctx.drawImage(ART.l5.cone,pr.x-8,pr.y-20);
    return true;
  }
  if(pr.type==='bag'){
    shadow(pr.x,pr.y-1,8);
    ctx.fillStyle='#23262a'; ctx.beginPath(); ctx.ellipse(pr.x,pr.y-8,9,10,0.2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#31353a'; ctx.beginPath(); ctx.ellipse(pr.x-2,pr.y-11,6,6,-0.3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#15171a'; ctx.fillRect(pr.x-4,pr.y-19,3,3);
    return true;
  }
  if(pr.type==='barrel'){
    ctx.drawImage(ART.l5.barrel,pr.x-13,pr.y-30);
    const fl=Math.sin(GAME.time*11+pr.phase)*2;
    ctx.globalAlpha=0.9; ctx.fillStyle='#ffb04a';
    ctx.fillRect(pr.x-6,pr.y-36+fl,5,4); ctx.fillRect(pr.x+1,pr.y-34-fl,4,3);
    ctx.fillStyle='#ffe9b0'; ctx.fillRect(pr.x-4,pr.y-38+fl,3,3);
    ctx.globalAlpha=1;
    return true;
  }
  return false;
}

function l5DrawZombie(z){
  if(z.gibbed) return;
  shadow(z.x,z.y-1,10);
  const spr=ART.l4.zom[z.v%3][dirIndex(z.facing)][z.moving?((z.animT*4)|0)%2:0];
  if(z.state==='ko'&&z.koT>0){
    ctx.save(); ctx.translate(z.x,z.y-8);
    ctx.rotate(Math.sin(z.animT*0.4)*0.1+(z.v%2?1.35:-1.35));
    ctx.globalAlpha=0.9;
    ctx.drawImage(spr,-15,-30,30,42);
    ctx.restore(); ctx.globalAlpha=1;
    return;
  }
  if(z.state==='feed'){
    const bob=Math.sin(z.animT*5.5)*1.2;
    ctx.drawImage(spr,z.x-16,z.y-36+bob,32,36);
    const ex=z.x-4, ey=z.y-33+bob;
    ctx.globalAlpha=0.6+0.3*Math.sin(GAME.time*5);
    ctx.fillStyle='#dcecc4'; ctx.fillRect(ex,ey,2,2); ctx.fillRect(ex+6,ey,2,2);
    ctx.globalAlpha=1;
    return;
  }
  const bob=z.moving?Math.abs(Math.sin(z.animT*6))*1.4:0;
  ctx.drawImage(spr,z.x-15,z.y-46-bob);
  if(z.runner){
    ctx.fillStyle='#8a2a26';
    ctx.fillRect(z.x-8,z.y-40-bob,16,3);
  }
  if(z.state==='hold'){
    ctx.save(); ctx.translate(z.x-4,z.y-28);
    ctx.rotate(Math.sin(z.animT*14)*0.12);
    ctx.drawImage(spr,-15,-18,30,46);
    ctx.restore();
    return;
  }
  const ex=z.x-4, ey=z.y-42-bob;
  ctx.globalAlpha=0.55+0.3*Math.sin(GAME.time*4+z.animT);
  ctx.fillStyle=z.alert?'#ffe9b0':'#dcecc4';
  ctx.fillRect(ex,ey,2,2); ctx.fillRect(ex+6,ey,2,2);
  ctx.globalAlpha=1;
}

function l5DrawGrenadeProp(pr){
  const g=L5S.grenade;
  if(!g||g.state!=='ground') return;
  const bob=Math.sin(GAME.time*3+pr.phase)*1;
  shadow(pr.x,pr.y-1,8);
  ctx.globalAlpha=0.3+0.25*Math.sin(GAME.time*5);
  ctx.strokeStyle='#ffd27a'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.ellipse(pr.x,pr.y-1,12,5,0,0,Math.PI*2); ctx.stroke();
  ctx.globalAlpha=1;
  ctx.drawImage(ART.l5.grenade,pr.x-8,pr.y-14+bob);
}

function townUnderWorld(){
  // 爆炸焦痕
  for(const s of L5S.scorches){
    ctx.globalAlpha=0.5; ctx.fillStyle='#141210';
    ctx.beginPath(); ctx.ellipse(s.x,s.y,46,26,s.rot*0.2,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.35; ctx.fillStyle='#2a231c';
    ctx.beginPath(); ctx.ellipse(s.x+6,s.y-2,30,16,s.rot,0,Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha=1;
  // 血泊
  for(const s of L5S.stains){
    ctx.globalAlpha=0.55; ctx.fillStyle='#4a0e0e';
    ctx.beginPath(); ctx.ellipse(s.x,s.y,s.r,s.r*0.42,s.rot,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.5; ctx.fillStyle='#6e1616';
    ctx.beginPath(); ctx.ellipse(s.x+2,s.y+1,s.r*0.6,s.r*0.25,s.rot+0.3,0,Math.PI*2); ctx.fill();
    for(let i=0;i<4;i++){
      const a=s.rot+i*1.7, rr=s.r*(0.9+i*0.22);
      ctx.fillRect(s.x+Math.cos(a)*rr,s.y+Math.sin(a)*rr*0.5,2,2);
    }
  }
  ctx.globalAlpha=1;
  // 碎尸块
  for(const gb of L5S.gibs){
    ctx.globalAlpha=0.35; ctx.fillStyle='#2a0c0c';
    ctx.beginPath(); ctx.ellipse(gb.x,gb.y,gb.s*1.4,gb.s*0.6,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    ctx.save(); ctx.translate(gb.x,gb.y-gb.h-gb.s*0.5); ctx.rotate(gb.rot);
    ctx.fillStyle=gb.col; ctx.fillRect(-gb.s,-gb.s*0.7,gb.s*2,gb.s*1.4);
    if(gb.bone){ ctx.fillStyle='#e6dcc2'; ctx.fillRect(-gb.s*0.4,-gb.s*0.3,gb.s*0.9,gb.s*0.5); }
    ctx.restore();
  }
}

function townPlayerExtra(p){
  if(!p.carrying) return;
  let ox=0, oy=0;
  if(p.dir===2) ox=-10; else if(p.dir===3) ox=10; else if(p.dir===1) oy=-5;
  // 手臂
  P(ctx,p.x-14+ox,p.y-26+oy,7,10,'#3b3a40');
  P(ctx,p.x+7+ox,p.y-26+oy,7,10,'#3b3a40');
  ctx.drawImage(ART.l5.cooler,p.x-14+ox,p.y-33+oy);
  P(ctx,p.x-15+ox,p.y-16+oy,4,3,'#d8a88a');
  P(ctx,p.x+11+ox,p.y-16+oy,4,3,'#d8a88a');
}

function l5Mark(wx,wy,col,tag){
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
  let ex=VW/2+Math.cos(a)*260, ey=VH/2+Math.sin(a)*200;
  ex=clamp(ex,22,VW-22); ey=clamp(ey,72,VH-46);
  ctx.save(); ctx.translate(Math.round(ex),Math.round(ey)); ctx.rotate(a);
  ctx.globalAlpha=pul; ctx.fillStyle=col;
  ctx.beginPath(); ctx.moveTo(10,0); ctx.lineTo(-6,-7); ctx.lineTo(-2,0); ctx.lineTo(-6,7); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.globalAlpha=0.8; ctx.font='8px '+FONT; ctx.textAlign='center'; ctx.fillStyle=col;
  ctx.fillText(tag,clamp(ex,44,VW-44),clamp(ey+13,70,VH-34)); ctx.globalAlpha=1; ctx.textAlign='left';
}

function l5Meters(x0,y0,x1,y1){ return dist(x0,y0,x1,y1)/32*37.5; }
function l5DistTxt(m){ return m>=1000?((m/1000).toFixed(1)+' km'):(Math.round(m)+' m'); }

function townHud(){
  const goal=L5S.goal;
  const gm=l5Meters(player.x,player.y,goal.x,goal.y);
  const box=L5S.box;
  ctx.textAlign='center';
  // 顶部目标面板（避开计时器）
  const pw=228, px=VW/2-pw/2, py=28, ph=36;
  ctx.fillStyle='rgba(8,8,14,0.62)'; ctx.fillRect(px,py,pw,ph);
  ctx.globalAlpha=0.5; ctx.strokeStyle='#3a3546'; ctx.lineWidth=1;
  ctx.strokeRect(px+0.5,py+0.5,pw-1,ph-1); ctx.globalAlpha=1;
  // 目标
  ctx.font='10px '+FONT;
  let line;
  if(player.carrying) line=L5S.gateOpen?'快！从打开的门把血清送进诊所':'把血清送进东边的 C 城诊所';
  else if(!L5S.gateOpen){
    if(player.x>=72*32) line='找到控制器 · 长按 E 打开墙';
    else if(box&&!box.held) line='从梯子翻过墙 · 找到控制器';
    else line='放下箱子 · 从梯子翻过墙';
  }else line='回去抱起保温箱 · 送进诊所';
  ctx.fillStyle=player.carrying?(L5S.gateOpen?'#ffe27a':'#9ad6ff'):'#ff9a8a';
  ctx.fillText(line,VW/2,42);
  ctx.font='9px '+FONT; ctx.fillStyle='#b8b2c2';
  ctx.fillText('C 城 · '+l5DistTxt(gm),VW/2,53);
  // 进度
  const p0=9*32, p1=88*32;
  const prog=clamp((player.x-p0)/(p1-p0),0,1);
  const bw=196;
  ctx.fillStyle='rgba(20,18,28,0.9)'; ctx.fillRect(VW/2-bw/2,56,bw,3);
  ctx.fillStyle=L5S.gateOpen?'#ffe27a':'#9ad6ff';
  ctx.fillRect(VW/2-bw/2,56,bw*prog,3);
  // 保温箱状态
  const cx=14, cy=114;
  ctx.fillStyle='rgba(10,10,16,0.72)'; ctx.fillRect(cx,cy,100,22);
  ctx.strokeStyle=player.carrying?'#9ad6ff':'#5a5262'; ctx.lineWidth=1;
  ctx.strokeRect(cx+0.5,cy+0.5,99,21);
  ctx.drawImage(ART.l5.cooler,cx+5,cy+1);
  ctx.font='bold 9px '+FONT; ctx.textAlign='left';
  ctx.fillStyle=player.carrying?'#dff2ff':'#ff9a8a';
  ctx.fillText(player.carrying?'护送中 · 血清':'箱子已放下',cx+35,cy+14);
  ctx.textAlign='center';
  // 静步状态
  if(player.sneak&&GAME.state==='PLAY'){
    ctx.globalAlpha=0.85; ctx.fillStyle='#8fc8d8'; ctx.font='bold 9px '+FONT;
    ctx.textAlign='left'; ctx.fillText('静步 · 无声',cx,cy+37);
    ctx.textAlign='center'; ctx.globalAlpha=1;
  }
  if(player.grenadeHeld){
    const gx=120, gy=114;
    ctx.fillStyle='rgba(10,10,16,0.72)'; ctx.fillRect(gx,gy,104,22);
    ctx.strokeStyle='#8a7a4a'; ctx.lineWidth=1; ctx.strokeRect(gx+0.5,gy+0.5,103,21);
    ctx.fillStyle='#55613a'; ctx.fillRect(gx+8,gy+9,8,9);
    ctx.fillStyle='#c9b06a'; ctx.fillRect(gx+10,gy+6,4,4);
    ctx.font='bold 9px '+FONT; ctx.textAlign='left'; ctx.fillStyle='#ffd27a';
    ctx.fillText('手榴弹 · 左键投掷',gx+22,gy+14);
    ctx.textAlign='center';
  }
  // 交互提示
  if(player.carrying){
    ctx.font='9px '+FONT; ctx.fillStyle='#8a8598';
    ctx.fillText('E 放下保温箱',VW/2,VH-38);
  }else if(box&&!box.held&&dist(player.x,player.y,box.x,box.y)<34){
    l5PromptAt(box.x,box.y-28,'E 抱起保温箱','#ffe27a');
  }
  if(l5NearLadder()){
    l5PromptAt(L5S.ladder.x-18,L5S.ladder.y-60,
      player.carrying?'梯子 · 先按 E 放下保温箱':'F 攀爬梯子',
      player.carrying?'#ff8a6a':'#9ad6ff');
  }
  if(!L5S.gateOpen&&!player.carrying&&l5NearControl()){
    const sxc=L5S.control.x-cam.x, syc=L5S.control.y-cam.y-40;
    ctx.font='bold 10px '+FONT;
    const lab=L5S.holdE>0?'正在打开墙……':'E 长按 · 打开墙';
    const tw=ctx.measureText(lab).width+16;
    ctx.globalAlpha=0.8; ctx.fillStyle='#0c0c12'; ctx.fillRect(sxc-tw/2,syc-9,tw,16);
    ctx.globalAlpha=1; ctx.strokeStyle='#4a4856'; ctx.strokeRect(sxc-tw/2+0.5,syc-8.5,tw-1,15);
    ctx.fillStyle=L5S.holdE>0?'#ffe27a':'#9ad6ff'; ctx.fillText(lab,sxc,syc+2);
    if(L5S.holdE>0){
      ctx.fillStyle='#2a2632'; ctx.fillRect(sxc-30,syc+7,60,4);
      ctx.fillStyle='#ffe27a'; ctx.fillRect(sxc-30,syc+7,60*clamp(L5S.holdE/1.2,0,1),4);
    }
  }
  // 标记
  if(!player.carrying&&box&&!box.held) l5Mark(box.x,box.y,'#ffe27a','保温箱');
  if(L5S.grenade&&L5S.grenade.state==='ground') l5Mark(L5S.grenade.x,L5S.grenade.y,'#ffd27a','手榴弹');
  if(player.carrying){
    if(L5S.gateOpen) l5Mark(goal.x,goal.y,'#ffc27a','C 城诊所');
    else if(!l5NearLadder()) l5Mark(L5S.ladder.x-18,L5S.ladder.y,'#ffe27a','梯子 · 翻越点');
  }else if(!L5S.gateOpen){
    if(player.x>74*32) l5Mark(L5S.control.x,L5S.control.y,'#9ad6ff','控制器');
    else if(player.x<66*32) l5Mark(L5S.ladder.x-18,L5S.ladder.y,'#ffe27a','梯子');
  }
  // 开门后的最后冲刺：屏幕边缘暖光
  if(L5S.gateOpen&&GAME.elapsed-L5S.openedAt<8){
    const a=(1-(GAME.elapsed-L5S.openedAt)/8)*0.12;
    ctx.fillStyle='rgba(255,140,70,'+a+')'; ctx.fillRect(0,0,VW,VH);
  }
  ctx.textAlign='left';
}
function l5PromptAt(wx,wy,label,col){
  const sx=wx-cam.x, sy=wy-cam.y;
  if(sx<-40||sx>VW+40||sy<50||sy>VH-16) return;
  ctx.font='bold 10px '+FONT;
  const tw=ctx.measureText(label).width+14;
  ctx.globalAlpha=0.8; ctx.fillStyle='#0c0c12'; ctx.fillRect(sx-tw/2,sy-9,tw,16);
  ctx.globalAlpha=1; ctx.strokeStyle='#4a4856'; ctx.lineWidth=1; ctx.strokeRect(sx-tw/2+0.5,sy-8.5,tw-1,15);
  ctx.fillStyle=col; ctx.fillText(label,sx,sy+2);
}

function townExtraLight(dg){
  const hole=(x,y,r,a)=>{
    const sx=x-cam.x, sy=y-cam.y;
    if(sx<-r||sx>VW+r||sy<-r||sy>VH+r) return;
    const g=dg.createRadialGradient(sx,sy,r*0.18,sx,sy,r);
    g.addColorStop(0,'rgba(0,0,0,'+a+')'); g.addColorStop(1,'rgba(0,0,0,0)');
    dg.fillStyle=g; dg.fillRect(sx-r,sy-r,r*2,r*2);
  };
  for(let i=0;i<L5S.lamps.length;i++){
    const l=L5S.lamps[i];
    const a=(i%3===1)?(0.32+0.3*Math.abs(Math.sin(GAME.time*7+i))):0.55;
    hole(l.x,l.y,116,a);
  }
  hole(390,960,150,0.62);
  hole(2832,830,180,0.75);
  hole(2600,1290,86,0.5);
  hole(410,890,78,0.4);
  hole(2030,1376,70,0.34);
  hole(2450,962,52,0.28);
}

function townOverlay(){
  ctx.save();
  ctx.translate(-cam.x,-cam.y);
  ctx.globalCompositeOperation='lighter';
  const glow=(x,y,r,a)=>{
    const sx=x-cam.x, sy=y-cam.y;
    if(sx<-r||sx>VW+r||sy<-r||sy>VH+r) return;
    const g=ctx.createRadialGradient(sx,sy,2,sx,sy,r);
    g.addColorStop(0,'rgba(255,214,150,'+a+')'); g.addColorStop(1,'rgba(255,160,80,0)');
    ctx.fillStyle=g; ctx.fillRect(sx-r,sy-r,r*2,r*2);
  };
  glow(390,960,120,0.14);
  glow(410,890,60,0.10);
  glow(2030,1376,56,0.09);
  glow(2832,830,130,0.12);
  // 噪音圈
  for(const r of L5S.rings){
    const k=clamp(r.t/r.max,0,1);
    ctx.globalAlpha=(1-k)*0.5;
    ctx.strokeStyle='#cfe2e8'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(r.x,r.y,18+k*170,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=1;
  }
  // 手榴弹瞄准范围（4×4 格）
  if(L5S.grenade&&L5S.grenade.state==='held'&&player&&player.aiming){
    const w=mWorld();
    ctx.globalAlpha=0.12; ctx.fillStyle='#ffd27a';
    ctx.fillRect(w.x-L5_GREN_A,w.y-L5_GREN_A,L5_GREN_A*2,L5_GREN_A*2);
    ctx.globalAlpha=0.55; ctx.strokeStyle='#ffd27a'; ctx.lineWidth=1.5;
    ctx.setLineDash([5,4]);
    ctx.strokeRect(w.x-L5_GREN_A+0.5,w.y-L5_GREN_A+0.5,L5_GREN_A*2-1,L5_GREN_A*2-1);
    ctx.setLineDash([]);
    ctx.globalAlpha=0.5;
    ctx.beginPath(); ctx.moveTo(w.x-6,w.y); ctx.lineTo(w.x+6,w.y);
    ctx.moveTo(w.x,w.y-6); ctx.lineTo(w.x,w.y+6); ctx.stroke();
    ctx.globalAlpha=1;
  }
  // 爆炸火球与 4×4 方形冲击波
  for(const b of L5S.blasts){
    const k=clamp(b.t/b.max,0,1);
    const gg=ctx.createRadialGradient(b.x,b.y-8,4,b.x,b.y-8,150);
    gg.addColorStop(0,'rgba(255,226,150,'+((1-k)*0.8)+')');
    gg.addColorStop(0.5,'rgba(255,140,60,'+((1-k)*0.35)+')');
    gg.addColorStop(1,'rgba(255,90,40,0)');
    ctx.fillStyle=gg; ctx.fillRect(b.x-150,b.y-158,300,300);
    const hs=L5_GREN_A*(0.25+0.75*k);
    ctx.globalAlpha=(1-k)*0.9;
    ctx.strokeStyle='#ffd27a'; ctx.lineWidth=3*(1-k)+1;
    ctx.strokeRect(b.x-hs,b.y-8-hs,hs*2,hs*2);
    ctx.strokeStyle='#ff7a3a'; ctx.lineWidth=2;
    ctx.strokeRect(b.x-hs*0.7,b.y-8-hs*0.7,hs*1.4,hs*1.4);
    ctx.globalAlpha=1;
  }
  ctx.globalCompositeOperation='source-over';
  // 大门工作灯
  if(L5S.gateOpen&&GAME.elapsed-L5S.openedAt<20){
    const a=0.4+0.4*Math.sin(GAME.time*6);
    ctx.globalAlpha=a; ctx.fillStyle='#ffb04a';
    ctx.beginPath(); ctx.arc(73*32,33*32-20,3,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  ctx.restore();
  // 晨光方向
  const wg=ctx.createLinearGradient(0,0,VW,0);
  wg.addColorStop(0,'rgba(60,80,130,0.10)');
  wg.addColorStop(0.65,'rgba(120,90,80,0.05)');
  wg.addColorStop(1,'rgba(255,160,90,0.13)');
  ctx.fillStyle=wg; ctx.fillRect(0,0,VW,VH);
  // 暗角
  const vg=ctx.createRadialGradient(VW/2,VH*0.45,VH*0.35,VW/2,VH/2,VH*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(20,12,20,0.24)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
}

function l5MenuChar(sx,sy,pose,bob){
  const spr=ART.l4.zom[1][pose.dir][pose.frame&1];
  const sway=Math.sin(menuT*1.6)*1.2;
  ctx.save();
  ctx.translate(sx+sway,sy-10);
  ctx.scale(2,2);
  ctx.globalAlpha=0.96;
  ctx.drawImage(spr,-15,-46+bob*0.5);
  ctx.globalAlpha=1;
  ctx.restore();
  ctx.globalAlpha=0.7+0.2*Math.sin(menuT*4);
  ctx.fillStyle='#cfeea8';
  ctx.fillRect(sx-8+sway,sy-82+bob,4,4); ctx.fillRect(sx+4+sway,sy-82+bob,4,4);
  ctx.globalAlpha=1;
  ctx.globalAlpha=0.16;
  const g=ctx.createRadialGradient(sx,sy-80,2,sx,sy-80,26);
  g.addColorStop(0,'rgba(200,240,170,0.8)'); g.addColorStop(1,'rgba(200,240,170,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(sx,sy-80,26,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
}

function l5ResultStats(win){
  const lines=[
    '护送用时　'+fmtTime(Math.round(GAME.elapsed)),
    '剩余时间　'+fmtTime(Math.round(Math.max(0,LV.time-GAME.elapsed))),
    '击倒丧尸　'+L5S.knocked+' 只 · 放下箱子 '+L5S.drops+' 次',
  ];
  if(win){
    lines.push(GAME.elapsed<130?'评价：一路没停，血清还是温的':
      (GAME.elapsed<185?'评价：有惊无险的护送':'评价：踩着最后一秒冲进帐篷'));
  }else{
    const m=Math.round(l5Meters(player.x,player.y,L5S.goal.x,L5S.goal.y));
    lines.push('距离 C 城收容点还有 '+m+' 米');
  }
  return lines;
}

/* ==================== 开场剧情：救护车对讲机 + 手机定位 ==================== */
function l5CueAt(st,cue){
  if(!st.cues||st.cues[cue]===undefined) return -1;
  return st.t-st.cues[cue];
}
function l5Ease(p){ p=clamp(p,0,1); return p*p*(3-2*p); }
function l5StoryCue(cue){
  if(!STORY) return;
  if(cue==='radio'){
    sfx('beep',{vol:0.5}); sfx('rustle',{vol:0.5});
  }else if(cue==='grab'){
    sfx('rustle',{vol:0.8});
  }else if(cue==='radioDie'){
    sfx('bang',{vol:0.45}); sfx('panclink',{vol:0.5}); sfx('rustle',{vol:0.6});
    for(let i=0;i<20;i++){
      const a=Math.random()*Math.PI*2, sp=18+Math.random()*76;
      STORY.sparks.push({x:446,y:210,vx:Math.cos(a)*sp,vy:-Math.abs(Math.sin(a))*sp-22,
        life:0.5+Math.random()*0.6,t:0});
    }
  }else if(cue==='phoneUp'){
    sfx('pickup',{vol:0.6}); sfx('sms',{vol:0.35});
  }
}

function l5TownStoryScene(st){
  const t=st.t;
  const out=st.phase==='outro'?st.outT:0;
  const zk=st.phase==='outro'?l5Ease(clamp(out/2.3,0,1))*0.46:0;
  const sway=Math.sin(t*0.55)*2.4+Math.sin(t*1.7)*0.5;
  const rumble=Math.sin(t*23)*0.5;
  ctx.save();
  if(zk>0.001){
    ctx.translate(VW/2,VH*0.56);
    ctx.scale(1+zk,1+zk);
    ctx.translate(-VW/2,-VH*0.56);
  }
  ctx.translate(sway,rumble);
  // 车外
  l5StorySky(st,t);
  // 玻璃脏污
  l5StoryGlass(t);
  // 车内框
  l5StoryCabinFrame(t);
  // 后视镜
  l5StoryMirror(st,t);
  // 仪表台
  l5StoryDash(t);
  // 对讲机
  l5StoryWalkie(st,t);
  // 手
  l5StoryHands(st,t);
  // 手机
  l5StoryPhone(st,t);
  // 火花
  for(const p of st.sparks){
    const k=1-p.t/p.life;
    if(k<=0) continue;
    ctx.globalAlpha=clamp(k,0,1);
    ctx.fillStyle=k>0.55?'#fff4d8':'#ffd98c';
    ctx.fillRect(Math.round(p.x),Math.round(p.y),k>0.5?2:1,k>0.5?2:1);
  }
  ctx.globalAlpha=1;
  ctx.restore();
  // 晨光/暗角/颗粒
  const wg=ctx.createLinearGradient(0,0,VW,0);
  wg.addColorStop(0,'rgba(40,60,110,0.16)');
  wg.addColorStop(0.55,'rgba(120,80,80,0.04)');
  wg.addColorStop(1,'rgba(255,150,80,0.14)');
  ctx.fillStyle=wg; ctx.fillRect(0,0,VW,VH);
  const vg=ctx.createRadialGradient(VW/2,VH*0.35,VH*0.3,VW/2,VH/2,VH*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(6,8,14,0.62)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
  if(Math.random()<0.5){
    for(let i=0;i<18;i++){
      ctx.globalAlpha=0.05+Math.random()*0.05;
      ctx.fillStyle=Math.random()<0.5?'#fff':'#000';
      ctx.fillRect(Math.random()*VW,Math.random()*VH,1,1);
    }
    ctx.globalAlpha=1;
  }
  // 镜头字幕：三公里，四分钟
  if(st.phase==='outro'&&out>0.5){
    const a=clamp((out-0.5)/0.7,0,1);
    ctx.globalAlpha=a;
    ctx.fillStyle='rgba(6,10,14,0.78)';
    ctx.fillRect(VW/2-168,204,336,30);
    ctx.strokeStyle='rgba(120,180,210,0.5)'; ctx.lineWidth=1;
    ctx.strokeRect(VW/2-167.5,204.5,335,29);
    ctx.textAlign='center';
    ctx.font='bold 12px '+FONT; ctx.fillStyle='#dff2ff';
    ctx.fillText('C 城临时收容点 · 3.0 km',VW/2,218);
    ctx.font='9px '+FONT; ctx.fillStyle='#9ad6ff';
    ctx.fillText('步行 · 预计 4 分钟',VW/2,230);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}

function l5StorySky(st,t){
  const sky=ctx.createLinearGradient(0,0,0,206);
  sky.addColorStop(0,'#0b1220');
  sky.addColorStop(0.45,'#2a2b3d');
  sky.addColorStop(0.72,'#6e4a4a');
  sky.addColorStop(0.9,'#b06a4c');
  sky.addColorStop(1,'#d99a62');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,206);
  // 朝阳
  const sun=ctx.createRadialGradient(474,180,3,474,180,120);
  sun.addColorStop(0,'rgba(255,226,170,0.85)');
  sun.addColorStop(0.25,'rgba(255,180,120,0.35)');
  sun.addColorStop(1,'rgba(255,140,80,0)');
  ctx.fillStyle=sun; ctx.fillRect(340,60,270,150);
  ctx.fillStyle='rgba(255,232,186,0.9)';
  ctx.beginPath(); ctx.arc(474,180,7,0,Math.PI*2); ctx.fill();
  // 云层
  for(let i=0;i<9;i++){
    const rng=l5Rng(3101+i*77);
    const cy=34+rng()*96;
    const cx=((rng()*VW+Math.sin(t*0.05+i)*10)%VW);
    const w=60+rng()*120, h=3+rng()*5;
    ctx.globalAlpha=0.08+rng()*0.10;
    ctx.fillStyle=i<4?'#dfe8f2':'#ffb98c';
    ctx.fillRect(cx,cy,w,h);
  }
  ctx.globalAlpha=1;
  // 远处烟柱
  for(const s of [[150,150,34],[352,148,26],[560,152,40]]){
    for(let i=0;i<7;i++){
      const a=0.05+0.03*(1-i/7);
      ctx.globalAlpha=a;
      ctx.fillStyle='#1a1a22';
      ctx.beginPath();
      ctx.arc(s[0]+Math.sin(t*0.5+i*0.8)*4+i*2,s[1]-i*12,s[2]*(0.4+i*0.1),0,Math.PI*2);
      ctx.fill();
    }
  }
  ctx.globalAlpha=1;
  // 天际线两层
  for(let layer=0;layer<2;layer++){
    const base=layer===0?170:190;
    const col=layer===0?'#1b1d29':'#111219';
    ctx.fillStyle=col;
    for(let i=0;i<26;i++){
      const rng=l5Rng(5501+layer*311+i*97);
      const w=14+rng()*30, h=22+rng()*70;
      const x=i*26-8+rng()*8;
      ctx.fillRect(x,base-h,w,h);
      if(rng()<0.25){ ctx.fillRect(x+w*0.4,base-h-8,2,8); }
      if(rng()<0.2){
        ctx.globalAlpha=0.25;
        ctx.fillStyle='#ffce8a';
        ctx.fillRect(x+3,base-h+6,2,2);
        ctx.globalAlpha=1; ctx.fillStyle=col;
      }
    }
  }
  // 左侧火光
  const fg=ctx.createRadialGradient(88,166,2,88,166,44);
  fg.addColorStop(0,'rgba(255,140,60,0.35)'); fg.addColorStop(1,'rgba(255,100,40,0)');
  ctx.fillStyle=fg; ctx.fillRect(40,120,100,80);
  // 窗外地面
  ctx.fillStyle='#2a2b31'; ctx.fillRect(0,188,VW,22);
  ctx.fillStyle='#232429'; ctx.fillRect(0,196,VW,14);
  for(let i=0;i<10;i++){
    const rng=l5Rng(7201+i*37);
    ctx.fillStyle='rgba(210,205,190,'+(0.05+rng()*0.08)+')';
    ctx.fillRect(rng()*VW,198+rng()*10,10+rng()*22,1);
  }
  // 远处弃车
  for(const c of [[92,188],[236,190],[420,189],[566,190]]){
    ctx.fillStyle='#16171c'; ctx.fillRect(c[0],c[1]-8,26,8);
    ctx.fillRect(c[0]+4,c[1]-12,16,5);
  }
}

function l5StoryGlass(t){
  // 玻璃反光
  const g=ctx.createLinearGradient(0,20,VW,210);
  g.addColorStop(0,'rgba(190,220,255,0.10)');
  g.addColorStop(0.35,'rgba(190,220,255,0.02)');
  g.addColorStop(0.6,'rgba(255,220,190,0.05)');
  g.addColorStop(1,'rgba(255,220,190,0)');
  ctx.fillStyle=g; ctx.fillRect(0,0,VW,206);
  // 雨痕/污渍
  for(let i=0;i<26;i++){
    const rng=l5Rng(8301+i*59);
    const x=rng()*VW, y=8+rng()*180, l=4+rng()*16;
    ctx.globalAlpha=0.05+rng()*0.08;
    ctx.fillStyle='#cfe0ea';
    ctx.fillRect(x,y,1,l);
  }
  ctx.globalAlpha=1;
  // 弹孔裂纹（右下）
  ctx.strokeStyle='rgba(210,230,240,0.20)'; ctx.lineWidth=1;
  const cx=548, cy=152;
  for(let i=0;i<7;i++){
    const a=i*0.9+0.4;
    ctx.beginPath(); ctx.moveTo(cx,cy);
    ctx.lineTo(cx+Math.cos(a)*(10+i*4),cy+Math.sin(a)*(8+i*3));
    ctx.stroke();
  }
  ctx.fillStyle='rgba(210,230,240,0.20)';
  ctx.beginPath(); ctx.arc(cx,cy,2.4,0,Math.PI*2); ctx.fill();
  // 雨刷
  ctx.strokeStyle='rgba(8,9,12,0.8)'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(80,200); ctx.lineTo(210,196); ctx.stroke();
  ctx.strokeStyle='rgba(30,32,38,0.9)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(80,200); ctx.lineTo(210,196); ctx.stroke();
}

function l5StoryCabinFrame(t){
  // 车顶
  ctx.fillStyle='#0a0b0f';
  ctx.beginPath();
  ctx.moveTo(0,0); ctx.lineTo(VW,0); ctx.lineTo(VW,18);
  ctx.quadraticCurveTo(VW/2,40,0,18); ctx.closePath(); ctx.fill();
  // A 柱
  ctx.fillStyle='#0c0d12';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(58,0); ctx.lineTo(104,VH); ctx.lineTo(0,VH); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(VW,0); ctx.lineTo(VW-58,0); ctx.lineTo(VW-104,VH); ctx.lineTo(VW,VH); ctx.closePath(); ctx.fill();
  // 柱面高光
  ctx.fillStyle='rgba(120,130,150,0.10)';
  ctx.fillRect(40,0,5,VH); ctx.fillRect(VW-45,0,5,VH);
  // 车顶阅读灯
  ctx.fillStyle='rgba(255,220,160,0.09)';
  ctx.beginPath(); ctx.arc(320,20,26,0,Math.PI*2); ctx.fill();
}

function l5StoryMirror(st,t){
  const hf=clamp(1-st.i*0.2,0,1);
  const sway=Math.sin(t*0.9)*1.4;
  ctx.save();
  ctx.translate(320+sway,52);
  // 支架
  ctx.fillStyle='#0a0b0e'; ctx.fillRect(-4,-22,8,14);
  // 外壳
  ctx.fillStyle='#111318'; ctx.fillRect(-52,-18,104,38);
  ctx.fillStyle='#1d2027'; ctx.fillRect(-49,-15,98,32);
  // 镜面
  const mg=ctx.createLinearGradient(0,-14,0,16);
  mg.addColorStop(0,'#5a6472'); mg.addColorStop(0.55,'#3a424e'); mg.addColorStop(1,'#222831');
  ctx.fillStyle=mg; ctx.fillRect(-46,-12,92,27);
  // 后窗框
  ctx.fillStyle='#15171c'; ctx.fillRect(-42,-9,84,21);
  // 后方公路与尸群
  ctx.fillStyle='#2b2f36'; ctx.fillRect(-40,-7,80,17);
  ctx.fillStyle='#3a3f47'; ctx.fillRect(-40,2,80,8);
  for(let i=0;i<8;i++){
    const rng=l5Rng(9101+i*43);
    const x=-36+rng()*72, y=1+rng()*7;
    ctx.fillStyle='rgba(10,10,12,'+(0.4+0.4*hf)+')';
    ctx.fillRect(x,y-5,2,5);
  }
  if(hf>0.05){
    ctx.globalAlpha=hf;
    for(let i=0;i<5;i++){
      const x=-28+i*13+Math.sin(t*1.4+i)*1.2;
      const y=-1+Math.sin(t*3+i*2)*0.8;
      ctx.fillStyle='#0a0b0e';
      ctx.fillRect(x,y-6,4,8);
      ctx.fillStyle='#dcecc4';
      ctx.fillRect(x+0.5,y-5,1,1); ctx.fillRect(x+2.5,y-5,1,1);
    }
    ctx.globalAlpha=1;
  }
  // 镜面反光
  ctx.globalAlpha=0.10; ctx.fillStyle='#e8f2ff';
  ctx.beginPath(); ctx.moveTo(-44,-12); ctx.lineTo(-20,-12); ctx.lineTo(-44,14); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  ctx.restore();
}

function l5StoryDash(t){
  // 仪表台
  const dg=ctx.createLinearGradient(0,196,0,VH);
  dg.addColorStop(0,'#34363d');
  dg.addColorStop(0.12,'#26282e');
  dg.addColorStop(1,'#111216');
  ctx.fillStyle=dg;
  ctx.beginPath();
  ctx.moveTo(0,198);
  ctx.quadraticCurveTo(160,188,300,198);
  ctx.quadraticCurveTo(470,188,VW,198);
  ctx.lineTo(VW,VH); ctx.lineTo(0,VH); ctx.closePath(); ctx.fill();
  // 台面高光与除霜口
  ctx.fillStyle='rgba(150,160,180,0.12)'; ctx.fillRect(20,198,VW-40,2);
  ctx.fillStyle='#16171c';
  for(let x=40;x<VW-40;x+=18) ctx.fillRect(x,206,12,2);
  // 仪表盘（左下角，被对话框盖住大半）
  ctx.fillStyle='#0f1115';
  ctx.beginPath(); ctx.ellipse(116,258,62,34,0,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#2a2d34'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.ellipse(116,258,56,28,0,0,Math.PI*2); ctx.stroke();
  ctx.strokeStyle='rgba(255,180,90,0.35)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(116,258,34,Math.PI*0.7,Math.PI*1.6); ctx.stroke();
  // 方向盘（只露出上缘）
  ctx.strokeStyle='#17181d'; ctx.lineWidth=15;
  ctx.beginPath(); ctx.arc(150,352,128,Math.PI*1.12,Math.PI*1.88); ctx.stroke();
  ctx.strokeStyle='#2a2c33'; ctx.lineWidth=11;
  ctx.beginPath(); ctx.arc(150,352,128,Math.PI*1.14,Math.PI*1.86); ctx.stroke();
  // 中央出风口/旧收音机
  ctx.fillStyle='#15161a'; ctx.fillRect(352,202,92,20);
  ctx.fillStyle='#1f2228'; ctx.fillRect(355,205,86,14);
  ctx.fillStyle='#0f2026'; ctx.fillRect(370,208,40,7);
  ctx.fillStyle='rgba(120,220,200,0.35)'; ctx.fillRect(372,210,10,2);
  // 杯子
  ctx.fillStyle='#3c3530'; ctx.fillRect(556,196,14,16);
  ctx.fillStyle='#241f1c'; ctx.fillRect(558,196,10,4);
  ctx.fillStyle='#5a4a3e'; ctx.fillRect(568,201,4,6);
  // 纸片
  ctx.save(); ctx.translate(300,214); ctx.rotate(-0.12);
  ctx.fillStyle='#b8b2a0'; ctx.fillRect(0,0,22,14);
  ctx.fillStyle='#8a8474'; ctx.fillRect(2,2,18,1); ctx.fillRect(2,5,14,1);
  ctx.restore();
  // 保温箱在后排？这里只画驾驶台
}

function l5StoryWalkie(st,t){
  const grab=l5CueAt(st,'grab');
  const die=l5CueAt(st,'radioDie');
  const radio=l5CueAt(st,'radio');
  const active=radio>=0&&die<0;
  const x=446, y=211;
  ctx.save(); ctx.translate(x,y); ctx.rotate(-0.10);
  // 天线
  ctx.fillStyle='#101216'; ctx.fillRect(15,-40,3,26);
  ctx.fillStyle='#2a2d33'; ctx.fillRect(13,-42,7,4);
  // 机身
  P(ctx,-22,-14,44,28,'#191b20');
  P(ctx,-20,-12,40,24,'#2c3037');
  P(ctx,-18,-10,36,6,'#3a3f47');
  P(ctx,-20,10,40,3,'#101216');
  // 扬声器格栅
  for(let i=0;i<5;i++) P(ctx,-15,-5+i*3,18,1,'#14161a');
  // 侧面 PTT
  P(ctx,-25,-4,4,12,'#3a3f47');
  // 屏幕/指示灯
  const led=active?(Math.sin(t*9)>0? '#6aff9a':'#1e6a3a'):(die>=0?'#ff4a3a':'#3a4a42');
  P(ctx,6,-7,8,6,'#101418');
  ctx.fillStyle=led; ctx.fillRect(8,-5,4,2);
  // 顶部旋钮
  P(ctx,9,-16,7,4,'#4a5058');
  // 标签
  ctx.font='bold 5px '+FONT; ctx.fillStyle='#a8b0b8'; ctx.textAlign='left';
  ctx.fillText('CITY',-14,8);
  // 接收波形
  if(active){
    for(let i=0;i<4;i++){
      const h=2+Math.abs(Math.sin(t*14+i*1.7))*6;
      ctx.globalAlpha=0.65;
      ctx.fillStyle='#7affb0';
      ctx.fillRect(20+i*3,-1-h/2,1,h);
    }
    ctx.globalAlpha=1;
    const pulse=0.35+0.35*Math.sin(t*8);
    ctx.globalAlpha=pulse; ctx.fillStyle='#9ad6ff';
    ctx.fillRect(-14,-30,28,1);
    ctx.globalAlpha=1;
  }
  // 被摔后的斜置
  if(die>=0){
    ctx.rotate(Math.min(0.26,die*0.3));
    ctx.translate(0,Math.min(4,die*5));
  }
  // 拿起时的手由 l5StoryHands 画
  ctx.restore();
  // 火花
  for(const p of st.sparks){
    const k=1-p.t/p.life;
    if(k<=0) continue;
    ctx.globalAlpha=clamp(k,0,1);
    ctx.fillStyle=k>0.55?'#fff4d8':'#ffd98c';
    ctx.fillRect(Math.round(p.x),Math.round(p.y),k>0.5?2:1,k>0.5?2:1);
  }
  ctx.globalAlpha=1;
}

function l5HandBase(x,y,rot,skin,sleeve){
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot);
  P(ctx,-12,0,24,46,sleeve);
  P(ctx,-14,4,28,40,sleeve);
  P(ctx,-10,-12,20,18,skin);
  P(ctx,-12,-6,4,10,skin); P(ctx,-5,-9,4,8,skin);
  P(ctx,2,-9,4,8,skin); P(ctx,8,-6,3,8,skin);
  P(ctx,-8,-14,14,4,skin);
  ctx.restore();
}

function l5StoryHands(st,t){
  const grab=l5CueAt(st,'grab');
  const die=l5CueAt(st,'radioDie');
  const phone=l5CueAt(st,'phoneUp');
  const skin='#d8a88a', sleeve='#2a2a32';
  // 左手扶方向盘
  l5HandBase(150,214,-0.16,skin,sleeve);
  // 右手：方向盘 → 对讲机 → 手机
  let rx=238, ry=216, rot=-0.1;
  if(grab>=0){
    const k=l5Ease(clamp(grab/0.45,0,1));
    rx=lerp(238,432,k); ry=lerp(216,206,k); rot=lerp(-0.1,-0.5,k);
  }
  if(die>=0){
    const sh=Math.sin(t*36)*Math.min(1,Math.max(0,2.2-die))*2.2;
    rx+=sh; ry+=sh*0.5;
  }
  if(phone>=0){
    const riseP=l5Ease(clamp(phone/0.85,0,1));
    const topP=lerp(252,20,riseP);
    const k=l5Ease(clamp(phone/0.7,0,1));
    rx=lerp(rx,364,k); ry=lerp(ry,topP+196,k); rot=lerp(rot,-0.3,k);
    l5HandBase(rx,ry,rot,skin,sleeve);
    // 拇指搭在手机右下
    P(ctx,rx-16,ry-8,12,14,skin); P(ctx,rx-11,ry-13,10,8,skin);
  }else{
    l5HandBase(rx,ry,rot,skin,sleeve);
  }
}

function l5StoryPhone(st,t){
  const pt=l5CueAt(st,'phoneUp');
  if(pt<0) return;
  const rise=l5Ease(clamp(pt/0.85,0,1));
  const x=320, W=124, H=212, top=lerp(252,20,rise);
  const rot=-0.10+0.10*rise;
  // 屏幕照亮驾驶室
  const glow=ctx.createRadialGradient(x,top+H*0.45,8,x,top+H*0.45,230);
  glow.addColorStop(0,'rgba(130,210,190,'+(0.10*rise)+')');
  glow.addColorStop(0.6,'rgba(110,180,190,'+(0.045*rise)+')');
  glow.addColorStop(1,'rgba(110,180,190,0)');
  ctx.fillStyle=glow; ctx.fillRect(80,0,480,VH);
  ctx.save();
  ctx.translate(x,top);
  ctx.rotate(rot);
  const lx=-W/2, ly=0;
  // 手在手机后
  P(ctx,lx+20,ly+H-18,64,46,'#2a2a32');
  P(ctx,lx+30,ly+H-34,44,26,'#d8a88a');
  // 手机外壳
  P(ctx,lx-4,ly-4,W+8,H+8,'#05060a');
  P(ctx,lx,ly,W,H,'#171a20');
  P(ctx,lx+3,ly+3,W-6,H-6,'#2a2f38');
  P(ctx,lx+7,ly+7,W-14,H-14,'#0b0f13');
  // 屏幕
  const sx=lx+7, sy=ly+22, sw=W-14, sh=H-46;
  l5PhoneScreen(st,t,sx,sy,sw,sh,pt);
  // 前置摄像头/听筒
  P(ctx,lx+W/2-9,ly+10,18,4,'#0a0c10');
  P(ctx,sx+sw-12,sy+4,4,4,'#0a2a3a');
  // 玻璃反光
  ctx.globalAlpha=0.07; ctx.fillStyle='#dfeaff';
  ctx.beginPath();
  ctx.moveTo(sx,sy); ctx.lineTo(sx+30,sy); ctx.lineTo(sx,sy+sh*0.6); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  // 手机边缘的屏幕外光
  const gl=ctx.createLinearGradient(sx,sy,sx,sy+sh);
  gl.addColorStop(0,'rgba(130,190,230,0.16)');
  gl.addColorStop(1,'rgba(130,190,230,0)');
  ctx.fillStyle=gl; ctx.fillRect(sx-4,sy-4,sw+8,sh*0.5);
  ctx.restore();
}

function l5PhoneScreen(st,t,x,y,w,h,pt){
  // 屏幕底
  P(ctx,x,y,w,h,'#0b1513');
  // 状态栏
  P(ctx,x,y,w,11,'#0d1a17');
  ctx.font='bold 6px '+FONT; ctx.fillStyle='#cfe8d8'; ctx.textAlign='left';
  ctx.fillText('09:12',x+4,y+8);
  // 信号（只剩一格）
  for(let i=0;i<4;i++){
    ctx.fillStyle=i<1?'#cf6a4a':'#2a3f38';
    ctx.fillRect(x+w-30+i*4,y+7-i*1.4,2,2+i*1.4);
  }
  ctx.fillStyle='#4a6a5a'; ctx.fillRect(x+w-10,y+5,5,3);
  // 地图区域
  const mx=x+3, my=y+14, mw=w-6, mh=h-14-44;
  P(ctx,mx,my,mw,mh,'#0c1a16');
  // 街区
  const rng=l5Rng(12345);
  for(let gx=0;gx<6;gx++){
    for(let gy=0;gy<7;gy++){
      const bw=6+rng()*6, bh=5+rng()*5;
      P(ctx,mx+3+gx*((mw-6)/6),my+3+gy*((mh-6)/7),bw,bh,'#17302a');
    }
  }
  // 主干道
  ctx.fillStyle='#25493c';
  ctx.fillRect(mx,my+mh*0.5,mw,5);
  ctx.fillRect(mx+mw*0.36,my,4,mh);
  ctx.fillRect(mx+mw*0.70,my,3,mh);
  ctx.fillStyle='rgba(205,225,215,0.28)';
  for(let i=0;i<6;i++) ctx.fillRect(mx+4+i*13,my+mh*0.5+2,6,1);
  // 河流
  ctx.fillStyle='#0f2a33';
  ctx.beginPath();
  ctx.moveTo(mx,my+mh*0.78); ctx.lineTo(mx+mw*0.45,my+mh*0.6);
  ctx.lineTo(mx+mw,my+mh*0.72); ctx.lineTo(mx+mw,my+mh*0.86);
  ctx.lineTo(mx+mw*0.4,my+mh*0.72); ctx.lineTo(mx,my+mh*0.9);
  ctx.closePath(); ctx.fill();
  // 路线
  const R=[[0.22,0.88],[0.28,0.72],[0.42,0.68],[0.46,0.52],[0.6,0.46],[0.64,0.28],[0.78,0.2]];
  const prog=clamp(pt/2.4,0,1);
  const pts=[];
  let total=0;
  for(let i=1;i<R.length;i++){
    total+=Math.hypot((R[i][0]-R[i-1][0])*mw,(R[i][1]-R[i-1][1])*mh);
  }
  let need=total*prog;
  pts.push([mx+R[0][0]*mw,my+R[0][1]*mh]);
  for(let i=1;i<R.length;i++){
    const ax=mx+R[i-1][0]*mw, ay=my+R[i-1][1]*mh;
    const bx=mx+R[i][0]*mw, by=my+R[i][1]*mh;
    const seg=Math.hypot(bx-ax,by-ay);
    if(need>=seg){ pts.push([bx,by]); need-=seg; }
    else{
      const k=seg>0?need/seg:0;
      pts.push([ax+(bx-ax)*k,ay+(by-ay)*k]);
      break;
    }
  }
  if(pts.length>1){
    ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.strokeStyle='rgba(30,80,160,0.55)'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.stroke();
    ctx.strokeStyle='#6aa8ff'; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.stroke();
  }
  // 起点
  const px=mx+R[0][0]*mw, py=my+R[0][1]*mh;
  const pr=2.5+Math.sin(t*4)*1.2;
  ctx.strokeStyle='rgba(120,200,255,0.45)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(px,py,pr+3,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#bfe6ff'; ctx.beginPath(); ctx.arc(px,py,1.8,0,Math.PI*2); ctx.fill();
  // 终点别针
  const ex=mx+R[R.length-1][0]*mw, ey=my+R[R.length-1][1]*mh;
  const pb=Math.sin(t*3)*0.6;
  ctx.fillStyle='#e0483c';
  ctx.beginPath();
  ctx.arc(ex,ey-4+pb,4.6,Math.PI*0.1,Math.PI*0.9,true);
  ctx.lineTo(ex,ey+3+pb); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#fff'; ctx.fillRect(ex-1,ey-6+pb,2,2);
  ctx.globalAlpha=0.4+0.4*Math.sin(t*4);
  ctx.strokeStyle='#e0483c'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(ex,ey+1+pb,6,0,Math.PI*2); ctx.stroke();
  ctx.globalAlpha=1;
  // 指北针
  ctx.fillStyle='rgba(10,20,18,0.7)'; ctx.fillRect(mx+mw-15,my+2,12,12);
  ctx.fillStyle='#8fb7a2'; ctx.font='5px '+FONT; ctx.textAlign='center';
  ctx.fillText('N',mx+mw-9,my+10);
  ctx.textAlign='left';
  // 底部信息卡
  const cy=y+h-44;
  P(ctx,x,cy,w,44,'#10201b');
  P(ctx,x,cy,w,1,'rgba(120,180,150,0.35)');
  ctx.textAlign='left';
  ctx.font='bold 7px '+FONT; ctx.fillStyle='#e4efe8';
  ctx.fillText('C 城 · 临时收容点',x+5,cy+13);
  // 已定位
  ctx.globalAlpha=0.55+0.45*Math.sin(t*3.4); ctx.fillStyle='#3a8a5a';
  ctx.fillRect(x+w-33,cy+5,28,10);
  ctx.globalAlpha=1; ctx.fillStyle='#dfffe9'; ctx.font='bold 5px '+FONT; ctx.textAlign='center';
  ctx.fillText('已定位',x+w-19,cy+12);
  ctx.textAlign='left';
  ctx.font='6px '+FONT; ctx.fillStyle='#8fb7a2';
  ctx.fillText('3.0 km · 步行约 4 分钟',x+5,cy+25);
  // 步行进度
  ctx.fillStyle='#1c332c'; ctx.fillRect(x+5,cy+31,w-10,3);
  ctx.fillStyle='#4a9a78'; ctx.fillRect(x+5,cy+31,(w-10)*prog,3);
  // 底部条
  ctx.fillStyle='rgba(200,230,220,0.35)'; ctx.fillRect(x+w/2-12,y+h-3,24,2);
}

/* ==================== 结尾过场：中央大厦的来电 ==================== */
const L5END_BEATS=[
  {who:'旁白',shot:'clinic',cue:'radio',text:'血清送进收容帐篷。刚在诊所里坐下，对讲机又响了。'},
  {who:'科研人员',shot:'clinic',text:'喂！还活着吗？'},
  {who:'维特',shot:'clinic',cue:'grab',text:'你们在哪？我要怎么找到你们？'},
  {who:'科研人员',shot:'clinic',cue:'cheer',text:'万幸啊！你居然还活着！他还活着！'},
  {who:'旁白',shot:'clinic',text:'嘈杂声和欢呼声～'},
  {who:'维特',shot:'clinic',text:'好了，告诉我要怎么找到你们？'},
  {who:'科研人员',shot:'clinic',text:'哦！当然！在中央大厦，可能不太好找，但你往市中心走就能看见，一栋塔式建筑，头顶尖尖的。'},
  {who:'维特',shot:'clinic',text:'我知道了，那我……'},
  {who:'旁白',shot:'clinic',cue:'radioDie',text:'滋滋滋～'},
  {who:'维特',shot:'clinic',text:'见鬼，怎么又坏了。'},
  {who:'旁白',shot:'exit',text:'我把坏掉的对讲机塞回兜里，走出了诊所。'},
  {who:'旁白',shot:'body',cue:'spot',text:'一个穿西装的丧尸倒在墙边，胸口别着一张工作证。'},
  {who:'维特',shot:'id',cue:'idcard',text:'中央大厦……3016，财务员。'},
  {who:'旁白',shot:'phone',cue:'phoneUp',text:'我把工作证收进兜里，摸出手机。'},
  {who:'旁白',shot:'phone',cue:'signal',text:'屏幕上跳出两格信号——市里，居然有信号了。'},
  {who:'维特',shot:'phone',cue:'nav',text:'导航到中央大厦。'},
  {who:'旁白',shot:'walk',cue:'walkOff',text:'尖顶就在楼群尽头。我跟着箭头，往市中心走。'},
];
const L5END={
  active:false,ended:false,i:-1,who:'旁白',text:'',chars:0,acc:0,pause:0,t:0,
  shot:'clinic',shotT:0,titleOn:false,titleT:0,
  radioT:-1,grabT:-1,cheerT:-1,dieT:-1,spotT:-1,idT:-1,phoneT:-1,sigT:-1,navT:-1,walkT:-1,
  sparks:[]
};
const L5END_SHOT_LABEL={
  clinic:'C 城 · 临时收容点 · 上午',
  exit:'C 城东街 · 上午',
  body:'C 城东街 · 上午',
  id:'中央大厦 · 工作证',
  phone:'C 城东街 · 上午',
  walk:'C 城 · 市中心方向'
};

function l5StartEndCine(){
  const E=L5END;
  if(E.active) return;
  E.active=true; E.ended=false; E.i=-1;
  E.t=0; E.shot='clinic'; E.shotT=0;
  E.titleOn=false; E.titleT=0;
  E.radioT=-1; E.grabT=-1; E.cheerT=-1; E.dieT=-1;
  E.spotT=-1; E.idT=-1; E.phoneT=-1; E.sigT=-1; E.navT=-1; E.walkT=-1;
  E.sparks=[];
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  GAME.tut=false; GAME.tutPending=false;
  player.aiming=false; player.panHeld=false; player.moving=false;
  l5EndShow(0);
}
function l5EndShow(i){
  const E=L5END, B=L5END_BEATS;
  E.i=clamp(i,0,B.length-1);
  const b=B[E.i];
  E.who=b.who; E.text=b.text;
  E.chars=0; E.acc=0; E.pause=0;
  if(b.shot&&b.shot!==E.shot){ E.shot=b.shot; E.shotT=0; }
  if(b.cue) l5EndCue(b.cue);
}
function l5EndCue(cue){
  const E=L5END;
  if(cue==='radio'){
    E.radioT=0;
    sfx('beep',{vol:0.55}); sfx('rustle',{vol:0.65});
  }else if(cue==='grab'){
    E.grabT=0; sfx('rustle',{vol:0.75});
  }else if(cue==='cheer'){
    E.cheerT=0; sfx('cheer',{vol:0.7});
  }else if(cue==='radioDie'){
    E.dieT=0;
    sfx('bang',{vol:0.4}); sfx('panclink',{vol:0.4}); sfx('rustle',{vol:0.7});
    for(let i=0;i<18;i++){
      const a=Math.random()*Math.PI*2, sp=16+Math.random()*54;
      E.sparks.push({x:0,y:0,vx:Math.cos(a)*sp,vy:-Math.abs(Math.sin(a))*sp-20,
        life:0.4+Math.random()*0.6,t:0});
    }
  }else if(cue==='spot'){
    E.spotT=0; sfx('beep',{vol:0.22});
  }else if(cue==='idcard'){
    E.idT=0; sfx('pickup',{vol:0.5});
  }else if(cue==='phoneUp'){
    E.phoneT=0; sfx('pickup',{vol:0.55}); sfx('sms',{vol:0.32});
  }else if(cue==='signal'){
    E.sigT=0; sfx('sms',{vol:0.5});
  }else if(cue==='nav'){
    E.navT=0; sfx('ui',{vol:0.6});
  }else if(cue==='walkOff'){
    E.walkT=0; sfx('footstep',{vol:0.35});
  }
}
function l5EndAdvance(){
  if(typeof l6IntroActive==='function'&&l6IntroActive()){ l6IntroAdvance(); return; }
  const E=L5END;
  if(!E.active||E.ended) return;
  if(E.titleOn){ l5HandOff(); return; }
  if(E.chars<E.text.length){ E.chars=E.text.length; E.pause=0; return; }
  if(E.i>=L5END_BEATS.length-1){
    E.titleOn=true; E.titleT=0;
    sfx('ui',{vol:0.45});
    return;
  }
  l5EndShow(E.i+1);
  sfx('ui',{vol:0.3});
}
function l5EndSkip(){
  if(typeof l6IntroActive==='function'&&l6IntroActive()){ l6IntroSkip(); return; }
  l5EndFinish();
}
function l5EndFinish(){
  const E=L5END;
  if(!E.active||E.ended) return;
  E.ended=true; E.active=false;
  finishCine(true);
}
function l5HandOff(){
  if(typeof l6IntroStart==='function'){ l6IntroStart(); return; }
  l5EndFinish();
}
function l5EndUpdate(dt){
  if(typeof l6IntroActive==='function'&&l6IntroActive()){ l6IntroUpdate(dt); return; }
  const E=L5END;
  if(!E.active) return;
  E.t+=dt; E.shotT+=dt;
  if(E.radioT>=0) E.radioT+=dt;
  if(E.grabT>=0) E.grabT+=dt;
  if(E.cheerT>=0) E.cheerT+=dt;
  if(E.dieT>=0) E.dieT+=dt;
  if(E.spotT>=0) E.spotT+=dt;
  if(E.idT>=0) E.idT+=dt;
  if(E.phoneT>=0) E.phoneT+=dt;
  if(E.sigT>=0) E.sigT+=dt;
  if(E.navT>=0) E.navT+=dt;
  if(E.walkT>=0) E.walkT+=dt;
  for(let i=E.sparks.length-1;i>=0;i--){
    const p=E.sparks[i];
    p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=90*dt;
    if(p.t>=p.life) E.sparks.splice(i,1);
  }
  if(E.titleOn){
    E.titleT+=dt;
    if(E.titleT>4.8) l5HandOff();
    return;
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

/* ---------- 过场绘制小工具 ---------- */
function l5EndEase(p){ p=clamp(p,0,1); return p*p*(3-2*p); }
function l5EndPanel(x,y,w,h,col,a){
  ctx.globalAlpha=a===undefined?1:a;
  P(ctx,x+2,y+3,w,h,'rgba(0,0,0,0.35)');
  P(ctx,x,y,w,h,col);
  ctx.globalAlpha=1;
}
function l5EndWalkie(x,y,s,state,t){
  ctx.save();
  ctx.translate(x,y); ctx.rotate(-0.08); ctx.scale(s,s);
  P(ctx,4,-19,2,11,'#0d0f13');
  P(ctx,3,-20,4,2,'#3b4148');
  P(ctx,-9,-7,18,15,'#14161a');
  P(ctx,-8,-6,16,13,'#2c3138');
  P(ctx,-7,-6,14,3,'#3b414a');
  for(let i=0;i<4;i++) P(ctx,-6,-2+i*2.6,8,1,'#161a1f');
  const on=state==='dead'?'#e04a3a':(state==='off'?'#33403a':(Math.sin(t*9)>0?'#6aff9a':'#1d5c34'));
  P(ctx,4,-3,3,2,on);
  P(ctx,2,-9,4,2,'#4b525c');
  P(ctx,-11,-2,2,6,'#3f454e');
  ctx.font='bold 4px '+FONT; ctx.fillStyle='#98a2aa'; ctx.textAlign='left';
  ctx.fillText('CITY',-6,6);
  ctx.restore();
  if(state==='talk'||state==='cheer'){
    const amp=state==='cheer'?1.6:1;
    ctx.save(); ctx.translate(x,y);
    for(let i=0;i<3;i++){
      const ph=((t*1.5+i*0.34)%1);
      ctx.globalAlpha=(1-ph)*0.5;
      ctx.strokeStyle=state==='cheer'?'#a8e8b4':'#9ad6ff'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(11,0,5+ph*21*amp,-0.72,0.72); ctx.stroke();
    }
    ctx.globalAlpha=0.8;
    for(let i=0;i<4;i++){
      const h=2+Math.abs(Math.sin(t*15+i*1.7))*6*amp;
      ctx.fillStyle=state==='cheer'?'#a8ffc0':'#8affb8';
      ctx.fillRect(13+i*3,-h/2,1,h);
    }
    ctx.globalAlpha=1; ctx.restore();
  }
}
function l5EndSprite(spr,x,y,scale,frameMode){
  // 以脚底为锚点绘制角色
  const w=spr.width*scale, h=spr.height*scale;
  ctx.drawImage(spr,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));
}
function l5EndCorpse(x,y,E){
  const t=E.t;
  ctx.save();
  ctx.translate(x,y);
  // 血泊
  ctx.fillStyle='rgba(62,12,10,0.5)';
  ctx.beginPath(); ctx.ellipse(6,1,25,6,0.1,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(96,18,14,0.32)';
  ctx.beginPath(); ctx.ellipse(-8,2,12,4,-0.2,0,Math.PI*2); ctx.fill();
  // 腿
  P(ctx,-16,-13,24,9,'#333943');
  P(ctx,4,-11,26,8,'#3d434c');
  P(ctx,26,-10,8,5,'#23282e');
  P(ctx,-18,-6,20,5,'#2b3038');
  // 西装躯干，靠墙歪着
  ctx.save(); ctx.rotate(-0.16);
  P(ctx,-12,-40,25,34,'#3a4451');
  P(ctx,-12,-40,25,4,'#4d5a6a');
  P(ctx,-4,-35,10,26,'#c6c1ae');
  P(ctx,-1,-33,3,20,'#5e2522');
  P(ctx,-10,-30,6,3,'#2c333d');
  // 手臂垂地
  P(ctx,-18,-30,7,8,'#39434f');
  P(ctx,-19,-24,6,17,'#39434f');
  P(ctx,-20,-9,7,4,'#9aa284');
  P(ctx,12,-30,6,10,'#39434f');
  P(ctx,15,-21,6,14,'#39434f');
  P(ctx,16,-8,6,4,'#9aa284');
  // 头
  P(ctx,-6,-55,17,16,'#a2ab84');
  P(ctx,-6,-55,17,5,'#2f2b26');
  P(ctx,-3,-49,4,3,'#e9f0df'); P(ctx,4,-49,4,3,'#e9f0df');
  P(ctx,-3,-48,2,2,'#1a1c16'); P(ctx,5,-48,2,2,'#1a1c16');
  P(ctx,2,-45,4,1,'#5e6250');
  P(ctx,8,-53,4,2,'#5e1412'); P(ctx,9,-51,2,3,'#5e1412');
  // 工作证
  const gl=-32+Math.sin(t*3)*1.2;
  P(ctx,1,gl,12,16,'#d9d5c7');
  P(ctx,1,gl,12,4,'#34526e');
  P(ctx,3,gl+6,7,6,'#8d938a');
  P(ctx,3,gl+7,6,2,'#6a7068');
  P(ctx,3,gl+13,8,1,'#7c8078');
  // 工作证反光
  if(E.spotT>=0){
    const pulse=0.5+0.5*Math.sin(t*5.2);
    ctx.globalAlpha=0.35+0.35*pulse;
    const gg=ctx.createRadialGradient(7,gl+7,1,7,gl+7,16);
    gg.addColorStop(0,'rgba(210,236,255,0.9)');
    gg.addColorStop(1,'rgba(170,210,255,0)');
    ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(7,gl+7,16,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    ctx.fillStyle='#f2f8ff';
    ctx.fillRect(9,gl+4,3,1); ctx.fillRect(13,gl+2,1,1);
  }
  ctx.restore();
  ctx.restore();
}

/* ---------- 场景 1：诊所内 ---------- */
function l5EndDrawClinic(E){
  const t=E.t;
  ctx.save();
  ctx.translate(Math.sin(t*0.55)*1.1,Math.sin(t*0.83)*0.6);
  // 墙面
  const wg=ctx.createLinearGradient(0,14,0,218);
  wg.addColorStop(0,'#1b2324'); wg.addColorStop(0.45,'#3f4b48'); wg.addColorStop(1,'#5a6560');
  ctx.fillStyle=wg; ctx.fillRect(-6,14,VW+12,204);
  ctx.strokeStyle='rgba(16,20,20,0.22)'; ctx.lineWidth=1;
  for(let x=6;x<VW;x+=32){ ctx.beginPath(); ctx.moveTo(x,14); ctx.lineTo(x,218); ctx.stroke(); }
  for(let y=40;y<218;y+=26){ ctx.beginPath(); ctx.moveTo(-6,y); ctx.lineTo(VW+6,y); ctx.stroke(); }
  // 水渍
  for(const s of [[196,58,30,44],[420,36,22,36],[512,120,16,30]]){
    ctx.globalAlpha=0.12;
    ctx.fillStyle='#1c2624';
    ctx.beginPath(); ctx.ellipse(s[0],s[1],s[2],s[3],0.2,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  // 墙裙
  P(ctx,-6,178,VW+12,3,'#232b2a');
  P(ctx,-6,181,VW+12,37,'#46514c');
  P(ctx,-6,181,VW+12,2,'rgba(255,255,255,0.05)');
  // 吊灯
  P(ctx,298,14,44,4,'#121718');
  P(ctx,314,18,12,10,'#2a3233');
  P(ctx,305,28,30,4,'#c9d2c9');
  const lampF=0.78+0.18*Math.sin(t*7.3)+0.04*Math.sin(t*31);
  const lampG=ctx.createRadialGradient(320,32,4,320,32,130);
  lampG.addColorStop(0,'rgba(255,232,180,'+(0.20*lampF).toFixed(3)+')');
  lampG.addColorStop(1,'rgba(255,220,160,0)');
  ctx.fillStyle=lampG; ctx.fillRect(190,20,260,200);
  // 窗
  const wx=42, wy=36, ww=136, wh=108;
  P(ctx,wx-8,wy-8,ww+16,wh+16,'#b8c2c0');
  P(ctx,wx-5,wy-5,ww+10,wh+10,'#7f8d8c');
  const sky=ctx.createLinearGradient(0,wy,0,wy+wh);
  sky.addColorStop(0,'#46536d'); sky.addColorStop(0.5,'#a87a6a'); sky.addColorStop(1,'#f2c68e');
  ctx.fillStyle=sky; ctx.fillRect(wx,wy,ww,wh);
  const sunG=ctx.createRadialGradient(wx+102,wy+72,2,wx+102,wy+72,62);
  sunG.addColorStop(0,'rgba(255,238,196,0.75)');
  sunG.addColorStop(1,'rgba(255,210,150,0)');
  ctx.fillStyle=sunG; ctx.fillRect(wx,wy,ww,wh);
  ctx.fillStyle='#f6dca6'; ctx.beginPath(); ctx.arc(wx+102,wy+72,4,0,Math.PI*2); ctx.fill();
  // 窗外天际线
  ctx.fillStyle='#6b554f';
  for(let i=0;i<7;i++){
    const rng=l5Rng(1201+i*37);
    ctx.fillRect(wx+4+i*19,wy+wh-18-rng()*18,15,24);
  }
  ctx.fillStyle='#3a3438';
  for(let i=0;i<6;i++){
    const rng=l5Rng(2201+i*53);
    ctx.fillRect(wx+2+i*23,wy+wh-10-rng()*12,19,16);
  }
  // 玻璃反光
  ctx.globalAlpha=0.09; ctx.fillStyle='#e8f2ff';
  ctx.beginPath();
  ctx.moveTo(wx,wy); ctx.lineTo(wx+34,wy); ctx.lineTo(wx,wy+wh*0.7); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  // 窗框
  P(ctx,wx+ww/2-1,wy,3,wh,'#aab5b3');
  P(ctx,wx,wy+wh/2-1,ww,3,'#aab5b3');
  P(ctx,wx-10,wy+wh+6,ww+20,5,'#d5dedb');
  P(ctx,wx-12,wy+wh+11,ww+24,3,'#8b9694');
  // 晨光光柱
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const sg=ctx.createLinearGradient(0,wy+wh,0,236);
  sg.addColorStop(0,'rgba(255,224,176,0.12)');
  sg.addColorStop(1,'rgba(255,214,160,0)');
  ctx.fillStyle=sg;
  ctx.beginPath();
  ctx.moveTo(wx+6,wy+wh); ctx.lineTo(wx+ww-4,wy+wh);
  ctx.lineTo(wx+ww+96,236); ctx.lineTo(wx+34,236); ctx.closePath();
  ctx.fill();
  ctx.restore();
  // 光柱里的尘
  for(let i=0;i<26;i++){
    const ph=(t*0.05+i*0.037)%1;
    const dx=wx+14+((i*53+ph*220)%(ww+110));
    const dy=wy+wh+((i*31+ph*94)%54);
    ctx.globalAlpha=0.08+0.1*Math.sin(t*1.3+i);
    ctx.fillStyle='#ffe8bc';
    ctx.fillRect(dx,dy-Math.sin(ph*Math.PI)*10,1,1);
  }
  ctx.globalAlpha=1;
  // 右侧门
  const dx=556, dy=98, dw=66, dh=130;
  P(ctx,dx-6,dy-6,dw+12,dh+6,'#7f8b89');
  P(ctx,dx,dy,dw,dh,'#101718');
  const dg=ctx.createLinearGradient(0,dy,0,dy+dh);
  dg.addColorStop(0,'#1b2426'); dg.addColorStop(1,'#0a0f10');
  ctx.fillStyle=dg; ctx.fillRect(dx+2,dy+2,dw-4,dh-2);
  // 门玻璃
  P(ctx,dx+10,dy+12,dw-20,44,'#2c3a3c');
  ctx.globalAlpha=0.22; ctx.fillStyle='#d8c49c'; ctx.fillRect(dx+12,dy+14,dw-24,40); ctx.globalAlpha=1;
  P(ctx,dx+10,dy+12,dw-20,3,'#4e5a58');
  // 推杆
  P(ctx,dx+10,dy+80,dw-20,3,'#9aa3a0');
  P(ctx,dx+16,dy+76,3,10,'#6e7774'); P(ctx,dx+47,dy+76,3,10,'#6e7774');
  // EXIT 灯
  P(ctx,dx+17,dy-22,32,11,'#0f251c');
  ctx.font='bold 7px '+FONT; ctx.textAlign='center';
  ctx.fillStyle='#63d68f'; ctx.fillText('EXIT',dx+33,dy-14);
  ctx.globalAlpha=0.35+0.25*Math.sin(t*2.6);
  ctx.fillStyle='#63d68f'; ctx.fillRect(dx+17,dy-22,32,1);
  ctx.globalAlpha=1; ctx.textAlign='left';
  // 门口地面光
  const doorGlow=ctx.createRadialGradient(dx+dw/2,232,4,dx+dw/2,232,64);
  doorGlow.addColorStop(0,'rgba(255,214,150,0.20)');
  doorGlow.addColorStop(1,'rgba(255,200,130,0)');
  ctx.fillStyle=doorGlow; ctx.fillRect(dx-50,190,dw+100,46);
  // 左侧药品柜
  P(ctx,8,148,84,82,'#59635f');
  P(ctx,11,151,78,76,'#45504c');
  P(ctx,11,151,78,2,'#75807b');
  for(let s=0;s<3;s++){
    const sy=160+s*22;
    P(ctx,13,sy,74,2,'#7c8781');
    for(let i=0;i<5;i++){
      const rng=l5Rng(3301+s*91+i*17);
      P(ctx,16+i*14,sy-8-rng()*5,6,8+rng()*5,
        ['#b8c2b2','#9aa8a0','#c8b48a','#8e9a92'][(i+s)%4]);
    }
  }
  P(ctx,8,148,84,3,'#6e7a75');
  // 输液架
  P(ctx,286,112,2,116,'#9aa4a1');
  P(ctx,278,110,18,3,'#7e8886');
  P(ctx,260,118,20,26,'#c8d4ce');
  P(ctx,260,118,20,4,'#e0e9e4');
  ctx.globalAlpha=0.28; ctx.fillStyle='#d8e8e0'; ctx.fillRect(263,124,14,18); ctx.globalAlpha=1;
  ctx.strokeStyle='#8f9a96'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(270,144); ctx.quadraticCurveTo(258,176,272,200); ctx.stroke();
  // 地面
  P(ctx,-6,218,VW+12,120,'#4a463e');
  P(ctx,-6,218,VW+12,3,'#5e594f');
  for(let i=0;i<7;i++){
    ctx.globalAlpha=0.16;
    ctx.fillStyle='#2c2a26';
    ctx.fillRect(-6,226+i*15,VW+12,1);
    ctx.globalAlpha=1;
  }
  // 办公桌
  P(ctx,316,188,216,10,'#7c847e');
  P(ctx,316,188,216,3,'#9aa39c');
  P(ctx,318,198,212,32,'#5f6762');
  P(ctx,326,204,88,22,'#4d554f');
  P(ctx,424,204,96,22,'#4d554f');
  P(ctx,326,210,88,2,'#6c7570');
  P(ctx,424,210,96,2,'#6c7570');
  P(ctx,338,208,12,2,'#252b28'); P(ctx,442,208,12,2,'#252b28');
  P(ctx,316,230,8,6,'#3d4440'); P(ctx,524,230,8,6,'#3d4440');
  // 桌上：保温箱（空了）
  ctx.drawImage(ART.l5.cooler,340,164);
  ctx.globalAlpha=0.22+0.12*Math.sin(t*2.2);
  ctx.fillStyle='#ff9a8a'; ctx.fillRect(344,176,14,10);
  ctx.globalAlpha=1;
  // 桌上的纸
  ctx.save(); ctx.translate(392,178); ctx.rotate(-0.08);
  P(ctx,0,0,36,16,'#c7c1af'); P(ctx,3,3,28,1,'#8d8878'); P(ctx,3,6,20,1,'#8d8878');
  ctx.restore();
  // 杯子
  P(ctx,506,172,13,16,'#39413f'); P(ctx,506,172,13,3,'#5a635f');
  P(ctx,519,176,3,7,'#39413f');
  // 维特：抓对讲机时先走到桌边，再把它拿起来贴到嘴边
  const walkDur=1.15, liftDur=0.4;
  let vx=214, walkF=4;
  if(E.grabT>=0){
    vx=Math.round(lerp(214,420,l5EndEase(clamp(E.grabT/walkDur,0,1))));
    if(E.grabT<walkDur) walkF=Math.floor(E.grabT*8)%4;
  }
  const bob=(E.who==='维特'&&(E.grabT<0||E.grabT>=walkDur)?Math.sin(t*18)*0.7:0);
  const vy=228+bob;
  ctx.fillStyle='rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.ellipse(vx,229,20,5,0,0,Math.PI*2); ctx.fill();
  l5EndSprite(ART.player.right[walkF],vx,vy,2,0);
  // 对讲机位置：桌上 → 抬手贴到嘴边（手臂只伸半条小臂，不再拉成橡皮筋）
  let wpos={x:452,y:181,s:1};
  let liftK=0;
  if(E.grabT>=0&&E.grabT>walkDur){
    liftK=l5EndEase(clamp((E.grabT-walkDur)/liftDur,0,1));
    wpos={x:lerp(452,vx+21,liftK),y:lerp(181,162,liftK),s:1};
    const hx=wpos.x-9, hy=wpos.y+3;
    const sx=vx+4, sy=171;
    const ex=lerp(437,435,liftK), ey=lerp(179,180,liftK);
    ctx.lineCap='round';
    ctx.strokeStyle='#6b2323'; ctx.lineWidth=8;
    ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(ex,ey); ctx.lineTo(hx,hy); ctx.stroke();
    ctx.strokeStyle='#8a2f2f'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(ex,ey); ctx.lineTo(hx,hy); ctx.stroke();
    ctx.lineCap='butt';
    P(ctx,wpos.x-15,wpos.y-4,13,10,'#d8a88a');
    P(ctx,wpos.x-15,wpos.y-4,13,1,'#e8c2a4');
  }
  const wstate=E.dieT>=0?'dead':(E.radioT>=0?(E.cheerT>=0&&E.cheerT<2.6?'cheer':'talk'):'off');
  let wkx=wpos.x, wky=wpos.y;
  if(E.dieT>=0&&E.dieT<0.7){
    const sh=(1-E.dieT/0.7)*3;
    wkx+=Math.sin(t*46)*sh; wky+=Math.sin(t*31)*sh*0.6;
  }
  l5EndWalkie(wkx,wky,wpos.s,wstate,t);
  // 扣在机身侧面的手指
  if(liftK>0.35&&E.dieT<0){
    P(ctx,wkx-11,wky-3,10,10,'#d8a88a');
    P(ctx,wkx-11,wky-3,10,1,'#e8c2a4');
    ctx.globalAlpha=0.3; ctx.fillStyle='#a97a5e';
    ctx.fillRect(wkx-10,wky+1,8,1); ctx.fillRect(wkx-10,wky+4,8,1);
    ctx.globalAlpha=1;
  }
  // 火花
  for(const p of E.sparks){
    const k=1-p.t/p.life;
    if(k<=0) continue;
    ctx.globalAlpha=clamp(k,0,1);
    ctx.fillStyle=k>0.55?'#fff4d8':'#ffd98c';
    ctx.fillRect(Math.round(wkx+p.x),Math.round(wky+p.y),k>0.5?2:1,k>0.5?2:1);
  }
  ctx.globalAlpha=1;
  // 损坏的烟
  if(E.dieT>=0){
    for(let i=0;i<5;i++){
      const ph=((E.dieT*0.5+i*0.2)%1);
      ctx.globalAlpha=(1-ph)*0.18;
      ctx.fillStyle='#7d8580';
      ctx.beginPath(); ctx.arc(wkx+ph*10*Math.sin(i),wky-8-ph*24,2+ph*5,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  // 近景暗角
  const vg=ctx.createRadialGradient(VW/2,VH*0.42,VH*0.3,VW/2,VH/2,VH*0.92);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(3,5,7,0.55)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
  ctx.restore();
}

/* ---------- 场景 2：C 城东街 ---------- */
function l5EndSkyline(cam,E){
  const px=-cam*0.22;
  ctx.fillStyle='#7d6b67';
  for(let i=0;i<26;i++){
    const rng=l5Rng(6101+i*41);
    const w=22+rng()*38, h=20+rng()*58;
    const x=px+i*54-80;
    ctx.fillRect(x,152-h,w,h);
    if(rng()<0.3) ctx.fillRect(x+w*0.55,152-h-9,2,9);
  }
  // 市中心的尖顶地标
  const tx=px+560;
  ctx.fillStyle='#6d5c5b';
  ctx.fillRect(tx-16,88,32,64);
  ctx.fillRect(tx-10,74,20,14);
  ctx.beginPath();
  ctx.moveTo(tx-7,74); ctx.lineTo(tx,48); ctx.lineTo(tx+7,74); ctx.closePath(); ctx.fill();
  ctx.fillRect(tx-1,36,2,13);
  if(Math.sin(E.t*2.2)>0){ ctx.fillStyle='#e05a48'; ctx.fillRect(tx-1,34,2,2); }
  ctx.fillStyle='#514648';
  for(let i=0;i<22;i++){
    const rng=l5Rng(7101+i*59);
    const w=30+rng()*42, h=10+rng()*44;
    const x=px*1.7+i*60-60;
    ctx.fillRect(x,214-h,w,h);
  }
}

function l5EndClinicFacade(x){
  P(ctx,x+4,84,160,130,'#7b8377');
  P(ctx,x+4,84,160,3,'#a1a89b');
  ctx.fillStyle='rgba(52,58,52,0.20)';
  for(let i=0;i<9;i++) ctx.fillRect(x+4,94+i*13,160,1);
  for(let i=0;i<7;i++) ctx.fillRect(x+16+i*22,84,1,130);
  P(ctx,x,80,168,6,'#5c635a');
  P(ctx,x,80,168,2,'#949b8f');
  // 招牌
  P(ctx,x+16,58,132,22,'#1c2c26');
  P(ctx,x+18,60,128,18,'#284238');
  ctx.font='bold 9px '+FONT; ctx.fillStyle='#d3e7da'; ctx.textAlign='center';
  ctx.fillText('东 街 诊 所',x+84,73);
  ctx.textAlign='left';
  // 红十字
  P(ctx,x+24,92,4,14,'#a84a46');
  P(ctx,x+19,97,14,4,'#a84a46');
  // 窗
  P(ctx,x+118,96,34,30,'#39443f');
  P(ctx,x+121,99,28,24,'#202b28');
  P(ctx,x+134,96,2,30,'#59645d');
  P(ctx,x+118,110,34,2,'#59645d');
  ctx.globalAlpha=0.22; ctx.fillStyle='#ffd9a0'; ctx.fillRect(x+121,99,13,12); ctx.globalAlpha=1;
  // 门洞
  const dx=x+62, dw=48;
  P(ctx,dx-3,112,dw+6,102,'#4c524a');
  P(ctx,dx,115,dw,99,'#0d1412');
  const dg=ctx.createLinearGradient(0,115,0,214);
  dg.addColorStop(0,'rgba(255,214,150,0.22)');
  dg.addColorStop(1,'rgba(255,200,130,0.03)');
  ctx.fillStyle=dg; ctx.fillRect(dx,115,dw,99);
  P(ctx,dx+3,150,14,64,'#1b2320');
  P(ctx,dx+33,164,12,50,'#1b2320');
  // 敞开的门扇
  P(ctx,dx+dw-1,118,9,96,'#5a6156');
  P(ctx,dx+dw-1,118,9,2,'#7d8678');
  P(ctx,dx+2,118,3,96,'#5a6156');
  P(ctx,dx+dw+1,164,2,6,'#b8b09a');
  // EXIT 灯
  P(ctx,dx+13,102,26,9,'#0e2a20');
  ctx.font='bold 6px '+FONT; ctx.fillStyle='#63d68f'; ctx.textAlign='center';
  ctx.fillText('EXIT',dx+26,109);
  ctx.textAlign='left';
  // 台阶
  P(ctx,dx-10,214,dw+20,4,'#8b8a80');
  P(ctx,dx-4,210,dw+8,4,'#75746a');
  // 墙根水渍
  ctx.globalAlpha=0.16; ctx.fillStyle='#2e3830';
  ctx.beginPath(); ctx.ellipse(x+30,212,20,3,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x+150,212,14,3,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
}

function l5EndPipeWall(x){
  P(ctx,x,116,44,98,'#6b6158');
  P(ctx,x,116,44,3,'#83786c');
  P(ctx,x+6,104,3,110,'#4e4a44');
  P(ctx,x+20,112,2,102,'#5c564e');
  P(ctx,x+34,108,3,106,'#4e4a44');
  P(ctx,x+6,150,3,4,'#3c3833');
  P(ctx,x+22,148,16,18,'#55524a');
  P(ctx,x+24,151,12,8,'#2c2f2a');
  ctx.globalAlpha=0.35; ctx.font='bold 10px '+FONT; ctx.fillStyle='#b0584a';
  ctx.textAlign='center'; ctx.fillText('X',x+37,192);
  ctx.textAlign='left'; ctx.globalAlpha=1;
}

function l5EndShopFacade(x){
  P(ctx,x,100,140,114,'#6e6259');
  P(ctx,x,100,140,3,'#8f8276');
  P(ctx,x+8,78,124,20,'#2a2220');
  ctx.font='bold 8px '+FONT; ctx.fillStyle='#d8b98a'; ctx.textAlign='center';
  ctx.fillText('CITY  MART',x+70,91);
  ctx.textAlign='left';
  // 卷帘门
  const sx=x+14, sy=116, sw=112, sh=98;
  P(ctx,sx-3,sy-3,sw+6,sh+3,'#3c3a36');
  P(ctx,sx,sy,sw,sh,'#5a5a52');
  for(let i=0;i<16;i++) P(ctx,sx,sy+i*6,sw,1,'#4a4a44');
  ctx.fillStyle='#20211f';
  ctx.beginPath();
  ctx.moveTo(sx+30,sy+40); ctx.lineTo(sx+62,sy+34); ctx.lineTo(sx+70,sy+62);
  ctx.lineTo(sx+44,sy+70); ctx.lineTo(sx+26,sy+56); ctx.closePath(); ctx.fill();
  ctx.font='bold 9px '+FONT; ctx.fillStyle='rgba(180,70,54,0.5)';
  ctx.fillText('RUN',sx+66,sy+88);
  ctx.textAlign='left';
}

function l5EndAlley(x,w){
  P(ctx,x,52,w,162,'#1b1c1f');
  P(ctx,x+5,112,w-10,102,'#0c0d0f');
  for(let i=0;i<4;i++){
    P(ctx,x+6,86+i*24,w-14,2,'#26282a');
    P(ctx,x+8,86+i*24,2,24,'#202224');
  }
  P(ctx,x+7,188,w-16,26,'#2c3a33');
  P(ctx,x+7,188,w-16,3,'#3e4e45');
  P(ctx,x+9,194,w-20,2,'#232e28');
  ctx.fillStyle='rgba(40,60,54,0.35)';
  ctx.beginPath(); ctx.ellipse(x+w/2,216,w*0.4,4,0,0,Math.PI*2); ctx.fill();
}

function l5EndAptFacade(x,w){
  P(ctx,x,70,w,144,'#6d605c');
  P(ctx,x,70,w,3,'#8d7d75');
  P(ctx,x-3,64,w+6,6,'#514746');
  for(let r=0;r<4;r++){
    for(let c=0;c<3;c++){
      const wx=x+14+c*42, wy=82+r*32;
      P(ctx,wx-3,wy-3,26,26,'#4e4442');
      P(ctx,wx,wy,20,20,'#20242a');
      const rng=l5Rng(9101+Math.round(x)+c*7+r*13);
      if(rng()<0.28){
        ctx.globalAlpha=0.42; ctx.fillStyle='#ffcb86'; ctx.fillRect(wx,wy,20,20); ctx.globalAlpha=1;
        P(ctx,wx+9,wy,2,20,'#4e4442');
      }else{
        P(ctx,wx+9,wy,2,20,'#4e4442');
        if(rng()<0.35){
          ctx.fillStyle='#12161a';
          ctx.beginPath();
          ctx.moveTo(wx+2,wy+2); ctx.lineTo(wx+13,wy+7); ctx.lineTo(wx+7,wy+17);
          ctx.closePath(); ctx.fill();
        }
      }
    }
  }
  ctx.fillStyle='#38332f';
  ctx.fillRect(x+20,96,3,118);
  ctx.fillRect(x+w-24,96,3,118);
  for(let i=0;i<5;i++) ctx.fillRect(x+20,100+i*24,w-44,2);
  P(ctx,x+w-18,150,14,12,'#7d7a70');
}

function l5EndNoodleShop(x,w){
  P(ctx,x,104,w,110,'#6a5b50');
  P(ctx,x,104,w,3,'#87756a');
  for(let i=0;i<6;i++) P(ctx,x+2+i*16,86,14,16,i%2?'#8f3a34':'#c8b8a0');
  P(ctx,x,84,w,4,'#4a3f3a');
  ctx.font='bold 9px '+FONT; ctx.fillStyle='#e0c9a4'; ctx.textAlign='center';
  ctx.fillText('面 · 馆',x+w/2,78);
  ctx.textAlign='left';
  P(ctx,x+10,120,w-20,94,'#141413');
  P(ctx,x+12,122,w-24,90,'#26221e');
  ctx.globalAlpha=0.22; ctx.fillStyle='#ffd9a0'; ctx.fillRect(x+w/2-14,140,28,12); ctx.globalAlpha=1;
  P(ctx,x+w-22,138,14,18,'#1b2126');
}

function l5EndBrickWall(x,w){
  P(ctx,x,106,w,108,'#77645a');
  P(ctx,x,106,w,3,'#8d7a6d');
  ctx.fillStyle='rgba(58,44,38,0.35)';
  for(let r=0;r<9;r++){
    const yy=112+r*12;
    ctx.fillRect(x,yy,w,1);
    const off=(r%2)?7:0;
    for(let c=0;c<Math.floor(w/14)+1;c++) ctx.fillRect(x+off+c*14,yy,1,12);
  }
  ctx.strokeStyle='rgba(60,58,54,0.5)'; ctx.lineWidth=1;
  for(let i=0;i<10;i++){
    ctx.beginPath();
    ctx.moveTo(x+i*(w/10),96); ctx.lineTo(x+i*(w/10)+8,106);
    ctx.stroke();
  }
  // 陈年血迹
  ctx.globalAlpha=0.22; ctx.fillStyle='#4a1210';
  ctx.beginPath(); ctx.ellipse(x+w*0.42,174,12,17,0.1,0,Math.PI*2); ctx.fill();
  ctx.fillRect(x+w*0.43,188,7,13);
  ctx.globalAlpha=1;
}

function l5EndStreetLamp(x){
  P(ctx,x,120,3,94,'#3d3b36');
  P(ctx,x-5,214,13,4,'#2e2c28');
  P(ctx,x-4,118,11,3,'#3d3b36');
  P(ctx,x-2,112,9,7,'#22261f');
  ctx.globalAlpha=0.4;
  const g=ctx.createRadialGradient(x+2,122,1,x+2,122,14);
  g.addColorStop(0,'rgba(255,224,164,0.7)');
  g.addColorStop(1,'rgba(255,210,140,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x+2,122,14,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  ctx.strokeStyle='rgba(30,28,26,0.45)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(x+1,112); ctx.quadraticCurveTo(x+30,100,x+60,108); ctx.stroke();
}

function l5EndDebris(x){
  const rng=l5Rng(12001+Math.round(x));
  for(let i=0;i<3;i++){
    const px=x+rng()*14, py=216+rng()*8;
    P(ctx,px,py,4+rng()*4,1,'rgba(205,198,180,0.5)');
  }
  P(ctx,x+6,222,3,2,'#54504a');
  P(ctx,x+12,224,2,2,'#4a4742');
  if(rng()<0.5){
    ctx.fillStyle='#23262a';
    ctx.beginPath(); ctx.ellipse(x+20,222,6,5,0,0,Math.PI*2); ctx.fill();
  }
}

function l5EndStreetBase(cam,E){
  const t=E.t;
  // 天空
  const sky=ctx.createLinearGradient(0,0,0,214);
  sky.addColorStop(0,'#5b6f8e');
  sky.addColorStop(0.42,'#9d8690');
  sky.addColorStop(0.74,'#d8a27e');
  sky.addColorStop(1,'#f6cf98');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,214);
  // 朝阳
  const sx=566-cam*0.25;
  const sun=ctx.createRadialGradient(sx,116,3,sx,116,130);
  sun.addColorStop(0,'rgba(255,238,196,0.9)');
  sun.addColorStop(0.3,'rgba(255,190,130,0.32)');
  sun.addColorStop(1,'rgba(255,150,90,0)');
  ctx.fillStyle=sun; ctx.fillRect(sx-140,0,280,214);
  ctx.fillStyle='#ffeec4';
  ctx.beginPath(); ctx.arc(sx,116,8,0,Math.PI*2); ctx.fill();
  // 云
  for(let i=0;i<9;i++){
    const rng=l5Rng(8101+i*73);
    const cy=22+rng()*88;
    let cx=(rng()*VW-cam*0.12)%VW;
    if(cx<0) cx+=VW;
    ctx.globalAlpha=0.08+rng()*0.1;
    ctx.fillStyle=i<3?'#e2e9f0':'#ffc49c';
    ctx.fillRect(cx,cy,52+rng()*96,2+rng()*4);
  }
  ctx.globalAlpha=1;
  l5EndSkyline(cam,E);
  // 烟柱
  for(const s of [[220,148,24],[478,144,32]]){
    const x=s[0]-cam*0.24;
    for(let i=0;i<6;i++){
      ctx.globalAlpha=0.05+0.025*(1-i/6);
      ctx.fillStyle='#2c2a2e';
      ctx.beginPath();
      ctx.arc(x+Math.sin(t*0.4+i*0.9)*3+i*2,s[1]-i*11,s[2]*(0.4+i*0.08),0,Math.PI*2);
      ctx.fill();
    }
  }
  ctx.globalAlpha=1;
  // 人行道
  P(ctx,0,214,VW,14,'#777063');
  P(ctx,0,214,VW,2,'#948b7a');
  for(let i=0;i<22;i++){
    let x=(i*32-cam)%704;
    if(x<0) x+=704;
    P(ctx,x-20,214,30,1,'rgba(48,44,38,0.22)');
  }
  P(ctx,0,228,VW,6,'#4c4a44');
  P(ctx,0,228,VW,1,'#635f56');
  // 沿街建筑
  ctx.save();
  ctx.translate(-cam,0);
  l5EndClinicFacade(40);
  l5EndPipeWall(208);
  l5EndShopFacade(252);
  l5EndAlley(392,48);
  l5EndAptFacade(440,148);
  l5EndNoodleShop(588,96);
  l5EndBrickWall(684,160);
  l5EndAptFacade(844,148);
  l5EndBrickWall(992,120);
  l5EndShopFacade(1112);
  l5EndAptFacade(1252,148);
  l5EndStreetLamp(236);
  l5EndStreetLamp(430);
  l5EndStreetLamp(618);
  l5EndStreetLamp(1000);
  l5EndStreetLamp(1220);
  l5EndDebris(300);
  l5EndDebris(560);
  l5EndDebris(900);
  l5EndDebris(1180);
  ctx.restore();
  // 晨光
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const warm=ctx.createLinearGradient(VW,0,200,0);
  warm.addColorStop(0,'rgba(255,196,132,0.16)');
  warm.addColorStop(0.5,'rgba(255,180,120,0.05)');
  warm.addColorStop(1,'rgba(255,170,110,0)');
  ctx.fillStyle=warm; ctx.fillRect(0,0,VW,214);
  ctx.restore();
  // 浮尘
  for(let i=0;i<20;i++){
    const ph=(t*0.03+i*0.031)%1;
    const x=((i*97+ph*60-cam*0.3)%VW+VW)%VW;
    const y=60+((i*53+ph*140)%150);
    ctx.globalAlpha=0.06+0.06*Math.sin(t*1.1+i);
    ctx.fillStyle='#ffe6bc';
    ctx.fillRect(x,y,1,1);
  }
  ctx.globalAlpha=1;
  // 暗角
  const vg=ctx.createRadialGradient(VW/2,VH*0.4,VH*0.32,VW/2,VH/2,VH*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)');
  vg.addColorStop(1,'rgba(4,5,8,0.55)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
}

function l5EndStreetVett(E,mode){
  const t=E.t;
  let x, walking;
  if(mode==='exit'){
    const k=clamp(E.shotT,0,9);
    x=k<0.5?136:136+(k-0.5)*34;
    if(x>334) x=334;
    walking=k>0.55&&x<334;
    ctx.globalAlpha=clamp(k/0.45,0.12,1);
  }else{
    x=Math.min(624,412+E.shotT*26);
    walking=E.shotT<8;
  }
  const frame=walking?(Math.floor(t*9)%4):4;
  const bob=walking?Math.abs(Math.sin(t*9))*1.6:0;
  ctx.fillStyle='rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x,227,20,4,0,0,Math.PI*2); ctx.fill();
  l5EndSprite(ART.player.right[frame],x,227-bob,2,0);
  ctx.globalAlpha=1;
  return x;
}

function l5EndDrawStreetWorld(E){
  const mode=E.shot;
  const cam=mode==='body'?380:0;
  l5EndStreetBase(cam,E);
  ctx.save();
  ctx.translate(-cam,0);
  l5EndStreetVett(E,mode);
  if(mode==='body'){
    l5EndCorpse(764,217,E);
    if(E.spotT>=0){
      const pulse=0.5+0.5*Math.sin(E.t*4);
      const g=ctx.createRadialGradient(772,190,4,772,190,52);
      g.addColorStop(0,'rgba(180,220,255,'+(0.14+0.12*pulse).toFixed(3)+')');
      g.addColorStop(1,'rgba(150,200,255,0)');
      ctx.fillStyle=g; ctx.fillRect(720,138,104,92);
    }
  }
  ctx.restore();
  // 切镜头的短暂黑场
  const blk=1-clamp(E.shotT/0.35,0,1);
  if(blk>0.01){ ctx.fillStyle='rgba(0,0,0,'+blk.toFixed(3)+')'; ctx.fillRect(0,0,VW,VH); }
}

/* ---------- 场景 3：工作证 ---------- */
function l5EndDrawId(E){
  const t=E.t;
  l5EndStreetBase(380,E);
  ctx.fillStyle='rgba(4,6,9,0.68)'; ctx.fillRect(0,0,VW,VH);
  // 尸体处的一点冷光
  const glow=ctx.createRadialGradient(560,180,10,560,180,240);
  glow.addColorStop(0,'rgba(150,190,230,0.10)');
  glow.addColorStop(1,'rgba(120,160,210,0)');
  ctx.fillStyle=glow; ctx.fillRect(300,20,400,260);

  const k=l5EndEase(clamp(E.idT/0.7,0,1));
  const scl=lerp(1.14,1,k);
  const rot=lerp(-0.06,0.012,k);
  const lift=(1-k)*-14;
  ctx.save();
  ctx.translate(320,126+lift);
  ctx.rotate(rot);
  ctx.scale(scl,scl);
  const cx=-124, cy=-88, cw=248, ch=176;
  // 投影
  ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(cx+6,cy+8,cw,ch);
  // 卡体
  P(ctx,cx,cy,cw,ch,'#d8d4c5');
  P(ctx,cx,cy,cw,2,'#efece0');
  P(ctx,cx,cy+ch-2,cw,2,'#b7b2a2');
  P(ctx,cx,cy,2,ch,'#e6e2d4');
  P(ctx,cx+cw-2,cy,2,ch,'#b3ae9e');
  // 顶部色带
  P(ctx,cx+2,cy+2,cw-4,36,'#243b58');
  P(ctx,cx+2,cy+2,cw-4,1,'#3c5a7e');
  // 楼标
  ctx.fillStyle='#d8e4ef';
  ctx.beginPath();
  ctx.moveTo(cx+18,cy+30); ctx.lineTo(cx+18,cy+15); ctx.lineTo(cx+22,cy+15);
  ctx.lineTo(cx+25,cy+9); ctx.lineTo(cx+28,cy+15); ctx.lineTo(cx+32,cy+15);
  ctx.lineTo(cx+32,cy+30); ctx.closePath(); ctx.fill();
  P(ctx,cx+24,cy+30,2,5,'#243b58');
  // 标题
  ctx.font='bold 15px '+FONT; ctx.fillStyle='#f0ece0'; ctx.textAlign='left';
  ctx.fillText('中央大厦',cx+42,cy+22);
  ctx.font='6px '+FONT; ctx.fillStyle='#9fb6c9';
  ctx.fillText('C E N T R A L   T O W E R',cx+42,cy+32);
  // 证件照
  const px=cx+20, py=cy+50, pw=58, ph=72;
  P(ctx,px-2,py-2,pw+4,ph+4,'#9d9a8a');
  P(ctx,px,py,pw,ph,'#8d938a');
  P(ctx,px+pw/2-9,py+11,18,17,'#c8a488');
  P(ctx,px+pw/2-9,py+9,18,6,'#2f2b26');
  P(ctx,px+pw/2-6,py+19,3,2,'#2a2620');
  P(ctx,px+pw/2+3,py+19,3,2,'#2a2620');
  P(ctx,px+pw/2-3,py+25,6,1,'#8a6a58');
  P(ctx,px+8,py+31,pw-16,29,'#3a4a5e');
  P(ctx,px+13,py+31,7,29,'#4b5d73');
  P(ctx,px+pw/2-4,py+31,8,22,'#d8d4c5');
  P(ctx,px,py+ph-8,pw,8,'rgba(30,40,50,0.55)');
  ctx.font='5px '+FONT; ctx.fillStyle='#d8e0e6';
  ctx.fillText('3016-8821',px+3,py+ph-3);
  // 字段
  const fx=cx+92;
  const field=(label,val,y,big)=>{
    ctx.font='6px '+FONT; ctx.fillStyle='#8a8677';
    ctx.fillText(label,fx,y);
    ctx.font='bold '+(big?14:10)+'px '+FONT; ctx.fillStyle='#262a30';
    ctx.fillText(val,fx,y+(big?16:13));
  };
  field('姓　名','周　明',cy+54,false);
  field('部　门','财务部',cy+86,false);
  field('职　务','财务员',cy+116,false);
  // 办公室号
  P(ctx,fx,cy+136,116,28,'#2c3d52');
  ctx.font='6px '+FONT; ctx.fillStyle='#8fa8bc'; ctx.fillText('办 公 室',fx+4,cy+144);
  ctx.font='bold 15px '+FONT; ctx.fillStyle='#f2ede0'; ctx.fillText('3016',fx+4,cy+160);
  P(ctx,fx+64,cy+142,46,16,'#3b4f66');
  ctx.font='5px '+FONT; ctx.fillStyle='#c6d6e2'; ctx.fillText('有效 · 2027',fx+66,cy+151);
  // 条码
  const bx=cx+20, by=cy+136;
  ctx.fillStyle='#22262b';
  for(let i=0;i<28;i++){
    const rng=l5Rng(15101+i*17);
    if(rng()<0.7) ctx.fillRect(bx+i*2.4,by,1,18);
  }
  ctx.font='5px '+FONT; ctx.fillStyle='#6a675c';
  ctx.fillText('NO. 3016-8821',bx,by+25);
  // 血迹
  ctx.globalAlpha=0.5; ctx.fillStyle='#5e1412';
  ctx.beginPath(); ctx.ellipse(cx+38,cy+151,14,6,-0.3,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.32;
  ctx.beginPath(); ctx.ellipse(cx+60,cy+167,9,4,0.2,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  // 过塑反光
  ctx.globalAlpha=0.10; ctx.fillStyle='#f4fbff';
  ctx.beginPath();
  ctx.moveTo(cx-10,cy+92); ctx.lineTo(cx+70,cy-10); ctx.lineTo(cx+116,cy-10); ctx.lineTo(cx+32,cy+92);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  // 拇指投影
  ctx.globalAlpha=0.16; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(cx+cw-24,cy+ch-12,28,10,-0.22,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  // 维特的手和拇指
  ctx.save();
  ctx.translate(cx+cw-28,cy+ch-2);
  ctx.rotate(-0.22);
  // 袖口
  P(ctx,16,12,40,26,'#232a34');
  P(ctx,16,12,40,3,'#39404c');
  // 手背
  P(ctx,-8,0,46,26,'#d2a084');
  P(ctx,-2,-6,34,18,'#dcae92');
  // 拇指
  P(ctx,-24,-10,26,18,'#dcae92');
  P(ctx,-24,-11,20,6,'#e8c2a4');
  P(ctx,-27,-10,11,10,'#eccbab');
  P(ctx,-24,-7,6,6,'#f4dabc');
  // 指节折痕
  ctx.globalAlpha=0.25; ctx.fillStyle='#a97a5e';
  ctx.fillRect(-14,2,18,1);
  ctx.fillRect(4,-2,14,1);
  ctx.globalAlpha=1;
  ctx.restore();
  ctx.restore();

  // 卡片周围的浮尘
  for(let i=0;i<14;i++){
    const ph=(t*0.05+i*0.071)%1;
    ctx.globalAlpha=0.05+0.05*Math.sin(t+i);
    ctx.fillStyle='#dfe8f2';
    ctx.fillRect(140+((i*67+ph*80)%360),40+((i*41+ph*150)%190),1,1);
  }
  ctx.globalAlpha=1;
}

/* ---------- 场景 4：手机导航 ---------- */
function l5EndPhoneMap(E,mx,my,mw,mh){
  const t=E.t;
  const sig=E.sigT>=0;
  const nav=E.navT>=0;
  P(ctx,mx,my,mw,mh,'#0c1a16');
  const rng=l5Rng(12345);
  for(let gx=0;gx<7;gx++){
    for(let gy=0;gy<8;gy++){
      const bw=6+rng()*6, bh=5+rng()*5;
      P(ctx,mx+3+gx*((mw-6)/7),my+3+gy*((mh-6)/8),bw,bh,'#17302a');
    }
  }
  // 主干道
  P(ctx,mx+1,my+mh*0.52,mw-2,5,'#25493c');
  P(ctx,mx+mw*0.38,my,4,mh,'#25493c');
  P(ctx,mx+mw*0.72,my,3,mh,'#25493c');
  ctx.fillStyle='rgba(205,225,215,0.25)';
  for(let i=0;i<7;i++) ctx.fillRect(mx+4+i*13,my+mh*0.52+2,6,1);
  // 河
  P(ctx,mx,my+mh*0.8,mw,4,'#0f2a33');
  // 无信号遮罩
  if(!sig){
    ctx.globalAlpha=0.45; P(ctx,mx,my,mw,mh,'#0a1210'); ctx.globalAlpha=1;
  }
  const R=[[0.18,0.88],[0.26,0.7],[0.4,0.64],[0.46,0.46],[0.6,0.4],[0.66,0.26],[0.76,0.2]];
  const px=mx+R[0][0]*mw, py=my+R[0][1]*mh;
  const ex=mx+R[R.length-1][0]*mw, ey=my+R[R.length-1][1]*mh;
  // 路线
  if(nav){
    const prog=clamp(E.navT/2.4,0,1);
    let total=0;
    for(let i=1;i<R.length;i++) total+=Math.hypot((R[i][0]-R[i-1][0])*mw,(R[i][1]-R[i-1][1])*mh);
    let need=total*prog;
    const pts=[[px,py]];
    for(let i=1;i<R.length;i++){
      const ax=mx+R[i-1][0]*mw, ay=my+R[i-1][1]*mh;
      const bx=mx+R[i][0]*mw, by=my+R[i][1]*mh;
      const seg=Math.hypot(bx-ax,by-ay);
      if(need>=seg){ pts.push([bx,by]); need-=seg; }
      else{
        const kk=seg>0?need/seg:0;
        pts.push([ax+(bx-ax)*kk,ay+(by-ay)*kk]);
        break;
      }
    }
    if(pts.length>1){
      ctx.lineCap='round'; ctx.lineJoin='round';
      ctx.strokeStyle='rgba(30,80,160,0.55)'; ctx.lineWidth=5;
      ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
      for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
      ctx.stroke();
      ctx.strokeStyle='#6aa8ff'; ctx.lineWidth=1.8;
      ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
      for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
      ctx.stroke();
    }
  }
  // 起点
  if(nav||sig){
    const pr=2.5+Math.sin(t*4)*1.2;
    ctx.strokeStyle='rgba(120,200,255,0.45)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(px,py,pr+3,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle='#bfe6ff';
    ctx.beginPath(); ctx.arc(px,py,1.8,0,Math.PI*2); ctx.fill();
  }
  // 终点：尖顶大厦别针
  const pb=Math.sin(t*3)*0.6;
  ctx.fillStyle=sig?'#e0483c':'#5a4a48';
  ctx.beginPath();
  ctx.moveTo(ex,ey+4+pb);
  ctx.lineTo(ex-5,ey-2+pb); ctx.lineTo(ex-4,ey-8+pb);
  ctx.lineTo(ex,ey-10+pb); ctx.lineTo(ex+4,ey-8+pb); ctx.lineTo(ex+5,ey-2+pb);
  ctx.closePath(); ctx.fill();
  ctx.font='bold 5px '+FONT; ctx.fillStyle='#fff'; ctx.textAlign='center';
  ctx.fillText('3016',ex,ey-4+pb);
  ctx.textAlign='left';
  if(sig){
    ctx.globalAlpha=0.35+0.35*Math.sin(t*4);
    ctx.strokeStyle='#e0483c'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(ex,ey+1+pb,7,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=1;
  }
  // 指北针
  P(ctx,mx+mw-16,my+2,13,13,'rgba(10,20,18,0.72)');
  ctx.fillStyle='#8fb7a2'; ctx.font='5px '+FONT; ctx.textAlign='center';
  ctx.fillText('N',mx+mw-9,my+11);
  ctx.textAlign='left';
  // 搜索建议
  if(sig&&!nav){
    P(ctx,mx+2,my+2,mw-4,19,'rgba(23,48,42,0.94)');
    P(ctx,mx+2,my+2,2,19,'#4fc08a');
    ctx.font='bold 7px '+FONT; ctx.fillStyle='#e4f4ea';
    ctx.fillText('中央大厦',mx+9,my+11);
    ctx.font='5px '+FONT; ctx.fillStyle='#8fb7a2';
    ctx.fillText('财务部 · 3016',mx+9,my+18);
  }
  // 导航中的距离气泡
  if(nav){
    const d=clamp(1-E.navT/8,0,1);
    P(ctx,mx+mw-46,my+mh-16,43,13,'rgba(10,26,20,0.9)');
    ctx.font='bold 6px '+FONT; ctx.fillStyle='#cfe8d8'; ctx.textAlign='center';
    ctx.fillText((2.4*d).toFixed(1)+' km',mx+mw-24,my+mh-8);
    ctx.textAlign='left';
  }
}

function l5EndPhoneScreen(E,sx,sy,sw,sh){
  const t=E.t;
  const sig=E.sigT>=0;
  const nav=E.navT>=0;
  P(ctx,sx,sy,sw,sh,'#0a1411');
  // 状态栏
  P(ctx,sx,sy,sw,12,'#0c1916');
  ctx.font='bold 7px '+FONT; ctx.fillStyle='#cfe8d8'; ctx.textAlign='left';
  ctx.fillText('09:47',sx+5,sy+9);
  const bars=sig?2:0;
  for(let i=0;i<4;i++){
    const bh=2+i*1.8;
    ctx.fillStyle=i<bars?'#8fe0b0':'#2a3f38';
    ctx.fillRect(sx+sw-40+i*5,sy+9-bh,3,bh);
  }
  if(!sig){
    ctx.fillStyle='#c86a5a'; ctx.font='bold 6px '+FONT;
    ctx.fillText('无服务',sx+sw-78,sy+9);
  }
  P(ctx,sx+sw-14,sy+4,8,5,'#4a6a5a');
  P(ctx,sx+sw-13,sy+5,5,3,'#7fbf9a');
  // 搜索栏
  const qx=sx+8, qy=sy+16, qw=sw-16, qh=20;
  P(ctx,qx,qy,qw,qh,'#132420');
  P(ctx,qx,qy,qw,1,'#1f3a32');
  ctx.strokeStyle='#6f9a86'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(qx+10,qy+9,3.4,0,Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(qx+12.5,qy+11.5); ctx.lineTo(qx+15,qy+14); ctx.stroke();
  ctx.font='bold 8px '+FONT; ctx.fillStyle='#cfe6da';
  ctx.fillText('中央大厦',qx+20,qy+13);
  if(Math.sin(t*5)>0){ ctx.fillStyle='#8fd6b4'; ctx.fillRect(qx+20+34,qy+5,1,11); }
  // 地图
  const mx=sx+6, my=sy+40, mw=sw-12, mh=sh-90;
  l5EndPhoneMap(E,mx,my,mw,mh);
  // 底部信息卡
  const cyy=sy+sh-50;
  P(ctx,sx,cyy,sw,50,'#0f211b');
  P(ctx,sx,cyy,sw,1,'rgba(120,180,150,0.4)');
  if(!sig){
    ctx.font='bold 9px '+FONT; ctx.fillStyle='#cfe8d8';
    ctx.fillText('正在搜索…',sx+8,cyy+15);
    ctx.font='6px '+FONT; ctx.fillStyle='#b4685a';
    ctx.fillText('无网络信号 · 请移动到开阔处',sx+8,cyy+26);
    // 转圈
    const a=t*4;
    ctx.strokeStyle='#4a6a5a'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(sx+sw-18,cyy+16,5,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle='#8fe0b0';
    ctx.beginPath(); ctx.arc(sx+sw-18,cyy+16,5,a,a+1.4); ctx.stroke();
    P(ctx,sx+8,cyy+34,sw-16,12,'#26312d');
    ctx.font='bold 6px '+FONT; ctx.fillStyle='#5c6f66'; ctx.textAlign='center';
    ctx.fillText('开 始 导 航',sx+sw/2,cyy+42);
    ctx.textAlign='left';
  }else{
    ctx.font='bold 10px '+FONT; ctx.fillStyle='#e8f6ee';
    ctx.fillText('中央大厦',sx+8,cyy+15);
    ctx.font='6px '+FONT; ctx.fillStyle='#8fb7a2';
    ctx.fillText(nav?'沿东街向市中心步行':'财务部 · 3016 室',sx+8,cyy+25);
    ctx.font='bold 7px '+FONT; ctx.fillStyle='#cfe8d8'; ctx.textAlign='right';
    ctx.fillText(nav?('剩余 '+(2.4*clamp(1-E.navT/8,0,1)).toFixed(1)+' km'):'2.4 km · 31 分钟',sx+sw-8,cyy+25);
    ctx.textAlign='left';
    if(nav){
      const prog=clamp(E.navT/2.4,0,1);
      P(ctx,sx+8,cyy+33,sw-16,3,'#1c332c');
      P(ctx,sx+8,cyy+33,(sw-16)*prog,3,'#4fc08a');
      ctx.font='bold 7px '+FONT; ctx.fillStyle='#8fe0b0';
      ctx.fillText('导 航 中',sx+8,cyy+45);
      ctx.fillStyle=Math.sin(t*4)>0?'#5fe09a':'#2a5a44';
      ctx.beginPath(); ctx.arc(sx+sw-14,cyy+42,2.5,0,Math.PI*2); ctx.fill();
    }else{
      P(ctx,sx+8,cyy+34,sw-16,12,'#2f7d55');
      ctx.globalAlpha=0.15+0.15*Math.sin(t*3);
      P(ctx,sx+8,cyy+34,sw-16,12,'#8fffc0');
      ctx.globalAlpha=1;
      ctx.font='bold 6px '+FONT; ctx.fillStyle='#e8fff2'; ctx.textAlign='center';
      ctx.fillText('开 始 导 航',sx+sw/2,cyy+42);
      ctx.textAlign='left';
    }
  }
  // 信号恢复横幅（从底部弹出，避开搜索栏）
  if(E.sigT>=0&&E.sigT<2.8){
    const a=clamp(E.sigT/0.25,0,1)*clamp((2.8-E.sigT)/0.5,0,1);
    const slide=(1-clamp(E.sigT/0.35,0,1))*12;
    ctx.globalAlpha=a;
    const ty=cyy-28+slide;
    P(ctx,sx+8,ty,sw-16,24,'rgba(28,66,48,0.96)');
    P(ctx,sx+8,ty,sw-16,1,'#4c9a6c');
    for(let i=0;i<3;i++) P(ctx,sx+16+i*3,ty+14-i*3,2,3+i*3,'#8fe0b0');
    ctx.font='bold 7px '+FONT; ctx.fillStyle='#c8f4d8';
    ctx.fillText('信号恢复 · 2 格',sx+30,ty+11);
    ctx.font='6px '+FONT; ctx.fillStyle='#8fd6a8';
    ctx.fillText('C 城城区 · 已连接',sx+30,ty+19);
    ctx.globalAlpha=1;
  }
}

function l5EndDrawPhone(E){
  const t=E.t;
  l5EndStreetBase(360,E);
  ctx.fillStyle='rgba(4,6,9,0.64)'; ctx.fillRect(0,0,VW,VH);
  const rise=l5EndEase(clamp(E.phoneT/0.8,0,1));
  const W=160,H=208;
  const top=lerp(320,20,rise);
  const rot=-0.05+0.05*rise;
  if(rise>0){
    const glow=ctx.createRadialGradient(320,top+H*0.45,10,320,top+H*0.45,260);
    glow.addColorStop(0,'rgba(120,210,180,'+(0.13*rise).toFixed(3)+')');
    glow.addColorStop(0.55,'rgba(90,160,170,'+(0.05*rise).toFixed(3)+')');
    glow.addColorStop(1,'rgba(90,160,170,0)');
    ctx.fillStyle=glow; ctx.fillRect(40,0,560,VH);
  }
  ctx.save();
  ctx.translate(320,top);
  ctx.rotate(rot);
  const lx=-W/2;
  // 前臂与袖子（从机身后方伸上来）
  P(ctx,lx-24,H-84,58,88,'#232a34');
  P(ctx,lx+W-34,H-84,58,88,'#232a34');
  P(ctx,lx-18,H-78,46,4,'#2f3844');
  P(ctx,lx+W-28,H-78,46,4,'#2f3844');
  // 手掌外侧
  P(ctx,lx-18,H-74,18,58,'#d8a88a');
  P(ctx,lx+W,H-74,18,58,'#d8a88a');
  P(ctx,lx-18,H-74,18,4,'#e2b294');
  P(ctx,lx+W,H-74,18,4,'#e2b294');
  P(ctx,lx-14,H-58,3,36,'#c99678');
  P(ctx,lx+W+11,H-58,3,36,'#c99678');
  // 机身
  P(ctx,lx-5,-5,W+10,H+10,'#05060a');
  P(ctx,lx,0,W,H,'#1a1e25');
  P(ctx,lx+3,3,W-6,H-6,'#2b313a');
  P(ctx,lx+7,7,W-14,H-14,'#0b0f13');
  // 屏幕
  const sx=lx+8, sy=18, sw=W-16, sh=H-38;
  l5EndPhoneScreen(E,sx,sy,sw,sh);
  // 扣在屏幕两侧的指节
  for(let i=0;i<3;i++){
    const fy=H-66+i*14;
    P(ctx,lx-1,fy,8,10,'#dcae92');
    P(ctx,lx+W-7,fy,8,10,'#dcae92');
    P(ctx,lx-1,fy+8,8,2,'#c99678');
    P(ctx,lx+W-7,fy+8,8,2,'#c99678');
  }
  // 拇指搭在底边
  P(ctx,lx,H-19,14,9,'#dcae92');
  P(ctx,lx+W-14,H-19,14,9,'#dcae92');
  // 刘海与听筒
  P(ctx,lx+W/2-16,9,32,5,'#07090c');
  P(ctx,lx+W/2-2,10,4,3,'#10242e');
  // 玻璃反光
  ctx.globalAlpha=0.06; ctx.fillStyle='#dfeaff';
  ctx.beginPath();
  ctx.moveTo(sx,sy); ctx.lineTo(sx+52,sy); ctx.lineTo(sx,sy+sh*0.62);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  ctx.restore();
}

/* ---------- 场景 5：走向市中心 ---------- */
function l5EndDrawWalk(E){
  const t=E.t;
  const sky=ctx.createLinearGradient(0,0,0,206);
  sky.addColorStop(0,'#3f5474');
  sky.addColorStop(0.42,'#7d6f86');
  sky.addColorStop(0.72,'#c98c78');
  sky.addColorStop(1,'#f0c78e');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,206);
  // 逆光朝阳
  const sun=ctx.createRadialGradient(320,150,4,320,150,150);
  sun.addColorStop(0,'rgba(255,234,190,0.85)');
  sun.addColorStop(0.3,'rgba(255,186,128,0.32)');
  sun.addColorStop(1,'rgba(255,150,90,0)');
  ctx.fillStyle=sun; ctx.fillRect(140,10,360,196);
  ctx.fillStyle='#ffeec0';
  ctx.beginPath(); ctx.arc(320,148,10,0,Math.PI*2); ctx.fill();
  // 云
  for(let i=0;i<10;i++){
    const rng=l5Rng(14101+i*61);
    const cx=((rng()*VW+t*2*(0.3+rng()*0.4))%VW);
    ctx.globalAlpha=0.07+rng()*0.08;
    ctx.fillStyle=i<4?'#dfe7f0':'#ffc09a';
    ctx.fillRect(cx,24+rng()*92,50+rng()*110,2+rng()*4);
  }
  ctx.globalAlpha=1;
  // 远层楼群
  ctx.fillStyle='#5d5362';
  for(let i=0;i<18;i++){
    const rng=l5Rng(14301+i*47);
    const w=24+rng()*40, h=16+rng()*56;
    ctx.fillRect(-40+i*44,196-h,w,h);
  }
  // 中央大厦
  const tw=54, tx=320-tw/2;
  ctx.fillStyle='#3a3745';
  ctx.fillRect(tx,74,tw,132);
  ctx.fillRect(tx+8,58,tw-16,18);
  ctx.beginPath();
  ctx.moveTo(tx+14,58); ctx.lineTo(320,26); ctx.lineTo(tx+tw-14,58); ctx.closePath(); ctx.fill();
  ctx.fillRect(319,14,2,14);
  if(Math.sin(t*2.4)>0){ ctx.fillStyle='#ff5a48'; ctx.fillRect(318,12,4,3); }
  // 窗
  for(let r=0;r<10;r++){
    for(let c=0;c<4;c++){
      const rng=l5Rng(14501+r*13+c*7);
      const wx=tx+7+c*12, wy=82+r*12;
      if(wy>148) continue;
      ctx.fillStyle=rng()<0.28?'#ffd69a':'#2a2733';
      ctx.fillRect(wx,wy,7,5);
    }
  }
  // 尖顶高光
  ctx.globalAlpha=0.3; ctx.fillStyle='#c8c0d8';
  ctx.beginPath();
  ctx.moveTo(320,26); ctx.lineTo(tx+14,58); ctx.lineTo(tx+26,58); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  const hal=ctx.createRadialGradient(320,70,4,320,70,80);
  hal.addColorStop(0,'rgba(255,220,170,0.20)');
  hal.addColorStop(1,'rgba(255,200,150,0)');
  ctx.fillStyle=hal; ctx.fillRect(230,6,180,150);
  // 近处楼群剪影
  ctx.fillStyle='#241f2a';
  ctx.fillRect(0,150,120,56);
  ctx.fillRect(70,132,66,74);
  ctx.fillRect(520,142,120,64);
  ctx.fillRect(470,160,60,46);
  // 路面
  P(ctx,0,206,VW,30,'#4a4742');
  P(ctx,0,206,VW,2,'#6a6660');
  P(ctx,0,206,150,6,'#6b665e');
  P(ctx,490,206,150,6,'#6b665e');
  // 透视车道线
  ctx.strokeStyle='rgba(205,198,178,0.32)'; ctx.lineWidth=2;
  for(let i=-3;i<=3;i++){
    ctx.beginPath();
    ctx.moveTo(320+i*90,240);
    ctx.lineTo(320+i*18,208);
    ctx.stroke();
  }
  ctx.strokeStyle='rgba(220,214,196,0.25)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(140,240); ctx.lineTo(290,208); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(500,240); ctx.lineTo(350,208); ctx.stroke();
  // 远处的废弃车
  for(const c of [[152,212],[520,212],[210,203]]){
    ctx.fillStyle='#1e1b22';
    ctx.fillRect(c[0],c[1]-7,26,7);
    ctx.fillRect(c[0]+5,c[1]-11,15,4);
  }
  // 灰烬
  for(let i=0;i<26;i++){
    const ph=(t*0.06+i*0.037)%1;
    const x=(i*97+Math.sin(t*0.6+i)*10+VW)%VW;
    const y=(i*53+ph*260)%232;
    ctx.globalAlpha=0.08+0.08*Math.sin(t*1.4+i);
    ctx.fillStyle='#f2e2c4';
    ctx.fillRect(x,y,1,1);
  }
  ctx.globalAlpha=1;
  // 维特背影
  const k=clamp(E.walkT/9,0,1);
  const scl=lerp(1.32,1.08,k);
  const bob=Math.abs(Math.sin(t*7.2))*2;
  const vx=320+Math.sin(t*1.4)*2;
  const vy=232-bob;
  ctx.fillStyle='rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(vx,231,24,4,0,0,Math.PI*2); ctx.fill();
  l5EndSprite(ART.player.up[4],vx,vy,scl,0);
  // 手机微光（垂在右手边，别飘到肩膀上）
  const phx=vx+18, phy=vy-24;
  const pg=ctx.createRadialGradient(phx,phy,1,phx,phy,15);
  pg.addColorStop(0,'rgba(130,225,200,0.26)');
  pg.addColorStop(1,'rgba(130,225,200,0)');
  ctx.fillStyle=pg;
  ctx.beginPath(); ctx.arc(phx,phy,15,0,Math.PI*2); ctx.fill();
  P(ctx,phx-2,phy-5,5,9,'#0b1013');
  P(ctx,phx-1,phy-4,3,7,'#7fd8bc');
  // 暗角
  const vg=ctx.createRadialGradient(VW/2,VH*0.42,VH*0.28,VW/2,VH/2,VH*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)');
  vg.addColorStop(1,'rgba(5,4,8,0.6)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
}

/* ---------- 过场框与字幕 ---------- */
function l5EndDrawChrome(E){
  // 顶部条
  P(ctx,0,0,VW,16,'rgba(4,6,8,0.82)');
  P(ctx,0,16,VW,1,'rgba(150,170,160,0.16)');
  P(ctx,14,5,2,8,'#8a6a5e');
  ctx.font='9px '+FONT; ctx.fillStyle='#c3c0b4'; ctx.textAlign='left';
  ctx.fillText(L5END_SHOT_LABEL[E.shot]||'',20,12);
  ctx.textAlign='right'; ctx.font='8px '+FONT; ctx.fillStyle='#6c6c74';
  ctx.fillText('RUN BOY · 第五章',VW-14,11);
  ctx.textAlign='left';
  // 底部条
  P(ctx,0,336,VW,24,'rgba(4,6,8,0.9)');
  P(ctx,0,336,VW,1,'rgba(120,110,120,0.16)');
  // 逐字对白框
  drawStoryBox(E);
  // 提示
  ctx.font='10px '+FONT; ctx.fillStyle='#6a6574'; ctx.textAlign='center';
  ctx.fillText(E.chars<E.text.length?'点击 / 空格 显示全文':'点击 / 空格 继续',VW/2,351);
  ctx.textAlign='left';
  ctx.font='9px '+FONT; ctx.fillStyle='#55525e';
  ctx.fillText((E.i+1)+' / '+L5END_BEATS.length,16,351);
  // 跳过
  const hov=mouse.x>=516&&mouse.x<=624&&mouse.y>=338&&mouse.y<=356;
  uiRects.push({id:'cineSkipBtn',x:516,y:338,w:108,h:18});
  ctx.fillStyle=hov?'#efe9d8':'#8a8794'; ctx.font='11px '+FONT; ctx.textAlign='right';
  ctx.fillText('跳过过场 »',622,351);
  ctx.textAlign='left';
}

function l5EndDrawTitle(E){
  const k=l5EndEase(clamp(E.titleT/0.9,0,1));
  const bg=ctx.createLinearGradient(0,0,0,VH);
  bg.addColorStop(0,'#08090d'); bg.addColorStop(0.55,'#141219'); bg.addColorStop(1,'#1c1414');
  ctx.fillStyle=bg; ctx.fillRect(0,0,VW,VH);
  // 尖顶剪影
  ctx.globalAlpha=0.55*k;
  ctx.fillStyle='#221c22';
  ctx.beginPath();
  ctx.moveTo(230,252); ctx.lineTo(256,236); ctx.lineTo(276,120);
  ctx.lineTo(290,120); ctx.lineTo(294,58); ctx.lineTo(320,18); ctx.lineTo(346,58);
  ctx.lineTo(350,120); ctx.lineTo(364,120); ctx.lineTo(384,236); ctx.lineTo(410,252);
  ctx.closePath(); ctx.fill();
  // 上部窗口的灯
  for(let r=0;r<5;r++){
    for(let c=0;c<4;c++){
      const rng=l5Rng(16101+r*11+c*5);
      if(rng()>=0.24) continue;
      ctx.globalAlpha=0.16+0.16*k;
      ctx.fillStyle='#ffcf8a';
      ctx.fillRect(302+c*9,70+r*12,5,5);
    }
  }
  ctx.globalAlpha=1;
  // 塔影向标题处淡出（一直铺到画面底部，避免出现横向接缝）
  const fade=ctx.createLinearGradient(0,72,0,VH);
  fade.addColorStop(0,'rgba(8,9,13,0)');
  fade.addColorStop(0.14,'rgba(9,9,14,0.66)');
  fade.addColorStop(0.3,'rgba(10,9,14,0.9)');
  fade.addColorStop(1,'rgba(11,10,16,0.985)');
  ctx.fillStyle=fade; ctx.fillRect(0,72,VW,VH-72);
  // 标题
  ctx.textAlign='center';
  ctx.globalAlpha=clamp(E.titleT/0.7,0,1);
  ctx.font='10px '+FONT; ctx.fillStyle='#a89c88';
  ctx.fillText('下 一 章',320,128);
  ctx.globalAlpha=clamp((E.titleT-0.3)/0.8,0,1);
  ctx.font='bold 30px '+FONT; ctx.fillStyle='#efe4cc';
  ctx.fillText('中 央 大 厦',320,172);
  ctx.font='10px '+FONT; ctx.fillStyle='#a08f7a';
  ctx.fillText('C E N T R A L   T O W E R   ·   3 0 1 6',320,194);
  P(ctx,244,208,152,1,'rgba(200,180,150,0.35)');
  ctx.font='10px '+FONT; ctx.fillStyle='#8a8478';
  ctx.fillText('财务员 · 工作证已收起',320,228);
  ctx.globalAlpha=0.7+0.3*Math.sin(E.titleT*3);
  ctx.font='11px '+FONT; ctx.fillStyle='#c8b895';
  ctx.fillText('— 天 亮 了 —',320,282);
  ctx.globalAlpha=1;
  ctx.font='9px '+FONT; ctx.fillStyle='#767170';
  ctx.fillText('点击任意处继续',320,338);
  ctx.textAlign='left';
}

function l5EndDraw(){
  if(typeof l6IntroActive==='function'&&l6IntroActive()){ l6IntroDraw(); return; }
  const E=L5END;
  if((!E.active&&!E.ended)||GAME.state!=='CINE') return;
  if(E.titleOn){ l5EndDrawTitle(E); return; }
  if(E.shot==='clinic') l5EndDrawClinic(E);
  else if(E.shot==='exit'||E.shot==='body') l5EndDrawStreetWorld(E);
  else if(E.shot==='id') l5EndDrawId(E);
  else if(E.shot==='phone') l5EndDrawPhone(E);
  else if(E.shot==='walk') l5EndDrawWalk(E);
  l5EndDrawChrome(E);
}

/* ==================== 关卡装配 ==================== */
function makeTownLevel(){
  return {
    id:'town', name:'C 城 · 血清',
    hint:'天亮了。抱着保温箱穿过 C 城，在 4 分钟内把血清送进东边的诊所。放下箱子爬梯翻墙，再用控制器打开墙。',
    time:L5TIME, objective:'escort',
    rain:[18,0.9,0.7],
    solid:L5SOLID,
    sneak:true,
    noDyson:true,
    noCrosshair:false,
    hideItemsHud:false,
    flashSize:18, flashY:96,
    buildArt:l5BuildArt,
    buildMap:buildTownMap,
    tileDraw:l5TileDraw, tileCol:l5TileCol,
    decal:l5Decal,
    underWorld:townUnderWorld,
    extraLight:townExtraLight,
    lightRadius:townLightRadius,
    darkAlpha:townDarkAlpha,
    overlay:townOverlay,
    hud:townHud,
    items:['pan','pan','pan','pan','shoe','shoe','sugar','sugar','sugar'],
    props:townProps,
    reset:townReset,
    events:[
      {t:0.5,run:()=>{ thinkSay('四分钟。跑起来。',3.2); }},
      {t:35,run:()=>{ flashMsg='前面路口被碎石堵了——绕人行道'; flashT=1.3; sfx('growl',{vol:0.45}); }},
      {t:75,run:()=>{ flashMsg='还有 2 分 45 秒'; flashT=1.2; }},
      {t:120,run:()=>{ flashMsg='还有 2 分钟'; flashT=1.4; sfx('growl',{vol:0.55}); }},
      {t:170,run:()=>{ flashMsg='还有 70 秒'; flashT=1.4; }},
      {t:210,run:()=>{ flashMsg='最后 30 秒——别停！'; flashT=1.6; sfx('growl',{vol:0.7}); }},
    ],
    update:townUpdate,
    updateEnemies:townEnemies,
    hitExtra:townPanHit,
    onPanLand:townPanLand,
    customThrow:townCustomThrow,
    entities:()=>L5S.zoms,
    drawEntity:l5DrawZombie,
    drawProp:l5DrawProp,
    drawStruct:l5DrawStruct,
    drawPlayerExtra:townPlayerExtra,
    playerMul:townPlayerMul,
    dangerDist:townDangerDist,
    goalDone:townGoalDone,
    onGoalDone:l5StartEndCine,
    cineUpdate:l5EndUpdate,
    cineDraw:l5EndDraw,
    cineAdvance:l5EndAdvance,
    cineSkip:l5EndSkip,
    winMsg:'血清送到了！',
    startMsg:'抱着保温箱，往东走！',
    resultStats:l5ResultStats,
    resultTitleWin:'血清已送达',
    resultTitleFail:'护送失败了',
    menu:{cx:10*32,cy:35*32,patrol:[{x:9*32,y:35*32,p:2},{x:14*32,y:34*32,p:3}]},
    menuChar:l5MenuChar,
    storyScene:'town',
    storyIntro:{title:'C 城 · 日出',beats:L5_STORY_BEATS},
    storyOutroFade:2.45,
    introQuick:true,
    hintText:'WASD 移动 · Shift 静步 · E 放箱/开墙 · F 爬梯 · 左键投锅/手榴弹 · Esc 暂停',
    introDoor:{x:-9999,y:-9999},
    dysonSpawn:()=>PLAYER_SPAWN,
    dysonSpeed:()=>0,
    tutTitle:'血 清 护 送',
    tut:[
      '目标：抱着保温箱，在 4 分钟内穿过 C 城，把血清送进最东边的诊所',
      '抱着箱子时走得慢，也不能瞄准投锅、不能爬梯子',
      '按 E 放下保温箱，再按 E 抱起；空手才抡得动平底锅',
      '左键瞄准、松开投锅。锅落地的巨响会把附近的丧尸引过去',
      '被丧尸抓住就是终点；粉色糖纸能替你挡一次',
      '按住 Shift 静步：速度减半，但丧尸看不见也听不见你；贴到脸上还是会被发现',
      '墙封死了去路：先按 E 放下箱子，靠近梯子按 F 爬过去',
      '墙的另一侧有个控制器：站到旁边长按 E，墙就会打开',
      '墙一开，全城丧尸都会涌到墙边；控制器旁会掉一颗手榴弹',
      '手榴弹左键瞄准、松开投掷，4×4 范围内的丧尸会被炸成碎块（一次性）',
      '趁乱回去按 E 抱起箱子，从打开的门送进诊所',
      'WASD 移动 · Shift 静步 · M 静音 · Esc 暂停',
    ],
    story:{
      failTitle:'你被按倒在街上',
      fail:'保温箱摔在地上，红色的十字沾了灰。它们围上来的时候，你还在想，那六支血清该怎么办。',
      timeoutTitle:'四分钟到了',
      timeout:'你没能把血清送到 C 城。远处传来一声短促的汽笛，然后什么声音都没有了。',
      eatenTitle:'', eaten:'',
      win:'血清送到了。可太阳被那个影子挡住的一瞬间，维特知道，去中央大厦的路不会太平。',
    },
  };
}

