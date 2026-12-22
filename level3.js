/* ==================== RUN BOY · 第三关：圣玛丽医院 ====================
   本文件只声明函数与常量，不读取引擎全局（它在引擎内联脚本之前加载）。
   引擎通过 makeHospitalLevel() 把本关装配进关卡表。 */

/* 新瓦片 id（接在第二关 17..31 之后） */
const L3T={CL:32,RM:33,HV:34,RP:35,DR:36,DRO:37,WL:38,GL:39,RB:40,
           BD:41,CB:42,TR:43,VD:44,PL:45,DK:46};
const L3SOLID=[L3T.DR,L3T.WL,L3T.GL,L3T.RB,L3T.BD,L3T.CB,L3T.TR,L3T.VD,L3T.PL,L3T.DK];
const L3TIME=180;      // 3 分钟
const NURSE={sight:230,sightRage:345,hear:150,hearDark:175,stand:95,turn:2.15,
             reachR:36,reachT:0.45,grabR:31,koT:2.4,bashT:3.0,alertT:3.2,loseT:3.4};
const SERUM={t:15,hits:3};   // 血清：15 秒内可以挡 3 次抓取
const L3S={power:true,blacked:false,ct:0,flick:0,flash:0,rage:false,dark:false,
           nurses:[],doors:[],doorIdx:null,flow:null,flowT:0,lights:[],
           key:null,hasKey:false,grabber:null,nearest:9999,mark:false,heartT:0,boltT:5,
           amb:{x:0,y:0},rampDoor:{x:0,y:0},boarded:false,meet:false,serumRead:false};

/* 关内插叙台词 */
const L3_NURSE_BEATS=[
  {who:'维特',text:'你好？……请问，你还好吗？'},
  {who:'旁白',text:'她没有回答。头却慢慢地转了过来——脸是灰的，眼睛全是白的。',cue:'nurseTurn'},
  {who:'维特',text:'等等——别过来！'},
  {who:'旁白',text:'她扑了个空，指甲擦着我的脸刮过去。',cue:'nurseLunge'},
  {who:'维特',text:'这地方和农场一样……整座医院都被感染了。得快点离开。'}
];
const L3_SERUM_BEATS=[
  {who:'旁白',text:'在 15 秒内可以抵挡丧尸的三次袭击。'},
  {who:'维特',text:'那得抓紧时间了，我可不想把小命丢在这个地方。'}
];

