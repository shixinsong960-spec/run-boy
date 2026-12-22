/* ==================== RUN BOY · 第四关：9 号公路 ====================
   本文件只声明函数与常量，不读取引擎全局（它在引擎内联脚本之前加载）。
   引擎通过 makeHighwayLevel() 把本关装配进关卡表。 */

const L4T={GR:47,AS:48,RD:49};
const L4TIME=180;
const L4_MAX_HITS=5;   // 撞满 5 次才熄火
const L4_ROADL=160, L4_ROADR=480;
const L4_LANES=[200,280,360,440];      // 四车道中心
const L4_CAR_Y=300;
const L4S={
  hazards:[], speed:150, dist:0, hits:0, invT:0, hurtT:0, bump:0,
  stall:false, stallT:0, hordeAdded:false,
  spawnT:1.8, zT:2.2, sideT:7, engineT:0, growlT:1, heartT:0.6,
  steer:0, tilt:0, scrollPx:0, passed:0, splats:0,
  climbT:20, climbCount:0, clinger:null, reverseT:0, booms:[],
  marks:[], cine:null, shakeFlash:0
};
const L4_STORY_BEATS=[
  {who:'维特',text:'还好逃出来了，我是来到寂静岭了吗？这么多护士！'},
  {who:'维特',text:'算了，先离开这里。'},
  {who:'旁白',text:'嘶……轰轰轰',cue:'roar'},
  {who:'维特',text:'哦，见鬼，哪里来的这么多怪物！'},
  {who:'维特',text:'得躲开他们！要是撞到了，不知道这烂车能坚持多久。',cue:'rev'}
];

/* ---------- 小工具 ---------- */
function l4ClampX(x){ return clamp(x,L4_ROADL+21,L4_ROADR-21); }
function l4Near5(n){ return Math.abs(n)<5?0:n; }

/* ==================== 素材 ==================== */
function l4BuildArt(){
  if(ART.l4) return;
  l3BuildArt();               // 回头镜头里要看到追车的护士
  const zom=[];
  for(let v=0;v<3;v++){
    const dirs=[];
    for(let d=0;d<4;d++) dirs.push([l4ZombieSprite(d,0,v),l4ZombieSprite(d,1,v)]);
    zom.push(dirs);
  }
  const silDirs=[];
  for(let d=0;d<4;d++) silDirs.push(l4Silhouette(zom[0][d][0]));
  ART.l4={
    car:l4DrawCarTop(), carBack:l4DrawCarBack(),
    wreck:l4DrawWreck(), barrier:l4DrawBarrier(), block:l4DrawBlock(), barrel:l4DrawBarrel(),
    zom, sil:silDirs[0], silDirs,
    small:[l4DrawSmallZombie(0),l4DrawSmallZombie(1)],
    sheet:l4RoadSheet()
  };
}
function l4Silhouette(src){
  const c=makeCanvas(src.width,src.height), g=c.getContext('2d');
  g.drawImage(src,0,0);
  g.globalCompositeOperation='source-in';
  g.fillStyle='#06080b'; g.fillRect(0,0,c.width,c.height);
  return c;
}
function l4ZombieSprite(dir,frame,v){
  const c=makeCanvas(30,46), g=c.getContext('2d');
  const P2=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const pal=[
    {cloth:'#c7cabf',clothD:'#9aa093',clothL:'#e3e5dc',pants:'#6d7368',blood:'#5e1412'},
    {cloth:'#4d5666',clothD:'#39414f',clothL:'#626d80',pants:'#3a3d42',blood:'#5e1412'},
    {cloth:'#7a4a44',clothD:'#5c3531',clothL:'#96605a',pants:'#4a4038',blood:'#641412'}
  ][v%3];
  const sk='#a6ae8b', skD='#828a6d', eye='#eef4e6', hair='#2f2b26', sh='#2a2620';
  const st=frame?2:-2;
  if(dir===2||dir===3){
    if(dir===2){ g.translate(30,0); g.scale(-1,1); }
    P2(10,2,11,9,sk); P2(10,2,11,3,hair); P2(21,3,2,5,hair);
    P2(12,5,7,2,'#6f7560');
    P2(13,6,2,2,eye); P2(18,6,2,2,eye);
    P2(11,9,4,2,skD); P2(14,10,6,2,pal.blood);
    P2(9,11,13,14,pal.cloth); P2(9,11,13,2,pal.clothL);
    P2(12,16,7,4,pal.blood); P2(13,21,4,2,pal.clothD);
    P2(9,25,13,9,pal.pants);
    P2(24,14,6,3,sk); P2(27,12,3,3,skD); P2(28,14,2,1,'#6b6f5c');
    P2(8,15,3,9,skD);
    P2(10+st,33,4,9,skD); P2(17-st,33,4,9,sk);
    P2(9+st,41,6,2,sh); P2(16-st,41,6,2,sh);
  }else if(dir===0){
    P2(9,2,12,10,sk); P2(9,2,12,3,hair);
    P2(7,4,3,6,hair); P2(20,4,3,6,hair);
    P2(11,6,3,2,eye); P2(16,6,3,2,eye);
    P2(12,8,6,2,skD);
    P2(12,10,6,2,pal.blood);
    P2(8,11,14,14,pal.cloth); P2(8,11,14,2,pal.clothL);
    P2(11,16,8,5,pal.blood); P2(14,21,4,2,pal.clothD);
    P2(8,25,14,9,pal.pants);
    P2(1,14,6,3,sk); P2(23,14,6,3,skD);
    P2(0,12,3,3,skD); P2(27,12,3,3,skD);
    P2(10+st,33,5,9,skD); P2(16-st,33,5,9,sk);
    P2(9+st,41,7,2,sh); P2(15-st,41,7,2,sh);
  }else{
    P2(9,2,12,11,hair); P2(8,3,14,2,'#3a352e');
    P2(8,11,14,14,pal.cloth); P2(8,11,14,2,pal.clothD);
    P2(13,18,6,4,pal.blood);
    P2(8,25,14,9,pal.pants);
    P2(1,13,6,9,skD); P2(23,13,6,9,sk);
    P2(10+st,33,5,9,sk); P2(16-st,33,5,9,skD);
    P2(9+st,41,7,2,sh); P2(15-st,41,7,2,sh);
  }
  g.globalAlpha=0.08; P(g,0,1,30,45,'#9fb6d0'); g.globalAlpha=1;
  return c;
}
function l4DrawSmallZombie(frame){
  const c=makeCanvas(18,26), g=c.getContext('2d');
  const P2=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const sk='#c3cba4', skD='#98a17f', cloth='#6a3a34', clothD='#4f2a26',
        eyes='#ffd45a', blood='#5e1412';
  const st=frame?1:-1;
  P2(4,0,10,8,sk); P2(4,0,10,2,'#3a322a'); P2(3,2,2,4,skD); P2(13,2,2,4,skD);
  P2(6,3,2,2,eyes); P2(10,3,2,2,eyes);
  P2(7,6,5,2,blood);
  P2(4,8,10,9,cloth); P2(4,8,10,2,'#7f4a42'); P2(7,11,4,3,blood);
  P2(0,9,4,3,sk); P2(14,9,4,3,sk); P2(0,12,2,1,skD); P2(16,12,2,1,skD);
  P2(4+st,17,4,7,skD); P2(10-st,17,4,7,sk);
  P2(3+st,24,5,2,'#2a2620'); P2(10-st,24,5,2,'#2a2620');
  return c;
}
function l4DrawCarTop(){
  const c=makeCanvas(48,80), g=c.getContext('2d');
  const body='#d9d7c9', bodyD='#a9a798', bodyL='#f1efe4', glass='#1a2733', glassL='#37505f',
        red='#b23a34', tyre='#0d0d10';
  P(g,2,12,7,17,tyre); P(g,39,12,7,17,tyre); P(g,2,53,7,17,tyre); P(g,39,53,7,17,tyre);
  P(g,4,14,3,13,'#1c1c22'); P(g,41,14,3,13,'#1c1c22');
  P(g,6,5,36,70,body);
  P(g,6,5,3,70,bodyD); P(g,39,5,3,70,bodyD);
  P(g,9,6,30,4,bodyL);
  P(g,10,11,28,9,glass); P(g,12,12,10,3,glassL); P(g,26,12,8,2,glassL);
  P(g,9,21,30,7,bodyL); P(g,9,21,30,1,'#ffffff');
  P(g,10,28,28,30,body); P(g,10,28,28,2,bodyL);
  P(g,19,34,10,4,red); P(g,22,31,4,12,red); P(g,19,34,10,1,'#d8574f');
  P(g,10,52,28,5,red); P(g,10,53,28,1,'#d8574f');
  P(g,10,58,28,13,bodyD);
  P(g,12,60,10,6,glass); P(g,26,60,10,6,glass);
  P(g,12,61,4,2,glassL); P(g,26,61,4,2,glassL);
  P(g,23,58,2,13,'#8f8d80');
  P(g,16,2,16,4,'#2b2b30');
  P(g,17,2,6,3,'#ff5a4a'); P(g,25,2,6,3,'#5a86ff');
  P(g,10,4,5,3,'#ffe9b0'); P(g,33,4,5,3,'#ffe9b0');
  P(g,10,74,5,3,'#c03a30'); P(g,33,74,5,3,'#c03a30');
  P(g,14,66,20,2,'rgba(255,255,255,0.4)');
  P(g,44,30,3,8,'#8f8d80');
  return c;
}
function l4DrawCarBack(){
  const c=makeCanvas(46,66), g=c.getContext('2d');
  P(g,2,44,6,14,'#0d0d10'); P(g,38,44,6,14,'#0d0d10');
  P(g,5,2,36,58,'#d9d7c9');
  P(g,5,2,36,4,'#f1efe4'); P(g,5,56,36,4,'#8b897c');
  P(g,9,8,28,10,'#1a2733'); P(g,11,9,10,3,'#37505f');
  P(g,23,8,2,10,'#8f8d80');
  P(g,17,24,12,4,'#b23a34'); P(g,21,20,4,12,'#b23a34');
  P(g,5,38,36,2,'#a9a798');
  P(g,23,38,2,16,'#8f8d80');
  P(g,8,50,8,5,'#ff4a3a'); P(g,30,50,8,5,'#ff4a3a');
  P(g,9,51,6,3,'#ffd0c0'); P(g,31,51,6,3,'#ffd0c0');
  P(g,4,59,38,4,'#6e7278');
  P(g,16,3,14,3,'#ff5a4a');
  P(g,14,6,18,1,'#5a86ff');
  return c;
}
function l4DrawWreck(){
  const c=makeCanvas(72,44), g=c.getContext('2d');
  P(g,4,10,64,25,'#4a4d52');
  P(g,4,10,64,4,'#6a6e74'); P(g,4,31,64,4,'#2e3136');
  P(g,2,14,6,17,'#16181c'); P(g,64,14,6,17,'#16181c');
  P(g,8,6,16,32,'#33363c'); P(g,48,6,16,32,'#33363c');
  P(g,18,14,16,14,'#10151c'); P(g,38,14,16,14,'#10151c');
  P(g,20,15,6,4,'#33465a'); P(g,40,16,5,3,'#33465a');
  P(g,34,12,4,20,'#8f8d80');
  P(g,24,24,22,7,'#5a1412'); P(g,28,26,14,3,'#7d1f1c');
  P(g,12,8,10,6,'#26292f'); P(g,44,32,14,5,'#1c1f24');
  P(g,54,12,8,4,'#2a2d33'); P(g,10,33,9,4,'#202328');
  P(g,16,20,6,3,'#8a8f96'); P(g,46,9,7,3,'#7a7f86');
  P(g,26,12,3,2,'#ffd9a0'); P(g,30,12,3,2,'#ffd9a0');
  return c;
}
function l4DrawBarrier(){
  const c=makeCanvas(72,26), g=c.getContext('2d');
  P(g,2,4,68,9,'#c9c6b8');
  for(let i=0;i<8;i++) P(g,4+i*8,4,4,9,(i%2?'#b23a34':'#e8e4d6'));
  P(g,2,4,68,2,'#f1eee2'); P(g,2,11,68,2,'#8a877c');
  P(g,7,13,4,9,'#6e7278'); P(g,61,13,4,9,'#6e7278');
  P(g,11,20,8,3,'#4a4d52'); P(g,53,20,8,3,'#4a4d52');
  P(g,18,15,4,3,'#ffd9a0'); P(g,50,15,4,3,'#ffd9a0');
  return c;
}
function l4DrawBlock(){
  const c=makeCanvas(54,26), g=c.getContext('2d');
  P(g,2,7,50,15,'#9a9a90');
  P(g,4,5,46,3,'#b8b8ac');
  P(g,2,20,50,4,'#6e6e66');
  P(g,9,10,13,2,'#7a7a70'); P(g,30,13,11,2,'#7a7a70');
  P(g,19,3,9,4,'#b23a34'); P(g,21,4,5,2,'#d8574f');
  P(g,6,22,8,2,'#55554e'); P(g,40,22,8,2,'#55554e');
  return c;
}
function l4DrawBarrel(){
  const c=makeCanvas(22,28), g=c.getContext('2d');
  P(g,3,4,16,19,'#b4632a'); P(g,4,5,14,4,'#d08040');
  P(g,3,10,16,3,'#e8e4d6'); P(g,3,17,16,3,'#e8e4d6');
  P(g,5,23,3,3,'#5a5a50'); P(g,14,23,3,3,'#5a5a50');
  P(g,6,2,10,2,'#7a4420'); P(g,15,6,2,12,'#8a4a20');
  P(g,5,12,3,3,'#8a3a1a');
  return c;
}

