/* ==================== 第八关 · 7 号仓库 ==================== */
const L8_T={W:90,WF:91,FL:92,FL2:93,GR:94,SH:95,BN:96,PL:97,DR:98,CR:99};
const L8SOLID=[L8_T.W,L8_T.WF,L8_T.SH,L8_T.BN,L8_T.PL,L8_T.CR];
const L8_WIN={x0:9,x1:86,y0:8,y1:54};
const L8_DOOR={x:48*32,y:56*32+10};
const L8_PILE={x:48*32,y:36*32};
const L8_FIGHT={x:48*32,y:42*32+16};
const L8_PETE_FIGHT={x:41*32,y:42*32+16};
const L8_SWITCH={x:43*32+16,y:53*32+24};
const L8_HARDHAT_MAX_CD=30;
const L8_WEAPONS={
  machete:{name:'砍刀',dmg:20,cd:0.36,range:66,arc:1.25,kind:'melee'},
  scythe:{name:'巨人杀手',dmg:26,cd:0.62,range:84,arc:1.05,kind:'melee',bossMul:2},
  shotgun:{name:'散弹枪',dmg:12,cd:0.95,range:192,arc:0.18,kind:'gun',pellets:3},
};
const L8_CRATES=[
  // 中央那一垛：戴森就是从这底下钻出来的
  [45,34],[46,34],[47,34],[48,34],[49,34],[50,34],
  [44,35],[45,35],[46,35],[47,35],[48,35],[49,35],[50,35],[51,35],
  [44,36],[45,36],[46,36],[47,36],[48,36],[49,36],[50,36],[51,36],
  [45,37],[46,37],[47,37],[48,37],[49,37],[50,37],
  // 散落在各条通道里的纸箱
  [11,20],[12,20],[12,21],
  [22,29],[23,29],[23,30],
  [33,18],[34,18],
  [37,12],[38,12],
  [41,22],[42,22],[42,23],
  [48,10],[49,10],
  [52,17],[53,17],[53,18],
  [55,26],[56,26],[56,27],
  [60,14],[61,14],
  [56,36],[57,36],[57,37],
  [60,42],[61,42],[61,43],
  [42,31],[43,31],
  [35,44],[36,44],[36,45],
  [29,40],[30,40],
  [22,49],[23,49],
  [53,50],[54,50],
  [64,33],[65,33],
  [72,30],[73,30],
  [40,52],[41,52],
  [52,29],[53,29],
  [18,38],[19,38],[19,39],
  [78,38],[79,38],[79,39],
  [66,52],[67,52],
];
const L8_LAMPS=[
  [16,14],[27,14],[40,16],[48,12],[57,16],[70,14],[81,14],
  [20,33],[48,30],[76,33],[34,48],[62,48],
];

const L8S={
  ready:false,fight:false,short:false,
  hp:3,hpMax:3,iframe:0,hatCd:0,
  boss:null,pete:null,weapon:'machete',shotgun:false,ammo:0,maxAmmo:24,
  atkCd:0,swing:null,muzzle:null,
  lightsOn:false,lamps:[],lightK:0,
  talk:null,cine:null,
  peteDead:false,peteBody:null,shotgunDrop:null,peteBlood:null,
  hat:null,hatTaken:false,dead:false,
  saws:[],slams:[],shots:[],pops:[],debris:[],breaks:[],crateFx:[],
  peteShot:0,peteFlash:0,dustT:0,hintT:0,crateBreaks:0,
  ePeek:false,qPeek:false,
  banner:'',bannerT:0,camSm:{x:0,y:0},
  drained:0,
};
let l8MapDirty=false;

/* ---------- 小工具 ---------- */
function l8Say(msg,t){ flashMsg=msg; flashT=t||1.6; }
function l8Pop(txt,x,y,col,big){
  L8S.pops.push({txt,x,y,col:col||'#ffe27a',t:0,life:0.95,big:!!big});
}
function l8Rng(x,y,s){ return mulberry32(hash2(x,y)*97+(s||0)); }
function l8Tile(tx,ty){
  if(tx<0||ty<0||tx>=MW||ty>=MH) return L8_T.W;
  return MAP.tiles[ty*MW+tx];
}
function l8IsFloorTile(t){
  return t===L8_T.FL||t===L8_T.FL2||t===L8_T.GR;
}
function l8DropPos(x,y){
  for(let i=0;i<10;i++){
    const a=Math.random()*Math.PI*2, r=14+Math.random()*26;
    const px=x+Math.cos(a)*r, py=y+Math.sin(a)*r;
    if(!isSolidTile((px/32)|0,(py/32)|0)) return {x:px,y:py};
  }
  return {x,y};
}
function l8CountPain(){
  let n=0;
  for(const it of items) if(it.active&&it.type==='pain') n++;
  return n;
}
function l8DistDoor(){ return player?dist(player.x,player.y,L8_DOOR.x,L8_DOOR.y):9999; }
function l8BossHittable(b){
  return b&&b.visible&&!b.dead&&b.state!=='transform'&&b.state!=='transform3'&&b.state!=='dying'&&b.state!=='grow';
}

/* ---------- 美术 ---------- */
function l8HardhatSprite(){
  const c=makeCanvas(24,12),g=c.getContext('2d');
  P(g,4,2,16,7,'#dfae34');
  P(g,6,0,12,3,'#f0cc5e');
  P(g,9,0,6,2,'#f7e08c');
  P(g,2,8,20,4,'#b88a24');
  P(g,2,8,20,1,'#e8c250');
  P(g,10,1,4,9,'#f2d060');
  P(g,5,4,3,1,'#f2d060');
  P(g,16,5,4,1,'#c79a2c');
  P(g,19,9,3,2,'#8a1e1e');
  P(g,4,3,2,2,'#9a741c');
  return c;
}
function l8ShotgunSprite(){
  const c=makeCanvas(30,9),g=c.getContext('2d');
  P(g,0,3,10,5,'#5a3d24'); P(g,1,4,8,3,'#7a5534'); P(g,2,4,5,1,'#966a44');
  P(g,9,2,7,6,'#3a3d44'); P(g,10,3,5,2,'#59606a'); P(g,15,4,2,2,'#2a2c32');
  P(g,15,3,13,2,'#4a4e56'); P(g,15,3,13,1,'#7a828c'); P(g,27,3,3,2,'#2e3036');
  P(g,18,5,7,2,'#6a4a2e'); P(g,19,5,6,1,'#8a6440');
  P(g,11,7,4,2,'#2a2c32');
  return c;
}
function l8BuildArt(){
  l7BuildArt();
  l6BuildArt();
  if(ART.l8) return;
  ART.l8={
    hardhat:l8HardhatSprite(),
    shotgun:l8ShotgunSprite(),
  };
}

/* ---------- 地图 ---------- */
function l8Set(tx,ty,v){ if(tx>=0&&ty>=0&&tx<MW&&ty<MH) MAP.tiles[ty*MW+tx]=v; }
function l8Fill(x0,y0,x1,y1,v){ for(let x=x0;x<=x1;x++) for(let y=y0;y<=y1;y++) l8Set(x,y,v); }

function l8BuildMap(){
  const set=l8Set, fill=l8Fill;
  STRUCTS=[];
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=L8_T.W;
  // 厂房内部
  fill(L8_WIN.x0,L8_WIN.y0,L8_WIN.x1,L8_WIN.y1,L8_T.FL);
  const rr=mulberry32(80411);
  for(let y=L8_WIN.y0;y<=L8_WIN.y1;y++)for(let x=L8_WIN.x0;x<=L8_WIN.x1;x++){
    if(rr()<0.13) set(x,y,L8_T.FL2);
    else if(rr()<0.045) set(x,y,L8_T.GR);
  }
  // 四周承重墙的内侧压一圈暗墙脚
  for(let x=L8_WIN.x0;x<=L8_WIN.x1;x++){ set(x,L8_WIN.y0,L8_T.WF); set(x,L8_WIN.y1,L8_T.WF); }
  for(let y=L8_WIN.y0;y<=L8_WIN.y1;y++){ set(L8_WIN.x0,y,L8_T.WF); set(L8_WIN.x1,y,L8_T.WF); }
  // 卷帘门（南墙）：墙身这一行也要掏开，不然门口永远走不到
  fill(47,54,48,56,L8_T.DR);
  set(46,54,L8_T.WF); set(49,54,L8_T.WF);
  set(46,55,L8_T.WF); set(49,55,L8_T.WF);
  // 货架
  for(const s of [[13,16,27,17],[13,24,27,25],[13,33,20,34],
                  [68,16,82,17],[68,24,82,25],[75,33,82,34],
                  [13,45,20,46],[75,45,82,46]]){
    fill(s[0],s[1],s[2],s[3],L8_T.SH);
  }
  // 工作台
  for(const s of [[23,9,31,10],[58,9,66,10],[10,52,17,53],[73,52,80,53]]){
    fill(s[0],s[1],s[2],s[3],L8_T.BN);
  }
  // 木托盘
  for(const s of [[30,20,32,21],[63,20,65,21],[30,47,32,48],[63,47,65,48]]){
    fill(s[0],s[1],s[2],s[3],L8_T.PL);
  }
  // 承重柱
  for(const p of [[26,27,27,28],[68,27,69,28],[26,41,27,42],[68,41,69,42]]){
    fill(p[0],p[1],p[2],p[3],L8_T.WF);
  }
  // 纸箱
  for(const c of L8_CRATES) set(c[0],c[1],L8_T.CR);
  // 出生点 / 戴森洞
  PLAYER_SPAWN={x:48*32,y:52*32+16};
  DYSON_SPAWN={x:L8_PILE.x,y:L8_PILE.y};
  DYSON_DOOR={x:48*32,y:56*32};
  DYSON_RETREAT={x:48*32,y:36*32};
  // 天花板挂灯（只做位置，不占格）
  L8S.lampDefs=L8_LAMPS;
}

function l8TileCol(t){
  switch(t){
    case L8_T.FL: return '#3b3d40';
    case L8_T.FL2: return '#34363a';
    case L8_T.GR: return '#2b2d30';
    case L8_T.W: return '#14161b';
    case L8_T.WF: return '#2a2d33';
    case L8_T.SH: return '#3f3a32';
    case L8_T.BN: return '#5a4632';
    case L8_T.PL: return '#6a5136';
    case L8_T.DR: return '#2c3038';
    case L8_T.CR: return '#a8865a';
    default: return '#3b3d40';
  }
}

function l8CrateTile(g,tx,ty){
  const rng=l8Rng(tx,ty,7);
  P(g,2,5,29,26,'rgba(0,0,0,0.35)');
  const tone=rng()<0.32?'#9a7a4e':'#a8865a';
  P(g,3,3,26,25,tone);
  P(g,3,3,26,6,'#b99a6c');
  P(g,3,3,26,1,'#c8aa7a');
  P(g,3,3,1,25,'#c2a272');
  P(g,3,22,26,6,'#8a6c44');
  P(g,15,3,2,25,'#87683f');
  P(g,3,14,26,1,'#8a6c44');
  P(g,14,3,4,25,'#c9b98a');
  P(g,14,3,1,25,'#e0d2a6');
  P(g,17,3,1,25,'#a8946a');
  if(rng()<0.55){
    P(g,6,8,7,5,'#6a4c2c');
    P(g,7,9,5,1,'#e8dcc0'); P(g,7,11,3,1,'#e8dcc0');
  }else{
    P(g,21,17,6,5,'#7a5a36');
    P(g,22,18,4,1,'#b99a6c');
  }
  if(rng()<0.3){ P(g,22,18,4,3,'#5c4228'); P(g,24,20,2,1,'#4a3420'); }
  if(rng()<0.35){ P(g,6,20,5,3,'#b99a6c'); P(g,7,21,3,1,'#8a6c44'); }
  P(g,3,26,26,2,'#6a5030');
}

function l8TileDraw(g,tx,ty,t){
  const X=0, Y=0;
  const rng=l8Rng(tx,ty,3);
  switch(t){
    case L8_T.FL: case L8_T.FL2: {
      const base=(t===L8_T.FL2)?'#34363a':'#3b3d40';
      P(g,X,Y,32,32,base);
      for(let i=0;i<8;i++){
        g.globalAlpha=0.35+rng()*0.3;
        P(g,(rng()*30)|0,(rng()*30)|0,1+((rng()*2)|0),1,rng()<0.5?'#2e3033':'#46484c');
        g.globalAlpha=1;
      }
      if(tx%4===0) P(g,0,0,1,32,'#2b2d30');
      if(ty%4===0) P(g,0,0,32,1,'#2b2d30');
      if(rng()<0.16){
        let cx=4+(rng()*22)|0, cy=6+(rng()*20)|0;
        for(let i=0;i<6;i++){
          P(g,cx,cy,2,1,'#2a2c2f');
          cx+=1; cy+=(rng()<0.5?-1:1);
        }
      }
      if(t===L8_T.FL2){
        g.globalAlpha=0.18;
        g.fillStyle='#101216';
        g.beginPath(); g.ellipse(8+rng()*16,8+rng()*16,6+rng()*7,3+rng()*4,rng()*3,0,Math.PI*2); g.fill();
        g.globalAlpha=1;
      }
      break;
    }
    case L8_T.GR:{
      P(g,0,0,32,32,'#24262a');
      P(g,2,2,28,28,'#303338');
      for(let i=0;i<5;i++) P(g,4+i*5,3,2,26,'#191b1f');
      for(let i=0;i<5;i++) P(g,3,4+i*5,26,2,'#3d4147');
      P(g,2,2,28,1,'#4a4e55');
      break;
    }
    case L8_T.W: case L8_T.WF:{
      const inner=(t===L8_T.WF);
      P(g,0,0,32,32,inner?'#2a2d33':'#14161b');
      // 竖向瓦楞
      for(let i=0;i<4;i++){
        const x=2+i*8;
        P(g,x,0,3,32,inner?'#33373e':'#1b1e24');
        P(g,x,0,1,32,inner?'#454a52':'#272b32');
        P(g,x+2,0,1,32,inner?'#20242a':'#101217');
      }
      if(inner){
        P(g,0,0,32,3,'#4a5058');
        P(g,0,29,32,3,'#181a1f');
        if(rng()<0.28){
          P(g,6+rng()*18|0,10+rng()*12|0,3,5,'#6a4a30');
          P(g,7+rng()*16|0,12+rng()*10|0,2,2,'#7d5a3a');
        }
        if(rng()<0.22) P(g,14+rng()*10|0,2,2,16,'#3a3630');
      }else{
        P(g,0,0,32,2,'#1e2228');
      }
      break;
    }
    case L8_T.SH:{
      P(g,0,0,32,32,'#2c2f33');
      P(g,1,2,30,28,'#3d3a33');
      // 横板
      for(let i=0;i<4;i++){
        const y=3+i*7;
        P(g,2,y,28,5,i%2?'#5a4632':'#624d36');
        P(g,2,y,28,1,'#7d6446');
        P(g,2,y+4,28,1,'#3f3122');
      }
      P(g,1,1,1,30,'#5a5f66'); P(g,30,1,1,30,'#1b1d21');
      P(g,1,1,30,1,'#5a5f66');
      // 架上的货箱
      const n=(rng()*3)|0;
      for(let i=0;i<n;i++){
        const bx=3+((rng()*20)|0), by=4+((rng()*18)|0);
        const col=rng()<0.3?'#7d6a48':(rng()<0.5?'#5d6a58':'#6b5a44');
        P(g,bx,by,7,6,col); P(g,bx,by,7,1,'#8a7a5a'); P(g,bx+3,by,1,6,'#4a3c2a');
      }
      break;
    }
    case L8_T.BN:{
      P(g,0,0,32,32,'#3a3229');
      P(g,1,3,30,24,'#6b5134');
      P(g,1,3,30,3,'#82633f');
      P(g,1,24,30,2,'#46331f');
      P(g,2,27,3,4,'#2f2418'); P(g,27,27,3,4,'#2f2418');
      // 台面上的工具
      const n=(rng()*3)|0;
      if(n===0){ P(g,7,10,10,2,'#7d858c'); P(g,15,8,3,6,'#59616a'); P(g,6,9,3,4,'#4a4e56'); }
      else if(n===1){ P(g,6,9,8,5,'#8a2f28'); P(g,7,10,6,2,'#b04438'); P(g,7,7,3,2,'#4a4e56'); }
      else { P(g,14,9,9,6,'#c9c2ae'); P(g,15,10,7,1,'#8a8472'); P(g,15,12,5,1,'#8a8472'); }
      break;
    }
    case L8_T.PL:{
      P(g,0,0,32,32,'#3a342c');
      for(let i=0;i<4;i++){
        const y=2+i*7;
        P(g,1,y,30,5,'#6a5136');
        P(g,1,y,30,1,'#84663f');
        P(g,1,y+4,30,1,'#4a3622');
        P(g,5,y,2,5,'#3f2f1e'); P(g,14,y,2,5,'#3f2f1e'); P(g,23,y,2,5,'#3f2f1e');
      }
      P(g,3,1,3,30,'#54402a'); P(g,26,1,3,30,'#54402a');
      P(g,3,1,26,1,'#6e5638');
      break;
    }
    case L8_T.DR:{
      P(g,0,0,32,32,'#23262c');
      for(let i=0;i<5;i++){
        const y=1+i*6;
        P(g,0,y,32,5,'#343941');
        P(g,0,y,32,1,'#4a505a');
        P(g,0,y+4,32,1,'#1b1d22');
      }
      P(g,0,28,32,4,'#191b20');
      // 底部黄黑警示
      for(let i=0;i<4;i++){
        g.save();
        g.beginPath(); g.rect(i*8,0,8,3); g.clip();
        P(g,i*8-2,0,5,3,'#d8b23a');
        P(g,i*8+3,0,4,3,'#25262a');
        g.restore();
      }
      break;
    }
    case L8_T.CR: l8CrateTile(g,tx,ty); break;
    default: P(g,0,0,32,32,'#3b3d40');
  }
}

function l8Decal(g){
  const rng=mulberry32(71009);
  const floor=(x,y)=>{
    const tx=(x/32)|0, ty=(y/32)|0;
    return tileAt(x,y)===L8_T.FL||tileAt(x,y)===L8_T.FL2||tileAt(x,y)===L8_T.GR;
  };
  // 地面油污
  for(let i=0;i<46;i++){
    const x=10*32+rng()*(76*32), y=9*32+rng()*(45*32);
    if(!floor(x,y)) continue;
    const r=6+rng()*22;
    g.globalAlpha=0.14+rng()*0.12;
    g.fillStyle=rng()<0.5?'#101216':'#1a1b1e';
    g.beginPath(); g.ellipse(x,y,r,r*(0.4+rng()*0.35),rng()*3,0,Math.PI*2); g.fill();
    g.globalAlpha=1;
  }
  // 主通道上的车辙
  g.globalAlpha=0.12;
  for(const off of [-9,9]){
    for(let y=10*32;y<53*32;y+=8){
      const x=48*32+off+Math.sin(y*0.01)*5;
      P(g,x,y,3,5,'#0e1013');
    }
  }
  g.globalAlpha=1;
  // 黄色安全线
  g.globalAlpha=0.3;
  for(let x=39*32;x<58*32;x+=8){ P(g,x,39*32+6,5,3,'#b99a3a'); P(g,x,43*32,5,3,'#b99a3a'); }
  g.globalAlpha=1;
  // 门口刷的大大的 7
  g.globalAlpha=0.22;
  P(g,48*32-16,50*32,30,5,'#c9b54a');
  P(g,48*32+8,50*32,5,20,'#c9b54a');
  g.globalAlpha=1;
  // 中央纸箱堆渗出的脏水/血
  for(let i=0;i<26;i++){
    const x=48*32+(rng()-0.5)*260, y=37*32+rng()*130;
    if(!floor(x,y)) continue;
    P(g,x,y,2+rng()*5,2+rng()*3,rng()<0.4?'#3a1616':'#24201b');
  }
  // 散落的纸片
  for(let i=0;i<40;i++){
    const x=10*32+rng()*76*32, y=9*32+rng()*45*32;
    if(!floor(x,y)) continue;
    g.globalAlpha=0.35+rng()*0.25;
    P(g,x,y,3+rng()*4,2,'#b8ae96');
    g.globalAlpha=1;
  }
}

/* ---------- 关卡重置 ---------- */
function l8Reset(short){
  // 重试不会重新跑 buildMap：这里无条件把 84 只纸箱摆回来。
  // （不能靠 l8MapDirty，它 0.08 秒后就被 mapT 清掉了）
  let needMap=false;
  for(const c of L8_CRATES){
    if(l8Tile(c[0],c[1])!==L8_T.CR){ l8Set(c[0],c[1],L8_T.CR); needMap=true; }
  }
  if(needMap||l8MapDirty){ l8MapDirty=false; buildMapCanvas(); }
  L8S.ready=true; L8S.fight=false; L8S.short=!!short;
  L8S.startPending=true; L8S.skipIntro=!!short;
  L8S.hp=3; L8S.iframe=0; L8S.hatCd=0;
  L8S.weapon='machete'; L8S.shotgun=false; L8S.ammo=0;
  L8S.atkCd=0; L8S.swing=null; L8S.muzzle=null;
  L8S.lightsOn=false; L8S.lightK=0;
  L8S.lamps=(L8S.lampDefs||L8_LAMPS).map((l,i)=>({x:l[0]*32+16,y:l[1]*32+16,on:false,k:0,flick:Math.random()*6.28,seed:i}));
  L8S.talk=null; L8S.cine=null; L8S.stashItems=null;
  L8S.peteDead=false; L8S.peteBody=null; L8S.shotgunDrop=null;
  L8S.peteDeath=null; L8S.peteBloodT=0;
  L8S.hat=null; L8S.hatTaken=false; L8S.dead=false;
  L8S.saws=[]; L8S.shots=[]; L8S.pops=[]; L8S.breaks=[]; L8S.crateFx=[];
  L8S.peteFlash=0; L8S.hintT=0; L8S.crateBreaks=0;
  L8S.ePeek=false; L8S.qPeek=false;
  L8S.banner=''; L8S.bannerT=0; L8S.bannerSub='';
  L8S.boss={
    x:L8_PILE.x,y:L8_PILE.y,dir:0,facing:Math.PI/2,frame:0,animT:0,stepD:0,moving:false,
    box:{w:26,h:14},visible:false,state:'hidden',stateT:0,
    hp:1000,maxHp:1000,phase:1,hitFlash:0,
    jumpCd:6,jumpTarget:null,jumpFrom:null,jumpZ:0,
    chompCd:7,peaCd:2.5,shieldCd:8,shieldT:0,sawCd:1.4,sawFirst:true,sawThrown:false,sawRest:0,
    transformT:0,dead:false,dyingT:0,hatDropped:false,wither:0,emerge:0,roarT:0,growA:1,growB:1,
    stuckT:0,detour:1,detourT:0,shielded:false,
  };
  L8S.pete={
    x:L8_PETE_FIGHT.x,y:L8_PETE_FIGHT.y,dir:3,facing:0,moving:false,frame:0,animT:0,
    box:{w:14,h:10},visible:false,pose:2,fireCd:2.2,retargetT:0,tx:L8_PETE_FIGHT.x,ty:L8_PETE_FIGHT.y,
    hurtFlash:0,
  };
  L8S.cine={}; L8S.cine=null;
  if(player){
    player.x=PLAYER_SPAWN.x; player.y=PLAYER_SPAWN.y;
    player.caught=false; player.torn=false; player.shield=false; player.shieldT=0;
    player.shoeT=0; player.slowT=0; player.aiming=false; player.panHeld=false;
    player.moving=false; player.facing=-Math.PI/2; player.dir=1; player.frame=0;
  }
}