function l3Rng(seed){
  let a=seed>>>0;
  return ()=>{a=(a+0x6d2b79f5)>>>0;let t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
}
const L3DIRS=[[1,0],[-1,0],[0,1],[0,-1]];

/* ==================== 房间表 ==================== */
/* x0,y0,x1,y1 含端点；d=门所在瓦片（在墙上）；f=室内布置类型 */
const L3ROOMS=[
  {n:'停尸房',    x0:13,y0:9, x1:22,y1:18,d:[18,19],f:'morgue'},
  {n:'病房 A',    x0:27,y0:9, x1:35,y1:18,d:[30,19],f:'ward'},
  {n:'病房 B',    x0:37,y0:9, x1:45,y1:18,d:[41,19],f:'ward'},
  {n:'手术室',    x0:50,y0:9, x1:58,y1:18,d:[53,19],f:'surgery'},
  {n:'器械室',    x0:60,y0:9, x1:68,y1:18,d:[65,19],f:'equip'},
  {n:'停车场坡道', x0:73,y0:9,x1:82,y1:18,d:[72,13],f:'ramp',lock:true},
  {n:'值班室',    x0:13,y0:23,x1:22,y1:28,d:[18,22],f:'duty'},
  {n:'婴儿房',    x0:27,y0:23,x1:35,y1:28,d:[30,22],f:'nursery'},
  {n:'X 光室',    x0:37,y0:23,x1:45,y1:28,d:[41,22],f:'xray'},
  {n:'中庭',      x0:50,y0:23,x1:68,y1:28,d:null,  f:'atrium'},
  {n:'电梯厅',    x0:73,y0:23,x1:82,y1:28,d:[72,25],f:'elev'},
  {n:'公共卫生间', x0:13,y0:33,x1:22,y1:40,d:[18,32],f:'toilet'},
  {n:'护士站',    x0:27,y0:33,x1:35,y1:40,d:[30,32],f:'station'},
  {n:'血库',      x0:37,y0:33,x1:45,y1:40,d:[41,32],f:'blood'},
  {n:'一楼大厅',  x0:50,y0:33,x1:68,y1:50,d:null,  f:'hall'},
  {n:'杂物间',    x0:73,y0:33,x1:82,y1:40,d:[72,36],f:'clutter'},
  {n:'锅炉房',    x0:13,y0:42,x1:22,y1:50,d:[18,51],f:'boiler'},
  {n:'药品库',    x0:27,y0:42,x1:35,y1:50,d:[30,51],f:'pharmacy'},
  {n:'产房',      x0:37,y0:42,x1:45,y1:50,d:[41,51],f:'maternity'},
  {n:'装载区',    x0:73,y0:42,x1:82,y1:50,d:[72,46],f:'loading'},
];
/* 12 个护士：5 个走廊巡逻 · 4 个房间埋伏 · 2 个护士站 · 1 个守在坡道口 */
const L3NURSE=[
  {p:[[14,20],[42,20]]}, {p:[[78,21],[52,21]]}, {p:[[15,30],[44,30]]},
  {p:[[16,52],[44,52]]}, {p:[[70,14],[70,48]]},
  {p:[[31,14]]}, {p:[[31,25]]}, {p:[[54,14]]}, {p:[[20,13]]},
  {p:[[29,35]]}, {p:[[33,37]]}, {p:[[74,16]]},
];

/* ==================== 地表绘制 ==================== */
function l3TileDraw(c,tx,ty,t){
  const A=L3T;
  const rng=mulberry32((hash2(tx,ty)*1e9)|0);
  const sp=(n,cols,min,max)=>{for(let i=0;i<n;i++){const x=rng()*30,y=rng()*30;
    const s=1+(rng()*((max||2)-(min||1))|0);P(c,x,y,s,s,cols[(rng()*cols.length)|0]);}};
  switch(t){
    case A.CL:{ // 走廊地胶：灰绿 + 墙根踢脚线
      P(c,0,0,32,32,'#3b4247');
      sp(9,['#343b40','#444c52'],1,2);
      for(let x=0;x<32;x+=8) P(c,x,0,1,32,'#343b40');
      if(ty%2===0) P(c,0,15,32,1,'#343b40');
      if(rng()<0.3){const y=rng()<0.5?1:29;P(c,2,y,28,1,'#262c31');P(c,2,y+(y===1?1:-1),28,1,'#4b5459');}
      if(rng()<0.22){const x=rng()<0.5?1:29;P(c,x,2,1,28,'#262c31');}
      if(rng()<0.2){const x=4+(rng()*20|0),y=4+(rng()*20|0);P(c,x,y,5+(rng()*5|0),1,'rgba(210,225,220,0.07)');}
      break;}
    case A.RM:{ // 房间乙烯地面
      P(c,0,0,32,32,'#353c42');
      sp(8,['#2f363b','#3e464c'],1,2);
      if(tx%2===0&&ty%2===0) P(c,0,0,32,32,'#31383e');
      if(rng()<0.25){const x=2+(rng()*24|0),y=2+(rng()*24|0);P(c,x,y,7,1,'#2b3136');}
      break;}
    case A.HV:{ // 大厅大理石
      P(c,0,0,32,32,'#414652');
      sp(6,['#3a3f4a','#4a5060'],1,2);
      P(c,0,0,32,1,'#4e5462'); P(c,0,0,1,32,'#4e5462');
      P(c,0,31,32,1,'#333842'); P(c,31,0,1,32,'#333842');
      if(rng()<0.3){const x=3+(rng()*22|0),y=3+(rng()*22|0);
        P(c,x,y,6,1,'rgba(200,220,255,0.09)');}
      break;}
    case A.RP:{ // 下坡道水泥
      P(c,0,0,32,32,'#2f3238');
      sp(7,['#2a2d33','#373b42'],1,2);
      if(((tx+ty)&1)===0) P(c,6,6,20,20,'#2c2f35');
      if(tx%2===0) P(c,14,0,4,32,'#6b6a3a');
      break;}
    case A.WL:{ // 墙体
      P(c,0,0,32,32,'#20242e');
      sp(7,['#1b1f28','#282d38'],1,2);
      P(c,0,0,32,1,'#3a424f'); P(c,0,1,32,2,'#2e3542'); P(c,0,3,32,1,'#0e1116');
      if(rng()<0.25){const y=8+(rng()*16|0);P(c,2,y,28,1,'#191d24');}
      break;}
    case A.GL:{
      P(c,0,0,32,32,'#1d212a'); P(c,2,6,28,20,'#16232c');
      P(c,2,6,28,2,'#2c4550');
      if(rng()<0.4) P(c,4+(rng()*20|0),9,1+(rng()*3|0),14,'rgba(150,200,225,0.14)');
      break;}
    case A.RB:{ // 塌方中庭
      P(c,0,0,32,32,'#22252c');
      for(let i=0;i<6;i++){const x=rng()*26|0,y=rng()*26|0,s=4+(rng()*8|0);
        P(c,x,y,s,s,rng()<0.5?'#2b2f37':'#1b1e24');}
      sp(8,['#33383f','#191c22'],1,3);
      if(rng()<0.4) P(c,4+(rng()*16|0),4+(rng()*16|0),10,2,'#4a4038');
      break;}
    case A.DRO: case A.DR:{ // 门洞（开）/ 门（关，门板由结构体画）
      P(c,0,0,32,32,'#353c42'); sp(6,['#2f363b','#3e464c'],1,2);
      if(l3DoorVert(tx,ty)){ P(c,0,0,4,32,'#1d212a'); P(c,28,0,4,32,'#1d212a'); }
      else { P(c,0,0,32,4,'#1d212a'); P(c,0,28,32,4,'#1d212a'); }
      break;}
    case A.BD: case A.CB: case A.TR: case A.VD: case A.PL: case A.DK:
      P(c,0,0,32,32,'#333a40'); sp(6,['#2d343a','#3c444a'],1,2);
      break;
    default: drawTileType(c,tx,ty,t); return;
  }
}
function l3TileCol(t){
  const A=L3T;
  if(t===A.CL) return '#3b4247';
  if(t===A.RM||t===A.DR||t===A.DRO) return '#353c42';
  if(t===A.HV) return '#414652';
  if(t===A.RP) return '#2f3238';
  if(t===A.WL||t===A.GL) return '#1d212a';
  if(t===A.RB) return '#22252c';
  if(t===A.BD||t===A.CB||t===A.TR||t===A.VD||t===A.PL||t===A.DK) return '#333a40';
  return '#1d212a';
}

/* ==================== 地面涂装（烘焙进底图） ==================== */
function l3Decal(g){
  const rng=l3Rng(31337);
  // 顶灯在地面上的光晕
  for(const L of L3S.lights){
    const r=L.r*0.9;
    for(let y=-r;y<=r;y+=3)for(let x=-r;x<=r;x+=3){
      const d=Math.hypot(x,y)/r; if(d>1) continue;
      P(g,L.x+x,L.y+y,2,2,'rgba(180,205,190,'+(0.05*(1-d)).toFixed(3)+')');
    }
  }
  // 推车轮印：沿三条主走廊
  for(const yy of [20,30,52]){
    for(let x=14;x<82;x+=2){
      if(rng()<0.35) continue;
      P(g,x*32,yy*32+18+rng()*6,2,1,'rgba(18,22,26,0.35)');
    }
  }
  // 拖行血迹：手术室 → 中庭裂缝
  const trail=[[53,18],[52,20],[51,22],[51,25],[52,27],[54,28],[57,28],[60,27]];
  for(const [tx,ty] of trail){
    const r2=mulberry32(tx*57+ty*13);
    for(let i=0;i<5;i++) P(g,tx*32+4+r2()*22|0,ty*32+4+r2()*22|0,4+r2()*6|0,2+r2()*3|0,COL.bloodD);
  }
  P(g,53*32+6,18*32+10,20,12,'rgba(74,16,16,0.5)');
  // 停尸房排水口
  P(g,15*32+8,15*32+8,10,10,'#242a2f'); P(g,15*32+10,15*32+10,6,6,'#161a1e');
  // 玻璃渣（正门）
  for(let i=0;i<40;i++){
    const x=(55+rng()*5)*32, y=(52+rng()*4)*32;
    P(g,x,y,2,1,'rgba(170,215,235,0.3)');
  }
  // 大厅导诊台地面的医院徽记
  g.save(); g.globalAlpha=0.13; g.strokeStyle='#dfe8ea'; g.lineWidth=3;
  g.beginPath(); g.arc(57*32+16,42*32+16,34,0,6.283); g.stroke();
  g.beginPath(); g.moveTo(57*32-6,42*32+16); g.lineTo(57*32+38,42*32+16);
  g.moveTo(57*32+16,42*32-6); g.lineTo(57*32+16,42*32+38); g.stroke();
  g.restore();
  // 房间门牌（地面上褪色字样）
  for(const r of L3ROOMS){
    if(!r.d||r.f==='ramp') continue;
    const cx=clamp((r.x0+r.x1)/2*32+16, r.x0*32+44, r.x1*32-8);
    const cy=(r.d[1]>r.y1? r.y1+0.6 : r.y0-0.4)*32;
    g.font='9px '+FONT; g.textAlign='center'; g.fillStyle='rgba(214,226,222,0.20)';
    g.fillText(r.n,Math.round(cx),Math.round(cy));
  }
  g.textAlign='left';
  // 坡道上的 EXIT 导引：绿色虚线一路指向东侧敞开的坡道口
  const EX='rgba(80,220,150,0.14)';
  for(let x=74;x<=84;x+=3) P(g,x*32+4,15*32+12,20,8,EX);
  P(g,85*32+2,15*32+6,5,20,EX);
  P(g,85*32+16,15*32+9,5,14,EX);
  P(g,86*32,15*32+12,5,8,EX);
  // 车头前方的湿胎印
  P(g,81*32,13*32+18,12*32,2,'rgba(16,18,22,0.20)');
  P(g,81*32,13*32+26,12*32,2,'rgba(16,18,22,0.16)');
  g.save(); g.globalAlpha=0.13; g.fillStyle='#8ee0ac';
  g.font='bold 16px '+FONT; g.fillText('EXIT',87*32+4,16*32+4); g.restore();
  // 散落纸张 / 药片
  for(let i=0;i<40;i++){
    const x=(12+rng()*72)*32, y=(8+rng()*46)*32;
    const tx=(x/32)|0, ty=(y/32)|0;
    if(isSolidTile(tx,ty)) continue;
    if(rng()<0.5) P(g,x,y,4,3,'#c8c6b4');
    else P(g,x,y,2,2,'#b8bcc0');
  }
}
/* 门所在墙的朝向：左右是墙 → 横墙（门在水平方向开合） */
function l3DoorVert(tx,ty){
  if(tx<1||ty<1||tx>=MW-1||ty>=MH-1) return false;
  const W=L3T.WL;
  const hz=MAP.tiles[ty*MW+tx-1]===W&&MAP.tiles[ty*MW+tx+1]===W;
  return !hz;
}

/* ==================== 素材 ==================== */
function l3NurseSprite(dir,frame,mode){
  const c=makeCanvas(34,48), g=c.getContext('2d');
  const sk='#a8ab90', skD='#7c8069', dr='#ccd6d0', drD='#96a19a', drL='#e9eff0',
        hair='#221e27', bl='#6e1a1a', blD='#4a1010', eye='#0d0d14', wht='#f3f6ef',
        sh='#2b2933', cap='#eff4f2', capD='#c7d0cc', cross='#b23a34';
  const st=frame?2:-2, R=(x,y,w,h,col)=>{P(g,x,y,w,h,col);};
  if(dir===2||dir===3){
    if(dir===2){ g.translate(34,0); g.scale(-1,1); }
    R(12,3,10,4,cap); R(12,3,10,1,'#ffffff'); R(16,4,2,2,cross);       // 护士帽
    R(11,7,12,9,sk); R(11,7,12,3,hair); R(9,8,3,7,hair);               // 头
    R(9,10,15,2,blD);                                                   // 眼窝阴影
    R(19,11,3,3,wht); R(20,12,2,1,eye);
    R(20,15,3,1,bl);                                                    // 嘴角的血
    R(14,16,6,3,skD);
    R(11,19,13,13,dr); R(11,19,13,2,drL); R(13,26,7,3,bl); R(20,23,3,3,blD);
    R(9,32,16,8,dr); R(9,32,16,2,drD); R(19,34,5,4,bl);
    if(mode){ R(23,17,9,3,sk); R(24,15,3,2,wht); R(28,14,5,3,wht); R(32,15,2,1,capD); }
    else { R(21,21,4,10,sk); R(21,21,4,2,skD); }
    R(12+st,40,4,6,sk); R(11+st,45,6,2,sh);
    R(19-st,40,4,6,skD); R(18-st,45,6,2,sh);
  }else if(dir===0){
    R(10,3,14,4,cap); R(10,3,14,1,'#ffffff'); R(15,4,4,2,cross);
    R(9,7,16,9,sk); R(9,7,16,3,hair); R(8,9,3,7,hair); R(23,9,3,7,hair);
    R(9,10,16,2,blD);
    R(12,12,4,3,wht); R(19,12,4,3,wht); R(13,13,2,2,eye); R(20,13,2,2,eye);
    R(14,17,6,3,skD);
    R(8,20,18,12,dr); R(8,20,18,2,drL); R(11,26,6,4,bl); R(19,24,4,3,blD);
    R(6,32,22,9,dr); R(6,32,22,2,drD); R(20,36,5,3,bl);
    if(mode){ R(2,19,5,3,sk); R(27,19,5,3,sk); R(0,16,4,6,wht); R(30,16,4,6,wht); }
    else { R(4,22,4,10,sk); R(26,22,4,10,skD); }
    R(11+st,41,5,6,sk); R(18-st,41,5,6,skD);
    R(10+st,46,7,2,sh); R(17-st,46,7,2,sh);
  }else{
    R(10,4,14,4,capD); R(10,4,14,1,'#e3e9e6');
    R(9,7,16,11,hair); R(8,10,18,6,'#2b2630');
    R(8,19,18,13,dr); R(8,19,18,2,drL); R(12,27,8,4,blD);
    R(6,32,22,9,dr); R(6,32,22,2,drD);
    if(mode){ R(3,19,4,3,sk); R(27,19,4,3,sk); }
    else { R(4,22,4,9,sk); R(26,22,4,9,skD); }
    R(11+st,41,5,6,skD); R(18-st,41,5,6,sk);
    R(10+st,46,7,2,sh); R(17-st,46,7,2,sh);
    R(11,6,12,3,hair);
  }
  g.globalAlpha=0.1; P(g,0,2,34,46,'#a8c0e0'); g.globalAlpha=1;
  return c;
}
function l3NurseSet(){
  const walk=[], reach=[];
  for(let d=0;d<4;d++){ walk.push([l3NurseSprite(d,0,false),l3NurseSprite(d,1,false)]);
    reach.push([l3NurseSprite(d,0,true),l3NurseSprite(d,1,true)]); }
  return {walk,reach};
}
function l3DrawKey(){
  const c=makeCanvas(24,18), g=c.getContext('2d');
  P(g,2,6,7,6,'#d8dfe2'); P(g,3,7,5,4,'#8d969c');           // 塑料牌
  P(g,8,7,11,3,'#c8a83a'); P(g,8,7,11,1,'#ffe27a');         // 钥匙杆
  P(g,17,9,3,4,'#c8a83a'); P(g,14,10,2,3,'#c8a83a');
  P(g,18,4,5,5,'#c8a83a'); P(g,19,5,3,3,'#6b5a1e');         // 钥匙环
  P(g,18,4,5,1,'#ffe27a');
  return c;
}
/* 血清：一支针管（16x16，和糖果/鞋同规格） */
function l3DrawSerum(){
  const c=makeCanvas(16,16), g=c.getContext('2d');
  P(g,1,4,2,8,'#dfe6ea');                                   // 尾部指托
  P(g,3,5,8,6,'#9aa3ab'); P(g,3,5,8,1,'#c8d0d6');           // 针筒
  P(g,4,6,5,4,'#c04a3a'); P(g,4,6,5,1,'#e07a5a');           // 药液
  P(g,11,6,2,4,'#6f7780');                                  // 针座
  P(g,13,7,3,1,'#eef4f6');                                  // 针头
  P(g,5,8,2,1,'#f0f6f8'); P(g,5,10,1,1,'#f0f6f8');          // 刻度高光
  return c;
}
function l3DrawAmb(){
  const W=6*32,H=96, c=makeCanvas(W,H), g=c.getContext('2d');
  const body='#c9ccd2', bodyD='#8f949c', glass='#16232c', tyre='#111016', red='#b23a34';
  P(g,10,26,140,58,body); P(g,10,26,140,6,'#e4e7ec');          // 车厢
  P(g,10,78,140,6,'#6f747c');
  P(g,116,20,34,66,bodyD);                                    // 车头
  P(g,120,24,26,16,glass); P(g,122,26,22,12,'#24303f');
  P(g,112,34,4,44,body);
  P(g,16,32,54,26,'#7f8694'); P(g,18,34,50,22,'#5d6570');     // 侧门
  P(g,20,44,46,2,red);
  P(g,6,40,6,10,red); P(g,146,40,6,10,red);
  for(let x=22;x<110;x+=12) P(g,x,88,8,8,tyre);               // 轮
  P(g,60,88,44,6,'#2b2c31');
  P(g,64,18,30,8,'#3a3f48'); P(g,66,19,10,6,'#ff5a4a'); P(g,82,19,10,6,'#5a86ff');
  for(let x=14;x<112;x+=8) P(g,x,58,5,3,'#9aa2ac');
  P(g,14,64,44,10,'#a8352f'); P(g,16,66,40,6,'#c9483f');
  g.font='bold 9px '+FONT; g.fillStyle='#e8eef0'; g.fillText('ST. MARY',17,72);
  P(g,140,52,16,10,'#cdd2d8');                                // 侧镜
  return c;
}
function l3DrawBed(){
  const c=makeCanvas(38,26), g=c.getContext('2d');
  P(g,2,4,34,16,'#b9c0c4'); P(g,2,4,34,3,'#d5dbdd');
  P(g,4,7,12,10,'#8d9aa0');                                   // 折叠的毯子
  P(g,20,7,14,9,'#6e1a1a'); P(g,22,8,10,7,'#4a1010');         // 血渍
  P(g,4,1,8,4,'#e8eef0');                                     // 枕头
  P(g,2,20,3,6,'#5a5f66'); P(g,31,20,3,6,'#5a5f66');
  P(g,0,4,2,16,'#7f8694');
  return c;
}
function l3DrawCab(){
  const c=makeCanvas(30,34), g=c.getContext('2d');
  P(g,1,2,28,28,'#5f6a72'); P(g,1,2,28,3,'#78848c');
  P(g,3,7,24,10,'#16232c'); P(g,3,19,24,9,'#4a545c');
  P(g,5,9,20,6,'#24303f');
  for(let i=0;i<3;i++) P(g,7+i*6,10,4,4,['#c8c8d2','#9ad6ff','#d8b8b8'][i]);
  P(g,12,22,6,2,'#c8b45a');
  P(g,1,2,1,28,'#495258'); P(g,28,2,1,28,'#3f474d');
  P(g,3,30,24,3,'#333a40');
  return c;
}
function l3DrawTrolley(bodyBag){
  const c=makeCanvas(32,24), g=c.getContext('2d');
  P(g,2,6,28,3,'#adb0b8'); P(g,2,9,28,7,'#7f8694');
  P(g,4,16,3,6,'#4a5058'); P(g,25,16,3,6,'#4a5058');
  P(g,3,21,5,3,'#2b2c31'); P(g,24,21,5,3,'#2b2c31');
  if(bodyBag){
    P(g,3,2,26,5,'#2f3a44'); P(g,5,1,22,3,'#3f4c58');
    P(g,10,0,7,3,'#8a2020');
  }else{
    P(g,5,2,7,4,'#c8c8d2'); P(g,14,2,5,4,'#9ad6ff'); P(g,20,3,7,3,'#d8b8b8');
  }
  return c;
}
function l3DrawVending(){
  const c=makeCanvas(28,40), g=c.getContext('2d');
  P(g,1,2,26,36,'#2f4a6b'); P(g,1,2,26,4,'#3f6288');
  P(g,4,9,16,18,'#101820');
  for(let r=0;r<3;r++)for(let i=0;i<3;i++)
    P(g,5+i*5,11+r*6,4,4,['#c04a3a','#c8b45a','#57a06a','#9ad6ff'][(r+i)%4]);
  P(g,21,10,4,16,'#8d969c');
  P(g,4,29,16,5,'#1d2f45'); P(g,1,34,26,4,'#161f2b');
  P(g,1,2,1,36,'#26364a');
  return c;
}
function l3DrawDesk(){
  const c=makeCanvas(36,26), g=c.getContext('2d');
  P(g,1,6,34,14,'#4a4f5c'); P(g,1,6,34,3,'#646b7a');
  P(g,3,10,10,7,'#2b3138'); P(g,16,10,8,7,'#2b3138');
  P(g,1,20,34,5,'#3a3f48');
  P(g,26,2,8,5,'#c8c6b4'); P(g,6,1,9,6,'#37364a'); P(g,7,2,7,4,'#4fd0bb');
  return c;
}
function l3DrawPillar(){
  const c=makeCanvas(28,28), g=c.getContext('2d');
  P(g,2,2,24,24,'#4b5058'); P(g,2,2,24,3,'#626872'); P(g,2,2,3,24,'#5a6068');
  P(g,22,4,4,22,'#3a3f46'); P(g,4,22,22,4,'#3a3f46');
  for(let i=0;i<4;i++) P(g,6+i*5,10+((i*3)%8),3,3,'#40454c');
  return c;
}
function l3DrawSign(text){
  const c=makeCanvas(64,22), g=c.getContext('2d');
  P(g,0,0,64,20,'#141d2b'); P(g,1,1,62,18,'#0d141f');
  g.font='bold 11px '+FONT; g.textAlign='center';
  g.fillStyle='#4fd0bb'; g.fillText(text,32,14);
  g.textAlign='left';
  return c;
}
function l3BuildArt(){
  if(ART.h3) return;
  const ns=l3NurseSet();
  ART.h3={ nurse:ns.walk, reach:ns.reach,
    key:l3DrawKey(), serum:l3DrawSerum(), amb:l3DrawAmb(), bed:l3DrawBed(), cab:l3DrawCab(),
    trolley:l3DrawTrolley(false), bag:l3DrawTrolley(true), vending:l3DrawVending(),
    desk:l3DrawDesk(), pillar:l3DrawPillar(),
    sign:{exit:l3DrawSign('EXIT 出口'),key:l3DrawSign('停车场 P'),info:l3DrawSign('INFO 导诊')} };
}

/* ==================== 地图 ==================== */
function l3Wall(tx,ty){
  if(tx<0||ty<0||tx>=MW||ty>=MH) return true;
  return MAP.tiles[ty*MW+tx]===L3T.WL;
}
function l3FreeSpot(tx,ty,r){
  if(!isSolidTile(tx,ty)) return [tx,ty];
  let best=null,bd=1e9;
  for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++){
    if(isSolidTile(x,y)) continue;
    const d=Math.abs(x-tx)+Math.abs(y-ty);
    if(d<bd){bd=d;best=[x,y];}
  }
  return best||[tx,ty];
}
function buildHospitalMap(){
  const A=L3T;
  const set=(tx,ty,v)=>{if(tx>=0&&ty>=0&&tx<MW&&ty<MH)MAP.tiles[ty*MW+tx]=v;};
  const fill=(x0,y0,x1,y1,v)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)set(x,y,v);};
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=T_DIRT;
  for(let x=0;x<MW;x++)for(let y=0;y<MH;y++){
    if(x<2||x>=MW-2||y<2||y>=MH-2) set(x,y,T_TREE);
  }
  const rng=l3Rng(5531);
  for(let x=3;x<93;x++)for(const y of [3,4,5,58,59,60]){ if(rng()<0.5) set(x,y,T_GRASS); }
  for(let y=4;y<58;y++)for(const x of [3,4,5,90,91,92]){ if(rng()<0.5) set(x,y,T_GRASS); }
  // 主体：先全灌成墙，再挖地面
  fill(12,8,84,54,A.WL);
  fill(13,20,82,21,A.CL);  fill(13,30,82,31,A.CL);  fill(13,52,82,53,A.CL);
  fill(24,9,25,51,A.CL);   fill(47,9,48,51,A.CL);   fill(70,9,71,51,A.CL);
  for(const r of L3ROOMS){
    if(r.f==='atrium'){ fill(r.x0,r.y0,r.x1,r.y1,A.RB); continue; }
    fill(r.x0,r.y0,r.x1,r.y1, r.f==='hall'?A.HV : (r.f==='ramp'?A.RP:A.RM));
  }
  // 大厅开口
  fill(56,32,58,32,A.CL); fill(56,51,58,51,A.CL);
  set(49,36,A.CL); set(49,46,A.CL); set(69,44,A.CL);
  // 正门（旋转门碎掉，可通行）
  fill(56,54,58,54,A.HV);
  // 救护车停在坡道上（实心车身）
  fill(75,11,80,13,A.CB);
  L3S.amb={x:77*32+16,y:15*32+8};
  // 坡道口朝东敞开：车头前方没有围墙，水泥路一直铺到院子边
  fill(83,9,93,18,A.RP);
  // 家具
  const furn=[];
  for(let ri=0;ri<L3ROOMS.length;ri++){
    const r=L3ROOMS[ri];
    if(r.f==='atrium'||r.f==='hall') continue;
    for(const it of l3FurnFor(r)) furn.push(it);
  }
  // 走廊上的推车与贩卖机（只占 2 格宽走廊的一格）
  const corr=[[28,20,'trol'],[38,21,'trol'],[62,30,'trol'],[34,52,'trol'],
              [46,53,'trol'],[24,44,'vend'],[48,20,'vend'],[70,28,'trol'],[71,44,'trol']];
  for(const k of corr){
    const t=(k[2]==='vend')?A.VD:A.TR;
    if(isSolidTile(k[0],k[1])) continue;
    set(k[0],k[1],t); furn.push({tx:k[0],ty:k[1],t,type:k[2]});
  }
  // 大厅立柱
  for(const p of [[52,38],[66,38],[52,46],[66,46]]){
    set(p[0],p[1],A.PL); furn.push({tx:p[0],ty:p[1],t:A.PL,type:'pill'});
  }
  // 门：默认全开，停车场坡道锁着
  L3S.doors=[]; L3S.doorIdx=new Int16Array(MW*MH).fill(-1);
  L3ROOMS.forEach((r,ri)=>{
    if(!r.d) return;
    const [tx,ty]=r.d;
    const horiz=l3Wall(tx-1,ty)&&l3Wall(tx+1,ty);
    const lock=!!r.lock;
    const d={i:L3S.doors.length,tx,ty,x:tx*32+16,y:ty*32+16,room:ri,horiz,lock,
             closed:lock,bT:0,name:r.n};
    if(lock) L3S.rampDoor={x:d.x,y:d.y};
    set(tx,ty,lock?A.DR:A.DRO);
    L3S.doors.push(d); L3S.doorIdx[ty*MW+tx]=d.i;
  });
  // 顶灯位置
  L3S.lights=[];
  for(const r of L3ROOMS){
    if(r.f==='atrium') continue;
    const cx=((r.x0+r.x1)>>1)*32+16, cy=((r.y0+r.y1)>>1)*32+16;
    L3S.lights.push({x:cx,y:cy,r:r.f==='hall'?150:96});
    if(r.f==='hall'){
      L3S.lights.push({x:54*32+16,y:37*32+16,r:110},{x:64*32+16,y:47*32+16,r:110});
    }
  }
  for(const yy of [20,30,52]) for(let x=16;x<=80;x+=8) L3S.lights.push({x:x*32+16,y:yy*32+16,r:78});
  for(const xx of [24,47,70]) for(let y=12;y<=48;y+=9) L3S.lights.push({x:xx*32+16,y:y*32+16,r:74});
  // 出口院灯：照亮坡道口到院边这一段
  L3S.lights.push({x:86*32+16,y:10*32+24,r:100},{x:91*32+16,y:16*32+16,r:92});
  L3S.lights=L3S.lights.filter(l=>!isSolidTile((l.x/32)|0,(l.y/32)|0));
  // 运行时状态复位（菜单预览时也用干净的电）
  L3S.power=true; L3S.blacked=false; L3S.rage=false; L3S.dark=false;
  L3S.ct=0; L3S.flick=0; L3S.flash=0; L3S.hasKey=false; L3S.key=null;
  L3S.grabber=null; L3S.nearest=9999; L3S.mark=false; L3S.boarded=false;
  PLAYER_SPAWN={x:57*32+16,y:48*32+16};
  DYSON_SPAWN={x:15*32+16,y:12*32+16};
  DYSON_DOOR={x:57*32+16,y:54*32+16};
  DYSON_RETREAT={x:15*32+16,y:12*32+16};
  STRUCTS=[];
  for(const f of furn) STRUCTS.push({type:f.type,tx:f.tx,ty:f.ty,x:f.tx*32,y:f.ty*32,w:32,h:32,v:f.v||0});
  for(const d of L3S.doors) STRUCTS.push({type:'door',ref:d,x:d.tx*32,y:d.ty*32,w:32,h:32});
  STRUCTS.push({type:'amb',x:75*32,y:11*32-6,w:6*32,h:96});
  STRUCTS.push({type:'exit',x:73*32,y:9*32,w:32,h:32});
  STRUCTS.push({type:'sign',x:55*32,y:33*32,w:32,h:32,v:'info'});
  for(const s of [[13,19],[50,19],[60,19],[73,22]])
    STRUCTS.push({type:'sign',x:s[0]*32,y:s[1]*32,w:32,h:32,v:'key'});
}
/* 房间内家具：只放门对侧与两侧墙根，避开门口与房间中心（钥匙锚点） */
function l3FurnFor(r){
  const A=L3T, out=[];
  const cx=(r.x0+r.x1)>>1, cy=(r.y0+r.y1)>>1;
  const d=r.d||[r.x0,r.y0];
  const put=(tx,ty,t,type,v)=>{
    if(tx<r.x0||tx>r.x1||ty<r.y0||ty>r.y1) return;
    if(Math.abs(tx-d[0])<=1&&Math.abs(ty-d[1])<=1) return;      // 门口不放
    if(Math.abs(tx-cx)<=1&&Math.abs(ty-cy)<=1) return;          // 中心留给钥匙
    if(MAP.tiles[ty*MW+tx]!==A.RM&&MAP.tiles[ty*MW+tx]!==A.RP&&MAP.tiles[ty*MW+tx]!==A.RB) return;
    out.push({tx,ty,t,type,v:v||0});
    MAP.tiles[ty*MW+tx]=t;
  };
  const K=r.f;
  if(K==='morgue'){
    for(const x of [r.x0+1,r.x0+3,r.x0+5]) put(x,r.y0,A.CB,'cab');
    put(r.x0,r.y0+3,A.BD,'bed'); put(r.x0,r.y0+5,A.BD,'bed');
    put(r.x1,r.y0+2,A.TR,'trol',1);
  }else if(K==='ward'||K==='maternity'){
    put(r.x0+1,r.y0,A.BD,'bed'); put(r.x0+4,r.y0,A.BD,'bed');
    put(r.x1,r.y0+2,A.CB,'cab'); put(r.x0,r.y1,A.BD,'bed');
    put(r.x1,r.y1-1,A.TR,'trol');
  }else if(K==='surgery'){
    put(cx,cy-2,A.BD,'bed'); put(cx+2,cy-2,A.CB,'cab');
    put(r.x0,r.y0,A.CB,'cab'); put(r.x1,r.y0,A.TR,'trol');
    put(r.x0,r.y1,A.VD,'vending');
  }else if(K==='equip'||K==='clutter'){
    for(const y of [r.y0+1,r.y0+3,r.y1-1]) put(r.x1,y,A.CB,'cab');
    for(const x of [r.x0+1,r.x0+3]) put(x,r.y0,A.CB,'cab');
    put(r.x0,r.y1,A.TR,'trol');
  }else if(K==='duty'){
    put(r.x0+2,r.y0,A.DK,'desk'); put(r.x1,r.y0+2,A.BD,'bed');
    put(r.x0,r.y1,A.CB,'cab');
  }else if(K==='nursery'){
    for(const x of [r.x0+1,r.x0+3,r.x0+5]) put(x,r.y0,A.BD,'bed');
    put(r.x1,r.y1,A.CB,'cab'); put(r.x0,r.y1,A.TR,'trol');
  }else if(K==='xray'){
    put(cx,cy-2,A.CB,'cab'); put(r.x0,r.y0,A.VD,'vending');
    put(r.x1,r.y1-1,A.BD,'bed'); put(r.x0+2,r.y1,A.TR,'trol');
  }else if(K==='elev'){
    put(r.x1,r.y0+1,A.CB,'cab'); put(r.x1,r.y1-1,A.CB,'cab');
    put(r.x0+2,r.y0,A.TR,'trol',1); put(r.x0+4,r.y1,A.TR,'trol');
  }else if(K==='toilet'){
    for(const x of [r.x0+1,r.x0+3,r.x0+5]) put(x,r.y0,A.CB,'cab');
    put(r.x1,r.y0+2,A.CB,'cab'); put(r.x1,r.y1-2,A.CB,'cab');
  }else if(K==='station'){
    put(cx,cy-1,A.DK,'desk'); put(cx+1,cy-1,A.DK,'desk');
    put(r.x0,r.y0,A.CB,'cab'); put(r.x1,r.y0,A.CB,'cab');
    put(r.x0,r.y1,A.TR,'trol'); put(r.x1,r.y1,A.VD,'vending');
  }else if(K==='blood'){
    for(const y of [r.y0+1,r.y0+3]) put(r.x0,y,A.CB,'cab');
    for(const y of [r.y0+1,r.y0+3]) put(r.x1,y,A.CB,'cab');
    put(r.x0+2,r.y1,A.TR,'trol'); put(r.x0+4,r.y1,A.TR,'trol');
  }else if(K==='boiler'){
    put(r.x0+1,r.y0,A.CB,'cab'); put(r.x0+4,r.y0,A.CB,'cab');
    put(r.x1,r.y0+3,A.VD,'vending'); put(r.x1,r.y1-2,A.CB,'cab');
  }else if(K==='pharmacy'){
    for(const x of [r.x0+1,r.x0+3,r.x0+5,r.x0+7]) put(x,r.y0,A.CB,'cab');
    put(r.x0,r.y1,A.DK,'desk'); put(r.x1,r.y1-1,A.TR,'trol');
  }else if(K==='ramp'){
    put(r.x0,r.y1,A.TR,'trol'); put(r.x1,r.y1,A.CB,'cab');
  }else if(K==='loading'){
    put(r.x0,r.y0+1,A.CB,'cab'); put(r.x0,r.y1,A.TR,'trol',1);
    put(r.x1,r.y1,A.TR,'trol'); put(cx,r.y0,A.CB,'cab');
  }
  return out;
}