/* ==================== 地图 ==================== */
function l4TileDraw(c,tx,ty,t){
  const rng=mulberry32((hash2(tx,ty)*1e9)|0);
  const sp=(n,cols,min,max)=>{for(let i=0;i<n;i++){const x=rng()*30,y=rng()*30;
    const s=1+(rng()*((max||2)-(min||1))|0);P(c,x,y,s,s,cols[(rng()*cols.length)|0]);}};
  if(t===L4T.AS){
    P(c,0,0,32,32,'#23252a');
    sp(10,['#26282e','#1f2126','#2a2c32'],1,2);
    if(rng()<0.12) P(c,2+(rng()*24|0),2+(rng()*24|0),6+(rng()*8|0),1,'#191b1f');
    if(rng()<0.09) P(c,3+(rng()*14|0),3+(rng()*14|0),8+(rng()*6|0),5+(rng()*4|0),'rgba(10,10,14,0.45)');
    if(rng()<0.1) P(c,4+(rng()*22|0),4+(rng()*22|0),2,2,'#3a3c42');
  }else if(t===L4T.RD){
    P(c,0,0,32,32,'#1a1d1c');
    sp(12,['#242725','#151817','#2a2c28'],1,3);
    if(rng()<0.25) P(c,2+(rng()*24|0),2+(rng()*24|0),3,1,'#3a3630');
    if(rng()<0.18) P(c,2+(rng()*24|0),2+(rng()*24|0),1,4,'#20241f');
  }else{
    P(c,0,0,32,32,'#0e1611');
    sp(10,['#121a14','#0a110d','#16201a'],1,2);
    if(rng()<0.2){ const x=2+(rng()*27|0),y=3+(rng()*24|0); P(c,x,y,1,4,'#1f2c20'); P(c,x+1,y+1,1,3,'#26371f'); }
    if(rng()<0.08) P(c,4+(rng()*20|0),4+(rng()*20|0),6,1,'#0a0f0b');
  }
}
function l4TileCol(t){
  if(t===L4T.AS) return '#23252a';
  if(t===L4T.RD) return '#1a1d1c';
  return '#0e1611';
}
function buildHighwayMap(){
  const A=L4T;
  const set=(tx,ty,v)=>{if(tx>=0&&ty>=0&&tx<MW&&ty<MH)MAP.tiles[ty*MW+tx]=v;};
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=A.GR;
  for(let y=0;y<MH;y++){
    for(let x=4;x<=15;x++) set(x,y,A.RD);
    for(let x=5;x<=14;x++) set(x,y,A.AS);
  }
  PLAYER_SPAWN={x:L4_LANES[1],y:L4_CAR_Y};
  DYSON_SPAWN={x:2*32+16,y:2*32+16};
  DYSON_DOOR={x:0,y:0}; DYSON_RETREAT={x:0,y:0};
  STRUCTS=[];
}
function l4Decal(g){
  const H=MH*32;
  // 路缘白线
  P(g,162,0,4,H,'rgba(206,212,214,0.46)');
  P(g,474,0,4,H,'rgba(206,212,214,0.46)');
  P(g,166,0,2,H,'rgba(120,126,130,0.25)');
  P(g,472,0,2,H,'rgba(120,126,130,0.25)');
  // 白线磨掉的地方
  const rng=l4Rng(911);
  for(let i=0;i<200;i++){
    const y=rng()*H, side=rng()<0.5?162:474;
    const w=2+rng()*4, h=6+rng()*30;
    P(g,side,y,w,h,'rgba(35,37,42,'+(0.3+rng()*0.5).toFixed(2)+')');
  }
  // 沥青裂缝与旧修补
  for(let i=0;i<130;i++){
    const x=170+rng()*300, y=rng()*H;
    const len=6+rng()*26;
    P(g,x,y,1,len,'rgba(12,13,16,0.55)');
    if(rng()<0.4) P(g,x+1,y+len-2,3,1,'rgba(12,13,16,0.45)');
  }
  for(let i=0;i<26;i++){
    const x=178+rng()*284, y=rng()*H;
    P(g,x,y,16+rng()*30,8+rng()*16,'rgba(28,30,34,0.5)');
  }
  // 刹车痕：靠近一开始的车道
  for(let i=0;i<18;i++){
    const x=262+rng()*40, y=150+rng()*H;
    P(g,x,y,3,10+rng()*40,'rgba(10,10,12,0.35)');
  }
  // 路肩碎石与杂草
  for(let i=0;i<120;i++){
    const x=rng()<0.5?128+rng()*32:480+rng()*32;
    const y=rng()*H;
    if(rng()<0.55) P(g,x,y,2+rng()*3,1+rng()*2,'#2a2c28');
    else{ P(g,x,y,1,4+rng()*6,'#1b291e'); P(g,x+1,y+1,1,4,'#233423'); }
  }
  // 隔离带反光钉座
  for(let y=30;y<H;y+=96){
    P(g,158,y,6,3,'#3a3d3c'); P(g,476,y,6,3,'#3a3d3c');
  }
}
function l4Rng(seed){ return mulberry32(seed); }
/* 行车时看到的地表：一整张竖向无缝的 640×640 贴图，跟着 scrollPx 循环滚。
   以前沥青纹理烘死在 mapCanvas 上（摄像机锁死，所以它永远不动），
   只有白线和雨在滚，车看着就像原地怠速。现在路面细节全搬进这张图。 */
const L4_SHEET_H=640;
function l4RoadSheet(){
  const H=L4_SHEET_H, c=makeCanvas(640,H), g=c.getContext('2d');
  const r=l4Rng(20261102);
  // 压上下缝的元素画两遍，接起来才看不出循环点
  const put=(x,y,w,h,col)=>{
    P(g,x,y,w,h,col);
    if(y+h>H) P(g,x,y-H,w,h,col);
    if(y<0) P(g,x,y+H,w,h,col);
  };
  const dot=(x,y,s,col)=>put(x,y,s,s,col);
  const ell=(x,y,rx,ry,col)=>{
    const draw=yy=>{ g.fillStyle=col; g.beginPath(); g.ellipse(x,yy,rx,ry,0,0,6.2832); g.fill(); };
    draw(y); if(y+ry>H) draw(y-H); if(y-ry<0) draw(y+H);
  };
  // 路基：草地—土路肩—沥青
  P(g,0,0,128,H,'#0e1611'); P(g,512,0,128,H,'#0e1611');
  P(g,128,0,32,H,'#191b19'); P(g,480,0,32,H,'#191b19');
  P(g,160,0,320,H,'#23252a');
  // 沥青骨料：密到能看清在往后跑，是速度感的主要来源
  for(let i=0;i<5400;i++){
    const v=r(), x=161+r()*318, y=r()*H;
    dot(x,y,v<0.84?1:2,v<0.34?'#272a30':(v<0.68?'#1e2025':'#2c2f35'));
  }
  // 轮迹：常年压出来发亮的两条 + 中间积灰发暗的两条
  P(g,196,0,34,H,'rgba(41,44,50,0.5)'); P(g,410,0,34,H,'rgba(41,44,50,0.5)');
  P(g,268,0,30,H,'rgba(18,20,23,0.42)'); P(g,342,0,30,H,'rgba(18,20,23,0.42)');
  // 水泥板伸缩缝：压过去一道就是一次"哒"
  for(let y=0;y<H;y+=128){
    P(g,160,y,320,2,'rgba(11,12,15,0.62)');
    P(g,160,y+2,320,1,'rgba(78,86,95,0.16)');
  }
  // 旧修补块：颜色对不上的沥青疤，带一圈压边
  for(let i=0;i<13;i++){
    const x=166+r()*292, y=r()*H, w=18+r()*38, h=14+r()*34;
    put(x,y,w,h,r()<0.5?'rgba(29,31,36,0.8)':'rgba(44,46,52,0.62)');
    put(x,y,w,1,'rgba(9,10,12,0.75)'); put(x,y+h-1,w,1,'rgba(9,10,12,0.6)');
    put(x,y,1,h,'rgba(9,10,12,0.6)'); put(x+w-1,y,1,h,'rgba(9,10,12,0.6)');
    for(let k=0;k<30;k++) dot(x+2+r()*(w-4),y+2+r()*(h-4),1,r()<0.5?'#2b2d33':'#1b1d21');
  }
  // 裂缝：从路缘爬进来的横向裂纹和路面中间的龟裂
  for(let i=0;i<34;i++){
    let x=164+r()*312, y=r()*H, a=r()*6.2832;
    for(let k=0;k<15;k++){
      dot(x,y,1,'rgba(12,13,16,0.62)');
      x+=Math.cos(a)*2.4; y+=Math.sin(a)*2.4; a+=(r()-0.5)*0.7;
    }
  }
  // 坑塘：一圈浅边压一汪黑水
  for(let i=0;i<5;i++){
    const x=182+r()*276, y=r()*H, rx=4+r()*5, ry=2+r()*3;
    ell(x,y,rx,ry,'rgba(13,14,17,0.88)');
    ell(x,y-1,rx*0.72,ry*0.6,'rgba(6,7,9,0.9)');
    ell(x-rx*0.2,y-ry*0.4,rx*0.4,1,'rgba(118,148,178,0.2)');
  }
  // 井盖
  ell(430,196,13,13,'rgba(28,30,34,0.95)');
  ell(430,196,11,11,'rgba(38,41,45,0.9)');
  for(let k=-9;k<=9;k+=4.5){ P(g,430-9,196+k,18,1,'rgba(16,17,19,0.8)'); }
  P(g,417,195,26,2,'rgba(96,104,112,0.22)');
  // 雨湿的反光膜：竖向拉长，滚起来最快
  for(let i=0;i<190;i++){
    put(162+r()*316,r()*H,1,18+r()*74,'rgba(126,152,178,'+(0.03+r()*0.06).toFixed(3)+')');
  }
  // 积水：反一条天光
  for(let i=0;i<6;i++){
    const x=186+r()*268, y=r()*H, rx=9+r()*13, ry=3+r()*4;
    ell(x,y,rx,ry,'rgba(15,18,23,0.6)');
    ell(x,y-1,rx*0.8,ry*0.5,'rgba(96,124,152,0.12)');
  }
  // 磨掉的重划线：这条公路以前是两车道
  for(let y=6;y<H;y+=80) put(236,y,3,34,'rgba(158,138,74,0.13)');
  // 碎屑：纸片、石子、易拉罐
  for(let i=0;i<52;i++){
    const x=164+r()*312, y=r()*H, v=r();
    if(v<0.5) put(x,y,2+r()*3,1+r()*2,'rgba(58,60,64,0.75)');
    else if(v<0.82) put(x,y,4,3,'rgba(126,132,138,0.3)');
    else { put(x,y,5,2,'rgba(150,158,164,0.4)'); put(x+1,y-1,3,1,'rgba(190,205,215,0.35)'); }
  }
  // 爆掉的胎皮：横在车道上的一条黑带，压过去最显眼
  for(let i=0;i<3;i++){
    const x=168+r()*244, y=r()*H, w=32+r()*36;
    put(x,y,w,4,'#0b0c0e'); put(x,y,w,1,'#2c2f34'); put(x+3,y+1,w-6,2,'#141619');
    put(x+w,y+1,4,2,'rgba(20,22,25,0.8)');
  }
  // 路缘白线 + 磨掉的地方（以前是静态的，现在跟着车走）
  P(g,162,0,4,H,'rgba(206,212,214,0.46)'); P(g,474,0,4,H,'rgba(206,212,214,0.46)');
  P(g,166,0,2,H,'rgba(120,126,130,0.25)'); P(g,472,0,2,H,'rgba(120,126,130,0.25)');
  for(let i=0;i<74;i++){
    const y=r()*H, side=r()<0.5?162:474;
    put(side,y,2+r()*4,6+r()*26,'rgba(35,37,42,'+(0.3+r()*0.5).toFixed(2)+')');
  }
  // 车道虚线：和路面同一个周期（640/8=80），永远不打滑
  for(let y=0;y<H;y+=80){
    for(const lx of [240,320,400]){
      P(g,lx-2,y,4,34,'rgba(200,206,210,0.40)');
      P(g,lx-2,y,4,7,'rgba(228,234,236,0.46)');
      for(let k=0;k<5;k++) P(g,lx-2+r()*4,y+r()*34,1,2,'rgba(35,37,42,0.5)');
    }
  }
  // 路肩反光钉
  for(let y=20;y<H;y+=64){
    for(const x of [157,479]){
      g.globalAlpha=0.12; P(g,x-2,y-2,9,7,'#ffd9a0');
      g.globalAlpha=0.4; P(g,x,y,5,3,'#ffd9a0');
    }
  }
  g.globalAlpha=1;
  // 土路肩：碎石和爬上来的杂草
  for(let i=0;i<1100;i++){
    const x=r()<0.5?128+r()*34:478+r()*34, y=r()*H;
    if(r()<0.62) dot(x,y,r()<0.7?1:2,r()<0.5?'#1e211f':'#252926');
    else { put(x,y,1,3+r()*4,'#1b291e'); put(x+1,y+1,1,3,'#233423'); }
  }
  // 草地
  for(let i=0;i<1700;i++){
    const x=r()<0.5?r()*126:514+r()*126, y=r()*H, v=r();
    dot(x,y,v<0.72?1:2,v<0.4?'#121a14':(v<0.8?'#0a110d':'#16201a'));
  }
  for(let i=0;i<90;i++){
    const x=r()<0.5?6+r()*114:520+r()*114, y=r()*H;
    put(x,y,1,4+r()*6,'#1f2c20'); put(x+1,y+1,1,3,'#26371f');
  }
  // 排水沟：贴着路肩外侧一条深槽，滚起来像一道暗拍
  P(g,124,0,4,H,'rgba(5,7,9,0.62)'); P(g,512,0,4,H,'rgba(5,7,9,0.62)');
  return c;
}
function highwayProps(){ return []; }
function highwayReset(){
  L4S.hazards=[];
  L4S.speed=150; L4S.dist=0; L4S.hits=0; L4S.invT=0; L4S.hurtT=0; L4S.bump=0;
  L4S.stall=false; L4S.stallT=0; L4S.hordeAdded=false;
  L4S.spawnT=1.8; L4S.zT=2.0; L4S.sideT=7; L4S.engineT=0; L4S.growlT=1; L4S.heartT=0.6;
  L4S.steer=0; L4S.tilt=0; L4S.scrollPx=0; L4S.passed=0; L4S.splats=0;
  L4S.climbT=20; L4S.climbCount=0; L4S.clinger=null; L4S.reverseT=0; L4S.booms=[];
  L4S.cine=null; L4S.shakeFlash=0;
  player.x=L4_LANES[1]; player.y=L4_CAR_Y;
  player.dir=1; player.moving=false; player.aiming=false; player.panHeld=false;
}
function l4LaneBlocked(lane,y0,band){
  const lx=L4_LANES[lane];
  for(const h of L4S.hazards){
    if(h.type==='z'||h.type==='jumper'||h.hit) continue;
    if(Math.abs(h.x-lx)<46&&h.y>y0-band&&h.y<y0+band) return true;
  }
  return false;
}
function l4BlockedLanes(y0,band){
  let n=0;
  for(let l=0;l<4;l++) if(l4LaneBlocked(l,y0,band)) n++;
  return n;
}
function l4SpawnWave(){
  const S=L4S, prog=clamp(GAME.elapsed/LV.time,0,1);
  const lanes=[0,1,2,3];
  for(let i=3;i>0;i--){const j=(Math.random()*(i+1))|0;const t=lanes[i];lanes[i]=lanes[j];lanes[j]=t;}
  const y0=-54-Math.random()*30;
  let n=1;
  if(Math.random()<0.35+0.45*prog) n=2;
  if(prog>0.7&&Math.random()<0.26) n=3;
  const room=Math.max(0,3-l4BlockedLanes(y0,150));
  n=Math.min(n,room);
  if(n<=0) return;
  // 多车道封路时，保证至少一条空车道贴着玩家当前车道
  let pl=0;
  for(let l=1;l<4;l++) if(Math.abs(L4_LANES[l]-player.x)<Math.abs(L4_LANES[pl]-player.x)) pl=l;
  if(n>=2){
    const blocked=lane=>lanes.slice(0,n).indexOf(lane)>=0;
    const freeLanes=[];
    for(let l=0;l<4;l++) if(!blocked(l)) freeLanes.push(l);
    let near=freeLanes[0];
    for(const f of freeLanes) if(Math.abs(f-pl)<Math.abs(near-pl)) near=f;
    if(Math.abs(near-pl)>=2){
      const swapLs=lanes.slice(0,n).sort((a,b)=>Math.abs(a-pl)-Math.abs(b-pl));
      const idx=lanes.indexOf(swapLs[0]), jdx=lanes.indexOf(near);
      lanes[idx]=near; lanes[jdx]=swapLs[0];
    }
  }
  const types=['wreck','barrier','block','barrel'];
  const placed=[];
  for(let i=0;i<n;i++){
    const lane=lanes[i];
    if(l4LaneBlocked(lane,y0,140)) continue;
    const roll=Math.random();
    const type=roll<0.32?'wreck':(roll<0.58?'barrier':(roll<0.78?'block':'barrel'));
    const def={wreck:[62,34],barrier:[64,16],block:[50,20],barrel:[20,20]}[type];
    let x=L4_LANES[lane]+(Math.random()*18-9);
    if(type==='barrel') x+=Math.random()<0.5?-14:14;
    S.hazards.push({type,x,y:y0-(i===2?66:0),w:def[0],h:def[1],
      v:(Math.random()*3)|0,hit:false,vx:0,spin:0,koT:0});
    placed.push(lane);
  }
  if(Math.random()<0.6){
    const free=[];
    for(let l=0;l<4;l++) if(placed.indexOf(l)<0) free.push(l);
    const lane=free[(Math.random()*free.length)|0];
    if(lane!==undefined) l4SpawnZombies(1+((Math.random()*2)|0),L4_LANES[lane],y0-130-Math.random()*70);
  }
}
function l4SpawnZombies(n,x,y){
  for(let i=0;i<n;i++){
    L4S.hazards.push({type:'z',x:x+(Math.random()-0.5)*38,y:y-i*26,w:18,h:22,
      v:(Math.random()*3)|0,vy:14+Math.random()*20,home:9+Math.random()*18,
      ft:Math.random()*2,frame:0,hit:false,horde:false,vx:0,spin:0,koT:0});
  }
}
function l4SpawnRoadside(n){
  for(let i=0;i<n;i++){
    const side=i%2?-1:1;
    const x=side<0?L4_ROADL-28-Math.random()*64:L4_ROADR+28+Math.random()*64;
    L4S.hazards.push({type:'z',x,y:-30-Math.random()*80,w:18,h:22,
      v:(Math.random()*3)|0,vy:12+Math.random()*16,home:20+Math.random()*16,
      ft:Math.random()*2,frame:0,hit:false,horde:false,side,vx:0,spin:0,koT:0});
  }
}
function l4SpawnClimber(){
  const S=L4S;
  if(S.clinger||S.reverseT>0||S.stall) return;
  const side=player.x<320?1:-1;
  const x=side>0?L4_ROADR+24+Math.random()*18:L4_ROADL-24-Math.random()*18;
  const y=Math.max(96,player.y-168-Math.random()*36);
  S.hazards.push({type:'jumper',x,y,w:12,h:16,v:(Math.random()*3)|0,
    jt:0,dir:0,frame:0,hit:false,vx:0,spin:0,koT:0,from:side});
  S.climbCount++;
  S.climbT=30+Math.random()*10;
  flashMsg='有小丧尸扑过来了！'; flashT=1.4;
  sfx('growl',{vol:0.65,pan:side*0.7});
}
function l4ClingOn(h){
  const S=L4S;
  S.clinger={t:0,dur:5,side:h.x<player.x?-1:1};
  S.reverseT=5;
  S.bump=Math.max(S.bump,0.8);
  GAME.shake=Math.max(GAME.shake,6);
  flashMsg='它扑上挡风玻璃——A/D 方向反了！'; flashT=1.9;
  sfx('splat',{vol:0.75}); sfx('panhit',{vol:0.3}); sfx('growl',{vol:0.9});
  spawnParticles(player.x,player.y-58,{n:12,cols:['#cfd6d8','#9aa093','#c3cba4','#4a4a48'],spd:80,life:0.35,size:1,grav:140});
}
function l4ClingOff(){
  const S=L4S, side=S.clinger?S.clinger.side:1;
  S.clinger=null; S.reverseT=0;
  S.bump=Math.max(S.bump,0.35);
  flashMsg='甩掉了！方向恢复'; flashT=1.1;
  sfx('growl',{vol:0.45,pan:side*0.8});
  spawnParticles(player.x+side*16,player.y-52,{n:8,cols:['#c3cba4','#6a3a34','#cfd6d8'],spd:70,life:0.3,size:1,grav:200});
}
function l4AddHorde(){
  for(let i=0;i<20;i++){
    const ang=(i/20)*Math.PI*2+Math.random()*0.25;
    const r=120+Math.random()*150;
    let x=player.x+Math.cos(ang)*r*1.15;
    let y=player.y+Math.sin(ang)*r*0.62+18;
    x=clamp(x,L4_ROADL-70,L4_ROADR+70);
    y=clamp(y,190,395);
    L4S.hazards.push({type:'z',x,y,w:18,h:22,v:(Math.random()*3)|0,vy:0,
      home:0,ft:Math.random()*2,frame:0,hit:false,horde:true,bangT:0,vx:0,spin:0,koT:0});
  }
}