/* ---------- 灯光 ---------- */
function l8DarkAlpha(){
  if(GAME.state==='MENU') return 0.36;
  if(!L8S.lightsOn) return 0.9;
  return 0.56;
}
function l8LightRadius(){
  if(GAME.state==='MENU') return 150;
  return L8S.lightsOn?150:100;
}
// 在黑暗遮罩上挖一个扇形光锥：手电筒真正照亮前面的地面
function l8LightCone(dg,ox,oy,ang,len,spread,str){
  if(str<=0.01) return;
  dg.save();
  dg.beginPath();
  dg.moveTo(ox,oy);
  dg.arc(ox,oy,len,ang-spread,ang+spread);
  dg.closePath();
  dg.clip();
  const g=dg.createRadialGradient(ox,oy,8,ox,oy,len);
  g.addColorStop(0,'rgba(0,0,0,'+str+')');
  g.addColorStop(0.55,'rgba(0,0,0,'+(str*0.72)+')');
  g.addColorStop(1,'rgba(0,0,0,0)');
  dg.fillStyle=g;
  dg.fillRect(ox-len,oy-len,len*2,len*2);
  dg.restore();
  // 手电贴着人那一圈补一点散光
  const g2=dg.createRadialGradient(ox,oy,6,ox,oy,48);
  g2.addColorStop(0,'rgba(0,0,0,0.55)');
  g2.addColorStop(1,'rgba(0,0,0,0)');
  dg.fillStyle=g2;
  dg.fillRect(ox-48,oy-48,96,96);
}
function l8ExtraLight(dg){
  const B=L8S, C=B.cine;
  for(const L of B.lamps){
    if(!L.on) continue;
    const k=L.k*(0.9+0.1*Math.sin(GAME.time*13+L.flick));
    const lx=L.x-cam.x, ly=L.y-cam.y;
    if(lx<-160||lx>VW+160||ly<-160||ly>VH+160) continue;
    const R=150*k;
    const gr=dg.createRadialGradient(lx,ly,18,lx,ly,R);
    gr.addColorStop(0,'rgba(0,0,0,1)');
    gr.addColorStop(0.6,'rgba(0,0,0,0.8)');
    gr.addColorStop(1,'rgba(0,0,0,0)');
    dg.fillStyle=gr;
    dg.fillRect(lx-R,ly-R,R*2,R*2);
  }
  // 门楣上的出口指示牌自有电源，黑暗里也亮
  if(!B.lightsOn){
    const ex=L8_DOOR.x-cam.x, ey=1716-cam.y;
    const eg=dg.createRadialGradient(ex,ey,2,ex,ey,30);
    eg.addColorStop(0,'rgba(0,0,0,0.5)');
    eg.addColorStop(1,'rgba(0,0,0,0)');
    dg.fillStyle=eg;
    dg.fillRect(ex-30,ey-30,60,60);
  }
  // 摸黑进场：维特和皮特各打一支手电
  if(C&&!B.lightsOn&&(C.stage==='enter'||C.stage==='light')){
    l8LightCone(dg,player.x-cam.x,player.y-14-cam.y,player.facing,158,0.42,0.92);
    if(B.pete.visible){
      const pa=C.stage==='light'
        ?Math.atan2(player.y-B.pete.y,player.x-B.pete.x)
        :-Math.PI/2;
      l8LightCone(dg,B.pete.x-cam.x,B.pete.y-16-cam.y,pa,150,0.4,0.82);
    }
  }
  // 纸箱爆开时给戴森脚下补一圈亮，别让整段只剩剪影
  if(C&&(C.stage==='burst'||C.stage==='recoil')){
    const bt=C.stage==='burst'?(C.burstT||0):(1.5+(C.recoilT||0));
    const k=clamp(1-bt/2.6,0,1);
    if(k>0.01){
      const px=L8_PILE.x-cam.x, py=(L8_PILE.y+30)-cam.y;
      const g=dg.createRadialGradient(px,py,24,px,py,170);
      g.addColorStop(0,'rgba(0,0,0,'+(0.4*k)+')');
      g.addColorStop(0.55,'rgba(0,0,0,'+(0.2*k)+')');
      g.addColorStop(1,'rgba(0,0,0,0)');
      dg.fillStyle=g;
      dg.fillRect(px-170,py-170,340,340);
    }
  }
  // 出门结局：门外泛进来的冷光
  if(C&&C.stage==='exit'){
    const dx=L8_DOOR.x-cam.x, dy=(L8_DOOR.y+16)-cam.y;
    const g=dg.createRadialGradient(dx,dy,10,dx,dy,150);
    g.addColorStop(0,'rgba(0,0,0,0.6)');
    g.addColorStop(1,'rgba(0,0,0,0)');
    dg.fillStyle=g;
    dg.fillRect(dx-150,dy-150,300,300);
  }
}
/* 门口与通道的固定环境细节（不挡路、纯装饰） */
function l8EntryDressing(){
  // 从卷帘门往北的黄色安全通道线
  ctx.globalAlpha=0.2; ctx.fillStyle='#d8c060';
  for(let y=1284;y<1712;y+=44){
    ctx.fillRect(1504,y,3,26);
    ctx.fillRect(1562,y,3,26);
  }
  ctx.globalAlpha=1;
  // 地坪上的大号喷涂 7
  ctx.globalAlpha=0.075; ctx.fillStyle='#e0c860';
  ctx.font='bold 58px '+FONT; ctx.textAlign='center';
  ctx.fillText('7',1536,1404);
  ctx.textAlign='left'; ctx.globalAlpha=1;
  // 油渍
  for(const s of [[1608,1452,34,15],[1452,1318,24,11],[1478,1602,20,9]]){
    const g=ctx.createRadialGradient(s[0],s[1],2,s[0],s[1],s[2]);
    g.addColorStop(0,'rgba(5,6,9,0.5)'); g.addColorStop(1,'rgba(5,6,9,0)');
    ctx.fillStyle=g; ctx.fillRect(s[0]-s[2],s[1]-s[3],s[2]*2,s[3]*2);
  }
  // 排水篦子
  P(ctx,1462,1496,20,12,'#14161b'); P(ctx,1464,1498,16,1,'#262a31');
  P(ctx,1464,1501,16,1,'#262a31'); P(ctx,1464,1504,16,1,'#262a31');
  // 通道上散落的包装纸
  ctx.globalAlpha=0.45;
  for(const s of [[1488,1552,7,4],[1580,1470,6,3],[1544,1276,8,4],[1510,1348,5,3]]){
    P(ctx,s[0],s[1],s[2],s[3],'#a8a08a');
  }
  ctx.globalAlpha=1;
  // 门内侧的出口牌、灭火器、灯开关
  P(ctx,1522,1706,28,12,'#0d1512');
  P(ctx,1523,1707,26,10,'#143528');
  ctx.globalAlpha=0.9; ctx.fillStyle='#57d08a'; ctx.font='bold 7px '+FONT;
  ctx.textAlign='center'; ctx.fillText('出口',1536,1715); ctx.textAlign='left'; ctx.globalAlpha=1;
  P(ctx,1459,1702,6,14,'#6e1414'); P(ctx,1460,1703,4,5,'#a12424');
  P(ctx,1460,1699,4,3,'#2a2c32'); P(ctx,1461,1700,2,2,'#c8c2b0');
  P(ctx,1395,1704,10,12,'#1c1f25'); P(ctx,1397,1706,6,8,'#2a2e36');
  P(ctx,1399,1707,2,5,'#b8a462'); P(ctx,1399,1710,2,2,'#e8d090');
  // 墙上黄黑警示带
  ctx.globalAlpha=0.25;
  for(let x=1488;x<1584;x+=8){
    P(ctx,x,1720,4,4,((x/8)|0)%2?'#d8c060':'#141418');
  }
  ctx.globalAlpha=1;
  // 吊灯灯具：俯视是一个带罩的圆灯，亮着时带暖光和浮尘
  const t=GAME.time;
  for(const L of L8S.lamps){
    if(L.x<cam.x-40||L.x>cam.x+VW+40||L.y<cam.y-40||L.y>cam.y+VH+40) continue;
    const k=clamp(L.k,0,1);
    ctx.globalAlpha=0.9;
    ctx.fillStyle='#0e1014'; ctx.beginPath(); ctx.arc(L.x,L.y+1.5,7.5,0,6.283); ctx.fill();
    ctx.fillStyle='#1c1f26'; ctx.beginPath(); ctx.arc(L.x,L.y,6.5,0,6.283); ctx.fill();
    ctx.fillStyle='#2c3038'; ctx.beginPath(); ctx.arc(L.x,L.y-0.5,4.5,0,6.283); ctx.fill();
    P(ctx,L.x-8,L.y-1,16,1,'#14161b');
    if(k>0.02){
      const fl=0.86+0.14*Math.sin(t*11+L.seed*2.3);
      ctx.globalAlpha=Math.min(1,0.35+k);
      ctx.fillStyle='#f2d79a'; ctx.beginPath(); ctx.arc(L.x,L.y-1,2.6,0,6.283); ctx.fill();
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='lighter';
      const g=ctx.createRadialGradient(L.x,L.y-1,2,L.x,L.y-1,36);
      g.addColorStop(0,'rgba(255,224,150,'+(0.24*k*fl)+')');
      g.addColorStop(0.5,'rgba(255,212,132,'+(0.08*k*fl)+')');
      g.addColorStop(1,'rgba(255,200,120,0)');
      ctx.fillStyle=g; ctx.fillRect(L.x-36,L.y-36,72,72);
      ctx.globalCompositeOperation='source-over';
      // 光里的浮尘
      for(let i=0;i<3;i++){
        const a=i*2.1+L.seed+t*0.22;
        const rr=9+((i*7+L.seed*3+t*4)%20);
        ctx.globalAlpha=0.18*k;
        ctx.fillStyle='#ffe8b8';
        ctx.fillRect(L.x+Math.cos(a)*rr,L.y-1+Math.sin(a*1.3)*rr,1,1);
      }
    }else{
      ctx.globalAlpha=0.45; ctx.fillStyle='#3a3d45';
      ctx.beginPath(); ctx.arc(L.x,L.y-1,2,0,6.283); ctx.fill();
    }
    ctx.globalAlpha=1;
  }
}
function l8UnderWorld(){
  // 屋顶桁架的影子（worldRender 里已经平移过相机，这里用世界坐标）
  ctx.globalAlpha=0.075;
  ctx.fillStyle='#000000';
  const x0=Math.floor(cam.x/256)*256, y0=Math.floor(cam.y/256)*256;
  for(let x=x0;x<cam.x+VW+256;x+=256) ctx.fillRect(x,cam.y,7,VH);
  for(let y=y0;y<cam.y+VH+256;y+=256) ctx.fillRect(cam.x,y,VW,7);
  ctx.globalAlpha=1;
  l8EntryDressing();
  // 地上的纸箱残片
  for(const b of L8S.breaks){
    if(b.x<cam.x-40||b.x>cam.x+VW+40||b.y<cam.y-40||b.y>cam.y+VH+40) continue;
    const r=mulberry32(b.seed);
    ctx.globalAlpha=0.7;
    const n=3+(r()*3|0);
    for(let i=0;i<n;i++){
      P(ctx,b.x-14+r()*26,b.y-10+r()*16,4+r()*5,2+r()*2,r()<0.5?'#8a6c44':'#a8865a');
    }
    ctx.globalAlpha=1;
  }
}

/* ==================== 第八关 · 台词 ==================== */
const L8_NAMECOL={'旁白':'#a8a4b4','维特':'#efe9d8','皮特':'#d9c48a','戴森':'#c3cfa0'};
const L8_TALK_CAR=[
  {who:'皮特',text:'前面那栋楼就是中央大厦了！咱们修整一下再过去。'},
  {who:'维特',text:'记得把车上的枪拿着，谁知道这鬼地方有什么。'},
];
const L8_TALK_DARK=[
  {who:'皮特',text:'我总觉得哪里不对劲。'},
  {who:'维特',text:'不要乌鸦嘴……'},
  {who:'旁白',text:'嗖嗖嗖……'},
  {who:'皮特',text:'听见了吗？有东西。'},
  {who:'维特',text:'我去开下灯，我刚才看见开关在门口。'},
];
const L8_TALK_BURST=[
  {who:'维特',text:'他怎么在这！？'},
  {who:'皮特',text:'看来是你的老朋友了，他看上去可不太友善。'},
  {who:'戴森',text:'吼！'},
];
const L8_TALK_PETE=[
  {who:'维特',text:'不，皮特！'},
  {who:'皮特',text:'用我的枪吧，孩子，我可能不能陪你去中央大厦了……'},
];
const L8_CINE_CAP={
  drive:'C 城 · 西郊公路 · 23:37',
  arrive:'C 城 · 西郊 · 第七仓库',
  walk:'C 城 · 西郊 · 第七仓库',
  enter:'第七仓库 · 内部',
  light:'第七仓库 · 内部',
  center:'第七仓库 · 内部',
  burst:'第七仓库 · 内部',
  grow:'第七仓库 · 内部',
  pete:'第七仓库 · 内部',
  win:'第七仓库 · 内部',
  exit:'第七仓库 · 门外',
};

/* ---------- 对白框（和第七关同一套手感：打完停住，等玩家按键） ---------- */
function l8Talk(lines){
  const B=L8S;
  B.talk=lines; B.line=0; B.chars=0; B.acc=0; B.pause=0;
  if(lines&&lines.length) sfx('ui',{vol:0.3});
}
function l8TalkUpdate(dt){
  const B=L8S;
  if(!B.talk) return;
  const line=B.talk[B.line];
  if(!line) return;
  if(B.chars>=line.text.length) return;
  if(B.pause>0){ B.pause-=dt; return; }
  B.acc+=dt*24;
  while(B.acc>=1&&B.chars<line.text.length){
    B.acc-=1;
    const ch=line.text[B.chars++];
    if('，。！？…；：—'.includes(ch)){ B.pause=0.12; break; }
  }
}
function l8TalkAdvance(){
  const B=L8S;
  if(!B.talk) return false;
  const line=B.talk[B.line];
  if(B.chars<line.text.length){ B.chars=line.text.length; B.acc=0; B.pause=0; return true; }
  if(B.line<B.talk.length-1){ B.line++; B.chars=0; B.acc=0; B.pause=0; sfx('ui',{vol:0.3}); return true; }
  B.talk=null;
  return true;
}
function l8TalkDraw(){
  const B=L8S;
  if(!B.talk) return;
  const line=B.talk[B.line];
  if(!line) return;
  const bx=34,by=286,bw=VW-68,bh=50;
  const grad=ctx.createLinearGradient(0,VH-96,0,VH);
  grad.addColorStop(0,'rgba(3,3,6,0)'); grad.addColorStop(1,'rgba(3,3,6,0.72)');
  ctx.fillStyle=grad; ctx.fillRect(0,VH-96,VW,96);
  ctx.globalAlpha=0.8; ctx.fillStyle='#080910'; ctx.fillRect(bx,by,bw,bh);
  ctx.globalAlpha=0.6; ctx.strokeStyle='#4a4350'; ctx.lineWidth=1;
  ctx.strokeRect(bx+0.5,by+0.5,bw-1,bh-1);
  ctx.globalAlpha=1;
  ctx.font='bold 10px '+FONT; ctx.fillStyle=L8_NAMECOL[line.who]||'#efe9d8';
  ctx.fillText(line.who,bx+12,by-5);
  const txt=line.text.slice(0,B.chars);
  const lines=storyWrap(txt,'12px '+FONT,bw-28);
  ctx.font='12px '+FONT; ctx.fillStyle='#efe9d8';
  for(let i=0;i<lines.length;i++) ctx.fillText(lines[i],bx+14,by+21+i*16);
  ctx.textAlign='right'; ctx.font='8px '+FONT; ctx.fillStyle='#6f6878';
  ctx.fillText(B.chars<line.text.length?'点击 / 空格 显示全文':'点击 / 空格 继续',bx+bw-12,by+bh-8);
  ctx.textAlign='left';
}

/* ==================== 开场过场 ==================== */
function l8StartIntro(){
  const B=L8S;
  if(B.skipIntro){ l8BurstCrates(true); l8EndIntro(true); return true; }
  B.cine={stage:'drive',st:0,dip:1,white:0,zoom:1,hood:1,door:0,walkK:0,enterK:0,engSfx:false,doorSfx:false,flipSfx:false};
  B.stashItems=items; items=[];
  B.fight=false; B.peteDead=false; B.pete.visible=false; B.hat=null; B.hatTaken=false;
  B.lightsOn=false; B.lightK=0;
  B.hp=3; B.hpMax=3; B.shield=0; B.iframe=0;
  B.boss.visible=false; B.boss.state='hidden'; B.boss.emerge=0; B.boss.hp=1000; B.boss.phase=1;
  B.boss.x=L8_PILE.x; B.boss.y=L8_PILE.y;
  player.x=1520; player.y=1712; player.dir=1; player.facing=-Math.PI/2;
  player.moving=false; player.frame=0; player.caught=false; player.aiming=false;
  GAME.state='CINE'; GAME.cineT=0; GAME.elapsed=0; GAME.shake=0; GAME.fade=0; GAME.fadeTarget=0;
  B.stage='drive'; B.st=0;
  l8Talk(L8_TALK_CAR);
  sfx('engine',{vol:0.3});
  cam.x=Math.round(clamp(1536-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(1500-VH/2,0,MH*32-VH));
  return true;
}
function l8Go(stage){
  const B=L8S, C=B.cine;
  if(!C) return;
  C.stage=stage; C.st=0; C.dip=0.9;
  B.stage=stage; B.st=0;
  if(stage==='arrive'){
    l8Talk(null);
    sfx('engineRev',{vol:0.35});
  }else if(stage==='walk'){
    l8Talk(null);
  }else if(stage==='enter'){
    B.pete.visible=true; B.pete.pose=0; B.pete.x=1462; B.pete.y=1492; B.pete.face=1;
    player.x=1502; player.y=1488; player.dir=1;
    cam.x=Math.round(clamp(1480-VW/2,0,MW*32-VW));
    cam.y=Math.round(clamp(1440-VH/2,0,MH*32-VH));
    l8Talk(L8_TALK_DARK);
    sfx('doorcreak',{vol:0.5});
  }else if(stage==='light'){
    l8Talk(null);
  }else if(stage==='center'){
    B.pete.x=1580; B.pete.y=1424; B.pete.pose=2;
    player.x=1478; player.y=1428; player.dir=3;
    cam.x=Math.round(clamp(1536-VW/2,0,MW*32-VW));
    cam.y=Math.round(clamp(1300-VH/2,0,MH*32-VH));
    C.white=0.9;
  }else if(stage==='burst'){
    l8BurstCrates(false);
    const b=B.boss;
    b.visible=true; b.state='emerge'; b.stateT=0; b.emerge=0; b.x=L8_PILE.x; b.y=L8_PILE.y+40;
    GAME.shake=9;
    sfx('woodcrack',{vol:0.9}); sfx('rumble',{vol:0.7});
    l8Talk(L8_TALK_BURST);
    C.recoil=false;
    C.burstT=0;
    C.debris=[];
    for(let i=0;i<18;i++){
      const a=Math.random()*6.283, sp=55+Math.random()*145;
      C.debris.push({
        x:L8_PILE.x+(Math.random()*2-1)*22,
        y:L8_PILE.y+24+(Math.random()*2-1)*16,
        vx:Math.cos(a)*sp, vy:Math.sin(a)*sp*0.8,
        rot:Math.random()*6.28, spin:(Math.random()*2-1)*7,
        w:3+Math.random()*5, h:2+Math.random()*2,
        col:Math.random()<0.5?'#8a6c44':'#6a5030',
      });
    }
  }else if(stage==='recoil'){
    l8Talk(null);
    C.recoil=true; C.recoilT=0;
    sfx('roar',{vol:0.9}); sfx('giantstep',{vol:0.8});
    GAME.shake=7;
  }
}
function l8BurstCrates(silent){
  const cx=(L8_PILE.x/32)|0, cy=(L8_PILE.y/32)|0;
  let n=0;
  for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++){
    if(x<1||y<1||x>=MW-1||y>=MH-1) continue;
    if(l8Tile(x,y)!==L8_T.CR) continue;
    if((x-cx)*(x-cx)+(y-cy)*(y-cy)>7) continue;
    l8Set(x,y,L8_T.FL);
    L8S.breaks.push({x:x*32+16,y:y*32+16,seed:(Math.random()*1e9)|0});
    n++;
    if(!silent) spawnParticles(x*32+16,y*32+18,{n:5,cols:['#a8865a','#8a6c44','#c8aa7a','#6a5030'],spd:90,life:0.8,size:2,grav:160});
  }
  if(!silent){
    for(let i=0;i<10;i++){
      const a=i/10*6.283;
      spawnParticles(L8_PILE.x+Math.cos(a)*40,L8_PILE.y+30+Math.sin(a)*20,{n:3,cols:['#a8865a','#8a6c44','#c8aa7a'],spd:80+Math.random()*90,life:1.0,size:2,grav:200});
    }
  }
  if(n){ l8MapDirty=true; buildMapCanvas(); }
  return n;
}
function l8EndIntro(instant){
  const B=L8S;
  B.cine=null; B.fight=true;
  if(B.stashItems){ items=B.stashItems; B.stashItems=null; }
  const b=B.boss;
  b.visible=true; b.state='roar'; b.stateT=0; b.emerge=1; b.roarT=1.5;
  b.x=L8_PILE.x; b.y=L8_PILE.y+100;
  B.pete.visible=true; B.pete.x=L8_PETE_FIGHT.x; B.pete.y=L8_PETE_FIGHT.y; B.pete.pose=2;
  player.x=L8_FIGHT.x-20; player.y=L8_FIGHT.y; player.dir=1; player.facing=-Math.PI/2;
  player.moving=false; player.aiming=false;
  B.lightsOn=true; B.lightK=1;
  // 跳过开场时没走过开灯过场，这里直接把 12 盏灯点亮
  for(const L of B.lamps){ L.on=true; L.k=1; }
  GAME.state='PLAY'; GAME.elapsed=0;
  GAME.fade=instant?0.7:0; GAME.fadeTarget=0;
  B.banner='戴森'; B.bannerT=2.8; B.bannerSub='安全帽底下那张脸，是农场那只';
  B.hintT=0;
  flashMsg=''; flashT=0;
  sfx('roar',{vol:0.9});
  if(!instant) GAME.shake=6;
}
function l8SkipIntro(){
  const B=L8S;
  if(!B.cine) return;
  sfx('ui',{vol:0.5});
  if(!B.boss.visible){ l8BurstCrates(true); B.boss.visible=true; }
  B.boss.emerge=1; B.boss.state='roar'; B.boss.stateT=0; B.boss.roarT=1.2;
  B.pete.visible=true;
  l8EndIntro(true);
}
function l8CineAdvance(){
  const B=L8S, C=B.cine;
  if(!C) return;
  if(B.talk){ l8TalkAdvance(); return; }
  if(C.stage==='pete') return;
  if(C.stage==='grow'){ C.st=Math.max(C.st,3.3); return; }
  if(C.stage==='exit'){ C.st=Math.max(C.st,2.4); return; }
  // 没有对白时，空格/点击把这段演出快进一点，但别把整关跳掉
  if(C.stage==='arrive') C.st=Math.max(C.st,3.0);
  else if(C.stage==='walk') C.st=Math.max(C.st,4.6);
  else if(C.stage==='center') C.st=Math.max(C.st,3.0);
  else if(C.stage==='recoil') C.st=Math.max(C.st,0.9);
}
function l8CineSkip(){
  const C=L8S.cine;
  if(GAME.state!=='CINE'||!C) return;
  if(C.stage==='pete'){ L8S.talk=null; l8EndPeteDeath(true); return; }
  if(C.stage==='grow'){ l8EndGrow(); return; }
  if(C.stage==='exit'){ finishCine(true); return; }
  l8SkipIntro();
}
function l8UpdateLamps(dt){
  const B=L8S;
  if(B.lightsOn) B.lightK+=dt;
  for(let i=0;i<B.lamps.length;i++){
    const L=B.lamps[i];
    const want=B.lightsOn&&B.lightK>=(L.seed%6)*0.09;
    const target=want?1:0;
    L.on=target>0;
    L.k+=(target-L.k)*Math.min(1,dt*10);
  }
}
function l8CineUpdate(dt){
  const B=L8S, C=B.cine;
  if(!C) return;
  if(C.stage==='pete'){ l8PeteCineUpdate(dt); return; }
  if(C.stage==='grow'){ l8GrowCineUpdate(dt); return; }
  if(C.stage==='exit'){ l8ExitUpdate(dt); return; }
  C.st+=dt; B.st=C.st;
  l8TalkUpdate(dt);
  l8UpdateLamps(dt);
  C.dip=Math.max(0,C.dip-dt*2.4);
  C.white=Math.max(0,C.white-dt*1.6);
  if(B.bannerT>0) B.bannerT=Math.max(0,B.bannerT-dt);
  const stage=C.stage;
  if(stage==='drive'){
    if(!B.talk&&C.st>1.4) l8Go('arrive');
    cam.x=Math.round(clamp(1536-VW/2,0,MW*32-VW));
  }else if(stage==='arrive'){
    C.zoom=1+Math.min(0.07,C.st*0.02);
    C.hood=clamp(1-C.st/1.8,0,1);
    if(C.st>4.4) l8Go('walk');
  }else if(stage==='walk'){
    C.zoom=1.06;
    C.walkK=clamp(C.st/3.0,0,1);
    C.door=clamp((C.st-3.4)/1.8,0,1);
    C.enterK=clamp((C.st-5.2)/1.9,0,1);
    if(C.st>3.4&&!C.doorSfx){ C.doorSfx=true; sfx('doorcreak',{vol:0.7}); GAME.shake=1.5; }
    if(C.enterK>0.05&&!C.stepSfx){ C.stepSfx=true; sfx('footstep',{vol:0.35}); }
    if(C.st>7.25) l8Go('enter');
  }else if(stage==='enter'){
    // 从门口摸黑往里走
    const k=clamp(C.st/3.6,0,1);
    const ease=k*k*(3-2*k);
    player.x=1502+Math.sin(C.st*0.9)*4;
    player.y=1488-46*ease;
    player.moving=k<1;
    player.frame=((C.st*7)|0)%4;
    B.pete.x=1462+Math.sin(C.st*0.8+2)*5;
    B.pete.y=1492-44*ease;
    B.pete.moving=k<1;
    B.pete.pose=0;
    l8CineCam(1480-VW/2, (1470-40*ease)-VH*0.56, dt*2.2);
    if(!B.talk&&C.st>4.6) l8Go('light');
  }else if(stage==='light'){
    // 维特摸到门口那排开关
    if(C.sparkT!==undefined) C.sparkT+=dt;
    const go=clamp((C.st-0.5)/2.6,0,1);
    const e=go*go*(3-2*go);
    player.x=lerp(1502,1400,e);
    player.y=lerp(1442,1712,e);
    player.moving=go<1;
    player.frame=go<1?((C.st*7)|0)%4:0;
    player.dir=go<1?2:1;
    player.facing=Math.PI;
    if(C.st>3.3&&!C.flipSfx){
      C.flipSfx=true;
      player.dir=1; player.moving=false;
      sfx('slam',{vol:0.5}); sfx('ui',{vol:0.5});
      B.lightsOn=true; B.lightK=0;
      C.white=0.55; GAME.shake=3; C.sparkT=0;
      sfx('bang',{vol:0.7}); sfx('rumble',{vol:0.4});
    }
    if(C.st>5.6) l8Go('center');
    l8CineCam(player.x-VW/2, (player.y-140)-VH*0.5, dt*2.4);
  }else if(stage==='center'){
    // 灯亮以后：两个人已经站在仓库中心
    player.x=1478; player.y=1428;
    B.pete.x=1580; B.pete.y=1424; B.pete.pose=2;
    if(C.st<1.2){ player.dir=3; player.facing=0; B.pete.face=-1; }
    else if(C.st<1.8){ player.dir=1; player.facing=-Math.PI/2; B.pete.face=-1; }
    else{
      const k=clamp((C.st-1.8)/2.4,0,1);
      const e=k*k*(3-2*k);
      player.x=1478+42*e; player.y=1428-176*e;
      B.pete.x=1580-92*e; B.pete.y=1424-172*e;
      player.moving=k<1; player.frame=k<1?((C.st*6)|0)%4:0;
      player.dir=1; player.facing=-Math.PI/2;
      B.pete.moving=k<1;
    }
    l8CineCam(1536-VW/2,(1300-190*clamp((C.st-1.6)/2.6,0,1))-VH*0.5,dt*1.8);
    if(C.st>4.7) l8Go('burst');
  }else if(stage==='burst'){
    const b=B.boss;
    C.burstT=(C.burstT||0)+dt;
    GAME.shake=Math.max(GAME.shake,4.5*(1-clamp(C.burstT/1.1,0,1)));
    b.stateT+=dt;
    if(b.state==='emerge'){
      b.emerge=clamp(b.stateT/0.8,0,1);
      if(b.stateT>0.8){ b.state='roar'; b.stateT=0; b.roarT=1.6; }
    }else if(b.state==='roar'){
      b.roarT-=dt;
      if(b.roarT<=0){ b.state='chase'; b.stateT=0; }
    }
    B.pete.pose=4;
    B.pete.x=1486; B.pete.y=1258; B.pete.moving=false;
    player.x=1520; player.y=1260; player.dir=1; player.moving=false;
    l8CineCam(1536-VW/2,1128-VH*0.5,dt*1.4);
    if(!B.talk) l8Go('recoil');
  }else if(stage==='recoil'){
    C.recoilT+=dt;
    const k=clamp(C.recoilT/1.3,0,1);
    const e=k*k*(3-2*k);
    player.x=1520+12*e; player.y=1260+100*e;
    player.dir=0; player.facing=Math.PI/2; player.moving=k<1;
    player.frame=k<1?((C.st*7)|0)%4:0;
    B.pete.x=1486-174*e; B.pete.y=1258+102*e;
    B.pete.moving=k<1;
    l8CineCam(player.x-VW/2,player.y-190-VH*0.5+130,dt*2.0);
    if(C.recoilT>1.5) l8EndIntro(false);
  }
}
function l8CineCam(tx,ty,k){
  cam.x+=((clamp(tx,0,MW*32-VW))-cam.x)*Math.min(1,k);
  cam.y+=((clamp(ty,0,MH*32-VH))-cam.y)*Math.min(1,k);
  cam.x=Math.round(cam.x); cam.y=Math.round(cam.y);
}