/* ==================== 泛洪（判断可达） ==================== */
function l3ReachMap(){
  const seen=new Uint8Array(MW*MH);
  const sx=(PLAYER_SPAWN.x/32)|0, sy=(PLAYER_SPAWN.y/32)|0;
  if(isSolidTile(sx,sy)) return seen;
  const st=[sy*MW+sx]; seen[st[0]]=1;
  while(st.length){
    const k=st.pop(), x=k%MW, y=(k/MW)|0;
    for(const d of L3DIRS){
      const nx=x+d[0], ny=y+d[1];
      if(nx<2||ny<2||nx>=MW-2||ny>=MH-2) continue;
      const nk=ny*MW+nx;
      if(seen[nk]||isSolidTile(nx,ny)) continue;
      seen[nk]=1; st.push(nk);
    }
  }
  return seen;
}
/* 钥匙刷新点：所有能走到的房间中心 */
function l3KeySpot(){
  const seen=l3ReachMap();
  const cand=[];
  L3ROOMS.forEach((r,i)=>{
    if(r.lock||r.f==='atrium') return;
    const tx=(r.x0+r.x1)>>1, ty=(r.y0+r.y1)>>1;
    if(isSolidTile(tx,ty)||!seen[ty*MW+tx]) return;
    const x=tx*32+16, y=ty*32+16;
    if(dist(x,y,PLAYER_SPAWN.x,PLAYER_SPAWN.y)<340) return;
    if(dist(x,y,L3S.rampDoor.x,L3S.rampDoor.y)<420) return;
    cand.push({tx,ty,x,y,room:i,name:r.n});
  });
  const pool=cand.length?cand:[{tx:20,ty:45,x:20*32+16,y:45*32+16,room:16,name:'锅炉房'}];
  return pool[(Math.random()*pool.length)|0];
}
function hospitalProps(){
  const out=[{type:'backpack',x:PLAYER_SPAWN.x-34,y:PLAYER_SPAWN.y+26,phase:0}];
  const s=l3KeySpot();
  L3S.key={type:'key',x:s.x+(Math.random()*8-4),y:s.y+(Math.random()*6-3),
           phase:Math.random()*6.28,taken:false,room:s.name};
  out.push(L3S.key);
  return out;
}
function hospitalReset(){
  L3S.power=true; L3S.blacked=false; L3S.rage=false; L3S.dark=false;
  L3S.ct=0; L3S.flick=0; L3S.flash=0; L3S.hasKey=false; L3S.grabber=null;
  L3S.nearest=9999; L3S.mark=false; L3S.heartT=0; L3S.boltT=5; L3S.boarded=false;
  L3S.meet=false; L3S.serumRead=false;
  player.serumT=0; player.serumHits=0;
  for(const d of L3S.doors) l3DoorSet(d,d.lock);
  L3S.nurses=L3NURSE.map((spec,i)=>{
    const r=l3RoomOfTile(spec.p[0][0],spec.p[0][1]);
    const pos=l3FreeSpot(spec.p[0][0],spec.p[0][1],r||{x0:0,y0:0,x1:MW-1,y1:MH-1});
    return {i, x:pos[0]*32+16, y:pos[1]*32+16, home:{x:pos[0],y:pos[1]},
      posts:spec.p.map(p=>{const q=l3FreeSpot(p[0],p[1],r||{x0:0,y0:0,x1:MW-1,y1:MH-1});return {x:q[0],y:q[1]};}),
      post:0, state:'patrol', stateT:0, cool:0, ang:Math.random()*6.28, dir:0, frame:0, ft:0,
      path:null, pathI:0, repathT:Math.random()*0.8, moanT:1+Math.random()*5, lk:null,
      box:{w:14,h:12}, moving:false, bashing:null, lostT:0};
  });
}
function l3RoomOfTile(tx,ty){
  for(const r of L3ROOMS) if(tx>=r.x0-1&&tx<=r.x1+1&&ty>=r.y0-1&&ty<=r.y1+1) return r;
  return null;
}