/* ==================== 玩法：驾驶、撞击、熄火 ==================== */
function l4CarRect(){ return {x:player.x-17,y:player.y-58,w:34,h:62}; }
function l4HitTest(h,r){
  return Math.abs(h.x-(r.x+r.w/2))<h.w/2+r.w/2-5 &&
         Math.abs(h.y-(r.y+r.h/2))<h.h/2+r.h/2-5;
}
function l4Damage(x,kind,n){
  const S=L4S;
  if(S.invT>0||S.stall) return;
  n=Math.min(n||1,L4_MAX_HITS-S.hits);
  S.hits+=n; S.invT=1.5; S.hurtT=1; S.bump=1;
  GAME.shake=Math.max(GAME.shake,7);
  GAME.hitstop=0.05;
  S.shakeFlash=1;
  if(S.hits<L4_MAX_HITS){
    const left=L4_MAX_HITS-S.hits;
    flashMsg=kind==='oil'
      ? '油桶爆炸！车损两格（还剩 '+left+' 格）'
      : (S.hits===1?'撞了一下！':'又撞了！')+'（还剩 '+left+' 次）';
    flashT=kind==='oil'?1.7:1.3;
    if(kind!=='oil') sfx('panhit',{vol:0.75,pan:clamp((x-player.x)/320,-1,1)});
  }else{
    l4Stall();
  }
}
function l4BarrelBoom(x,y){
  const S=L4S, pan=clamp((x-player.x)/320,-1,1);
  S.booms.push({x,y,t0:GAME.time});
  spawnParticles(x,y-8,{n:24,cols:['#fff3c4','#ffd15a','#ff8a2a','#ff4a1a'],spd:225,life:0.55,size:3,up:18,grav:120});
  spawnParticles(x,y-4,{n:14,cols:['#3a3c42','#5d6168','#8a877c','#24262b'],spd:150,life:1.1,size:3,up:26,grav:-34});
  spawnParticles(x,y,{n:12,cols:['#b4632a','#8a4a20','#d08040','#e8e4d6'],spd:190,life:0.8,size:2,up:10,grav:260});
  GAME.shake=Math.max(GAME.shake,12);
  GAME.hitstop=Math.max(GAME.hitstop||0,0.09);
  S.shakeFlash=1; S.bump=1;
  sfx('boom',{vol:1,pan});
  sfx('woodcrack',{vol:0.6,pan});
}
function l4Stall(){
  const S=L4S;
  if(S.stall) return;
  S.stall=true; S.stallT=0; S.hordeAdded=false;
  S.clinger=null; S.reverseT=0;
  S.speed=Math.max(86,S.speed*0.55);
  flashMsg='车熄火了！'; flashT=2.1;
  sfx('woodcrack',{vol:1}); GAME.shake=10; GAME.hitstop=0.12;
  spawnParticles(player.x,player.y-46,{n:18,cols:['#c8ccd2','#8f949c','#ffd9a0','#5a1412'],spd:150,life:0.7,size:2,grav:120});
}
function l4SplatMark(x,y){
  const S=L4S;
  S.marks.push({x,y,r:6+Math.random()*8,a:0.3+Math.random()*0.2,
    rot:Math.random()*3,c:Math.random()<0.5?'#4a0e0e':'#5e1616'});
  if(S.marks.length>42) S.marks.shift();
}
function highwayUpdate(dt){
  const S=L4S;
  if(S.booms.length) for(let i=S.booms.length-1;i>=0;i--){
    if(GAME.time-S.booms[i].t0>0.75) S.booms.splice(i,1);
  }
  // 熄火之后：滑行、围观、特写
  if(S.stall){
    S.stallT+=dt;
    S.speed=Math.max(0,S.speed-dt*290);
    S.bump=Math.max(0,S.bump-dt*2);
    S.hurtT=Math.max(0,S.hurtT-dt*1.4);
    S.invT=0;
    S.tilt=lerp(S.tilt,Math.sin(S.stallT*7)*0.02,Math.min(1,dt*8));
    if(!S.hordeAdded&&S.stallT>0.45){
      S.hordeAdded=true;
      l4AddHorde();
      flashMsg='它们围上来了！'; flashT=1.8;
      GAME.shake=Math.max(GAME.shake,8);
      sfx('growl',{vol:1}); sfx('bang',{vol:0.7});
    }
    if(S.hordeAdded&&Math.random()<dt*10){
      spawnParticles(player.x+(Math.random()-0.5)*20,player.y-64,
        {n:1,cols:['#3a3d42','#5a5f66','#24262b'],spd:16,life:1.0,size:2,grav:-40});
    }
    if(S.stallT>3.35){ l4StartFailCine(); return; }
  }else{
    const prog=clamp(GAME.elapsed/LV.time,0,1);
    const target=150+80*prog;
    S.speed+=(target-S.speed)*Math.min(1,dt*0.85);
    S.bump=Math.max(0,S.bump-dt*3.2);
    S.hurtT=Math.max(0,S.hurtT-dt*1.35);
    S.invT=Math.max(0,S.invT-dt);
  }
  S.shakeFlash=Math.max(0,S.shakeFlash-dt*2.4);
  // 扑窗的小丧尸：贴在挡风玻璃上，只干扰方向，不掉血
  if(S.clinger){
    S.clinger.t+=dt;
    S.reverseT=Math.max(0,S.clinger.dur-S.clinger.t);
    if(S.clinger.t>=S.clinger.dur) l4ClingOff();
  }
  // 前进里程
  const dpx=S.speed*dt;
  S.scrollPx+=dpx;
  S.dist+=dpx;
  // 方向盘
  let dir=0;
  if(!S.stall){
    dir=((keys['d']||keys['arrowright'])?1:0)-((keys['a']||keys['arrowleft'])?1:0);
    if(S.reverseT>0) dir=-dir;
    if(dir!==0) S.steer+=dir*1180*dt;
    else S.steer*=Math.max(0,1-dt*10);
    S.steer=clamp(S.steer,-218,218);
  }else{
    S.steer*=Math.max(0,1-dt*5);
  }
  player.x+=S.steer*dt;
  const minX=L4_ROADL+21, maxX=L4_ROADR-21;
  if(player.x<minX){ player.x=minX; S.steer=Math.abs(S.steer)*0.18; }
  if(player.x>maxX){ player.x=maxX; S.steer=-Math.abs(S.steer)*0.18; }
  const wobble=(S.stall?0.02:0.007)*Math.sin(GAME.time*(S.stall?7:2.4))*(S.speed/220);
  S.tilt=lerp(S.tilt,S.steer/218*0.085+wobble+S.bump*Math.sin(GAME.time*31)*0.03+
    (S.clinger?Math.sin(GAME.time*23)*0.018:0),Math.min(1,dt*9));
  // 刷怪
  if(!S.stall){
    const prog=clamp(GAME.elapsed/LV.time,0,1);
    S.spawnT-=dt;
    if(S.spawnT<=0){
      l4SpawnWave();
      S.spawnT=lerp(3.4,2.2,prog)*(0.9+Math.random()*0.35);
    }
    S.zT-=dt;
    if(S.zT<=0){
      const cand=[];
      for(let l=0;l<4;l++) if(!l4LaneBlocked(l,-90,170)) cand.push(l);
      const lane=cand.length?cand[(Math.random()*cand.length)|0]:((Math.random()*4)|0);
      l4SpawnZombies(2+((Math.random()*2)|0),L4_LANES[lane],-70-Math.random()*70);
      S.zT=(4.4+Math.random()*2.8)*lerp(1,0.72,prog);
    }
    S.sideT-=dt;
    if(S.sideT<=0){ l4SpawnRoadside(2+((Math.random()*2)|0)); S.sideT=7.5+Math.random()*5; }
    S.climbT-=dt;
    if(S.climbT<=0&&S.climbCount<4){
      if(GAME.elapsed<10||S.invT>0||S.reverseT>0||S.clinger||S.hazards.some(h=>h.type==='jumper')){
        S.climbT=3;
      }else l4SpawnClimber();
    }
  }
  // 路面血迹随路后退
  for(let i=S.marks.length-1;i>=0;i--){
    const m=S.marks[i];
    m.y+=dpx;
    if(m.y>VH+40) S.marks.splice(i,1);
  }
  // 危险物
  const carR=l4CarRect();
  for(let i=S.hazards.length-1;i>=0;i--){
    const h=S.hazards[i];
    if(h.hit){
      h.koT+=dt;
      h.x+=(h.vx||0)*dt;
      h.y+=((h.vy||0)+dpx*0.3)*dt;
      h.vx=(h.vx||0)*Math.max(0,1-dt*3.4);
      if(h.type==='z'){
        if(h.koT>0.42){ S.hazards.splice(i,1); continue; }
      }else if(h.koT>1.15){ S.hazards.splice(i,1); continue; }
      continue;
    }
    if(h.type==='jumper'){
      if(S.stall){ S.hazards.splice(i,1); continue; }
      h.jt=(h.jt||0)+dt;
      h.frame=((h.jt*10)|0)%2;
      if(h.jt<0.5){
        h.y+=dpx*0.5;
      }else{
        const tx=player.x, ty=player.y-54;
        const dx=tx-h.x, dy=ty-h.y, dd=Math.hypot(dx,dy)||1;
        h.dir=dx<0?2:3;
        const sp=260+(h.jt-0.5)*160;
        h.x+=dx/dd*sp*dt;
        h.y+=dy/dd*sp*dt;
        if(dd<24){ S.hazards.splice(i,1); l4ClingOn(h); continue; }
      }
      if(h.y>VH+80) S.hazards.splice(i,1);
      continue;
    }
    h.y+=dpx+(h.vy||0)*dt;
    if(h.type==='z'){
      h.ft+=dt;
      h.frame=((h.ft*5)|0)%2;
      if(h.horde){
        h.kx=Math.sin(h.ft*3.1)*(48+Math.sin(h.ft*7.3)*14);
        h.ky=Math.cos(h.ft*2.3)*32;
        const tx=player.x+h.kx, ty=player.y-8+h.ky;
        const dx=tx-h.x, dy=ty-h.y, d=Math.hypot(dx,dy)||1;
        if(d>26){ const sp=Math.min(60,d*1.9); h.x+=dx/d*sp*dt; h.y+=dy/d*sp*dt; }
        h.dir=h.y>player.y-6?1:0;
        h.bangT=(h.bangT||0)-dt;
        if(d<40&&h.bangT<=0){
          h.bangT=0.5+Math.random()*0.9;
          const pan=clamp((h.x-player.x)/240,-1,1);
          if(Math.random()<0.6) sfx('bang',{vol:0.3+Math.random()*0.3,pan});
          else sfx('growl',{vol:0.32,pan});
          GAME.shake=Math.max(GAME.shake,2.6);
        }
      }else if(S.stall&&h.y<player.y+50){
        const dx=player.x-h.x, dy=(player.y-6)-h.y, d=Math.hypot(dx,dy)||1;
        h.x+=dx/d*24*dt; h.y+=dy/d*24*dt;
        h.dir=h.y>player.y-6?1:0;
      }else{
        if(h.side){
          h.x+=-h.side*24*dt;
          h.dir=h.side<0?3:2;
        }else{
          h.x+=Math.sin(h.ft*1.7+h.home)*9*dt;
          h.dir=0;
        }
      }
    }
    if(!S.stall&&l4HitTest(h,carR)){
      if(h.type==='z'){
        h.hit=true; h.koT=0; h.vx=(h.x<player.x?-1:1)*95; h.vy=-46;
        h.spin=(Math.random()-0.5)*16;
        l4SplatMark(h.x,h.y);
        spawnParticles(h.x,h.y-10,{n:14,cols:['#6e1616','#8a2020','#4a0e0e','#c8c6b4'],spd:130,life:0.5,size:2,grav:180});
        sfx('splat',{vol:0.8,pan:clamp((h.x-player.x)/320,-1,1)});
        S.splats++;
        l4Damage(h.x,'z');
      }else if(h.type==='barrel'){
        S.hazards.splice(i,1);
        l4BarrelBoom(h.x,h.y);
        l4Damage(h.x,'oil',2);
        continue;
      }else{
        h.hit=true; h.koT=0;
        h.vx=(h.x<player.x?-1:1)*(150+Math.random()*130); h.vy=-24;
        h.spin=(Math.random()-0.5)*10;
        spawnParticles(h.x,h.y,{n:12,cols:['#8a877c','#5a1412','#d9d7c9','#3a3c42'],spd:120,life:0.5,size:2,grav:220});
        sfx('bang',{vol:0.9});
        l4Damage(h.x,'o');
      }
    }
    if(h.y>VH+120) S.hazards.splice(i,1);
  }
}
/* ==================== 公路绘制 ==================== */
function highwayUnderWorld(){
  const S=L4S, sh=ART.l4&&ART.l4.sheet;
  // 整张地表滚起来：沥青、白线、伸缩缝和反光钉是同一块皮，谁也不会打滑
  if(sh){
    const H=sh.height, off=Math.round(S.scrollPx%H);
    ctx.drawImage(sh,0,off-H);
    ctx.drawImage(sh,0,off);
  }
  for(const m of S.marks){
    ctx.globalAlpha=m.a;
    ctx.fillStyle=m.c;
    ctx.beginPath(); ctx.ellipse(m.x,m.y,m.r,m.r*0.55,m.rot,0,Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha=1;
}
function highwayEntities(){
  const S=L4S, list=[];
  for(const h of S.hazards){
    if(h.x<-90||h.x>VW+90||h.y<-140||h.y>VH+120) continue;
    list.push({type:h.type,x:h.x,y:h.y,h});
  }
  list.push({type:'car',x:player.x,y:player.y+9});
  return list;
}
function l4DrawCar(){
  const S=L4S;
  const px=player.x, py=player.y-30;
  const rock=Math.sin(GAME.time*24)*(S.stall?2.2:0.55)+Math.sin(GAME.time*6.1)*(S.stall?1.7:0.4);
  ctx.save();
  ctx.translate(px,py+rock*0.35);
  ctx.rotate(S.tilt+rock*0.004);
  // 尾灯/车灯在地面的光
  ctx.globalAlpha=0.4; ctx.fillStyle='#06070a';
  ctx.beginPath(); ctx.ellipse(0,24,26,10,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  if(S.invT>0&&S.hurtT>0&&Math.sin(GAME.time*47)>0){
    ctx.globalAlpha=0.55+0.35*Math.sin(GAME.time*47);
  }
  ctx.drawImage(ART.l4.car,-24,-40);
  ctx.globalAlpha=1;
  const sw=0.5+0.5*Math.sin(GAME.time*7);
  ctx.globalAlpha=0.22+0.2*sw;
  ctx.fillStyle='#ff5a4a';
  ctx.beginPath(); ctx.arc(-6,-38,13,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.22+0.2*(1-sw);
  ctx.fillStyle='#5a86ff';
  ctx.beginPath(); ctx.arc(6,-38,13,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  // 车灯
  for(const ox of [-14,14]){
    const g=ctx.createRadialGradient(ox,-33,1,ox,-33,20);
    g.addColorStop(0,'rgba(255,238,190,0.5)'); g.addColorStop(1,'rgba(255,220,150,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ox,-33,20,0,Math.PI*2); ctx.fill();
  }
  // 车损
  if(S.hits>=1){
    P(ctx,-22,6,3,12,'#4a4d52'); P(ctx,-18,14,10,2,'#3a3d42');
  }
  if(S.hits>=2){
    ctx.strokeStyle='rgba(210,225,235,0.55)'; ctx.lineWidth=1;
    ctx.beginPath();
    ctx.moveTo(-8,-30); ctx.lineTo(-2,-22); ctx.lineTo(-6,-16); ctx.lineTo(2,-10);
    ctx.moveTo(-2,-22); ctx.lineTo(8,-26); ctx.moveTo(-6,-16); ctx.lineTo(-14,-12);
    ctx.stroke();
  }
  if(S.clinger){
    const spr=ART.l4.small[(((GAME.time*9)|0)%2)];
    const jx=Math.sin(GAME.time*28)*1.6, jy=Math.sin(GAME.time*19)*1.1;
    ctx.save();
    ctx.translate(jx,-21+jy);
    ctx.rotate(Math.sin(GAME.time*11)*0.10);
    ctx.globalAlpha=0.97;
    ctx.drawImage(spr,-9,-13);
    ctx.globalAlpha=0.34+0.14*Math.sin(GAME.time*6);
    ctx.fillStyle='#cfd6d8';
    ctx.fillRect(-16,-4,4,6); ctx.fillRect(12,-4,4,6);
    ctx.fillRect(-16,-6,1,2); ctx.fillRect(-13,-6,1,2);
    ctx.fillRect(12,-6,1,2); ctx.fillRect(15,-6,1,2);
    ctx.globalAlpha=1;
    ctx.restore();
  }
  if(S.stall){
    ctx.globalAlpha=0.5+0.4*Math.sin(GAME.time*9);
    ctx.fillStyle='#ff4a3a';
    ctx.fillRect(-13,32,9,3); ctx.fillRect(5,32,9,3);
    ctx.globalAlpha=1;
  }
  ctx.restore();
}
function l4DrawEntity(e){
  if(e.type==='car'){ l4DrawCar(); return; }
  const h=e.h, A=ART.l4;
  if(e.type==='jumper'){
    const spr=A.small[h.frame?1:0];
    ctx.globalAlpha=0.3; ctx.fillStyle='#06070a';
    ctx.beginPath(); ctx.ellipse(h.x,h.y+1,8,3,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    ctx.drawImage(spr,Math.round(h.x-9),Math.round(h.y-24));
    if(h.jt<0.55||Math.sin(GAME.time*13)>0.15){
      ctx.globalAlpha=0.55+0.4*Math.sin(GAME.time*15);
      ctx.fillStyle='#ff5a4a'; ctx.font='bold 12px '+FONT; ctx.textAlign='center';
      ctx.fillText('!',h.x,h.y-29);
      ctx.globalAlpha=1; ctx.textAlign='left';
    }
    return;
  }
  if(h.type==='z'){
    const v=h.v%3, dir=h.dir!==undefined?h.dir:0;
    if(!h.hit){
      ctx.globalAlpha=0.32; ctx.fillStyle='#06070a';
      ctx.beginPath(); ctx.ellipse(h.x,h.y+1,10,4,0,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
    }
    ctx.save();
    if(h.hit){
      ctx.globalAlpha=clamp(1-h.koT*2.2,0,1);
      ctx.translate(h.x,h.y-18);
      ctx.rotate((h.spin||0)*h.koT);
      ctx.translate(-h.x,-(h.y-18));
    }
    const spr=A.zom[v][dir][h.frame?1:0];
    ctx.drawImage(spr,h.x-15,h.y-44);
    ctx.restore();
    ctx.globalAlpha=1;
    return;
  }
  const def={wreck:[A.wreck,62,34],barrier:[A.barrier,64,16],block:[A.block,50,20],barrel:[A.barrel,20,20]}[h.type];
  if(!def) return;
  const img=def[0];
  ctx.save();
  ctx.globalAlpha=0.34; ctx.fillStyle='#06070a';
  ctx.beginPath(); ctx.ellipse(h.x,h.y+4,img.width*0.44,6,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  if(h.hit){
    ctx.globalAlpha=clamp(1-h.koT*0.8,0,1);
    ctx.translate(h.x,h.y);
    ctx.rotate((h.spin||0)*h.koT*0.7);
    ctx.translate(-h.x,-h.y);
  }
  ctx.drawImage(img,h.x-img.width/2,h.y-img.height/2);
  ctx.restore();
  ctx.globalAlpha=1;
}
function l4Overlay(){
  const S=L4S;
  // 车头灯光
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const cy=player.y-58;
  for(const ox of [-14,14]){
    const g=ctx.createLinearGradient(0,cy,0,cy-270);
    g.addColorStop(0,'rgba(255,226,170,0.13)');
    g.addColorStop(0.5,'rgba(255,214,150,0.05)');
    g.addColorStop(1,'rgba(255,200,120,0)');
    ctx.fillStyle=g;
    ctx.beginPath();
    ctx.moveTo(player.x+ox-8,cy); ctx.lineTo(player.x+ox-112,cy-280);
    ctx.lineTo(player.x+ox+112,cy-280); ctx.lineTo(player.x+ox+8,cy);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // 速度线
  if(S.speed>185&&!S.stall){
    const k=clamp((S.speed-185)/110,0,1);
    ctx.strokeStyle='rgba(200,220,235,'+(0.05+0.1*k)+')';
    ctx.lineWidth=1;
    for(let i=0;i<10;i++){
      const x=30+((i*67+Math.sin(i)*17+(GAME.time*40)%40)%570);
      const y=((i*97+GAME.time*S.speed*1.6)%(VH+90))-45;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+16+22*k); ctx.stroke();
    }
  }
  // 油桶爆炸的火光
  for(const b of S.booms){
    const age=GAME.time-b.t0, k=clamp(1-age/0.7,0,1);
    if(k<=0) continue;
    const t=age/0.7, cx=b.x, cy=b.y-6;
    // 烟
    ctx.save();
    ctx.globalAlpha=0.42*Math.pow(k,1.3); ctx.fillStyle='#2a2a30';
    ctx.beginPath(); ctx.arc(cx,cy-10-16*t,18+30*t,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.22*k; ctx.fillStyle='#4a4a52';
    ctx.beginPath(); ctx.arc(cx-10,cy-16-20*t,14+20*t,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.2*k; ctx.fillStyle='#5d5a52';
    ctx.beginPath(); ctx.arc(cx+11,cy-12-12*t,11+16*t,0,Math.PI*2); ctx.fill();
    ctx.restore();
    // 火球 + 不规则火舌
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    const r=15+38*t;
    const g=ctx.createRadialGradient(cx,cy,1,cx,cy,r);
    g.addColorStop(0,'rgba(255,250,225,'+(0.95*k).toFixed(3)+')');
    g.addColorStop(0.3,'rgba(255,205,110,'+(0.8*k).toFixed(3)+')');
    g.addColorStop(0.65,'rgba(255,115,40,'+(0.45*k).toFixed(3)+')');
    g.addColorStop(1,'rgba(255,60,20,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill();
    const rays=11;
    ctx.fillStyle='rgba(255,176,80,'+(0.5*k).toFixed(3)+')';
    ctx.beginPath();
    for(let i=0;i<rays*2;i++){
      const a=(i/(rays*2))*Math.PI*2+0.3;
      const rr=(i%2?0.42:1)*(20+34*t)*(0.75+0.45*Math.abs(Math.sin(i*2.7)));
      const px=cx+Math.cos(a)*rr, py=cy+Math.sin(a)*rr*0.8;
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // 受伤红闪
  if(S.hurtT>0.01){
    const a=S.hurtT*0.5;
    const g=ctx.createRadialGradient(VW/2,VH/2,VH*0.26,VW/2,VH/2,VH*0.85);
    g.addColorStop(0,'rgba(120,10,10,0)'); g.addColorStop(1,'rgba(150,16,16,'+a.toFixed(3)+')');
    ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  }
  if(S.stall){
    const a=0.15+0.09*Math.sin(GAME.time*9)+clamp(S.stallT/3,0,0.18);
    const g=ctx.createRadialGradient(VW/2,VH/2,VH*0.18,VW/2,VH/2,VH*0.9);
    g.addColorStop(0,'rgba(60,4,4,0)'); g.addColorStop(1,'rgba(110,10,10,'+a.toFixed(3)+')');
    ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  }
  // 闪电
  const lf=clamp((Math.sin(GAME.time*0.47+1.3)-0.972)/0.028,0,1);
  if(lf>0.01){ ctx.fillStyle='rgba(180,200,235,'+(0.16*lf)+')'; ctx.fillRect(0,0,VW,VH); }
}
function l4ExtraLight(dg){
  const cx=player.x-cam.x, cy=player.y-30-cam.y;
  dg.save();
  const g=dg.createLinearGradient(0,cy-8,0,cy-250);
  g.addColorStop(0,'rgba(0,0,0,0.95)');
  g.addColorStop(0.55,'rgba(0,0,0,0.6)');
  g.addColorStop(1,'rgba(0,0,0,0)');
  dg.fillStyle=g;
  dg.beginPath();
  dg.moveTo(cx-16,cy); dg.lineTo(cx-150,cy-280);
  dg.lineTo(cx+150,cy-280); dg.lineTo(cx+16,cy);
  dg.closePath(); dg.fill();
  const rg=dg.createRadialGradient(cx,cy,12,cx,cy,120);
  rg.addColorStop(0,'rgba(0,0,0,0.92)'); rg.addColorStop(1,'rgba(0,0,0,0)');
  dg.fillStyle=rg; dg.beginPath(); dg.arc(cx,cy,120,0,Math.PI*2); dg.fill();
  dg.restore();
}
function l4Hud(){
  const S=L4S;
  // 车况格
  const left=L4_MAX_HITS-S.hits;
  for(let i=0;i<L4_MAX_HITS;i++){
    const x=12+i*27, y=40;
    P(ctx,x,y,22,15,'#1a1c22');
    if(i<left){
      P(ctx,x+1,y+1,20,3,'#d9d7c9'); P(ctx,x+1,y+10,20,3,'#a9a798');
      P(ctx,x+7,y+4,3,7,'#b23a34'); P(ctx,x+5,y+6,7,3,'#b23a34');
      P(ctx,x+1,y+4,2,2,'#ff5a4a'); P(ctx,x+19,y+4,2,2,'#5a86ff');
    }else{
      P(ctx,x+1,y+1,20,13,'#241417');
      P(ctx,x+3,y+2,2,2,'#3a2024');
      ctx.strokeStyle='#5a2a2a'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(x+6,y+4); ctx.lineTo(x+16,y+11); ctx.moveTo(x+16,y+4); ctx.lineTo(x+6,y+11); ctx.stroke();
    }
  }
  ctx.fillStyle='#9a94a8'; ctx.font='9px '+FONT;
  ctx.fillText('车况',12,70);
  // 速度 / 里程
  const kmh=Math.round(S.speed*0.52);
  const km=(S.dist*0.52/3600).toFixed(2);
  ctx.textAlign='right';
  ctx.fillStyle=S.stall?'#ff6a5a':'#cfc8b4'; ctx.font='bold 11px '+FONT;
  ctx.fillText((S.stall?0:kmh)+' km/h',VW-12,52);
  ctx.fillStyle='#8a8496'; ctx.font='10px '+FONT;
  ctx.fillText(km+' km',VW-12,65);
  // 扑窗 debuff
  if(S.reverseT>0){
    const w=212, x=VW/2-w/2, y=32, h=26;
    ctx.fillStyle='rgba(20,8,10,0.78)'; ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='rgba(255,110,80,'+(0.5+0.35*Math.sin(GAME.time*11)).toFixed(3)+')';
    ctx.lineWidth=1; ctx.strokeRect(x+0.5,y+0.5,w-1,h-1);
    ctx.textAlign='center';
    ctx.font='bold 10px '+FONT; ctx.fillStyle='#ffab8f';
    ctx.fillText('方向盘失灵 · A / D 反向',VW/2,y+11);
    ctx.font='bold 9px '+FONT; ctx.fillStyle='#ffe1cf';
    ctx.fillText(S.reverseT.toFixed(1)+' 秒后恢复',VW/2,y+22);
    ctx.textAlign='left';
  }
}
function l4MenuChar(sx,sy,pose,bob){
  const t=GAME.time;
  const gl=ctx.createRadialGradient(sx,sy-34,6,sx,sy-34,120);
  gl.addColorStop(0,'rgba(255,226,170,0.15)'); gl.addColorStop(1,'rgba(255,200,120,0)');
  ctx.fillStyle=gl; ctx.beginPath(); ctx.arc(sx,sy-34,120,0,Math.PI*2); ctx.fill();
  // 后面追上来的丧尸
  const zx=[sx-58,sx+52,sx-34,sx+70,sx-74];
  for(let i=0;i<zx.length;i++){
    const ph=((t*0.28+i*0.19)%1);
    const zy=sy+16+ph*64;
    ctx.globalAlpha=0.8*(1-ph*0.75);
    ctx.drawImage(ART.l4.zom[i%3][0][((t*5+i)|0)%2],zx[i]-15,zy-44);
    ctx.globalAlpha=1;
  }
  shadow(sx,sy-2,20);
  ctx.drawImage(ART.l4.carBack,sx-23,sy-56+bob);
  const sw=0.5+0.5*Math.sin(t*6);
  ctx.globalAlpha=0.26*sw; ctx.fillStyle='#ff5a4a';
  ctx.beginPath(); ctx.arc(sx-9,sy-55+bob,15,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.26*(1-sw); ctx.fillStyle='#5a86ff';
  ctx.beginPath(); ctx.arc(sx+9,sy-55+bob,15,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
}

/* ==================== 过场：共用第一人称零件 ==================== */
const L4CINE={mode:null,t:0,ended:false,evs:[],cracks:null,cracks2:null};
function l4Poly(pts,col){
  ctx.fillStyle=col; ctx.beginPath();
  ctx.moveTo(pts[0][0],pts[0][1]);
  for(let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
  ctx.closePath(); ctx.fill();
}
/* ---------- 第一人称路面的透视模型 ----------
   z=车前方多少个路面单位，t=1/(1+z/L4_ZS) 是投影系数：t=1 贴在车头，t→0 收到地平线。
   u 是横向位置，以半个路宽为单位（±1 就是路缘白线）。
   虚线、沥青疤、反光钉和尸群共用这一套映射，才能钉在同一块路面上一起动。 */
const L4_ZS=3.1, L4_SCRK=2.7, L4_HSPAN=20;
function l4VP(vx,horizon,wide){ return {vx:vx,hz:horizon,bot:VH+18,rw:430*(wide||1)}; }
function l4Pt(z){ return 1/(1+Math.max(z,0)/L4_ZS); }
function l4Py(vp,t){ return vp.hz+(vp.bot-vp.hz)*t; }
function l4Px(vp,t,u){ return vp.vx+u*vp.rw*t; }
function l4Quad(vp,z0,z1,ul,ur,col,a){
  const t0=l4Pt(z0), t1=l4Pt(z1);
  if(a<=0.004||t1<=0.006) return;
  ctx.globalAlpha=clamp(a,0,1); ctx.fillStyle=col; ctx.beginPath();
  ctx.moveTo(l4Px(vp,t0,ul),l4Py(vp,t0));
  ctx.lineTo(l4Px(vp,t0,ur),l4Py(vp,t0));
  ctx.lineTo(l4Px(vp,t1,ur),l4Py(vp,t1));
  ctx.lineTo(l4Px(vp,t1,ul),l4Py(vp,t1));
  ctx.closePath(); ctx.fill(); ctx.globalAlpha=1;
}
/* 世界槽位：按绝对序号取随机数，滚一圈回来还是同一块疤 */
function l4Slots(d,per,n,maxZ){
  const out=[], n0=Math.ceil(d/per);
  for(let i=0;i<n;i++){ const z=(n0+i)*per-d; if(z>maxZ) break; out.push({n:n0+i,z:z}); }
  return out;
}
function l4Verge(vp,d){
  ctx.fillStyle='#080b0d'; ctx.fillRect(0,vp.hz,VW,vp.bot-vp.hz);
  // 碎石路肩：给路面一个过渡，梯形边缘才不会像贴上去的一块纸
  l4Quad(vp,0.02,17,1.0,1.14,'#14171a',1);
  l4Quad(vp,0.02,17,-1.14,-1.0,'#14171a',1);
  l4Quad(vp,0.02,17,1.0,1.035,'#2b2f33',0.5);
  l4Quad(vp,0.02,17,-1.035,-1.0,'#2b2f33',0.5);
  for(const s of l4Slots(d,1.3,14,17)){
    const r=mulberry32(2200+s.n*57), a=clamp((16-s.z)/5,0,1)*0.55;
    for(const side of [-1,1]){
      const u0=1.15+r()*0.1, u1=u0+0.14+r()*0.6;
      l4Quad(vp,s.z,s.z+0.62,side*u0,side*u1,r()<0.5?'#111712':'#0c110d',a);
      if(r()<0.4) l4Quad(vp,s.z,s.z+0.1,side*(u0+0.02),side*(u0+0.07),'#1b2418',a*0.8);
    }
  }
}
function l4RoadSkin(vp,d){
  for(const s of l4Slots(d,2.2,9,16)){
    const r=mulberry32(4401+s.n*157), a=clamp((14-s.z)/4,0,1);
    if(a<=0.01) continue;
    const kind=r();
    if(kind<0.3){
      l4Quad(vp,s.z,s.z+0.07,-1.02,1.02,'#0d1015',0.62*a);
      l4Quad(vp,s.z+0.07,s.z+0.15,-1.02,1.02,'#48525c',0.16*a);
    }else if(kind<0.68){
      const uc=(r()*2-1)*0.78, w=0.1+r()*0.22, len=0.5+r()*0.9;
      l4Quad(vp,s.z,s.z+len,uc-w,uc+w,r()<0.5?'#292f39':'#131720',0.95*a);
      l4Quad(vp,s.z,s.z+0.06,uc-w,uc+w,'#090b0f',0.6*a);
      l4Quad(vp,s.z+len,s.z+len+0.06,uc-w,uc+w,'#090b0f',0.5*a);
    }else{
      const uc=(r()*2-1)*0.9, w=0.03+r()*0.1, len=0.9+r()*2.4;
      l4Quad(vp,s.z,s.z+len,uc-w,uc+w,'rgba(122,152,182,0.10)',a);
      l4Quad(vp,s.z,s.z+len,uc-w*0.3,uc+w*0.3,'rgba(150,180,210,0.08)',a);
    }
  }
}
function l4LaneDashes(vp,d){
  const per=1.15, len=0.44;
  ctx.fillStyle='#c9d0d3';
  for(const u of [-0.5,0,0.5]){
    for(const s of l4Slots(d,per,15,17)){
      const r=mulberry32(6100+s.n*13+((u+0.5)*7|0));
      if(r()<0.14) continue;                       // 磨没的一段
      const t0=l4Pt(s.z), t1=l4Pt(s.z+len);
      const w0=13*t0, w1=11.4*t1;
      if(w1<0.55) continue;
      ctx.globalAlpha=clamp((0.5+0.16*r())*t0*1.35,0,0.66);
      ctx.beginPath();
      ctx.moveTo(l4Px(vp,t0,u)-w0/2,l4Py(vp,t0));
      ctx.lineTo(l4Px(vp,t0,u)+w0/2,l4Py(vp,t0));
      ctx.lineTo(l4Px(vp,t1,u)+w1/2,l4Py(vp,t1));
      ctx.lineTo(l4Px(vp,t1,u)-w1/2,l4Py(vp,t1));
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.globalAlpha=1;
}
function l4EdgeLines(vp,d){
  for(const s of l4Slots(d,0.62,28,17)){
    const r=mulberry32(7700+s.n*29);
    if(r()<0.16) continue;
    const a=(0.3+0.26*r())*clamp(l4Pt(s.z)*2.4,0,1);
    for(const side of [-1,1]) l4Quad(vp,s.z,s.z+0.59,side*0.955,side*0.985,'#c9d0d3',a);
  }
}
function l4Studs(vp,d){
  for(const s of l4Slots(d,0.85,20,15)){
    const t=l4Pt(s.z); if(t<0.05) continue;
    const sz=Math.max(1,Math.round(4*t)), y=l4Py(vp,t);
    ctx.globalAlpha=clamp(0.8*t,0,0.8);
    for(const side of [-1,1]){
      const x=l4Px(vp,t,side*1.02);
      ctx.globalAlpha=clamp(0.2*t,0,0.2); P(ctx,x-sz,y-sz,sz*2,sz*2,'#ffd9a0');
      ctx.globalAlpha=clamp(0.8*t,0,0.8); P(ctx,x-sz/2,y-sz/2,sz,Math.max(1,sz-1),'#ffd9a0');
    }
  }
  ctx.globalAlpha=1;
}
function l4DrawNightRoad(vx,horizon,scroll,wide){
  const vp=l4VP(vx,horizon,wide), bot=vp.bot, rw=vp.rw, d=scroll*L4_SCRK;
  const sky=ctx.createLinearGradient(0,0,0,horizon+26);
  sky.addColorStop(0,'#070a12'); sky.addColorStop(0.65,'#0c121c'); sky.addColorStop(1,'#141c26');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,horizon+26);
  // 远处树线
  ctx.fillStyle='#060a09';
  ctx.beginPath(); ctx.moveTo(0,horizon+10);
  for(let x=0;x<=VW;x+=28) ctx.lineTo(x,horizon-3-((x*13)%10));
  ctx.lineTo(VW,horizon+12); ctx.closePath(); ctx.fill();
  l4Verge(vp,d);
  // 路面
  l4Poly([[vx-rw,bot],[vx-9,horizon],[vx+9,horizon],[vx+rw,bot]],'#1b1f25');
  const wet=ctx.createLinearGradient(0,horizon,0,VH);
  wet.addColorStop(0,'rgba(90,115,140,0)'); wet.addColorStop(1,'rgba(90,120,150,0.18)');
  ctx.fillStyle=wet;
  ctx.beginPath(); ctx.moveTo(vx-rw,bot); ctx.lineTo(vx-9,horizon); ctx.lineTo(vx+9,horizon); ctx.lineTo(vx+rw,bot); ctx.closePath(); ctx.fill();
  l4RoadSkin(vp,d);
  l4EdgeLines(vp,d);
  l4LaneDashes(vp,d);
  l4Studs(vp,d);
}
function l4GlassRain(t,a){
  // 玻璃上的水膜：铺满整幅，边缘藏在车顶和仪表台后面
  ctx.globalAlpha=a*0.05;
  ctx.fillStyle='#a8c2d6'; ctx.fillRect(0,30,VW,270);
  ctx.globalAlpha=1;
  ctx.save();
  ctx.beginPath(); ctx.rect(92,38,VW-184,264); ctx.clip();
  for(let i=0;i<42;i++){
    const x=96+((i*97+t*90*(0.6+(i%5)*0.12))%(VW-192));
    const y=40+((i*53+t*150*(0.7+(i%4)*0.15))%252);
    ctx.globalAlpha=a*(0.08+((i*29)%7)*0.03);
    ctx.strokeStyle='#b6cbdd'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-2,y+7+(i%4)); ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.restore();
}
function l4Handprint(x,y,rot,a){
  if(a<=0.01) return;
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot); ctx.globalAlpha=a;
  ctx.fillStyle='#cfe0e6';
  ctx.fillRect(-7,-4,14,13);
  for(let i=0;i<4;i++) ctx.fillRect(-8+i*5,-15,2,12);
  ctx.fillRect(-12,-2,4,8);
  ctx.restore(); ctx.globalAlpha=1;
}
function l4MakeCracks(seed,n){
  const rng=mulberry32(seed), out=[];
  for(let i=0;i<n;i++){
    const x=110+rng()*420, y=70+rng()*210;
    const segs=[];
    const ks=3+((rng()*4)|0);
    for(let k=0;k<ks;k++){
      const a=rng()*Math.PI*2, l=8+rng()*26;
      segs.push([Math.cos(a)*l,Math.sin(a)*l]);
    }
    out.push({x,y,segs,t:rng()});
  }
  return out;
}
function l4DrawCracks(cracks,k){
  if(!cracks) return;
  ctx.strokeStyle='rgba(210,228,240,0.5)'; ctx.lineWidth=1;
  for(const c of cracks){
    if(c.t>k) continue;
    for(const s of c.segs){
      ctx.beginPath(); ctx.moveTo(c.x,c.y); ctx.lineTo(c.x+s[0],c.y+s[1]); ctx.stroke();
    }
  }
}
function l4Gauge(x,y,r,v,col){
  ctx.globalAlpha=0.55;
  ctx.fillStyle='#070a0e'; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#1e2630'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke();
  const a0=Math.PI*0.8, sweep=Math.PI*1.4*clamp(v,0,1);
  ctx.strokeStyle=col; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.arc(x,y,r-4,a0,a0+sweep); ctx.stroke();
  ctx.strokeStyle='#e8e0c8'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.moveTo(x,y);
  ctx.lineTo(x+Math.cos(a0+sweep)*(r-4),y+Math.sin(a0+sweep)*(r-4)); ctx.stroke();
  ctx.globalAlpha=1;
}
function l4CockpitFrame(t,opt){
  opt=opt||{};
  const lean=opt.lean||0;
  const wp=opt.wiper!==undefined?opt.wiper:Math.min(t,2.6)*3.2;
  // 后视镜
  if(opt.mirror){
    const mx=282,my=26,mw=76,mh=30;
    if(lean>0.001){
      ctx.save();
      ctx.translate(320,41); ctx.scale(1+0.09*lean,1+0.09*lean); ctx.translate(-320,-41);
    }
    P(ctx,mx-4,my-4,mw+8,mh+8,'#080a0e');
    P(ctx,mx,my,mw,mh,'#111823');
    P(ctx,mx+2,my+2,mw-4,10,'#0a1018');
    P(ctx,mx+2,my+2,mw-4,2,'#1e2a3a');
    const a=opt.mirrorFade!==undefined?opt.mirrorFade:1;
    if(a>0.02){
      ctx.globalAlpha=a*0.4;
      const mg=ctx.createRadialGradient(mx+mw/2,my+14,1,mx+mw/2,my+14,28);
      mg.addColorStop(0,'rgba(230,60,55,0.9)'); mg.addColorStop(1,'rgba(230,60,55,0)');
      ctx.fillStyle=mg; ctx.fillRect(mx-24,my-18,mw+48,mh+36);
      ctx.globalAlpha=a;
      P(ctx,mx+mw/2-2,my+7,4,13,'#c0453c');
      P(ctx,mx+mw/2-8,my+11,16,4,'#c0453c');
      ctx.globalAlpha=1;
    }
    P(ctx,mx,my,mw,1,'#2a3440');
    if(lean>0.001) ctx.restore();
  }
  // 车顶与遮阳板
  P(ctx,0,0,VW,30,'#07090d');
  P(ctx,0,30,VW,4,'#0d1118');
  P(ctx,70,30,180,11,'#0a0d13'); P(ctx,390,30,180,11,'#0a0d13');
  // A 柱（探头时视野向前压，柱子向两侧退开一点）
  const ax=lean*30;
  ctx.fillStyle='#080a0e';
  ctx.beginPath(); ctx.moveTo(0,26); ctx.lineTo(152+ax,360); ctx.lineTo(0,360); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(VW,26); ctx.lineTo(VW-152-ax,360); ctx.lineTo(VW,360); ctx.closePath(); ctx.fill();
  P(ctx,0,26,152+ax,6,'#121820'); P(ctx,488-ax,26,152+ax,6,'#121820');
  // 仪表台
  const dTop=298+14*lean, dCtl=278+16*lean;
  ctx.fillStyle='#0a0c11';
  ctx.beginPath();
  ctx.moveTo(0,dTop); ctx.quadraticCurveTo(320,dCtl,VW,dTop);
  ctx.lineTo(VW,VH); ctx.lineTo(0,VH); ctx.closePath(); ctx.fill();
  P(ctx,0,dTop,VW,3,'#161c24');
  // 仪表
  l4Gauge(104,318+10*lean,22,0.5+0.18*Math.sin(t*2.1),'#9fd8b0');
  l4Gauge(170,320+10*lean,17,0.34+0.12*Math.sin(t*3.1),'#ffd9a0');
  for(let i=0;i<6;i++){
    ctx.globalAlpha=0.4+0.4*Math.sin(t*3+i);
    P(ctx,290+i*10,314+10*lean,5,3,i%2?'#ff6a4a':'#8fd8c8');
  }
  ctx.globalAlpha=1;
  // 方向盘
  ctx.strokeStyle='#121821'; ctx.lineWidth=22;
  ctx.beginPath(); ctx.arc(320,468+24*lean,170,Math.PI*1.16,Math.PI*1.84); ctx.stroke();
  ctx.globalAlpha=0.55;
  ctx.strokeStyle='#2b3644'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(320,468+24*lean,181,Math.PI*1.18,Math.PI*1.82); ctx.stroke();
  ctx.globalAlpha=1;
  P(ctx,314,294+10*lean,12,44,'#141a23'); P(ctx,316,296+10*lean,8,42,'#1d242e');
  // 雨刷
  drawCarWiper(196,306+10*lean,186,wp);
  drawCarWiper(444,306+10*lean,186,wp+Math.PI);
}
function l4BigZombie(cx,cy,k,opt){
  opt=opt||{};
  ctx.save();
  ctx.translate(cx,cy); ctx.scale(k,k);
  const sk='#a2aa8a', skD='#7f8766', skL='#bcc4a2', hair='#211f1e', eye='#f2ffdf';
  // 肩膀
  P(ctx,-30,26,60,44,'#414a43'); P(ctx,-30,26,60,4,'#59655b');
  P(ctx,-24,30,48,4,'#2f3733');
  P(ctx,-10,12,20,18,skD);
  // 头
  P(ctx,-26,-34,52,46,sk);
  P(ctx,-26,-34,52,8,skL);
  P(ctx,-30,-40,60,14,hair);
  P(ctx,-30,-28,6,10,hair); P(ctx,24,-28,6,10,hair);
  P(ctx,-24,-24,48,6,'#232b23');
  // 眼窝
  P(ctx,-19,-17,14,9,'#323a2e'); P(ctx,5,-17,14,9,'#323a2e');
  P(ctx,-16,-16,8,7,eye); P(ctx,8,-16,8,7,eye);
  P(ctx,-14,-14,4,4,'#0e120c'); P(ctx,10,-14,4,4,'#0e120c');
  P(ctx,-13,-13,1,1,'#ffffff'); P(ctx,11,-13,1,1,'#ffffff');
  P(ctx,-4,-6,8,5,skD);
  // 嘴
  const m=clamp(opt.mouth||0,0,1);
  const mh=2+m*22;
  P(ctx,-16,0,32,mh,'#2a0f0e');
  if(m>0.05){
    P(ctx,-14,1,28,3,'#65130f');
    for(let i=0;i<6;i++) P(ctx,-14+i*5,2,3,3,'#ded6bf');
    for(let i=0;i<5;i++) P(ctx,-12+i*5,1+mh-3,3,3,'#c8bfa6');
    if(m>0.5) P(ctx,-8,4+mh*0.4,16,4+m*6,'#7c1e19');
  }else{
    P(ctx,-14,2,28,3,'#5e1412');
    for(let i=0;i<6;i++) P(ctx,-13+i*5,1,3,2,'#cfc6ac');
  }
  P(ctx,-24,4,4,12,'#65130f'); P(ctx,18,6,3,8,'#5e1412');
  P(ctx,-10,-2,3,6,'#5e1412');
  if(opt.hands){
    for(const s of [-1,1]){
      P(ctx,s*34-8,-4,16,30,sk);
      for(let f=0;f<4;f++) P(ctx,s*34-12+f*5,-16,3,14,skD);
      P(ctx,s*34-12,14,18,4,skD);
    }
  }
  ctx.restore();
}
/* ---------- 失败：驾驶位视角 ---------- */
function l4CineCockpit(t,shift){
  ctx.save(); ctx.translate(shift,0);
  l4DrawNightRoad(320,122,0);
  // 前方尸群，一瘸一拐地涌上来
  const sil=ART.l4.sil;
  for(let i=0;i<11;i++){
    const r=mulberry32(1301+i*37);
    const bx=150+r()*360, by=216+r()*50;
    const k=1.0+r()*1.2;
    const sway=Math.sin(t*2.6+i*1.7)*2.2;
    const surf=clamp((t-(0.2+i*0.06))/0.6,0,1);
    if(surf<=0) continue;
    ctx.globalAlpha=0.92*surf;
    ctx.drawImage(sil,bx+sway-15*k,by-44*k+(1-surf)*34,30*k,46*k);
    if(surf>0.6){
      ctx.globalAlpha=0.45+0.4*Math.sin(t*7+i);
      ctx.fillStyle='#e8f2d8';
      ctx.fillRect(bx+sway-6*k,by-37*k+(1-surf)*34,2,2);
      ctx.fillRect(bx+sway+4*k,by-37*k+(1-surf)*34,2,2);
      ctx.globalAlpha=1;
    }
  }
  ctx.globalAlpha=1;
  // 车灯打在路面
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const ox of [-14,14]){
    const g=ctx.createLinearGradient(0,300,0,150);
    g.addColorStop(0,'rgba(255,226,170,0.16)'); g.addColorStop(1,'rgba(255,200,120,0)');
    ctx.fillStyle=g;
    ctx.beginPath();
    ctx.moveTo(320+ox-8,304); ctx.lineTo(320+ox-96,150);
    ctx.lineTo(320+ox+96,150); ctx.lineTo(320+ox+8,304);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // 玻璃上的雨、手印、裂纹
  l4GlassRain(t,1);
  const bangs=[[0.5,205,196],[1.15,396,170],[1.8,306,232],[2.3,448,208]];
  for(let i=0;i<bangs.length;i++){
    const b=bangs[i];
    if(t<b[0]) continue;
    const fade=0.55*(1-clamp((t-b[0])/1.8,0,1))+0.16;
    l4Handprint(b[1],b[2],(i-1.5)*0.2,fade);
    const k=clamp((t-b[0])/0.3,0,1);
    if(k<1){
      ctx.globalAlpha=(1-k)*0.32;
      ctx.fillStyle='#dce8f0';
      ctx.beginPath(); ctx.arc(b[1],b[2],40*(0.5+k),0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
    }
  }
  l4DrawCracks(L4CINE.cracks,clamp(t/2.4,0,1));
  l4CockpitFrame(t,{});
  ctx.restore();
}
/* ---------- 失败：右侧车窗视角 ---------- */
function l4CineWindow(t){
  ctx.fillStyle='#050609'; ctx.fillRect(0,0,VW,VH);
  const wx=250,wy=74,ww=340,wh=214;
  // 窗外
  ctx.save();
  ctx.beginPath(); ctx.rect(wx,wy,ww,wh); ctx.clip();
  const g=ctx.createLinearGradient(0,wy,0,wy+wh);
  g.addColorStop(0,'#0b1220'); g.addColorStop(0.55,'#121b28'); g.addColorStop(1,'#1a222c');
  ctx.fillStyle=g; ctx.fillRect(wx,wy,ww,wh);
  // 远处警灯的光
  ctx.globalAlpha=0.5+0.3*Math.sin(t*7);
  const rg=ctx.createRadialGradient(300,120,2,300,120,80);
  rg.addColorStop(0,'rgba(255,70,60,0.5)'); rg.addColorStop(1,'rgba(255,70,60,0)');
  ctx.fillStyle=rg; ctx.fillRect(wx,wy,ww,wh);
  ctx.globalAlpha=1;
  // 雨
  for(let i=0;i<34;i++){
    const x=wx+((i*71+t*80)%ww);
    const y=wy+((i*53+t*170)%wh);
    ctx.globalAlpha=0.1+((i*23)%6)*0.03;
    ctx.strokeStyle='#b6cbdd';
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-3,y+9); ctx.stroke();
  }
  ctx.globalAlpha=1;
  // 窗外围着的丧尸
  const sil=ART.l4.sil;
  for(let i=0;i<5;i++){
    const r=mulberry32(240+i*29);
    const bx=wx+30+r()*(ww-60);
    const by=wy+84+r()*120;
    const k=0.95+r()*0.55;
    const bob=Math.sin(t*3.6+i*2)*2;
    ctx.globalAlpha=0.8;
    ctx.drawImage(sil,bx-15*k,by-44*k+bob,30*k,46*k);
    if(Math.sin(t*4.6+i)>0.1){
      ctx.globalAlpha=0.45;
      ctx.fillStyle='#c2cec0';
      ctx.fillRect(bx-5,by-22+bob,4,9); ctx.fillRect(bx+2,by-24+bob,4,10);
      ctx.globalAlpha=1;
    }
  }
  // 爬上门的丧尸
  const climb=clamp((t-3.2)/1.4,0,1);
  if(climb>0){
    const hy=lerp(352,222,1-Math.pow(1-climb,2));
    l4BigZombie(408,hy,1.25,{mouth:clamp((t-4.5)/0.9,0,0.45),hands:true});
  }
  ctx.restore();
  // 玻璃水痕
  ctx.save();
  ctx.beginPath(); ctx.rect(wx,wy,ww,wh); ctx.clip();
  for(let i=0;i<26;i++){
    const x=wx+((i*83+t*70)%ww);
    const y=wy+((i*47+t*140)%wh);
    ctx.globalAlpha=0.08+((i*31)%5)*0.03;
    ctx.strokeStyle='#c6d8e6';
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-2,y+8); ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.restore();
  // 窗框与车门内饰
  P(ctx,0,0,wx,VH,'#080a0e');
  P(ctx,VW-50,0,50,VH,'#080a0e');
  P(ctx,0,0,VW,wy,'#080a0e');
  P(ctx,0,wy+wh,VW,VH-(wy+wh),'#0b0d12');
  P(ctx,wx-8,wy-6,ww+16,8,'#12161d');
  P(ctx,wx-8,wy+wh-2,ww+16,10,'#181e26');
  P(ctx,wx-8,wy,8,wh,'#12161d');
  P(ctx,wx+ww,wy,8,wh,'#12161d');
  // 安全带的斜带
  ctx.globalAlpha=0.5;
  ctx.strokeStyle='#1b2028'; ctx.lineWidth=12;
  ctx.beginPath(); ctx.moveTo(604,40); ctx.lineTo(268,330); ctx.stroke();
  ctx.strokeStyle='#2a323c'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(600,44); ctx.lineTo(272,326); ctx.stroke();
  ctx.globalAlpha=1;
  // 门板上的红十字
  ctx.globalAlpha=0.18;
  P(ctx,306,300,20,4,'#e8e4d6'); P(ctx,314,292,4,20,'#e8e4d6');
  ctx.globalAlpha=1;
  P(ctx,566,300,52,8,'#0e1218'); P(ctx,578,292,10,6,'#1a2029');
  // 玻璃上的裂纹
  l4DrawCracks(L4CINE.cracks2,clamp((t-4.85)/0.4,0,1));
  // 撞破玻璃扑进来
  if(t>5.32){
    const p=clamp((t-5.32)/0.62,0,1);
    const k=1.5+p*5.2;
    const cy=lerp(234,150,p*p);
    l4BigZombie(lerp(408,320,p*p),cy,k,{mouth:0.25+p*0.75,hands:p>0.15});
    if(p<0.5){
      ctx.globalAlpha=(1-p*2)*0.4;
      ctx.fillStyle='#dceaf5';
      ctx.beginPath(); ctx.arc(408,230,90,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
    }
  }
}
/* ---------- 胜利：车尾追拍，越开越远 ---------- */
function l4DrawWinCine(t){
  const p=clamp(t/5.6,0,1);
  const dawn=clamp(t/5.4,0,1);
  const vy=146;
  const sky=ctx.createLinearGradient(0,0,0,vy+40);
  sky.addColorStop(0,'#0a0e18'); sky.addColorStop(0.6,'#121a28'); sky.addColorStop(1,'#2a303c');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,VH);
  const glow=ctx.createRadialGradient(320,vy-6,4,320,vy-6,340);
  glow.addColorStop(0,'rgba(255,186,116,'+(0.16+0.8*dawn).toFixed(3)+')');
  glow.addColorStop(0.35,'rgba(226,140,96,'+(0.08+0.45*dawn).toFixed(3)+')');
  glow.addColorStop(1,'rgba(120,90,90,0)');
  ctx.fillStyle=glow; ctx.fillRect(0,0,VW,VH);
  for(let i=0;i<5;i++){
    ctx.globalAlpha=0.08+0.05*i;
    ctx.fillStyle='#1a2230';
    ctx.fillRect(0,34+i*17+Math.sin(t*0.4+i)*2,VW,6+i*2);
  }
  ctx.globalAlpha=1;
  ctx.fillStyle='#0a0e12';
  ctx.beginPath(); ctx.moveTo(0,vy+16);
  for(let x=0;x<=VW;x+=32) ctx.lineTo(x,vy-6-((x*11)%14));
  ctx.lineTo(VW,vy+18); ctx.closePath(); ctx.fill();
  // 路面
  l4Poly([[320-330,VH],[320-8,vy],[320+8,vy],[320+330,VH]],'#191c21');
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(320-330,VH); ctx.lineTo(320-8,vy); ctx.lineTo(320+8,vy); ctx.lineTo(320+330,VH);
  ctx.closePath(); ctx.clip();
  const wet=ctx.createLinearGradient(0,vy,0,VH);
  wet.addColorStop(0,'rgba(255,180,120,'+(0.04+0.10*dawn).toFixed(3)+')');
  wet.addColorStop(1,'rgba(120,140,160,0.10)');
  ctx.fillStyle=wet; ctx.fillRect(0,vy,VW,VH-vy);
  for(const off of [-170,-58,58,170]){
    for(let i=0;i<14;i++){
      const q=(i/14+(t*0.55)%0.072)%1;
      const y=VH-(VH-vy)*q;
      const w=1+6*(1-q);
      const x=320+off*(1-q);
      const len=4+40*(1-q);
      ctx.globalAlpha=0.07+0.3*(1-q);
      ctx.fillStyle='#cfd6d8';
      ctx.fillRect(x-w/2,y-len,w,len);
    }
  }
  ctx.restore();
  ctx.globalAlpha=1;
  // 被甩在后面的尸群
  const sil=ART.l4.sil;
  for(let i=0;i<9;i++){
    const r=mulberry32(511+i*23);
    const bx=90+r()*460;
    const ph=clamp(p*1.8-r()*0.5,0,1);
    if(ph>=1) continue;
    const k=1.6+r()*1.4;
    const yy=VH-10+ph*90;
    ctx.globalAlpha=0.85*(1-ph);
    ctx.drawImage(sil,bx-15*k+Math.sin(t*6+i)*4,yy-46*k,30*k,46*k);
    ctx.globalAlpha=0.5*(1-ph);
    ctx.fillStyle='#f2ffd8';
    ctx.fillRect(bx-5*k,yy-36*k,2,2); ctx.fillRect(bx+3*k,yy-36*k,2,2);
  }
  ctx.globalAlpha=1;
  // 越开越远的救护车
  const e=1-Math.pow(1-p,2.1);
  const k=lerp(1.85,0.10,e);
  const cy=lerp(292,vy+8,e)+Math.sin(t*3)*1.2;
  const cx=320+Math.sin(p*4.2)*16*(1-p);
  ctx.globalAlpha=0.5*(1-e*0.7);
  ctx.fillStyle='#ff4a3a';
  ctx.fillRect(cx-20*k,cy-2,8*k,2);
  ctx.fillRect(cx+12*k,cy-2,8*k,2);
  ctx.globalAlpha=1;
  ctx.drawImage(ART.l4.carBack,cx-23*k,cy-66*k,46*k,66*k);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const sw=0.5+0.5*Math.sin(t*9);
  ctx.globalAlpha=0.26*(1-e*0.6)*sw;
  ctx.fillStyle='#ff5a4a';
  ctx.beginPath(); ctx.arc(cx-8*k,cy-64*k,20*k,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.26*(1-e*0.6)*(1-sw);
  ctx.fillStyle='#5a86ff';
  ctx.beginPath(); ctx.arc(cx+8*k,cy-64*k,20*k,0,Math.PI*2); ctx.fill();
  ctx.restore(); ctx.globalAlpha=1;
  // 雨渐停
  const rainA=1-dawn*0.78;
  if(rainA>0.03){
    for(let i=0;i<48;i++){
      const x=((i*89+t*140*(0.7+(i%5)*0.08))%(VW+80))-40;
      const y=((i*57+t*420*(0.6+(i%4)*0.1))%(VH+100))-50;
      ctx.globalAlpha=rainA*(0.06+((i*31)%7)*0.025);
      ctx.strokeStyle='#b6cbdd';
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-3,y+11); ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  // 冲刺速度线
  const sk=clamp((t-0.3)/1.4,0,1)*(1-p*0.7);
  if(sk>0.01){
    ctx.strokeStyle='rgba(220,235,245,'+(0.10*sk).toFixed(3)+')';
    ctx.lineWidth=1;
    for(let i=0;i<12;i++){
      const x=(i*61+Math.sin(i*3)*19+(t*120)%70)%VW;
      const y=vy+24+((i*47+t*260)%(VH-vy));
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y+22+34*sk); ctx.stroke();
    }
  }
  // 天光压过来
  const bloom=clamp((t-5.0)/1.3,0,1);
  if(bloom>0){
    const g=ctx.createRadialGradient(320,vy,10,320,vy,120+bloom*520);
    g.addColorStop(0,'rgba(255,240,210,'+(0.3+0.55*bloom).toFixed(3)+')');
    g.addColorStop(0.5,'rgba(255,206,150,'+(0.16+0.4*bloom).toFixed(3)+')');
    g.addColorStop(1,'rgba(255,180,120,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  }
  const white=clamp((t-6.45)/0.42,0,1);
  if(white>0){
    ctx.globalAlpha=white;
    ctx.fillStyle='#fff6e4'; ctx.fillRect(0,0,VW,VH);
    ctx.globalAlpha=1;
  }
}
/* ---------- 过场调度 ---------- */
function l4FilmBars(){
  ctx.fillStyle='#000';
  ctx.fillRect(0,0,VW,26); ctx.fillRect(0,VH-26,VW,26);
}
function l4CineLine(str,y,a){
  if(a<=0.01) return;
  ctx.globalAlpha=a;
  ctx.fillStyle='rgba(6,6,10,0.62)'; ctx.fillRect(VW/2-250,y-16,500,25);
  ctx.fillStyle='#e6e0d2'; ctx.font='13px '+FONT; ctx.textAlign='center';
  ctx.fillText(str,VW/2,y+1);
  ctx.textAlign='left'; ctx.globalAlpha=1;
}
function l4StartFailCine(){
  const C=L4CINE;
  C.mode='fail'; C.t=0; C.ended=false; C.evs=[];
  C.cracks=l4MakeCracks(4242,8);
  C.cracks2=l4MakeCracks(991,5);
  C.evs=[
    {t:0.15,done:false,fn:()=>{ sfx('growl',{vol:0.9}); }},
    {t:0.5,done:false,fn:()=>{ sfx('bang',{vol:0.9}); GAME.shake=5; }},
    {t:1.15,done:false,fn:()=>{ sfx('bang',{vol:1}); GAME.shake=6; }},
    {t:1.8,done:false,fn:()=>{ sfx('bang',{vol:0.85}); GAME.shake=5; }},
    {t:2.3,done:false,fn:()=>{ sfx('bang',{vol:1}); sfx('growl',{vol:0.7}); GAME.shake=7; }},
    {t:3.3,done:false,fn:()=>{ sfx('rustle',{vol:0.6}); }},
    {t:4.15,done:false,fn:()=>{ sfx('crawl',{vol:0.8}); }},
    {t:4.85,done:false,fn:()=>{ sfx('bang',{vol:1}); GAME.shake=8; }},
    {t:5.5,done:false,fn:()=>{ sfx('growl',{vol:1}); }},
    {t:5.95,done:false,fn:()=>{ sfx('catch',{vol:1}); GAME.shake=12; }},
    {t:6.18,done:false,fn:()=>{ sfx('bite',{vol:1}); sfx('rip',{vol:0.9}); GAME.shake=13; }},
    {t:6.5,done:false,fn:()=>{ sfx('splat',{vol:0.8,pan:-0.3}); }},
    {t:7.4,done:false,fn:()=>{ l4CineSkip(); }}
  ];
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  GAME.timeout=false; GAME.eaten=false;
  sfx('rev',{vol:0.5});
}
function l4StartWinCine(){
  const C=L4CINE;
  C.mode='win'; C.t=0; C.ended=false; C.evs=[];
  C.evs=[
    {t:0.1,done:false,fn:()=>{ sfx('rev',{vol:0.85}); }},
    {t:0.6,done:false,fn:()=>{ sfx('growl',{vol:0.8}); }},
    {t:2.4,done:false,fn:()=>{ sfx('siren',{vol:0.3}); }},
    {t:5.6,done:false,fn:()=>{ sfx('siren',{vol:0.4}); }},
    {t:6.9,done:false,fn:()=>{ l4CineSkip(); }}
  ];
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  GAME.timer=0;
  sfx('growl',{vol:0.9});
}
function l4CineUpdate(dt){
  const C=L4CINE;
  if(!C.mode||C.ended) return;
  C.t+=dt;
  for(const ev of C.evs){
    if(!ev.done&&C.t>=ev.t){ ev.done=true; ev.fn(); }
  }
}
function l4CineSkip(){
  const C=L4CINE;
  if(!C.mode||C.ended) return;
  C.ended=true;
  const win=C.mode==='win';
  C.mode=null;
  finishCine(win);
}
function l4CineDraw(){
  const C=L4CINE;
  if(!C.mode){ ctx.fillStyle='#050508'; ctx.fillRect(0,0,VW,VH); return; }
  const t=C.t;
  ctx.save();
  if(C.mode==='fail'){
    const shakeA=t<5.9?Math.min(3.4,0.6+t*0.9):6;
    ctx.translate((Math.random()-0.5)*shakeA,(Math.random()-0.5)*shakeA*0.7);
    if(t<2.55){
      l4CineCockpit(t,0);
    }else if(t<3.55){
      // 转头：座舱画面被侧窗画面从右往左"擦"过去，中间的B柱像一道暗影扫过
      const pr=clamp((t-2.55)/1.0,0,1), e=pr*pr*(3-2*pr);
      l4CineCockpit(t,0);
      const seam=VW*(1-e);
      ctx.save();
      ctx.beginPath(); ctx.rect(seam,0,VW-seam,VH); ctx.clip();
      l4CineWindow(t);
      ctx.restore();
      const sk=Math.sin(pr*Math.PI);
      const pw=22+30*sk;
      ctx.save();
      ctx.translate(seam,0);
      ctx.transform(1,0,-0.14,1,0,0);
      const pg=ctx.createLinearGradient(-pw*1.6,0,pw*1.6,0);
      pg.addColorStop(0,'rgba(4,5,9,0)');
      pg.addColorStop(0.28,'rgba(4,5,9,0.94)');
      pg.addColorStop(0.72,'rgba(4,5,9,0.94)');
      pg.addColorStop(1,'rgba(4,5,9,0)');
      ctx.fillStyle=pg; ctx.fillRect(-pw*1.6,0,pw*3.2,VH);
      ctx.fillStyle='rgba(96,116,136,0.16)';
      ctx.fillRect(pw*1.1,0,2,VH);
      ctx.restore();
    }else{
      l4CineWindow(t);
    }
    ctx.restore();
    // 咬中的红与黑
    if(t>5.95){
      const k=clamp((t-5.95)/0.4,0,1);
      ctx.globalAlpha=0.16+0.34*k;
      ctx.fillStyle='#5a0a0a'; ctx.fillRect(0,0,VW,VH);
      const rng=mulberry32(77);
      for(let i=0;i<16;i++){
        const bx=rng()*VW, by=rng()*VH, br=4+rng()*16;
        ctx.globalAlpha=0.45*k;
        ctx.fillStyle='rgba(110,18,18,0.85)';
        ctx.beginPath(); ctx.ellipse(bx,by,br,br*0.6,rng()*3,0,Math.PI*2); ctx.fill();
      }
      ctx.globalAlpha=1;
    }
    if(t>6.5){
      const k=clamp((t-6.5)/0.9,0,1);
      ctx.globalAlpha=k; ctx.fillStyle='#000'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
    }
  }else{
    l4DrawWinCine(t);
    ctx.restore();
  }
  l4FilmBars();
  if(C.mode==='fail'){
    l4CineLine('它们把车围住了，一张张脸贴在玻璃上。',322,
      t<2.45?clamp((t-0.35)/0.5,0,1):clamp((3.35-t)/0.6,0,1));
    l4CineLine('右边——有东西爬上了车门！',322,
      clamp((t-4.1)/0.5,0,1)*clamp((5.75-t)/0.4,0,1));
  }else{
    l4CineLine('维特：坐稳了——我不会停。',322,
      clamp((t-0.7)/0.5,0,1)*clamp((3.5-t)/0.5,0,1));
    l4CineLine('旁白：9 号公路的尽头，天快亮了。',322,
      clamp((t-3.8)/0.6,0,1)*clamp((6.2-t)/0.5,0,1));
  }
  if(C.t>1.2&&Math.sin(GAME.time*3)>-0.4){
    ctx.globalAlpha=0.5; ctx.fillStyle='#8a8496'; ctx.font='10px '+FONT;
    ctx.textAlign='right'; ctx.fillText('点击 / 空格 跳过',VW-16,VH-12);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}
/* ---------- 剧情场景：驾车冲上公路 ---------- */
function l4StoryEase(p){ p=clamp(p,0,1); return p*p*(3-2*p); }
/* 回头幅度：0=看前方，1=看车尾。跳句时从当前幅度接续，不硬切 */
function l4StoryLook(st){
  if(st.l4LookBeat!==st.i){ st.l4LookBeat=st.i; st.l4LookFrom=(st.l4Look||0); }
  const target=st.i===0?1:0;
  const delay=st.i===0?0.15:0.05;
  const dur=st.i===0?0.7:0.62;
  const k=l4StoryEase(clamp((st.lineT-delay)/dur,0,1));
  st.l4Look=lerp(st.l4LookFrom,target,k);
  return st.l4Look;
}
/* 转头时扫过画面的 B 柱暗带 */
function l4StorySeam(seam,pr){
  const sk=Math.sin(clamp(pr,0,1)*Math.PI);
  const pw=22+30*sk;
  ctx.save();
  ctx.translate(seam,0);
  ctx.transform(1,0,-0.14,1,0,0);
  const pg=ctx.createLinearGradient(-pw*1.6,0,pw*1.6,0);
  pg.addColorStop(0,'rgba(4,5,9,0)');
  pg.addColorStop(0.28,'rgba(4,5,9,0.94)');
  pg.addColorStop(0.72,'rgba(4,5,9,0.94)');
  pg.addColorStop(1,'rgba(4,5,9,0)');
  ctx.fillStyle=pg; ctx.fillRect(-pw*1.6,0,pw*3.2,VH);
  ctx.fillStyle='rgba(96,116,136,0.16)';
  ctx.fillRect(pw*1.1,0,2,VH);
  ctx.restore();
}
/* 一个"钉在路面上的人"：由 z 决定远近，由 u 决定站在第几条车道
   远处只有剪影，走近了才换成长脸的真僵尸，中间交叉淡入，不会突然冒出来 */
function l4DrawWalker(vp,o){
  const t=l4Pt(o.z), x=l4Px(vp,t,o.u), y=l4Py(vp,t);
  const h=Math.max(1.4,o.h), w=h*0.652;
  if(x<-w-6||x>VW+w+6||y<vp.hz-4) return;
  const jog=Math.abs(Math.sin(o.t*o.gait+o.ph))*h*0.035;
  const dx=Math.round(x-w/2), dy=Math.round(y-h-jog), dw=Math.round(w), dh=Math.round(h);
  ctx.globalAlpha=o.a*0.4*clamp(t*1.8,0,1);
  ctx.fillStyle='#04060a';
  ctx.beginPath(); ctx.ellipse(x,y-h*0.02,w*0.5,Math.max(1,h*0.06),0,0,6.2832); ctx.fill();
  const near=clamp((t-0.22)/0.18,0,1)*0.58;
  ctx.globalAlpha=o.a*(1-near);
  ctx.drawImage(ART.l4.sil,dx,dy,dw,dh);
  if(near>0.01&&h>7){
    ctx.globalAlpha=o.a*near;
    ctx.drawImage(ART.l4.zom[o.v][0][((o.t*2.2+o.ph)|0)%2],dx,dy,dw,dh);
  }
  ctx.globalAlpha=1;
}
/* 前方：先出现一两只远处的丧尸，也是钉在路面上跟着车往后退的 */
function l4StoryWalkers(st,vp,d){
  const list=[
    {at:0.55,zw:9.6,u:0.34,s:1.15,v:0,ph:0.4,gait:2.6},
    {at:1.45,zw:13.2,u:-0.30,s:1.05,v:1,ph:1.9,gait:3.1}
  ];
  for(const n of list){
    let vis=0;
    if(st.i===1&&st.lineT>=n.at) vis=clamp((st.lineT-n.at)/0.5,0,1);
    else if(st.i>=2) vis=1;
    if(vis<=0.01) continue;
    const z=((n.zw-d)%L4_HSPAN+L4_HSPAN)%L4_HSPAN;
    l4DrawWalker(vp,{z:z,u:n.u,h:88*l4Pt(z)*n.s,t:st.t,ph:n.ph,gait:n.gait,v:n.v,
      a:vis*clamp((17-z)/4,0,1)});
  }
}
/* 尸群：从路肩往公路中间走，车一往前开他们就由远及近扑到窗边，
   最后顺着 A 柱那两条斜边滑出挡风玻璃——原来是悬在路中间不动的一堆黑点 */
const L4_HORDE=[];
function l4HordeSeed(){
  if(L4_HORDE.length) return L4_HORDE;
  const r=mulberry32(51423);
  for(let i=0;i<76;i++){
    const side=r()<0.5?-1:1;
    L4_HORDE.push({zw:r()*L4_HSPAN,
      u0:side*(1.05+r()*0.8),      // 先出现在路肩外
      u1:side*(0.02+r()*0.66),     // 再挤进车道
      reach:2.2+r()*7,             // 走到多近才完全上路
      s:0.72+r()*0.72,ph:r()*6.2832,v:(r()*3)|0,gait:2.4+r()*2.4,at:r()*0.55});
  }
  return L4_HORDE;
}
function l4StoryHorde(vp,d,ht){
  if(ht<=0.02) return;
  // 远处路面的薄雾（径向渐变，不能是方块，不然地平线上会出现一条亮边）
  const mg=ctx.createRadialGradient(vp.vx,vp.hz+12,3,vp.vx,vp.hz+12,118);
  mg.addColorStop(0,'rgba(84,101,120,0.17)'); mg.addColorStop(0.6,'rgba(84,101,120,0.07)');
  mg.addColorStop(1,'rgba(84,101,120,0)');
  ctx.fillStyle=mg; ctx.fillRect(vp.vx-120,vp.hz-12,240,132);
  for(const w of l4HordeSeed()){
    const z=((w.zw-d)%L4_HSPAN+L4_HSPAN)%L4_HSPAN;
    const vis=clamp((ht*7.6-z)/2.2,0,1)*clamp((17-z)/4,0,1);
    if(vis<=0.01) continue;
    const t=l4Pt(z);
    const u=lerp(w.u0,w.u1,clamp((w.reach-z)/w.reach,0,1))+Math.sin(d*1.1+w.ph)*0.014;
    l4DrawWalker(vp,{z:z,u:u,h:84*t*w.s,t:ht*0.6+z*0.1,ph:w.ph,gait:w.gait,v:w.v,a:vis});
  }
  ctx.globalAlpha=1;
}
/* 回头：救护车后舱。车窗外是远去的公路和追着车跑的护士 */
function l4DrawRearCabin(t,opt){
  opt=opt||{};
  const hfade=opt.hfade!==undefined?opt.hfade:1;
  const sway=opt.sway||0, rumble=opt.rumble||0;
  ctx.save();
  ctx.translate(sway,rumble);
  ctx.fillStyle='#06080c'; ctx.fillRect(-12,-12,VW+24,VH+24);
  // 车顶横梁
  ctx.fillStyle='#0a0e13'; ctx.fillRect(-12,-12,VW+24,76);
  for(let i=0;i<3;i++){
    const y=6+i*17;
    P(ctx,0,y,VW,11,i%2?'#0c1118':'#0f151d');
    P(ctx,0,y,VW,1,'#19212b');
  }
  // 顶灯
  ctx.globalAlpha=0.6;
  const dl=ctx.createRadialGradient(320,42,1,320,42,52);
  dl.addColorStop(0,'rgba(148,196,168,0.20)'); dl.addColorStop(1,'rgba(148,196,168,0)');
  ctx.fillStyle=dl; ctx.fillRect(250,6,140,86);
  ctx.globalAlpha=1;
  P(ctx,304,38,32,8,'#1c242b'); P(ctx,308,40,24,3,'#a9bda9');
  // 两侧舱壁
  l4Poly([[0,52],[150,82],[150,VH],[0,VH]],'#11161d');
  l4Poly([[VW,52],[490,82],[490,VH],[VW,VH]],'#11161d');
  l4Poly([[0,52],[150,82],[150,96],[0,70]],'#1a222b');
  l4Poly([[VW,52],[490,82],[490,96],[VW,70]],'#1a222b');
  for(let i=0;i<4;i++){
    const yy=112+i*34;
    P(ctx,10,yy,126,2,'#0b1016'); P(ctx,VW-136,yy,126,2,'#0b1016');
  }
  ctx.globalAlpha=0.35;
  P(ctx,44,132,28,7,'#8a2f2a'); P(ctx,55,120,7,28,'#8a2f2a');
  P(ctx,568,132,28,7,'#8a2f2a'); P(ctx,579,120,7,28,'#8a2f2a');
  ctx.globalAlpha=1;
  // 右侧柜子
  P(ctx,536,92,76,102,'#161d25');
  P(ctx,541,98,66,26,'#1d2630'); P(ctx,541,130,66,26,'#1a222b'); P(ctx,541,162,66,24,'#182029');
  P(ctx,574,111,10,3,'#3d4a55'); P(ctx,574,143,10,3,'#3d4a55'); P(ctx,574,174,10,3,'#39454f');
  // 左侧挂着的输液袋
  ctx.save();
  ctx.translate(78,70); ctx.rotate(Math.sin(t*1.5)*0.07);
  P(ctx,-1,0,2,24,'#242e35');
  P(ctx,-11,24,22,32,'#0e1419');
  ctx.globalAlpha=0.6; P(ctx,-9,26,18,28,'#a8bcb4'); ctx.globalAlpha=1;
  ctx.globalAlpha=0.45; P(ctx,-8,41,16,12,'#7e2a2a'); ctx.globalAlpha=1;
  P(ctx,-2,56,4,26,'#94a8a0');
  ctx.restore();
  // 车门总成
  P(ctx,144,58,352,252,'#181f26');
  P(ctx,150,64,340,246,'#333d47');
  P(ctx,150,64,340,3,'#4a5661');
  P(ctx,150,307,340,3,'#202830');
  for(let i=0;i<22;i++){
    const r=mulberry32(3101+i*17);
    P(ctx,156+r()*328,72+r()*220,3+r()*11,1,'#2a333c');
  }
  // 中缝
  P(ctx,314,64,12,246,'#12171c');
  P(ctx,316,64,8,246,'#0b0f14');
  P(ctx,318,64,1,246,'#242d36');
  // 窗框
  P(ctx,166,72,150,154,'#141a21');
  P(ctx,324,72,150,154,'#141a21');
  P(ctx,172,78,138,142,'#03050a');
  P(ctx,330,78,138,142,'#03050a');
  // 车窗外
  ctx.save();
  ctx.beginPath();
  ctx.rect(172,78,138,142); ctx.rect(330,78,138,142);
  ctx.clip();
  l4DrawNightRoad(320,114,-(t*2.6),2.1);
  // 医院方向的警灯，正在被甩远
  const pulse=0.5+0.5*Math.sin(t*6.2);
  let g=ctx.createRadialGradient(296,112,2,296,112,74);
  g.addColorStop(0,'rgba(255,64,52,'+(0.26*hfade*(0.35+0.65*pulse)).toFixed(3)+')');
  g.addColorStop(1,'rgba(255,50,40,0)');
  ctx.fillStyle=g; ctx.fillRect(160,66,300,110);
  g=ctx.createRadialGradient(388,114,2,388,114,70);
  g.addColorStop(0,'rgba(86,120,255,'+(0.20*hfade*(0.65-0.6*pulse)).toFixed(3)+')');
  g.addColorStop(1,'rgba(70,100,255,0)');
  ctx.fillStyle=g; ctx.fillRect(170,66,300,110);
  // 追车的护士：远近错落，近的贴在车尾
  const nurses=[
    {x:300,y:202,k:0.60,ph:0.4,reach:false,a:0.40},
    {x:196,y:210,k:0.72,ph:1.7,reach:false,a:0.50},
    {x:430,y:208,k:0.70,ph:2.9,reach:true,a:0.48},
    {x:272,y:218,k:0.90,ph:0.8,reach:true,a:0.68},
    {x:398,y:219,k:0.94,ph:2.2,reach:false,a:0.70},
    {x:242,y:226,k:1.08,ph:1.2,reach:false,a:0.76},
    {x:352,y:228,k:1.12,ph:3.1,reach:true,a:0.80}
  ];
  nurses.sort((a,b)=>a.k-b.k);
  for(const n of nurses){
    const bob=Math.abs(Math.sin(t*4.6+n.ph))*3.0*n.k;
    const drift=Math.sin(t*3.1+n.ph)*2.2;
    const frame=Math.floor(t*4.4+n.ph)%2;
    const set=(n.reach?ART.h3.reach:ART.h3.nurse)[0][frame];
    ctx.globalAlpha=n.a;
    ctx.drawImage(set,n.x-17*n.k+drift,n.y-48*n.k-bob,34*n.k,48*n.k);
  }
  ctx.globalAlpha=1;
  // 尾灯把车尾染红
  g=ctx.createRadialGradient(320,236,4,320,236,150);
  g.addColorStop(0,'rgba(160,30,26,0.30)'); g.addColorStop(1,'rgba(120,20,20,0)');
  ctx.fillStyle=g; ctx.fillRect(150,120,340,118);
  // 玻璃上的雨水
  for(let i=0;i<30;i++){
    const px=i%2?330:172;
    const x=px+((i*53+t*34)%138);
    const y=78+((i*37+t*92)%142);
    ctx.globalAlpha=0.1+((i*23)%6)*0.03;
    ctx.strokeStyle='#b6cbdd'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-2,y+7); ctx.stroke();
  }
  ctx.globalAlpha=1;
  // 玻璃反光
  ctx.globalAlpha=0.05; ctx.fillStyle='#cfe0ea';
  ctx.beginPath(); ctx.moveTo(200,78); ctx.lineTo(250,78); ctx.lineTo(196,220); ctx.lineTo(176,220); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  ctx.restore();
  // 窗玻璃边框高光
  P(ctx,172,78,138,2,'#43505a'); P(ctx,330,78,138,2,'#43505a');
  P(ctx,172,218,138,2,'#1b222a'); P(ctx,330,218,138,2,'#1b222a');
  P(ctx,172,78,2,142,'#39454f'); P(ctx,308,78,2,142,'#39454f');
  P(ctx,330,78,2,142,'#39454f'); P(ctx,466,78,2,142,'#39454f');
  // 窗下门板：锁扣、铰链
  P(ctx,306,188,20,7,'#202830'); P(ctx,304,184,6,15,'#2c353f'); P(ctx,324,184,6,15,'#2c353f');
  P(ctx,150,104,6,10,'#1d252d'); P(ctx,150,170,6,10,'#1d252d');
  P(ctx,484,104,6,10,'#1d252d'); P(ctx,484,170,6,10,'#1d252d');
  // 车顶阴影与暗角
  const top=ctx.createLinearGradient(0,0,0,96);
  top.addColorStop(0,'rgba(2,3,6,0.55)'); top.addColorStop(1,'rgba(2,3,6,0)');
  ctx.fillStyle=top; ctx.fillRect(0,0,VW,100);
  const vg=ctx.createRadialGradient(320,144,70,320,144,330);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(2,3,6,0.62)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
  ctx.restore();
}
function l4StoryRearView(st){
  const t=st.t;
  l4DrawRearCabin(t,{hfade:clamp(1-st.i*0.2,0,1),
    sway:Math.sin(t*0.9+1.3)*1.8,
    rumble:Math.sin(t*21)*0.6});
}
/* 前方驾驶视角：车灯、雨、仪表台 */
function l4StoryFrontView(st){
  const t=st.t;
  const roar=(st.roarT!==undefined&&st.roarT>0)?st.roarT:0;
  const lean=roar>0?l4StoryEase(clamp(roar/0.9,0,1)):0;
  const hfade=clamp(1-st.i*0.2,0,1);
  const shake=roar>0&&roar<1?Math.sin(roar*36)*(1-roar)*1.2:0;
  const sway=Math.sin(t*0.7)*1.6+shake*0.5;
  const zoom=1+0.085*lean;
  const horde=Math.max(roar,st.i>=3?2.4:0);
  // 探头：视野整体向前压一点，仪表台往下沉
  ctx.save();
  ctx.translate(320+sway,320+shake);
  ctx.scale(zoom,zoom);
  ctx.translate(-320,-320-12*lean);
  const scr=t*1.6+roar*1.7, vp=l4VP(320,126-12*lean,1), hd=scr*L4_SCRK;
  l4DrawNightRoad(320,126-12*lean,scr);
  l4StoryHorde(vp,hd,horde);
  l4StoryWalkers(st,vp,hd);
  // 车灯
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const ox of [-14,14]){
    const g=ctx.createLinearGradient(0,300,0,150);
    g.addColorStop(0,'rgba(255,226,170,'+(0.15+0.05*lean).toFixed(3)+')');
    g.addColorStop(1,'rgba(255,200,120,0)');
    ctx.fillStyle=g;
    ctx.beginPath();
    ctx.moveTo(320+ox-8,304);
    ctx.lineTo(320+ox-96-30*lean,150-12*lean);
    ctx.lineTo(320+ox+96+30*lean,150-12*lean);
    ctx.lineTo(320+ox+8,304);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
  l4GlassRain(t,0.9);
  l4CockpitFrame(t,{mirror:true,mirrorFade:hfade,lean:lean,wiper:t*3.2+roar*1.8});
}
function l4StoryScene(st){
  const look=l4StoryLook(st);
  if(look<0.998) l4StoryFrontView(st);
  if(look>0.002){
    const seam=VW*(1-look);
    ctx.save();
    ctx.beginPath();
    ctx.rect(seam,0,VW-seam,VH);
    ctx.clip();
    l4StoryRearView(st);
    ctx.restore();
    if(look>0.006&&look<0.994) l4StorySeam(seam,look);
  }
}
/* ---------- 关卡结算 ---------- */
function l4ResultStats(win){
  const km=(L4S.dist*0.52/3600).toFixed(2);
  const lines=[
    (win?'行驶时间　':'坚持时间　')+fmtTime(Math.round(win?LV.time:GAME.elapsed)),
    '行驶里程　'+km+' 公里',
    '撞击　　'+L4S.hits+' 次 · 撞飞丧尸 '+L4S.splats+' 只',
  ];
  if(win){
    lines.push(L4S.hits===0?'评价：零失误，车神':
      (L4S.hits<=2?'评价：惊险的公路狂奔':
      (L4S.hits<L4_MAX_HITS?'评价：车都快散架了，但你还活着':'评价：差一点就交代在这条路上')));
  }else{
    lines.push('它们把车围住的时候，离天亮只差一点点。');
  }
  return lines;
}
/* ==================== 关卡装配 ==================== */
function makeHighwayLevel(){
  return {
    id:'highway', name:'9 号公路',
    hint:'雨夜，救护车冲上 9 号公路。A / D 变道，别让车撞第五次。',
    time:L4TIME, objective:'survive',
    rain:[54,1.35,1.1],
    solid:[],
    noDyson:true, hidePlayer:true, noPlayer:true, noCrosshair:true,
    introQuick:true,
    camLock:{x:0,y:0},
    hideItemsHud:true,
    flashSize:18, flashY:92,
    hintText:'A / D 变道 · 躲开油桶和扑窗的小丧尸 · 撞五次车就熄火',
    buildArt:l4BuildArt,
    buildMap:buildHighwayMap,
    tileDraw:l4TileDraw, tileCol:l4TileCol,
    decal:l4Decal,
    underWorld:highwayUnderWorld,
    extraLight:l4ExtraLight,
    lightRadius:()=>300,
    darkAlpha:()=>0.26,
    overlay:l4Overlay,
    hud:l4Hud,
    items:[],
    props:highwayProps,
    reset:highwayReset,
    events:[
      {t:0.4,run:()=>{ sfx('rev',{vol:0.7}); }},
      {t:45,run:()=>{ flashMsg='还有 2 分钟'; flashT:1.2; }},
      {t:90,run:()=>{ flashMsg='还有 90 秒'; flashT:1.2; sfx('growl',{vol:0.8}); }},
      {t:135,run:()=>{ flashMsg='还有 45 秒——别停！'; flashT:1.4; sfx('rev',{vol:0.8}); }},
      {t:165,run:()=>{ flashMsg='最后 15 秒！'; flashT:1.4; }},
    ],
    update:highwayUpdate,
    entities:highwayEntities,
    drawEntity:l4DrawEntity,
    onTimeUp:l4StartWinCine,
    cineUpdate:l4CineUpdate,
    cineDraw:l4CineDraw,
    cineSkip:l4CineSkip,
    resultStats:l4ResultStats,
    resultTitleWin:'你冲出了 9 号公路',
    resultTitleFail:'车熄火了',
    dangerDist:()=>999,
    goalDone:()=>false,
    startMsg:'冲出去！',
    menu:{cx:320,cy:300,patrol:[{x:300,y:300,p:2},{x:344,y:300,p:2}]},
    menuChar:l4MenuChar,
    storyScene:'highway',
    storyIntro:{title:'9 号公路 · 撤离',beats:L4_STORY_BEATS},
    introDoor:{x:-9999,y:-9999},
    dysonSpawn:()=>DYSON_SPAWN,
    dysonSpeed:()=>0,
    tutTitle:'公 路 逃 生',
    tut:[
      '目标：在 9 号公路上撑过 3 分钟，车不熄火',
      'A / D 左右变道，躲开丧尸和路上的障碍物',
      '油桶被撞会爆炸：一次掉两格车况',
      '小丧尸会扑上挡风玻璃：A / D 会颠倒 5 秒，但不会伤车',
      '撞到任何东西都算一次：撞满 5 次，车就会熄火',
      '车熄火后，四周的丧尸会围上来——那就是终点',
      '白线是路肩，车开不出公路；车速会越来越快',
      '左下角五个车标就是车况，撞击后会变暗',
      'M 静音 · Esc 暂停 · 齿轮调亮度',
    ],
    story:{failTitle:'你被围住了', eatenTitle:'', timeoutTitle:'', timeout:'', eaten:'',
      win:'天亮了。救护车冲出尸潮，沿着 9 号公路一直开下去，再也没有停下来。',
      fail:'车熄火了。它们从四面八方围上来，玻璃一片片裂开……'},
  };
}