/* ---------- 车里 ---------- */
function l8CineDriveDraw(){
  const t=GAME.time;
  ctx.fillStyle='#05070d'; ctx.fillRect(0,0,VW,VH);
  l7DriveOutside(t*1.15,1);
  // 雨丝
  ctx.globalAlpha=0.22; ctx.fillStyle='#aebcd0';
  for(let i=0;i<44;i++){
    const x=(i*97+t*260)%(VW+40)-20;
    const y=(i*53+t*340)%VH;
    P(ctx,x,y,1,6,'#aebcd0');
  }
  ctx.globalAlpha=1;
  // 野马引擎盖
  const hg=ctx.createLinearGradient(0,286,0,360);
  hg.addColorStop(0,'#7d1119'); hg.addColorStop(0.4,'#b5222f'); hg.addColorStop(1,'#8c1620');
  ctx.fillStyle=hg;
  ctx.beginPath();
  ctx.moveTo(104,288); ctx.lineTo(536,288); ctx.lineTo(620,VH); ctx.lineTo(20,VH); ctx.closePath(); ctx.fill();
  P(ctx,104,286,432,4,'#d23a44');
  P(ctx,104,288,432,2,'#f0a0a8');
  ctx.fillStyle='#e8e4dc';
  ctx.beginPath(); ctx.moveTo(303,290); ctx.lineTo(325,290); ctx.lineTo(319,360); ctx.lineTo(291,360); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(331,290); ctx.lineTo(336,290); ctx.lineTo(338,360); ctx.lineTo(331,360); ctx.closePath(); ctx.fill();
  P(ctx,20,356,600,4,'#5a0c12');
  // 仪表台
  P(ctx,0,332,VW,28,'#0d0e12'); P(ctx,0,332,VW,2,'#24262d');
  l7DrawPeteWheel(1);
  // 挡风框 / 后视镜
  P(ctx,0,0,VW,20,'#0a0b0f');
  P(ctx,0,0,24,VH,'#0a0b0f'); P(ctx,VW-24,0,24,VH,'#0a0b0f');
  ctx.fillStyle='#0a0b0f';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(70,0); ctx.lineTo(0,236); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(VW,0); ctx.lineTo(VW-70,0); ctx.lineTo(VW,236); ctx.closePath(); ctx.fill();
  P(ctx,272,12,96,20,'#0c0d11'); P(ctx,277,15,86,14,'#202833');
  P(ctx,280,17,80,10,'#0c121a');
  // 仪表灯光
  P(ctx,60,338,54,16,'#101318');
  ctx.strokeStyle='#2c3a48'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(87,346,13,Math.PI*1.1,Math.PI*1.9); ctx.stroke();
  ctx.strokeStyle='#c86a4a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(87,346); ctx.lineTo(96,340); ctx.stroke();
  drawVignette();
}