/* ==================== 门 ==================== */
function l3DoorSet(d,closed){
  if(d.closed===closed) return false;
  d.closed=closed; d.bT=0;
  MAP.tiles[d.ty*MW+d.tx]=closed?L3T.DR:L3T.DRO;
  return true;
}
function l3DoorNear(x,y,r){
  let best=null,bd=r;
  for(const d of L3S.doors){ const dd=dist(x,y,d.x,d.y); if(dd<bd){bd=dd;best=d;} }
  return best;
}
function l3DoorToggle(d){
  if(d.lock&&!L3S.hasKey){
    sfx('panclink',{vol:0.5,pan:panFor(d)});
    flashMsg='坡道口上着锁——要先找到停车场钥匙'; flashT=1.5; return;
  }
  if(!d.closed){
    const onX=(player.x/32)|0, onY=(player.y/32)|0;
    if(onX===d.tx&&onY===d.ty){ flashMsg='你站在门中间'; flashT=0.9; return; }
    for(const n of L3S.nurses) if(dist(n.x,n.y,d.x,d.y)<26){
      flashMsg='她就贴在门口'; flashT=0.9; return;
    }
    l3DoorSet(d,true); sfx('woodcrack',{vol:0.6,pan:panFor(d)});
    flashMsg='门合上了'; flashT=0.7;
  }else{
    l3DoorSet(d,false); sfx('woodcrack',{vol:0.45,pan:panFor(d)});
    flashMsg=d.lock?'坡道开了——车就在那儿！':'门推开了'; flashT=0.8;
  }
}
function l3DoorUpdate(dt){
  const k=keys['e']||keys['f'];
  if(k&&!L3S.doorKey){
    L3S.doorKey=true;
    const d=l3DoorNear(player.x,player.y,44);
    if(d) l3DoorToggle(d);
  }else if(!k) L3S.doorKey=false;
  for(const d of L3S.doors){
    if(!d.closed){ d.bT=0; continue; }
    let need=0;
    for(const n of L3S.nurses){
      if(n.state!=='chase') continue;
      if(dist(n.x,n.y,d.x,d.y)>44) continue;
      need=d.lock?99:NURSE.bashT;
      break;
    }
    if(need){
      d.bT+=dt;
      if(d.bT>0.5&&d.bT-dt<=0.5&&need<99) sfx('bang',{vol:0.35,pan:panFor(d)});
      if(d.bT>=need){
        l3DoorSet(d,false); GAME.shake=6; sfx('bang',{vol:0.85});
        flashMsg='门被撞开了'; flashT=1.2;
        spawnParticles(d.x,d.y-8,{n:10,cols:['#c8c6b4','#8d969c','#5f6a72'],spd:110,life:0.5,size:2,grav:220});
      }
    }else d.bT=Math.max(0,d.bT-dt*2);
  }
}
function l3DrawDoor(s){
  const d=s.ref;
  if(!d.closed) return;
  const sh=(d.bT>0.15)?Math.round(Math.sin(GAME.time*40)*Math.min(2.4,d.bT)):0;
  const W=32, hz=d.horiz;
  const R=(x,y,w,h,c)=>{ if(hz) P(ctx,s.x+x,s.y+y,w,h,c); else P(ctx,s.x+y,s.y+x,h,w,c); };
  const panel='#6b5a44', panelD='#4a3d2c', panelL='#826f52', knob='#c8b45a';
  R(0,0,W,3,'#22262e'); R(0,29,W,3,'#22262e');
  R(1+sh,3,W-2,26,panel); R(1+sh,3,W-2,2,panelL); R(1+sh,27,W-2,2,panelD);
  R(4+sh,7,W-8,9,'#3f4a52'); R(5+sh,8,W-10,7,'#22303a');      // 观察窗
  if(L3S.power){ R(6+sh,9,W-14,2,'rgba(170,210,230,0.16)'); }
  R(3+sh,18,4,7,panelD); R(W-7+sh,18,4,7,panelD);
  R(W-7+sh,15,3,3,knob);
  if(d.lock){ R(W*0.5-3+sh,15,6,6,'#8d969c'); R(W*0.5-1+sh,17,2,2,'#12151b'); }
  if(sh) R(1+sh,3,W-2,1,'#e6e0cc');
}