/* ---------- 仓库外立面 ---------- */
function l8CineFig(x,y,s,who,ph,alpha){
  if(alpha<=0.01) return;
  ctx.save(); ctx.translate(Math.round(x),Math.round(y)); ctx.scale(s,s);
  ctx.globalAlpha=alpha;
  const sw=Math.sin(ph), bob=Math.round(Math.abs(sw)*1);
  const coat=who===0?'#6d5a3f':'#3b4b63';
  const coatL=who===0?'#7d684a':'#44576f';
  const pant=who===0?'#3b3a40':'#313642';
  const skin=who===0?'#d8b89a':'#d9a878';
  P(ctx,-4,-10,3,9,pant); P(ctx,2,-10,3,9,pant);
  P(ctx,-5+Math.round(sw*2),-11,2,9,pant); P(ctx,3-Math.round(sw*2),-11,2,9,pant);
  P(ctx,-6,-12,13,15,coat); P(ctx,-5,-11,11,13,coatL);
  P(ctx,-6,-12,13,2,'#57472f');
  P(ctx,-3,-26,8,10,skin);
  if(who===0){
    P(ctx,-4,-27,10,4,'#e8e4dc'); P(ctx,-5,-24,2,6,'#e8e4dc'); P(ctx,4,-24,2,5,'#e8e4dc');
    P(ctx,-3,-20,8,2,'#ece7dd');
    P(ctx,-5,-3,5,2,'#22242a'); P(ctx,1,-3,5,2,'#22242a');
    P(ctx,-6,-8,3,7,'#6d5a3f');
  }else{
    P(ctx,-4,-27,10,4,'#2a2018'); P(ctx,-3,-28,8,2,'#2a2018');
    P(ctx,-5,-3,5,2,'#d8d4c8'); P(ctx,1,-3,5,2,'#d8d4c8');
    P(ctx,-6,-8,3,7,'#3b4b63');
    // 背后那把砍刀
    P(ctx,4,-18,2,13,'#7b7f88'); P(ctx,3,-20,4,3,'#3a2c24');
  }
  ctx.globalAlpha=1;
  ctx.restore();
}
function l8CineExteriorDraw(C){
  const t=GAME.time;
  ctx.save();
  const zm=C.zoom||1;
  ctx.translate(VW/2,VH*0.66); ctx.scale(zm,zm); ctx.translate(-VW/2,-VH*0.66);
  // 夜空
  const sky=ctx.createLinearGradient(0,0,0,262);
  sky.addColorStop(0,'#04060d'); sky.addColorStop(0.5,'#0a1020'); sky.addColorStop(1,'#2a2230');
  ctx.fillStyle=sky; ctx.fillRect(-80,-40,VW+160,VH+80);
  // 星
  for(let i=0;i<50;i++){
    const sx=(i*137.3)%VW, sy=(i*79.7)%150;
    ctx.globalAlpha=0.2+0.5*((i*7)%10)/10;
    P(ctx,sx,sy,1,1,'#cfd8e8');
  }
  ctx.globalAlpha=1;
  // 薄云
  ctx.globalAlpha=0.13; ctx.fillStyle='#7c8aa8';
  for(let i=0;i<4;i++){
    ctx.beginPath(); ctx.ellipse(90+i*160+Math.sin(t*0.1+i)*20,58+i%2*24,88,15,0,0,Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha=1;
  // 远处 C 城
  for(let i=0;i<15;i++){
    const bx=i*46-8, hh=14+((l7FRand(i+3)*34)|0);
    P(ctx,bx,246-hh,40,hh,'#080c14');
    for(let wy=246-hh+5;wy<240;wy+=7) for(let wx=bx+4;wx<bx+36;wx+=7)
      if(l7FRand(wx*0.3+wy*0.7+i)>0.8){ ctx.globalAlpha=0.4; P(ctx,wx,wy,2,2,'#ffc978'); ctx.globalAlpha=1; }
  }
  // 中央大厦（左前方）
  P(ctx,44,120,50,126,'#0c1320'); P(ctx,48,126,42,120,'#152135');
  for(let wy=132;wy<244;wy+=8) P(ctx,50,wy,38,1,'#1e2c42');
  for(let wy=134;wy<242;wy+=8) for(let wx=52;wx<86;wx+=6)
    if(l7FRand(wx+wy*0.5)>0.4){ P(ctx,wx,wy,2,3,'#ffd88a'); }
  P(ctx,66,110,6,10,'#5a1a1a');
  ctx.globalAlpha=0.45+0.45*Math.sin(t*4); P(ctx,68,106,3,3,'#ff3a2a'); ctx.globalAlpha=1;
  // 地面
  P(ctx,-80,246,VW+160,40,'#111419');
  P(ctx,-80,282,VW+160,78,'#15171c');
  // 停车位白线
  ctx.globalAlpha=0.16; ctx.fillStyle='#d8d2b0';
  for(let i=0;i<7;i++){
    const x=30+i*92;
    ctx.beginPath(); ctx.moveTo(x,300); ctx.lineTo(x+30,268); ctx.lineTo(x+34,268); ctx.lineTo(x+6,300); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha=1;
  // 仓库主体
  P(ctx,118,140,410,132,'#1b1f27');
  for(let x=122;x<528;x+=10){ P(ctx,x,142,2,128,'#222731'); P(ctx,x+2,142,1,128,'#171a20'); }
  P(ctx,112,132,422,12,'#12151b'); P(ctx,112,132,422,3,'#2c333d');
  P(ctx,112,144,422,3,'#0f1218');
  // 屋顶设备
  P(ctx,168,118,24,14,'#1a1e26'); P(ctx,172,122,16,3,'#2e3540');
  P(ctx,420,112,18,20,'#191d24'); P(ctx,423,116,12,4,'#2a313c');
  ctx.globalAlpha=0.5; P(ctx,424,118,10,1,'#000'); ctx.globalAlpha=1;
  P(ctx,300,122,12,10,'#1a1e26'); P(ctx,302,124,8,2,'#2b313b');
  // 招牌
  P(ctx,282,152,76,20,'#1d2a30'); P(ctx,283,153,74,18,'#24343c');
  ctx.font='7px '+FONT; ctx.fillStyle='#9fc3c8'; ctx.textAlign='center';
  ctx.fillText('WAREHOUSE 07',320,161); ctx.textAlign='left';
  ctx.globalAlpha=0.7; ctx.font='6px '+FONT; ctx.fillStyle='#7fa0a6';
  ctx.textAlign='center'; ctx.fillText('C 城 第七仓储',320,168); ctx.textAlign='left'; ctx.globalAlpha=1;
  // 小窗
  for(const wx of [166,456]){
    P(ctx,wx,172,30,22,'#0c0f14'); P(ctx,wx+2,174,26,18,'#1d2837');
    P(ctx,wx+2,174,26,2,'#2c3d50');
    ctx.globalAlpha=0.35; P(ctx,wx+5,177,2,12,'#4a6278'); P(ctx,wx+15,177,2,12,'#4a6278'); ctx.globalAlpha=1;
  }
  // 门框 + 卷帘门
  P(ctx,280,184,82,92,'#0b0d11');
  P(ctx,284,188,74,88,'#050608');
  ctx.save();
  ctx.beginPath(); ctx.rect(284,188,74,88); ctx.clip();
  const dy=188-86*C.door;
  P(ctx,284,dy,74,88,'#3a3f47');
  for(let i=0;i<18;i++) P(ctx,284,dy+i*5,74,1,'#2b3037');
  P(ctx,284,dy+3,74,1,'#4a505a');
  P(ctx,284,dy+86,74,4,'#23272d');
  // 门板上的编号
  ctx.globalAlpha=0.5; ctx.font='bold 14px '+FONT; ctx.fillStyle='#8d949c'; ctx.textAlign='center';
  ctx.fillText('7',321,dy+46); ctx.textAlign='left'; ctx.globalAlpha=1;
  ctx.restore();
  // 门顶滚轴箱
  P(ctx,278,176,86,12,'#171b21'); P(ctx,278,176,86,2,'#2c333d');
  // 门口挂灯
  P(ctx,270,190,3,8,'#333'); P(ctx,282,190,3,8,'#333');
  P(ctx,262,196,12,4,'#e8d8a8');
  const gl=ctx.createRadialGradient(268,200,2,268,200,54);
  gl.addColorStop(0,'rgba(255,222,150,0.30)'); gl.addColorStop(1,'rgba(255,222,150,0)');
  ctx.fillStyle=gl; ctx.fillRect(214,146,108,108);
  P(ctx,368,196,10,4,'#d8c898');
  const gl2=ctx.createRadialGradient(373,200,2,373,200,44);
  gl2.addColorStop(0,'rgba(255,222,150,0.24)'); gl2.addColorStop(1,'rgba(255,222,150,0)');
  ctx.fillStyle=gl2; ctx.fillRect(329,156,88,88);
  // 杂物
  P(ctx,126,252,22,20,'#2a2f36'); P(ctx,126,252,22,3,'#3a4048');
  P(ctx,131,246,12,7,'#242a31');
  P(ctx,500,262,26,12,'#22262c'); P(ctx,504,256,18,7,'#1b1f25');
  ctx.globalAlpha=0.6;
  P(ctx,146,268,10,6,'#1a1d22'); P(ctx,492,272,14,7,'#191c21');
  ctx.globalAlpha=1;
  // 停着的野马
  const cx0=40;
  P(ctx,cx0,286,150,34,'#8c1620');
  P(ctx,cx0+10,268,62,22,'#a01a26');
  P(ctx,cx0+14,272,26,16,'#1d2531');
  P(ctx,cx0+44,272,22,16,'#1d2531');
  P(ctx,cx0+8,284,132,3,'#c92f3a');
  P(ctx,cx0+140,286,14,10,'#d8b45a');
  P(ctx,cx0+144,292,10,5,'#f2e2a0');
  P(ctx,cx0+2,300,146,4,'#6e0f16');
  for(const wx of [cx0+30,cx0+118]){
    P(ctx,wx-10,298,20,20,'#0d0f12'); P(ctx,wx-4,304,8,8,'#3c4148'); P(ctx,wx-2,306,4,4,'#8a9098');
  }
  P(ctx,cx0-2,300,10,6,'#3a0a10');
  P(ctx,cx0,296,4,4,'#ff4a3a'); // 尾灯
  ctx.globalAlpha=0.5; P(ctx,cx0-1,300,3,2,'#ff7a5a'); ctx.globalAlpha=1;
  // 车头灯柱
  const beam=ctx.createLinearGradient(cx0+150,288,370,268);
  beam.addColorStop(0,'rgba(255,240,190,0.18)'); beam.addColorStop(1,'rgba(255,240,190,0)');
  ctx.fillStyle=beam;
  ctx.beginPath(); ctx.moveTo(cx0+146,288); ctx.lineTo(cx0+154,286); ctx.lineTo(378,282); ctx.lineTo(352,306); ctx.closePath(); ctx.fill();
  // 下车走过去的两个人
  if(C.walkK!==undefined&&C.stage==='walk'){
    const k=C.walkK, ek=C.enterK||0;
    let px=204+(96)*k, wx=230+(96)*k;
    let fy=300-14*k, fs=0.88+0.12*k;
    let al=1;
    if(ek>0){ fy-=10*ek; fs*=1-0.20*ek; al=1-ek; px+=8*ek; wx+=8*ek; }
    l8CineFig(px,fy,fs,0,t*7,al);
    l8CineFig(wx,fy+2,fs*0.95,1,t*7+1.6,al);
    // 两人的影子
    ctx.globalAlpha=0.28*al; ctx.fillStyle='#000';
    ctx.beginPath(); ctx.ellipse(px,fy+1,11*fs,3*fs,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(wx,fy+3,10*fs,3*fs,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  ctx.restore();
  // 车前盖（停车以后淡出）
  if(C.hood>0.01){
    ctx.globalAlpha=C.hood;
    const hg=ctx.createLinearGradient(0,300,0,VH);
    hg.addColorStop(0,'#8c1620'); hg.addColorStop(1,'#5a0c12');
    ctx.fillStyle=hg;
    ctx.beginPath(); ctx.moveTo(70,306); ctx.lineTo(570,306); ctx.lineTo(640,VH); ctx.lineTo(0,VH); ctx.closePath(); ctx.fill();
    P(ctx,70,304,500,3,'#c92f3a');
    ctx.globalAlpha=1;
  }
  // 暗角
  const vg=ctx.createRadialGradient(VW/2,VH/2,VH*0.34,VW/2,VH/2,VH*0.82);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,0.55)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
}

/* ---------- 过场氛围层：手电薄雾、开关火花、爆箱尘浪、门口冷光 ---------- */
function l8CineAtmosDraw(C){
  const B=L8S;
  if(!C) return;
  const t=GAME.time;
  // 摸黑段：两支手电的光锥薄雾和光里的浮尘
  if(!B.lightsOn&&(C.stage==='enter'||C.stage==='light')){
    const casters=[{x:player.x,y:player.y-14,a:player.facing}];
    if(B.pete.visible) casters.push({
      x:B.pete.x,y:B.pete.y-16,
      a:C.stage==='light'?Math.atan2(player.y-B.pete.y,player.x-B.pete.x):-Math.PI/2,
    });
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(const c of casters){
      ctx.save(); ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
      ctx.beginPath(); ctx.moveTo(c.x,c.y);
      ctx.arc(c.x,c.y,158,c.a-0.42,c.a+0.42); ctx.closePath();
      const g=ctx.createRadialGradient(c.x,c.y,10,c.x,c.y,158);
      g.addColorStop(0,'rgba(255,238,196,0.10)');
      g.addColorStop(0.55,'rgba(255,234,186,0.05)');
      g.addColorStop(1,'rgba(255,230,180,0)');
      ctx.fillStyle=g; ctx.fill();
      for(let i=0;i<15;i++){
        const d=24+((i*41+C.st*20)%120);
        const lat=Math.sin(i*2.7+C.st*(0.45+(i%3)*0.12))*(d*0.19);
        const px=c.x+Math.cos(c.a)*d+Math.cos(c.a+Math.PI/2)*lat;
        const py=c.y+Math.sin(c.a)*d+Math.sin(c.a+Math.PI/2)*lat;
        ctx.globalAlpha=0.28*(1-d/158);
        ctx.fillStyle='#ffe9bc';
        ctx.fillRect(px,py,1,1);
      }
      ctx.globalAlpha=1;
      ctx.restore();
    }
    ctx.restore();
  }
  // 灯开关合闸的电弧
  if(C.stage==='light'&&C.sparkT!==undefined&&C.sparkT<0.55){
    const k=1-C.sparkT/0.55;
    const sx=1400-cam.x, sy=1714-cam.y;
    ctx.save(); ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(sx,sy,1,sx,sy,34);
    g.addColorStop(0,'rgba(255,250,214,'+(0.85*k)+')');
    g.addColorStop(1,'rgba(255,232,150,0)');
    ctx.fillStyle=g; ctx.fillRect(sx-34,sy-34,68,68);
    ctx.strokeStyle='rgba(255,246,200,'+(0.9*k)+')'; ctx.lineWidth=1;
    for(let i=0;i<6;i++){
      const a=i/6*6.283+C.sparkT*7;
      const r1=6+16*k, r2=10+30*k;
      ctx.beginPath();
      ctx.moveTo(sx+Math.cos(a)*r1,sy+Math.sin(a)*r1*0.7);
      ctx.lineTo(sx+Math.cos(a+0.45)*r2,sy+Math.sin(a+0.45)*r2*0.7);
      ctx.lineTo(sx+Math.cos(a+0.2)*(r2+7),sy+Math.sin(a+0.2)*(r2+7)*0.7);
      ctx.stroke();
    }
    ctx.restore();
  }
  // 纸箱爆开：冲击尘浪、残留尘雾、飞散的木片
  if(C.stage==='burst'||C.stage==='recoil'){
    const tt=C.stage==='burst'?(C.burstT||0):(1.6+(C.recoilT||0));
    ctx.save(); ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
    const dk=clamp(tt/0.9,0,1);
    if(dk<1){
      const R=34+140*dk;
      ctx.globalAlpha=0.22*(1-dk);
      ctx.strokeStyle='#c9b18a'; ctx.lineWidth=2+(1-dk)*5;
      ctx.beginPath(); ctx.ellipse(L8_PILE.x,L8_PILE.y+28,R,R*0.52,0,0,6.283); ctx.stroke();
      ctx.globalAlpha=0.05*(1-dk);
      ctx.fillStyle='#b8a17c';
      ctx.beginPath(); ctx.ellipse(L8_PILE.x,L8_PILE.y+28,R*0.82,R*0.4,0,0,6.283); ctx.fill();
    }
    const fa=clamp(1-tt/2.6,0,1);
    if(fa>0){
      for(let i=0;i<7;i++){
        const a=i/7*6.283;
        const rr=20+34*clamp(tt/1.2,0,1);
        const x=L8_PILE.x+Math.cos(a)*rr, y=L8_PILE.y+22+Math.sin(a)*rr*0.5;
        ctx.globalAlpha=fa*0.07;
        ctx.fillStyle='#bfa987';
        ctx.beginPath(); ctx.ellipse(x,y,17+7*Math.sin(i),8+3*Math.cos(i*2),0,0,6.283); ctx.fill();
      }
    }
    if(C.debris){
      for(const d of C.debris){
        const k=clamp(tt/0.55,0,1);
        const ease=1-Math.pow(1-k,2.4);
        const life=clamp(1-(tt-0.9)/0.7,0,1);
        if(life<=0) continue;
        const x=d.x+d.vx*ease*0.55, y=d.y+d.vy*ease*0.45;
        ctx.save(); ctx.translate(x,y); ctx.rotate(d.rot+d.spin*ease);
        ctx.globalAlpha=0.9*life; P(ctx,-d.w/2,-d.h/2,d.w,d.h,d.col);
        ctx.globalAlpha=0.3*life; P(ctx,-d.w/2,-d.h/2,d.w,1,'#c8a878');
        ctx.restore();
      }
    }
    ctx.globalAlpha=1; ctx.restore();
  }
  // 出门：门口冷光里飘的尘
  if(C.stage==='exit'){
    ctx.save(); ctx.globalCompositeOperation='lighter';
    const dx=L8_DOOR.x-cam.x, dy=L8_DOOR.y-cam.y;
    for(let i=0;i<14;i++){
      const px=dx+Math.sin(i*2.9+t*0.5)*46;
      const py=dy-6+Math.cos(i*1.7+t*0.35)*34;
      ctx.globalAlpha=0.18;
      ctx.fillStyle='#d8e6ff';
      ctx.fillRect(px,py,1,1);
    }
    ctx.restore();
  }
}
/* ---------- 仓库内部（世界视角） ---------- */
function l8CineWorldDraw(){
  worldRender();
  l8CineAtmosDraw(L8S.cine);
  drawVignette();
  drawFog();
  P(ctx,0,0,VW,22,'#040407'); P(ctx,0,VH-22,VW,22,'#040407');
  ctx.globalAlpha=0.25; ctx.fillStyle='#000';
  ctx.fillRect(0,22,VW,6); ctx.fillRect(0,VH-28,VW,6);
  ctx.globalAlpha=1;
}
function l8CineCaption(){
  const B=L8S, C=B.cine;
  if(!C) return '';
  return L8_CINE_CAP[C.stage]||'第七仓库 · 内部';
}
function l8PeteCineWorldFX(){
  const P=L8S.peteDeath;
  if(!P||!P.saw) return;
  const s=P.saw;
  ctx.save();
  ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  ctx.globalAlpha=0.35; ctx.fillStyle='#c8ccd4';
  ctx.beginPath(); ctx.arc(s.x,s.y,16,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  l8DrawSawAt(s.x,s.y,s.rot,1.1);
  ctx.restore();
}
function l8CineUI(){
  const B=L8S, C=B.cine;
  if(!C) return;
  // 跳过按钮
  uiRects.push({id:'cineSkipBtn',x:VW-96,y:12,w:84,h:18});
  ctx.globalAlpha=0.7; ctx.fillStyle='#0b0c12'; ctx.fillRect(VW-96,12,84,18);
  ctx.globalAlpha=0.9; ctx.strokeStyle='#5c5662'; ctx.lineWidth=1;
  ctx.strokeRect(VW-95.5,12.5,83,17);
  ctx.globalAlpha=0.9; ctx.fillStyle='#cfc8b4'; ctx.font='9px '+FONT; ctx.textAlign='center';
  ctx.fillText('跳过本段 »',VW-54,24); ctx.textAlign='left'; ctx.globalAlpha=1;
  // 章节字幕
  ctx.globalAlpha=0.55; ctx.font='8px '+FONT; ctx.fillStyle='#e8dcc0';
  ctx.fillText(l8CineCaption(),18,24); ctx.globalAlpha=1;
  l8TalkDraw();
  if(C.stage==='walk'&&!B.talk&&C.st<1.4){
    ctx.globalAlpha=0.5; ctx.font='9px '+FONT; ctx.fillStyle='#cfc8b4'; ctx.textAlign='center';
    ctx.fillText('点击 / 空格 继续',VW/2,VH-32); ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}
function l8GrowCineFX(C){
  const B=L8S, b=B.boss;
  const t=C.st;
  ctx.save();
  ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  for(const [st,side] of [[0.5,-1],[1.18,1]]){
    const k=clamp((t-st)/0.62,0,1);
    if(k<=0||k>=1) continue;
    const bx=b.x+side*10, by=b.y-112;
    ctx.globalAlpha=(1-k)*0.32;
    ctx.strokeStyle='#cfe08a'; ctx.lineWidth=2+2*(1-k);
    ctx.beginPath(); ctx.arc(bx,by,8+k*40,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=(1-k)*0.18;
    ctx.strokeStyle='#8a2020'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(bx,by,4+k*26,0,Math.PI*2); ctx.stroke();
  }
  // 破颈时甩出来的碎叶和血点
  for(let i=0;i<26;i++){
    const side=(i%2)?1:-1;
    const k=t-(side<0?0.5:1.18);
    if(k<0||k>1.1) continue;
    const a=(i*2.399)%6.283;
    const sp=64+((i*37)%88);
    const px=b.x+side*10+Math.cos(a)*sp*k;
    const py=b.y-112+Math.sin(a)*sp*k-42*k+230*k*k;
    ctx.globalAlpha=clamp(1.1-k,0,1)*0.9;
    ctx.fillStyle=i%3===0?'#8a2020':(i%3===1?'#5c7a2e':'#8a9a4a');
    const sz=i%4===0?4:3;
    ctx.fillRect(px-sz/2,py-sz/2,sz,sz);
  }
  ctx.globalAlpha=1;
  ctx.restore();
}
function l8GrowCineDraw(C){
  const B=L8S;
  const zoom=C.zoom||1;
  ctx.save();
  if(zoom>1.001){
    ctx.translate(VW/2,VH/2);
    ctx.scale(zoom,zoom);
    ctx.translate(-VW/2,-VH/2);
  }
  worldRender();
  drawVignette();
  drawFog();
  l8GrowCineFX(C);
  ctx.restore();
  P(ctx,0,0,VW,22,'#040407'); P(ctx,0,VH-22,VW,22,'#040407');
  ctx.globalAlpha=0.25; ctx.fillStyle='#000';
  ctx.fillRect(0,22,VW,6); ctx.fillRect(0,VH-28,VW,6);
  ctx.globalAlpha=1;
  const vg=ctx.createRadialGradient(VW/2,VH/2,VH*0.26,VW/2,VH/2,VH*0.9);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(4,3,5,0.52)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
  // 过场里引擎不画横幅，这里补一份
  if(C.roar&&B.bannerT>0&&B.banner){
    const a=clamp(Math.min(B.bannerT,1.2),0,1);
    ctx.globalAlpha=a; ctx.textAlign='center';
    ctx.font='bold 24px '+FONT;
    ctx.fillStyle='rgba(8,8,12,0.6)'; ctx.fillText(B.banner,VW/2+2,96);
    ctx.fillStyle='#ffe27a'; ctx.fillText(B.banner,VW/2,94);
    if(B.bannerSub){
      ctx.font='11px '+FONT; ctx.fillStyle='#d8c8a0';
      ctx.fillText(B.bannerSub,VW/2,112);
    }
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}
function l8CineDraw(){
  const C=L8S.cine;
  if(!C) return;
  if(C.stage==='drive') l8CineDriveDraw();
  else if(C.stage==='grow') l8GrowCineDraw(C);
  else if(C.stage==='arrive'||C.stage==='walk') l8CineExteriorDraw(C);
  else if(C.stage==='pete'&&C.close>0) l8PeteCloseDraw();
  else {
    l8CineWorldDraw(C);
    if(C.stage==='pete') l8PeteCineWorldFX();
  }
  if(C.white>0){ ctx.fillStyle='rgba(255,252,238,'+clamp(C.white,0,1)+')'; ctx.fillRect(0,0,VW,VH); }
  if(C.dip>0){ ctx.fillStyle='rgba(3,3,6,'+clamp(C.dip,0,1)+')'; ctx.fillRect(0,0,VW,VH); }
  l8CineUI(C);
}

/* ==================== Boss：戴森 ==================== */
function l8BossScale(b){ return b.phase>1?3:1; }
function l8VineStroke(x0,y0,x1,y1,seed,w,col){
  ctx.strokeStyle=col; ctx.lineWidth=w; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(x0,y0);
  const n=8;
  for(let i=1;i<=n;i++){
    const t=i/n;
    ctx.lineTo(lerp(x0,x1,t)+Math.sin(t*6.28+seed)*8,lerp(y0,y1,t)+Math.cos(t*3.14+seed)*5);
  }
  ctx.stroke(); ctx.lineCap='butt';
}
function l8Leaf(x,y,ang,col,dead){
  ctx.save(); ctx.translate(x,y); ctx.rotate(ang);
  P(ctx,-4,-2,8,4,col); P(ctx,2,-3,4,3,col); P(ctx,-5,-1,3,1,dead?'#3a2c1c':'#6b5a2e');
  ctx.restore();
}
/* 从脖子里钻出来的两根花茎：起点在躯干里，向外上方拱出去 */
function l8StalkPt(x0,y0,x1,y1,t){
  const cx=(x0+x1)*0.5, cy=(y0+y1)*0.5-8;
  const u=1-t;
  return {x:u*u*x0+2*u*t*cx+t*t*x1, y:u*u*y0+2*u*t*cy+t*t*y1};
}
function l8DrawStalk(x0,y0,x1,y1,t,dead,fade){
  if(t<=0.02) return;
  const colD=dead?'#2e2416':'#243414';
  const col=dead?'#5a4a2c':'#3f5a2a';
  const colL=dead?'#7a6438':'#7fa04a';
  const N=10, upto=Math.max(1,Math.round(N*t));
  ctx.save();
  ctx.globalAlpha=fade;
  ctx.lineCap='round'; ctx.lineJoin='round';
  for(const [stroke,w,off] of [[colD,11,0],[col,7.5,0],[colL,2.2,-1.5]]){
    ctx.strokeStyle=stroke; ctx.lineWidth=w;
    for(let i=0;i<upto;i++){
      const a=l8StalkPt(x0,y0,x1,y1,i/N);
      const bb=l8StalkPt(x0,y0,x1,y1,Math.min(t,(i+1)/N));
      ctx.beginPath(); ctx.moveTo(a.x+off,a.y+off); ctx.lineTo(bb.x+off,bb.y+off); ctx.stroke();
    }
  }
  ctx.restore();
}
function l8PlantHead(img,sx,sy,sw,sh,px,py,scale,alpha,flip){
  if(alpha<=0.01||scale<=0.02) return;
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.translate(px,py);
  if(flip) ctx.scale(-1,1);
  ctx.scale(scale,scale);
  ctx.drawImage(img,sx,sy,sw,sh,-sw/2,-sh,sw,sh);
  ctx.restore();
}
function l8DrawPlantHeads(b){
  const x=b.x,y=b.y;
  const dead=b.wither>0.5;
  const fade=clamp(1-(b.wither-0.42)/0.4,0,1);
  if(fade<=0.01) return;
  const gA=clamp(b.growA==null?1:b.growA,0,1);
  const gB=clamp(b.growB==null?1:b.growB,0,1);
  const swayK=dead?0.25:1;
  const swayA=Math.sin(GAME.time*2.2)*2*swayK*gA;
  const swayB=Math.sin(GAME.time*1.73+1.2)*2*swayK*gB;
  // 脖子上的破口：植物从这里撑出来
  const wg=Math.max(gA,gB);
  if(wg>0.02){
    const wa=fade*clamp(wg*2.2,0,1);
    ctx.save();
    ctx.globalAlpha=wa;
    ctx.fillStyle=dead?'#2a1a12':'#3a0c0c';
    ctx.beginPath(); ctx.ellipse(x,y-112,28,11,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=dead?'#4a3020':'#6e1616';
    ctx.beginPath(); ctx.ellipse(x,y-112,19,7,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=dead?'#5a3c26':'#8a2020';
    ctx.beginPath(); ctx.ellipse(x-5,y-114,8,3,0,0,Math.PI*2); ctx.fill();
    // 撑裂的肉刺
    ctx.fillStyle=dead?'#6b5a2e':'#7a2020';
    for(let i=0;i<9;i++){
      const s=i/8-0.5;
      ctx.fillRect(x+s*50-1,y-116-Math.abs(s)*3,2,5+Math.abs(s)*3);
    }
    ctx.globalAlpha=fade*clamp((wg-0.1)/0.4,0,1);
    for(let i=0;i<7;i++){
      const a=-Math.PI/2+(i-3)*0.46;
      l8Leaf(x+Math.cos(a)*17,y-114+Math.sin(a)*10,a,dead?'#5a4526':'#5c7a2e',dead);
    }
    ctx.restore();
  }
  // 两根茎 + 两个脑袋（左：豌豆射手，右：食人花）
  const LB={x0:x-6,y0:y-108,x1:x-52,y1:y-142};
  const RB={x0:x+6,y0:y-108,x1:x+54,y1:y-140};
  const ea=gA*gA*(3-2*gA), eb=gB*gB*(3-2*gB);
  l8DrawStalk(LB.x0,LB.y0,LB.x1,LB.y1,ea,dead,fade);
  l8DrawStalk(RB.x0,RB.y0,RB.x1,RB.y1,eb,dead,fade);
  const appearA=clamp((gA-0.42)/0.34,0,1);
  if(appearA>0.01){
    const av=appearA*appearA*(3-2*appearA);
    const over=Math.max(0,Math.sin(clamp((gA-0.62)/0.38,0,1)*Math.PI))*0.16;
    const tip=l8StalkPt(LB.x0,LB.y0,LB.x1,LB.y1,ea);
    const sd=player.x<b.x?2:3;
    l8PlantHead(ART.shooter[sd][((GAME.time*3)|0)%4],0,0,32,31,
      tip.x+swayA,tip.y+3,(0.35+0.65*av+over)*1.32,av*fade,false);
  }
  const appearB=clamp((gB-0.42)/0.34,0,1);
  if(appearB>0.01){
    const av=appearB*appearB*(3-2*appearB);
    const over=Math.max(0,Math.sin(clamp((gB-0.62)/0.38,0,1)*Math.PI))*0.16;
    const tip=l8StalkPt(RB.x0,RB.y0,RB.x1,RB.y1,eb);
    const open=b.state==='chompWind'||b.state==='bite';
    const img=open?ART.chomper.open[0]:ART.chomper.walk[((GAME.time*4)|0)%4];
    l8PlantHead(img,0,0,40,34,tip.x+swayB,tip.y+3,
      (0.35+0.65*av+over)*1.22,av*fade,player.x<b.x);
  }
}
function l8DrawVines(b){
  const x=b.x,y=b.y;
  const dead=b.wither>0.5;
  const cols=dead?['#5a4a2c','#4a3a22','#6b5a2e','#3f3220']:['#3f5a2a','#4c6a30','#6b5a2e','#594a2c'];
  for(let i=0;i<7;i++){
    const sy=y-16-i*17;
    l8VineStroke(x-58+i*3,sy,x+58-i*4,sy-14,100+i*7,3+(i%2),cols[i%4]);
  }
  for(let i=0;i<14;i++){
    const a=i*2.399;
    const rx=Math.cos(a)*(42+(i%3)*10);
    const ry=y-30-((i*17)%118);
    l8Leaf(x+rx,ry,a,dead?'#5a4526':(i%3?'#6b5a2e':'#8a6a34'),dead);
  }
  // 身体里钻出来的根须
  ctx.globalAlpha=0.9;
  for(let i=0;i<5;i++){
    const ang=Math.PI*0.2+i*0.16;
    l8VineStroke(x-6+i*3,y-150,x-50+i*20,y-10,200+i*11,2,cols[i%2]);
  }
  ctx.globalAlpha=1;
}
function l8DrawBoss(){
  const B=L8S, b=B.boss;
  if(!b||!b.visible||b.state==='hidden') return;
  const s=l8BossScale(b);
  const dying=(b.state==='dying'||b.state==='corpse');
  const x=b.x, y=b.y-(b.state==='jump'?(b.jumpZ||0):0);
  const dir=b.dir|0, frame=b.frame|0;
  let arm=0;
  if(b.state==='windup'||b.state==='jumpWind'||b.state==='chompWind'||b.state==='sawWind') arm=1;
  else if(b.state==='active'||b.state==='slam'||b.state==='bite') arm=2;
  shadow(b.x,b.y-2,16*s);
  ctx.save();
  if(dying){
    const k=clamp(b.dyingT/1.2,0,1);
    const e=k*k*(3-2*k);
    ctx.translate(x,y); ctx.rotate(-e*Math.PI/2); ctx.translate(-x,-y);
  }
  if(b.state==='transform'||b.state==='transform3') ctx.globalAlpha=0.5+0.5*Math.sin(GAME.time*26);
  else if(dying) ctx.globalAlpha=1-0.18*b.wither;
  ctx.drawImage(ART.dyson[dir][frame][arm],Math.round(x-24*s),Math.round(y-64*s),48*s,64*s);
  ctx.globalAlpha=1;
  // 手里的电锯
  if(!b.sawThrown&&!dying){
    ctx.save(); ctx.translate(Math.round(x),Math.round(y-30*s));
    const ang=b.facing+(arm===1?-0.9:arm===2?0.9:0);
    ctx.rotate(ang);
    const sx=s>1?10:6, sy=s>1?-12:-7, sw=s>1?42:24, sh=s>1?24:14;
    ctx.drawImage(ART.saw,sx,sy,sw,sh);
    if(b.phase>1){
      // 藤蔓缠满电锯
      ctx.strokeStyle='#4c6a30'; ctx.lineWidth=s>1?2:1;
      ctx.beginPath(); ctx.moveTo(sx+sw*0.08,sy+sh*0.12);
      ctx.bezierCurveTo(sx+sw*0.35,sy+sh*0.95,sx+sw*0.68,sy+sh*0.05,sx+sw*0.95,sy+sh*0.8);
      ctx.stroke();
      ctx.strokeStyle='#8a9a4a';
      ctx.beginPath(); ctx.moveTo(sx+sw*0.05,sy+sh*0.85);
      ctx.bezierCurveTo(sx+sw*0.4,sy+sh*0.1,sx+sw*0.62,sy+sh*0.95,sx+sw*0.9,sy+sh*0.2);
      ctx.stroke();
      ctx.fillStyle='#6fbf3f';
      for(const p of [[0.22,0.28],[0.55,0.72],[0.78,0.26]])
        ctx.fillRect(sx+sw*p[0],sy+sh*p[1],s>1?4:2,s>1?3:2);
    }
    ctx.globalAlpha=1; ctx.restore();
  }
  if(b.phase>1&&b.wither<0.98){
    l8DrawVines(b);
    l8DrawPlantHeads(b);
  }
  // 三阶段藤蔓护盾
  if(b.shieldT>0){
    const r=94+Math.sin(GAME.time*6)*3;
    ctx.globalAlpha=0.16; ctx.fillStyle='#6fbf3f';
    ctx.beginPath(); ctx.arc(x,y-84,r,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.7; ctx.strokeStyle='#a8e06a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(x,y-84,r,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=0.35; ctx.strokeStyle='#4c6a30'; ctx.lineWidth=1;
    for(let i=0;i<7;i++){
      const a=i/7*6.283+GAME.time*0.4;
      ctx.beginPath(); ctx.moveTo(x-Math.cos(a)*r*0.2,y-84-Math.sin(a)*r*0.2);
      ctx.lineTo(x-Math.cos(a)*r,y-84-Math.sin(a)*r); ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  if(b.hitFlash>0){
    ctx.globalAlpha=clamp(b.hitFlash/0.16,0,1)*0.65;
    ctx.globalCompositeOperation='lighter';
    ctx.drawImage(ART.dyson[dir][frame][arm],Math.round(x-24*s),Math.round(y-64*s),48*s,64*s);
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
  }
  // 跳砸的半空投影
  if(b.state==='jump'&&b.jumpZ>0){
    ctx.globalAlpha=0.25; ctx.fillStyle='#000';
    ctx.beginPath(); ctx.ellipse(b.x,b.y,26,9,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  ctx.restore();
}

/* ---------- Boss AI ---------- */
function l8BossMove(b,dx,dy){
  if(dx){ const nx=b.x+dx; if(!l8BossBlocked(b,nx,b.y)) b.x=nx; }
  if(dy){ const ny=b.y+dy; if(!l8BossBlocked(b,b.x,ny)) b.y=ny; }
}
function l8BossBlocked(b,x,y){
  const hw=b.box.w/2;
  const x0=((x-hw)/32)|0, x1=((x+hw-0.01)/32)|0;
  const y0=((y-b.box.h)/32)|0, y1=((y-0.01)/32)|0;
  let hit=false;
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    const t=l8Tile(tx,ty);
    if(t===L8_T.CR){ l8BreakCrate(tx,ty); continue; }
    if(L8SOLID.includes(t)) hit=true;
  }
  return hit;
}
// 只做判定、不砸箱：给跳跃落点用
function l8BossSpotFree(b,x,y){
  const hw=b.box.w/2;
  const x0=((x-hw)/32)|0, x1=((x+hw-0.01)/32)|0;
  const y0=((y-b.box.h)/32)|0, y1=((y-0.01)/32)|0;
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){
    const t=l8Tile(tx,ty);
    if(t!==L8_T.CR&&L8SOLID.includes(t)) return false;
  }
  return true;
}
function l8BossLanding(b,x,y){
  if(l8BossSpotFree(b,x,y)) return {x,y};
  for(let r=32;r<=96;r+=32){
    for(let i=0;i<8;i++){
      const a=i/8*6.283;
      const px=x+Math.cos(a)*r, py=y+Math.sin(a)*r;
      if(l8BossSpotFree(b,px,py)) return {x:px,y:py};
    }
  }
  return {x:b.x,y:b.y};
}
function l8BreakCratesUnder(b){
  const hw=b.box.w/2;
  const x0=((b.x-hw)/32)|0, x1=((b.x+hw-0.01)/32)|0;
  const y0=((b.y-b.box.h)/32)|0, y1=((b.y-0.01)/32)|0;
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++) if(l8Tile(tx,ty)===L8_T.CR) l8BreakCrate(tx,ty);
}
function l8BreakCrate(tx,ty){
  if(l8Tile(tx,ty)!==L8_T.CR) return;
  l8Set(tx,ty,L8_T.FL);
  L8S.breaks.push({x:tx*32+16,y:ty*32+16,seed:(Math.random()*1e9)|0});
  L8S.crateBreaks++;
  l8MapDirty=true; L8S.mapT=0.08;
  const cx=tx*32+16, cy=ty*32+18;
  // 三股粒子：往外炸的木片 + 慢慢飘的灰 + 闪一下的亮屑
  spawnParticles(cx,cy,{n:18,cols:['#a8865a','#8a6c44','#c8aa7a','#6a5030','#d8c9a2'],spd:150,life:0.85,size:3,grav:260,up:70});
  spawnParticles(cx,cy-2,{n:12,cols:['#b9a888','#8f8069','#6a5f52'],spd:32,life:1.15,size:3,grav:-16});
  spawnParticles(cx,cy,{n:5,cols:['#e8dcc0','#d8c9a2'],spd:210,life:0.55,size:4,grav:220,up:80});
  L8S.crateFx.push({x:cx,y:cy,t:0});
  GAME.shake=Math.max(GAME.shake,2.4);
  sfx('woodcrack',{vol:0.85});
  // 每个纸箱里两个止疼药
  for(let i=0;i<2;i++){
    const p=l8DropPos(tx*32+16,ty*32+16);
    items.push({type:'pain',x:p.x,y:p.y,active:true,respawnT:0,phase:Math.random()*6.28,once:true});
  }
}
function l8BossTransform(p){
  const B=L8S, b=B.boss;
  if(p===2){ l8StartGrow(); return; }
  b.phase=p; b.state='transform3'; b.stateT=0; b.transformT=1;
  b.shieldT=0; b.shielded=false; b.sawThrown=false;
  // 可能是在跳跃半空里被打进三阶段的，先把身体落到能站的位置
  if(!l8BossSpotFree(b,b.x,b.y)){ const p2=l8BossLanding(b,b.x,b.y); b.x=p2.x; b.y=p2.y; }
  GAME.shake=11; sfx('roar',{vol:1}); sfx('screech',{vol:0.8});
  spawnParticles(b.x,b.y-60,{n:28,cols:['#4c6a30','#6b5a2e','#8a2020','#3f5a2a'],spd:130,life:0.9,size:3,grav:120});
  B.banner='第 三 阶 段'; B.bannerT=2.6;
  B.bannerSub='藤蔓缠住了电锯';
  l8Say('戴森把整棵枯树裹在了身上！',2.6);
  b.sawFirst=true;
}
/* ---------- 二阶段：植物的脑袋从脖子里钻出来 ---------- */
function l8StartGrow(){
  const B=L8S, b=B.boss, C={stage:'grow',st:0,dip:0.9,white:0,zoom:1.72,popA:false,popB:false,roar:false};
  b.phase=2; b.state='grow'; b.stateT=0; b.transformT=0;
  b.growA=0; b.growB=0; b.jumpZ=0; b.hitFlash=0;
  b.box.w=64; b.box.h=20;
  // 半空里被打进二阶段时，先让它落回能站的地面
  if(!l8BossSpotFree(b,b.x,b.y)){ const p=l8BossLanding(b,b.x,b.y); b.x=p.x; b.y=p.y; }
  b.shieldT=0; b.shielded=false; b.sawThrown=false;
  b.facing=Math.atan2(player.y-b.y,player.x-b.x); b.dir=dirIndex(b.facing);
  B.saws.length=0; peas.length=0;
  B.cine=C; B.stage='grow'; B.st=0;
  B.iframe=1.2; B.talk=null;
  B.banner=''; B.bannerT=0;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  flashMsg=''; flashT=0;
  cam.x=Math.round(clamp(b.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp((b.y-150)-VH/2,0,MH*32-VH));
  sfx('rumble',{vol:0.6});
}
function l8GrowBurst(side){
  const B=L8S, b=B.boss;
  const bx=b.x+side*10, by=b.y-112;
  B.cine.white=0.22; GAME.shake=9;
  sfx('splat',{vol:1}); sfx('woodcrack',{vol:0.7});
  spawnParticles(bx,by,{n:20,cols:['#6e1616','#8a2020','#4c6a30','#8a9a4a','#3f5a2a'],spd:130,life:1.0,size:3,grav:220});
}
function l8GrowCineUpdate(dt){
  const B=L8S, C=B.cine, b=B.boss;
  if(!C) return;
  C.st+=dt; B.st=C.st;
  l8TalkUpdate(dt);
  C.dip=Math.max(0,C.dip-dt*2.2);
  C.white=Math.max(0,C.white-dt*1.6);
  if(B.bannerT>0) B.bannerT=Math.max(0,B.bannerT-dt);
  const t=C.st;
  b.state='grow'; b.stateT=t; b.jumpZ=0;
  // 第一根：豌豆射手的脑袋
  b.growA=clamp((t-0.5)/0.62,0,1);
  if(t>0.5&&!C.popA){ C.popA=true; l8GrowBurst(-1); }
  // 第二根：食人花的脑袋
  b.growB=clamp((t-1.18)/0.62,0,1);
  if(t>1.18&&!C.popB){ C.popB=true; l8GrowBurst(1); }
  if(t>1.85&&!C.roar){
    C.roar=true;
    GAME.shake=10; sfx('roar',{vol:1}); sfx('screech',{vol:0.8});
    B.banner='第 二 阶 段'; B.bannerT=3.2;
    B.bannerSub='三个脑袋，从脖子里钻了出来';
    spawnParticles(b.x,b.y-130,{n:24,cols:['#4c6a30','#6b5a2e','#8a9a4a','#8a2020'],spd:150,life:0.9,size:3,grav:140});
  }
  // 镜头：脖子特写 → 拉远到三个脑袋
  const pull=clamp((t-1.7)/1.5,0,1);
  const pe=pull*pull*(3-2*pull);
  C.zoom=lerp(1.72,1.0,pe);
  cam.x=Math.round(clamp(b.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp((b.y-150)-VH/2,0,MH*32-VH));
  if(t>3.35) C.dip=clamp((t-3.35)/0.35,0,1);
  if(t>3.72) l8EndGrow();
}
function l8EndGrow(){
  const B=L8S, b=B.boss, C=B.cine;
  if(!C||C.stage!=='grow') return;
  if(C.roar){ B.banner=''; B.bannerT=0; B.bannerSub=''; }
  B.cine=null; B.fight=true;
  b.growA=1; b.growB=1;
  b.state='chase'; b.stateT=0; b.transformT=0;
  b.jumpCd=4.5; b.chompCd=4; b.peaCd=2;
  b.facing=Math.atan2(player.y-b.y,player.x-b.x); b.dir=dirIndex(b.facing);
  GAME.state='PLAY';
  GAME.fade=0.95; GAME.fadeTarget=0; GAME.shake=0;
  B.iframe=Math.max(B.iframe,1.2); B.hintT=0;
  sfx('giantstep',{vol:0.7});
}
function l8SpitPeas(b){
  // 从左肩上那颗豌豆脑袋的炮口吐出来
  const dir=player.x<b.x?-1:1;
  const hx=b.x-52+dir*12, hy=b.y-152;
  const base=Math.atan2((player.y-24)-hy,player.x-hx);
  for(let i=0;i<3;i++){
    const a=base+(i-1)*0.17;
    peas.push({x:hx+Math.cos(a)*22,y:hy+Math.sin(a)*22,vx:Math.cos(a)*170,vy:Math.sin(a)*170,life:4,spin:0});
  }
  sfx('pea',{vol:0.9});
  l8Pop('噗',hx,hy-16,'#8fd45a',false);
}
function l8ThrowSaw(b){
  const B=L8S;
  if(b.phase===3&&b.sawFirst&&!B.peteDead){
    b.sawFirst=false;
    l8StartPeteDeath();
    return;
  }
  const hand=l8SawHand(b);
  const ang=Math.atan2((player.y-16)-hand.y,player.x-hand.x);
  B.saws.push({x:hand.x,y:hand.y,vx:Math.cos(ang)*520,vy:Math.sin(ang)*520,rot:ang,spin:18});
  sfx('throw',{vol:0.9}); sfx('rev',{vol:0.7});
  l8Say('电锯飞过来了！',1.1);
}
function l8BossUpdate(dt){
  const B=L8S, b=B.boss;
  if(!b||!b.visible) return;
  if(b.dead){
    if(b.state==='dying'){
      b.dyingT+=dt;
      b.wither=clamp((b.dyingT-0.3)/1.5,0,1);
      if(!b.hatDropped&&b.dyingT>1.8){
        b.hatDropped=true;
        const hp=l8DropPos(b.x+8,b.y-2);
        B.hat={x:hp.x,y:hp.y,phase:Math.random()*6.28};
        sfx('panclink',{vol:0.7});
        l8Say('安全帽掉在血泊边上',2.0);
      }
      if(b.dyingT>2.6) b.state='corpse';
    }
    return;
  }
  b.animT+=dt; b.frame=((b.animT*4)|0)%4;
  if(b.hitFlash>0) b.hitFlash-=dt;
  if(b.jumpCd>0) b.jumpCd-=dt;
  if(b.peaCd>0) b.peaCd-=dt;
  if(b.chompCd>0) b.chompCd-=dt;
  if(b.sawCd>0) b.sawCd-=dt;
  if(b.sawRest>0) b.sawRest-=dt;
  // 飞出去的电锯撞墙消失后，戴森手里那把要重新出现
  if(b.sawThrown&&b.sawRest<=0&&B.saws.length===0) b.sawThrown=false;
  if(b.shieldT>0){
    b.shieldT-=dt;
    if(b.shieldT<=0){
      b.shielded=false;
      b.hp=Math.min(b.maxHp,b.hp+50);
      l8Pop('+50',b.x,b.y-120,'#8fd45a',true);
      sfx('heal',{vol:0.8});
    }
  }else if(b.shieldCd>0) b.shieldCd-=dt;
  if(b.transformT>0){
    b.stateT+=dt;
    const dur=b.phase===2?1.6:1.4;
    if(b.stateT>=dur){ b.transformT=0; b.state='chase'; b.stateT=0; b.facing=Math.atan2(player.y-b.y,player.x-b.x); }
    return;
  }
  const d=dist(b.x,b.y,player.x,player.y);
  const toPlayer=Math.atan2(player.y-b.y,player.x-b.x);
  if(b.state==='roar'){
    b.roarT-=dt;
    if(b.roarT<=0) b.state='chase';
    return;
  }
  if(b.state==='chase'){
    b.facing=toPlayer; b.dir=dirIndex(toPlayer);
    const spd=b.phase===1?67.2:84;
    if(d>44){
      const ox=b.x, oy=b.y;
      if((b.detourT||0)>0){
        // 撞在货架拐角时侧向绕一小段，免得贴着墙角原地抖
        b.detourT-=dt;
        const a=toPlayer+Math.PI/2*(b.detour||1);
        l8BossMove(b,Math.cos(a)*spd*dt,Math.sin(a)*spd*dt);
      }else{
        l8BossMove(b,Math.cos(toPlayer)*spd*dt,Math.sin(toPlayer)*spd*dt);
      }
      const moved=Math.abs(b.x-ox)+Math.abs(b.y-oy);
      if(moved<0.05) b.stuckT=(b.stuckT||0)+dt;
      else b.stuckT=0;
      if(b.stuckT>0.35){
        b.stuckT=0; b.detour=-(b.detour||1); b.detourT=0.5+Math.random()*0.4;
      }
      b.moving=moved>0.05;
      b.stepD=(b.stepD||0)+moved;
      if(b.stepD>54){ b.stepD=0; sfx(b.phase>1?'giantstep':'dysonstep',{vol:0.5}); GAME.shake=Math.max(GAME.shake,b.phase>1?2.5:1); }
    }else b.moving=false;
    if(b.phase>=3&&b.shieldCd<=0&&!b.shielded){
      b.shieldT=5; b.shieldCd=15; b.shielded=true;
      sfx('shield',{vol:0.9});
      l8Say('藤蔓护盾！这 5 秒打不动它',2.0);
      l8Pop('护盾',b.x,b.y-110,'#8fd45a',true);
    }
    if(b.phase>=3&&b.sawCd<=0&&b.sawRest<=0&&d>52){
      b.state='sawWind'; b.stateT=0.28; b.facing=toPlayer; b.sawCd=3.6;
      return;
    }
    if(b.phase>=2&&b.chompCd<=0&&d<116){
      b.state='chompWind'; b.stateT=2.0; b.facing=toPlayer;
      sfx('chomp_open',{vol:0.9}); l8Say('它在蓄力咬人——离开橙圈！',1.6);
      return;
    }
    if(b.phase>=2&&b.jumpCd<=0&&d>=92){
      b.state='jumpWind'; b.stateT=2.0; b.facing=toPlayer;
      b.jumpTarget=l8BossLanding(b,player.x,player.y); b.jumpFrom={x:b.x,y:b.y};
      sfx('charge',{vol:0.8}); l8Say('它要跳过来了——两秒！',1.6);
      return;
    }
    if(b.phase>=2&&b.peaCd<=0&&d>120){
      b.state='peatime'; b.stateT=0.4; b.facing=toPlayer;
      return;
    }
    if(d<44&&b.state==='chase'){ b.state='windup'; b.stateT=0.55; b.facing=toPlayer; sfx('rev',{vol:0.5}); }
  }
  else if(b.state==='windup'){
    b.stateT-=dt;
    if(b.stateT<=0){
      b.state='active'; b.stateT=0.22; sfx('slash',{vol:0.9});
      const h=l8BossCenter(b);
      // 二、三阶段的锯子挥在贴地高度：用脚底距离判定，不然永远够不到玩家
      const dmgD=b.phase>1?dist(player.x,player.y,b.x,b.y):dist(player.x,player.y-14,h.x,h.y);
      if(dmgD<66&&l8LineClear(player.x,player.y-14,h.x,h.y)) l8HurtPlayer(false,'saw');
    }
  }
  else if(b.state==='active'){
    b.stateT-=dt; if(b.stateT<=0){ b.state='recover'; b.stateT=0.42; }
  }
  else if(b.state==='recover'){
    b.stateT-=dt; if(b.stateT<=0) b.state='chase';
  }
  else if(b.state==='jumpWind'){
    b.stateT-=dt;
    b.facing=Math.atan2(b.jumpTarget.y-b.y,b.jumpTarget.x-b.x);
    b.dir=dirIndex(b.facing);
    if(b.stateT<=0){ b.state='jump'; b.stateT=0.42; b.jumpFrom={x:b.x,y:b.y}; sfx('giantstep',{vol:0.9}); }
  }
  else if(b.state==='jump'){
    b.stateT-=dt;
    const k=1-clamp(b.stateT/0.42,0,1);
    b.x=lerp(b.jumpFrom.x,b.jumpTarget.x,k);
    b.y=lerp(b.jumpFrom.y,b.jumpTarget.y,k);
    b.jumpZ=Math.sin(k*Math.PI)*70;
    if(b.stateT<=0){
      b.state='slam'; b.stateT=0.26; b.jumpZ=0;
      l8BreakCratesUnder(b);
      GAME.shake=12; sfx('boom',{vol:1}); sfx('giantstep',{vol:0.9});
      spawnParticles(b.x,b.y,{n:24,cols:['#5a5c60','#3b3d40','#8a6c44'],spd:120,life:0.75,size:3,grav:90});
      if(dist(player.x,player.y,b.x,b.y)<100) l8HurtPlayer(true,'slam');
    }
  }
  else if(b.state==='slam'){
    b.stateT-=dt;
    if(b.stateT<=0){ b.state='recover'; b.stateT=0.6; b.jumpCd=7; }
  }
  else if(b.state==='chompWind'){
    b.stateT-=dt;
    if(b.stateT<=0){
      b.state='bite'; b.stateT=0.3;
      // 判定沿用地面橙圈（b.x,b.y 半径 112），但隔着货架/纸箱咬不到
      if(dist(player.x,player.y,b.x,b.y)<112&&l8LineClear(player.x,player.y-14,b.x,b.y-60)) l8HurtPlayer(true,'chomp');
      sfx('chomp',{vol:0.9}); GAME.shake=7;
    }
  }
  else if(b.state==='bite'){
    b.stateT-=dt;
    if(b.stateT<=0){ b.state='chew'; b.stateT=1.0; b.chompCd=10; sfx('chew',{vol:0.8}); }
  }
  else if(b.state==='chew'){
    b.stateT-=dt; if(b.stateT<=0) b.state='chase';
  }
  else if(b.state==='peatime'){
    b.stateT-=dt;
    if(b.stateT<=0){ l8SpitPeas(b); b.peaCd=2.6; b.state='chase'; }
  }
  else if(b.state==='sawWind'){
    b.stateT-=dt;
    if(b.stateT<=0){
      b.state='chase';
      b.sawThrown=true; b.sawRest=1.3;
      l8ThrowSaw(b);
    }
  }
}
function l8UpdateSaws(dt){
  const B=L8S;
  for(let i=B.saws.length-1;i>=0;i--){
    const s=B.saws[i];
    const steps=Math.max(1,Math.ceil(Math.hypot(s.vx,s.vy)*dt/10));
    let gone=false;
    for(let k=0;k<steps&&!gone;k++){
      s.x+=s.vx*dt/steps; s.y+=s.vy*dt/steps;
      const tx=(s.x/32)|0, ty=(s.y/32)|0;
      if(l8Tile(tx,ty)===L8_T.CR){ l8BreakCrate(tx,ty); gone=true; break; }
      if(isSolidTile(tx,ty)){
        sfx('panclink',{vol:0.6});
        spawnParticles(s.x,s.y,{n:6,cols:['#c9c0a0','#8a6c44'],spd:60,life:0.4,size:2,grav:160});
        gone=true; break;
      }
      if(dist(s.x,s.y,player.x,player.y-14)<16){ l8HurtPlayer(false,'saw'); gone=true; break; }
    }
    s.rot+=s.spin*dt;
    if(gone||s.x<0||s.y<0||s.x>MW*32||s.y>MH*32) B.saws.splice(i,1);
  }
}
function l8BossDie(){
  const B=L8S, b=B.boss;
  if(b.dead) return;
  // 跳跃半空里被打死时先落地，否则尸体会卡进货架、安全帽也捡不到
  if(!l8BossSpotFree(b,b.x,b.y)){ const p=l8BossLanding(b,b.x,b.y); b.x=p.x; b.y=p.y; }
  b.dead=true; b.state='dying'; b.dyingT=0; b.wither=0;
  b.jumpZ=0;
  b.shieldT=0; b.shielded=false;
  B.saws.length=0;
  peas.length=0;
  B.banner=''; B.bannerT=0;
  GAME.shake=12;
  sfx('roar',{vol:1}); sfx('screech',{vol:0.9});
  spawnParticles(b.x,b.y-80,{n:34,cols:['#6e1616','#4c6a30','#6b5a2e','#8a2020'],spd:150,life:1.0,size:3,grav:160});
  l8Say('戴森倒下了',2.0);
}
function l8DamageBoss(amount,src){
  const B=L8S, b=B.boss;
  if(!l8BossHittable(b)) return 0;
  if(b.shielded||b.shieldT>0){
    sfx('panclink',{vol:0.6});
    l8Pop('免疫',b.x+(Math.random()-0.5)*30,b.y-(b.phase>1?120:60),'#a8e06a',false);
    return 0;
  }
  const dmg=Math.max(1,Math.round(amount));
  b.hp=Math.max(0,b.hp-dmg);
  b.hitFlash=0.16;
  spawnParticles(b.x+(Math.random()-0.5)*30,b.y-(b.phase>1?110:50),{n:6,cols:['#6e1616','#8a2020','#4c6a30'],spd:60,life:0.5,size:2,grav:150});
  l8Pop('-'+dmg,b.x+(Math.random()-0.5)*36,b.y-(b.phase>1?130:64),'#ffe27a',src==='scythe');
  if(b.hp<=0){ l8BossDie(); return dmg; }
  if(b.phase===1&&b.hp<600) l8BossTransform(2);
  else if(b.phase===2&&b.hp<300) l8BossTransform(3);
  return dmg;
}
function l8BossCenter(b){
  const s=b.phase>1?3:1;
  return {x:b.x,y:b.y-32*s};
}
// 电锯的握点：和 l8DrawBoss 里 translate(x,y-30*s) 的旋转中心对齐
function l8SawHand(b,ang){
  const s=b.phase>1?3:1;
  const a=ang===undefined?b.facing:ang;
  const d=s>1?34:20;
  return {x:b.x+Math.cos(a)*d,y:b.y-30*s+Math.sin(a)*d};
}
function l8Telegraphs(){
  const B=L8S, b=B.boss;
  if(!b||!b.visible||b.dead) return;
  if(b.state==='jumpWind'&&b.jumpTarget){
    const k=clamp(1-b.stateT/2.0,0,1);
    const x=b.jumpTarget.x,y=b.jumpTarget.y;
    ctx.globalAlpha=0.16+0.08*Math.sin(GAME.time*10);
    ctx.fillStyle='#c81e1e';
    ctx.beginPath(); ctx.arc(x,y,100,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.8; ctx.strokeStyle='#ff5a4a'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(x,y,100,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=0.55; ctx.strokeStyle='#ffb0a0'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(x,y,100*(1-k),-Math.PI/2,-Math.PI/2+6.283*(1-k)); ctx.stroke();
    ctx.globalAlpha=1;
  }
  if(b.state==='chompWind'){
    const k=clamp(1-b.stateT/2.0,0,1);
    ctx.globalAlpha=0.16+0.08*Math.sin(GAME.time*10);
    ctx.fillStyle='#8a5a1e';
    ctx.beginPath(); ctx.arc(b.x,b.y,112,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.85; ctx.strokeStyle='#e0a040'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(b.x,b.y,112,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=0.6; ctx.strokeStyle='#ffe0a0'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(b.x,b.y,112*(1-k),-Math.PI/2,-Math.PI/2+6.283*(1-k)); ctx.stroke();
    ctx.globalAlpha=1;
  }
}

/* ---------- 玩家受伤 / 硬帽 ---------- */
function l8HurtPlayer(lethal,src){
  const B=L8S;
  if(GAME.state!=='PLAY'||B.iframe>0||player.caught) return;
  if(player.shield){
    player.shield=false;
    B.iframe=1.2; GAME.shake=5;
    sfx('shieldbreak',{vol:0.9});
    l8Pop('护盾碎了',player.x,player.y-38,'#ff9ec7',true);
    return;
  }
  if(lethal&&B.hatTaken&&(B.hatCd||0)<=0){
    B.hatCd=L8_HARDHAT_MAX_CD; B.iframe=1.4;
    sfx('panclink',{vol:1}); GAME.shake=6;
    l8Pop('安全帽挡下了！',player.x,player.y-42,'#f2d060',true);
    l8Say('安全帽挡了一下（30 秒冷却）',2.2);
    return;
  }
  if(lethal){
    B.hp=0; B.hurtFlash=0.55;
    player.shield=false;
    l8PlayerDown();
    return;
  }
  B.hp=Math.max(0,B.hp-1); B.iframe=1.15; B.hurtFlash=0.42;
  GAME.shake=7; sfx('heartbeat',{vol:0.9});
  spawnParticles(player.x,player.y-18,{n:10,cols:['#8a1a1a','#5a1010','#6e1a1a'],spd:80,life:0.6,size:2,grav:180});
  l8Pop('-1',player.x,player.y-40,'#ff5a4a',false);
  if(B.hp<=0) l8PlayerDown();
}
function l8PlayerDown(){
  const B=L8S;
  if(GAME.state==='FAIL') return;
  B.dead=true;
  GAME.state='FAIL'; GAME.failT=0; GAME.shake=10;
  player.caught=true; player.torn=false; player.aiming=false;
  GAME.gore=null;
  B.saws.length=0;
  sfx('catch',{vol:1});
  spawnParticles(player.x,player.y-12,{n:16,cols:['#6e1616','#4a1010','#8a2020'],spd:70,life:0.7,size:2,grav:140});
}
function l8Heal(n){
  const B=L8S;
  if(B.hp>=B.hpMax){ l8Say('血量已满',0.9); return false; }
  B.hp=Math.min(B.hpMax,B.hp+n);
  l8Pop('+'+n,player.x,player.y-38,'#ff9ec7',true);
  sfx('heal',{vol:0.8});
  return true;
}

/* ---------- 武器 ---------- */
function l8CycleWeapon(){
  const B=L8S;
  const list=['machete','scythe'];
  if(B.shotgun) list.push('shotgun');
  let i=list.indexOf(B.weapon);
  if(i<0) i=0;
  B.weapon=list[(i+1)%list.length];
  B.swing=null; B.muzzle=null;
  sfx('ui',{vol:0.4});
  l8Say('武器：'+L8_WEAPONS[B.weapon].name+(B.weapon==='shotgun'?'（子弹 '+B.ammo+'）':''),1.4);
}
function l8PointerOnUI(){
  const mx=mouse.x,my=mouse.y;
  for(const r of uiRects){ if(mx>=r.x&&mx<=r.x+r.w&&my>=r.y&&my<=r.y+r.h) return true; }
  return false;
}
function l8BossHitTest(w){
  const b=L8S.boss;
  if(!l8BossHittable(b)) return false;
  const h=l8BossCenter(b);
  const R=(b.phase>1?58:20)*(b.state==='jump'?0.4:1);
  const d=dist(player.x,player.y-14,h.x,h.y);
  if(d>w.range+R) return false;
  const ang=Math.atan2(h.y-(player.y-14),h.x-player.x);
  const tol=w.arc+(R/Math.max(24,d));
  if(Math.abs(angDiff(ang,player.facing))>tol) return false;
  // 隔着货架/纸箱不能砍到它
  if(!l8LineClear(player.x,player.y-14,h.x,h.y)) return false;
  return true;
}
function l8BreakInFront(range,arc){
  const cx=player.x, cy=player.y-10;
  const found=[], seen=new Set();
  const nA=Math.max(8,Math.ceil(arc*2/0.22));
  for(let i=0;i<=nA;i++){
    const da=-arc+(arc*2)*i/nA;
    for(let r=24;r<=range;r+=10){
      const tx=((cx+Math.cos(player.facing+da)*r)/32)|0;
      const ty=((cy+Math.sin(player.facing+da)*r)/32)|0;
      if(l8Tile(tx,ty)!==L8_T.CR) continue;
      const key=tx+','+ty;
      if(!seen.has(key)){
        seen.add(key);
        if(l8LineClearToCrate(cx,cy,tx*32+16,ty*32+16)) found.push({tx,ty,d:r});
      }
      break; // 每条射线只算最近的那只箱子
    }
  }
  found.sort((a,b)=>a.d-b.d);
  for(let i=0;i<Math.min(2,found.length);i++) l8BreakCrate(found[i].tx,found[i].ty);
}
function l8TryAttack(){
  const B=L8S;
  if(GAME.state!=='PLAY'||B.atkCd>0||player.caught||stateBusy()) return;
  const key=B.weapon==='shotgun'&&B.shotgun?'shotgun':(B.weapon==='scythe'?'scythe':'machete');
  const w=L8_WEAPONS[key];
  if(key==='shotgun'&&B.ammo<=0){
    sfx('empty',{vol:0.5});
    B.atkCd=0.4;
    l8Say('散弹枪没子弹了',1.1);
    return;
  }
  const mw=mWorld();
  const ang=Math.atan2(mw.y-(player.y-14),mw.x-player.x);
  player.facing=ang; player.dir=dirIndex(ang);
  B.atkCd=w.cd;
  if(w.kind==='melee'){
    B.swing={t:0,life:0.22,ang,range:w.range,arc:w.arc,kind:key};
    sfx('slash',{vol:0.55});
    let hitBoss=false;
    if(l8BossHitTest(w)){
      l8DamageBoss(w.dmg*(w.bossMul||1),key);
      hitBoss=true;
      sfx('panhit',{vol:0.7});
    }
    l8BreakInFront(w.range,w.arc);
    if(!hitBoss) sfx('polewhoosh',{vol:0.3});
  }else{
    B.ammo--;
    B.muzzle={t:0,life:0.08,x:player.x+Math.cos(ang)*14,y:player.y-16+Math.sin(ang)*9,ang};
    sfx('gunshot',{vol:0.9}); GAME.shake=3;
    const hit=l8BossHitTest(w);
    if(hit) l8DamageBoss(w.dmg*w.pellets,'shotgun');
    const x0=player.x,y0=player.y-14;
    // 三发弹丸：中间那发照旧打箱子，两侧只飞到尾点
    for(let k=-1;k<=1;k++){
      const a=ang+k*0.06;
      let tx=x0+Math.cos(a)*w.range, ty=y0+Math.sin(a)*w.range;
      if(hit){
        const h=l8BossCenter(B.boss);
        tx=h.x+(Math.random()-0.5)*14; ty=h.y+(Math.random()-0.5)*10;
      }else{
        for(let r=18;r<=w.range;r+=12){
          const cx=((x0+Math.cos(a)*r)/32)|0, cy=((y0+Math.sin(a)*r)/32)|0;
          const t=l8Tile(cx,cy);
          if(t===L8_T.CR){
            if(k===0) l8BreakCrate(cx,cy);
            tx=x0+Math.cos(a)*r; ty=y0+Math.sin(a)*r; break;
          }
          if(L8SOLID.includes(t)){ tx=x0+Math.cos(a)*r; ty=y0+Math.sin(a)*r; break; }
        }
      }
      B.shots.push({x0,y0,tx,ty,t:0,life:0.12});
    }
    spawnParticles(x0+Math.cos(ang)*16,y0+Math.sin(ang)*16,{n:5,cols:['#ffe27a','#ffb060'],spd:60,life:0.2,size:2});
  }
}
function stateBusy(){
  const C=L8S.cine;
  return !!C;
}
function l8Interact(){
  const B=L8S;
  if(GAME.state!=='PLAY'||player.caught) return;
  if(B.shotgunDrop&&!B.shotgun&&dist(player.x,player.y,B.shotgunDrop.x,B.shotgunDrop.y)<44){
    B.shotgun=true; B.shotgunDrop=null;
    B.ammo=Math.min(B.maxAmmo,B.ammo+6);
    sfx('pickup',{vol:0.9});
    l8Say('拾取了散弹枪 · 子弹 6 · 按 Q 切换',2.4);
    l8Pop('散弹枪',player.x,player.y-40,'#ffe27a',true);
    return;
  }
  if(B.hat&&!B.hatTaken&&dist(player.x,player.y,B.hat.x,B.hat.y)<40){
    B.hatTaken=true;
    B.hat.taken=true;
    SAVE.hardhat=1; persistProgress();
    sfx('pickup',{vol:1});
    l8Say('安全帽：移动 +20%，可挡一次致命伤 · 永久保存',2.6);
    l8Pop('安全帽',player.x,player.y-40,'#f2d060',true);
    return;
  }
}
function l8PickItem(it){
  const B=L8S;
  if(it.type==='pain'){
    l8Heal(1);
    return true;
  }
  if(it.type==='shell'){
    B.ammo=Math.min(B.maxAmmo,B.ammo+4);
    l8Pop('+4 子弹',player.x,player.y-36,'#ffe27a',false);
    l8Say('散弹枪子弹 +4',1.2);
    return true;
  }
  if(it.type==='sugar'){
    player.shield=true; player.shieldT=0;
    GAME.stats.shields++;
    l8Say('护盾：能挡下一次伤害',1.4);
    return true;
  }
  return false;
}
function l8ItemArt(type){
  if(type==='pain') return ART.l6.pain;
  if(type==='shell') return ART.l6.ammo;
  return null;
}


/* ==================== 皮特：散弹枪支援 ==================== */
function l8LineClear(x0,y0,x1,y1){
  const d=dist(x0,y0,x1,y1), n=Math.max(1,Math.ceil(d/10));
  for(let i=1;i<n;i++){
    const t=i/n;
    const tx=(lerp(x0,x1,t)/32)|0, ty=(lerp(y0,y1,t)/32)|0;
    const tt=l8Tile(tx,ty);
    if(tt===L8_T.CR) return false;
    if(L8SOLID.includes(tt)) return false;
  }
  return true;
}
// 砍箱专用：目标箱自己的格子不算遮挡，箱子后面再叠一只才算
function l8LineClearToCrate(x0,y0,x1,y1){
  const d=dist(x0,y0,x1,y1), n=Math.max(1,Math.ceil(d/10));
  const ttx=(x1/32)|0, tty=(y1/32)|0;
  for(let i=1;i<n;i++){
    const t=i/n;
    const tx=(lerp(x0,x1,t)/32)|0, ty=(lerp(y0,y1,t)/32)|0;
    if(tx===ttx&&ty===tty) continue;
    const tt=l8Tile(tx,ty);
    if(tt===L8_T.CR) return false;
    if(L8SOLID.includes(tt)) return false;
  }
  return true;
}
function l8UpdatePete(dt){
  const B=L8S, P=B.pete, b=B.boss;
  if(!P||!P.visible||B.peteDead) return;
  P.animT+=dt;
  if(P.hurtFlash>0) P.hurtFlash-=dt;
  if(P.fireCd>0) P.fireCd-=dt;
  if(P.shootT>0){ P.shootT-=dt; P.moving=false; P.frame=((P.animT*6)|0)%4; return; }
  if(!b||!b.visible||b.dead||b.state==='hidden'||b.state==='dying'){ P.moving=false; return; }
  P.retargetT-=dt;
  const db=dist(P.x,P.y,b.x,b.y);
  if(P.retargetT<=0){
    P.retargetT=2.6;
    let best=null,bestS=-1;
    for(let i=0;i<14;i++){
      const a=i/14*6.283+Math.random()*0.4;
      const r=196+Math.random()*84;
      const x=b.x+Math.cos(a)*r, y=b.y+Math.sin(a)*r;
      const tx=(x/32)|0, ty=(y/32)|0;
      if(tx<=L8_WIN.x0+1||tx>=L8_WIN.x1-1||ty<=L8_WIN.y0+1||ty>=L8_WIN.y1-1) continue;
      if(!l8IsFloorTile(l8Tile(tx,ty))) continue;
      if(dist(x,y,player.x,player.y)<80) continue;
      if(dist(x,y,b.x,b.y)<170) continue;
      const s=dist(x,y,player.x,player.y);
      if(s>bestS){ bestS=s; best={x,y}; }
    }
    if(best){ P.tx=best.x; P.ty=best.y; P.stuckT=0; }
  }
  let tx=P.tx, ty=P.ty, spd=76;
  if(db<112){
    const a=Math.atan2(P.y-b.y,P.x-b.x);
    tx=P.x+Math.cos(a)*90; ty=P.y+Math.sin(a)*90;
    spd=98;
    if(!l8IsFloorTile(l8Tile((tx/32)|0,(ty/32)|0))){ tx=P.x; ty=P.y; }
  }
  if(tx!=null&&ty!=null){
    const d=dist(P.x,P.y,tx,ty);
    if(d>8){
      const ang=Math.atan2(ty-P.y,tx-P.x);
      const ox=P.x, oy=P.y;
      moveWithCollision(P,Math.cos(ang)*spd*dt,Math.sin(ang)*spd*dt);
      P.moving=(Math.abs(P.x-ox)+Math.abs(P.y-oy))>0.01;
      P.facing=ang; P.dir=dirIndex(ang);
      if(!P.moving){
        P.stuckT=(P.stuckT||0)+dt;
        if(P.stuckT>0.5){ P.stuckT=0; P.retargetT=0; }
      }else P.stuckT=0;
    }else P.moving=false;
  }
  P.frame=((P.animT*6)|0)%4;
  // 开火：站在远处往戴森身上喷
  if(P.fireCd<=0&&!P.moving&&db<340&&db>56&&l8BossHittable(b)){
    const h=l8BossCenter(b);
    if(l8LineClear(P.x,P.y-18,h.x,h.y)){
      P.shootT=0.34; P.fireCd=2.35;
      P.facing=Math.atan2(h.y-(P.y-18),h.x-P.x); P.dir=dirIndex(P.facing);
      B.peteFlash=0.1;
      for(let i=0;i<3;i++){
        B.shots.push({x0:P.x+Math.cos(P.facing)*20,y0:P.y-18+Math.sin(P.facing)*10,
          tx:h.x+(Math.random()-0.5)*30,ty:h.y+(Math.random()-0.5)*24,t:0,life:0.13,col:'#bfe0ff'});
      }
      sfx('gunshot',{vol:0.5});
      l8DamageBoss(18,'pete');
    }
  }
}
function l8DrawPete(){
  const B=L8S, P=B.pete, b=B.boss;
  if(!P||!P.visible) return;
  shadow(P.x,P.y-1,10);
  let pose=P.shootT>0?2:(P.moving?0:1);
  const spr=ART.l7.pete[pose];
  ctx.drawImage(spr,Math.round(P.x-spr.width/2),Math.round(P.y-spr.height));
  if(P.hurtFlash>0){
    ctx.globalAlpha=clamp(P.hurtFlash/0.3,0,1)*0.6;
    ctx.globalCompositeOperation='lighter';
    ctx.fillStyle='#a83030';
    ctx.fillRect(P.x-13,P.y-40,26,40);
    ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
  }
  if(P.shootT>0.16&&b&&b.visible){
    const a=Math.atan2(l8BossCenter(b).y-(P.y-22),b.x-P.x);
    const mx=P.x+Math.cos(a)*28, my=P.y-22+Math.sin(a)*14;
    ctx.globalAlpha=0.9; ctx.fillStyle='#ffe9b0';
    ctx.beginPath(); ctx.arc(mx,my,4,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.4; ctx.fillStyle='#ffb060';
    ctx.beginPath(); ctx.arc(mx,my,9,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  ctx.globalAlpha=0.45; ctx.font='8px '+FONT; ctx.fillStyle='#d9c48a'; ctx.textAlign='center';
  ctx.fillText('皮特',Math.round(P.x),Math.round(P.y-spr.height-4)); ctx.textAlign='left'; ctx.globalAlpha=1;
}
function l8DrawPeteBody(){
  const B=L8S, P=B.peteBody;
  if(!P) return;
  const k=clamp((B.peteBloodT||0)/2.2,0,1);
  ctx.globalAlpha=0.85; ctx.fillStyle='#330a0a';
  ctx.beginPath(); ctx.ellipse(P.x+6,P.y+3,26+k*16,9+k*5,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.9; ctx.fillStyle='#5a1414';
  ctx.beginPath(); ctx.ellipse(P.x+4,P.y+2,15+k*10,5+k*3,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  ctx.save();
  ctx.translate(Math.round(P.x),Math.round(P.y));
  ctx.rotate(-Math.PI/2+0.16);
  const spr=ART.l7.pete[1];
  ctx.globalAlpha=0.96;
  ctx.drawImage(spr,-spr.width/2,-spr.height+5);
  ctx.globalCompositeOperation='source-atop';
  ctx.globalAlpha=0.55; ctx.fillStyle='#6e1616';
  ctx.fillRect(-8,-28,17,14);
  ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
  ctx.restore();
  // 身下渗出来的血
  ctx.globalAlpha=0.6; ctx.fillStyle='#4a1010';
  ctx.fillRect(Math.round(P.x-2),Math.round(P.y+1),3,10);
  ctx.globalAlpha=1;
}
function l8DrawShotgunDrop(){
  const B=L8S, D=B.shotgunDrop;
  if(!D) return;
  const near=dist(player.x,player.y,D.x,D.y)<44;
  const bob=Math.sin(GAME.time*2.6+D.phase)*1.5;
  ctx.globalAlpha=near?0.4:0.22;
  const gr=ctx.createRadialGradient(D.x,D.y-4,2,D.x,D.y-4,26);
  gr.addColorStop(0,'rgba(255,226,122,0.8)'); gr.addColorStop(1,'rgba(255,226,122,0)');
  ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(D.x,D.y-4,26,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  P(ctx,D.x-14,D.y+2,28,2,'rgba(0,0,0,0.35)');
  ctx.drawImage(ART.l8.shotgun,Math.round(D.x-15),Math.round(D.y-6+bob));
  if(near&&!L8S.shotgun){
    const bx=Math.round(D.x), by=Math.round(D.y-34-Math.sin(GAME.time*3)*2);
    ctx.fillStyle='#0d0f14'; ctx.fillRect(bx-11,by-11,22,20);
    ctx.strokeStyle='#ffe27a'; ctx.lineWidth=1; ctx.strokeRect(bx-10.5,by-10.5,21,19);
    ctx.fillStyle='#ffe27a'; ctx.font='bold 12px '+FONT; ctx.textAlign='center';
    ctx.fillText('E',bx,by+4); ctx.textAlign='left';
    ctx.globalAlpha=0.75; ctx.font='9px '+FONT; ctx.fillStyle='#ffe27a';
    ctx.fillText('拾取散弹枪',bx,by-18); ctx.globalAlpha=1;
  }
}
function l8DrawHatDrop(){
  const B=L8S, H=B.hat;
  if(!H||B.hatTaken) return;
  const near=dist(player.x,player.y,H.x,H.y)<40;
  const bob=Math.sin(GAME.time*2.4+H.phase)*1.6;
  ctx.globalAlpha=near?0.45:0.25;
  const gr=ctx.createRadialGradient(H.x,H.y-4,2,H.x,H.y-4,30);
  gr.addColorStop(0,'rgba(255,210,90,0.85)'); gr.addColorStop(1,'rgba(255,210,90,0)');
  ctx.fillStyle=gr; ctx.beginPath(); ctx.arc(H.x,H.y-4,30,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  P(ctx,H.x-12,H.y+1,24,3,'rgba(0,0,0,0.4)');
  ctx.drawImage(ART.l8.hardhat,Math.round(H.x-12),Math.round(H.y-9+bob));
  if(near){
    const bx=Math.round(H.x), by=Math.round(H.y-36-Math.sin(GAME.time*3)*2);
    ctx.fillStyle='#0d0f14'; ctx.fillRect(bx-11,by-11,22,20);
    ctx.strokeStyle='#ffe27a'; ctx.lineWidth=1; ctx.strokeRect(bx-10.5,by-10.5,21,19);
    ctx.fillStyle='#ffe27a'; ctx.font='bold 12px '+FONT; ctx.textAlign='center';
    ctx.fillText('E',bx,by+4); ctx.textAlign='left';
    ctx.globalAlpha=0.75; ctx.font='9px '+FONT; ctx.fillStyle='#ffe27a';
    ctx.fillText('安全帽',bx,by-18); ctx.globalAlpha=1;
  }
}
function l8DrawPlayerExtra(){
  if(!L8S.hatTaken) return;
  const p=player;
  // 和立绘同一套头部坐标：脚底 y-48 起画，头顶在贴图内 y=10，走路帧再抬 1px
  const bob=(p.moving&&!p.aiming)?[0,1,1,0,0][p.frame]:0;
  const headTop=Math.round(p.y-48+(LV.playerYOff||0)+10-bob);
  // 帽檐压在额头上沿，宽 18、高 9，不再悬空
  ctx.drawImage(ART.l8.hardhat,Math.round(p.x-9),headTop-6,18,9);
}

/* ==================== 皮特替维特挡锯 ==================== */
function l8StartPeteDeath(){
  const B=L8S, b=B.boss;
  const ang=Math.atan2(player.y-b.y,player.x-b.x);
  let bx=player.x+Math.cos(ang)*46, by=player.y+Math.sin(ang)*46;
  // 扑倒的位置别落在墙里
  for(let i=0;i<8&&isSolidTile((bx/32)|0,(by/32)|0);i++){
    const d=46-(i+1)*5;
    bx=player.x+Math.cos(ang)*d; by=player.y+Math.sin(ang)*d;
  }
  B.cine={stage:'pete',st:0,dip:0.9,white:0,close:0};
  B.stage='pete'; B.st=0;
  B.peteDeath={hit:false,close:false,finishing:false,finT:0,
    x0:B.pete.x,y0:B.pete.y,bx,by,ang};
  B.saws.length=0;
  peas.length=0;
  B.iframe=0.3;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  b.facing=ang; b.dir=dirIndex(ang);
  sfx('throw',{vol:1}); sfx('rev',{vol:0.9});
  flashMsg=''; flashT=0;
}
function l8PeteCineUpdate(dt){
  const B=L8S, C=B.cine, P=B.peteDeath;
  if(!C||!P) return;
  C.st+=dt; B.st=C.st;
  l8TalkUpdate(dt);
  C.dip=Math.max(0,C.dip-dt*2.2);
  if(B.bannerT>0) B.bannerT=Math.max(0,B.bannerT-dt);
  const b=B.boss;
  const hand=l8SawHand(b,P.ang);
  if(C.st<0.92){
    const k=clamp((C.st-0.14)/0.56,0,1);
    const e=k*k*(3-2*k);
    B.pete.x=lerp(P.x0,P.bx,e);
    B.pete.y=lerp(P.y0,P.by,e);
    B.pete.moving=k<1;
    B.pete.pose=0;
    const pk=clamp((C.st-0.1)/0.78,0,1);
    P.saw={x:lerp(hand.x,player.x-4,pk),y:lerp(hand.y,player.y-16,pk),rot:C.st*26};
    l8CineCam((P.bx+player.x)/2-VW/2,(P.by-80)-VH*0.55+26,dt*3);
  }else{
    if(!P.hit){
      P.hit=true;
      B.pete.hurtFlash=0.6;
      B.pete.x=P.bx; B.pete.y=P.by;
      GAME.shake=12;
      sfx('splat',{vol:1}); sfx('slash',{vol:0.85}); sfx('heartbeat',{vol:0.9});
      spawnParticles(P.bx,P.by-20,{n:26,cols:['#6e1616','#8a2020','#a83030','#4a1010'],spd:130,life:0.9,size:3,grav:200});
      flashMsg='皮特！'; flashT=1.3;
    }
    P.saw=null;
    const k=clamp((C.st-0.92)/0.8,0,1);
    B.pete.x=P.bx; B.pete.y=P.by+k*16;
    B.pete.pose=0; B.pete.moving=false;
    l8CineCam((P.bx+player.x)/2-VW/2,(P.by-96)-VH*0.55+30,dt*2.4);
  }
  player.dir=dirIndex(P.ang); player.facing=P.ang;
  player.moving=false; player.frame=0;
  if(C.st>=1.75&&!P.close){
    P.close=true; C.close=1;
    l8Talk(L8_TALK_PETE);
    sfx('heartbeat',{vol:0.7});
  }
  if(P.close&&!B.talk){
    if(!P.finishing){ P.finishing=true; P.finT=0; }
    P.finT+=dt;
    if(P.finT>1.15) l8EndPeteDeath();
  }
}
function l8EndPeteDeath(instant){
  const B=L8S, P=B.peteDeath;
  if(!B.cine||B.cine.stage!=='pete') return;
  B.cine=null; B.fight=true;
  B.peteDead=true; B.pete.visible=false;
  const bx=P?P.bx:player.x, by=P?P.by:player.y;
  B.peteBody={x:bx,y:by,rot:(P?P.ang:0)+0.45};
  B.peteBloodT=0;
  const dp=l8DropPos(bx+28,by+20);
  B.shotgunDrop={x:dp.x,y:dp.y,phase:Math.random()*6.28};
  player.dir=dirIndex(P?P.ang:0); player.facing=P?P.ang:0;
  GAME.state='PLAY'; GAME.fade=instant?0:0.9; GAME.fadeTarget=0; GAME.shake=0;
  B.iframe=1.6; B.hintT=0;
  const b=B.boss;
  let guard=0;
  while(b&&dist(b.x,b.y,player.x,player.y)<190&&guard++<24){
    const a=Math.atan2(b.y-player.y,b.x-player.x);
    const nx=b.x+Math.cos(a)*22, ny=b.y+Math.sin(a)*22;
    if(l8BossBlocked(b,nx,ny)) break;
    b.x=nx; b.y=ny;
  }
  if(b){
    b.state='chase'; b.stateT=0;
    b.sawThrown=false; b.sawRest=1.8; b.sawCd=Math.max(b.sawCd,2.0);
    b.jumpCd=Math.max(b.jumpCd,2.2); b.chompCd=Math.max(b.chompCd,2.2);
  }
  l8Say('按 E 拾起皮特的散弹枪 · 按 Q 换武器',3.4);
  sfx('heartbeat',{vol:0.5});
}
/* 特写：皮特之死（第一人称近景） */
function l8PeteCloseDraw(){
  const C=L8S.cine;
  const t=C?C.st:0;
  const t0=Math.max(0,t-1.75);
  const zoom=1+0.045*Math.min(t0/12,1)+0.0022*Math.sin(t*5.2);
  const fl=0.9+0.1*Math.sin(t*6.1)+0.025*Math.sin(t*13.7);
  const breath=Math.sin(t*1.5)*0.5;
  const trem=Math.sin(t*7.3)*0.7;
  const rr=(x,y,w,h,r)=>{
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
    ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
    ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
    ctx.closePath();
  };
  ctx.save();
  ctx.translate(292,152); ctx.scale(zoom,zoom); ctx.translate(-292,-152);
  // ---------- 仓库墙 ----------
  const wg=ctx.createLinearGradient(0,0,0,VH);
  wg.addColorStop(0,'#060607'); wg.addColorStop(0.55,'#0a0908'); wg.addColorStop(1,'#0c0a08');
  ctx.fillStyle=wg; ctx.fillRect(0,0,VW,VH);
  ctx.globalAlpha=0.5;
  for(let x=-10;x<VW;x+=26){
    P(ctx,x,0,10,300,'#080808');
    P(ctx,x+10,0,2,300,'#111110');
    P(ctx,x+12,0,1,300,'#070707');
  }
  ctx.globalAlpha=1;
  P(ctx,0,64,VW,7,'#0d0c0b'); P(ctx,0,71,VW,1,'#1b1915');
  ctx.globalAlpha=0.5;
  for(let x=30;x<VW;x+=130) P(ctx,x,64,3,7,'#17140f');
  ctx.globalAlpha=1;
  // 左侧高窗投下的冷光
  P(ctx,44,86,54,30,'#0c1014');
  ctx.globalAlpha=0.18; P(ctx,47,89,48,24,'#5c7898'); ctx.globalAlpha=1;
  P(ctx,70,89,2,24,'#0a0d10'); P(ctx,52,101,54,2,'#0a0d10');
  // 墙上的旧告示
  P(ctx,492,106,40,28,'#14120d');
  ctx.globalAlpha=0.35; P(ctx,496,110,32,2,'#6a6250'); P(ctx,496,116,26,2,'#5a5344'); P(ctx,496,122,30,2,'#5a5344'); ctx.globalAlpha=1;
  // 墙边杂物剪影
  ctx.fillStyle='#07070a';
  ctx.beginPath(); ctx.moveTo(0,240); ctx.lineTo(0,198); ctx.lineTo(58,194); ctx.lineTo(96,212); ctx.lineTo(96,300); ctx.lineTo(0,300); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#0b0b0e';
  ctx.beginPath(); ctx.moveTo(0,198); ctx.lineTo(58,194); ctx.lineTo(54,234); ctx.lineTo(0,238); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#08080b';
  ctx.beginPath(); ctx.moveTo(566,300); ctx.lineTo(566,212); ctx.lineTo(614,204); ctx.lineTo(640,212); ctx.lineTo(640,300); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=0.35; ctx.strokeStyle='#1c1a16'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(566,246); ctx.lineTo(640,238); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(566,266); ctx.lineTo(640,258); ctx.stroke();
  ctx.globalAlpha=1;
  // ---------- 顶灯 ----------
  P(ctx,390,12,2,18,'#15130f');
  ctx.fillStyle='#232019';
  ctx.beginPath(); ctx.moveTo(368,32); ctx.lineTo(414,32); ctx.lineTo(406,48); ctx.lineTo(376,48); ctx.closePath(); ctx.fill();
  P(ctx,368,30,46,2,'#3a3425'); P(ctx,370,32,44,1,'#16130d');
  P(ctx,376,47,30,2,'#4a432f');
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const bg=ctx.createRadialGradient(392,52,1,392,52,20);
  bg.addColorStop(0,'rgba(255,240,196,'+(0.95*fl)+')');
  bg.addColorStop(0.35,'rgba(255,212,140,'+(0.32*fl)+')');
  bg.addColorStop(1,'rgba(255,200,120,0)');
  ctx.fillStyle=bg; ctx.beginPath(); ctx.arc(392,52,20,0,6.283); ctx.fill();
  const cg=ctx.createLinearGradient(0,52,0,310);
  cg.addColorStop(0,'rgba(255,214,150,'+(0.17*fl)+')');
  cg.addColorStop(0.45,'rgba(255,200,132,'+(0.075*fl)+')');
  cg.addColorStop(1,'rgba(255,190,120,0)');
  ctx.fillStyle=cg;
  ctx.beginPath(); ctx.moveTo(380,50); ctx.lineTo(116,310); ctx.lineTo(566,310); ctx.lineTo(404,50); ctx.closePath(); ctx.fill();
  const cg2=ctx.createLinearGradient(0,52,0,300);
  cg2.addColorStop(0,'rgba(255,214,150,'+(0.09*fl)+')');
  cg2.addColorStop(1,'rgba(255,190,120,0)');
  ctx.fillStyle=cg2;
  ctx.beginPath(); ctx.moveTo(370,50); ctx.lineTo(62,300); ctx.lineTo(600,300); ctx.lineTo(414,50); ctx.closePath(); ctx.fill();
  for(let i=0;i<30;i++){
    const ph=(i*37+t*6)%260;
    const px=150+((i*79)%340)+Math.sin(t*0.7+i)*5;
    const sx=px+(ph/260)*30;
    ctx.globalAlpha=0.14*(1-ph/270)*fl;
    ctx.fillStyle='#ffe8bc'; ctx.fillRect(sx,52+ph,1,1);
  }
  ctx.restore();
  ctx.globalAlpha=0.12*fl; ctx.fillStyle='#ffce8a';
  ctx.beginPath(); ctx.arc(392,54,40,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // ---------- 地上的血 ----------
  ctx.fillStyle='#1c0505';
  ctx.beginPath();
  ctx.moveTo(92,296);
  ctx.bezierCurveTo(126,274,186,264,244,268);
  ctx.bezierCurveTo(288,260,344,262,390,268);
  ctx.bezierCurveTo(444,264,506,274,538,288);
  ctx.bezierCurveTo(558,300,552,316,516,320);
  ctx.bezierCurveTo(462,327,378,326,314,326);
  ctx.bezierCurveTo(242,329,164,321,126,310);
  ctx.bezierCurveTo(100,303,84,301,92,296);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#110303'; ctx.lineWidth=3; ctx.stroke();
  ctx.fillStyle='#2a0808';
  ctx.beginPath(); ctx.ellipse(312,300,120,20,0.02,0,6.283); ctx.fill();
  ctx.globalAlpha=0.45; ctx.strokeStyle='#5e1818'; ctx.lineWidth=1.5;
  ctx.beginPath(); ctx.moveTo(170,292); ctx.bezierCurveTo(248,282,332,284,392,288); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(314,300,106,13,0.02,0,6.283); ctx.stroke();
  ctx.globalAlpha=0.5; ctx.fillStyle='#6e2020';
  ctx.beginPath(); ctx.ellipse(392,302,7,2.4,0.02,0,6.283); ctx.fill();
  ctx.globalAlpha=0.7; ctx.fillStyle='#3a0a0a';
  for(const [bx,by,br] of [[452,282,4],[470,286,2.5],[168,286,3.5],[150,292,2],[492,290,3]]){
    ctx.beginPath(); ctx.ellipse(bx,by,br,br*0.5,0.2,0,6.283); ctx.fill();
  }
  ctx.globalAlpha=1;
  // ---------- 皮特的衣服 ----------
  ctx.fillStyle='#2b2418';
  ctx.beginPath();
  ctx.moveTo(150,360);
  ctx.quadraticCurveTo(160,282,232,252);
  ctx.lineTo(352,252);
  ctx.quadraticCurveTo(424,282,438,360);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#0a0806'; ctx.lineWidth=4; ctx.stroke();
  ctx.globalAlpha=0.5; ctx.strokeStyle='#463a26'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(196,276); ctx.lineTo(214,320); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(386,276); ctx.lineTo(368,320); ctx.stroke();
  ctx.globalAlpha=1;
  ctx.fillStyle='#7f7868';
  ctx.beginPath(); ctx.moveTo(262,254); ctx.lineTo(322,254); ctx.lineTo(336,360); ctx.lineTo(248,360); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=0.95; ctx.fillStyle='#4a1010';
  ctx.beginPath();
  ctx.moveTo(256,272); ctx.bezierCurveTo(284,258,330,260,350,270);
  ctx.bezierCurveTo(364,288,354,330,332,360); ctx.lineTo(276,360);
  ctx.bezierCurveTo(258,322,248,292,256,272);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  // ---------- 脖子 ----------
  const neckG=ctx.createLinearGradient(268,210,316,262);
  neckG.addColorStop(0,'#a67e5e'); neckG.addColorStop(0.55,'#916a4e'); neckG.addColorStop(1,'#6f4f39');
  ctx.fillStyle=neckG;
  ctx.beginPath();
  ctx.moveTo(280,206); ctx.lineTo(307,206);
  ctx.bezierCurveTo(310,226,313,244,316,260);
  ctx.lineTo(268,260);
  ctx.bezierCurveTo(272,244,276,226,280,206);
  ctx.closePath(); ctx.fill();
  const nsh=ctx.createLinearGradient(0,208,0,240);
  nsh.addColorStop(0,'rgba(40,22,14,0.55)'); nsh.addColorStop(1,'rgba(40,22,14,0)');
  ctx.fillStyle=nsh; ctx.fillRect(272,206,48,36);
  ctx.globalAlpha=0.35; ctx.strokeStyle='#5e4230'; ctx.lineWidth=2; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(284,220); ctx.quadraticCurveTo(278,240,276,256); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(302,220); ctx.quadraticCurveTo(308,240,310,256); ctx.stroke();
  ctx.globalAlpha=1; ctx.lineCap='butt';
  ctx.globalAlpha=0.75; ctx.fillStyle='#4e1010';
  ctx.beginPath(); ctx.ellipse(296,256,20,7,0,0,6.283); ctx.fill();
  ctx.globalAlpha=0.5; ctx.fillStyle='#661a16';
  ctx.beginPath(); ctx.ellipse(290,252,9,4,0.2,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 大衣领子（压在脖子上）
  ctx.fillStyle='#4a3c29';
  ctx.beginPath(); ctx.moveTo(236,274); ctx.lineTo(276,248); ctx.lineTo(292,282); ctx.lineTo(250,312); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(348,274); ctx.lineTo(308,248); ctx.lineTo(292,282); ctx.lineTo(334,312); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#302616'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(246,276); ctx.lineTo(276,256); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(338,276); ctx.lineTo(308,256); ctx.stroke();
  ctx.globalAlpha=0.35; ctx.fillStyle='#6d5a3f';
  ctx.beginPath(); ctx.moveTo(236,274); ctx.lineTo(276,248); ctx.lineTo(280,258); ctx.lineTo(244,284); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(348,274); ctx.lineTo(308,248); ctx.lineTo(304,258); ctx.lineTo(340,284); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  // 衬衫门襟和血
  ctx.globalAlpha=0.5; P(ctx,292,258,2,34,'#6a6355'); ctx.globalAlpha=1;
  ctx.globalAlpha=0.8; ctx.fillStyle='#5a1414';
  ctx.beginPath(); ctx.ellipse(300,276,16,10,0.1,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // ---------- 维特的胳膊 ----------
  ctx.save(); ctx.translate(trem,0);
  // 左臂从画面左下伸过来，垫在皮特脑后
  ctx.fillStyle='#202939';
  ctx.beginPath();
  ctx.moveTo(0,360); ctx.lineTo(0,296);
  ctx.bezierCurveTo(76,286,180,272,286,266);
  ctx.bezierCurveTo(360,262,420,266,470,280);
  ctx.lineTo(500,360); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#0a0d14'; ctx.lineWidth=3; ctx.stroke();
  ctx.globalAlpha=0.4; ctx.strokeStyle='#4a5a78'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(0,298); ctx.bezierCurveTo(90,288,200,274,296,268); ctx.stroke();
  ctx.globalAlpha=0.35; ctx.strokeStyle='#33415a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(40,312); ctx.quadraticCurveTo(140,296,240,284); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20,332); ctx.quadraticCurveTo(120,316,220,300); ctx.stroke();
  ctx.globalAlpha=0.4; ctx.strokeStyle='#0c1118'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(150,300); ctx.quadraticCurveTo(200,292,250,286); ctx.stroke();
  // 袖口的深色翻边
  ctx.globalAlpha=0.55; ctx.fillStyle='#111722';
  ctx.beginPath(); ctx.moveTo(470,280); ctx.bezierCurveTo(486,290,492,304,494,320); ctx.lineTo(470,330); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  // 头投在手臂上的阴影
  ctx.globalAlpha=0.42; ctx.fillStyle='#120a08';
  ctx.beginPath(); ctx.ellipse(292,252,66,20,0,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  ctx.restore();
  // ---------- 皮特的脸 ----------
  ctx.save();
  ctx.translate(292,150+breath); ctx.rotate(-0.06);
  const headPath=()=>{
    ctx.beginPath();
    ctx.moveTo(-6,-70);
    ctx.bezierCurveTo(22,-70,46,-58,52,-32);
    ctx.bezierCurveTo(56,-14,56,4,53,18);
    ctx.bezierCurveTo(50,32,42,46,30,55);
    ctx.bezierCurveTo(20,62,10,66,0,66);
    ctx.bezierCurveTo(-10,66,-20,62,-30,55);
    ctx.bezierCurveTo(-42,46,-50,32,-53,18);
    ctx.bezierCurveTo(-56,4,-56,-14,-52,-32);
    ctx.bezierCurveTo(-46,-58,-22,-70,-6,-70);
    ctx.closePath();
  };
  // 后侧的白发
  ctx.fillStyle='#c9c3b6';
  ctx.beginPath(); ctx.moveTo(-54,-34); ctx.bezierCurveTo(-63,-20,-63,2,-57,12);
  ctx.bezierCurveTo(-55,0,-53,-14,-48,-28); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(54,-34); ctx.bezierCurveTo(63,-20,63,2,57,12);
  ctx.bezierCurveTo(55,0,53,-14,48,-28); ctx.closePath(); ctx.fill();
  // 头轮廓与底色
  headPath(); ctx.fillStyle='#b8906f'; ctx.fill();
  ctx.save(); headPath(); ctx.clip();
  const fg=ctx.createRadialGradient(22,-32,6,10,-6,112);
  fg.addColorStop(0,'#d8b997'); fg.addColorStop(0.45,'#c39c7a'); fg.addColorStop(1,'#8a6349');
  ctx.fillStyle=fg; ctx.fillRect(-70,-80,140,160);
  // 左侧阴影
  const sg=ctx.createLinearGradient(-58,0,-6,0);
  sg.addColorStop(0,'rgba(42,24,16,0.46)'); sg.addColorStop(0.55,'rgba(42,24,16,0.16)'); sg.addColorStop(1,'rgba(42,24,16,0)');
  ctx.fillStyle=sg; ctx.fillRect(-60,-80,58,160);
  // 右上高光
  const hl=ctx.createRadialGradient(30,-28,4,30,-28,64);
  hl.addColorStop(0,'rgba(255,232,198,0.30)'); hl.addColorStop(1,'rgba(255,232,198,0)');
  ctx.fillStyle=hl; ctx.fillRect(-20,-80,80,90);
  // 颧骨、太阳穴
  ctx.globalAlpha=0.3; ctx.fillStyle='#7c5238';
  ctx.beginPath(); ctx.ellipse(-44,-6,9,17,0.12,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(44,-4,8,15,-0.12,0,6.283); ctx.fill();
  ctx.globalAlpha=0.16; ctx.fillStyle='#ffe0b6';
  ctx.beginPath(); ctx.ellipse(30,16,17,9,0.2,0,6.283); ctx.fill();
  // 老人斑
  ctx.globalAlpha=0.22; ctx.fillStyle='#7a5236';
  for(const [sx,sy,sr] of [[16,-52,3.4],[26,-46,2.2],[-18,-56,2.6],[34,10,2.6],[-30,18,2.2],[8,22,1.8],[-12,-40,1.6]]){
    ctx.beginPath(); ctx.ellipse(sx,sy,sr,sr*0.8,0.3,0,6.283); ctx.fill();
  }
  ctx.globalAlpha=1;
  // 秃顶的微光
  const bald=ctx.createRadialGradient(2,-56,2,2,-56,42);
  bald.addColorStop(0,'rgba(255,236,206,'+(0.09*fl)+')'); bald.addColorStop(1,'rgba(255,236,206,0)');
  ctx.fillStyle=bald; ctx.fillRect(-40,-82,84,58);
  ctx.restore();
  // 耳边白发
  ctx.fillStyle='#b9b2a4';
  ctx.beginPath(); ctx.moveTo(-52,-28); ctx.bezierCurveTo(-54,-18,-54,0,-52,8);
  ctx.bezierCurveTo(-51,-2,-50,-15,-47,-26); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(52,-28); ctx.bezierCurveTo(54,-18,54,0,52,8);
  ctx.bezierCurveTo(51,-2,50,-15,47,-26); ctx.closePath(); ctx.fill();
  // 耳朵
  ctx.fillStyle='#b08463';
  ctx.beginPath(); ctx.ellipse(-54,4,9,15,0.14,0,6.283); ctx.fill();
  ctx.strokeStyle='#8a5f45'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.arc(-54,4,6,0.5,4.6); ctx.stroke();
  ctx.fillStyle='#b08463';
  ctx.beginPath(); ctx.ellipse(54,4,9,15,-0.14,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.arc(54,4,6,4.8,8.9); ctx.stroke();
  // 额头的皱纹
  ctx.globalAlpha=0.32; ctx.strokeStyle='#8a6248'; ctx.lineWidth=2; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-28,-40); ctx.quadraticCurveTo(-4,-45,22,-40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-25,-33); ctx.quadraticCurveTo(-2,-37,20,-33); ctx.stroke();
  ctx.globalAlpha=0.2;
  ctx.beginPath(); ctx.moveTo(-20,-26); ctx.quadraticCurveTo(0,-30,17,-26); ctx.stroke();
  ctx.globalAlpha=1;
  // 白眉毛
  ctx.globalAlpha=0.28; ctx.strokeStyle='#6e4a34'; ctx.lineWidth=2.4; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-42,-19); ctx.quadraticCurveTo(-28,-24,-13,-21); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(42,-19); ctx.quadraticCurveTo(28,-24,13,-21); ctx.stroke();
  ctx.globalAlpha=1;
  ctx.strokeStyle='#d9d3c7'; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(-43,-21); ctx.quadraticCurveTo(-28,-29,-13,-24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(43,-21); ctx.quadraticCurveTo(28,-29,13,-24); ctx.stroke();
  ctx.strokeStyle='#b1aa9c'; ctx.lineWidth=1.8;
  ctx.beginPath(); ctx.moveTo(-40,-17); ctx.quadraticCurveTo(-28,-23,-15,-19); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40,-17); ctx.quadraticCurveTo(28,-23,15,-19); ctx.stroke();
  ctx.globalAlpha=0.55; ctx.strokeStyle='#ece7dc'; ctx.lineWidth=1;
  for(let i=0;i<4;i++){
    ctx.beginPath(); ctx.moveTo(-40+i*7,-20+((i%2)*2)); ctx.lineTo(-36+i*7,-26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40-i*7,-20+((i%2)*2)); ctx.lineTo(36-i*7,-26); ctx.stroke();
  }
  ctx.globalAlpha=1; ctx.lineCap='butt';
  // 眼窝
  ctx.globalAlpha=0.46; ctx.fillStyle='#5e3c29';
  ctx.beginPath(); ctx.ellipse(-24,-3,18,12,0,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(24,-6,18,12,0,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  ctx.globalAlpha=0.14; ctx.fillStyle='#4a3050';
  ctx.beginPath(); ctx.ellipse(-27,-6,23,14,0.12,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 闭着的眼睛
  ctx.strokeStyle='#3e2a20'; ctx.lineWidth=3; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-37,-3); ctx.quadraticCurveTo(-25,4,-12,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(11,-5); ctx.quadraticCurveTo(24,2,37,-5); ctx.stroke();
  ctx.strokeStyle='#6e4c36'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(-36,-7); ctx.quadraticCurveTo(-25,-1,-13,-6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13,-9); ctx.quadraticCurveTo(24,-3,36,-9); ctx.stroke();
  ctx.strokeStyle='#3e2a20'; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.moveTo(-37,-3); ctx.lineTo(-42,0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34,0); ctx.lineTo(-39,3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(37,-5); ctx.lineTo(42,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(34,-2); ctx.lineTo(39,1); ctx.stroke();
  ctx.globalAlpha=0.3;
  ctx.beginPath(); ctx.moveTo(-38,2); ctx.quadraticCurveTo(-25,8,-13,3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12,0); ctx.quadraticCurveTo(24,6,37,1); ctx.stroke();
  // 鱼尾纹
  ctx.globalAlpha=0.35; ctx.lineWidth=1.3;
  ctx.beginPath(); ctx.moveTo(-41,0); ctx.lineTo(-48,-3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40,4); ctx.lineTo(-47,5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(41,-2); ctx.lineTo(48,-5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40,2); ctx.lineTo(47,3); ctx.stroke();
  ctx.globalAlpha=1; ctx.lineCap='butt';
  // 歪掉的眼镜
  ctx.strokeStyle='#4b4038'; ctx.lineWidth=2.8;
  ctx.beginPath(); ctx.arc(-24,1,20,0,6.283); ctx.stroke();
  ctx.beginPath(); ctx.arc(25,-3,20,0,6.283); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4,0); ctx.lineTo(5,-2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-44,1); ctx.lineTo(-56,6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(45,-3); ctx.lineTo(57,2); ctx.lineTo(59,8); ctx.stroke();
  ctx.strokeStyle='#7d6a52'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.arc(-24,1,19,3.5,5.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(25,-3,19,3.4,5.4); ctx.stroke();
  // 镜片反光与裂纹
  ctx.globalAlpha=0.10; ctx.fillStyle='#cfe0f0';
  ctx.beginPath(); ctx.arc(-24,1,18,3.5,5.1); ctx.fill();
  ctx.beginPath(); ctx.arc(25,-3,18,3.6,5.0); ctx.fill();
  ctx.globalAlpha=1;
  ctx.strokeStyle='#6b6260'; ctx.lineWidth=1.1;
  ctx.beginPath(); ctx.moveTo(31,-14); ctx.lineTo(26,-3); ctx.lineTo(33,7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26,-3); ctx.lineTo(17,4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26,-3); ctx.lineTo(18,-9); ctx.stroke();
  // 右镜片上的血
  ctx.globalAlpha=0.22; ctx.fillStyle='#6e1616';
  ctx.beginPath(); ctx.ellipse(33,-4,8,12,0.5,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 镜片投在颧骨上的阴影
  ctx.globalAlpha=0.12; ctx.fillStyle='#3a2418';
  ctx.beginPath(); ctx.ellipse(-24,19,17,6,0,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(25,15,17,6,0,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 鼻子
  ctx.fillStyle='#a87c5e';
  ctx.beginPath(); ctx.moveTo(-4,-16); ctx.lineTo(-9,12); ctx.quadraticCurveTo(-11,18,-4,20);
  ctx.lineTo(4,20); ctx.quadraticCurveTo(11,18,9,12); ctx.lineTo(4,-16); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#8f6448';
  ctx.beginPath(); ctx.ellipse(0,14,11,8,0,0,6.283); ctx.fill();
  ctx.fillStyle='#c79f7c';
  ctx.beginPath(); ctx.ellipse(3,11,7,5,0,0,6.283); ctx.fill();
  ctx.globalAlpha=0.75; ctx.fillStyle='#5e3a26';
  ctx.beginPath(); ctx.ellipse(-7,18,3.2,2.2,0.3,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(7,18,3.2,2.2,-0.3,0,6.283); ctx.fill();
  ctx.globalAlpha=0.4; ctx.fillStyle='#ffe0bc';
  ctx.beginPath(); ctx.ellipse(4,7,2.2,5,0.1,0,6.283); ctx.fill();
  ctx.globalAlpha=0.22; ctx.fillStyle='#4a2c1c';
  ctx.beginPath(); ctx.ellipse(-7,24,10,4,0.18,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 鼻梁擦伤
  ctx.globalAlpha=0.8; ctx.fillStyle='#8a4040';
  ctx.beginPath(); ctx.ellipse(2,2,6.5,2.8,0.3,0,6.283); ctx.fill();
  ctx.globalAlpha=0.5; ctx.fillStyle='#6e2a2a';
  ctx.beginPath(); ctx.ellipse(-2,5,4,1.8,-0.2,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 眉间的竖纹
  ctx.globalAlpha=0.28; ctx.strokeStyle='#8a6248'; ctx.lineWidth=1.6; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-6,-30); ctx.lineTo(-7,-20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6,-30); ctx.lineTo(7,-20); ctx.stroke();
  ctx.globalAlpha=1; ctx.lineCap='butt';
  // 法令纹
  ctx.globalAlpha=0.35; ctx.strokeStyle='#7a5238'; ctx.lineWidth=2; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-13,20); ctx.quadraticCurveTo(-20,30,-24,40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(13,20); ctx.quadraticCurveTo(20,30,24,40); ctx.stroke();
  ctx.globalAlpha=1; ctx.lineCap='butt';
  // 白胡子
  ctx.fillStyle='#b3ab9c';
  ctx.beginPath();
  ctx.moveTo(-52,6);
  ctx.bezierCurveTo(-58,26,-50,48,-34,60);
  ctx.lineTo(-28,68); ctx.lineTo(-22,60);
  ctx.bezierCurveTo(-14,72,-8,76,0,78);
  ctx.bezierCurveTo(8,76,14,72,22,60);
  ctx.lineTo(28,68); ctx.lineTo(34,60);
  ctx.bezierCurveTo(50,48,58,26,52,6);
  ctx.bezierCurveTo(50,22,44,38,32,48);
  ctx.bezierCurveTo(22,56,12,60,0,60);
  ctx.bezierCurveTo(-12,60,-22,56,-32,48);
  ctx.bezierCurveTo(-44,38,-50,22,-52,6);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha=0.55; ctx.strokeStyle='#938b7c'; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(-32,50); ctx.quadraticCurveTo(-8,62,26,54); ctx.stroke();
  ctx.globalAlpha=0.5; ctx.strokeStyle='#9e9687'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(-40,20); ctx.quadraticCurveTo(-38,40,-26,52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(42,20); ctx.quadraticCurveTo(40,40,28,52); ctx.stroke();
  ctx.globalAlpha=0.4; ctx.strokeStyle='#e0dbd0'; ctx.lineWidth=1.2;
  for(let i=0;i<11;i++){
    const a=0.7+i*0.16;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a)*40,10+Math.sin(a)*38);
    ctx.lineTo(Math.cos(a)*52,12+Math.sin(a)*56);
    ctx.stroke();
  }
  ctx.globalAlpha=0.28; ctx.fillStyle='#5a5044';
  ctx.beginPath(); ctx.moveTo(-52,10); ctx.bezierCurveTo(-56,30,-44,52,-26,64);
  ctx.bezierCurveTo(-12,72,-4,74,0,76); ctx.lineTo(0,60);
  ctx.bezierCurveTo(-14,58,-30,48,-36,34); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  // 嘴
  ctx.fillStyle='#250505';
  ctx.beginPath(); ctx.moveTo(-17,37); ctx.quadraticCurveTo(0,33,17,37);
  ctx.quadraticCurveTo(15,49,0,50); ctx.quadraticCurveTo(-15,49,-17,37); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#8f8572';
  P(ctx,-9,38,4,3); P(ctx,-3,38,4,3); P(ctx,3,38,4,3);
  ctx.fillStyle='#3e1010';
  ctx.beginPath(); ctx.ellipse(0,47,9,3.2,0,0,6.283); ctx.fill();
  ctx.fillStyle='#6e1414';
  ctx.beginPath(); ctx.ellipse(0,48,13,2.6,0,0,6.283); ctx.fill();
  ctx.strokeStyle='#9a6350'; ctx.lineWidth=3; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(-13,51); ctx.quadraticCurveTo(0,55,13,51); ctx.stroke();
  ctx.globalAlpha=0.3; ctx.strokeStyle='#4a2c1c'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(-14,54); ctx.quadraticCurveTo(0,58,14,54); ctx.stroke();
  ctx.globalAlpha=1;
  ctx.globalAlpha=0.35; ctx.strokeStyle='#cf9a80'; ctx.lineWidth=1.2;
  ctx.beginPath(); ctx.moveTo(-8,52); ctx.quadraticCurveTo(0,54,8,52); ctx.stroke();
  ctx.globalAlpha=1; ctx.lineCap='butt';
  // 上唇的白胡子
  ctx.lineCap='round';
  ctx.strokeStyle='#cfc8bb'; ctx.lineWidth=9;
  ctx.beginPath(); ctx.moveTo(-2,28); ctx.quadraticCurveTo(-16,26,-28,34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2,28); ctx.quadraticCurveTo(16,26,28,34); ctx.stroke();
  ctx.strokeStyle='#b9a596'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(4,30); ctx.quadraticCurveTo(16,28,26,35); ctx.stroke();
  ctx.lineCap='butt';
  // 胡子上的血
  ctx.globalAlpha=0.6; ctx.fillStyle='#631c18';
  ctx.beginPath(); ctx.ellipse(18,54,9,6,0.2,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-14,58,7,4.5,-0.2,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 嘴角的血道
  ctx.fillStyle='#6e1616';
  ctx.beginPath(); ctx.moveTo(14,40); ctx.lineTo(18,40); ctx.lineTo(17,58); ctx.lineTo(13,57); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#8a2222';
  ctx.beginPath(); ctx.ellipse(15,60,2.6,3.2,0,0,6.283); ctx.fill();
  // 太阳穴伤口和脸上的血
  ctx.fillStyle='#4a0c0c';
  ctx.beginPath(); ctx.moveTo(-52,-34); ctx.lineTo(-45,-32); ctx.lineTo(-47,-26); ctx.lineTo(-53,-25); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#7e1c1c';
  ctx.beginPath(); ctx.ellipse(-48,-25,4.5,2.2,0.5,0,6.283); ctx.fill();
  ctx.globalAlpha=0.7; P(ctx,-52,-22,2,8,'#6e1616');
  ctx.globalAlpha=0.8; ctx.fillStyle='#6e1616';
  ctx.beginPath(); ctx.ellipse(38,-14,2.4,2,0.3,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-34,20,2.6,2,0,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(30,30,2.2,1.8,0,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20,-34,1.8,1.4,0,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(44,4,1.6,1.4,0,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-20,-24,1.6,1.2,0,0,6.283); ctx.fill();
  ctx.globalAlpha=0.5; ctx.fillStyle='#5e1414';
  ctx.beginPath(); ctx.moveTo(-50,-30); ctx.lineTo(-46,-30); ctx.lineTo(-47,-6); ctx.lineTo(-50,-7); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=1;
  // 右侧脸颊的淤青
  ctx.globalAlpha=0.2; ctx.fillStyle='#5c4050';
  ctx.beginPath(); ctx.ellipse(34,18,12,8,0.2,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 暖色轮廓光
  ctx.globalAlpha=0.3; ctx.strokeStyle='#ffdca8'; ctx.lineWidth=2.4; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(30,-64); ctx.bezierCurveTo(45,-55,53,-38,55,-20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(53,4); ctx.bezierCurveTo(54,16,50,30,42,42); ctx.stroke();
  ctx.globalAlpha=0.22; ctx.strokeStyle='#7d94b8'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(-48,-40); ctx.bezierCurveTo(-55,-26,-56,-6,-52,10); ctx.stroke();
  ctx.globalAlpha=1; ctx.lineCap='butt';
  // ---------- 从胡子滴下去的血 ----------
  const drip=(t*0.55)%1.8;
  if(drip<1.1){
    ctx.globalAlpha=0.9; ctx.fillStyle='#8a1c1c';
    ctx.beginPath(); ctx.ellipse(306,232+drip*46,2,3.6,0,0,6.283); ctx.fill();
    ctx.globalAlpha=1;
  }else{
    const k=(drip-1.1)/0.7;
    ctx.globalAlpha=0.25*(1-k); ctx.strokeStyle='#7e2020'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.ellipse(306,282,3+10*k,1.5+4*k,0,0,6.283); ctx.stroke();
    ctx.globalAlpha=1;
  }
  // ---------- 掉在地上的散弹枪 ----------
  ctx.save();
  ctx.globalAlpha=0.45; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(508,274,34,5,0.08,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  ctx.translate(508,266); ctx.rotate(0.08);
  ctx.drawImage(ART.l8.shotgun,-33,-10,66,20);
  ctx.globalAlpha=0.16; ctx.fillStyle='#ffcf96';
  ctx.fillRect(-30,-9,60,2);
  ctx.globalAlpha=1;
  ctx.restore();
  ctx.globalAlpha=0.55; ctx.fillStyle='#3a0a0a';
  ctx.beginPath(); ctx.ellipse(462,278,14,3,0.1,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // ---------- 灯光和暗角 ----------
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const warm=ctx.createRadialGradient(392,54,12,392,54,260);
  warm.addColorStop(0,'rgba(255,206,146,'+(0.07*fl)+')');
  warm.addColorStop(1,'rgba(255,190,120,0)');
  ctx.fillStyle=warm; ctx.fillRect(0,0,VW,320);
  const cool=ctx.createRadialGradient(70,100,4,70,100,180);
  cool.addColorStop(0,'rgba(96,128,168,0.04)');
  cool.addColorStop(1,'rgba(96,128,168,0)');
  ctx.fillStyle=cool; ctx.fillRect(0,0,VW,300);
  ctx.restore();
  const vg=ctx.createRadialGradient(300,158,80,300,158,400);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(0.55,'rgba(0,0,0,0.34)'); vg.addColorStop(1,'rgba(0,0,0,0.86)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
  ctx.restore();
  // 心跳
  ctx.globalAlpha=0.035+0.028*Math.sin(t*5.2);
  ctx.fillStyle='#8a1010'; ctx.fillRect(0,0,VW,VH);
  ctx.globalAlpha=1;
  P(ctx,0,0,VW,22,'#040407'); P(ctx,0,VH-22,VW,22,'#040407');
}

/* ==================== 战斗总更新 ==================== */
function l8Update(dt){
  const B=L8S;
  if(!B.ready) return;
  if(B.startPending){
    B.startPending=false;
    if(B.skipIntro){ l8BurstCrates(true); l8EndIntro(true); }
    else l8StartIntro();
    if(GAME.state!=='PLAY') return;
  }
  if(B.bannerT>0) B.bannerT=Math.max(0,B.bannerT-dt);
  // 一次性掉落（碎箱止疼药）被捡走后不再跟着引擎的刷新计时重生
  for(let i=items.length-1;i>=0;i--){
    const it=items[i];
    if(it.once&&!it.active) items.splice(i,1);
  }
  if(B.atkCd>0) B.atkCd-=dt;
  if(B.iframe>0) B.iframe-=dt;
  if(B.hatCd>0) B.hatCd-=dt;
  if(B.hurtFlash>0) B.hurtFlash-=dt;
  if(B.peteFlash>0) B.peteFlash-=dt;
  if(B.peteBody) B.peteBloodT=(B.peteBloodT||0)+dt;
  B.hintT+=dt;
  if(B.swing){ B.swing.t+=dt; if(B.swing.t>=B.swing.life) B.swing=null; }
  if(B.muzzle){ B.muzzle.t+=dt; if(B.muzzle.t>=B.muzzle.life) B.muzzle=null; }
  if(B.mapT>0){
    B.mapT-=dt;
    if(B.mapT<=0&&l8MapDirty){ l8MapDirty=false; buildMapCanvas(); }
  }
  for(let i=B.pops.length-1;i>=0;i--){
    const p=B.pops[i];
    p.t+=dt; p.y-=dt*18;
    if(p.t>=p.life) B.pops.splice(i,1);
  }
  for(let i=B.crateFx.length-1;i>=0;i--){
    B.crateFx[i].t+=dt;
    if(B.crateFx[i].t>=0.35) B.crateFx.splice(i,1);
  }
  for(let i=B.shots.length-1;i>=0;i--){
    B.shots[i].t+=dt;
    if(B.shots[i].t>=B.shots[i].life) B.shots.splice(i,1);
  }
  if(B.fight&&!B.dead){
    l8UpdatePete(dt);
    l8UpdateSaws(dt);
    l8BossUpdate(dt);
  }
  if(B.fight&&!player.caught&&!B.dead){
    const q=!!keys['q'];
    if(q&&!B.qPeek) l8CycleWeapon();
    B.qPeek=q;
    const e=!!keys['e'];
    if(e&&!B.ePeek) l8Interact();
    B.ePeek=e;
    if(!B.cine&&mouse.down&&!l8PointerOnUI()) l8TryAttack();
  }
  // 别踩进戴森身体里（二、三阶段体型更大）
  const b=B.boss;
  if(b&&b.visible&&!b.dead&&!B.cine){
    const hw=b.phase>1?44:22, hh=b.phase>1?26:16;
    const dx=player.x-b.x, dy=player.y-b.y;
    if(Math.abs(dx)<hw&&Math.abs(dy)<hh){
      const px=hw-Math.abs(dx), py=hh-Math.abs(dy);
      if(px<py) moveWithCollision(player,(dx>=0?1:-1)*(px+1),0);
      else moveWithCollision(player,0,(dy>=0?1:-1)*(py+1));
    }
  }
}
function l8PlayerClick(){
  const B=L8S;
  if(GAME.state!=='PLAY'||!B.ready||player.caught||B.cine) return false;
  if(l8PointerOnUI()) return false;
  if(B.fight) l8TryAttack();
  return true;
}

/* ==================== 叠加层：世界坐标特效 + 屏幕层 ==================== */
function l8DoorDirName(){
  const a=Math.atan2(L8_DOOR.y-player.y,L8_DOOR.x-player.x);
  const names=['东','东南','南','西南','西','西北','北','东北'];
  return names[((Math.round(a/(Math.PI/4))%8)+8)%8];
}
// 通关后回门口的导航：出画面贴边箭头，进画面在门上方标个绿菱形
function l8DrawDoorGuide(){
  const sx=L8_DOOR.x-cam.x, sy=L8_DOOR.y-cam.y;
  if(sx>18&&sx<VW-18&&sy>30&&sy<VH-16){
    const by=Math.round(sy-72-Math.sin(GAME.time*3)*3);
    const pu=0.55+0.45*Math.sin(GAME.time*4.2);
    ctx.globalAlpha=0.55;
    ctx.fillStyle='#122a1c';
    ctx.beginPath(); ctx.moveTo(sx,by-10); ctx.lineTo(sx+9,by); ctx.lineTo(sx,by+10); ctx.lineTo(sx-9,by); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.55+0.35*pu;
    ctx.strokeStyle='#57d08a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(sx,by-10); ctx.lineTo(sx+9,by); ctx.lineTo(sx,by+10); ctx.lineTo(sx-9,by); ctx.closePath(); ctx.stroke();
    ctx.fillStyle='#b8f5cf';
    ctx.beginPath(); ctx.moveTo(sx,by-4); ctx.lineTo(sx+4,by); ctx.lineTo(sx,by+4); ctx.lineTo(sx-4,by); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.9; ctx.font='bold 8px '+FONT;
    const lab='仓库门口';
    if(sx>VW-90){
      ctx.textAlign='right'; ctx.fillStyle='rgba(8,14,10,0.8)'; ctx.fillText(lab,sx-19,by+4);
      ctx.fillStyle='#8fe8b0'; ctx.fillText(lab,sx-20,by+3);
    }else{
      ctx.textAlign='left'; ctx.fillStyle='rgba(8,14,10,0.8)'; ctx.fillText(lab,sx+21,by+4);
      ctx.fillStyle='#8fe8b0'; ctx.fillText(lab,sx+20,by+3);
    }
    ctx.textAlign='left'; ctx.globalAlpha=1;
    return;
  }
  const cx=VW/2, cy=VH/2;
  const adx=Math.max(0.001,Math.abs(sx-cx)), ady=Math.max(0.001,Math.abs(sy-cy));
  const tt=Math.min((VW/2-60)/adx,(VH/2-52)/ady);
  const ix=cx+(sx-cx)*tt, iy=cy+(sy-cy)*tt;
  const ang=Math.atan2(sy-cy,sx-cx);
  ctx.save(); ctx.translate(ix,iy); ctx.rotate(ang);
  ctx.globalAlpha=0.62+0.28*Math.sin(GAME.time*4.2);
  ctx.fillStyle='#57d08a';
  ctx.beginPath(); ctx.moveTo(13,0); ctx.lineTo(-6,-8); ctx.lineTo(-1,0); ctx.lineTo(-6,8); ctx.closePath(); ctx.fill();
  ctx.restore(); ctx.globalAlpha=1;
}
function l8DrawSawAt(x,y,rot,scale){
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));
  ctx.rotate(rot);
  ctx.globalAlpha=0.85; ctx.drawImage(ART.saw,-12*scale,-7*scale,24*scale,14*scale);
  ctx.globalAlpha=1;
  ctx.restore();
}
function l8Overlay(){
  const B=L8S;
  ctx.save();
  ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  // 地面预警圈画在实体下面更自然，但 overlay 在实体上面 —— 用低透明度仍然清楚
  l8Telegraphs();
  // 皮特过场里飞出去的那把锯
  if(B.peteDeath&&B.peteDeath.saw){
    const s=B.peteDeath.saw;
    ctx.globalAlpha=0.35; ctx.fillStyle='#c8ccd4';
    ctx.beginPath(); ctx.arc(s.x,s.y,16,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    l8DrawSawAt(s.x,s.y,s.rot,1.1);
  }
  for(const s of B.saws){
    ctx.globalAlpha=0.28; ctx.fillStyle='#d8dde6';
    ctx.beginPath(); ctx.arc(s.x,s.y,15,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    l8DrawSawAt(s.x,s.y,s.rot,1);
  }
  // 枪线
  for(const tr of B.shots){
    const a=clamp(1-tr.t/tr.life,0,1);
    ctx.globalAlpha=a*0.9;
    ctx.strokeStyle=tr.col||'#ffe9b0'; ctx.lineWidth=1.3;
    ctx.beginPath(); ctx.moveTo(tr.x0,tr.y0); ctx.lineTo(tr.tx,tr.ty); ctx.stroke();
    ctx.globalAlpha=a*0.4;
    ctx.strokeStyle='#fff4d8'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(tr.x0,tr.y0); ctx.lineTo(tr.tx,tr.ty); ctx.stroke();
    ctx.globalAlpha=1;
  }
  // 玩家挥砍
  if(B.swing){
    const sl=B.swing, a=1-sl.t/sl.life;
    ctx.globalAlpha=a*0.9;
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.arc(player.x,player.y-12,52,sl.ang-0.55,sl.ang+0.55); ctx.stroke();
    ctx.globalAlpha=a*0.55; ctx.strokeStyle=sl.kind==='scythe'?'#ff8a76':'#ffe27a'; ctx.lineWidth=8;
    ctx.beginPath(); ctx.arc(player.x,player.y-12,46,sl.ang-0.45,sl.ang+0.45); ctx.stroke();
    ctx.globalAlpha=1;
  }
  if(B.muzzle){
    ctx.globalAlpha=1-B.muzzle.t/B.muzzle.life;
    ctx.fillStyle='#ffe9b0';
    ctx.beginPath(); ctx.arc(B.muzzle.x,B.muzzle.y,7,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  if(B.peteFlash>0){
    const P=B.pete;
    ctx.globalAlpha=clamp(B.peteFlash/0.1,0,1)*0.9;
    ctx.fillStyle='#ffe9b0';
    ctx.beginPath(); ctx.arc(P.x,P.y-24,7,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  // 冒字
  for(const p of B.pops){
    const a=clamp(1-p.t/p.life,0,1);
    ctx.globalAlpha=a;
    ctx.font=(p.big?'bold 12px ':'bold 9px ')+FONT;
    ctx.textAlign='center';
    ctx.fillStyle='rgba(8,8,12,0.7)';
    ctx.fillText(p.txt,p.x+1,p.y+1);
    ctx.fillStyle=p.col;
    ctx.fillText(p.txt,p.x,p.y);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  // 碎箱闪光 + 扩散圈
  for(const fx of B.crateFx){
    const k=clamp(fx.t/0.35,0,1);
    const rr=8+k*26;
    ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(fx.x,fx.y,2,fx.x,fx.y,rr);
    g.addColorStop(0,'rgba(255,232,176,'+(0.32*(1-k))+')');
    g.addColorStop(1,'rgba(255,232,176,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(fx.x,fx.y,rr,0,Math.PI*2); ctx.fill();
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=(1-k)*0.8;
    ctx.strokeStyle='#d8c9a2'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(fx.x,fx.y,6+k*28,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=1;
  }
  // 出口牌自发光（画在黑暗层之上，远处也认得出）
  {
    const pul=0.78+0.22*Math.sin(GAME.time*2.6);
    ctx.globalCompositeOperation='lighter';
    const eg=ctx.createRadialGradient(L8_DOOR.x,1712,4,L8_DOOR.x,1712,46);
    eg.addColorStop(0,'rgba(87,208,138,'+(0.3*pul)+')');
    eg.addColorStop(0.5,'rgba(87,208,138,'+(0.09*pul)+')');
    eg.addColorStop(1,'rgba(87,208,138,0)');
    ctx.fillStyle=eg; ctx.fillRect(L8_DOOR.x-46,1666,92,92);
    ctx.globalCompositeOperation='source-over';
    // 牌子本体在黑暗之上重画一遍，保证暗场里也是亮的
    const pul2=0.84+0.16*Math.sin(GAME.time*2.6);
    ctx.globalAlpha=pul2;
    ctx.fillStyle='#0d2118'; ctx.fillRect(1522,1706,28,12);
    ctx.strokeStyle='rgba(87,208,138,0.6)'; ctx.lineWidth=1; ctx.strokeRect(1522.5,1706.5,27,11);
    ctx.fillStyle='#7ff0a8'; ctx.font='bold 7px '+FONT; ctx.textAlign='center';
    ctx.fillText('出口',1536,1715); ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  ctx.restore();
  // ---- 屏幕层 ----
  if(B.hurtFlash>0){
    ctx.fillStyle='rgba(140,16,16,'+clamp(B.hurtFlash*0.7,0,0.55)+')';
    ctx.fillRect(0,0,VW,VH);
  }
  if(B.bannerT>0&&B.banner&&(!B.cine||B.cine.stage==='pete')){
    const a=clamp(Math.min(B.bannerT,1.2),0,1);
    ctx.globalAlpha=a;
    ctx.textAlign='center';
    ctx.font='bold 24px '+FONT;
    ctx.fillStyle='rgba(8,8,12,0.6)';
    ctx.fillText(B.banner,VW/2+2,96);
    ctx.fillStyle='#ffe27a';
    ctx.fillText(B.banner,VW/2,94);
    if(B.bannerSub){
      ctx.font='11px '+FONT; ctx.fillStyle='#d8c8a0';
      ctx.fillText(B.bannerSub,VW/2,112);
    }
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  // 低血红边
  if(B.hp<=1&&!B.dead&&GAME.state==='PLAY'){
    const a=0.12+0.07*Math.sin(GAME.time*4.2);
    const g=ctx.createRadialGradient(VW/2,VH/2,VH*0.35,VW/2,VH/2,VH*0.92);
    g.addColorStop(0,'rgba(120,10,10,0)'); g.addColorStop(1,'rgba(150,16,16,'+a+')');
    ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  }
  // 戴森跑出画面时的方向箭头
  const b=B.boss;
  if(B.fight&&b&&b.visible&&!b.dead&&GAME.state==='PLAY'){
    const sx=b.x-cam.x, sy=b.y-60-cam.y;
    if(sx<-30||sx>VW+30||sy<-30||sy>VH+30){
      const cx=VW/2, cy=VH/2;
      const adx=Math.max(0.001,Math.abs(sx-cx)), ady=Math.max(0.001,Math.abs(sy-cy));
      const tt=Math.min((VW/2-26)/adx,(VH/2-26)/ady);
      const ix=cx+(sx-cx)*tt, iy=cy+(sy-cy)*tt;
      const ang=Math.atan2(sy-cy,sx-cx);
      ctx.save(); ctx.translate(ix,iy); ctx.rotate(ang);
      ctx.globalAlpha=0.5+0.25*Math.sin(GAME.time*5);
      ctx.fillStyle='#c3cfa0';
      ctx.beginPath(); ctx.moveTo(9,0); ctx.lineTo(-5,-6); ctx.lineTo(-1,0); ctx.lineTo(-5,6); ctx.closePath(); ctx.fill();
      ctx.restore(); ctx.globalAlpha=1;
    }
  }
  // 通关后：回仓库门口的导航
  if(B.fight&&B.hatTaken&&!B.cine&&!B.dead&&GAME.state==='PLAY') l8DrawDoorGuide();
}

/* ==================== HUD ==================== */
function l8Hud(){
  const B=L8S;
  if(!B.ready||!B.fight) return;
  if(GAME.state==='CINE') return;
  for(let i=0;i<3;i++) l6BloodDrop(14+i*18,37,i<B.hp,B.hp===1&&i===0);
  // 武器
  const w=L8_WEAPONS[B.weapon]||L8_WEAPONS.machete;
  ctx.font='bold 10px '+FONT; ctx.textAlign='left';
  ctx.fillStyle=(B.weapon==='scythe')?'#ff8a76':(B.weapon==='shotgun'?'#ffe27a':'#efe9d8');
  ctx.fillText('武器 · '+w.name,14,58);
  if(B.weapon==='shotgun'){
    ctx.font='bold 10px '+FONT; ctx.fillStyle=B.ammo>0?'#ffe27a':'#a05a50';
    ctx.fillText(String(B.ammo).padStart(2,'0'),14,72);
    for(let i=0;i<Math.min(B.maxAmmo,12);i++){
      ctx.fillStyle=i<B.ammo?'#e8c76a':'#3a3038';
      ctx.fillRect(34+i*5,65,3,7);
    }
    if(B.ammo>12){ ctx.fillStyle='#8a8494'; ctx.fillText('+'+(B.ammo-12),96,72); }
  }else{
    ctx.font='9px '+FONT; ctx.fillStyle='#8a8494';
    ctx.fillText(B.weapon==='scythe'?'左键挥砍 · 对戴森双倍':'左键挥砍',14,72);
  }
  ctx.font='9px '+FONT; ctx.fillStyle='#6c6474';
  ctx.fillText('Q 换武器',14,84);
  // 护盾 / 鞋
  const sy=94;
  ctx.globalAlpha=player.shield?1:0.3; ctx.drawImage(ART.sugar,12,sy-1); ctx.globalAlpha=1;
  if(player.shield){ ctx.strokeStyle='#ff9ec7'; ctx.lineWidth=1; ctx.strokeRect(11,sy-2,18,18); }
  ctx.globalAlpha=player.shoeT>0?1:0.3; ctx.drawImage(ART.shoe,12,sy+21); ctx.globalAlpha=1;
  if(player.shoeT>0){
    ctx.fillStyle='#33303f'; ctx.fillRect(12,sy+39,16,3);
    ctx.fillStyle='#57d6c9'; ctx.fillRect(12,sy+39,16*clamp(player.shoeT/8,0,1),3);
  }
  // 安全帽
  const hy=sy+48;
  ctx.globalAlpha=B.hatTaken?1:0.28;
  ctx.drawImage(ART.l8.hardhat,10,hy,24,12);
  ctx.globalAlpha=1;
  ctx.font='9px '+FONT;
  if(B.hatTaken){
    ctx.fillStyle=B.hatCd>0?'#8a8494':'#f2d060';
    ctx.fillText(B.hatCd>0?('安全帽 '+Math.ceil(B.hatCd)+'s'):'安全帽 就绪',38,hy+10);
  }else{
    ctx.fillStyle='#6c6474'; ctx.fillText('没有安全帽',38,hy+10);
  }
  // 戴森血条
  const b=B.boss;
  if(b&&b.visible&&!b.dead){
    const w2=300, x=VW/2-w2/2, y=12;
    ctx.globalAlpha=0.55; ctx.fillStyle='#0a0b10'; ctx.fillRect(x-4,y-4,w2+8,26);
    ctx.globalAlpha=1; ctx.strokeStyle='#4b4350'; ctx.lineWidth=1;
    ctx.strokeRect(x-3.5,y-3.5,w2+7,25);
    ctx.fillStyle='#2a1c1e'; ctx.fillRect(x,y,w2,9);
    const frac=clamp(b.hp/b.maxHp,0,1);
    const hpcol=b.phase===3?'#c86a2a':(b.phase===2?'#a84a4a':'#b03a34');
    ctx.fillStyle=hpcol; ctx.fillRect(x,y,w2*frac,9);
    ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.fillRect(x,y,w2*frac,3);
    if(b.shieldT>0){
      ctx.globalAlpha=0.45+0.25*Math.sin(GAME.time*8);
      ctx.fillStyle='#8fd45a'; ctx.fillRect(x,y,w2*frac,9);
      ctx.globalAlpha=1;
    }
    ctx.font='bold 10px '+FONT; ctx.textAlign='left'; ctx.fillStyle='#c3cfa0';
    ctx.fillText('戴森',x,y+21);
    ctx.textAlign='right'; ctx.fillStyle='#c8c2ae';
    ctx.fillText(Math.max(0,Math.round(b.hp))+' / '+b.maxHp,x+w2,y+21);
    ctx.textAlign='left';
    if(b.shieldT>0){
      ctx.font='bold 9px '+FONT; ctx.fillStyle='#a8e06a';
      ctx.fillText('藤蔓护盾 '+b.shieldT.toFixed(1)+'s',x,y+33);
    }else if(b.transformT>0){
      ctx.font='bold 9px '+FONT; ctx.fillStyle='#ff8a76';
      ctx.fillText(b.phase===2?'在变异……':'在暴走……',x,y+33);
    }
    // 阶段点
    for(let i=0;i<3;i++){
      ctx.globalAlpha=i<b.phase?1:0.28;
      ctx.fillStyle=i===2?'#c86a2a':(i===1?'#a84a4a':'#b03a34');
      ctx.beginPath(); ctx.arc(x+w2-14+i*10,y+17,3,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
    }
  }
  // 目标提示
  if(B.boss&&B.boss.dead&&!B.hatTaken){
    ctx.font='9px '+FONT; ctx.textAlign='center'; ctx.fillStyle='#f2d060';
    ctx.fillText('捡起戴森的安全帽',VW/2,34);
    ctx.textAlign='left';
  }else if(B.hatTaken){
    ctx.font='9px '+FONT; ctx.textAlign='center'; ctx.fillStyle='#9ad6ff';
    ctx.fillText('回到仓库门口 · '+l8DoorDirName()+' '+Math.max(1,Math.round(l8DistDoor()/32))+'m',VW/2,34);
    ctx.textAlign='left';
  }
  ctx.textAlign='left';
}

/* ==================== 胜利：捡帽子 → 走到门口 ==================== */
function l8GoalDone(){
  const B=L8S, b=B.boss;
  if(!B.fight||!b||!b.dead||!B.hatTaken) return false;
  return l8DistDoor()<70;
}
function l8StartExit(){
  const B=L8S;
  if(B.cine) return;
  B.cine={stage:'exit',st:0,dip:0.55,white:0,startY:player.y};
  B.stage='exit'; B.st=0;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  player.aiming=false; player.moving=false; player.frame=0;
  player.dir=0; player.facing=Math.PI/2;
  sfx('doorcreak',{vol:0.45});
  sfx('footstep',{vol:0.4});
}
function l8ExitUpdate(dt){
  const B=L8S, C=B.cine;
  if(!C) return;
  C.st+=dt; B.st=C.st;
  const k=clamp((C.st-0.25)/1.4,0,1);
  const e=k*k*(3-2*k);
  player.x=lerp(player.x,L8_DOOR.x,e);
  player.y=lerp(C.startY,L8_DOOR.y+34,e);
  player.dir=0; player.facing=Math.PI/2;
  player.moving=k<0.95;
  player.frame=k<0.95?((C.st*7)|0)%4:0;
  l8CineCam(L8_DOOR.x-VW/2,L8_DOOR.y-210,dt*2.4);
  C.dip=clamp((C.st-1.15)/1.1,0,1);
  if(C.st>2.5) finishCine(true);
}

/* ==================== 结算 / 相机 / 实体 ==================== */
function l8ResultStats(win){
  const B=L8S;
  const lines=[];
  if(win){
    lines.push('击败戴森　用时 '+fmtTime(Math.round(GAME.elapsed)));
    lines.push(B.peteDead?'皮特　永远留在了第七仓库':'皮特　撑到了最后');
    lines.push('纸箱打碎　×'+B.crateBreaks);
    lines.push('武器　'+(L8_WEAPONS[B.weapon]||L8_WEAPONS.machete).name+' · 散弹枪子弹 '+B.ammo);
    lines.push('安全帽　'+(B.hatTaken?'已永久收进仓库':'没拿到'));
  }else{
    lines.push('坚持了　'+fmtTime(Math.round(GAME.elapsed)));
    lines.push('戴森剩余血量　'+Math.max(0,B.boss?Math.round(B.boss.hp):0));
    lines.push('纸箱打碎　×'+B.crateBreaks);
    lines.push('武器　'+(L8_WEAPONS[B.weapon]||L8_WEAPONS.machete).name);
    lines.push('安全帽　'+(B.hatTaken?'已永久收进仓库':'没拿到'));
  }
  return lines;
}
function l8CamAdjust(dt){
  const B=L8S, b=B.boss;
  if(!b||!b.dead||b.state==='corpse'||GAME.state!=='PLAY') return false;
  const tx=clamp(b.x-VW/2,0,MW*32-VW);
  const ty=clamp((b.y-84)-VH/2,0,MH*32-VH);
  cam.x+=(tx-cam.x)*Math.min(1,dt*2.4);
  cam.y+=(ty-cam.y)*Math.min(1,dt*2.4);
  cam.x=Math.round(cam.x); cam.y=Math.round(cam.y);
  return true;
}
function l8Entities(){
  const B=L8S, b=B.boss, out=[];
  if(b&&b.visible&&b.state!=='hidden') out.push({x:b.x,y:b.y,h:b.phase>1?200:70,kind:'boss'});
  if(B.pete&&B.pete.visible) out.push({x:B.pete.x,y:B.pete.y,h:46,kind:'pete'});
  if(B.peteBody) out.push({x:B.peteBody.x,y:B.peteBody.y,h:30,kind:'pbody'});
  if(B.shotgunDrop) out.push({x:B.shotgunDrop.x,y:B.shotgunDrop.y,h:20,kind:'sg'});
  if(B.hat&&!B.hatTaken) out.push({x:B.hat.x,y:B.hat.y,h:20,kind:'hat'});
  return out;
}
function l8DrawEntity(e){
  if(e.kind==='boss') l8DrawBoss();
  else if(e.kind==='pete') l8DrawPete();
  else if(e.kind==='pbody') l8DrawPeteBody();
  else if(e.kind==='sg') l8DrawShotgunDrop();
  else if(e.kind==='hat') l8DrawHatDrop();
}
function l8Props(){ return []; }
function l8Events(){ return []; }

/* ==================== 第八关 · 7 号仓库 ==================== */
function makeWarehouseLevel(){
  return {
    id:'warehouse', name:'7 号仓库',
    hint:'夜里的第七仓库。戴森从纸箱堆里钻出来挡住了去路——砍它、磨它、把它的帽子捡走。',
    time:999999, objective:'boss',
    rain:[0,1,1],
    solid:L8SOLID,
    noDyson:true,
    noCrosshair:false,
    hideItemsHud:true,
    hideTimer:true,
    flashSize:20, flashY:104,
    buildArt:l8BuildArt,
    buildMap:l8BuildMap,
    tileDraw:l8TileDraw, tileCol:l8TileCol,
    decal:l8Decal,
    underWorld:l8UnderWorld,
    extraLight:l8ExtraLight,
    lightRadius:l8LightRadius,
    darkAlpha:l8DarkAlpha,
    camBiasY:-40,
    camAdjust:l8CamAdjust,
    overlay:l8Overlay,
    hud:l8Hud,
    items:['pain','pain','pain','pain','pain','pain','pain','pain',
           'sugar','sugar','sugar','sugar',
           'shoe','shoe',
           'shell','shell','shell','shell','shell','shell','shell','shell'],
    props:l8Props,
    reset:l8Reset,
    events:[],
    pickItem:l8PickItem,
    itemArt:l8ItemArt,
    update:l8Update,
    onPlayerClick:l8PlayerClick,
    entities:l8Entities,
    drawEntity:l8DrawEntity,
    drawPlayerExtra:l8DrawPlayerExtra,
    playerMul:()=>L8S.hatTaken?1.2:1,
    dangerDist:()=>L8S.boss?dist(player.x,player.y,L8S.boss.x,L8S.boss.y):9999,
    goalDone:l8GoalDone,
    onGoalDone:l8StartExit,
    cineUpdate:l8CineUpdate,
    cineDraw:l8CineDraw,
    cineAdvance:l8CineAdvance,
    cineSkip:l8CineSkip,
    winMsg:'戴森倒下了',
    startMsg:'它从纸箱里钻出来了',
    resultStats:l8ResultStats,
    resultTitleWin:'戴森的帽子',
    resultTitleFail:'你倒在第七仓库',
    menu:{cx:48*32,cy:40*32,patrol:[
      {x:44*32,y:38*32+16,p:2.4},{x:52*32,y:40*32,p:2.8},
    ]},
    dysonSpawn:()=>({x:500,y:200}),
    dysonSpeed:()=>0,
    introQuick:true,
    hintText:'WASD 移动 · 左键攻击 / 开枪 · Q 换武器 · E 拾取 · 打碎纸箱找止痛药 · Esc 暂停',
    hintExit:{x:-9999,y:-9999},
    introDoor:{x:-9999,y:-9999},
    tutTitle:'第 七 仓 库',
    tut:[
      '目标：打倒从纸箱堆里钻出来的戴森',
      '你只有 3 滴血：左上角血滴暗掉一滴就少一次机会',
      '戴森第一阶段挥电锯：贴太近会被砍，砍一刀退一步',
      '打到 600 血以下它会把植物长到身上：豌豆会减速，贴脸两秒会被咬死，跳砸有红圈',
      '打到 300 血以下它会开藤蔓护盾：护盾 5 秒打不动，结束回 50 血；电锯会朝你飞',
      '纸箱可以砍碎，里面有两个止痛药；地上还有护盾、鞋子和散弹枪子弹',
      '皮特会站在远处用散弹枪帮你。他倒下后按 E 捡起他的散弹枪',
      'Q 切换砍刀 / 巨人杀手 / 散弹枪；巨人杀手对戴森双倍伤害',
      '打倒戴森后捡起安全帽，再走回南边的仓库门口结算',
      'WASD 移动 · 左键攻击 · Q 换武器 · E 拾取 · Esc 暂停',
    ],
    story:{
      failTitle:'你倒在第七仓库',
      fail:'电锯的声音停下来了。纸箱后面，那些植物慢慢地转向了另一个还站着的人。',
      timeoutTitle:'', timeout:'', eatenTitle:'', eaten:'',
      win:'戴森身上的藤蔓枯成了灰。安全帽扣在维特头上，卷帘门外是通往中央大厦的夜路。',
    },
  };
}