/* ==================== 护士 AI ==================== */
function l3BuildFlow(){
  if(!L3S.flow) L3S.flow=new Int16Array(MW*MH);
  const f=L3S.flow; f.fill(32000);
  const sx=clamp((player.x/32)|0,0,MW-1), sy=clamp((player.y/32)|0,0,MH-1);
  if(isSolidTile(sx,sy)) return;
  const q=[sy*MW+sx]; f[q[0]]=0;
  let head=0;
  while(head<q.length){
    const k=q[head++], x=k%MW, y=(k/MW)|0, d=f[k]+1;
    for(const o of L3DIRS){
      const nx=x+o[0], ny=y+o[1];
      if(nx<0||ny<0||nx>=MW||ny>=MH) continue;
      const nk=ny*MW+nx;
      if(f[nk]<=d) continue;
      if(isSolidTile(nx,ny)&&L3S.doorIdx[nk]<0) continue;   // 关着的门也算通路（要撞开它）
      f[nk]=d; q.push(nk);
    }
  }
}
function l3FlowNext(n){
  const tx=clamp((n.x/32)|0,0,MW-1), ty=clamp((n.y/32)|0,0,MH-1);
  const here=L3S.flow[ty*MW+tx];
  let best=null,bd=here;
  for(const o of L3DIRS){
    const nx=tx+o[0], ny=ty+o[1];
    if(nx<0||ny<0||nx>=MW||ny>=MH) continue;
    const v=L3S.flow[ny*MW+nx];
    if(v<bd){bd=v;best=[nx,ny];}
  }
  return best;
}
const NURSE_SPD=0.7;   // 护士移动速度 = 维特速度的 0.7 倍
function l3Spd(n){
  return P_SPEED*NURSE_SPD*(n.state==='patrol'?0.58:1);
}
function l3Sense(n,dt){
  const d=dist(n.x,n.y,player.x,player.y);
  const sneak=!!player.sneak;
  let sees=false;
  if(!L3S.dark){
    const sr=L3S.rage?NURSE.sightRage:NURSE.sight;
    if(d<sr&&hasLOS(n.x,n.y-14,player.x,player.y-10)){
      if(d<52||Math.abs(angDiff(Math.atan2(player.y-n.y,player.x-n.x),n.ang))<1.15) sees=true;
    }
  }
  // 静步踩不出脚步声：她在听觉上完全察觉不到
  const hr=L3S.dark?(player.moving?NURSE.hearDark:NURSE.stand):(player.moving?NURSE.hear:60);
  const hear=!sneak&&player.moving&&d<hr;
  return {d,sees,hear,sneak};
}
function l3SneakLose(n){
  n.state='patrol'; n.path=null; n.pathI=0; n.lostT=0; n.lk=null; n.bashing=null;
  n.cool=Math.max(n.cool||0,0.8);
  if((n.shoutT||0)<=0){ n.shoutT=2.4; sfx('rustle',{vol:0.4,pan:panFor(n)}); }
}
function l3Steer(n,tx,ty,dt){
  const want=Math.atan2(ty-n.y,tx-n.x);
  const dif=angDiff(want,n.ang);
  const lim=NURSE.turn*dt;
  n.ang+=clamp(dif,-lim,lim);
  const spd=l3Spd(n), px=n.x, py=n.y;
  moveWithCollision(n,Math.cos(n.ang)*spd*dt,Math.sin(n.ang)*spd*dt);
  n.moving=true;
  if(dist(n.x,n.y,px,py)<spd*dt*0.42){
    n.stuck=(n.stuck||0)+dt;
    if(n.stuck>0.22){ n.ang+=(n.sidestep===1?-1:1)*1.0; n.sidestep=-(n.sidestep||1); n.stuck=0; }
  }else n.stuck=0;
  n.dir=dirIndex(n.ang);
}
function l3PatrolPath(n,wx,wy){
  const p=aStar((n.x/32)|0,(n.y/32)|0,wx,wy);
  n.path=p; n.pathI=1; n.repathT=1.6+Math.random()*0.9;
}
function l3NurseUpdate(n,dt){
  n.moving=false;
  if(L3S.dark&&n.state!=='hold'){
    // 熄灯时她们僵在原地，不会移动也不会抓人
    if(n.state==='reach'){ n.state='chase'; n.cool=Math.max(n.cool||0,0.6); }
    n.bashing=null; n.ft=0; n.frame=0;
    return;
  }
  const s=l3Sense(n,dt);
  if(s.d<L3S.nearest) L3S.nearest=s.d;
  if(n.state!=='hold'&&n.state!=='ko'){
    n.moanT-=dt;
    if(n.moanT<=0){
      n.moanT=3.4+Math.random()*5;
      if(s.d<430&&n.state!=='patrol') sfx('rustle',{vol:clamp(0.5-s.d/1100,0.07,0.5),pan:panFor(n)});
    }
  }
  switch(n.state){
    case 'ko':
      n.stateT-=dt;
      if(n.stateT<=0){ n.state='alert'; n.stateT=NURSE.alertT*0.6; n.lk={x:player.x,y:player.y}; }
      break;
    case 'reach':{
      // 静步拐进遮挡物：扑空，跟丢
      if(s.sneak&&!s.sees&&s.d>NURSE.grabR+4){ l3SneakLose(n); break; }
      n.stateT-=dt;
      const a=Math.atan2(player.y-n.y,player.x-n.x);
      moveWithCollision(n,Math.cos(a)*l3Spd(n)*1.2*dt,Math.sin(a)*l3Spd(n)*1.2*dt);
      n.dir=dirIndex(a);
      if(n.stateT<=0){
        if(dist(n.x,n.y,player.x,player.y)<NURSE.grabR+4) l3Catch(n);
        else { n.state='chase'; n.cool=1.3; }
      }
      break;}
    case 'alert':{
      n.stateT-=dt;
      const tgt=n.lk||{x:n.home.x*32+16,y:n.home.y*32+16};
      const dd=dist(n.x,n.y,tgt.x,tgt.y);
      if(s.sees){ n.state='chase'; n.lostT=0; l3Spotted(n); break; }
      if(dd<26||n.stateT<=0){ n.state='patrol'; n.path=null; break; }
      const nx=l3FlowNext(n);
      if(nx){ const di=nx[1]*MW+nx[0];
        if(L3S.doorIdx[di]>=0&&isSolidTile(nx[0],nx[1])){ n.state='wait'; n.stateT=1.2; break; }
        l3Steer(n,nx[0]*32+16,nx[1]*32+16,dt);
      } else moveWithCollision(n,(tgt.x-n.x)*dt*0.6,(tgt.y-n.y)*dt*0.6);
      break;}
    case 'wait': // 隔着门听见动静：不停下脚步，但不撞门
      n.stateT-=dt;
      if(s.sees){ n.state='chase'; l3Spotted(n); break; }
      if(n.stateT<=0){ n.state='alert'; n.stateT=1.2; }
      break;
    case 'chase':{
      // 静步 + 不在视线里：她既看不见也听不见，当场跟丢回去巡逻
      if(s.sneak&&!s.sees){ l3SneakLose(n); break; }
      n.lostT+=dt;
      if(s.sees){ n.lostT=0; n.lk={x:player.x,y:player.y}; }
      else if(s.hear){ n.lostT=Math.min(n.lostT,NURSE.loseT-0.6); n.lk={x:player.x,y:player.y}; }
      if(n.lostT>NURSE.loseT){ n.state='alert'; n.stateT=NURSE.alertT; break; }
      if(n.cool>0) n.cool-=dt;
      if(s.d<NURSE.reachR&&n.cool<=0){
        n.state='reach'; n.stateT=NURSE.reachT; n.cool=1.6;
        sfx('rustle',{vol:0.75,pan:panFor(n)}); break;
      }
      const nx=l3FlowNext(n);
      if(!nx){ moveWithCollision(n,(player.x-n.x)*dt*0.8,(player.y-n.y)*dt*0.8); break; }
      const di=nx[1]*MW+nx[0];
      if(isSolidTile(nx[0],nx[1])){
        const d=L3S.doors[L3S.doorIdx[di]];
        if(d&&!d.lock){
          // 顶在门上撞：否则她会停在门外两格远，永远够不到撞门判定
          n.bashing=d; n.ang=Math.atan2(d.y-n.y,d.x-n.x); n.dir=dirIndex(n.ang);
          moveWithCollision(n,Math.cos(n.ang)*l3Spd(n)*0.5*dt,Math.sin(n.ang)*l3Spd(n)*0.5*dt);
          n.moving=true; n.stuck=0; break;
        }
        if(d&&d.lock){ n.state='alert'; n.stateT=NURSE.alertT; break; }
      }
      n.bashing=null;
      l3Steer(n,nx[0]*32+16,nx[1]*32+16,dt);
      break;}
    default:{ // patrol
      n.lostT=0;
      if(s.sees&&s.d<(L3S.rage?NURSE.sightRage:NURSE.sight)*0.9){ n.state='chase'; l3Spotted(n); break; }
      if(s.hear&&s.d<NURSE.hear){ n.state='alert'; n.stateT=NURSE.alertT; n.lk={x:player.x,y:player.y}; break; }
      const posts=n.posts;
      if(!posts||!posts.length) break;
      if(posts.length===1){
        if(!n.path||n.pathI>=n.path.length){
          if(n.repathT>0){ n.repathT-=dt; break; }
          const r=l3RoomOfTile(posts[0].x,posts[0].y)||{x0:posts[0].x-2,y0:posts[0].y-2,x1:posts[0].x+2,y1:posts[0].y+2};
          const cx=(r.x0+r.x1)/2, cy=(r.y0+r.y1)/2;
          let wx,wy,guard=0;
          do{ wx=clamp((cx+(Math.random()-0.5)*(r.x1-r.x0))|0,r.x0,r.x1);
              wy=clamp((cy+(Math.random()-0.5)*(r.y1-r.y0))|0,r.y0,r.y1); guard++;
          }while(isSolidTile(wx,wy)&&guard<24);
          l3PatrolPath(n,wx,wy); n.repathT=3.2; break;
        }
      }else{
        if(!n.path||n.pathI>=n.path.length){
          if(n.repathT>0){ n.repathT-=dt; break; }
          n.post=(n.post+1)%posts.length;
          l3PatrolPath(n,posts[n.post].x,posts[n.post].y);
        }
      }
      if(n.path&&n.pathI<n.path.length){
        const w=n.path[n.pathI];
        const wx=w[0]*32+16, wy=w[1]*32+16;
        const spd=P_SPEED*0.6;
        const dd=Math.max(1,dist(n.x,n.y,wx,wy));
        moveWithCollision(n,(wx-n.x)/dd*spd*dt,(wy-n.y)/dd*spd*dt);
        n.dir=dirIndex(Math.atan2(wy-n.y,wx-n.x));
        n.moving=true;
        if(dd<9) n.pathI++;
      }
    }
  }
  n.ft+=dt; if(n.ft>0.13){ n.ft=0; n.frame^=1; }
}
function l3Spotted(n){
  if(n.shoutT>0) return;
  n.shoutT=2.2;
  sfx('rustle',{vol:0.8,pan:panFor(n)});
  spawnParticles(n.x,n.y-40,{n:5,cols:['#cdd6d0','#8d969c'],spd:50,life:0.4,size:2,grav:120});
}
function l3Catch(n){
  if(L3S.dark) return;
  if(player.serumT>0&&player.serumHits>0){
    player.serumHits--; player.shieldT=0.55;
    const a=Math.atan2(n.y-player.y,n.x-player.x);
    for(let k=0;k<40;k+=4) moveWithCollision(n,Math.cos(a)*4,Math.sin(a)*4);
    n.state='ko'; n.stateT=1.3; n.cool=2.0; n.bashing=null; n.path=null;
    sfx('shield',{vol:0.9,pan:panFor(n)}); GAME.shake=5;
    spawnParticles(player.x,player.y-20,{n:12,cols:['#e07a5a','#ffffff','#c04a3a'],spd:90,life:0.5,size:2});
    if(player.serumHits<=0){
      player.serumT=0; flashMsg='血清用完了——再被抓到就完了'; flashT=1.8;
      thinkSay('最讨厌打针了……',3.6);
    }
    else { flashMsg='血清压住了伤口 · 还能挡 '+player.serumHits+' 次'; flashT=1.5; }
    return;
  }
  if(player.shield){
    player.shield=false; player.shieldT=0.5; GAME.stats.shields++;
    n.state='ko'; n.stateT=1.1; n.cool=1.8;
    sfx('shieldbreak',{vol:0.95}); GAME.shake=6;
    spawnParticles(player.x,player.y-14,{n:12,cols:['#ff9ec7','#ffffff','#ffd6e8'],spd:100,life:0.5,size:2});
    flashMsg='糖纸挡了一下——快跑！'; flashT=1.4;
    return;
  }
  GAME.state='FAIL'; GAME.failT=0; GAME.shake=7;
  player.caught=true; player.torn=false; player.aiming=false; GAME.gore=null;
  n.state='hold'; n.holdT=0; L3S.grabber=n;
  sfx('catch',{vol:1});
  spawnParticles(player.x,player.y-12,{n:10,cols:[COL.blood,COL.bloodD,'#8a2020'],spd:60,life:0.6,size:2,grav:120});
}
function l3FailUpdate(dt){
  const n=L3S.grabber;
  if(!n) return;
  n.holdT+=dt;
  const a=n.ang;
  moveWithCollision(n,Math.cos(a)*13*dt,Math.sin(a)*13*dt);
  player.x=n.x-Math.cos(a)*9; player.y=n.y-Math.sin(a)*7+4;
  if(Math.random()<0.25)
    spawnParticles(player.x,player.y-10,{n:1,cols:[COL.blood,COL.bloodD],spd:20,life:0.5,size:2,grav:150});
  if(n.holdT<0.9&&dt>0) n.dir=dirIndex(a);
}
function hospitalPanHit(pr){
  for(const n of L3S.nurses){
    if(n.state==='ko'||n.state==='hold') continue;
    if(dist(pr.x,pr.y,n.x,n.y-14)>23) continue;
    const kd=Math.hypot(pr.vx,pr.vy)||1, kx=pr.vx/kd, ky=pr.vy/kd;
    n.state='ko'; n.stateT=NURSE.koT; n.bashing=null; n.path=null;
    GAME.stats.pansHit++; GAME.hitstop=0.05; GAME.shake=5;
    for(let k=0;k<56;k+=4) moveWithCollision(n,kx*4,ky*4);
    spawnParticles(n.x,n.y-14,{n:11,cols:['#ffffff','#ffe27a','#cdd6d0'],spd:95,life:0.4,size:2,grav:220});
    sfx('yelp',{vol:0.85,pan:panFor(n)});
    flashMsg='一锅砸晕了她'; flashT=1;
    return true;
  }
  return false;
}
function hospitalEntities(){
  return L3S.nurses.filter(n=>n.state!=='hidden');
}
/* 血清：15 秒内挡 3 次抓取（本关专属道具） */
function hospitalPickItem(it){
  if(it.type!=='serum') return false;
  player.serumT=SERUM.t; player.serumHits=SERUM.hits;
  GAME.stats.serum=(GAME.stats.serum||0)+1;
  sfx('shield',{vol:0.85});
  spawnParticles(player.x,player.y-20,{n:14,cols:['#e07a5a','#ffffff','#c04a3a'],spd:70,life:0.6,size:2,grav:60});
  spawnParticles(player.x,player.y-20,{n:6,cols:['#ffd6c8','#c04a3a'],spd:30,life:0.9,size:1,grav:-20});
  flashMsg='血清注射 · 15 秒内可以挡 3 次'; flashT=1.8;
  if(!L3S.serumRead&&!window.__noMidStory){
    L3S.serumRead=true;
    startMidStory({title:'血清 · 使用说明',overWorld:true,beats:L3_SERUM_BEATS});
  }
  return true;
}
function hospitalItemArt(type){
  return type==='serum'?ART.h3.serum:null;
}
function hospitalDrawPlayerExtra(p){
  if(!(p.serumT>0)) return;
  const r=25+Math.sin(GAME.time*4.5)*1.5;
  ctx.globalAlpha=0.75;
  ctx.strokeStyle='rgba(200,80,64,0.85)'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.arc(p.x,p.y-24,r,0,Math.PI*2); ctx.stroke();
  ctx.globalAlpha=0.12; ctx.fillStyle='#c04a3a';
  ctx.beginPath(); ctx.arc(p.x,p.y-24,r-1,0,Math.PI*2); ctx.fill();
  // 剩余次数的小刻度
  ctx.globalAlpha=0.9;
  for(let i=0;i<p.serumHits;i++){
    ctx.fillStyle='#ffb0a0';
    ctx.fillRect(p.x-9+i*6,p.y-24-r-4,4,2);
  }
  ctx.globalAlpha=1;
}
function l3DrawNurse(n){
  const ko=n.state==='ko';
  shadow(n.x,n.y-2,11);
  const img=(n.state==='reach'||n.state==='hold')?ART.h3.reach[n.dir][0]:ART.h3.nurse[n.dir][n.moving?n.frame:0];
  const bx=Math.round(n.x-17), by=Math.round(n.y-46);
  if(ko){
    ctx.save(); ctx.translate(Math.round(n.x),Math.round(n.y-10)); ctx.rotate(1.45);
    ctx.globalAlpha=0.95; ctx.drawImage(ART.h3.nurse[n.dir][0],-17,-24); ctx.restore();
    ctx.globalAlpha=0.5+0.5*Math.sin(GAME.time*7); ctx.fillStyle='#ffe27a';
    ctx.fillRect(n.x-5,n.y-24,2,2); ctx.fillRect(n.x+3,n.y-27,2,2); ctx.globalAlpha=1;
    return;
  }
  if(n.state==='reach'||n.state==='hold'){
    ctx.globalAlpha=0.25; ctx.drawImage(img,bx-Math.cos(n.ang)*6,by-Math.sin(n.ang)*6); ctx.globalAlpha=1;
  }
  ctx.drawImage(img,bx,by);
  if(n.bashing){
    ctx.globalAlpha=0.5+0.3*Math.sin(GAME.time*20); ctx.fillStyle='#ff8a6a';
    ctx.fillRect(n.x-1,n.y-52,3,3); ctx.globalAlpha=1;
  }
}
/* 主菜单待机：一个护士在走廊里来回走，眼睛在黑暗里发暗红 */
function hospitalMenuChar(sx,sy,pose){
  const f=pose.walking?(pose.frame&1):0;
  ctx.drawImage(ART.h3.nurse[pose.dir][f],sx-17,sy-46);
  const bob=pose.walking?[0,1,2,1][pose.frame]:0;
  const ex=sx, ey=sy-46+11+bob;
  const pulse=0.5+Math.sin(GAME.time*4.2)*0.22;
  ctx.globalAlpha=pulse*0.45;
  const g=ctx.createRadialGradient(ex,ey,1,ex,ey,13);
  g.addColorStop(0,'rgba(255,110,90,0.75)'); g.addColorStop(1,'rgba(255,90,70,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(ex,ey,13,0,6.2832); ctx.fill();
  ctx.globalAlpha=pulse; ctx.fillStyle='#c8483a';
  ctx.fillRect(ex-4,ey-1,2,2); ctx.fillRect(ex+2,ey-1,2,2);
  ctx.globalAlpha=1;
}

/* ==================== 节奏事件 ==================== */
function l3Kickoff(){
  flashMsg='广播在循环：请医护人员到急诊大厅'; flashT=2.6;
  sfx('beep',{vol:0.5});
}
function l3Rage(){
  L3S.rage=true;
  sfx('siren',{vol:0.55}); GAME.shake=4;
  flashMsg='广播里传出尖啸——她们全部抬起了头'; flashT=2.4;
  for(const n of L3S.nurses){ n.moanT=Math.random()*0.9; }
}
function l3Blackout(){
  L3S.blacked=true; L3S.flick=1.9; L3S.mark=true;
  sfx('bang',{vol:1}); GAME.shake=9;
  flashMsg='全院熄灯——她们僵住了，趁现在走。'; flashT=2.6;
}

/* ==================== 每帧逻辑 ==================== */
/* 第一次“碰见”护士：她还没发现你，插入第一人称短剧 */
function l3NurseMeetTrigger(){
  if(L3S.meet||L3S.boarded||GAME.elapsed<4) return false;
  if(window.__noMidStory) return false;
  let best=null,bd=9999;
  for(const n of L3S.nurses){
    if(n.state==='ko'||n.state==='hold'||n.state==='chase'||n.state==='reach') continue;
    const d=dist(player.x,player.y,n.x,n.y);
    if(d<bd&&d>92&&d<270&&hasLOS(player.x,player.y-10,n.x,n.y-14)){ bd=d; best=n; }
  }
  if(!best) return false;
  L3S.meet=true;
  const meet=best;
  startMidStory({title:'圣玛丽医院 · 一楼走廊',scene:'nurse',beats:L3_NURSE_BEATS,
    onDone:()=>{
      if(!meet||!L3S.nurses.includes(meet)) return;
      meet.state='chase'; meet.lostT=0; meet.cool=1.6; meet.path=null;
      meet.lk={x:player.x,y:player.y};
      sfx('growl',{vol:0.7,pan:panFor(meet)});
      flashMsg='快跑！'; flashT=1.2;
    }});
  return true;
}
function hospitalUpdate(dt){
  l3DoorUpdate(dt);
  if(l3NurseMeetTrigger()) return;
  // 血清倒计时
  if(player.serumT>0){
    player.serumT-=dt;
    if(player.serumT<=0){
      player.serumT=0; player.serumHits=0;
      sfx('beep',{vol:0.35}); flashMsg='血清失效了'; flashT=1.3;
      thinkSay('最讨厌打针了……',3.6);
    }
  }
  // 供电循环
  if(L3S.blacked){
    if(L3S.flick>0){
      L3S.flick-=dt;
      const want=Math.random()<0.5;
      if(want!==L3S.power){ L3S.power=want; sfx('beep',{vol:0.3}); }
      if(L3S.flick<=0){ L3S.power=false; L3S.ct=0; sfx('bang',{vol:0.7}); GAME.shake=4; }
    }else{
      L3S.ct+=dt;
      const on=(L3S.ct%10)>=5;
      if(on!==L3S.power){
        L3S.power=on;
        sfx(on?'rev':'bang',{vol:0.5});
        flashMsg=on?'电来了——跑！':'又黑了——她们不动了。'; flashT=1.1;
      }
    }
  }
  const wasDark=L3S.dark;
  L3S.dark=L3S.blacked&&!L3S.power&&L3S.flick<=0;
  if(wasDark&&!L3S.dark){
    // 来电后给她们一点“回神”时间，避免贴身瞬间被扑
    for(const n of L3S.nurses) if(n.state!=='ko') n.cool=Math.max(n.cool||0,0.8);
  }
  // 闪电补光
  if(L3S.flash>0) L3S.flash-=dt;
  if(L3S.dark){
    L3S.boltT-=dt;
    if(L3S.boltT<=0){ L3S.boltT=5.5+Math.random()*2.5; L3S.flash=0.16;
      sfx('bang',{vol:0.4}); GAME.shake=Math.max(GAME.shake,2); }
  }
  // 钥匙
  const k=L3S.key;
  if(k&&!k.taken&&dist(player.x,player.y,k.x,k.y)<20){
    k.taken=true; L3S.hasKey=true;
    sfx('pickup',{vol:0.95,pan:panFor(k)});
    flashMsg='拿到停车场钥匙 · 东边——坡道入口'; flashT=2.2;
    spawnParticles(k.x,k.y-10,{n:12,cols:['#ffd23e','#ffe9b0','#c8b45a'],spd:80,life:0.5,size:2,grav:180});
  }
  // 上车
  const nearAmb=dist(player.x,player.y,L3S.amb.x,L3S.amb.y)<58;
  const holdE=!!(keys['e']||keys['f']);
  if(!holdE) L3S.ambKey=false;
  else if(nearAmb&&L3S.hasKey&&!L3S.ambKey){
    L3S.ambKey=true; L3S.boarded=true;
    sfx('rev',{vol:1}); GAME.shake=8;
  }
  // 心跳
  L3S.heartT-=dt;
  if(L3S.nearest<300&&L3S.heartT<=0){
    L3S.heartT=lerp(0.5,1.2,clamp((L3S.nearest-40)/260,0,1));
    sfx('heartbeat',{vol:lerp(0.85,0.25,clamp((L3S.nearest-40)/260,0,1)),pan:0});
  }
  if(L3S.nearest<340&&Math.random()<0.02) sfx('growl',{vol:clamp(0.4-L3S.nearest/1200,0.05,0.4)});
}
function hospitalEnemies(dt){
  L3S.nearest=9999;
  L3S.flowT-=dt;
  if(L3S.flowT<=0){ L3S.flowT=0.12; l3BuildFlow(); }
  for(const n of L3S.nurses){
    l3NurseUpdate(n,dt);
    const d=dist(n.x,n.y,player.x,player.y);
    if(d<L3S.nearest) L3S.nearest=d;
    if(n.shoutT>0) n.shoutT-=dt;
    if(GAME.state==='PLAY'&&d<GAME.closest) GAME.closest=d;
    if(n.moving&&Math.random()<0.16){
      spawnParticles(n.x+(Math.random()-0.5)*10,n.y+2,{n:1,cols:['#3a4046','#4a5058'],spd:14,life:0.3,size:1,grav:110});
    }
  }
  if(L3S.nearest<420&&!L3S.dark&&Math.random()<0.012){
    sfx('rustle',{vol:clamp(0.35-L3S.nearest/1600,0.05,0.35)});
  }
}

/* ==================== 光照 / 绘制钩子 ==================== */
function hospitalLight(){ return L3S.dark?78:152; }
function hospitalDarkAlpha(){
  if(L3S.flash>0) return 0.3;
  return L3S.dark?0.84:0.5;
}
function hospitalExtraLight(dg){
  dg.globalCompositeOperation='destination-out';
  const holes=[];
  for(const L of L3S.lights) holes.push([L.x,L.y,L3S.power?L.r:16]);
  holes.push([L3S.rampDoor.x,L3S.rampDoor.y,54]);
  holes.push([L3S.amb.x,L3S.amb.y-20,120]);
  if(!L3S.power) holes.push([player.x,player.y-14,44]);
  for(const h of holes){
    const x=h[0]-cam.x, y=h[1]-cam.y;
    if(x<-300||x>VW+300||y<-300||y>VH+300) continue;
    let r=h[2];
    if(r<=0) continue;
    if(L3S.power&&h[2]>40) r*=0.94+0.06*Math.sin(GAME.time*3+h[0]*0.02);
    const gr=dg.createRadialGradient(x,y,r*0.18,x,y,r);
    gr.addColorStop(0,'rgba(0,0,0,0.92)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    dg.fillStyle=gr; dg.fillRect(x-r,y-r,r*2,r*2);
  }
  dg.globalCompositeOperation='source-over';
}
function hospitalDrawStruct(s){
  const S=ART.h3;
  switch(s.type){
    case 'bed': ctx.drawImage(S.bed,s.x-3,s.y+2); break;
    case 'cab': ctx.drawImage(S.cab,s.x+1,s.y-6); break;
    case 'trol': ctx.drawImage(s.v?S.bag:S.trolley,s.x,s.y+4); break;
    case 'vending':
      ctx.drawImage(S.vending,s.x+2,s.y-10);
      if(L3S.power){ ctx.globalAlpha=0.3+0.15*Math.sin(GAME.time*2+s.x*0.2);
        ctx.fillStyle='#5fd6ff'; ctx.fillRect(s.x+6,s.y-3,14,14); ctx.globalAlpha=1; }
      break;
    case 'desk': ctx.drawImage(S.desk,s.x-2,s.y+2); break;
    case 'pill': ctx.drawImage(S.pillar,s.x+2,s.y+2); break;
    case 'door': l3DrawDoor(s); break;
    case 'amb':{
      ctx.drawImage(S.amb,s.x,s.y);
      const bl=Math.sin(GAME.time*(L3S.hasKey?9:4.5));
      ctx.globalAlpha=0.55;
      ctx.fillStyle=bl>0?'#ff5a4a':'#5a86ff';
      ctx.fillRect(s.x+64,s.y+18,30,7);
      ctx.globalAlpha=0.16;
      ctx.fillRect(s.x+40,s.y+4,80,36);
      ctx.globalAlpha=1;
      break;}
    case 'exit':
      ctx.globalAlpha=L3S.power?0.95:0.35;
      ctx.drawImage(S.sign.exit,s.x-16,s.y-14); ctx.globalAlpha=1;
      break;
    case 'sign':
      ctx.globalAlpha=0.9; ctx.drawImage(S.sign[s.v],s.x-16,s.y-12); ctx.globalAlpha=1;
      break;
    default: break;
  }
}
function hospitalDrawProp(pr){
  if(pr.type!=='key') return false;
  if(pr.taken) return true;
  const bob=Math.sin(GAME.time*2.4+pr.phase)*2;
  shadow(pr.x,pr.y-1,8);
  ctx.globalAlpha=0.3; ctx.fillStyle='#ffd23e'; ctx.fillRect(pr.x-12,pr.y-14,24,24); ctx.globalAlpha=1;
  ctx.drawImage(ART.h3.key,pr.x-12,pr.y-18+bob);
  if(Math.sin(GAME.time*3+pr.phase)>0.7){
    ctx.fillStyle='rgba(255,220,120,0.9)'; ctx.fillRect(pr.x+7,pr.y-22+bob,2,2);
  }
  return true;
}
function hospitalOverlay(){
  if(L3S.flash>0){
    ctx.globalAlpha=clamp(L3S.flash/0.16,0,1)*0.42;
    ctx.fillStyle='#cfe0ff'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  }
  if(L3S.rage&&GAME.state==='PLAY'){
    const a=0.05+0.03*Math.sin(GAME.time*3.4);
    ctx.fillStyle='rgba(180,30,30,'+a.toFixed(3)+')'; ctx.fillRect(0,0,VW,VH);
  }
  if(L3S.dark&&GAME.state==='PLAY'){
    const g=ctx.createRadialGradient(VW/2,VH/2,VH*0.2,VW/2,VH/2,VH*0.86);
    g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,6,0.5)');
    ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  }
}

/* ==================== HUD ==================== */
function l3Mark(wx,wy,col,tag){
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
function hospitalHud(){
  ctx.textAlign='center';
  // 目标
  ctx.font='10px '+FONT;
  ctx.fillStyle=L3S.hasKey?'#9ad6ff':'#a8a4b4';
  ctx.fillText(L3S.hasKey?(L3S.boarded?'发动了——走！':'去东边的地下停车场坡道'):'找停车场的钥匙 · 一间一间推开',VW/2,34);
  // 钥匙槽
  const kx=VW/2-11, ky=38;
  ctx.globalAlpha=0.9; ctx.fillStyle='#12121a'; ctx.fillRect(kx,ky,22,22);
  ctx.strokeStyle=L3S.hasKey?'#ffe27a':'#4a4856'; ctx.lineWidth=1;
  ctx.strokeRect(kx+0.5,ky+0.5,21,21);
  ctx.globalAlpha=L3S.hasKey?1:0.22; ctx.drawImage(ART.h3.key,kx,ky-1);
  ctx.globalAlpha=1;
  // 血清
  if(player.serumT>0){
    const sx=kx-58, sy=ky+2;
    ctx.globalAlpha=0.88; ctx.fillStyle='#12121a'; ctx.fillRect(sx,sy,54,18);
    ctx.globalAlpha=1; ctx.strokeStyle='#c04a3a'; ctx.lineWidth=1;
    ctx.strokeRect(sx+0.5,sy+0.5,53,17);
    ctx.drawImage(ART.h3.serum,sx+1,sy+1);
    ctx.font='bold 9px '+FONT; ctx.fillStyle='#ffb0a0'; ctx.textAlign='left';
    ctx.fillText('×'+player.serumHits+'  '+Math.ceil(player.serumT)+'s',sx+19,sy+12);
    ctx.textAlign='center';
  }
  // 电的状态
  if(L3S.blacked&&GAME.state==='PLAY'){
    const left=L3S.power?(10-(L3S.ct%10)):5-(L3S.ct%10);
    ctx.font='9px '+FONT;
    ctx.fillStyle=L3S.power?'#7fd6a8':'#ff7a6a';
    ctx.fillText((L3S.power?'供电 ':'停电 ')+Math.max(0,Math.ceil(left))+'s',VW/2,ky+34);
  }else if(L3S.rage){
    ctx.font='9px '+FONT; ctx.fillStyle='#ff8a6a';
    ctx.fillText('狂暴',VW/2,ky+34);
  }
  // 静步状态
  if(player.sneak&&GAME.state==='PLAY'){
    ctx.globalAlpha=0.85; ctx.fillStyle='#8fc8d8'; ctx.font='bold 9px '+FONT;
    ctx.textAlign='left'; ctx.fillText('静步 · 无声',12,124);
    ctx.textAlign='center'; ctx.globalAlpha=1;
  }
  // 门口提示
  const d=l3DoorNear(player.x,player.y,44);
  if(d&&GAME.state==='PLAY'){
    const sx=d.x-cam.x, sy=d.y-cam.y-34;
    if(sx>-60&&sx<VW+60&&sy>46&&sy<VH-10){
      const label=d.lock?(L3S.hasKey?'E 开车库锁':'锁着 · 要停车场钥匙'):(d.closed?'E 把门合上':'E 推开门');
      ctx.font='bold 10px '+FONT;
      const tw=ctx.measureText(label).width+12;
      ctx.globalAlpha=0.78; ctx.fillStyle='#0c0c12'; ctx.fillRect(sx-tw/2,sy-9,tw,15);
      ctx.globalAlpha=1; ctx.strokeStyle='#4a4856'; ctx.lineWidth=1; ctx.strokeRect(sx-tw/2+0.5,sy-8.5,tw-1,14);
      ctx.fillStyle=d.closed?(L3S.hasKey||!d.lock?'#9ad6ff':'#ff8a6a'):'#ffe27a';
      ctx.fillText(label,sx,sy+2); ctx.globalAlpha=1;
    }
  }
  // 救护车提示
  if(L3S.hasKey&&!L3S.boarded&&dist(player.x,player.y,L3S.amb.x,L3S.amb.y)<74){
    const sx=L3S.amb.x-cam.x, sy=L3S.amb.y-cam.y-56;
    ctx.globalAlpha=0.6+0.4*Math.sin(GAME.time*6);
    ctx.font='bold 12px '+FONT; ctx.fillStyle='#ffe27a';
    ctx.fillText('E 上车',sx,sy); ctx.globalAlpha=1;
  }
  // 指示箭头
  if(L3S.hasKey){
    if(dist(player.x,player.y,L3S.amb.x,L3S.amb.y)<200) l3Mark(L3S.amb.x,L3S.amb.y,'#ffe27a','救护车');
    else l3Mark(L3S.rampDoor.x,L3S.rampDoor.y,'#9ad6ff','坡道口');
  }else if(L3S.mark&&L3S.key&&!L3S.key.taken){
    l3Mark(L3S.key.x,L3S.key.y,'#ffe27a','钥匙·'+(L3S.key.room||''));
  }
  ctx.textAlign='left';
}

/* ==================== 装配 ==================== */
function makeHospitalLevel(){
  return {
    id:'hospital', name:'圣玛丽医院',
    hint:'医院还亮着灯。找到地下停车场的钥匙，在广播叫到你的名字之前离开。',
    time:L3TIME, objective:'escape',
    rain:[34,1.1,0.8],
    solid:L3SOLID,
    noDyson:true,
    sneak:true,
    hintText:'WASD 移动 · Shift 静步 · 左键瞄准/松手投锅 · E 开关门 · Esc 暂停',
    chaserName:'护士',
    buildArt:l3BuildArt,
    buildMap:buildHospitalMap,
    tileDraw:l3TileDraw, tileCol:l3TileCol,
    decal:l3Decal,
    drawStruct:hospitalDrawStruct,
    drawProp:hospitalDrawProp,
    extraLight:hospitalExtraLight,
    lightRadius:hospitalLight,
    darkAlpha:hospitalDarkAlpha,
    overlay:hospitalOverlay,
    hud:hospitalHud,
    items:['pan','pan','pan','shoe','shoe','shoe','sugar','sugar','serum','serum'],
    props:hospitalProps,
    reset:hospitalReset,
    events:[{t:0.01,run:l3Kickoff},{t:60,run:l3Rage},{t:120,run:l3Blackout}],
    update:hospitalUpdate,
    updateEnemies:hospitalEnemies,
    entities:hospitalEntities,
    drawEntity:l3DrawNurse,
    hitExtra:hospitalPanHit,
    pickItem:hospitalPickItem,
    itemArt:hospitalItemArt,
    drawPlayerExtra:hospitalDrawPlayerExtra,
    onFail:l3FailUpdate,
    dangerDist:()=>L3S.nearest,
    goalDone:()=>L3S.boarded,
    winMsg:'你逃掉了！',
    menu:{cx:57*32+16,cy:44*32,patrol:[{x:54*32,y:44*32,p:2},{x:62*32,y:44*32,p:2}]},
    menuChar:hospitalMenuChar,
    storyScene:'hospital',
    storyIntro:{title:'9 号公路 · 山脚',beats:[
      {who:'旁白',text:'雨刷在挡风玻璃上来回刮。卡车冲下 9 号公路，山脚的雾里亮着一排窗。'},
      {who:'维特',text:'是医院！绫音一定就在那！'},
      {who:'旁白',text:'我把油门踩到底。引擎在雨里低吼，那栋楼在挡风玻璃里越来越大。',cue:'rev'},
      {who:'维特',text:'绫音，撑住。我来了。'},
      {who:'旁白',text:'卡车在急诊门口熄了火。我推开车门，积水没过鞋面。',cue:'splash'},
      {who:'旁白',text:'门轴发出很长的一声呻吟。我走了进去。'}
    ]},
    introLines:['「急诊大厅里一股消毒水味。前台没人，电话听筒垂在桌边。」',
      '「广播在循环：请医护人员到急诊大厅。」',
      '「旋转门在我身后合上了。东边玻璃下面——是地下停车场。」'],
    introDoor:{x:57*32+16,y:54*32+16},
    dysonSpawn:()=>DYSON_SPAWN,
    dysonSpeed:()=>0,
    tutTitle:'医 院 规 矩',
    tut:['目标：找到停车场钥匙，从东边的坡道开车离开（3 分钟内）',
      '钥匙每次随机刷在一间病房的正中，门都开着，一间间找',
      '走近钥匙自动拾取 · 拿到后屏幕会指向坡道口',
      '门旁按 E 合上门能挡住她们；她们撞开一扇要 3 秒',
      '锁着的坡道门只能按 E 打开，前提是钥匙在你手上',
      '按住 Shift 静步：速度减半、没有脚步声；躲到墙或门后她们会跟丢',
      '按住鼠标左键瞄准、松开投出平底锅，可以砸晕一个',
      '剩 2 分钟：广播尖啸，她们全部狂暴，速度追平你',
      '剩 1 分钟：全院停电，只剩身边三个身位，每 10 秒亮回 5 秒',
      '停电时她们靠听觉：站着不动几乎不会被发现，别跑',
      '血清：15 秒内能挡 3 次抓取，用完或被咬到就完了',
      'M 静音 · Esc 暂停 · 右键取消瞄准 · 齿轮调亮度'],
    story:{failTitle:'你被推进了 3 号手术室', eatenTitle:'', timeoutTitle:'灯再也没有亮起来',
      win:'救护车冲出敞开的坡道口，一头扎进雨里。后视镜中，医院楼顶的霓虹闪了最后一下。',
      fail:'有人把酒精棉擦上你的脖颈，很轻。她们温柔地说：别怕，马上就好。',
      eaten:'', timeout:'走廊里全是脚步声，但她们不再追你了——她们开始巡逻。'},
  };
}
