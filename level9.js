/* ==================== 第九关 · 中央大厦 ====================
   外场：第七仓库停车场 → 绫音短信 → 雨夜公路 → 大厦广场（打车引爆引尸、潜行溜进楼）
   内场一层：办公区，50 只普通丧尸 → 五句对白 → 多眼丧尸狗 → 楼梯口按 E 上二楼
   内场二层：加密隔断办公区，5 只丧尸狗 → 扔骨头引开再打 → 掉骨锤 → 按 E 上三楼
   内场三层：废弃食堂厨房，30 只丧尸 + 吐蟑螂的肥胖丧尸 → F 键杀虫剂扇形滞留雾 → 按 E 上行
   内场四层：巨兽体内，3 颗心脏 + 碎片机关 → 上五层
   内场五层：停电病房，5 名同步追踪的丧尸护士 → 摸黑找到楼梯口
  内场六层：空旷办公层 → 第一人称遇见“绫音” → 鬼母三阶段 Boss 战
   ========================================================== */

/* ---------- 地块编号（外场 150+，内场 170+，三层 190+，四层 210+，五层 230+） ---------- */
const L9_T={
  LOT:150,AS:151,SW:152,PLZ:153,GL:154,TW:155,WH:156,FN:157,PL:158,DK:159,RB:160,VEH:161,
  FL:170,FL2:171,WL:172,WF:173,DS:174,CB:175,PLR:176,STR:177,GLS:178,PLT:179,ELV:180,RUB:181,DSK:182,
  KF:190,KF2:191,GOO:192,TBL:193,TBL2:194,CNT:195,STV:196,FRG:197,SNK:198,TRS:199,MEAT:200,
  BF:210,BF2:211,BW:212,RIB:213,ACID:214,VEIN:215,ORG:216,GORE:217,
  F5F:230,F5F2:231,F5W:232,F5D:233,BED:234,CAB:235,CUR:236,
};
const L9_CITY_SOLID=[L9_T.TW,L9_T.WH,L9_T.FN,L9_T.PL,L9_T.DK,L9_T.RB,L9_T.VEH];
const L9_TOWER_SOLID=[L9_T.WL,L9_T.WF,L9_T.DS,L9_T.CB,L9_T.PLR,L9_T.GLS,L9_T.PLT,L9_T.ELV,L9_T.RUB,L9_T.DSK];
const L9_F3_SOLID=[L9_T.TBL,L9_T.TBL2,L9_T.CNT,L9_T.STV,L9_T.FRG,L9_T.SNK,L9_T.TRS,L9_T.MEAT];
const L9_F4_SOLID=[L9_T.BW,L9_T.RIB];
const L9_F5_SOLID=[L9_T.F5W,L9_T.BED,L9_T.CAB,L9_T.CUR];
const L9SOLID=L9_CITY_SOLID.concat(L9_TOWER_SOLID,L9_F3_SOLID,L9_F4_SOLID,L9_F5_SOLID);

/* ---------- 关键坐标 ---------- */
const L9_LOT_SPAWN={x:56*32+16,y:56*32+16};
const L9_LOT_CAR={x:62*32,y:50*32,w:64,h:128};
const L9_PLZ_SPAWN={x:47*32+16,y:26*32+16};
const L9_PLZ_CAR={x:40*32,y:18*32,w:64,h:128};
const L9_LOBBY={x:47*32+16,y:9*32+16};
const L9_TOWER_SPAWN={x:47*32+16,y:53*32+16};
const L9_DOG_CORNER={x:13*32+16,y:11*32+16};
const L9_STAIR_DOOR={x:64*32+16,y:11*32+16};
const L9_STAIR_GOAL={x:64*32+32,y:12*32+16};
const L9_ARENA={x0:9,y0:7,x1:86,y1:56};
const L9_HARDHAT_CD=30;
const L9_DOG_HP=300;
/* 二层：5 只狗分散在不同巷道 */
const L9_F2_DOG_SPOTS=[[16,16],[72,16],[22,34],[78,34],[48,46]];
const L9_F2_DROP={x:48*32+16,y:28*32+16};
/* 骨头：身上最多 5 根，地上 6 根靠引擎 25 秒刷新 */
const L9_BONE_MAX=5;
const L9_BONE_THROW=230;
const L9_BONE_LURE=5.5;
const L9_BONE_RANGE=400;
const L9_BONE_GNAW_R=30;
/* 骨锤：普攻 30/1.5s；右键蓄满 0.8s 后左键砸 50/半径150/中心眩晕1s/冷却5s */
const L9_HAMMER_CHARGE=0.8;
const L9_HAMMER_SMASH={dmg:50,cd:5,radius:150,stunR:62,stun:1.0};
/* 三层：肥胖丧尸 500 血、走得极慢、近战免疫，每秒吐 15 只蟑螂 */
const L9_F3_FAT={x:48*32+16,y:19*32+16};
const L9_FAT_HP=500;
const L9_FAT_SPD=16;
const L9_FAT_VOMIT=15;
const L9_ROACH_MAX=450;
const L9_ROACH_SPD=168;          // 玩家 84 的两倍
const L9_ROACH_BITE_CD=0.8;      // 同一时间只让一只蟑螂咬到，避免一帧叠满伤口
const L9_ROACH_SLOW=3;
const L9_WOUND_MAX=3;
const L9_WOUND_TICK=3;
const L9_WOUND_BLEED2=5;
const L9_WOUND_BLEED3=3;
const L9_WOUND_DECAY=18;
const L9_SPRAY_MAX=7;
const L9_SPRAY_CAN=4;            // 地上捡一罐补 4 发
const L9_SPRAY_RESPAWN=10;
const L9_SPRAY={cd:0.5,range:150,arc:0.62,life:4.5};
/* 四层：巨兽体内。整层就是 boss 的身体，3 颗心脏合计 3000 血，分三阶段 */
const L9_F4_HEART_HP=[1000,1000,1000];      // 合计 3000
const L9_F4_HEARTS=[                          // 三颗心脏的器官腔中心
  {x:22*32+16,y:18*32+16},
  {x:74*32+16,y:32*32+16},
  {x:46*32+16,y:46*32+16},
];
const L9_F4_HEART_R=30;                       // 心脏受击半径
const L9_F4_MONSTER_HP=100;
const L9_F4_MONSTER_SPD=78;
const L9_F4_MONSTER_R=22;
/* 暴露窗口随阶段缩短：阶段一宽松，阶段三只有 2.6 秒 */
const L9_F4_EXPOSE=[{on:6.0,off:5.0},{on:4.0,off:6.0},{on:2.6,off:7.0}];
/* 触手：巨肉，有血，近战能砍断；巨人杀手（镰刀）对巨肉双倍 */
const L9_F4_TENT_HP=120;
const L9_F4_TENT_SPOTS=[[16,20],[34,16],[58,14],[76,24],[28,40],[62,44],[48,30],[82,40]];
const L9_F4_TENT={range:112,arc:0.72,windup:0.7,active:0.4,recover:1.3,period:4.2,regrow:18};
/* 寄生虫：从肉壁毛孔孵出来，追人咬，近战/枪一下一只 */
const L9_F4_PARA_MAX=18;
const L9_F4_PARA_SPD=108;
const L9_F4_PARA_BITE_CD=1.0;
const L9_F4_PORES=[[18,24],[78,28],[42,50],[30,12],[68,40],[56,48]];
const L9_F4_PARA_GAP=[3.5,2.5,1.6];           // 各阶段孵化间隔
/* 酸液池：踩上去减速并灼伤 */
const L9_F4_ACID_MUL=0.5;
const L9_F4_ACID_TICK=1.2;
/* 蠕动：整片胃壁周期性收缩，把玩家朝一个方向推 */
const L9_F4_PERI_GAP=[9,7,5];
const L9_F4_PERI_WARN=0.8;
const L9_F4_PERI_PUSH=1.2;
const L9_F4_PERI_SPD=132;
/* 心脏掉落的钥匙碎片：三块分别对应楼梯机关的三个槽 */
const L9_F4_SHARD_NAMES=['齿纹碎片','环印碎片','棱柱碎片'];
const L9_F4_SHARD_COLS=['#d66a62','#e2c278','#9bc8d8'];
const L9_F4_SHARD_PICK_R=38;
const L9_F4_LOCK_SLOTS=[{x:210,y:172},{x:320,y:172},{x:430,y:172}];
const L9_F4_LOCK_HAND={x:320,y:292};
/* 五层：护士只在玩家移动时移动，基础视野直径 144px（三个人物身高） */
const L9_F5_NURSE_SPOTS=[[16,11],[78,11],[18,28],[76,28],[32,43]];
const L9_F5_STAIR={x:64*32+32,y:12*32+16};
const L9_F5_BASE_R=72;
const L9_F5_BASE_VIS=0.70;
const L9_F5_TORCH_TIME=30;
const L9_F5_TORCH_RANGE=300;
const L9_F5_TORCH_ARC=0.58;
const L9_F5_CATCH_R=22;
/* 六层：鬼母 10000 血，7000 / 4000 血时变身 */
const L9_F6_HP=10000;
const L9_F6_SPAWN={x:48*32+16,y:29*32+16};
const L9_F6_CLAW_RANGE=240;
const L9_F6_COCOON_TIME=30;
const L9_F6_COCOON_MAX=28;
const L9_F6_SPIDER_HP=1;
const L9_F6_SPIDER_MAX=64;
const L9_F6_CORE_TIME=18;
const L9_F6_ATTACKS=['rush','web','cocoon','sweep','coreMove'];

const L9_WEAPONS={
  machete:{name:'砍刀',dmg:20,cd:0.36,range:66,arc:1.25,kind:'melee'},
  scythe:{name:'巨人杀手',dmg:26,cd:0.62,range:84,arc:1.05,kind:'melee'},
  hammer:{name:'骨锤',dmg:30,cd:1.5,range:78,arc:1.15,kind:'melee'},
  shotgun:{name:'散弹枪',dmg:12,cd:0.95,range:192,arc:0.18,kind:'gun',pellets:3},
};
const L9_WEAPON_ORDER=['scythe','hammer','machete','shotgun'];
const L9_TOWER_ITEMS=['pain','pain','pain','pain','pain','pain','pain','pain',
  'sugar','sugar','sugar','sugar','sugar','sugar',
  'shoe','shoe','shoe',
  'shell','shell','shell','shell','shell','shell','shell','shell','shell','shell'];
const L9_F2_ITEMS=['pain','pain','pain','pain','pain','pain',
  'sugar','sugar','sugar','sugar',
  'shoe','shoe',
  'shell','shell','shell','shell','shell','shell','shell','shell',
  'bone','bone','bone','bone','bone','bone'];
const L9_F3_ITEMS=['pain','pain','pain','pain','pain','pain','pain','pain',
  'sugar','sugar','sugar','sugar',
  'shoe','shoe',
  'shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell',
  'spray','spray','spray','spray','spray','spray','spray','spray','spray','spray','spray','spray'];
const L9_F4_ITEMS=['pain','pain','pain','pain','pain','pain','pain','pain','pain','pain',
  'sugar','sugar','sugar','sugar','sugar','sugar',
  'shoe','shoe','shoe',
  'shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell'];
const L9_F6_ITEMS=['pain','pain','pain','pain','pain','pain','pain','pain',
  'sugar','sugar','sugar','shoe','shoe',
  'shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell','shell',
  'shell','shell','shell','shell','shell','shell','shell','shell','shell','shell'];

/* ---------- 对白（用户原话照抄） ---------- */
const L9_F6_TALK=[
  {who:'维特',text:'绫音！是你吗？你不是在七楼等我吗？'},
  {who:'女人',text:'……'},
  {who:'维特',text:'绫音？'},
];
const L9_TALK_DOG=[
  {who:'维特',text:'这么多丧尸，绫音不知道……'},
  {who:'旁白',text:'汪汪汪！'},
  {who:'维特',text:'啊！怎么这种地方还有狗？'},
  {who:'旁白',text:'咕噜咕噜……'},
  {who:'维特',text:'那是……'},
];
const L9_F7_TALK_LAB=[
  {who:'维特',text:'绫音！'},
  {who:'绫音',text:'维特！天啊！你怎么过来的？'},
  {who:'实验人员A',text:'天啊！血清你带来了吗？'},
  {who:'维特',text:'我一层层爬上来的，血清在我口袋里。'},
  {who:'绫音',text:'没有受伤吗？太好了！'},
  {who:'实验人员B',text:'把血清给我们！'},
  {who:'维特',text:'给你们。'},
  {who:'维特',text:'哦，怎么说呢？这一路确实危险重重。'},
  {who:'实验人员B',text:'是血清，没错。'},
  {who:'实验人员C',text:'好了，我们该离开这里了，老板还在等我们！'},
  {who:'绫音',text:'那我们呢？'},
  {who:'实验人员A',text:'跟我们一起走吧！楼顶有直升机！'},
  {who:'维特',text:'那真是太谢谢……呕……'},
];
const L9_F7_TALK_PLEAD=[
  {who:'绫音',text:'求求你们了，救救他吧！'},
  {who:'实验人员C',text:'咱们该走了，老板还在等着！'},
  {who:'绫音',text:'你们不是说这个血清是用来救人的嘛！'},
  {who:'实验人员A',text:'很抱歉，这是私人物品，我们没有使用的权利！目前只有这一支血清……'},
  {who:'实验人员C',text:'好了，跟这娘们废话什么！我们快走！'},
];
const L9_F7_SCROLL='维特说：我想，我比维特更伟大！最起码我是为了拯救而牺牲的！';
const L9_NAMECOL={'旁白':'#a8a4b4','维特':'#efe9d8','绫音':'#9ad6ff','实验人员A':'#d8c69c','实验人员B':'#a8d8c0','实验人员C':'#d8a8a0'};
const L9_CINE_CAP={
  lot:'C 城 · 西郊 · 第七仓库外',
  sms:'C 城 · 西郊 · 第七仓库外',
  drive:'C 城 · 西郊公路 · 23:52',
  arrive:'C 城 · 中央大厦 · 楼下广场',
  boom:'C 城 · 中央大厦 · 楼下广场',
  caught:'C 城 · 中央大厦 · 楼下广场',
  enter:'中央大厦 · 一层大堂',
  dogtalk:'中央大厦 · 一层',
  dogintro:'中央大厦 · 一层',
  stairs:'中央大厦 · 楼梯间',
  gear:'中央大厦',
  f2:'中央大厦 · 二层',
  hammer:'中央大厦 · 二层',
  f6intro:'中央大厦 · 六层',
  f6win:'中央大厦 · 六层',
  f7door:'中央大厦 · 七层',f7third:'中央大厦 · 七层',f7walk:'中央大厦 · 七层',
  f7find:'中央大厦 · 七层实验室',f7scratch:'中央大厦 · 七层',f7baby:'中央大厦 · 七层',
  f7kill:'中央大厦 · 七层',f7labTalk:'中央大厦 · 七层实验室',
  f7transform:'中央大厦 · 七层实验室',f7leave:'中央大厦 · 七层实验室',
  f7plead:'中央大厦 · 七层实验室',f7return:'中央大厦 · 七层实验室',
  f7scroll:'中央大厦 · 七层实验室',f7shotback:'中央大厦 · 七层实验室',
  f7shot:'中央大厦 · 七层实验室',f7kneel:'中央大厦 · 七层实验室',
};

const L9S={
  ready:false,area:'city',floor:1,short:false,startPending:false,
  hp:3,hpMax:3,iframe:0,hatCd:0,hurtFlash:0,dead:false,
  weapon:'machete',ammo:12,maxAmmo:30,
  owned:{machete:true,shotgun:true,scythe:false,hat:false,hammer:false,spray:false},
  equip:{machete:true,shotgun:true,scythe:false,hat:false,hammer:false},
  atkCd:0,swing:null,muzzle:null,shots:[],pops:[],
  chargeT:0,chargeCue:false,hammerCd:0,smash:null,
  bones:0,boneFly:[],boneLures:[],fPeek:false,
  zoms:[],kills:0,corpses:[],stains:[],gibs:[],
  carHp:4,carDead:false,fireT:0,lurePts:[],scorch:null,
  dogs:[],dogDead:false,stairsOpen:false,hammerDrop:null,hammerTaken:false,
  fat:null,fatDead:false,roaches:[],mists:[],spray:0,sprayCd:0,
  wound:0,woundT:0,woundSince:0,bleedN:0,roachBiteCd:0,goo:[],
  hearts:[],heartMonsters:[],tents:[],paras:[],paraT:0,paraBiteCd:0,acidT:0,
  periT:0,periWarn:0,periActive:0,periDir:0,f4phase:1,
  f4Shards:[false,false,false],f4Drops:[],f4Slots:[false,false,false],
  nurses:[],torchOn:false,torchBattery:L9_F5_TORCH_TIME,torchAng:-Math.PI/2,torchAim:false,torchRPeek:false,
  mother:null,f6Phase:1,f6Bloods:[],f6Silks:[],f6Webs:[],f6Cocoons:[],f6Spiders:[],
  f6StunT:0,f6BindT:0,f6PoisonCd:0,f6AttackIdx:0,f6WinT:0,
  f7:null,
  talk:null,line:0,chars:0,acc:0,pause:0,
  cine:null,st:0,
  flow:null,flowT:0,
  qPeek:false,ePeek:false,
  banner:'',bannerSub:'',bannerT:0,hintT:0,
  smsReply:false,plazaReached:false,towerEntered:false,f2Entered:false,f3Entered:false,f4Entered:false,f5Entered:false,f6Entered:false,f7Entered:false,
  mapT:0,nearest:9999,
};
let l9MapDirty=false;
let l9F5Mask=null;

/* ---------- 小工具 ---------- */
function l9Say(msg,t){ flashMsg=msg; flashT=t||1.6; }
function l9Pop(txt,x,y,col,big){
  L9S.pops.push({txt,x,y,col:col||'#efe9d8',big:!!big,t:0,life:big?1.1:0.8});
}
function l9Rng(x,y,s){ return mulberry32(hash2(x,y)*97+(s||0)); }
function l9Tile(tx,ty){
  if(tx<0||ty<0||tx>=MW||ty>=MH) return L9_T.DK;
  return MAP.tiles[ty*MW+tx];
}
function l9Set(tx,ty,v){ if(tx>=0&&ty>=0&&tx<MW&&ty<MH) MAP.tiles[ty*MW+tx]=v; }
function l9Fill(x0,y0,x1,y1,v){ for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++) l9Set(x,y,v); }
function l9Busy(){ return !!L9S.cine||!!L9S.talk; }
function l9PointerOnUI(){
  for(const r of uiRects){ if(mouse.x>=r.x&&mouse.x<=r.x+r.w&&mouse.y>=r.y&&mouse.y<=r.y+r.h) return true; }
  return false;
}
function l9FreeSpot(x,y,r){
  for(let i=0;i<40;i++){
    const a=Math.random()*Math.PI*2, d=Math.random()*r;
    const nx=x+Math.cos(a)*d, ny=y+Math.sin(a)*d;
    if(!boxCollide({box:{w:14,h:10}},nx,ny)) return {x:nx,y:ny};
  }
  return {x,y};
}
function l9CarCenter(){ return L9S.area==='city'?{x:L9_PLZ_CAR.x+32,y:L9_PLZ_CAR.y+64}:{x:0,y:0}; }
function l9InCar(x,y,pad){
  const c=L9_PLZ_CAR;
  return x>c.x-(pad||0)&&x<c.x+c.w+(pad||0)&&y>c.y-(pad||0)&&y<c.y+c.h+(pad||0);
}
function l9LiveDogs(){ return L9S.dogs.filter(d=>!d.dead&&d.visible); }
function l9NearestDog(){
  let best=null,bd=1e9;
  for(const d of l9LiveDogs()){
    const dd=dist(d.x,d.y,player.x,player.y);
    if(dd<bd){ bd=dd; best=d; }
  }
  return best;
}
function l9NearestBone(x,y){
  let best=null,bd=L9_BONE_RANGE;
  for(const b of L9S.boneLures){
    const dd=dist(x,y,b.x,b.y);
    if(dd<bd){ bd=dd; best=b; }
  }
  return best;
}
function l9Charging(){
  return L9S.floor!==5&&L9S.weapon==='hammer'&&(mouse.rdown||L9S.chargeT>=L9_HAMMER_CHARGE);
}
function l9LiveHeartMonsters(){ return L9S.heartMonsters.filter(m=>!m.dead); }
function l9F4LockReady(){
  const B=L9S;
  return B.floor===4&&B.hearts.length===3&&B.hearts.every(h=>h.dead)&&
    l9LiveHeartMonsters().length===0&&l9F4AllShards()&&B.f4Drops.length===0;
}
function l9StairPrompt(){
  const B=L9S;
  return B.area==='tower'&&(B.stairsOpen||l9F4LockReady())&&!B.cine&&!B.dead&&
    dist(player.x,player.y,L9_STAIR_GOAL.x,L9_STAIR_GOAL.y)<76;
}

/* ==================== 素材 ==================== */
function l9MustangSprite(){
  const c=l5DrawCar(64,128,{body:'#8c1620',bodyD:'#5e0e15',roof:'#a51c26',glass:'#141a22',kind:'sport'});
  const g=c.getContext('2d');
  P(g,26,12,4,104,'#e8e4dc'); P(g,34,12,4,104,'#e8e4dc');
  P(g,26,12,4,4,'#f6f2ea'); P(g,34,12,4,4,'#f6f2ea');
  P(g,14,10,8,4,'#ffe9b0'); P(g,42,10,8,4,'#ffe9b0');
  P(g,16,120,10,3,'#c8342c'); P(g,38,120,10,3,'#c8342c');
  return c;
}
function l9BoneSprite(){
  const c=makeCanvas(22,12), g=c.getContext('2d');
  P(g,5,4,12,4,'#d8cdb0');
  P(g,5,4,12,1,'#efe6cc');
  P(g,5,7,12,1,'#a89c80');
  for(const [kx,ky] of [[4,3],[4,8],[17,3],[17,8]]){
    g.fillStyle='#d8cdb0'; g.beginPath(); g.arc(kx,ky,3.2,0,6.283); g.fill();
    g.fillStyle='#efe6cc'; g.beginPath(); g.arc(kx-0.7,ky-0.8,1.5,0,6.283); g.fill();
    g.fillStyle='#a89c80'; g.beginPath(); g.arc(kx+0.8,ky+1,1.2,0,6.283); g.fill();
  }
  P(g,9,5,1,2,'#b0a488'); P(g,13,6,2,1,'#b0a488');
  return c;
}
function l9HammerSprite(){
  const c=makeCanvas(40,40), g=c.getContext('2d');
  // 骨柄
  P(g,18,15,5,22,'#d8cdb0');
  P(g,18,15,1,22,'#efe6cc'); P(g,22,15,1,22,'#a89c80');
  for(const kx of [18,23]){
    g.fillStyle='#d8cdb0'; g.beginPath(); g.arc(kx,37,3,0,6.283); g.fill();
    g.fillStyle='#efe6cc'; g.beginPath(); g.arc(kx-0.7,36.2,1.3,0,6.283); g.fill();
  }
  // 缠柄的皮带
  P(g,16,18,9,3,'#4a3a2a'); P(g,16,18,9,1,'#6a5438');
  P(g,16,25,9,2,'#4a3a2a');
  // 锤头：一大块 fused 骨
  g.fillStyle='#cfc4a6';
  g.beginPath();
  g.moveTo(8,6); g.lineTo(32,5); g.lineTo(34,11); g.lineTo(32,17);
  g.lineTo(8,18); g.lineTo(6,12); g.closePath(); g.fill();
  P(g,8,5,24,2,'#e8dfc4');
  P(g,8,16,24,2,'#a89c80');
  for(const kx of [8,32]){
    g.fillStyle='#cfc4a6'; g.beginPath(); g.arc(kx,11,6,0,6.283); g.fill();
    g.fillStyle='#e8dfc4'; g.beginPath(); g.arc(kx-1,9,2.6,0,6.283); g.fill();
    g.fillStyle='#9a8e72'; g.beginPath(); g.arc(kx+1.4,13,2.2,0,6.283); g.fill();
  }
  // 骨髓孔与裂纹
  g.fillStyle='#6a5f4a'; g.beginPath(); g.ellipse(20,11,3.4,2.2,0,0,6.283); g.fill();
  g.fillStyle='#4a4234'; g.beginPath(); g.ellipse(20,11,1.8,1.1,0,0,6.283); g.fill();
  g.strokeStyle='#8a7f66'; g.lineWidth=1;
  g.beginPath(); g.moveTo(13,7); g.lineTo(15,11); g.lineTo(13,15); g.stroke();
  g.beginPath(); g.moveTo(27,6); g.lineTo(25,10); g.lineTo(28,14); g.stroke();
  // 顶骨刺
  g.fillStyle='#e8dfc4';
  for(const sx of [13,20,27]){
    g.beginPath(); g.moveTo(sx-2,6); g.lineTo(sx,1); g.lineTo(sx+2,6); g.closePath(); g.fill();
  }
  return c;
}
function l9BuildArt(){
  l8BuildArt();
  if(ART.l9) return;
  ART.l9={
    mustang:l9MustangSprite(),
    wreck:l5DrawCar(64,128,{body:'#3a3230',bodyD:'#241f1e',roof:'#2c2624',glass:'#0e0d0c',kind:'wreck2'}),
    bone:l9BoneSprite(),
    hammer:l9HammerSprite(),
    roach:l9RoachSprites(),
    spray:l9SpraySprite(),
    heart:l9HeartSprite(),
    parasite:l9ParasiteSprites(),
  };
  const nurses=l3NurseSet();
  ART.l9.nurse=nurses.walk; ART.l9.nurseReach=nurses.reach;
}
/* 蟑螂：道具图标 16px，它只有 6×5，小三倍 */
function l9RoachSprites(){
  const out=[];
  for(let f=0;f<3;f++){
    const c=makeCanvas(6,5), g=c.getContext('2d');
    const lo=f===0?0:(f===1?1:-1);
    g.fillStyle='#1c120c';
    g.fillRect(0,1+lo,1,1); g.fillRect(0,3-lo,1,1);
    g.fillRect(5,1-lo,1,1); g.fillRect(5,3+lo,1,1);
    g.fillStyle='#3a2416'; g.fillRect(1,1,4,3);
    g.fillStyle='#6a4426'; g.fillRect(1,1,4,1);
    g.fillStyle='#241610'; g.fillRect(1,3,4,1); g.fillRect(2,1,1,3);
    g.fillStyle='#160e08'; g.fillRect(4,2,2,1);
    g.fillRect(5,0,1,1); g.fillRect(5,4,1,1);
    out.push(c);
  }
  return out;
}
function l9SpraySprite(){
  const c=makeCanvas(16,16), g=c.getContext('2d');
  // 罐身
  P(g,4,4,8,11,'#3f7a3a');
  P(g,4,4,2,11,'#5c9c50'); P(g,10,4,2,11,'#2a5426');
  P(g,4,14,8,1,'#1e3c1c');
  // 标签
  P(g,5,7,6,5,'#d8e4c0');
  P(g,6,8,4,1,'#2a3a20'); P(g,6,10,4,1,'#2a3a20');
  // 顶盖与喷嘴
  P(g,5,2,6,2,'#2a3a2a');
  P(g,7,0,2,2,'#c8ccd0'); P(g,9,0,2,1,'#8a9096');
  // 喷出来的雾点
  g.globalAlpha=0.7; P(g,12,1,2,1,'#cfe8b0'); P(g,14,2,1,1,'#cfe8b0'); g.globalAlpha=1;
  return c;
}
/* 四层：一颗裸露的巨兽心脏（48×46），暴露时画亮的，缩回时盖肉瓣 */
function l9HeartSprite(){
  const c=makeCanvas(48,46), g=c.getContext('2d');
  // 主体：暗红心肌
  g.fillStyle='#6e1c1c';
  g.beginPath();
  g.moveTo(24,6); g.bezierCurveTo(10,2,2,14,6,26);
  g.bezierCurveTo(9,36,18,42,24,44);
  g.bezierCurveTo(30,42,39,36,42,26);
  g.bezierCurveTo(46,14,38,2,24,6);
  g.closePath(); g.fill();
  // 高光叶
  g.fillStyle='#8a2828';
  g.beginPath(); g.ellipse(17,18,9,12,0.3,0,6.283); g.fill();
  g.fillStyle='#a83838';
  g.beginPath(); g.ellipse(15,15,4.5,7,0.3,0,6.283); g.fill();
  g.globalAlpha=0.6; g.fillStyle='#c85050';
  g.beginPath(); g.ellipse(13,12,2,3.4,0.3,0,6.283); g.fill(); g.globalAlpha=1;
  // 顶部大血管
  P(g,18,0,5,9,'#5e2830'); P(g,26,1,5,8,'#6e3038'); P(g,13,3,4,7,'#4e2028');
  P(g,18,0,2,9,'#8a4048'); P(g,26,1,2,8,'#9a4850');
  // 表面静脉
  g.strokeStyle='#4a1820'; g.lineWidth=1.4;
  g.beginPath(); g.moveTo(24,10); g.quadraticCurveTo(28,22,22,38); g.stroke();
  g.beginPath(); g.moveTo(30,12); g.quadraticCurveTo(36,22,32,34); g.stroke();
  g.beginPath(); g.moveTo(16,14); g.quadraticCurveTo(12,24,18,36); g.stroke();
  // 底部暗核
  g.globalAlpha=0.5; g.fillStyle='#3a0e10';
  g.beginPath(); g.ellipse(26,32,8,6,0,0,6.283); g.fill(); g.globalAlpha=1;
  return c;
}
/* 四层：寄生虫幼体（12×10），三帧蠕动 */
function l9ParasiteSprites(){
  const out=[];
  for(let f=0;f<3;f++){
    const c=makeCanvas(12,10), g=c.getContext('2d');
    const lo=f===0?0:(f===1?1:-1);
    // 半透明乳白虫身
    g.fillStyle='#c8b89a';
    g.beginPath(); g.ellipse(6,5+lo*0.5,5,3.4,0,0,6.283); g.fill();
    g.fillStyle='#e0d4b8';
    g.beginPath(); g.ellipse(5,4+lo*0.5,3.4,2,0,0,6.283); g.fill();
    // 分节
    g.fillStyle='#a89878';
    g.fillRect(4,2+lo,1,6); g.fillRect(7,2-lo,1,6);
    // 头部口器（暗红）
    g.fillStyle='#6e1616'; g.fillRect(9,4+lo,3,2);
    g.fillStyle='#8a2020'; g.fillRect(10,3+lo,1,1); g.fillRect(10,6+lo,1,1);
    // 尾端
    g.fillStyle='#b0a080'; g.fillRect(0,4-lo,2,2);
    // 眼点
    g.fillStyle='#241410'; g.fillRect(8,4+lo,1,1);
    out.push(c);
  }
  return out;
}

/* ==================== 外场地图：停车场 → 公路 → 大厦广场 ==================== */
function l9BuildCityMap(){
  const T=L9_T;
  STRUCTS=[];
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=T.DK;
  // 大厦主体
  l9Fill(20,0,75,10,T.TW);
  // 大堂门洞（可走）
  l9Fill(45,8,50,11,T.GL);
  l9Fill(44,8,44,11,T.TW); l9Fill(51,8,51,11,T.TW);
  // 广场
  l9Fill(16,12,79,27,T.PLZ);
  l9Fill(40,12,55,13,T.SW);
  for(let y=12;y<=27;y++){ l9Set(16,y,T.FN); l9Set(79,y,T.FN); }
  // 南围栏，中间留宽口
  for(let x=16;x<=79;x++){ if(x<40||x>55) l9Set(x,28,T.FN); }
  // 公路 + 人行道
  l9Fill(4,29,91,33,T.AS);
  l9Fill(4,34,91,35,T.SW);
  // 停车场围栏（留大门）
  for(let x=4;x<=91;x++){ if(x<58||x>63){ l9Set(x,36,T.FN); l9Set(x,37,T.FN); } }
  // 停车场
  l9Fill(6,38,89,57,T.LOT);
  for(let y=38;y<=57;y++){ l9Set(5,y,T.FN); l9Set(90,y,T.FN); }
  // 仓库外立面
  l9Fill(5,58,90,63,T.WH);
  // 广场花坛 / 废墟
  for(const p of [[22,15],[73,15],[22,24],[73,24]]) l9Fill(p[0],p[1],p[0]+2,p[1]+1,T.PL);
  for(const p of [[30,20],[66,22],[35,25],[62,14]]) l9Set(p[0],p[1],T.RB);
  // 停车位上的废车
  for(const p of [[24,42],[30,42],[70,44],[76,44],[36,50],[74,52]]) l9Fill(p[0],p[1],p[0]+1,p[1]+3,T.VEH);
  // 主角的野马（停车场）
  l9Fill(62,50,63,53,T.VEH);
  // 广场上的野马（引爆用）
  l9Fill(40,18,41,21,T.VEH);
  PLAYER_SPAWN={x:L9_LOT_SPAWN.x,y:L9_LOT_SPAWN.y};
  DYSON_SPAWN={x:-9999,y:-9999}; DYSON_DOOR={x:-9999,y:-9999}; DYSON_RETREAT={x:-9999,y:-9999};
}

/* ==================== 内场三层：废弃食堂厨房 ==================== */
function l9BuildCanteenMap(){
  const T=L9_T, B=L9S;
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=T.WL;
  l9Fill(L9_ARENA.x0,L9_ARENA.y0,L9_ARENA.x1,L9_ARENA.y1,T.KF);
  const rr=mulberry32(31337);
  for(let y=L9_ARENA.y0;y<=L9_ARENA.y1;y++)for(let x=L9_ARENA.x0;x<=L9_ARENA.x1;x++){
    if(rr()<0.2) l9Set(x,y,T.KF2);
  }
  for(let x=L9_ARENA.x0-1;x<=L9_ARENA.x1+1;x++){ l9Set(x,L9_ARENA.y0-1,T.WF); l9Set(x,L9_ARENA.y1+1,T.WF); }
  for(let y=L9_ARENA.y0-1;y<=L9_ARENA.y1+1;y++){ l9Set(L9_ARENA.x0-1,y,T.WF); l9Set(L9_ARENA.x1+1,y,T.WF); }
  // 南边入口（玩家从这里进来）
  l9Fill(46,55,49,57,T.GL);
  l9Set(45,56,T.WF); l9Set(50,56,T.WF);
  // 电梯厅（北墙，封死）
  l9Fill(30,6,40,8,T.ELV);
  // 楼梯间（东北角，先锁着）
  l9Fill(62,6,67,11,T.WL);
  l9Fill(63,7,66,10,T.STR);
  l9Set(64,11,T.DS); l9Set(65,11,T.DS);
  // 厨房设备带
  for(const s of [[12,9,17,10],[20,9,25,10],[28,9,33,10]]) l9Fill(s[0],s[1],s[2],s[3],T.STV);
  l9Fill(38,9,43,10,T.SNK);
  l9Fill(46,9,56,10,T.CNT);
  for(const s of [[68,8,70,11],[72,8,74,11],[76,8,78,11]]) l9Fill(s[0],s[1],s[2],s[3],T.FRG);
  l9Fill(81,12,84,14,T.TRS);
  l9Fill(16,12,17,13,T.MEAT); l9Fill(58,12,59,13,T.MEAT);
  // 出菜口长台：只留三个缺口能进厨房
  l9Fill(9,15,86,16,T.CNT);
  for(const g of [[24,26],[47,49],[70,72]]) l9Fill(g[0],15,g[1],16,T.KF);
  // 翻倒的餐桌
  const tables=[
    [14,19,17,20],[22,19,25,20],[32,19,35,20],[42,19,45,20],[56,19,59,20],[66,19,69,20],[76,19,79,20],
    [12,26,15,27],[20,26,23,27],[30,26,33,27],[40,26,43,27],[52,26,55,27],[62,26,65,27],[72,26,75,27],[80,26,83,27],
    [16,33,19,34],[26,33,29,34],[36,33,39,34],[46,33,49,34],[58,33,61,34],[68,33,71,34],[78,33,81,34],
    [12,40,15,41],[24,40,27,41],[34,40,37,41],[44,40,47,41],[56,40,59,41],[66,40,69,41],[76,40,79,41],
    [18,47,21,48],[30,47,33,48],[42,47,45,48],[54,47,57,48],[64,47,67,48],[74,47,77,48],
  ];
  for(const s of tables) l9Fill(s[0],s[1],s[2],s[3],T.TBL);
  // 碎椅堆
  for(const p of [[19,22],[41,22],[63,22],[27,29],[51,29],[75,29],[21,36],[45,36],[69,36],
    [33,43],[57,43],[81,43],[25,50],[49,50],[73,50]]) l9Fill(p[0],p[1],p[0]+1,p[1],T.TBL2);
  // 挂在半空的肉色黏液块
  for(const s of [[30,22,31,23],[60,30,61,31],[20,44,21,45],[70,44,71,45],[48,36,49,37]])
    l9Fill(s[0],s[1],s[2],s[3],T.MEAT);
  l9Fill(10,52,12,54,T.TRS); l9Fill(83,52,85,54,T.TRS);
  // 地上黏液：纯装饰，踩上去不减速
  const gr=mulberry32(60606);
  for(let i=0;i<170;i++){
    const x=L9_ARENA.x0+1+((gr()*(L9_ARENA.x1-L9_ARENA.x0-2))|0);
    const y=L9_ARENA.y0+1+((gr()*(L9_ARENA.y1-L9_ARENA.y0-2))|0);
    const t=l9Tile(x,y);
    if(t!==T.KF&&t!==T.KF2) continue;
    const wx=x*32+16, wy=y*32+16;
    if(dist(wx,wy,L9_TOWER_SPAWN.x,L9_TOWER_SPAWN.y)<110) continue;
    if(dist(wx,wy,L9_STAIR_DOOR.x,L9_STAIR_DOOR.y)<80) continue;
    if(dist(wx,wy,L9_F3_FAT.x,L9_F3_FAT.y)<90) continue;
    l9Set(x,y,T.GOO);
  }
  // 天花板垂下来的黏液丝（纯装饰，画在叠加层）
  B.goo=[];
  const sr=mulberry32(90909);
  for(let i=0;i<80;i++){
    B.goo.push({
      x:(L9_ARENA.x0+1+sr()*(L9_ARENA.x1-L9_ARENA.x0-2))*32,
      y:(L9_ARENA.y0+1+sr()*(L9_ARENA.y1-L9_ARENA.y0-2))*32,
      len:16+sr()*42, ph:sr()*6.283, w:2+sr()*3, blob:sr()<0.42,
    });
  }
  PLAYER_SPAWN={x:L9_TOWER_SPAWN.x,y:L9_TOWER_SPAWN.y};
}

/* ==================== 内场四层：巨兽体内 ==================== */
function l9BuildBodyMap(){
  const T=L9_T, B=L9S;
  STRUCTS=[];
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=T.BW;
  l9Fill(L9_ARENA.x0,L9_ARENA.y0,L9_ARENA.x1,L9_ARENA.y1,T.BF);
  // 胃壁地面：肉色褶皱 + 血管 + 黏液
  const rr=mulberry32(424242);
  for(let y=L9_ARENA.y0;y<=L9_ARENA.y1;y++)for(let x=L9_ARENA.x0;x<=L9_ARENA.x1;x++){
    const v=rr();
    if(v<0.18) l9Set(x,y,T.BF2);
    else if(v<0.26) l9Set(x,y,T.VEIN);
    else if(v<0.32) l9Set(x,y,T.GORE);
  }
  // 肉壁墙脚
  for(let x=L9_ARENA.x0-1;x<=L9_ARENA.x1+1;x++){ l9Set(x,L9_ARENA.y0-1,T.BW); l9Set(x,L9_ARENA.y1+1,T.BW); }
  for(let y=L9_ARENA.y0-1;y<=L9_ARENA.y1+1;y++){ l9Set(L9_ARENA.x0-1,y,T.BW); l9Set(L9_ARENA.x1+1,y,T.BW); }
  // 南边入口（玩家从这里进来）
  l9Fill(46,55,49,57,T.GL);
  l9Set(45,56,T.BW); l9Set(50,56,T.BW);
  // 楼梯间（东北角，巨兽死了才开）
  l9Fill(62,6,67,11,T.BW);
  l9Fill(63,7,66,10,T.STR);
  l9Set(64,11,T.DS); l9Set(65,11,T.DS);
  // 三颗心脏的器官腔
  l9Fill(18,14,26,22,T.ORG);
  l9Fill(70,28,78,36,T.ORG);
  l9Fill(42,42,50,50,T.ORG);
  // 肋骨：横竖交错的骨柱，把体内隔成巷道
  const ribs=[
    [14,12,15,24],[30,10,31,20],[30,26,31,40],[40,14,41,26],
    [54,10,55,22],[54,30,55,44],[64,20,65,30],[64,38,65,50],
    [80,14,81,26],[80,34,81,48],
    [18,30,26,31],[36,34,44,35],[60,16,68,17],[70,44,78,45],
    [22,48,30,49],[52,50,58,51],
  ];
  for(const s of ribs) l9Fill(s[0],s[1],s[2],s[3],T.RIB);
  // 酸液池：散在巷道里，避开出生点 / 心脏 / 楼梯口
  const ar=mulberry32(60660);
  let placed=0, guard=0;
  while(placed<22&&guard++<1200){
    const x=L9_ARENA.x0+2+((ar()*(L9_ARENA.x1-L9_ARENA.x0-5))|0);
    const y=L9_ARENA.y0+2+((ar()*(L9_ARENA.y1-L9_ARENA.y0-5))|0);
    const wx=x*32+16, wy=y*32+16;
    if(dist(wx,wy,L9_TOWER_SPAWN.x,L9_TOWER_SPAWN.y)<130) continue;
    if(dist(wx,wy,L9_STAIR_DOOR.x,L9_STAIR_DOOR.y)<90) continue;
    if(L9_F4_HEARTS.some(h=>dist(wx,wy,h.x,h.y)<100)) continue;
    let ok=true;
    for(let dy=0;dy<2;dy++)for(let dx=0;dx<3;dx++){
      const t=l9Tile(x+dx,y+dy);
      if(t!==T.BF&&t!==T.BF2&&t!==T.VEIN&&t!==T.GORE){ ok=false; }
    }
    if(!ok) continue;
    l9Fill(x,y,x+2,y+1,T.ACID); placed++;
  }
  // 天花板垂下来的肉丝（纯装饰，画在叠加层）
  B.goo=[];
  const sr=mulberry32(90990);
  for(let i=0;i<90;i++){
    B.goo.push({
      x:(L9_ARENA.x0+1+sr()*(L9_ARENA.x1-L9_ARENA.x0-2))*32,
      y:(L9_ARENA.y0+1+sr()*(L9_ARENA.y1-L9_ARENA.y0-2))*32,
      len:16+sr()*46, ph:sr()*6.283, w:2+sr()*3, blob:sr()<0.5,
    });
  }
  PLAYER_SPAWN={x:L9_TOWER_SPAWN.x,y:L9_TOWER_SPAWN.y};
}

/* ==================== 内场五层：停电病房 ==================== */
function l9BuildWardMap(){
  const T=L9_T, B=L9S;
  STRUCTS=[];
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=T.F5W;
  l9Fill(L9_ARENA.x0,L9_ARENA.y0,L9_ARENA.x1,L9_ARENA.y1,T.F5F);
  const rr=mulberry32(50505);
  for(let y=L9_ARENA.y0;y<=L9_ARENA.y1;y++)for(let x=L9_ARENA.x0;x<=L9_ARENA.x1;x++){
    if(rr()<0.18) l9Set(x,y,T.F5F2);
  }
  for(let x=L9_ARENA.x0-1;x<=L9_ARENA.x1+1;x++){ l9Set(x,L9_ARENA.y0-1,T.F5W); l9Set(x,L9_ARENA.y1+1,T.F5W); }
  for(let y=L9_ARENA.y0-1;y<=L9_ARENA.y1+1;y++){ l9Set(L9_ARENA.x0-1,y,T.F5W); l9Set(L9_ARENA.x1+1,y,T.F5W); }
  l9Fill(46,55,49,57,T.F5D);
  l9Set(45,56,T.F5W); l9Set(50,56,T.F5W);
  l9Fill(62,6,67,11,T.F5W);
  l9Fill(63,7,66,11,T.STR);
  for(const y of [18,33,48]){
    l9Fill(10,y,85,y+1,T.F5W);
    for(const g of [[18,21],[44,51],[73,76]]) l9Fill(g[0],y,g[1],y+1,T.F5D);
  }
  for(const x of [29,65]){
    for(const s of [[8,17],[21,32],[37,47],[52,55]]) l9Fill(x,s[0],x+1,s[1],T.F5W);
  }
  for(const x of [42,52]){
    for(const y of [22,39]) l9Fill(x,y,x+1,y+5,T.F5W);
    l9Set(x,25,T.F5D); l9Set(x+1,25,T.F5D);
    l9Set(x,42,T.F5D); l9Set(x+1,42,T.F5D);
  }
  const beds=[
    [12,10,15,11],[34,10,37,11],[70,9,73,10],[80,13,83,14],
    [13,22,16,23],[22,25,25,26],[35,22,38,23],[55,22,58,23],[70,22,73,23],[80,25,83,26],
    [12,37,15,38],[21,40,24,41],[34,37,37,38],[55,37,58,38],[70,39,73,40],[80,42,83,43],
    [13,52,16,53],[23,52,26,53],[35,52,38,53],[55,52,58,53],[70,52,73,53],[80,52,83,53],
  ];
  for(const s of beds) l9Fill(s[0],s[1],s[2],s[3],T.BED);
  for(const p of [[11,16],[27,16],[33,16],[59,16],[68,16],[84,16],
    [11,31],[27,31],[33,31],[59,31],[68,31],[84,31],
    [11,46],[27,46],[33,46],[59,46],[68,46],[84,46]]) l9Fill(p[0],p[1],p[0]+1,p[1],T.CAB);
  for(const s of [[17,8,17,15],[77,8,77,15],[17,23,17,31],[77,23,77,31],[17,38,17,46],[77,38,77,46]])
    l9Fill(s[0],s[1],s[2],s[3],T.CUR);
  B.goo=[];
  PLAYER_SPAWN={x:L9_TOWER_SPAWN.x,y:L9_TOWER_SPAWN.y};
}

/* ==================== 内场地图：六层空旷办公区 ==================== */
function l9BuildMotherMap(){
  const T=L9_T, rr=mulberry32(60606);
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=T.WL;
  l9Fill(L9_ARENA.x0,L9_ARENA.y0,L9_ARENA.x1,L9_ARENA.y1,T.FL);
  for(let y=L9_ARENA.y0;y<=L9_ARENA.y1;y++)for(let x=L9_ARENA.x0;x<=L9_ARENA.x1;x++){
    if(rr()<0.13) l9Set(x,y,T.FL2);
  }
  for(let x=L9_ARENA.x0-1;x<=L9_ARENA.x1+1;x++){ l9Set(x,L9_ARENA.y0-1,T.WF); l9Set(x,L9_ARENA.y1+1,T.WF); }
  for(let y=L9_ARENA.y0-1;y<=L9_ARENA.y1+1;y++){ l9Set(L9_ARENA.x0-1,y,T.WF); l9Set(L9_ARENA.x1+1,y,T.WF); }
  l9Fill(46,55,49,57,T.GL);
  l9Set(45,56,T.WF); l9Set(50,56,T.WF);
  // 桌椅全部堆到墙边，中间留给 Boss 和玩家周旋
  const piles=[
    [11,10,17,12],[20,9,25,11],[70,9,75,11],[78,10,84,12],
    [10,21,16,24],[10,32,16,35],[10,43,16,46],
    [79,21,85,24],[79,32,85,35],[79,43,85,46],
    [22,49,29,52],[34,51,42,53],[54,51,62,53],[67,49,74,52],
    [28,8,38,10],[58,8,68,10],
  ];
  for(let i=0;i<piles.length;i++){
    const p=piles[i];
    l9Fill(p[0],p[1],p[2],p[3],i%3===0?T.GLS:T.CB);
    l9Fill(p[0],p[1],Math.min(p[2],p[0]+2),p[3],T.DSK);
    if(i%2===0) l9Fill(p[0]+1,p[1],p[0]+2,p[1]+1,T.RUB);
  }
  for(const p of [[24,20],[48,20],[72,20],[24,40],[48,40],[72,40]]){
    l9Fill(p[0],p[1],p[0]+1,p[1]+1,T.PLR);
  }
  l9Fill(44,8,52,10,T.STR);
  l9Set(47,10,T.DS); l9Set(48,10,T.DS);
  PLAYER_SPAWN={x:L9_TOWER_SPAWN.x,y:L9_TOWER_SPAWN.y};
}

/* ==================== 内场地图：一层办公区 ==================== */
function l9BuildTowerMap(){
  const T=L9_T;
  STRUCTS=[];
  if((L9S.floor||1)===6){ l9BuildMotherMap(); return; }
  if((L9S.floor||1)===5){ l9BuildWardMap(); return; }
  if((L9S.floor||1)===4){ l9BuildBodyMap(); return; }
  if((L9S.floor||1)===3){ l9BuildCanteenMap(); return; }
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=T.WL;
  l9Fill(L9_ARENA.x0,L9_ARENA.y0,L9_ARENA.x1,L9_ARENA.y1,T.FL);
  const rr=mulberry32(90210);
  for(let y=L9_ARENA.y0;y<=L9_ARENA.y1;y++)for(let x=L9_ARENA.x0;x<=L9_ARENA.x1;x++){
    if(rr()<0.16) l9Set(x,y,T.FL2);
  }
  // 墙脚
  for(let x=L9_ARENA.x0-1;x<=L9_ARENA.x1+1;x++){ l9Set(x,L9_ARENA.y0-1,T.WF); l9Set(x,L9_ARENA.y1+1,T.WF); }
  for(let y=L9_ARENA.y0-1;y<=L9_ARENA.y1+1;y++){ l9Set(L9_ARENA.x0-1,y,T.WF); l9Set(L9_ARENA.x1+1,y,T.WF); }
  // 南边入口（玩家从这里进来）
  l9Fill(46,55,49,57,T.GL);
  l9Set(45,56,T.WF); l9Set(50,56,T.WF);
  // 电梯厅（北墙）
  l9Fill(30,6,40,8,T.ELV);
  // 楼梯间（东北角，先锁着）
  l9Fill(62,6,67,11,T.WL);
  l9Fill(63,7,66,10,T.STR);
  l9Set(64,11,T.DS); l9Set(65,11,T.DS);
  // 前台
  l9Fill(40,48,46,49,T.DSK); l9Fill(49,48,55,49,T.DSK);
  // 工位隔断：一层稀疏，二层加密成横带 + 窄巷
  const F=L9S.floor||1;
  const blocks=F===2?[
    [12,13,30,14],[34,13,52,14],[56,13,60,14],[68,13,74,14],[78,13,84,14],
    [10,19,24,20],[28,19,44,20],[48,19,64,20],[68,19,84,20],
    [12,25,30,26],[34,25,52,26],[56,25,74,26],[78,25,84,26],
    [10,31,24,32],[28,31,44,32],[48,31,64,32],[68,31,84,32],
    [12,37,30,38],[34,37,52,38],[56,37,74,38],[78,37,84,38],
    [10,43,24,44],[28,43,44,44],[48,43,64,44],[68,43,84,44],
    [14,49,34,50],[40,49,58,50],[64,49,82,50],
    [26,15,26,18],[54,15,54,18],[26,27,26,30],[54,27,54,30],[26,39,26,42],[54,39,54,42],
  ]:[
    [14,16,24,17],[14,22,24,23],[14,28,20,29],
    [30,14,38,15],[30,20,38,21],
    [44,16,52,17],[44,22,52,23],
    [60,18,70,19],[60,24,70,25],
    [74,14,82,15],[74,22,82,23],
    [16,36,26,37],[32,36,40,37],[56,36,66,37],[72,36,82,37],
    [20,44,28,45],[62,44,72,45],
  ];
  for(const s of blocks) l9Fill(s[0],s[1],s[2],s[3],T.CB);
  // 玻璃会议室隔断
  const glass=F===2?[[26,8,26,12],[56,8,56,12],[40,21,40,24],[62,33,62,36]]
    :[[26,8,26,12],[56,8,56,12],[72,28,72,34],[22,28,22,34]];
  for(const s of glass) l9Fill(s[0],s[1],s[2],s[3],T.GLS);
  // 承重柱
  for(const p of [[24,20],[48,20],[72,20],[24,40],[48,40],[72,40],[36,30],[60,30]]){
    l9Fill(p[0],p[1],p[0]+1,p[1]+1,T.PLR);
  }
  // 绿植槽
  const planters=F===2?[[18,17],[70,17],[30,41],[66,41]]:[[12,32],[84,32],[40,44],[56,44]];
  for(const p of planters) l9Fill(p[0],p[1],p[0]+1,p[1],T.PLT);
  // 散落的桌子与瓦砾
  const desks=F===2?[[36,17],[58,23],[36,35],[58,41],[36,47]]:[[34,26],[50,32],[66,40],[18,50],[78,48]];
  for(const p of desks) l9Fill(p[0],p[1],p[0]+2,p[1],T.DSK);
  const rb=mulberry32(F===2?777:4242);
  const nRub=F===2?12:26;
  for(let i=0;i<nRub;i++){
    const x=L9_ARENA.x0+2+((rb()*(L9_ARENA.x1-L9_ARENA.x0-4))|0);
    const y=L9_ARENA.y0+2+((rb()*(L9_ARENA.y1-L9_ARENA.y0-4))|0);
    const wx=x*32+16, wy=y*32+16;
    if(dist(wx,wy,L9_DOG_CORNER.x,L9_DOG_CORNER.y)<80) continue;
    if(dist(wx,wy,L9_TOWER_SPAWN.x,L9_TOWER_SPAWN.y)<100) continue;
    if(dist(wx,wy,L9_STAIR_DOOR.x,L9_STAIR_DOOR.y)<80) continue;
    if(dist(wx,wy,L9_F2_DROP.x,L9_F2_DROP.y)<70) continue;
    if(F===2&&L9_F2_DOG_SPOTS.some(s=>dist(wx,wy,s[0]*32+16,s[1]*32+16)<70)) continue;
    if(l9Tile(x,y)===T.FL||l9Tile(x,y)===T.FL2) l9Set(x,y,T.RUB);
  }
  PLAYER_SPAWN={x:L9_TOWER_SPAWN.x,y:L9_TOWER_SPAWN.y};
}
function l9BuildMap(){
  if(L9S.area==='tower') l9BuildTowerMap(); else l9BuildCityMap();
}

/* ---------- 地块颜色（边缘融合用） ---------- */
function l9TileCol(t){
  const T=L9_T;
  switch(t){
    case T.LOT: return '#2e2b28';
    case T.AS: return '#1b1d22';
    case T.SW: return '#3a3c40';
    case T.PLZ: return '#33353c';
    case T.GL: return '#2b3340';
    case T.TW: return '#141a24';
    case T.WH: return '#23262b';
    case T.FN: return '#2a2d31';
    case T.PL: return '#2b3327';
    case T.DK: return '#08090c';
    case T.RB: return '#3b3a36';
    case T.VEH: return '#26262a';
    case T.FL: return '#3d3a36';
    case T.FL2: return '#35322e';
    case T.WL: return '#15161b';
    case T.WF: return '#282a31';
    case T.DS: return '#4a3a2a';
    case T.CB: return '#4a4640';
    case T.PLR: return '#33353c';
    case T.STR: return '#3a3d44';
    case T.GLS: return '#2a3644';
    case T.PLT: return '#2f3a2c';
    case T.ELV: return '#2c3038';
    case T.RUB: return '#3b3a36';
    case T.DSK: return '#54432f';
    case T.KF: return '#2b2a26';
    case T.KF2: return '#24231f';
    case T.GOO: return '#33301f';
    case T.TBL: return '#4a3a26';
    case T.TBL2: return '#3a3128';
    case T.CNT: return '#4e5258';
    case T.STV: return '#2e3136';
    case T.FRG: return '#565c62';
    case T.SNK: return '#464c52';
    case T.TRS: return '#2f2c24';
    case T.MEAT: return '#6a4038';
    case T.BF: return '#3a2422';
    case T.BF2: return '#33201e';
    case T.BW: return '#241416';
    case T.RIB: return '#5c5448';
    case T.ACID: return '#2c3a1c';
    case T.VEIN: return '#40242a';
    case T.ORG: return '#4a2a28';
    case T.GORE: return '#3a2418';
    case T.F5F: return '#303332';
    case T.F5F2: return '#282b2b';
    case T.F5W: return '#171d20';
    case T.F5D: return '#111719';
    case T.BED: return '#626b66';
    case T.CAB: return '#485450';
    case T.CUR: return '#384b45';
    default: return '#33353c';
  }
}

/* ---------- 外场贴图 ---------- */
function l9CityTile(g,tx,ty,t){
  const T=L9_T, r=l9Rng(tx,ty,11);
  const X=(x,y,w,h,c)=>P(g,x,y,w,h,c);
  switch(t){
    case T.LOT:{
      X(0,0,32,32,'#2e2b28');
      for(let i=0;i<10;i++) X(r()*30|0,r()*30|0,2,1,r()<0.5?'#3a3630':'#242220');
      if(r()<0.14) X(r()*24|0,r()*24|0,5,3,'#26241f');
      break;
    }
    case T.AS:{
      X(0,0,32,32,'#1b1d22');
      for(let i=0;i<8;i++) X(r()*30|0,r()*30|0,2,1,'#23262c');
      if(r()<0.1) X(r()*20|0,r()*20|0,8,2,'#15171b');
      break;
    }
    case T.SW:{
      X(0,0,32,32,'#3a3c40');
      X(0,0,32,1,'#45474c'); X(0,31,32,1,'#2c2e32');
      X(15,0,1,32,'#313337');
      for(let i=0;i<5;i++) X(r()*30|0,r()*30|0,1,1,'#45474c');
      break;
    }
    case T.PLZ:{
      X(0,0,32,32,'#33353c');
      X(0,0,32,1,'#3d3f47'); X(0,0,1,32,'#3d3f47');
      X(0,31,32,1,'#282a30'); X(31,0,1,32,'#282a30');
      for(let i=0;i<4;i++) X(2+r()*28|0,2+r()*28|0,1,1,'#3b3d45');
      if(r()<0.08) X(r()*22|0,r()*22|0,7,4,'#2b2d33');
      break;
    }
    case T.GL:{
      X(0,0,32,32,'#2b3340');
      X(0,0,32,1,'#3a4658'); X(0,31,32,1,'#1e242e');
      X(0,0,1,32,'#3a4658'); X(31,0,1,32,'#1e242e');
      g.globalAlpha=0.18; X(4,4,10,24,'#7fa8cc'); g.globalAlpha=1;
      break;
    }
    case T.TW:{
      X(0,0,32,32,'#141a24');
      X(0,0,32,2,'#1d2531'); X(0,30,32,2,'#0d1118');
      X(2,4,28,24,'#0f1620');
      const lit=r();
      if(lit<0.2){ g.globalAlpha=0.5; X(4,6,24,20,'#c8a86a'); g.globalAlpha=0.22; X(4,6,24,20,'#ffe0a0'); g.globalAlpha=1; }
      else if(lit<0.3){ g.globalAlpha=0.28; X(4,6,24,20,'#5c7898'); g.globalAlpha=1; }
      X(15,4,2,24,'#1d2531'); X(2,15,28,2,'#1d2531');
      break;
    }
    case T.WH:{
      X(0,0,32,32,'#23262b');
      for(let y=0;y<32;y+=6){ X(0,y,32,1,'#2c3036'); X(0,y+5,32,1,'#1a1d21'); }
      if(r()<0.2) X(r()*24|0,r()*24|0,6,3,'#3a2f24');
      break;
    }
    case T.FN:{
      X(0,0,32,32,'#101216');
      g.strokeStyle='#3c4148'; g.lineWidth=1;
      for(let i=-32;i<64;i+=8){
        g.beginPath(); g.moveTo(i,0); g.lineTo(i+32,32); g.stroke();
        g.beginPath(); g.moveTo(i+32,0); g.lineTo(i,32); g.stroke();
      }
      X(0,0,32,2,'#4a5058'); X(0,30,32,2,'#22262b');
      X(0,0,2,32,'#4a5058'); X(30,0,2,32,'#22262b');
      break;
    }
    case T.PL:{
      X(0,0,32,32,'#2b3327');
      X(0,0,32,3,'#4a4a44'); X(0,29,32,3,'#22241f');
      for(let i=0;i<7;i++){
        const bx=3+r()*26|0, by=6+r()*20|0;
        X(bx,by,3,4,r()<0.5?'#3c4c34':'#2c3a26');
      }
      break;
    }
    case T.RB:{
      X(0,0,32,32,'#33353c');
      for(let i=0;i<6;i++) X(2+r()*24|0,4+r()*22|0,4+r()*5|0,3+r()*3|0,r()<0.5?'#4a4844':'#2a2926');
      break;
    }
    case T.VEH:{ X(0,0,32,32,'#26262a'); break; }
    default:{ X(0,0,32,32,'#08090c'); break; }
  }
}

/* ---------- 内场贴图 ---------- */
function l9TowerTile(g,tx,ty,t){
  const T=L9_T, r=l9Rng(tx,ty,29);
  const X=(x,y,w,h,c)=>P(g,x,y,w,h,c);
  switch(t){
    case T.FL: case T.FL2:{
      const base=t===T.FL?'#3d3a36':'#35322e';
      X(0,0,32,32,base);
      X(0,0,32,1,'#45423c'); X(0,31,32,1,'#2c2a26');
      X(0,0,1,32,'#45423c'); X(31,0,1,32,'#2c2a26');
      for(let i=0;i<5;i++) X(2+r()*28|0,2+r()*28|0,1,1,r()<0.5?'#47443e':'#2f2d29');
      if(r()<0.07) X(r()*22|0,r()*22|0,8,5,'#332f2b');
      break;
    }
    case T.WL:{
      X(0,0,32,32,'#15161b');
      X(0,0,32,2,'#1e2027'); X(0,30,32,2,'#0d0e12');
      if(r()<0.2) X(r()*24|0,4+r()*20|0,5,3,'#1c1e25');
      break;
    }
    case T.WF:{
      X(0,0,32,32,'#282a31');
      X(0,0,32,3,'#33353d'); X(0,29,32,3,'#1b1d22');
      X(0,0,2,32,'#33353d'); X(30,0,2,32,'#1b1d22');
      break;
    }
    case T.DS:{
      X(0,0,32,32,'#4a3a2a');
      X(2,2,28,28,'#5c4834'); X(4,4,24,10,'#6a5440'); X(4,18,24,10,'#6a5440');
      X(24,15,3,3,'#c8a86a');
      X(0,0,32,2,'#2e241a'); X(0,30,32,2,'#2e241a');
      break;
    }
    case T.CB:{
      X(0,0,32,32,'#4a4640');
      X(0,0,32,4,'#5c5850'); X(0,4,32,1,'#2e2c28');
      X(0,28,32,4,'#38352f');
      for(let i=0;i<4;i++) X(2+r()*28|0,7+r()*18|0,2,2,'#56524a');
      if(r()<0.3) X(r()*20|0,8+r()*14|0,7,5,'#3a4a5a');
      break;
    }
    case T.PLR:{
      X(0,0,32,32,'#33353c');
      X(2,0,28,32,'#3d3f47'); X(4,0,4,32,'#474952');
      X(0,0,32,3,'#282a30'); X(0,29,32,3,'#22242a');
      break;
    }
    case T.STR:{
      X(0,0,32,32,'#3a3d44');
      for(let y=0;y<32;y+=8){ X(0,y,32,2,'#474a52'); X(0,y+7,32,1,'#2a2c32'); }
      X(0,0,2,32,'#474a52'); X(30,0,2,32,'#2a2c32');
      break;
    }
    case T.GLS:{
      X(0,0,32,32,'#2a3644');
      g.globalAlpha=0.3; X(2,2,28,28,'#5c7898'); g.globalAlpha=1;
      X(0,0,32,2,'#4a5a6c'); X(0,30,32,2,'#1c242e');
      X(15,0,2,32,'#4a5a6c');
      g.globalAlpha=0.2; X(4,4,8,24,'#9fc0dc'); g.globalAlpha=1;
      break;
    }
    case T.PLT:{
      X(0,0,32,32,'#2f3a2c');
      X(0,0,32,4,'#4a4a44'); X(0,28,32,4,'#22241f');
      for(let i=0;i<8;i++) X(2+r()*28|0,5+r()*20|0,3,4,r()<0.5?'#3c5234':'#2a3c24');
      break;
    }
    case T.ELV:{
      X(0,0,32,32,'#2c3038');
      X(2,2,28,28,'#3a3f48'); X(15,2,2,28,'#22262c');
      X(4,4,10,24,'#454b55'); X(18,4,10,24,'#454b55');
      X(0,0,32,2,'#4a5058');
      if(r()<0.4){ g.globalAlpha=0.5; X(13,14,6,3,'#c86a4a'); g.globalAlpha=1; }
      break;
    }
    case T.RUB:{
      X(0,0,32,32,'#3d3a36');
      for(let i=0;i<6;i++) X(2+r()*24|0,4+r()*22|0,4+r()*5|0,3+r()*3|0,r()<0.5?'#4a4844':'#2a2926');
      break;
    }
    case T.DSK:{
      X(0,0,32,32,'#54432f');
      X(0,0,32,4,'#6a5540'); X(0,28,32,4,'#3a2e20');
      for(let i=0;i<3;i++) X(3+r()*24|0,7+r()*16|0,5,3,'#4a3a28');
      if(r()<0.4) X(r()*18|0,8+r()*12|0,9,6,'#2a3644');
      break;
    }
    /* ---- 三层：废弃食堂厨房 ---- */
    case T.KF: case T.KF2:{
      const base=t===T.KF?'#2b2a26':'#24231f';
      X(0,0,32,32,base);
      X(0,0,32,1,'#35332c'); X(0,16,32,1,'#1c1b17');
      X(0,0,1,32,'#35332c'); X(16,0,1,32,'#1c1b17');
      for(let i=0;i<6;i++) X(2+r()*28|0,2+r()*28|0,1,1,r()<0.5?'#3a382f':'#1e1d19');
      if(r()<0.2){ g.globalAlpha=0.4; X(r()*20|0,r()*20|0,9,6,'#1a1712'); g.globalAlpha=1; }
      if(t===T.KF2&&r()<0.5){ X(4+r()*16|0,3,1,12,'#15140f'); X(12,8+r()*12|0,10,1,'#15140f'); }
      break;
    }
    case T.GOO:{
      X(0,0,32,32,'#2b2a26');
      X(0,0,32,1,'#35332c'); X(0,16,32,1,'#1c1b17'); X(16,0,1,32,'#1c1b17');
      // 一摊黄绿黏液
      g.fillStyle='#4a4a22'; g.beginPath(); g.ellipse(16,17,13,9,0,0,6.283); g.fill();
      g.fillStyle='#5e6028'; g.beginPath(); g.ellipse(15,16,10,6.5,0,0,6.283); g.fill();
      g.fillStyle='#7a7c34'; g.beginPath(); g.ellipse(13,14,5,3,0,0,6.283); g.fill();
      g.globalAlpha=0.55; g.fillStyle='#b8bc62';
      g.beginPath(); g.ellipse(12,13,2.4,1.3,0,0,6.283); g.fill();
      g.globalAlpha=1;
      for(let i=0;i<4;i++){
        const a=r()*6.283, d=10+r()*5;
        g.fillStyle='#4a4a22';
        g.beginPath(); g.arc(16+Math.cos(a)*d,17+Math.sin(a)*d*0.7,1.4+r()*1.6,0,6.283); g.fill();
      }
      if(r()<0.4){ X(6+r()*18|0,24+r()*5|0,2,3,'#5e6028'); }
      break;
    }
    case T.TBL:{
      X(0,0,32,32,'#2b2a26');
      // 翻倒的桌面：侧立的板 + 朝天的桌腿
      X(1,7,30,17,'#4a3a26');
      X(1,7,30,3,'#6a5436'); X(1,21,30,3,'#2e2418');
      X(1,7,2,17,'#5c4830'); X(29,7,2,17,'#33281a');
      for(let i=0;i<4;i++) X(4+r()*24|0,11+r()*9|0,4,1,'#3a2d1d');
      // 桌腿
      X(4,2,3,6,'#5c4830'); X(25,2,3,6,'#5c4830');
      X(4,2,3,1,'#7a6242'); X(25,2,3,1,'#7a6242');
      X(6,24,3,6,'#4a3a26'); X(23,24,3,6,'#4a3a26');
      // 腐食与餐盘
      if(r()<0.7){
        g.fillStyle='#8a8c86'; g.beginPath(); g.ellipse(11+r()*10,15,5,3,0,0,6.283); g.fill();
        g.fillStyle='#4a5a30'; g.beginPath(); g.ellipse(11+r()*10,15,3,1.8,0,0,6.283); g.fill();
      }
      g.globalAlpha=0.6; X(2+r()*20|0,25+r()*4|0,6,3,'#3a4a22'); g.globalAlpha=1;
      break;
    }
    case T.TBL2:{
      X(0,0,32,32,'#2b2a26');
      // 碎椅堆
      X(3,12,12,4,'#4a3a26'); X(3,12,12,1,'#6a5436');
      X(17,16,12,4,'#3a3128'); X(17,16,12,1,'#54483a');
      X(6,16,3,10,'#4a3a26'); X(22,20,3,8,'#3a3128');
      X(12,6,3,8,'#54483a'); X(12,6,3,1,'#6a5c48');
      X(2,26,28,3,'#241f18');
      for(let i=0;i<5;i++) X(2+r()*28|0,4+r()*24|0,2,2,r()<0.5?'#5c4830':'#2e2418');
      g.globalAlpha=0.5; X(8+r()*14|0,22+r()*5|0,7,3,'#3a4a22'); g.globalAlpha=1;
      break;
    }
    case T.CNT:{
      X(0,0,32,32,'#2b2a26');
      // 不锈钢出菜台
      X(0,4,32,24,'#4e5258');
      X(0,4,32,3,'#6e747a'); X(0,25,32,3,'#33373c');
      X(0,10,32,1,'#3f4348');
      for(let i=0;i<3;i++) X(2+r()*26|0,12+r()*11|0,6,1,'#5e646a');
      // 台上的餐盘与残羹
      if(r()<0.55){
        g.fillStyle='#9a9c96'; g.beginPath(); g.ellipse(8+r()*16,17,6,3.4,0,0,6.283); g.fill();
        g.fillStyle='#5a4a28'; g.beginPath(); g.ellipse(8+r()*16,17,3.6,2,0,0,6.283); g.fill();
      }
      g.globalAlpha=0.45; X(r()*22|0,20+r()*5|0,8,3,'#4a4a22'); g.globalAlpha=1;
      X(0,0,32,4,'#22252a'); X(0,28,32,4,'#1a1c20');
      break;
    }
    case T.STV:{
      X(0,0,32,32,'#2e3136');
      X(0,0,32,3,'#42464c'); X(0,29,32,3,'#1c1e22');
      // 四个灶眼
      for(const [bx,by] of [[8,9],[23,9],[8,22],[23,22]]){
        g.fillStyle='#1a1c20'; g.beginPath(); g.arc(bx,by,6,0,6.283); g.fill();
        g.strokeStyle='#4a4e54'; g.lineWidth=1;
        g.beginPath(); g.arc(bx,by,5,0,6.283); g.stroke();
        g.fillStyle='#33373c'; g.beginPath(); g.arc(bx,by,2,0,6.283); g.fill();
      }
      g.globalAlpha=0.5; X(2+r()*20|0,14+r()*6|0,9,3,'#3a2a18'); g.globalAlpha=1;
      if(r()<0.4){ X(14,4,4,2,'#6a4a2a'); }
      break;
    }
    case T.FRG:{
      X(0,0,32,32,'#565c62');
      X(2,1,28,30,'#666c72');
      X(2,1,28,2,'#7e848a'); X(2,29,28,2,'#3e4348');
      X(2,15,28,2,'#3e4348');
      X(25,5,3,7,'#9aa0a6'); X(25,19,3,7,'#9aa0a6');
      for(let i=0;i<4;i++) X(4+r()*20|0,3+r()*24|0,3,2,'#4a5056');
      // 门缝里渗出来的东西
      g.globalAlpha=0.7; X(2,16,28,2,'#3a2a1a'); g.globalAlpha=1;
      if(r()<0.5){ g.globalAlpha=0.6; X(6+r()*14|0,20+r()*8|0,7,4,'#4a0e0e'); g.globalAlpha=1; }
      break;
    }
    case T.SNK:{
      X(0,0,32,32,'#464c52');
      X(0,0,32,3,'#5e646a'); X(0,29,32,3,'#2c3034');
      X(4,7,24,18,'#2a2e32');
      X(5,8,22,16,'#33383c');
      // 积着的脏水
      g.fillStyle='#3a3a20'; g.beginPath(); g.ellipse(16,17,10,6,0,0,6.283); g.fill();
      g.globalAlpha=0.5; g.fillStyle='#5e6028';
      g.beginPath(); g.ellipse(14,15,5,3,0,0,6.283); g.fill(); g.globalAlpha=1;
      // 水龙头
      X(14,1,4,7,'#8e949a'); X(14,1,4,1,'#b0b6bc'); X(16,6,3,3,'#6e747a');
      if(r()<0.5){ X(17,9,1,4,'#5e6028'); }
      break;
    }
    case T.TRS:{
      X(0,0,32,32,'#2f2c24');
      // 垃圾袋
      for(let i=0;i<3;i++){
        const bx=3+r()*18, by=6+r()*14;
        g.fillStyle=r()<0.5?'#1e2024':'#26282c';
        g.beginPath(); g.ellipse(bx+6,by+6,8,7,0,0,6.283); g.fill();
        g.fillStyle='#33363c'; g.beginPath(); g.ellipse(bx+4,by+3,3,2,0,0,6.283); g.fill();
      }
      // 洒出来的腐食与骨头
      for(let i=0;i<7;i++) X(2+r()*28|0,2+r()*28|0,3,2,r()<0.5?'#4a4a22':'#3a2a18');
      if(r()<0.6){ X(6+r()*16|0,20+r()*8|0,8,2,'#c8c0a4'); X(6+r()*16|0,20+r()*8|0,2,3,'#c8c0a4'); }
      g.globalAlpha=0.5; X(r()*20|0,26,10,4,'#4a4a22'); g.globalAlpha=1;
      break;
    }
    case T.MEAT:{
      X(0,0,32,32,'#2b2a26');
      // 一大块肉色黏液，半挂在半空
      g.fillStyle='#5a3630'; g.beginPath(); g.ellipse(16,15,14,12,0,0,6.283); g.fill();
      g.fillStyle='#7a4a40'; g.beginPath(); g.ellipse(15,13,11,9,0,0,6.283); g.fill();
      g.fillStyle='#96604e'; g.beginPath(); g.ellipse(13,11,6,4.5,0,0,6.283); g.fill();
      g.globalAlpha=0.5; g.fillStyle='#c08a70';
      g.beginPath(); g.ellipse(11,9,2.6,1.6,0,0,6.283); g.fill(); g.globalAlpha=1;
      // 垂下来的丝
      for(let i=0;i<4;i++){
        const sx=5+r()*22;
        X(sx,24,1,4+r()*5|0,'#6a4038');
        g.fillStyle='#7a4a40'; g.beginPath(); g.arc(sx,29+r()*2,1.4,0,6.283); g.fill();
      }
      // 暗色核
      g.globalAlpha=0.6; g.fillStyle='#3a1c18';
      g.beginPath(); g.ellipse(19,18,4,3,0,0,6.283); g.fill(); g.globalAlpha=1;
      break;
    }
    /* ---- 五层：停电病房 ---- */
    case T.F5F: case T.F5F2:{
      X(0,0,32,32,t===T.F5F?'#303332':'#282b2b');
      X(0,0,32,1,'#3b403e'); X(0,16,32,1,'#202424');
      X(0,0,1,32,'#3b403e'); X(16,0,1,32,'#202424');
      for(let i=0;i<5;i++) X(2+r()*28|0,2+r()*28|0,1,1,r()<0.5?'#414744':'#1d2121');
      if(r()<0.13){ g.globalAlpha=0.45; X(3+r()*18|0,4+r()*20|0,8,4,'#402522'); g.globalAlpha=1; }
      break;
    }
    case T.F5W:{
      X(0,0,32,32,'#171d20');
      X(0,0,32,3,'#2a3436'); X(0,14,32,2,'#252e30');
      X(0,29,32,3,'#0b1113'); X(0,0,2,32,'#2a3436');
      if(r()<0.3) X(5+r()*20|0,4+r()*20|0,5,2,'#354143');
      break;
    }
    case T.F5D:{
      X(0,0,32,32,'#111719');
      X(2,2,28,29,'#20282a'); X(4,4,24,25,'#151c1e');
      X(2,2,2,29,'#465153'); X(28,2,2,29,'#293235');
      X(24,16,3,3,'#8a7b55');
      break;
    }
    case T.BED:{
      X(0,0,32,32,'#202626');
      X(1,3,30,27,'#485450'); X(2,4,28,4,'#7a827b');
      X(3,9,26,17,'#626b66'); X(3,9,26,2,'#7e8780');
      X(4,20,24,8,'#889089'); X(4,25,24,3,'#69746e');
      X(1,0,30,4,'#78817b'); X(3,1,26,2,'#9aa19a');
      X(0,29,32,3,'#111717');
      if(r()<0.45){ g.globalAlpha=0.55; X(7+r()*15|0,12+r()*8|0,7,4,'#4a1718'); g.globalAlpha=1; }
      break;
    }
    case T.CAB:{
      X(0,0,32,32,'#202626');
      X(2,2,28,29,'#485450'); X(3,3,26,3,'#66736d');
      X(3,9,26,1,'#303b38'); X(3,17,26,1,'#303b38'); X(15,4,2,24,'#303b38');
      X(9,12,4,2,'#89928a'); X(20,12,4,2,'#89928a'); X(9,20,4,2,'#89928a');
      break;
    }
    case T.CUR:{
      X(0,0,32,32,'#1a2422');
      X(1,0,30,32,'#384b45');
      for(let x=3;x<31;x+=5){ X(x,1,1,30,'#52665d'); X(x+1,2,1,28,'#263b34'); }
      X(2,0,28,3,'#65756b'); X(2,29,28,3,'#22332d');
      if(r()<0.35){ g.globalAlpha=0.4; X(4,10+r()*10|0,24,4,'#4a2020'); g.globalAlpha=1; }
      break;
    }
    /* ---- 四层：巨兽体内 ---- */
    case T.BF: case T.BF2:{
      const base=t===T.BF?'#3a2422':'#33201e';
      X(0,0,32,32,base);
      // 胃壁褶皱：横向的肉纹
      for(let i=0;i<3;i++){
        const yy=5+i*10+(r()*3|0);
        g.globalAlpha=0.5; X(0,yy,32,2,'#4a2c28'); g.globalAlpha=0.35; X(0,yy+2,32,1,'#241412'); g.globalAlpha=1;
      }
      for(let i=0;i<5;i++) X(2+r()*28|0,2+r()*28|0,1,1,r()<0.5?'#4e302a':'#2a1816');
      if(r()<0.18){ g.globalAlpha=0.4; X(r()*18|0,r()*18|0,10,7,'#5a322c'); g.globalAlpha=1; }
      break;
    }
    case T.VEIN:{
      X(0,0,32,32,'#40242a');
      X(0,0,32,1,'#4e2c32'); X(0,16,32,1,'#2a161c');
      // 凸起的血管
      g.strokeStyle='#6e3038'; g.lineWidth=3;
      g.beginPath(); g.moveTo(0,8+r()*6); g.quadraticCurveTo(16,4+r()*20,32,10+r()*8); g.stroke();
      g.strokeStyle='#8a4048'; g.lineWidth=1;
      g.beginPath(); g.moveTo(0,8+r()*6); g.quadraticCurveTo(16,4+r()*20,32,10+r()*8); g.stroke();
      if(r()<0.5){ g.strokeStyle='#5e2830'; g.lineWidth=2; g.beginPath(); g.moveTo(8+r()*16,0); g.lineTo(12+r()*10,32); g.stroke(); }
      break;
    }
    case T.GORE:{
      X(0,0,32,32,'#3a2418');
      X(0,0,32,1,'#4a3020'); X(0,16,32,1,'#241408');
      // 一摊暗红血污
      g.fillStyle='#4a1414'; g.beginPath(); g.ellipse(16,17,13,9,0,0,6.283); g.fill();
      g.fillStyle='#5e1c1c'; g.beginPath(); g.ellipse(15,16,9,6,0,0,6.283); g.fill();
      g.globalAlpha=0.5; g.fillStyle='#7a2828'; g.beginPath(); g.ellipse(13,14,4,2.4,0,0,6.283); g.fill(); g.globalAlpha=1;
      for(let i=0;i<4;i++){ const a=r()*6.283,d=10+r()*5; g.fillStyle='#4a1414'; g.beginPath(); g.arc(16+Math.cos(a)*d,17+Math.sin(a)*d*0.7,1.3+r()*1.5,0,6.283); g.fill(); }
      break;
    }
    case T.BW:{
      X(0,0,32,32,'#241416');
      X(0,0,32,3,'#33201e'); X(0,29,32,3,'#160c0e');
      // 肉壁：垂着的肉块与纹理
      for(let i=0;i<4;i++){
        const bx=2+r()*24|0;
        g.fillStyle='#3a2020'; g.beginPath(); g.ellipse(bx+3,6+r()*18,4,6,0,0,6.283); g.fill();
        g.fillStyle='#4a2a28'; g.beginPath(); g.ellipse(bx+2,5+r()*18,2,3,0,0,6.283); g.fill();
      }
      if(r()<0.4){ g.globalAlpha=0.5; X(r()*20|0,4+r()*20|0,7,4,'#5a322c'); g.globalAlpha=1; }
      break;
    }
    case T.RIB:{
      X(0,0,32,32,'#241416');
      // 一根粗骨：象牙色肋骨竖在肉里
      X(7,0,18,32,'#5c5448');
      X(7,0,4,32,'#7a7264'); X(21,0,4,32,'#3e382e');
      X(11,0,2,32,'#8a8272');
      for(let y=3;y<32;y+=7){ g.globalAlpha=0.5; X(8,y,16,1,'#4a4438'); g.globalAlpha=1; }
      // 骨头两端包着肉
      g.fillStyle='#4a2a28'; g.beginPath(); g.ellipse(16,2,12,4,0,0,6.283); g.fill();
      g.fillStyle='#4a2a28'; g.beginPath(); g.ellipse(16,30,12,4,0,0,6.283); g.fill();
      if(r()<0.5){ g.globalAlpha=0.6; X(10,8+r()*14|0,3,5,'#6e1616'); g.globalAlpha=1; }
      break;
    }
    case T.ACID:{
      X(0,0,32,32,'#2c3a1c');
      // 一汪黄绿酸液
      g.fillStyle='#3e5220'; g.beginPath(); g.ellipse(16,17,15,11,0,0,6.283); g.fill();
      g.fillStyle='#5a7a28'; g.beginPath(); g.ellipse(15,16,12,8,0,0,6.283); g.fill();
      g.fillStyle='#7ea03a'; g.beginPath(); g.ellipse(13,14,6,3.6,0,0,6.283); g.fill();
      g.globalAlpha=0.6; g.fillStyle='#b8d860'; g.beginPath(); g.ellipse(11,12,2.6,1.4,0,0,6.283); g.fill(); g.globalAlpha=1;
      // 气泡
      for(let i=0;i<4;i++){ const bx=6+r()*20,by=10+r()*12; g.strokeStyle='#a8cc58'; g.lineWidth=1; g.beginPath(); g.arc(bx,by,1.4+r()*1.8,0,6.283); g.stroke(); }
      break;
    }
    case T.ORG:{
      X(0,0,32,32,'#4a2a28');
      X(0,0,32,1,'#5e3630'); X(0,16,32,1,'#331c1a');
      X(0,0,1,32,'#5e3630'); X(16,0,1,32,'#331c1a');
      // 器官腔地面：湿润的深红肉膜
      for(let i=0;i<6;i++) X(2+r()*28|0,2+r()*28|0,2,1,r()<0.5?'#6a3a34':'#3a201c');
      if(r()<0.3){ g.globalAlpha=0.45; g.fillStyle='#7a4038'; g.beginPath(); g.ellipse(8+r()*16,8+r()*16,6,4,0,0,6.283); g.fill(); g.globalAlpha=1; }
      break;
    }
    default:{ X(0,0,32,32,'#15161b'); break; }
  }
}
function l9TileDraw(g,tx,ty,t){
  if(t>=170) l9TowerTile(g,tx,ty,t); else l9CityTile(g,tx,ty,t);
}

/* ---------- 地面装饰 ---------- */
function l9Decal(g){
  const T=L9_T;
  if(L9S.area==='tower'&&L9S.floor===6){
    const rr=mulberry32(6606);
    for(let i=0;i<48;i++){
      const x=(L9_ARENA.x0+2+rr()*(L9_ARENA.x1-L9_ARENA.x0-4))*32;
      const y=(L9_ARENA.y0+2+rr()*(L9_ARENA.y1-L9_ARENA.y0-4))*32;
      g.globalAlpha=0.24;
      P(g,x,y,5+rr()*15|0,2+rr()*3|0,rr()<0.7?'#4a0e0e':'#252a30');
      g.globalAlpha=1;
    }
    g.textAlign='center'; g.font='bold 12px '+FONT;
    g.fillStyle='#5d5960'; g.fillText('CENTRAL TOWER · 6 F',48*32,12*32);
    g.font='bold 10px '+FONT; g.fillStyle='#77664f'; g.fillText('楼 梯',48*32,7*32+10);
    g.textAlign='left';
    return;
  }
  if(L9S.area==='tower'&&L9S.floor===5){
    const rr=mulberry32(50505);
    for(let i=0;i<36;i++){
      const x=(L9_ARENA.x0+2+rr()*(L9_ARENA.x1-L9_ARENA.x0-4))*32;
      const y=(L9_ARENA.y0+2+rr()*(L9_ARENA.y1-L9_ARENA.y0-4))*32;
      g.globalAlpha=0.35;
      P(g,x,y,5+rr()*12|0,2+rr()*3|0,rr()<0.65?'#3d1718':'#20352c');
      g.globalAlpha=1;
    }
    g.textAlign='center'; g.font='bold 9px '+FONT;
    g.fillStyle='#65756a'; g.fillText('5 F · 病 房',48*32,47*32);
    g.fillStyle='#8a7b55'; g.fillText('安 全 通 道',48*32,58*32);
    g.font='bold 11px '+FONT; g.fillStyle='#9fb6a4';
    g.fillText('楼 梯',64*32+32,6*32+10);
    g.textAlign='left';
    return;
  }
  if(L9S.area==='city'){
    // 公路中线
    for(let x=6;x<90;x+=4){
      if(l9Tile(x,31)===T.AS) P(g,x*32+4,31*32+14,20,3,'#8a8464');
    }
    // 公路边线
    for(let x=4;x<92;x++){
      if(l9Tile(x,29)===T.AS) P(g,x*32,29*32+2,32,2,'#6a6650');
      if(l9Tile(x,33)===T.AS) P(g,x*32,33*32+28,32,2,'#6a6650');
    }
    // 停车位划线
    const rr=mulberry32(777);
    for(let y=40;y<56;y+=6)for(let x=10;x<86;x+=8){
      if(l9Tile(x,y)!==T.LOT) continue;
      g.globalAlpha=0.35;
      P(g,x*32,y*32,2,5*32,'#9a9484');
      P(g,x*32,y*32,6*32,2,'#9a9484');
      g.globalAlpha=1;
    }
    // 广场上的血迹与拖痕
    for(let i=0;i<26;i++){
      const x=(18+rr()*60)*32, y=(13+rr()*14)*32;
      g.globalAlpha=0.4;
      P(g,x,y,6+rr()*10|0,3+rr()*4|0,'#4a0e0e');
      g.globalAlpha=0.3;
      P(g,x+4,y+3,4+rr()*8|0,2,'#6e1616');
      g.globalAlpha=1;
    }
    // 大厦门牌
    g.font='bold 13px '+FONT; g.textAlign='center';
    g.fillStyle='rgba(8,10,14,0.8)'; g.fillRect(45*32-6,7*32-2,6*32+12,20);
    g.fillStyle='#c8b88a'; g.fillText('中 央 大 厦',48*32,7*32+12);
    g.textAlign='left';
    // 仓库门牌
    g.font='bold 11px '+FONT; g.fillStyle='#8a8474';
    g.fillText('7 号 仓 库',56*32,60*32);
  }else{
    const rr=mulberry32(31337);
    if(L9S.floor===4){
      // 体内：血渍、黏液拖痕、散落的碎骨
      for(let i=0;i<46;i++){
        const x=(L9_ARENA.x0+2+rr()*(L9_ARENA.x1-L9_ARENA.x0-4))*32;
        const y=(L9_ARENA.y0+2+rr()*(L9_ARENA.y1-L9_ARENA.y0-4))*32;
        g.globalAlpha=0.32;
        P(g,x,y,10+rr()*18|0,3+rr()*4|0,rr()<0.6?'#4a0e0e':'#3a4a18');
        g.globalAlpha=0.22;
        P(g,x+6,y+4,6+rr()*12|0,2,'#6e1616');
        g.globalAlpha=1;
      }
      for(let i=0;i<18;i++){
        const x=(L9_ARENA.x0+2+rr()*(L9_ARENA.x1-L9_ARENA.x0-4))*32;
        const y=(L9_ARENA.y0+2+rr()*(L9_ARENA.y1-L9_ARENA.y0-4))*32;
        const t=l9Tile((x/32)|0,(y/32)|0);
        if(t!==L9_T.BF&&t!==L9_T.BF2&&t!==L9_T.VEIN) continue;
        g.globalAlpha=0.6; g.fillStyle='#c8c0a4';
        g.fillRect(x,y,7,2); g.fillRect(x+2,y-2,2,6);
        g.globalAlpha=1;
      }
      g.textAlign='center';
      g.font='bold 10px '+FONT; g.fillStyle='#7a8a6a';
      g.fillText('楼 梯',64*32+32,13*32);
      g.textAlign='left';
      return;
    }
    if(L9S.floor===3){
      // 食堂：油渍、拖痕、散落的餐盘
      for(let i=0;i<40;i++){
        const x=(L9_ARENA.x0+2+rr()*(L9_ARENA.x1-L9_ARENA.x0-4))*32;
        const y=(L9_ARENA.y0+2+rr()*(L9_ARENA.y1-L9_ARENA.y0-4))*32;
        g.globalAlpha=0.3;
        P(g,x,y,10+rr()*18|0,3+rr()*4|0,rr()<0.5?'#3a2a12':'#4a0e0e');
        g.globalAlpha=0.22;
        P(g,x+6,y+4,6+rr()*12|0,2,'#5e6028');
        g.globalAlpha=1;
      }
      for(let i=0;i<22;i++){
        const x=(L9_ARENA.x0+2+rr()*(L9_ARENA.x1-L9_ARENA.x0-4))*32;
        const y=(18+rr()*34)*32;
        if(l9Tile((x/32)|0,(y/32)|0)!==L9_T.KF&&l9Tile((x/32)|0,(y/32)|0)!==L9_T.KF2) continue;
        g.globalAlpha=0.5; g.fillStyle='#8a8c86';
        g.beginPath(); g.ellipse(x,y,6,3.4,rr()*3,0,6.283); g.fill();
        g.globalAlpha=0.4; g.fillStyle='#4a4a22';
        g.beginPath(); g.ellipse(x+1,y,3.4,1.8,0,0,6.283); g.fill();
        g.globalAlpha=1;
      }
      g.textAlign='center';
      // 出菜口上方的字
      g.font='bold 12px '+FONT;
      g.fillStyle='rgba(8,10,14,0.75)'; g.fillRect(40*32,13*32+4,16*32,20);
      g.fillStyle='#8a8474'; g.fillText('厨 房 · 本 日 供 应',48*32,13*32+18);
      // 食堂门牌
      g.font='bold 13px '+FONT;
      g.fillStyle='rgba(8,10,14,0.75)'; g.fillRect(43*32,52*32-4,10*32,20);
      g.fillStyle='#c8b88a'; g.fillText('员 工 食 堂',48*32,52*32+10);
      // 楼梯间门牌
      g.font='bold 10px '+FONT; g.fillStyle='#7a8a6a';
      g.fillText('楼 梯',64*32+32,13*32);
      g.textAlign='left';
      return;
    }
    // 地毯上的旧血拖痕
    for(let i=0;i<34;i++){
      const x=(L9_ARENA.x0+2+rr()*(L9_ARENA.x1-L9_ARENA.x0-4))*32;
      const y=(L9_ARENA.y0+2+rr()*(L9_ARENA.y1-L9_ARENA.y0-4))*32;
      g.globalAlpha=0.34;
      P(g,x,y,8+rr()*16|0,3+rr()*4|0,'#4a0e0e');
      g.globalAlpha=0.26;
      P(g,x+6,y+4,6+rr()*12|0,2,'#6e1616');
      g.globalAlpha=1;
    }
    // 电梯厅前的地面标识
    g.font='bold 10px '+FONT; g.textAlign='center';
    g.fillStyle='#6a6458'; g.fillText('电 梯 厅',35*32+16,10*32);
    // 楼梯间门牌
    g.fillStyle='#7a8a6a'; g.fillText('楼 梯',64*32+32,13*32);
    g.textAlign='left';
    // 前台后的公司字
    g.font='bold 12px '+FONT; g.fillStyle='#5c5648';
    g.fillText('CENTRAL TOWER',44*32,51*32);
  }
}

/* ==================== 灯光 ==================== */
function l9DarkAlpha(){
  if(L9S.area==='tower'&&L9S.floor===5) return 0;
  if(L9S.area==='tower'&&L9S.floor===6) return 0.70;
  if(L9S.area==='tower') return L9S.floor===4?0.74:(L9S.floor===3?0.70:0.62);
  if(L9S.carDead) return 0.66;
  return 0.74;
}
function l9LightRadius(){
  if(L9S.area==='tower'&&L9S.floor===5) return 1;
  if(L9S.area==='tower'&&L9S.floor===6) return 138;
  if(L9S.area==='tower') return L9S.floor===4?120:(L9S.floor===3?126:132);
  return player.sneak?104:126;
}
function l9Hole(dg,x,y,r,str){
  const sx=x-cam.x, sy=y-cam.y;
  if(sx<-r||sy<-r||sx>VW+r||sy>VH+r) return;
  const g=dg.createRadialGradient(sx,sy,2,sx,sy,r);
  g.addColorStop(0,'rgba(0,0,0,'+str+')');
  g.addColorStop(0.55,'rgba(0,0,0,'+(str*0.5)+')');
  g.addColorStop(1,'rgba(0,0,0,0)');
  dg.fillStyle=g; dg.beginPath(); dg.arc(sx,sy,r,0,6.283); dg.fill();
}
function l9ExtraLight(dg){
  const T=L9_T;
  if(L9S.area==='tower'&&L9S.floor===5) return;
  dg.save(); dg.globalCompositeOperation='destination-out';
  if(L9S.area==='city'){
    // 大堂灯光
    l9Hole(dg,L9_LOBBY.x,L9_LOBBY.y+20,120,0.85);
    // 路灯
    for(const p of [[20,34],[44,34],[68,34],[88,34],[24,20],[72,20]]){
      l9Hole(dg,p[0]*32+16,p[1]*32+16,86,0.5);
    }
    // 仓库门口
    l9Hole(dg,56*32+16,57*32,90,0.5);
    // 车灯 / 火光
    if(!L9S.carDead){
      l9Hole(dg,L9_PLZ_CAR.x+32,L9_PLZ_CAR.y-10,70,0.4);
    }else{
      const fl=0.8+0.2*Math.sin(GAME.time*9);
      l9Hole(dg,L9_PLZ_CAR.x+32,L9_PLZ_CAR.y+64,190*fl,0.95);
    }
  }else if(L9S.floor===6){
    for(const p of [[20,14],[48,14],[76,14],[20,30],[76,30],[20,46],[48,46],[76,46]]){
      const fl=0.55+0.45*Math.abs(Math.sin(GAME.time*2.7+p[0]));
      l9Hole(dg,p[0]*32+16,p[1]*32+16,82*fl,0.42*fl);
    }
    const m=L9S.mother;
    if(m&&!m.dead) l9Hole(dg,m.x,m.y-30,m.phase===1?105:m.phase===2?155:205,0.55);
    l9Hole(dg,48*32+16,10*32,85,0.42);
  }else if(L9S.floor===4){
    // 体内：心脏的红光（暴露时更亮）、酸液的绿光、楼梯口
    for(const h of L9S.hearts){
      if(h.dead) continue;
      const pu=0.6+0.4*Math.sin(GAME.time*(h.exposed?7:2.4)+h.ph);
      l9Hole(dg,h.x,h.y-16,h.exposed?150:80,(h.exposed?0.85:0.4)*pu);
    }
    for(const s of L9S.f4Drops){
      l9Hole(dg,s.x,s.y-16,70,0.65+0.2*Math.sin(GAME.time*4+s.idx));
    }
    const tx0=Math.max(0,(cam.x/32|0)-1), tx1=Math.min(MW-1,((cam.x+VW)/32|0)+1);
    const ty0=Math.max(0,(cam.y/32|0)-1), ty1=Math.min(MH-1,((cam.y+VH)/32|0)+1);
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){
      if(l9Tile(tx,ty)===L9_T.ACID) l9Hole(dg,tx*32+16,ty*32+16,46,0.3);
    }
    l9Hole(dg,L9_STAIR_DOOR.x+16,L9_STAIR_DOOR.y,L9S.stairsOpen?120:54,L9S.stairsOpen?0.8:0.35);
  }else if(L9S.floor===3){
    // 食堂：大半顶灯坏了，剩下的还在闪
    for(const p of [[20,22],[48,22],[76,22],[20,38],[48,38],[76,38],[34,50],[62,50]]){
      const r=l9Rng(p[0],p[1],7);
      if(r()<0.4) continue;
      const fl=r()<0.55?(0.45+0.55*Math.abs(Math.sin(GAME.time*6+p[0]))):1;
      l9Hole(dg,p[0]*32+16,p[1]*32+16,92*fl,0.5*fl);
    }
    // 厨房的冷绿灯
    l9Hole(dg,24*32,11*32,110,0.42);
    l9Hole(dg,52*32,11*32,100,0.36);
    l9Hole(dg,L9_STAIR_DOOR.x+16,L9_STAIR_DOOR.y,L9S.stairsOpen?120:54,L9S.stairsOpen?0.8:0.35);
    // 肥胖丧尸身上那圈腻光：吐出来的蟑螂要看得见
    if(L9S.fat&&!L9S.fat.dead) l9Hole(dg,L9S.fat.x,L9S.fat.y-24,150,0.5);
    for(const m of L9S.mists){
      const a=clamp(1-m.t/m.life,0,1);
      l9Hole(dg,m.x+Math.cos(m.ang)*m.range*0.5,m.y+Math.sin(m.ang)*m.range*0.5,m.range*0.8,0.45*a);
    }
  }else{
    // 顶灯（一部分坏了）
    for(const p of [[18,12],[36,12],[54,12],[76,12],[18,30],[36,30],[54,30],[76,30],[18,48],[36,48],[54,48],[76,48]]){
      const r=l9Rng(p[0],p[1],5);
      if(r()<0.28) continue;
      const fl=r()<0.4?(0.6+0.4*Math.sin(GAME.time*7+p[0])):1;
      l9Hole(dg,p[0]*32+16,p[1]*32+16,96*fl,0.6*fl);
    }
    // 电梯厅应急灯
    l9Hole(dg,35*32+16,9*32,80,0.5);
    // 楼梯间门缝光（开了以后更亮）
    l9Hole(dg,L9_STAIR_DOOR.x+16,L9_STAIR_DOOR.y,L9S.stairsOpen?120:54,L9S.stairsOpen?0.8:0.35);
    // 丧尸狗的眼睛在暗处也看得见（在 overlay 里画）
  }
  dg.restore();
}

/* ---------- 地面层：血泊 / 尸体 / 焦痕 ---------- */
function l9UnderWorld(){
  const B=L9S;
  if(B.floor===6) l9F6Ground();
  for(const s of B.stains){
    ctx.globalAlpha=0.5; ctx.fillStyle='#3a0c0c';
    ctx.beginPath(); ctx.ellipse(s.x,s.y,s.r,s.r*0.42,s.rot,0,6.283); ctx.fill();
    ctx.globalAlpha=0.45; ctx.fillStyle='#5e1414';
    ctx.beginPath(); ctx.ellipse(s.x+2,s.y+1,s.r*0.6,s.r*0.25,s.rot+0.3,0,6.283); ctx.fill();
    ctx.globalAlpha=1;
  }
  for(const c of B.corpses){
    ctx.save(); ctx.translate(c.x,c.y); ctx.rotate(c.rot);
    ctx.globalAlpha=0.9;
    ctx.fillStyle='#2c3038'; ctx.fillRect(-11,-5,22,9);
    ctx.fillStyle='#3a4048'; ctx.fillRect(-9,-4,16,6);
    ctx.fillStyle='#6a7a68'; ctx.fillRect(9,-4,6,6);
    ctx.fillStyle='#4a0e0e'; ctx.fillRect(-12,3,24,3);
    ctx.globalAlpha=1; ctx.restore();
  }
  for(const gb of B.gibs){
    ctx.globalAlpha=0.85; ctx.fillStyle=gb.col;
    ctx.fillRect(gb.x-gb.s,gb.y-gb.s*0.6,gb.s*2,gb.s*1.2);
    ctx.globalAlpha=1;
  }
  if(B.scorch){
    ctx.globalAlpha=0.6; ctx.fillStyle='#141210';
    ctx.beginPath(); ctx.ellipse(B.scorch.x,B.scorch.y,72,44,0,0,6.283); ctx.fill();
    ctx.globalAlpha=0.4; ctx.fillStyle='#2a231c';
    ctx.beginPath(); ctx.ellipse(B.scorch.x+6,B.scorch.y-2,48,28,0.3,0,6.283); ctx.fill();
    ctx.globalAlpha=1;
  }
  // 燃烧的车
  if(B.area==='city'&&B.carDead) l9DrawFire(L9_PLZ_CAR.x+32,L9_PLZ_CAR.y+64);
  // 蟑螂群：画在地面层，会被桌椅和玩家挡住，也吃黑暗
  if(B.roaches.length){
    const x0=cam.x-8, x1=cam.x+VW+8, y0=cam.y-8, y1=cam.y+VH+8;
    const spr=ART.l9.roach;
    for(const r of B.roaches){
      if(r.x<x0||r.x>x1||r.y<y0||r.y>y1) continue;
      ctx.drawImage(spr[(r.v+((r.animT*14)|0))%3],Math.round(r.x-3),Math.round(r.y-3-(r.z||0)));
    }
  }
  // 寄生虫：画在地面层，吃黑暗
  if(B.floor===4) l9DrawParas();
}
/* 天花板垂下来的黏液丝：纯装饰，不挡路也不减速 */
function l9DrawGoo(){
  const B=L9S;
  if((B.floor!==3&&B.floor!==4)||!B.goo.length) return;
  const f4=B.floor===4;
  const cMain=f4?'#6e3a34':'#6a5a30', cHi=f4?'#9a5a4e':'#9a8a48', cBlob=f4?'#7a3a34':'#7a6a34';
  const t=GAME.time;
  const x0=cam.x-40, x1=cam.x+VW+40, y0=cam.y-70, y1=cam.y+VH+20;
  for(const g of B.goo){
    if(g.x<x0||g.x>x1||g.y<y0||g.y>y1) continue;
    const sw=Math.sin(t*1.3+g.ph)*2.2, len=g.len;
    ctx.globalAlpha=0.72; ctx.strokeStyle=cMain; ctx.lineWidth=g.w;
    ctx.beginPath(); ctx.moveTo(g.x,g.y-len);
    ctx.quadraticCurveTo(g.x+sw*0.5,g.y-len*0.5,g.x+sw,g.y); ctx.stroke();
    ctx.globalAlpha=0.45; ctx.strokeStyle=cHi; ctx.lineWidth=Math.max(1,g.w*0.4);
    ctx.beginPath(); ctx.moveTo(g.x-1,g.y-len);
    ctx.quadraticCurveTo(g.x+sw*0.5-1,g.y-len*0.5,g.x+sw-1,g.y-2); ctx.stroke();
    ctx.globalAlpha=0.8; ctx.fillStyle=cBlob;
    ctx.beginPath(); ctx.ellipse(g.x+sw,g.y+2,g.w*0.9,g.w*1.5,0,0,6.283); ctx.fill();
    if(g.blob){
      ctx.globalAlpha=0.75; ctx.fillStyle='#7a4a40';
      ctx.beginPath(); ctx.ellipse(g.x+sw*0.4,g.y-len*0.45,g.w*2.2,g.w*3,0,0,6.283); ctx.fill();
      ctx.globalAlpha=0.4; ctx.fillStyle='#a8705a';
      ctx.beginPath(); ctx.ellipse(g.x+sw*0.4-1,g.y-len*0.45-2,g.w*0.9,g.w*1.2,0,0,6.283); ctx.fill();
    }
    ctx.globalAlpha=1;
  }
}
function l9DrawFire(x,y){
  const t=GAME.time;
  ctx.save(); ctx.translate(x,y);
  // 车残骸
  ctx.drawImage(ART.l9.wreck,-32,-64);
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<7;i++){
    const ph=(t*2.2+i*0.7)%1;
    const fx=Math.sin(t*3+i*2.1)*14;
    const fy=-ph*54;
    const rr=16*(1-ph*0.7);
    const g=ctx.createRadialGradient(fx,fy,1,fx,fy,rr);
    g.addColorStop(0,'rgba(255,232,150,'+(0.5*(1-ph))+')');
    g.addColorStop(0.5,'rgba(255,140,50,'+(0.3*(1-ph))+')');
    g.addColorStop(1,'rgba(200,60,20,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(fx,fy,rr,0,6.283); ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';
  // 黑烟
  ctx.globalAlpha=0.3;
  for(let i=0;i<5;i++){
    const ph=(t*0.7+i*0.31)%1;
    ctx.fillStyle='#1a1a1e';
    ctx.beginPath(); ctx.arc(Math.sin(t+i)*18,-60-ph*90,10+ph*22,0,6.283); ctx.fill();
  }
  ctx.globalAlpha=1;
  ctx.restore();
}

/* ==================== 对白框 ==================== */
function l9Talk(lines){
  const B=L9S;
  B.talk=lines; B.line=0; B.chars=0; B.acc=0; B.pause=0;
  if(lines&&lines.length) sfx('ui',{vol:0.3});
}
function l9TalkUpdate(dt){
  const B=L9S;
  if(!B.talk) return;
  const line=B.talk[B.line];
  if(!line||B.chars>=line.text.length) return;
  if(B.pause>0){ B.pause-=dt; return; }
  B.acc+=dt*24;
  while(B.acc>=1&&B.chars<line.text.length){
    B.acc-=1;
    const ch=line.text[B.chars++];
    if('，。！？…；：—'.includes(ch)){ B.pause=0.12; break; }
  }
}
function l9TalkAdvance(){
  const B=L9S;
  if(!B.talk) return false;
  const line=B.talk[B.line];
  if(B.chars<line.text.length){ B.chars=line.text.length; B.acc=0; B.pause=0; return true; }
  if(B.line<B.talk.length-1){ B.line++; B.chars=0; B.acc=0; B.pause=0; sfx('ui',{vol:0.3}); return true; }
  B.talk=null;
  return true;
}
function l9TalkDraw(){
  const B=L9S;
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
  ctx.font='bold 10px '+FONT; ctx.fillStyle=L9_NAMECOL[line.who]||'#efe9d8';
  ctx.fillText(line.who,bx+12,by-5);
  const txt=line.text.slice(0,B.chars);
  const lines=storyWrap(txt,'12px '+FONT,bw-28);
  ctx.font='12px '+FONT; ctx.fillStyle='#efe9d8';
  for(let i=0;i<lines.length;i++) ctx.fillText(lines[i],bx+14,by+21+i*16);
  ctx.textAlign='right'; ctx.font='8px '+FONT; ctx.fillStyle='#6f6878';
  ctx.fillText(B.chars<line.text.length?'点击 / 空格 显示全文':'点击 / 空格 继续',bx+bw-12,by+bh-8);
  ctx.textAlign='left';
}

/* ==================== 丧尸 ==================== */
function l9MakeZombie(x,y,opt){
  const o=opt||{};
  return {x,y,dir:0,facing:o.face!==undefined?o.face:Math.random()*6.283,
    frame:0,animT:Math.random()*3,v:(Math.random()*3)|0,runner:false,
    spd:o.spd||42,r:9,box:{w:12,h:8},hp:20,
    state:o.feed?'feed':'idle',alert:false,invest:null,investT:0,
    koT:0,hitFlash:0,lostT:0,moving:false,feedT:Math.random()*2,
    idleT:1+Math.random()*3,lure:false};
}
function l9SpawnCityZombies(){
  const B=L9S; B.zoms=[];
  const r=mulberry32(20260);
  let guard=0;
  while(B.zoms.length<18&&guard++<4000){
    const x=(18+r()*60)*32, y=(13+r()*13)*32;
    if(boxCollide({box:{w:14,h:10}},x,y)) continue;
    if(dist(x,y,L9_PLZ_SPAWN.x,L9_PLZ_SPAWN.y)<280) continue;
    if(l9InCar(x,y,40)) continue;
    let ok=true;
    for(const z of B.zoms){ if(dist(z.x,z.y,x,y)<52){ok=false;break;} }
    if(!ok) continue;
    B.zoms.push(l9MakeZombie(x,y,{feed:r()<0.4}));
  }
}
function l9SpawnTowerZombies(n,seed){
  const B=L9S; B.zoms=[]; B.kills=0;
  const want=n||50;
  const r=mulberry32(seed||50505);
  let guard=0;
  while(B.zoms.length<want&&guard++<20000){
    const x=(L9_ARENA.x0+1+r()*(L9_ARENA.x1-L9_ARENA.x0-2))*32;
    const y=(L9_ARENA.y0+1+r()*(L9_ARENA.y1-L9_ARENA.y0-2))*32;
    if(boxCollide({box:{w:14,h:10}},x,y)) continue;
    if(dist(x,y,L9_TOWER_SPAWN.x,L9_TOWER_SPAWN.y)<170) continue;
    if(dist(x,y,L9_DOG_CORNER.x,L9_DOG_CORNER.y)<70) continue;
    if(B.floor===3&&dist(x,y,L9_F3_FAT.x,L9_F3_FAT.y)<90) continue;
    let ok=true;
    for(const z of B.zoms){ if(dist(z.x,z.y,x,y)<44){ok=false;break;} }
    if(!ok) continue;
    B.zoms.push(l9MakeZombie(x,y,{feed:r()<0.35}));
  }
}
function l9BuildFlow(){
  const B=L9S;
  if(!B.flow) B.flow=new Int16Array(MW*MH);
  const f=B.flow; f.fill(32000);
  const sx=clamp((player.x/32)|0,0,MW-1), sy=clamp((player.y/32)|0,0,MH-1);
  if(isSolidTile(sx,sy)) return;
  const q=[sy*MW+sx]; f[q[0]]=0;
  let head=0;
  while(head<q.length){
    const k=q[head++], x=k%MW, y=(k/MW)|0, d=f[k]+1;
    for(const o of [[1,0],[-1,0],[0,1],[0,-1]]){
      const nx=x+o[0], ny=y+o[1];
      if(nx<0||ny<0||nx>=MW||ny>=MH) continue;
      const nk=ny*MW+nx;
      if(f[nk]<=d||isSolidTile(nx,ny)) continue;
      f[nk]=d; q.push(nk);
    }
  }
}
function l9FlowNext(x,y){
  const B=L9S;
  if(!B.flow) l9BuildFlow();
  const f=B.flow, here=f[y*MW+x];
  let best=null,bd=here;
  for(const o of [[1,0],[-1,0],[0,1],[0,-1]]){
    const nx=x+o[0], ny=y+o[1];
    if(nx<0||ny<0||nx>=MW||ny>=MH) continue;
    const v=f[ny*MW+nx];
    if(v<bd){ bd=v; best=[nx,ny]; }
  }
  return best;
}
function l9ZombieUpdate(z,dt){
  const B=L9S;
  z.animT+=dt;
  if(z.hitFlash>0) z.hitFlash-=dt;
  if(z.koT>0){
    z.koT-=dt; z.moving=false;
    if(z.koT<=0) z.alert=true;
    return;
  }
  if(GAME.state!=='PLAY'||player.caught||B.talk){ z.moving=false; return; }
  const p=player, d=dist(z.x,z.y,p.x,p.y);
  if(d<B.nearest) B.nearest=d;
  const sneak=!!p.sneak;
  // 塔楼是清层战：所有丧尸都锁定玩家围过来；只有广场才靠诱尸/静步
  const hunt=B.area==='tower';
  if(hunt){
    z.alert=true; z.invest=null; z.lure=false; z.lostT=0;
    if(z.state==='feed'){ z.state='chase'; z.feedT=0; }
  }
  if(!sneak){
    if(d<58) z.alert=true;
    else if(d<200&&hasLOS(z.x,z.y-16,p.x,p.y-12)){
      const a=Math.atan2(p.y-z.y,p.x-z.x);
      if(Math.abs(angDiff(a,z.facing))<1.02) z.alert=true;
    }
  }else if(d<24) z.alert=true;
  if(z.alert&&sneak&&d>=24&&!hunt){
    z.lostT+=dt;
    if(z.lostT>0.9||d>420){
      z.alert=false; z.lostT=0; z.invest=null; z.state='idle'; z.idleT=1.4;
    }
  }else if(z.alert){
    z.lostT=0; z.state='chase';
  }else if(z.state==='chase'){
    z.lostT+=dt;
    if(z.lostT>4.5||d>520){ z.state='idle'; z.idleT=1.5; }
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
      z.invest=null; z.lure=false; z.state='idle'; z.idleT=1.2+Math.random()*2;
    }else{
      const tx=clamp((z.x/32)|0,0,MW-1), ty=clamp((z.y/32)|0,0,MH-1);
      const n=l9FlowNext(tx,ty);
      if(n) z.moving=moveToward(z,n[0]*32+16,n[1]*32+16,z.spd,dt);
      else z.moving=moveToward(z,z.invest.x,z.invest.y,z.spd,dt);
      if(d<18){ l9ZombieCatch(z); return; }
      return;
    }
  }
  if(z.alert){
    if(d<17){ l9ZombieCatch(z); return; }
    const tx=clamp((z.x/32)|0,0,MW-1), ty=clamp((z.y/32)|0,0,MH-1);
    const n=l9FlowNext(tx,ty);
    if(n) z.moving=moveToward(z,n[0]*32+16,n[1]*32+16,z.spd,dt);
    else z.moving=moveToward(z,p.x,p.y,z.spd,dt);
    if(d<44) z.facing=Math.atan2(p.y-z.y,p.x-z.x);
    if(d<18){ l9ZombieCatch(z); return; }
    return;
  }
  z.idleT-=dt;
  if(z.idleT<=0){ z.idleT=2+Math.random()*3; z.facing=Math.random()*6.283; }
  if(Math.random()<0.55){
    const sp=z.spd*0.2, ox=z.x, oy=z.y;
    moveWithCollision(z,Math.cos(z.facing)*sp*dt,Math.sin(z.facing)*sp*dt);
    z.moving=(Math.abs(z.x-ox)+Math.abs(z.y-oy))>0.02;
    if(!z.moving) z.idleT=0.25;
  }else z.moving=false;
}
function l9ZombieCatch(z){
  const B=L9S;
  if(GAME.state!=='PLAY'||player.caught) return;
  if(B.area==='city'){ l9StartCaught(z); return; }
  if(B.iframe>0) return;
  l9Hurt(false,z);
  const a=Math.atan2(z.y-player.y,z.x-player.x);
  for(let k=0;k<26;k+=4) moveWithCollision(z,Math.cos(a)*4,Math.sin(a)*4);
  z.koT=0.85; z.alert=true;
}
function l9KillZombie(z){
  const B=L9S;
  const i=B.zoms.indexOf(z);
  if(i<0) return;
  B.zoms.splice(i,1);
  B.kills++;
  B.stains.push({x:z.x,y:z.y,r:12+Math.random()*8,rot:Math.random()*3});
  B.corpses.push({x:z.x,y:z.y,rot:Math.random()*6.283});
  for(let k=0;k<4;k++){
    B.gibs.push({x:z.x+(Math.random()-0.5)*22,y:z.y+(Math.random()-0.5)*14,
      s:2+Math.random()*2,col:Math.random()<0.5?'#5e1414':'#3a4048'});
  }
  spawnParticles(z.x,z.y-16,{n:14,cols:['#6e1616','#8a2020','#4a1010'],spd:90,life:0.6,size:2,grav:180});
  sfx('splat',{vol:0.7});
  GAME.shake=Math.max(GAME.shake,2);
  if(B.area==='tower'&&B.floor===1&&B.kills>=50&&!B.dogs.length&&!B.dogDead&&!B.cine){
    l9StartDogTalk();
  }
  if(B.floor===3) l9F3Check();
}
function l9DrawZombie(z){
  shadow(z.x,z.y-1,10);
  const spr=ART.l4.zom[z.v%3][dirIndex(z.facing)][z.moving?((z.animT*4)|0)%2:0];
  const bob=z.moving?Math.abs(Math.sin(z.animT*6))*1.4:0;
  if(z.hitFlash>0){
    ctx.globalAlpha=0.85;
    ctx.drawImage(spr,z.x-15,z.y-46-bob);
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=clamp(z.hitFlash*4,0,0.6);
    ctx.drawImage(spr,z.x-15,z.y-46-bob);
    ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
    return;
  }
  if(z.state==='feed'){
    const fb=Math.sin(z.animT*5.5)*1.2;
    ctx.drawImage(spr,z.x-16,z.y-36+fb,32,36);
    return;
  }
  ctx.drawImage(spr,z.x-15,z.y-46-bob);
}
function l9DrawZombieEyes(){
  // 画在黑暗层之上：暗处也能看见一点眼睛的光
  const B=L9S;
  ctx.save(); ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  for(const z of B.zoms){
    const sx=z.x-cam.x, sy=z.y-cam.y;
    if(sx<-20||sy<-20||sx>VW+20||sy>VH+20) continue;
    const bob=z.moving?Math.abs(Math.sin(z.animT*6))*1.4:0;
    const ex=z.x-4, ey=z.y-42-bob;
    ctx.globalAlpha=(z.alert?0.6:0.32)+0.2*Math.sin(GAME.time*4+z.animT);
    ctx.fillStyle=z.alert?'#ffe9b0':'#dcecc4';
    ctx.fillRect(ex,ey,2,2); ctx.fillRect(ex+6,ey,2,2);
  }
  ctx.globalAlpha=1; ctx.restore();
}

/* ==================== 丧尸狗 ==================== */
function l9MakeDog(x,y){
  return {x:x===undefined?L9_DOG_CORNER.x:x,y:y===undefined?L9_DOG_CORNER.y:y,
    facing:0,dir:0,animT:Math.random()*6,
    hp:L9_DOG_HP,maxHp:L9_DOG_HP,state:'stalk',stateT:0,box:{w:22,h:12},
    biteCd:1.2+Math.random(),pounceCd:2.4+Math.random()*2,hitFlash:0,moving:false,
    tx:0,ty:0,leapX:0,leapY:0,leapH:0,droolT:0,visible:true,dead:false,
    stunT:0,bone:null,gnawA:0};
}
function l9DogSpeed(){
  return 1.5*P_SPEED*(L9S.equip.hat?1.2:1);
}
function l9DogUpdate(dt){
  for(const d of L9S.dogs) l9DogUpdateOne(d,dt);
}
function l9DogUpdateOne(d,dt){
  const B=L9S;
  if(d.dead) return;
  d.animT+=dt; d.stateT+=dt;
  if(d.hitFlash>0) d.hitFlash-=dt;
  d.biteCd-=dt; d.pounceCd-=dt;
  d.droolT+=dt;
  if(d.droolT>0.22){
    d.droolT=0;
    const hx=d.x+Math.cos(d.facing)*20, hy=d.y-14+Math.sin(d.facing)*8;
    spawnParticles(hx,hy,{n:1,cols:['#9fd45a','#7ab84a','#c8e89a'],spd:6,life:0.7,size:2,grav:150});
  }
  if(GAME.state!=='PLAY'||player.caught||B.talk){ d.moving=false; return; }
  const p=player, spd=l9DogSpeed();
  // 眩晕：原地瘫着，什么都不做
  if(d.stunT>0){
    d.stunT-=dt; d.moving=false; d.state='stun';
    if(d.stunT<=0){ d.state='stalk'; d.stateT=0; d.biteCd=Math.max(d.biteCd,0.6); }
    d.dir=dirIndex(d.facing);
    return;
  }
  // 骨头优先：附近有落地的骨头就过去啃，啃的时候不理会玩家
  const lurable=(d.state==='stalk'||d.state==='recover'||d.state==='land'||d.state==='lure'||d.state==='gnaw');
  if(lurable){
    const bn=l9NearestBone(d.x,d.y);
    if(bn){
      if(d.state!=='lure'&&d.state!=='gnaw'){
        d.state='lure'; d.stateT=0; d.gnawA=Math.random()*6.283;
        sfx('bark',{vol:0.45});
      }
      d.bone=bn;
    }else if(d.state==='lure'||d.state==='gnaw'){
      d.state='stalk'; d.stateT=0; d.bone=null;
    }
  }
  if(d.state==='lure'||d.state==='gnaw'){
    const bn=d.bone;
    if(!bn||B.boneLures.indexOf(bn)<0){ d.state='stalk'; d.stateT=0; d.bone=null; d.dir=dirIndex(d.facing); return; }
    const gx=bn.x+Math.cos(d.gnawA)*L9_BONE_GNAW_R, gy=bn.y+Math.sin(d.gnawA)*L9_BONE_GNAW_R*0.6;
    if(dist(d.x,d.y,gx,gy)>10){
      d.state='lure';
      d.moving=moveToward(d,gx,gy,spd,dt);
      d.facing=Math.atan2(bn.y-d.y,bn.x-d.x);
    }else{
      if(d.state!=='gnaw'){ d.state='gnaw'; d.stateT=0; }
      d.moving=false;
      d.facing=Math.atan2(bn.y-d.y,bn.x-d.x);
      if(d.droolT>0.1) spawnParticles(bn.x,bn.y-4,{n:1,cols:['#c8e89a','#9fd45a'],spd:14,life:0.4,size:1,grav:120});
    }
    d.dir=dirIndex(d.facing);
    return;
  }
  const dd=dist(d.x,d.y,p.x,p.y);
  if(d.state==='stalk'){
    d.moving=moveToward(d,p.x,p.y,spd*0.92,dt);
    d.facing=Math.atan2(p.y-d.y,p.x-d.x);
    if(dd<42&&d.biteCd<=0){ d.state='biteWind'; d.stateT=0; sfx('growl',{vol:0.8}); }
    else if(d.pounceCd<=0&&dd>70&&dd<280){
      d.state='pounceWind'; d.stateT=0;
      d.tx=p.x; d.ty=p.y;
      sfx('bark',{vol:0.9});
    }
  }else if(d.state==='biteWind'){
    d.moving=false;
    d.facing=Math.atan2(p.y-d.y,p.x-d.x);
    if(d.stateT>0.3){
      d.state='bite'; d.stateT=0;
      d.leapX=d.x; d.leapY=d.y;
      sfx('bite',{vol:0.9});
    }
  }else if(d.state==='bite'){
    const k=clamp(d.stateT/0.14,0,1);
    const nx=d.leapX+Math.cos(d.facing)*30*k, ny=d.leapY+Math.sin(d.facing)*30*k;
    if(!boxCollide(d,nx,ny)){ d.x=nx; d.y=ny; }
    d.moving=true;
    if(dist(d.x,d.y,p.x,p.y)<32) l9Hurt(false,d);
    if(d.stateT>0.16){ d.state='recover'; d.stateT=0; d.biteCd=1.7; }
  }else if(d.state==='pounceWind'){
    d.moving=false;
    d.facing=Math.atan2(d.ty-d.y,d.tx-d.x);
    if(d.stateT>0.55){
      d.state='pounce'; d.stateT=0;
      d.leapX=d.x; d.leapY=d.y;
      sfx('screech',{vol:0.7}); sfx('bark',{vol:1});
    }
  }else if(d.state==='pounce'){
    const k=clamp(d.stateT/0.4,0,1);
    const nx=lerp(d.leapX,d.tx,k), ny=lerp(d.leapY,d.ty,k);
    if(!boxCollide(d,nx,ny)){ d.x=nx; d.y=ny; }
    d.leapH=Math.sin(k*Math.PI)*34;
    d.moving=true;
    if(k>=1){
      d.state='land'; d.stateT=0; d.leapH=0;
      d.pounceCd=4.2;
      GAME.shake=8; sfx('slam',{vol:0.9});
      spawnParticles(d.x,d.y,{n:12,cols:['#4a4640','#3a3d44','#6a6458'],spd:80,life:0.4,size:2,grav:160});
      if(dist(d.x,d.y,p.x,p.y)<36) l9Hurt(false,d);
    }
  }else if(d.state==='land'){
    d.moving=false;
    if(d.stateT>0.6){ d.state='stalk'; d.stateT=0; }
  }else if(d.state==='recover'){
    d.moving=false;
    if(d.stateT>0.34){ d.state='stalk'; d.stateT=0; }
  }
  d.dir=dirIndex(d.facing);
}
function l9DamageDog(n,d){
  const B=L9S;
  d=d||l9NearestDog();
  if(!d||d.dead) return;
  d.hp-=n; d.hitFlash=0.18;
  const a=Math.atan2(d.y-player.y,d.x-player.x);
  for(let k=0;k<10;k+=3) moveWithCollision(d,Math.cos(a)*3,Math.sin(a)*3);
  spawnParticles(d.x,d.y-16,{n:8,cols:['#6e1616','#9fd45a','#4a1010'],spd:80,life:0.5,size:2,grav:160});
  sfx('bosshit',{vol:0.7});
  l9Pop('-'+n,d.x,d.y-40,'#ff8a76',false);
  // 啃骨头时挨打：退开再凑回去，不会转头咬玩家
  if(d.state==='gnaw') d.state='lure';
  if(d.hp<=0){
    d.hp=0; d.dead=true; d.state='dead'; d.stunT=0; d.bone=null;
    B.stains.push({x:d.x,y:d.y,r:26,rot:0.4});
    spawnParticles(d.x,d.y-14,{n:30,cols:['#6e1616','#8a2020','#9fd45a','#4a1010'],spd:130,life:0.9,size:3,grav:200});
    sfx('yelp',{vol:1}); sfx('splat',{vol:1});
    GAME.shake=10;
    if(!l9LiveDogs().length){
      B.dogDead=true;
      if(B.floor===2&&!B.hammerTaken) l9DropHammer(d.x,d.y);
      else l9OpenStairs();
    }
  }
}
function l9DropHammer(x,y){
  const B=L9S;
  if(B.hammerDrop||B.hammerTaken) return;
  const s=l9FreeSpot(x,y,40);
  B.hammerDrop={x:s.x,y:s.y,t:0};
  B.banner='骨 锤'; B.bannerSub='走过去按 E 拾取'; B.bannerT=3.4;
  l9Say('丧尸狗全倒下了 · 地上掉了一把骨锤，按 E 拾取',3.4);
  sfx('rumble',{vol:0.6}); sfx('pickup',{vol:0.7});
}
function l9TakeHammer(){
  const B=L9S;
  if(!B.hammerDrop||B.hammerTaken) return;
  B.hammerTaken=true; B.hammerDrop=null;
  B.owned.hammer=true; B.equip.hammer=true; B.weapon='hammer';
  SAVE.hammer=1; persistProgress();
  B.chargeT=0; B.hammerCd=0;
  l9OpenStairs();
  B.banner='取 得 骨 锤'; B.bannerSub='左键 30 · 右键蓄力后左键 50 + 眩晕'; B.bannerT=3.6;
  l9Say('骨锤：右键按住蓄力，蓄满再左键砸下去 · 楼梯口也开了',3.6);
  sfx('pickup',{vol:1}); sfx('bosshit',{vol:0.5});
  spawnParticles(player.x,player.y-20,{n:20,cols:['#e8dfc4','#cfc4a6','#ffe27a'],spd:90,life:0.8,size:2,grav:120});
}
function l9StairVerb(){
  const f=L9S.floor;
  return f===5?'上六楼':f===4?(L9S.stairsOpen?'上五楼':'放置碎片'):(f===3?'上四楼':(f===2?'上三楼':'上二楼'));
}
function l9OpenStairs(){
  const B=L9S;
  if(B.stairsOpen) return;
  B.stairsOpen=true;
  l9Set(64,11,L9_T.STR); l9Set(65,11,L9_T.STR);
  if(mapCanvas){
    const g=mapCanvas.getContext('2d');
    for(const x of [64,65]){ g.save(); g.translate(x*32,11*32); l9TowerTile(g,x,11,L9_T.STR); g.restore(); }
  }
  sfx('doorcreak',{vol:0.8}); sfx('rumble',{vol:0.5});
  const up=l9StairVerb();
  if(B.floor===4){
    B.banner='楼 梯 口 开 启'; B.bannerSub='三块碎片已归位 · 走到楼梯口按 E 上五楼'; B.bannerT=4;
    l9Say('锁芯松开了 · 走到楼梯口按 E 上五楼',3.4);
  }else{
    B.banner='楼梯口开了'; B.bannerSub=up+' · 走到楼梯口按 E'; B.bannerT=3.2;
    l9Say('楼梯口开了 · 走上去按 E '+up,3);
  }
}

/* ==================== 三层：肥胖丧尸 + 蟑螂群 ==================== */
function l9MakeFat(){
  const s=l9FreeSpot(L9_F3_FAT.x,L9_F3_FAT.y,20);
  return {x:s.x,y:s.y,hp:L9_FAT_HP,maxHp:L9_FAT_HP,spd:L9_FAT_SPD,
    box:{w:34,h:22},r:26,facing:Math.PI/2,dir:0,animT:0,moving:false,
    hitFlash:0,vomitAcc:0,vomitT:0,dead:false};
}
function l9SpawnFloor3(){
  const B=L9S;
  B.fat=l9MakeFat(); B.fatDead=false;
  B.roaches=[]; B.mists=[];
  B.wound=0; B.woundT=0; B.woundSince=0; B.bleedN=0; B.roachBiteCd=0;
  l9SpawnTowerZombies(30,30303);
}
function l9F3Check(){
  const B=L9S;
  if(B.floor!==3||B.stairsOpen||B.cine) return;
  if(B.kills>=30&&B.fatDead) l9OpenStairs();
}
function l9FatUpdate(dt){
  const B=L9S, f=B.fat;
  if(!f||f.dead) return;
  f.animT+=dt;
  if(f.hitFlash>0) f.hitFlash-=dt;
  if(GAME.state!=='PLAY'||player.caught||B.talk){ f.moving=false; return; }
  const d=dist(f.x,f.y,player.x,player.y);
  if(d>44){
    const tx=clamp((f.x/32)|0,0,MW-1), ty=clamp((f.y/32)|0,0,MH-1);
    const n=l9FlowNext(tx,ty);
    if(n) f.moving=moveToward(f,n[0]*32+16,n[1]*32+16,f.spd,dt);
    else f.moving=moveToward(f,player.x,player.y,f.spd,dt);
  }else f.moving=false;
  f.facing=Math.atan2(player.y-f.y,player.x-f.x);
  f.dir=dirIndex(f.facing);
  if(d<30) l9Hurt(false,f);
  // 每秒 15 只，一直吐；场上到 450 只就不再增加
  f.vomitAcc+=dt*L9_FAT_VOMIT;
  let n=0;
  while(f.vomitAcc>=1&&n++<6){
    f.vomitAcc-=1;
    if(B.roaches.length<L9_ROACH_MAX) l9SpawnRoach(f);
  }
  if(f.vomitAcc>4) f.vomitAcc=4;
  f.vomitT+=dt;
  if(f.vomitT>0.09){
    f.vomitT=0;
    const mx=f.x+Math.cos(f.facing)*10, my=f.y-58;
    spawnParticles(mx,my,{n:1,cols:['#5e6028','#3a2a18','#7a7c34'],spd:46,life:0.4,size:2,grav:150});
  }
}
function l9DamageFat(n){
  const B=L9S, f=B.fat;
  if(!f||f.dead) return;
  f.hp-=n; f.hitFlash=0.18;
  spawnParticles(f.x,f.y-34,{n:8,cols:['#6e1616','#e8e2dc','#4a1010'],spd:80,life:0.5,size:2,grav:160});
  sfx('bosshit',{vol:0.7});
  l9Pop('-'+n,f.x,f.y-74,'#ff8a76',false);
  if(f.hp<=0) l9KillFat();
}
function l9KillFat(){
  const B=L9S, f=B.fat;
  if(!f||f.dead) return;
  f.hp=0; f.dead=true; f.moving=false; B.fatDead=true;
  B.stains.push({x:f.x,y:f.y,r:40,rot:0.3});
  for(let k=0;k<10;k++){
    B.gibs.push({x:f.x+(Math.random()-0.5)*44,y:f.y+(Math.random()-0.5)*26,
      s:3+Math.random()*3,col:Math.random()<0.5?'#5e1414':'#e0d8d0'});
  }
  spawnParticles(f.x,f.y-30,{n:46,cols:['#6e1616','#8a2020','#e8e2dc','#5e6028'],spd:150,life:1.1,size:3,grav:200});
  sfx('splat',{vol:1}); sfx('rumble',{vol:0.8});
  GAME.shake=12;
  B.banner='肥 胖 丧 尸 倒 下'; B.bannerSub='蟑螂不再往外吐了'; B.bannerT=3;
  l9Say('肥胖丧尸倒下了 · 清光剩下的丧尸就能上楼',3.2);
  l9F3Check();
}
function l9FatMeleeBlock(){
  const f=L9S.fat;
  l9Say('砍不动它——皮太厚，用枪打',1.6);
  if(f) l9Pop('无效',f.x,f.y-74,'#c8c2ae',false);
  sfx('panclink',{vol:0.7});
}
/* ---------- 蟑螂 ---------- */
function l9SpawnRoach(f){
  const B=L9S;
  if(B.roaches.length>=L9_ROACH_MAX) return;
  const a=f.facing+(Math.random()-0.5)*1.1;
  const sp=120+Math.random()*70;
  B.roaches.push({
    x:f.x+Math.cos(f.facing)*16, y:f.y+Math.sin(f.facing)*8,
    vx:Math.cos(a)*sp, vy:Math.sin(a)*sp*0.6,
    z:54, spit:0.30, animT:Math.random()*3, v:(Math.random()*3)|0,
    facing:a, box:{w:4,h:3},
    jx:(Math.random()-0.5)*18, jy:(Math.random()-0.5)*18,
  });
}
function l9KillRoach(i,quiet){
  const B=L9S;
  const r=B.roaches[i];
  if(!r) return;
  B.roaches.splice(i,1);
  if(!quiet){
    if(Math.random()<0.3) spawnParticles(r.x,r.y,{n:2,cols:['#3a2416','#5e6028'],spd:36,life:0.28,size:1,grav:140});
    if(Math.random()<0.12) sfx('splat',{vol:0.25});
  }
}
function l9RoachBite(r){
  const B=L9S;
  l9AddWound();
  spawnParticles(r.x,r.y,{n:4,cols:['#8a1a1a','#3a2416'],spd:50,life:0.35,size:1,grav:150});
  const i=B.roaches.indexOf(r);
  if(i>=0) l9KillRoach(i,true);
}
function l9RoachUpdate(dt){
  const B=L9S;
  if(B.roachBiteCd>0) B.roachBiteCd-=dt;
  const canBite=B.roachBiteCd<=0&&GAME.state==='PLAY'&&!player.caught&&!B.dead&&!l9Busy();
  for(let i=B.roaches.length-1;i>=0;i--){
    const r=B.roaches[i];
    r.animT+=dt;
    if(r.spit>0){
      r.spit-=dt;
      r.z=Math.max(0,54*(r.spit/0.30));
      const ox=r.x, oy=r.y;
      moveWithCollision(r,r.vx*dt,r.vy*dt);
      if(Math.abs(r.x-ox)+Math.abs(r.y-oy)<0.05) r.spit=0;
      continue;
    }
    r.z=0;
    if(GAME.state!=='PLAY'||player.caught||B.dead){ continue; }
    const d=dist(r.x,r.y,player.x,player.y);
    if(canBite&&B.roachBiteCd<=0&&d<12){ l9RoachBite(r); continue; }
    const tx=clamp((r.x/32)|0,0,MW-1), ty=clamp((r.y/32)|0,0,MH-1);
    const n=l9FlowNext(tx,ty);
    if(n) moveToward(r,n[0]*32+16+r.jx,n[1]*32+16+r.jy,L9_ROACH_SPD,dt);
    else moveToward(r,player.x+r.jx,player.y+r.jy,L9_ROACH_SPD,dt);
  }
}
/* ---------- 伤口叠层：咬一下叠一层，叠满才掉血 ---------- */
function l9AddWound(src){
  const B=L9S, silk=src==='silk';
  B.wound=Math.min(L9_WOUND_MAX,B.wound+1);
  B.woundSince=0; B.woundT=0; B.bleedN=0;
  player.slowT=L9_ROACH_SLOW;
  B.roachBiteCd=L9_ROACH_BITE_CD;
  B.hurtFlash=Math.max(B.hurtFlash,0.22);
  GAME.shake=Math.max(GAME.shake,3);
  sfx('bite',{vol:0.6});
  l9Pop((silk?'蛛丝中毒 ':'伤口 ')+B.wound+'/'+L9_WOUND_MAX,player.x,player.y-40,'#ff8a76',false);
  if(B.wound>=L9_WOUND_MAX) l9Say((silk?'蛛丝中毒叠满！':'伤口叠满了！')+'每 9 秒掉一滴血 · 止疼药能止血',2.6);
  else if(B.wound===2) l9Say((silk?'蛛丝中毒 2 层：':'伤口 2 层：')+'每 15 秒掉一滴血 · 去找止疼药',2.4);
  else l9Say((silk?'蛛丝中毒：':'被蟑螂咬了：')+'减速 '+L9_ROACH_SLOW+' 秒 · 伤口会叠层',2.2);
}
function l9Bleed(n){
  const B=L9S;
  if(B.dead||GAME.state!=='PLAY') return;
  B.hp=Math.max(0,B.hp-n);
  B.hurtFlash=Math.max(B.hurtFlash,0.3);
  sfx('heartbeat',{vol:0.6});
  spawnParticles(player.x,player.y-14,{n:6,cols:['#8a1a1a','#5a1010'],spd:50,life:0.5,size:2,grav:180});
  l9Pop('流血 -'+n,player.x,player.y-42,'#ff5a4a',false);
  if(B.hp<=0) l9PlayerDown();
}
function l9WoundUpdate(dt){
  const B=L9S;
  if(B.wound<=0){ B.woundT=0; B.woundSince=0; B.bleedN=0; return; }
  B.woundSince+=dt;
  B.woundT+=dt;
  while(B.woundT>=L9_WOUND_TICK){
    B.woundT-=L9_WOUND_TICK; B.bleedN++;
    if(B.wound>=3&&B.bleedN%L9_WOUND_BLEED3===0) l9Bleed(1);
    else if(B.wound===2&&B.bleedN%L9_WOUND_BLEED2===0) l9Bleed(1);
  }
  if(B.woundSince>=L9_WOUND_DECAY){
    B.wound--; B.woundT=0; B.woundSince=0; B.bleedN=0;
    l9Pop('伤口消退',player.x,player.y-40,'#cfe8b0',false);
    if(B.wound===0) l9Say('伤口愈合了 · 不再流血',2.2);
    else if(B.wound===1) l9Say('伤口消退到 1 层 · 不再掉血',2.2);
    else l9Say('伤口消退到 2 层 · 每 15 秒掉一滴血',2.4);
  }
}
function l9CureWound(){
  const B=L9S;
  if(B.wound<=0) return false;
  B.wound=0; B.woundT=0; B.woundSince=0; B.bleedN=0;
  l9Pop('止血了',player.x,player.y-38,'#ff9ec7',true);
  return true;
}
/* ---------- 杀虫剂：F 键喷出扇形滞留雾，只杀蟑螂 ---------- */
function l9SprayFire(ang){
  const B=L9S;
  if(B.floor!==3||B.sprayCd>0) return false;
  if(B.spray<=0){
    l9Say('杀虫剂空了 · 地上捡罐补',1.4);
    sfx('empty',{vol:0.45}); B.sprayCd=0.35;
    return false;
  }
  B.spray--;
  B.sprayCd=L9_SPRAY.cd;
  B.mists.push({x:player.x,y:player.y-10,ang,t:0,life:L9_SPRAY.life,
    range:L9_SPRAY.range,arc:L9_SPRAY.arc,seed:(Math.random()*10000)|0});
  sfx('hiss',{vol:0.7});
  const mx=player.x+Math.cos(ang)*16, my=player.y-12+Math.sin(ang)*16;
  spawnParticles(mx,my,{n:12,cols:['#cfe8b0','#a8d088','#e8f4d8'],spd:110,life:0.5,size:2});
  l9Say('杀虫剂 '+B.spray+'/'+L9_SPRAY_MAX+' · 雾会留在地上一阵',1.3);
  return true;
}
function l9MistUpdate(dt){
  const B=L9S;
  for(let i=B.mists.length-1;i>=0;i--){
    const m=B.mists[i]; m.t+=dt;
    if(m.t>=m.life) B.mists.splice(i,1);
  }
  if(!B.mists.length||!B.roaches.length) return;
  let killed=0;
  for(let i=B.roaches.length-1;i>=0;i--){
    const r=B.roaches[i];
    for(const m of B.mists){
      const dx=r.x-m.x, dy=r.y-m.y, d=Math.hypot(dx,dy);
      if(d>m.range) continue;
      if(Math.abs(angDiff(Math.atan2(dy,dx),m.ang))>m.arc) continue;
      l9KillRoach(i,true); killed++;
      break;
    }
  }
  if(killed>0){
    if(Math.random()<0.4) sfx('splat',{vol:0.3});
    l9Pop('蟑螂 -'+killed,player.x,player.y-52,'#cfe8b0',false);
  }
}
function l9DrawMists(){
  const B=L9S;
  for(const m of B.mists){
    const a=clamp(1-m.t/m.life,0,1);
    const R=m.range*(0.55+0.45*clamp(m.t/0.25,0,1));
    ctx.save(); ctx.translate(m.x,m.y); ctx.rotate(m.ang);
    const g=ctx.createRadialGradient(0,0,6,0,0,R);
    g.addColorStop(0,'rgba(205,238,175,'+(0.34*a).toFixed(3)+')');
    g.addColorStop(0.6,'rgba(150,200,130,'+(0.22*a).toFixed(3)+')');
    g.addColorStop(1,'rgba(120,170,110,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,R,-m.arc,m.arc); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.3*a; ctx.strokeStyle='#cfe8b0'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(0,0,R,-m.arc,m.arc); ctx.stroke();
    ctx.globalAlpha=1;
    const rr=mulberry32(m.seed);
    ctx.fillStyle='rgba(225,248,205,'+(0.5*a).toFixed(3)+')';
    for(let i=0;i<26;i++){
      const aa=(rr()*2-1)*m.arc, dd=rr()*R;
      ctx.fillRect(Math.cos(aa)*dd+Math.sin(GAME.time*2+i)*3,
        Math.sin(aa)*dd+Math.cos(GAME.time*1.7+i)*3,2,2);
    }
    ctx.restore();
  }
}
/* ---------- 肥胖丧尸的美术：裸露的大胖子，皮肤很白 ---------- */
function l9DrawFat(f){
  const t=f.animT;
  const flip=Math.cos(f.facing)<0?-1:1;
  const wad=f.moving?Math.sin(t*4.2)*2:0;
  const br=Math.sin(t*1.7)*1.6;
  ctx.save();
  ctx.translate(Math.round(f.x),Math.round(f.y));
  // 影子
  ctx.globalAlpha=0.45; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,2,28,9,0,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  ctx.scale(flip,1);
  if(f.dead){ ctx.rotate(1.35); ctx.translate(0,10); }
  const SK='#e6e0d8', SKD='#c2b8b0', SKL='#f6f2ec', SHA='#a89e96';
  // 两条粗短的腿
  ctx.fillStyle=SKD;
  ctx.fillRect(-15,-18+wad*0.3,11,18); ctx.fillRect(4,-18-wad*0.3,11,18);
  ctx.fillStyle=SK;
  ctx.fillRect(-14,-18+wad*0.3,8,16); ctx.fillRect(5,-18-wad*0.3,8,16);
  ctx.fillStyle=SHA;
  ctx.fillRect(-15,-3,11,3); ctx.fillRect(4,-3,11,3);
  // 垂到地上的大肚子
  ctx.fillStyle=SKD;
  ctx.beginPath(); ctx.ellipse(0,-34+br*0.4,27,25,0,0,6.283); ctx.fill();
  ctx.fillStyle=SK;
  ctx.beginPath(); ctx.ellipse(-1,-35+br*0.4,25,23,0,0,6.283); ctx.fill();
  ctx.fillStyle=SKL;
  ctx.beginPath(); ctx.ellipse(-7,-42+br*0.4,12,9,0,0,6.283); ctx.fill();
  // 褶子
  ctx.strokeStyle=SHA; ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.arc(0,-30+br*0.4,19,0.35,2.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(2,-24+br*0.4,15,0.5,2.2); ctx.stroke();
  // 肚脐与脏污
  ctx.fillStyle='#9a8e86'; ctx.beginPath(); ctx.ellipse(2,-28+br*0.4,2.4,3.2,0,0,6.283); ctx.fill();
  ctx.globalAlpha=0.5; ctx.fillStyle='#5e6028';
  ctx.beginPath(); ctx.ellipse(-8,-22,7,5,0.3,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10,-30,5,7,-0.2,0,6.283); ctx.fill();
  ctx.globalAlpha=0.45; ctx.fillStyle='#4a0e0e';
  ctx.beginPath(); ctx.ellipse(4,-16,6,4,0,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 细胳膊
  ctx.fillStyle=SKD;
  ctx.fillRect(-29,-52+wad,8,22); ctx.fillRect(21,-52-wad,8,22);
  ctx.fillStyle=SK;
  ctx.fillRect(-28,-52+wad,6,20); ctx.fillRect(22,-52-wad,6,20);
  ctx.fillStyle=SHA;
  ctx.fillRect(-29,-32+wad,8,4); ctx.fillRect(21,-32-wad,8,4);
  // 肩与胸
  ctx.fillStyle=SKD;
  ctx.beginPath(); ctx.ellipse(0,-54,20,12,0,0,6.283); ctx.fill();
  ctx.fillStyle=SK;
  ctx.beginPath(); ctx.ellipse(-1,-55,18,10,0,0,6.283); ctx.fill();
  // 小头
  ctx.fillStyle=SKD;
  ctx.beginPath(); ctx.ellipse(0,-66,11,10,0,0,6.283); ctx.fill();
  ctx.fillStyle=SK;
  ctx.beginPath(); ctx.ellipse(-1,-67,10,9,0,0,6.283); ctx.fill();
  ctx.fillStyle=SKL;
  ctx.beginPath(); ctx.ellipse(-4,-70,4,3,0,0,6.283); ctx.fill();
  // 眼睛：浑浊发白
  ctx.fillStyle='#2a2420';
  ctx.fillRect(-6,-69,3,2); ctx.fillRect(2,-69,3,2);
  ctx.fillStyle='#d8d4c8';
  ctx.fillRect(-5,-69,1,1); ctx.fillRect(3,-69,1,1);
  // 张开的嘴：一直在往外吐
  const mo=f.dead?2:5+Math.sin(t*7)*1.6;
  ctx.fillStyle='#2a1410';
  ctx.beginPath(); ctx.ellipse(0,-60,6.5,mo,0,0,6.283); ctx.fill();
  ctx.fillStyle='#5e6028';
  ctx.beginPath(); ctx.ellipse(0,-60+mo*0.3,4.4,mo*0.55,0,0,6.283); ctx.fill();
  if(!f.dead){
    ctx.fillStyle='#160e08';
    for(let i=0;i<3;i++){
      const k=((t*3+i*0.33)%1);
      ctx.fillRect(-2+i*2,-58+k*8,2,1);
    }
    // 嘴角挂着的黏液
    ctx.globalAlpha=0.7; ctx.strokeStyle='#7a7c34'; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.moveTo(-4,-57); ctx.lineTo(-5,-50+Math.sin(t*3)*2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4,-57); ctx.lineTo(5,-52+Math.cos(t*2.6)*2); ctx.stroke();
    ctx.globalAlpha=1;
  }
  // 受击闪白
  if(f.hitFlash>0){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=clamp(f.hitFlash*3,0,0.5);
    ctx.fillStyle='#ff8a76';
    ctx.beginPath(); ctx.ellipse(0,-40,28,34,0,0,6.283); ctx.fill();
    ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
  }
  ctx.restore();
}
/* ---------- 狗的美术：全身感染、很多眼睛、不停流涎 ---------- */
function l9DrawDogAt(x,y,sc,facing,animT,opt){
  const o=opt||{};
  const flip=Math.cos(facing)<0?-1:1;
  const t=animT;
  const run=o.moving?Math.sin(t*13):0;
  const crouch=o.crouch||0;
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y-(o.leapH||0)));
  ctx.scale(sc*flip,sc);
  if(o.stun) ctx.rotate(0.13);
  // 影子
  ctx.globalAlpha=0.4; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,2+(o.leapH||0)*0.3,24,7,0,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  const bodyY=-16+crouch*5;
  // 四条腿
  ctx.fillStyle='#3a3230';
  for(const [lx,ph] of [[-14,0],[-8,1.6],[10,3.1],[16,4.7]]){
    const sw=run*4*Math.sin(ph);
    P(ctx,lx+sw*0.4,bodyY+8,4,12-crouch*3,'#3a3230');
    P(ctx,lx+sw*0.4,bodyY+18-crouch*3,5,3,'#241f1e');
  }
  // 身体
  ctx.fillStyle='#4a4038';
  ctx.beginPath();
  ctx.moveTo(-22,bodyY+2);
  ctx.bezierCurveTo(-16,bodyY-8,10,bodyY-10,20,bodyY-2);
  ctx.bezierCurveTo(24,bodyY+4,20,bodyY+10,12,bodyY+10);
  ctx.lineTo(-16,bodyY+10);
  ctx.bezierCurveTo(-22,bodyY+10,-24,bodyY+6,-22,bodyY+2);
  ctx.closePath(); ctx.fill();
  // 感染的斑块（绿紫）
  ctx.fillStyle='#5a7a3a';
  ctx.beginPath(); ctx.ellipse(-8,bodyY+1,7,4,0.2,0,6.283); ctx.fill();
  ctx.fillStyle='#6a4a6a';
  ctx.beginPath(); ctx.ellipse(6,bodyY+5,6,3.4,-0.2,0,6.283); ctx.fill();
  ctx.fillStyle='#7ab84a';
  ctx.beginPath(); ctx.ellipse(-2,bodyY-4,4,2.4,0,0,6.283); ctx.fill();
  // 露出的肋骨
  ctx.globalAlpha=0.6; ctx.strokeStyle='#c8bca0'; ctx.lineWidth=1.4;
  for(let i=0;i<4;i++){
    ctx.beginPath(); ctx.moveTo(-12+i*5,bodyY-2); ctx.lineTo(-11+i*5,bodyY+7); ctx.stroke();
  }
  ctx.globalAlpha=1;
  // 背脊上的脓包
  for(const [bx,by,br] of [[-14,bodyY-6,2.6],[-4,bodyY-8,3],[6,bodyY-7,2.4],[14,bodyY-4,2]]){
    ctx.fillStyle='#8ac84a'; ctx.beginPath(); ctx.arc(bx,by,br,0,6.283); ctx.fill();
    ctx.fillStyle='#c8e89a'; ctx.beginPath(); ctx.arc(bx-0.6,by-0.6,br*0.4,0,6.283); ctx.fill();
  }
  // 尾巴（秃的、翘着）
  ctx.strokeStyle='#3a3230'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-22,bodyY+2);
  ctx.quadraticCurveTo(-30,bodyY-4+Math.sin(t*8)*2,-32,bodyY-10+Math.sin(t*8)*3);
  ctx.stroke();
  // 头
  const hx=22, hy=bodyY-2+crouch*3;
  ctx.fillStyle='#4a4038';
  ctx.beginPath();
  ctx.moveTo(hx-6,hy-8);
  ctx.bezierCurveTo(hx+6,hy-10,hx+14,hy-6,hx+16,hy);
  ctx.bezierCurveTo(hx+18,hy+4,hx+12,hy+8,hx+4,hy+8);
  ctx.bezierCurveTo(hx-4,hy+8,hx-8,hy+2,hx-6,hy-8);
  ctx.closePath(); ctx.fill();
  // 口鼻
  ctx.fillStyle='#3a3230';
  ctx.beginPath();
  ctx.moveTo(hx+12,hy-1); ctx.lineTo(hx+24,hy+1); ctx.lineTo(hx+23,hy+6); ctx.lineTo(hx+11,hy+6);
  ctx.closePath(); ctx.fill();
  // 张开的嘴与牙
  const jaw=o.jaw||0;
  ctx.fillStyle='#2a1414';
  ctx.beginPath();
  ctx.moveTo(hx+12,hy+3); ctx.lineTo(hx+24,hy+3+jaw*4); ctx.lineTo(hx+22,hy+7+jaw*5); ctx.lineTo(hx+11,hy+7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#e8e0c8';
  for(let i=0;i<5;i++){
    P(ctx,hx+13+i*2.4,hy+3,1.4,2.4+jaw*1.5,'#e8e0c8');
    P(ctx,hx+13+i*2.4,hy+6+jaw*4,1.4,2,'#d8d0b8');
  }
  // 耳朵（一只耷拉）
  ctx.fillStyle='#3a3230';
  ctx.beginPath(); ctx.moveTo(hx-2,hy-8); ctx.lineTo(hx+2,hy-16); ctx.lineTo(hx+6,hy-8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx-6,hy-6); ctx.lineTo(hx-12,hy-2); ctx.lineTo(hx-5,hy+1); ctx.closePath(); ctx.fill();
  // 很多眼睛：头上 4 只 + 身上 5 只
  const eyes=[[hx+2,hy-4,2.4],[hx+8,hy-5,2],[hx+5,hy+1,1.7],[hx-1,hy-1,1.5],
    [-14,bodyY-2,2.2],[-6,bodyY+4,1.8],[2,bodyY-3,2.4],[10,bodyY+3,1.9],[16,bodyY-1,1.6]];
  const glow=o.glow===undefined?1:o.glow;
  for(let i=0;i<eyes.length;i++){
    const [ex,ey,er]=eyes[i];
    const blink=Math.sin(t*2.2+i*1.7)>0.93?0.2:1;
    ctx.fillStyle='#1a1410';
    ctx.beginPath(); ctx.arc(ex,ey,er+0.8,0,6.283); ctx.fill();
    ctx.fillStyle='#d8e8a0';
    ctx.beginPath(); ctx.ellipse(ex,ey,er,er*blink,0,0,6.283); ctx.fill();
    ctx.fillStyle='#8a1a1a';
    ctx.beginPath(); ctx.arc(ex+er*0.2,ey,er*0.45*blink,0,6.283); ctx.fill();
    if(glow>0){
      ctx.globalAlpha=0.35*glow*blink;
      ctx.fillStyle='#e8f0b0';
      ctx.beginPath(); ctx.arc(ex,ey,er*2.2,0,6.283); ctx.fill();
      ctx.globalAlpha=1;
    }
  }
  // 口涎
  ctx.strokeStyle='#9fd45a'; ctx.lineWidth=1.4; ctx.globalAlpha=0.8;
  for(let i=0;i<3;i++){
    const sx=hx+14+i*4, len=6+((t*22+i*9)%14);
    ctx.beginPath(); ctx.moveTo(sx,hy+7+jaw*4);
    ctx.quadraticCurveTo(sx+Math.sin(t*3+i)*2,hy+7+len*0.6,sx+Math.sin(t*2+i)*3,hy+7+len);
    ctx.stroke();
    ctx.fillStyle='#c8e89a';
    ctx.beginPath(); ctx.arc(sx+Math.sin(t*2+i)*3,hy+7+len,1.4,0,6.283); ctx.fill();
  }
  ctx.globalAlpha=1;
  // 眩晕：头顶转圈的小星星
  if(o.stun){
    for(let i=0;i<3;i++){
      const a=t*5+i*2.094;
      const sx2=Math.cos(a)*13, sy2=hy-20+Math.sin(a)*4;
      ctx.fillStyle='#ffe27a';
      ctx.beginPath();
      for(let k=0;k<10;k++){
        const aa=-Math.PI/2+k*0.6283, r=(k%2===0)?3.4:1.5;
        const px2=sx2+Math.cos(aa)*r, py2=sy2+Math.sin(aa)*r;
        k===0?ctx.moveTo(px2,py2):ctx.lineTo(px2,py2);
      }
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}
function l9DrawDog(d){
  if(!d||!d.visible) return;
  if(d.dead){
    ctx.save(); ctx.translate(d.x,d.y); ctx.rotate(1.4);
    ctx.globalAlpha=0.9;
    l9DrawDogAt(0,10,1,0,0,{moving:false,jaw:0.4,glow:0.2});
    ctx.restore(); ctx.globalAlpha=1;
    return;
  }
  const gnaw=d.state==='gnaw';
  const crouch=gnaw?0.7:(d.state==='biteWind'||d.state==='pounceWind')?clamp(d.stateT/0.4,0,1):0;
  const jaw=gnaw?(0.3+0.7*Math.abs(Math.sin(d.animT*11))):(d.state==='bite'||d.state==='biteWind')?1:0.25;
  const opt={moving:d.moving,crouch,jaw,leapH:d.leapH,glow:1,stun:d.stunT>0};
  if(d.hitFlash>0){
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=0.5;
    l9DrawDogAt(d.x,d.y,1.15,d.facing,d.animT,opt);
    ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
  }
  l9DrawDogAt(d.x,d.y,1.15,d.facing,d.animT,opt);
}
function l9DrawDogEyes(){
  ctx.save(); ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  for(const d of l9LiveDogs()){
    const sx=d.x-cam.x, sy=d.y-cam.y;
    if(sx<-60||sy<-60||sx>VW+60||sy>VH+60) continue;
    ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(d.x,d.y-18,2,d.x,d.y-18,44);
    g.addColorStop(0,'rgba(200,232,140,0.22)');
    g.addColorStop(1,'rgba(200,232,140,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(d.x,d.y-18,44,0,6.283); ctx.fill();
    ctx.globalCompositeOperation='source-over';
  }
  ctx.restore();
}
function l9DogTelegraph(){
  for(const d of L9S.dogs){
    if(d.dead) continue;
    if(d.state==='pounceWind'){
      const k=clamp(d.stateT/0.55,0,1);
      ctx.globalAlpha=0.25+0.3*k;
      ctx.strokeStyle='#c8342c'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(d.tx,d.ty,10+k*26,0,6.283); ctx.stroke();
      ctx.globalAlpha=0.12+0.14*k;
      ctx.fillStyle='#c8342c';
      ctx.beginPath(); ctx.arc(d.tx,d.ty,10+k*26,0,6.283); ctx.fill();
      ctx.globalAlpha=1;
    }else if(d.state==='biteWind'){
      ctx.globalAlpha=0.3;
      ctx.strokeStyle='#ff8a76'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(d.x,d.y-10,26,0,6.283); ctx.stroke();
      ctx.globalAlpha=1;
    }
  }
}

/* ==================== 四层：巨兽体内（3 心脏 + 触手 + 寄生虫 + 酸池 + 蠕动） ==================== */
function l9F4Phase(){
  const B=L9S;
  return Math.min(3,1+B.hearts.filter(h=>h.dead).length);
}
function l9F4ShardCount(){ return L9S.f4Shards.filter(Boolean).length; }
function l9F4AllShards(){ return l9F4ShardCount()===3; }
function l9SpawnFloor4(){
  const B=L9S;
  B.hearts=[];
  for(let i=0;i<3;i++){
    const p=L9_F4_HEARTS[i];
    B.hearts.push({x:p.x,y:p.y,idx:i,hp:L9_F4_HEART_HP[i],maxHp:L9_F4_HEART_HP[i],
      exposed:false,expT:L9_F4_EXPOSE[0].off+i*2.2,ph:Math.random()*6.283,
      dead:false,hitFlash:0,pulse:Math.random()*6.283});
  }
  B.tents=[];
  for(const s of L9_F4_TENT_SPOTS){
    const t=l9MakeTent(s[0]*32+16,s[1]*32+16);
    B.tents.push(t);
  }
  B.heartMonsters=[];
  B.paras=[]; B.paraT=2.5; B.paraBiteCd=0; B.acidT=0;
  B.periT=L9_F4_PERI_GAP[0]; B.periWarn=0; B.periActive=0; B.periDir=0;
  B.f4phase=1;
  B.f4Shards=[false,false,false]; B.f4Drops=[]; B.f4Slots=[false,false,false];
}
function l9MakeTent(x,y){
  return {x,y,hp:L9_F4_TENT_HP,maxHp:L9_F4_TENT_HP,dead:false,regrowT:0,
    state:'idle',stateT:0,cycleT:1.5+Math.random()*L9_F4_TENT.period,
    facing:Math.random()*6.283,hitFlash:0,animT:Math.random()*6.283};
}
/* ---------- 心脏 ---------- */
function l9DamageHeart(h,n){
  const B=L9S;
  if(!h||h.dead) return;
  if(!h.exposed){ l9HeartMeleeBlock(h); return; }
  h.hp-=n; h.hitFlash=0.18;
  spawnParticles(h.x,h.y-16,{n:8,cols:['#6e1616','#a83838','#4a1010'],spd:80,life:0.5,size:2,grav:160});
  sfx('bosshit',{vol:0.7});
  l9Pop('-'+n,h.x,h.y-52,'#ff8a76',false);
  if(h.hp<=0) l9KillHeart(h);
}
function l9DropF4Shard(h){
  const B=L9S;
  const p=l9FreeSpot(h.x,h.y+18,24);
  B.f4Drops.push({idx:h.idx,x:p.x,y:p.y,t:0,fromY:h.y-18});
  sfx('panclink',{vol:0.8});
}
function l9F4ShardUpdate(dt){
  const B=L9S;
  for(let i=B.f4Drops.length-1;i>=0;i--){
    const s=B.f4Drops[i];
    s.t+=dt;
    if(GAME.state!=='PLAY'||player.caught||B.dead||l9Busy()) continue;
    if(dist(player.x,player.y,s.x,s.y)>L9_F4_SHARD_PICK_R) continue;
    B.f4Shards[s.idx]=true;
    B.f4Drops.splice(i,1);
    const col=L9_F4_SHARD_COLS[s.idx];
    spawnParticles(s.x,s.y-14,{n:16,cols:[col,'#efe9d8'],spd:72,life:0.65,size:2,grav:80});
    sfx('pickup',{vol:0.8}); sfx('panclink',{vol:0.35});
    const n=l9F4ShardCount();
    if(n===3){
      const left=l9LiveHeartMonsters().length;
      B.banner='碎 片 集 齐'; B.bannerSub=left?'先清理剩余心脏怪物':'去楼梯口按 E · 把三块碎片放进对应槽位'; B.bannerT=3.8;
      l9Say(left?'碎片拿齐了 · 还剩 '+left+' 只心脏怪物':'三块碎片都拿到了 · 去楼梯口按 E 放置',3.4);
    }else{
      l9Pop('拾取 · '+L9_F4_SHARD_NAMES[s.idx],s.x,s.y-42,col,true);
      l9Say('钥匙碎片 '+n+'/3 · 靠近发光碎片自动拾取',2.2);
    }
  }
}
function l9ShardShape(g,idx,x,y,sc,rot,colOverride){
  const col=colOverride||L9_F4_SHARD_COLS[idx]||'#d8cdb0';
  g.save(); g.translate(x,y); g.rotate(rot||0); g.scale(sc||1,sc||1);
  g.fillStyle=col; g.strokeStyle='#171318'; g.lineWidth=1.5;
  g.beginPath();
  if(idx===0){
    const pts=[[-10,-5],[-6,-5],[-6,-11],[-2,-11],[-2,-6],[3,-6],[3,-12],[8,-12],[8,-5],[12,-5],[12,0],[8,0],[8,7],[3,7],[3,2],[-2,2],[-2,8],[-7,8],[-7,2],[-11,2]];
    g.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<pts.length;i++) g.lineTo(pts[i][0],pts[i][1]); g.closePath();
  }else if(idx===1){
    g.arc(0,0,11,0.35,Math.PI*1.88); g.arc(0,0,5,Math.PI*1.88,0.35,true); g.closePath();
    g.moveTo(7,9); g.lineTo(12,15); g.lineTo(7,15); g.lineTo(4,10);
  }else{
    g.moveTo(0,-15); g.lineTo(11,-3); g.lineTo(7,12); g.lineTo(-7,12); g.lineTo(-11,-3); g.closePath();
    g.moveTo(0,-8); g.lineTo(5,2); g.lineTo(0,7); g.lineTo(-5,2); g.closePath();
  }
  g.fill(); g.stroke();
  g.globalAlpha=0.45; g.strokeStyle='#fff4d8'; g.lineWidth=1;
  g.beginPath(); g.moveTo(-6,-8); g.lineTo(4,-10); g.stroke();
  g.globalAlpha=1; g.fillStyle='#2a2024'; g.beginPath(); g.arc(0,0,2,0,6.283); g.fill();
  g.restore();
}
function l9DrawShard(s){
  const k=clamp(s.t/0.42,0,1), e=1-Math.pow(1-k,3);
  const y=lerp(s.fromY,s.y,e), bob=Math.sin(s.t*3.2)*2.5;
  shadow(s.x,s.y,11);
  const col=L9_F4_SHARD_COLS[s.idx];
  const g=ctx.createRadialGradient(s.x,y-16,2,s.x,y-16,36);
  g.addColorStop(0,col+'66'); g.addColorStop(1,col+'00');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(s.x,y-16,36,0,6.283); ctx.fill();
  l9ShardShape(ctx,s.idx,s.x,y-17+bob,0.72,Math.sin(s.t*2)*0.1);
  ctx.globalAlpha=0.65+0.25*Math.sin(s.t*4); ctx.font='8px '+FONT; ctx.textAlign='center';
  ctx.fillStyle='rgba(8,8,12,0.75)'; ctx.fillText(L9_F4_SHARD_NAMES[s.idx],s.x+1,y-42+bob);
  ctx.fillStyle=col; ctx.fillText(L9_F4_SHARD_NAMES[s.idx],s.x,y-43+bob);
  ctx.textAlign='left'; ctx.globalAlpha=1;
}
function l9KillHeart(h){
  const B=L9S;
  if(!h||h.dead) return;
  h.hp=0; h.dead=true; h.exposed=false;
  l9DropF4Shard(h);
  l9SpawnHeartMonster(h);
  B.stains.push({x:h.x,y:h.y,r:46,rot:0.4});
  for(let k=0;k<12;k++){
    B.gibs.push({x:h.x+(Math.random()-0.5)*50,y:h.y+(Math.random()-0.5)*30,
      s:3+Math.random()*3,col:Math.random()<0.5?'#6e1616':'#a83838'});
  }
  spawnParticles(h.x,h.y-16,{n:50,cols:['#6e1616','#8a2020','#a83838','#4a1010'],spd:160,life:1.1,size:3,grav:200});
  sfx('splat',{vol:1}); sfx('rumble',{vol:0.9}); sfx('roar',{vol:0.7});
  GAME.shake=14;
  const dead=B.hearts.filter(x=>x.dead).length;
  B.f4phase=l9F4Phase();
  if(dead>=3){
    B.banner='心 脏 全 炸'; B.bannerSub='清理三只心脏怪物 · 再拾取碎片到楼梯口组装'; B.bannerT=4.2;
    l9Say('三颗心脏全炸了 · 心脏怪物追来了 · 先清掉它们',3.8);
  }else{
    const cn=['一','二','三'][B.f4phase-1];
    B.banner='第 '+dead+' 颗心脏炸裂'; B.bannerSub='100 血心脏怪物出现 · 碰到即死'; B.bannerT=3.6;
    l9Say('掉了一块钥匙碎片 · 100 血心脏怪物追来了 · 阶段'+cn+'暴露缩短',3.2);
  }
}
function l9HeartMeleeBlock(h){
  l9Say('砍不动心脏——它缩在肉壁里，等暴露了用枪打',1.8);
  if(h) l9Pop('无效',h.x,h.y-52,'#c8c2ae',false);
  sfx('panclink',{vol:0.7});
}
function l9HeartUpdate(dt){
  const B=L9S;
  const phase=l9F4Phase();
  const E=L9_F4_EXPOSE[phase-1];
  for(const h of B.hearts){
    if(h.dead) continue;
    h.pulse+=dt;
    if(h.hitFlash>0) h.hitFlash-=dt;
    if(GAME.state!=='PLAY'||player.caught||B.dead||l9Busy()) continue;
    h.expT-=dt;
    if(h.expT<=0){
      h.exposed=!h.exposed;
      h.expT=h.exposed?E.on:E.off;
      if(h.exposed){
        sfx('heartbeat',{vol:0.7});
        l9Pop('心脏暴露！',h.x,h.y-56,'#ff8a76',true);
        spawnParticles(h.x,h.y-16,{n:14,cols:['#a83838','#c85050','#6e1616'],spd:70,life:0.6,size:2,grav:120});
      }
    }
  }
}
/* ---------- 游荡心脏怪物：每颗心脏炸裂后出现，接触即死 ---------- */
function l9SpawnHeartMonster(h){
  const B=L9S;
  const p=l9FreeSpot(h.x,h.y,12), a=Math.atan2(player.y-p.y,player.x-p.x);
  B.heartMonsters.push({x:p.x,y:p.y,idx:h.idx,hp:L9_F4_MONSTER_HP,maxHp:L9_F4_MONSTER_HP,
    box:{w:20,h:14},facing:a,dir:dirIndex(a),moving:false,animT:0,spawnT:0.45,hitFlash:0,dead:false});
  spawnParticles(p.x,p.y-8,{n:24,cols:['#6e1616','#a83838','#d05a68'],spd:105,life:0.8,size:3,grav:150});
  l9Pop('心脏怪物 · 100 血',p.x,p.y-50,'#ff5a4a',true);
  sfx('roar',{vol:0.85});
}
function l9DamageHeartMonster(m,n){
  const B=L9S;
  if(!m||m.dead) return;
  m.hp-=n; m.hitFlash=0.18;
  spawnParticles(m.x,m.y-16,{n:7,cols:['#6e1616','#a83838','#4a1010'],spd:75,life:0.45,size:2,grav:160});
  sfx('bosshit',{vol:0.55});
  l9Pop('-'+n,m.x,m.y-46,'#ff8a76',false);
  if(m.hp<=0) l9KillHeartMonster(m);
}
function l9KillHeartMonster(m){
  const B=L9S, i=B.heartMonsters.indexOf(m);
  if(!m||i<0||m.dead) return;
  m.dead=true; m.hp=0; B.heartMonsters.splice(i,1);
  spawnParticles(m.x,m.y-12,{n:28,cols:['#6e1616','#a83838','#d05a68'],spd:130,life:0.85,size:3,grav:190});
  B.stains.push({x:m.x,y:m.y,r:25,rot:Math.random()});
  sfx('splat',{vol:0.8});
  l9Pop('心脏怪物死了',m.x,m.y-46,'#cfe8b0',true);
  if(!l9LiveHeartMonsters().length&&l9F4AllShards()) l9Say('心脏怪物清干净了 · 去楼梯口按 E 放置碎片',3);
}
function l9HeartMonsterCatch(m){
  const B=L9S;
  if(!m||m.dead||GAME.state!=='PLAY'||player.caught||B.dead||l9Busy()) return;
  B.hp=0; B.hurtFlash=0.55; player.shield=false;
  l9Pop('被心脏怪物抓住 · 即死',player.x,player.y-48,'#ff5a4a',true);
  sfx('catch',{vol:1}); sfx('roar',{vol:0.8});
  l9PlayerDown();
}
function l9HeartMonsterUpdate(dt){
  const B=L9S;
  for(const m of B.heartMonsters){
    m.animT+=dt;
    if(m.hitFlash>0) m.hitFlash-=dt;
    if(m.spawnT>0){ m.spawnT-=dt; continue; }
    if(GAME.state!=='PLAY'||player.caught||B.dead||l9Busy()){ m.moving=false; continue; }
    const d=dist(m.x,m.y,player.x,player.y);
    if(d<L9_F4_MONSTER_R){ l9HeartMonsterCatch(m); return; }
    const a=Math.atan2(player.y-m.y,player.x-m.x);
    m.facing=a; m.dir=dirIndex(a); m.moving=true;
    if(l9LineClear(m.x,m.y,player.x,player.y)) moveToward(m,player.x,player.y,L9_F4_MONSTER_SPD,dt);
    else{
      const n=l9FlowNext(clamp((m.x/32)|0,0,MW-1),clamp((m.y/32)|0,0,MH-1));
      if(n) moveToward(m,n[0]*32+16,n[1]*32+16,L9_F4_MONSTER_SPD,dt);
      else moveToward(m,player.x,player.y,L9_F4_MONSTER_SPD,dt);
    }
  }
}
/* ---------- 触手 ---------- */
function l9DamageTent(t,n){
  const B=L9S;
  if(!t||t.dead) return;
  t.hp-=n; t.hitFlash=0.16;
  spawnParticles(t.x,t.y-20,{n:6,cols:['#7a4a40','#5a3630','#6e1616'],spd:70,life:0.45,size:2,grav:150});
  sfx('panhit',{vol:0.5});
  l9Pop('-'+n,t.x,t.y-46,'#efe9d8',false);
  if(t.hp<=0) l9KillTent(t);
}
function l9KillTent(t){
  const B=L9S;
  if(!t||t.dead) return;
  t.hp=0; t.dead=true; t.state='idle'; t.regrowT=L9_F4_TENT.regrow;
  spawnParticles(t.x,t.y-18,{n:22,cols:['#7a4a40','#5a3630','#6e1616','#96604e'],spd:120,life:0.8,size:2,grav:180});
  sfx('splat',{vol:0.7});
  l9Pop('触手断了',t.x,t.y-46,'#c8e89a',true);
  B.stains.push({x:t.x,y:t.y,r:24,rot:Math.random()});
}
function l9TentUpdate(dt){
  const B=L9S, S=L9_F4_TENT;
  for(const t of B.tents){
    t.animT+=dt;
    if(t.hitFlash>0) t.hitFlash-=dt;
    if(t.dead){
      t.regrowT-=dt;
      if(t.regrowT<=0){ t.dead=false; t.hp=t.maxHp; t.state='idle'; t.cycleT=2.5; }
      continue;
    }
    if(GAME.state!=='PLAY'||player.caught||B.dead||l9Busy()){ t.state='idle'; continue; }
    const d=dist(t.x,t.y,player.x,player.y);
    if(t.state==='idle'){
      t.cycleT-=dt;
      if(t.cycleT<=0&&d<250){
        t.state='windup'; t.stateT=S.windup;
        t.facing=Math.atan2(player.y-t.y,player.x-t.x);
        sfx('growl',{vol:0.4});
      }
    }else if(t.state==='windup'){
      t.stateT-=dt;
      if(t.stateT<=0){ t.state='active'; t.stateT=S.active; sfx('polewhoosh',{vol:0.7}); }
    }else if(t.state==='active'){
      t.stateT-=dt;
      const a=Math.atan2(player.y-t.y,player.x-t.x);
      if(d<S.range&&Math.abs(angDiff(a,t.facing))<S.arc&&l9LineClear(t.x,t.y-20,player.x,player.y-14)){
        l9Hurt(false,t);
      }
      if(t.stateT<=0){ t.state='recover'; t.stateT=S.recover; }
    }else if(t.state==='recover'){
      t.stateT-=dt;
      if(t.stateT<=0){ t.state='idle'; t.cycleT=S.period*(0.7+Math.random()*0.6); }
    }
  }
}
/* ---------- 寄生虫 ---------- */
function l9SpawnPara(){
  const B=L9S;
  if(B.paras.length>=L9_F4_PARA_MAX) return;
  const p=L9_F4_PORES[(Math.random()*L9_F4_PORES.length)|0];
  const x=p[0]*32+16, y=p[1]*32+16;
  const a=Math.random()*6.283;
  B.paras.push({x,y,vx:Math.cos(a)*60,vy:Math.sin(a)*60,
    animT:Math.random()*3,v:(Math.random()*3)|0,facing:a,box:{w:8,h:6},
    spawnT:0.35,jx:(Math.random()-0.5)*16,jy:(Math.random()-0.5)*16});
  spawnParticles(x,y,{n:5,cols:['#c8b89a','#7a4a40','#6e1616'],spd:50,life:0.4,size:1,grav:120});
}
function l9KillPara(i,quiet){
  const B=L9S;
  const p=B.paras[i];
  if(!p) return;
  B.paras.splice(i,1);
  if(!quiet){
    spawnParticles(p.x,p.y,{n:5,cols:['#c8b89a','#e0d4b8','#6e1616'],spd:50,life:0.35,size:1,grav:150});
    if(Math.random()<0.3) sfx('splat',{vol:0.3});
  }
}
function l9ParaBite(p){
  const B=L9S;
  l9Hurt(false,p);
  player.slowT=Math.max(player.slowT,2);
  B.paraBiteCd=L9_F4_PARA_BITE_CD;
  spawnParticles(p.x,p.y,{n:6,cols:['#8a1a1a','#c8b89a'],spd:55,life:0.4,size:1,grav:150});
  l9Pop('被寄生虫咬了',player.x,player.y-40,'#ff8a76',false);
  const i=B.paras.indexOf(p);
  if(i>=0) l9KillPara(i,true);
}
function l9ParaUpdate(dt){
  const B=L9S;
  if(B.paraBiteCd>0) B.paraBiteCd-=dt;
  // 孵化
  if(GAME.state==='PLAY'&&!player.caught&&!B.dead&&!l9Busy()){
    B.paraT-=dt;
    if(B.paraT<=0){
      const phase=l9F4Phase();
      B.paraT=L9_F4_PARA_GAP[phase-1];
      l9SpawnPara();
      if(phase>=3) l9SpawnPara();
    }
  }
  const canBite=B.paraBiteCd<=0&&GAME.state==='PLAY'&&!player.caught&&!B.dead&&!l9Busy();
  for(let i=B.paras.length-1;i>=0;i--){
    const p=B.paras[i];
    p.animT+=dt;
    if(p.spawnT>0){
      p.spawnT-=dt;
      moveWithCollision(p,p.vx*dt,p.vy*dt);
      continue;
    }
    if(GAME.state!=='PLAY'||player.caught||B.dead) continue;
    const d=dist(p.x,p.y,player.x,player.y);
    if(canBite&&B.paraBiteCd<=0&&d<16){ l9ParaBite(p); continue; }
    const tx=clamp((p.x/32)|0,0,MW-1), ty=clamp((p.y/32)|0,0,MH-1);
    const n=l9FlowNext(tx,ty);
    if(n) moveToward(p,n[0]*32+16+p.jx,n[1]*32+16+p.jy,L9_F4_PARA_SPD,dt);
    else moveToward(p,player.x+p.jx,player.y+p.jy,L9_F4_PARA_SPD,dt);
  }
}
/* ---------- 酸池 + 蠕动 ---------- */
function l9AcidUpdate(dt){
  const B=L9S;
  if(GAME.state!=='PLAY'||player.caught||B.dead){ B.acidT=0; return; }
  const tAt=l9Tile((player.x/32)|0,(player.y/32)|0);
  if(tAt===L9_T.ACID){
    B.acidT+=dt;
    if(B.acidT>=L9_F4_ACID_TICK){
      B.acidT=0;
      l9Hurt(false,'acid');
      l9Pop('酸液灼伤',player.x,player.y-40,'#b8d860',false);
      sfx('hiss',{vol:0.5});
      spawnParticles(player.x,player.y-8,{n:8,cols:['#b8d860','#7ea03a','#5a7a28'],spd:60,life:0.5,size:2,grav:120});
    }
  }else B.acidT=Math.max(0,B.acidT-dt*2);
}
function l9PeriUpdate(dt){
  const B=L9S;
  if(GAME.state!=='PLAY'||player.caught||B.dead||l9Busy()) return;
  if(B.hearts.every(h=>h.dead)) return;   // 巨兽死了就不蠕动了
  const phase=l9F4Phase();
  if(B.periActive>0){
    B.periActive-=dt;
    moveWithCollision(player,Math.cos(B.periDir)*L9_F4_PERI_SPD*dt,Math.sin(B.periDir)*L9_F4_PERI_SPD*dt);
    GAME.shake=Math.max(GAME.shake,4);
    if(Math.random()<0.4) spawnParticles(player.x+(Math.random()-0.5)*30,player.y-10,
      {n:1,cols:['#7a4a40','#5a3630'],spd:30,life:0.4,size:2,grav:80});
  }else if(B.periWarn>0){
    B.periWarn-=dt;
    GAME.shake=Math.max(GAME.shake,2);
    if(B.periWarn<=0){ B.periActive=L9_F4_PERI_PUSH; sfx('rumble',{vol:0.9}); }
  }else{
    B.periT-=dt;
    if(B.periT<=0){
      B.periT=L9_F4_PERI_GAP[phase-1];
      B.periWarn=L9_F4_PERI_WARN;
      B.periDir=Math.random()*6.283;
      l9Say('胃壁在蠕动——站稳了！',1.4);
      sfx('growl',{vol:0.6});
    }
  }
}
function l9F4Update(dt){
  l9HeartUpdate(dt);
  l9HeartMonsterUpdate(dt);
  l9TentUpdate(dt);
  l9ParaUpdate(dt);
  l9AcidUpdate(dt);
  l9PeriUpdate(dt);
  l9F4ShardUpdate(dt);
}
/* ---------- 四层绘制 ---------- */
function l9DrawHeart(h){
  shadow(h.x,h.y,26);
  if(h.dead){
    ctx.globalAlpha=0.9;
    ctx.fillStyle='#4a1414'; ctx.beginPath(); ctx.ellipse(h.x,h.y-2,28,13,0,0,6.283); ctx.fill();
    ctx.fillStyle='#6e1616'; ctx.beginPath(); ctx.ellipse(h.x-4,h.y-4,17,8,0,0,6.283); ctx.fill();
    ctx.fillStyle='#3a0e10'; ctx.beginPath(); ctx.ellipse(h.x+6,h.y,9,5,0,0,6.283); ctx.fill();
    ctx.globalAlpha=1;
    return;
  }
  const rate=h.exposed?7:2.4;
  const pu=1+0.06*Math.sin(h.pulse*rate);
  ctx.save();
  ctx.translate(h.x,h.y-18);
  ctx.scale(pu,pu);
  if(h.exposed){
    ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(0,0,4,0,0,48);
    g.addColorStop(0,'rgba(210,60,60,'+(0.3+0.15*Math.sin(h.pulse*7)).toFixed(3)+')');
    g.addColorStop(1,'rgba(210,60,60,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,48,0,6.283); ctx.fill();
    ctx.globalCompositeOperation='source-over';
    ctx.drawImage(ART.l9.heart,-24,-26);
    if(h.hitFlash>0){ ctx.globalAlpha=clamp(h.hitFlash*3,0,0.8); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(0,-2,22,23,0,0,6.283); ctx.fill(); ctx.globalAlpha=1; }
  }else{
    // 缩回：肉瓣盖住，缝里透红光
    ctx.fillStyle='#3a2020'; ctx.beginPath(); ctx.ellipse(0,0,27,25,0,0,6.283); ctx.fill();
    ctx.fillStyle='#4a2a28'; ctx.beginPath(); ctx.ellipse(-3,-3,21,19,0,0,6.283); ctx.fill();
    ctx.fillStyle='#5a3630'; ctx.beginPath(); ctx.ellipse(-6,-6,11,9,0,0,6.283); ctx.fill();
    ctx.globalAlpha=0.45+0.3*Math.sin(h.pulse*2.4);
    ctx.strokeStyle='#8a2828'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(-8,-15); ctx.quadraticCurveTo(1,-2,-6,13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8,-12); ctx.quadraticCurveTo(3,0,9,12); ctx.stroke();
    ctx.globalAlpha=1;
  }
  ctx.restore();
  if(h.exposed){
    const E=L9_F4_EXPOSE[l9F4Phase()-1];
    const k=clamp(h.expT/E.on,0,1);
    ctx.globalAlpha=0.85; ctx.strokeStyle='#ff8a76'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(h.x,h.y-18,33,-Math.PI/2,-Math.PI/2+6.283*k); ctx.stroke();
    ctx.globalAlpha=1;
  }
}
function l9DrawHeartMonster(m){
  const t=m.animT, emerge=clamp(1-m.spawnT/0.45,0,1);
  const step=Math.sin(t*10)*3, flip=Math.cos(m.facing)<0?-1:1;
  shadow(m.x,m.y,17);
  ctx.save(); ctx.translate(Math.round(m.x),Math.round(m.y+(1-emerge)*12));
  ctx.scale((0.55+0.45*emerge)*flip,0.55+0.45*emerge);
  ctx.strokeStyle='#6e1616'; ctx.lineWidth=4; ctx.lineCap='round';
  for(const [sx,ph] of [[-9,0],[9,Math.PI]]){
    const sw=Math.sin(t*10+ph)*4;
    ctx.beginPath(); ctx.moveTo(sx,-8); ctx.lineTo(sx+sw,-1); ctx.lineTo(sx+sw*1.4,3); ctx.stroke();
    ctx.fillStyle='#d8cdb8';
    ctx.beginPath(); ctx.moveTo(sx+sw*1.4-3,2); ctx.lineTo(sx+sw*1.4+4,1); ctx.lineTo(sx+sw*1.4,5); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle='#7a2830'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-12,-21); ctx.quadraticCurveTo(-22,-27+step,-20,-17+step); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12,-21); ctx.quadraticCurveTo(22,-27-step,20,-17-step); ctx.stroke();
  ctx.lineCap='butt';
  const pu=1+0.05*Math.sin(t*8);
  ctx.scale(pu,pu);
  ctx.drawImage(ART.l9.heart,-18,-23);
  ctx.fillStyle='#e8b0a0'; ctx.beginPath(); ctx.ellipse(-5,-28,4,6,-0.25,0,6.283); ctx.fill();
  ctx.fillStyle='#1a0c10'; ctx.beginPath(); ctx.ellipse(5,-16,8,6,0,0,6.283); ctx.fill();
  ctx.fillStyle='#7a1a24'; ctx.beginPath(); ctx.ellipse(5,-14,5,2.5,0,0,6.283); ctx.fill();
  ctx.fillStyle='#e8e0c8';
  for(let i=0;i<4;i++) ctx.fillRect(0+i*3,-20,2,4);
  for(let i=0;i<4;i++) ctx.fillRect(1+i*3,-12,2,3);
  ctx.fillStyle='#ffe27a'; ctx.fillRect(10,-26,3,3);
  ctx.fillStyle='#2a1014'; ctx.fillRect(11,-26,1,2);
  ctx.fillStyle='#9fd45a'; ctx.globalAlpha=0.7;
  ctx.fillRect(12,-11,2,7+Math.sin(t*5)*2); ctx.globalAlpha=1;
  if(m.hitFlash>0){
    ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=clamp(m.hitFlash*3,0,0.7);
    ctx.fillStyle='#fff'; ctx.beginPath(); ctx.ellipse(0,-18,19,22,0,0,6.283); ctx.fill();
    ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
  }
  ctx.restore();
  if(m.hp<m.maxHp&&emerge>=1){
    ctx.fillStyle='#251014'; ctx.fillRect(m.x-16,m.y-47,32,4);
    ctx.fillStyle='#d84a58'; ctx.fillRect(m.x-16,m.y-47,32*clamp(m.hp/m.maxHp,0,1),4);
  }
}
function l9DrawTent(t){
  const S=L9_F4_TENT;
  shadow(t.x,t.y,15);
  if(t.dead){
    ctx.fillStyle='#5a3630'; ctx.beginPath(); ctx.ellipse(t.x,t.y-4,12,7,0,0,6.283); ctx.fill();
    ctx.fillStyle='#6e1616'; ctx.beginPath(); ctx.ellipse(t.x,t.y-6,7,4,0,0,6.283); ctx.fill();
    const k=clamp(1-t.regrowT/S.regrow,0,1);
    ctx.globalAlpha=0.6; ctx.strokeStyle='#7a4a40'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(t.x,t.y-4,14,-Math.PI/2,-Math.PI/2+6.283*k); ctx.stroke();
    ctx.globalAlpha=1;
    return;
  }
  if(t.state==='windup'||t.state==='active'){
    const k=t.state==='windup'?clamp(1-t.stateT/S.windup,0,1):1;
    ctx.globalAlpha=t.state==='active'?0.4:0.18+0.26*k;
    ctx.fillStyle='#c8342c';
    ctx.beginPath(); ctx.moveTo(t.x,t.y);
    ctx.arc(t.x,t.y,S.range,t.facing-S.arc,t.facing+S.arc); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=1;
  }
  const sway=Math.sin(t.animT*2.2)*0.25;
  let ang=t.facing+sway, len=46;
  if(t.state==='windup'){ ang=t.facing+Math.PI*0.6; len=40; }
  else if(t.state==='active'){ ang=t.facing; len=S.range*0.9; }
  const segs=6;
  ctx.lineCap='round';
  for(let i=0;i<segs;i++){
    const k0=i/segs, k1=(i+1)/segs;
    const wob=Math.sin(t.animT*3+i)*4*(t.state==='active'?2:1);
    const x0=t.x+Math.cos(ang)*len*k0, y0=t.y-8+Math.sin(ang)*len*k0*0.6-k0*10;
    const x1=t.x+Math.cos(ang)*len*k1+wob, y1=t.y-8+Math.sin(ang)*len*k1*0.6-k1*10;
    ctx.strokeStyle=i%2?'#7a4a40':'#5a3630';
    ctx.lineWidth=12*(1-k0*0.6);
    ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke();
  }
  const tipx=t.x+Math.cos(ang)*len, tipy=t.y-8+Math.sin(ang)*len*0.6-10;
  ctx.fillStyle='#96604e'; ctx.beginPath(); ctx.arc(tipx,tipy,5,0,6.283); ctx.fill();
  ctx.fillStyle='#6e1616'; ctx.beginPath(); ctx.arc(tipx,tipy,2.4,0,6.283); ctx.fill();
  ctx.lineCap='butt';
  if(t.hitFlash>0){ ctx.globalAlpha=clamp(t.hitFlash*3,0,0.8); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(t.x,t.y-16,18,0,6.283); ctx.fill(); ctx.globalAlpha=1; }
  if(t.hp<t.maxHp){
    ctx.fillStyle='#33303f'; ctx.fillRect(t.x-16,t.y-42,32,3);
    ctx.fillStyle='#c8a24a'; ctx.fillRect(t.x-16,t.y-42,32*clamp(t.hp/t.maxHp,0,1),3);
  }
}
function l9DrawParas(){
  const B=L9S;
  if(!B.paras.length) return;
  const x0=cam.x-12,x1=cam.x+VW+12,y0=cam.y-12,y1=cam.y+VH+12;
  const spr=ART.l9.parasite;
  for(const p of B.paras){
    if(p.x<x0||p.x>x1||p.y<y0||p.y>y1) continue;
    const z=p.spawnT>0?(p.spawnT/0.35)*10:0;
    ctx.drawImage(spr[(p.v+((p.animT*12)|0))%3],Math.round(p.x-6),Math.round(p.y-5-z));
  }
}
function l9DrawAcidBubbles(){
  const tx0=Math.max(0,(cam.x/32|0)-1), tx1=Math.min(MW-1,((cam.x+VW)/32|0)+1);
  const ty0=Math.max(0,(cam.y/32|0)-1), ty1=Math.min(MH-1,((cam.y+VH)/32|0)+1);
  const t=GAME.time;
  for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){
    if(l9Tile(tx,ty)!==L9_T.ACID) continue;
    const r=l9Rng(tx,ty,3);
    for(let i=0;i<2;i++){
      const ph=(t*0.8+r()+i*0.5)%1;
      const bx=tx*32+6+r()*20, by=ty*32+22-ph*16;
      ctx.globalAlpha=0.5*(1-ph);
      ctx.strokeStyle='#c8e878'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(bx,by,1.5+ph*2,0,6.283); ctx.stroke();
      ctx.globalAlpha=1;
    }
  }
}
function l9F4Screen(){
  const B=L9S;
  if(B.periWarn>0||B.periActive>0){
    const cx=VW/2, cy=VH/2;
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(B.periDir);
    ctx.globalAlpha=0.5+0.3*Math.sin(GAME.time*8);
    ctx.fillStyle='#e8c76a';
    ctx.beginPath(); ctx.moveTo(64,0); ctx.lineTo(42,-13); ctx.lineTo(47,0); ctx.lineTo(42,13); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.globalAlpha=1;
    ctx.font='bold 11px '+FONT; ctx.textAlign='center';
    ctx.fillStyle='rgba(8,8,12,0.7)'; ctx.fillText(B.periActive>0?'胃壁收缩！':'胃壁要蠕动了…',VW/2+1,VH-39);
    ctx.fillStyle='#e8c76a'; ctx.fillText(B.periActive>0?'胃壁收缩！':'胃壁要蠕动了…',VW/2,VH-40);
    ctx.textAlign='left';
  }
}

/* ==================== 受伤 / 治疗 ==================== */
function l9Hurt(lethal,src){
  const B=L9S;
  if(GAME.state!=='PLAY'||B.iframe>0||player.caught) return;
  if(player.shield){
    player.shield=false; player.shieldT=0.5;
    B.iframe=1.2; GAME.shake=5;
    sfx('shieldbreak',{vol:0.9});
    l9Pop('护盾碎了',player.x,player.y-38,'#ff9ec7',true);
    return;
  }
  if(B.equip.hat&&B.hatCd<=0){
    B.hatCd=L9_HARDHAT_CD; B.iframe=1.4;
    sfx('panclink',{vol:1}); GAME.shake=6;
    l9Pop('安全帽挡下了！',player.x,player.y-42,'#f2d060',true);
    l9Say('安全帽挡了一下（30 秒冷却）',2.2);
    return;
  }
  if(lethal){
    B.hp=0; B.hurtFlash=0.55;
    player.shield=false;
    l9PlayerDown();
    return;
  }
  B.hp=Math.max(0,B.hp-1); B.iframe=1.15; B.hurtFlash=0.42;
  GAME.shake=7; sfx('heartbeat',{vol:0.9});
  spawnParticles(player.x,player.y-18,{n:10,cols:['#8a1a1a','#5a1010','#6e1a1a'],spd:80,life:0.6,size:2,grav:180});
  l9Pop('-1',player.x,player.y-40,'#ff5a4a',false);
  if(B.hp<=0) l9PlayerDown();
}
function l9PlayerDown(){
  const B=L9S;
  if(GAME.state==='FAIL'||B.dead) return;
  B.dead=true;
  GAME.state='FAIL'; GAME.failT=0; GAME.shake=10;
  player.caught=true; player.torn=false; player.aiming=false;
  GAME.gore=null;
  sfx('catch',{vol:1});
  spawnParticles(player.x,player.y-12,{n:16,cols:['#6e1616','#4a1010','#8a2020'],spd:70,life:0.7,size:2,grav:140});
}
function l9Heal(n){
  const B=L9S;
  if(B.hp>=B.hpMax){ l9Say('血量已满',0.9); return false; }
  B.hp=Math.min(B.hpMax,B.hp+n);
  l9Pop('+'+n,player.x,player.y-38,'#ff9ec7',true);
  sfx('heal',{vol:0.8});
  return true;
}

/* ==================== 武器 ==================== */
function l9EquippedWeapons(){
  return L9_WEAPON_ORDER.filter(k=>L9S.equip[k]);
}
function l9WeaponName(){
  const w=L9_WEAPONS[L9S.weapon];
  return L9S.equip[L9S.weapon]&&w?w.name:'空手';
}
function l9CycleWeapon(){
  const B=L9S, list=l9EquippedWeapons();
  if(!list.length){ l9Say('没有装备武器 · 按 R 打开装备栏',1.4); return; }
  const i=list.indexOf(B.weapon);
  B.weapon=list[(i+1)%list.length];
  B.swing=null; B.muzzle=null; B.chargeT=0; B.chargeCue=false;
  sfx('ui',{vol:0.4});
  l9Say('武器：'+L9_WEAPONS[B.weapon].name+(B.weapon==='shotgun'?'（子弹 '+B.ammo+'）':''),1.4);
}
function l9LineClear(x0,y0,x1,y1){
  const d=dist(x0,y0,x1,y1), n=Math.max(1,Math.ceil(d/10));
  for(let i=1;i<n;i++){
    const t=i/n;
    if(isSolidTile(((x0+(x1-x0)*t)/32)|0,((y0+(y1-y0)*t)/32)|0)) return false;
  }
  return true;
}
function l9MeleeHit(w){
  const B=L9S;
  const cx=player.x, cy=player.y-14;
  let hitAny=false;
  for(let i=B.zoms.length-1;i>=0;i--){
    const z=B.zoms[i];
    const d=dist(cx,cy,z.x,z.y-16);
    if(d>w.range+z.r) continue;
    const a=Math.atan2(z.y-16-cy,z.x-cx);
    if(Math.abs(angDiff(a,player.facing))>w.arc+z.r/Math.max(20,d)) continue;
    if(!l9LineClear(cx,cy,z.x,z.y-16)) continue;
    z.hp-=w.dmg; z.hitFlash=0.16; z.alert=true;
    hitAny=true;
    if(z.hp<=0) l9KillZombie(z);
    else{
      const ka=Math.atan2(z.y-player.y,z.x-player.x);
      for(let k=0;k<12;k+=3) moveWithCollision(z,Math.cos(ka)*3,Math.sin(ka)*3);
      sfx('panhit',{vol:0.5});
    }
  }
  for(const d of l9LiveDogs()){
    const dd=dist(cx,cy,d.x,d.y-14);
    if(dd<w.range+22){
      const a=Math.atan2(d.y-14-cy,d.x-cx);
      if(Math.abs(angDiff(a,player.facing))<w.arc+22/Math.max(20,dd)&&l9LineClear(cx,cy,d.x,d.y-14)){
        l9DamageDog(w.dmg,d); hitAny=true;
      }
    }
  }
  for(let i=B.roaches.length-1;i>=0;i--){
    const r=B.roaches[i];
    const dd=dist(cx,cy,r.x,r.y);
    if(dd>w.range+6) continue;
    if(Math.abs(angDiff(Math.atan2(r.y-cy,r.x-cx),player.facing))>w.arc+0.2) continue;
    l9KillRoach(i,false); hitAny=true;
  }
  if(B.fat&&!B.fat.dead){
    const f=B.fat, dd=dist(cx,cy,f.x,f.y-34);
    if(dd<w.range+f.r&&Math.abs(angDiff(Math.atan2(f.y-34-cy,f.x-cx),player.facing))<w.arc+0.3&&l9LineClear(cx,cy,f.x,f.y-34)){
      l9FatMeleeBlock(); hitAny=true;
    }
  }
  if(B.floor===6) hitAny=l9F6MeleeHit(w)||hitAny;
  if(B.floor===4){
    // 寄生虫：近战一下一只
    for(let i=B.paras.length-1;i>=0;i--){
      const p=B.paras[i];
      const dd=dist(cx,cy,p.x,p.y);
      if(dd>w.range+8) continue;
      if(Math.abs(angDiff(Math.atan2(p.y-cy,p.x-cx),player.facing))>w.arc+0.25) continue;
      l9KillPara(i,false); hitAny=true;
    }
    // 游荡心脏怪物：所有近战都能打，巨人杀手（镰刀）双倍
    const giant=B.weapon==='scythe'?2:1;
    for(const m of [...B.heartMonsters]){
      const dd=dist(cx,cy,m.x,m.y-16);
      if(dd>w.range+18) continue;
      if(Math.abs(angDiff(Math.atan2(m.y-16-cy,m.x-cx),player.facing))>w.arc+0.3) continue;
      if(!l9LineClear(cx,cy,m.x,m.y-16)) continue;
      l9DamageHeartMonster(m,w.dmg*giant); hitAny=true;
    }
    // 触手：巨肉，巨人杀手（镰刀）双倍
    for(const t of B.tents){
      if(t.dead) continue;
      const dd=dist(cx,cy,t.x,t.y-18);
      if(dd>w.range+16) continue;
      if(Math.abs(angDiff(Math.atan2(t.y-18-cy,t.x-cx),player.facing))>w.arc+0.3) continue;
      if(!l9LineClear(cx,cy,t.x,t.y-18)) continue;
      l9DamageTent(t,w.dmg*giant); hitAny=true;
    }
    // 心脏：近战砍不动
    for(const h of B.hearts){
      if(h.dead) continue;
      const dd=dist(cx,cy,h.x,h.y-16);
      if(dd>w.range+L9_F4_HEART_R) continue;
      if(Math.abs(angDiff(Math.atan2(h.y-16-cy,h.x-cx),player.facing))>w.arc+0.3) continue;
      l9HeartMeleeBlock(h); hitAny=true;
    }
  }
  return hitAny;
}
function l9ShotHit(w){
  const B=L9S;
  const cx=player.x, cy=player.y-14;
  const ang=player.facing;
  let hitAny=false;
  for(let k=-1;k<=1;k++){
    const a=ang+k*0.06;
    let tx=cx+Math.cos(a)*w.range, ty=cy+Math.sin(a)*w.range;
    let hit=null;
    for(let r=18;r<=w.range;r+=8){
      const px=cx+Math.cos(a)*r, py=cy+Math.sin(a)*r;
      let found=null;
      // 蟑螂：铅弹直接穿过去，顺手碾死
      for(let ri=B.roaches.length-1;ri>=0;ri--){
        const rr=B.roaches[ri];
        if(dist(px,py,rr.x,rr.y)<8){ l9KillRoach(ri,false); hitAny=true; }
      }
      // 寄生虫 likewise 被铅弹碾死
      for(let pi=B.paras.length-1;pi>=0;pi--){
        const pp=B.paras[pi];
        if(dist(px,py,pp.x,pp.y)<9){ l9KillPara(pi,false); hitAny=true; }
      }
      // 车壳先判：VEH 是实心格，放在实心判定后面就永远打不到车
      if(B.area==='city'&&!B.carDead&&l9InCar(px,py,0)) found={kind:'car'};
      if(!found&&isSolidTile((px/32)|0,(py/32)|0)){ tx=px; ty=py; break; }
      if(!found){
        for(const z of B.zoms){ if(dist(px,py,z.x,z.y-16)<13){ found={kind:'z',o:z}; break; } }
        if(!found&&B.fat&&!B.fat.dead&&dist(px,py,B.fat.x,B.fat.y-38)<28) found={kind:'fat'};
        if(!found){
          for(const d of l9LiveDogs()){
            if(dist(px,py,d.x,d.y-14)<22){ found={kind:'dog',o:d}; break; }
          }
        }
        if(!found&&B.floor===4){
          for(const m of B.heartMonsters){ if(!m.dead&&dist(px,py,m.x,m.y-16)<18){ found={kind:'heartMonster',o:m}; break; } }
          if(!found) for(const h of B.hearts){ if(!h.dead&&dist(px,py,h.x,h.y-16)<L9_F4_HEART_R){ found={kind:'heart',o:h}; break; } }
          if(!found){
            for(const t of B.tents){ if(!t.dead&&dist(px,py,t.x,t.y-18)<18){ found={kind:'tent',o:t}; break; } }
          }
        }
        if(!found&&B.floor===6) found=l9F6ShotTarget(px,py);
      }
      if(found){
        tx=px; ty=py; hit=found;
        if(found.kind==='z'){
          found.o.hp-=w.dmg; found.o.hitFlash=0.16; found.o.alert=true;
          if(found.o.hp<=0) l9KillZombie(found.o);
        }else if(found.kind==='dog') l9DamageDog(w.dmg,found.o);
        else if(found.kind==='fat') l9DamageFat(w.dmg);
        else if(found.kind==='car') l9HitCar();
        else if(found.kind==='heartMonster') l9DamageHeartMonster(found.o,w.dmg);
        else if(found.kind==='heart') l9DamageHeart(found.o,w.dmg);
        else if(found.kind==='tent') l9DamageTent(found.o,w.dmg);
        else if(found.kind==='f6mother') l9DamageMother(w.dmg,found.target);
        else if(found.kind==='f6cocoon') l9DamageCocoon(found.o,w.dmg);
        else if(found.kind==='f6spider') l9KillSpider(found.o);
        hitAny=true;
        break;
      }
      tx=px; ty=py;
    }
    B.shots.push({x0:cx,y0:cy,tx,ty,t:0,life:0.12});
  }
  return hitAny;
}
function l9TryAttack(){
  const B=L9S;
  if(GAME.state!=='PLAY'||B.atkCd>0||player.caught||l9Busy()) return;
  if(l9F6Locked()){
    l9Say(B.f6StunT>0?'被撞眩晕了 · 动不了':'被蛛网束缚了 · 动不了',0.8);
    sfx('empty',{vol:0.3}); return;
  }
  const key=B.weapon;
  const w=L9_WEAPONS[key];
  if(!w||!B.equip[key]){
    B.weapon=null; B.swing=null; B.muzzle=null; B.chargeT=0; B.chargeCue=false;
    sfx('empty',{vol:0.35});
    l9Say('空手 · 按 R 打开装备栏选择武器',1.4);
    return;
  }
  if(key==='shotgun'&&B.ammo<=0){
    sfx('empty',{vol:0.5}); B.atkCd=0.4;
    l9Say('散弹枪没子弹了',1.1);
    return;
  }
  const mw=mWorld();
  const ang=Math.atan2(mw.y-(player.y-14),mw.x-player.x);
  player.facing=ang; player.dir=dirIndex(ang);
  if(key==='hammer'&&B.chargeT>=L9_HAMMER_CHARGE){
    if(B.hammerCd>0){
      B.atkCd=0.3;
      l9Say('骨锤还在冷却 '+B.hammerCd.toFixed(1)+'s',1);
      sfx('empty',{vol:0.35});
      return;
    }
    B.atkCd=0.6;
    l9HammerSmash(ang);
    return;
  }
  B.atkCd=w.cd;
  if(w.kind==='melee'){
    B.swing={t:0,life:0.22,ang,range:w.range,arc:w.arc,kind:key};
    sfx('slash',{vol:0.55});
    if(!l9MeleeHit(w)) sfx('polewhoosh',{vol:0.25});
    // 砍刀砍不动车
    if(B.area==='city'&&!B.carDead&&l9InCar(player.x+Math.cos(ang)*40,player.y+Math.sin(ang)*40,10)){
      l9Say('砍刀砍不穿车壳——用散弹枪',1.6);
    }
  }else{
    B.ammo--;
    B.muzzle={t:0,life:0.08,x:player.x+Math.cos(ang)*14,y:player.y-16+Math.sin(ang)*9,ang};
    sfx('gunshot',{vol:0.9}); GAME.shake=3;
    l9ShotHit(w);
    spawnParticles(player.x+Math.cos(ang)*16,player.y-14+Math.sin(ang)*16,{n:5,cols:['#ffe27a','#ffb060'],spd:60,life:0.2,size:2});
    // 枪声会把附近的丧尸都招过来
    for(const z of B.zoms){
      if(dist(z.x,z.y,player.x,player.y)<340){ z.alert=true; z.invest=null; }
    }
  }
}

/* ==================== 二层：骨头 ==================== */
function l9ThrowBone(){
  const B=L9S;
  if(B.area!=='tower') return;
  if(B.bones<=0){ l9Say('身上没骨头了 · 地上捡一根',1.3); sfx('empty',{vol:0.35}); return; }
  const mw=mWorld();
  const ang=Math.atan2(mw.y-(player.y-14),mw.x-player.x);
  const want=Math.min(L9_BONE_THROW,dist(player.x,player.y-14,mw.x,mw.y));
  let land=18;
  for(let r=18;r<=want;r+=6){
    const px=player.x+Math.cos(ang)*r, py=player.y-14+Math.sin(ang)*r;
    if(isSolidTile((px/32)|0,(py/32)|0)) break;
    land=r;
  }
  const tx=player.x+Math.cos(ang)*land, ty=player.y-14+Math.sin(ang)*land;
  B.bones--;
  B.boneFly.push({x0:player.x,y0:player.y-18,x:player.x,y:player.y-18,tx,ty,
    t:0,life:Math.max(0.22,land/430),spin:Math.random()*6.283,h:Math.min(46,land*0.22)});
  sfx('polewhoosh',{vol:0.4});
  l9Say('骨头扔出去了 · 剩 '+B.bones+' 根',1.2);
}
function l9BoneUpdate(dt){
  const B=L9S;
  for(let i=B.boneFly.length-1;i>=0;i--){
    const f=B.boneFly[i];
    f.t+=dt; f.spin+=dt*13;
    const k=clamp(f.t/f.life,0,1);
    f.x=lerp(f.x0,f.tx,k); f.y=lerp(f.y0,f.ty,k);
    f.z=Math.sin(k*Math.PI)*f.h;
    if(k>=1){
      B.boneFly.splice(i,1);
      B.boneLures.push({x:f.tx,y:f.ty,t:0,life:L9_BONE_LURE,spin:Math.random()*6.283});
      sfx('panclink',{vol:0.5});
      spawnParticles(f.tx,f.ty,{n:7,cols:['#efe9d8','#c8c2ae'],spd:44,life:0.35,size:1,grav:150});
    }
  }
  for(let i=B.boneLures.length-1;i>=0;i--){
    const b=B.boneLures[i];
    b.t+=dt;
    if(b.t>=b.life){
      B.boneLures.splice(i,1);
      spawnParticles(b.x,b.y,{n:5,cols:['#8a8494','#6c6474'],spd:26,life:0.4,size:1,grav:80});
    }
  }
}
function l9DrawBones(){
  const B=L9S;
  for(const b of B.boneLures){
    const left=clamp(1-b.t/b.life,0,1);
    const pu=0.3+0.22*Math.sin(GAME.time*6);
    ctx.globalAlpha=pu*left; ctx.strokeStyle='#ffe27a'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.ellipse(b.x,b.y,L9_BONE_GNAW_R+6,(L9_BONE_GNAW_R+6)*0.6,0,0,6.283); ctx.stroke();
    ctx.globalAlpha=0.22*left; ctx.fillStyle='#ffe27a';
    ctx.beginPath(); ctx.ellipse(b.x,b.y,L9_BONE_RANGE*0.16,L9_BONE_RANGE*0.1,0,0,6.283); ctx.fill();
    ctx.globalAlpha=1;
    shadow(b.x,b.y,9);
    ctx.save(); ctx.translate(Math.round(b.x),Math.round(b.y-4)); ctx.rotate(b.spin*0.02);
    ctx.drawImage(ART.l9.bone,-11,-6); ctx.restore();
    ctx.globalAlpha=0.85; ctx.fillStyle='#33303f'; ctx.fillRect(b.x-11,b.y+7,22,2);
    ctx.fillStyle='#e8c76a'; ctx.fillRect(b.x-11,b.y+7,22*left,2);
    ctx.globalAlpha=1;
  }
  for(const f of B.boneFly){
    shadow(f.x,f.y,7);
    ctx.save(); ctx.translate(Math.round(f.x),Math.round(f.y-(f.z||0))); ctx.rotate(f.spin);
    ctx.drawImage(ART.l9.bone,-11,-6); ctx.restore();
  }
}

/* ==================== 二层：骨锤重砸 ==================== */
function l9HammerSmash(ang){
  const B=L9S, S=L9_HAMMER_SMASH;
  const cx=player.x, cy=player.y-14;
  B.smash={t:0,life:0.5,x:cx,y:cy,r:S.radius,ang};
  B.hammerCd=S.cd; B.chargeT=0; B.chargeCue=false;
  sfx('slam',{vol:0.95}); sfx('boom',{vol:0.5}); GAME.shake=9;
  spawnParticles(cx,cy,{n:26,cols:['#efe9d8','#c8c2ae','#8a8494'],spd:150,life:0.5,size:2,grav:210});
  let hit=0;
  for(let i=B.zoms.length-1;i>=0;i--){
    const z=B.zoms[i];
    const dd=dist(cx,cy,z.x,z.y-16);
    if(dd>S.radius+z.r||!l9LineClear(cx,cy,z.x,z.y-16)) continue;
    z.hp-=S.dmg; z.hitFlash=0.2; z.alert=true; hit++;
    if(z.hp<=0) l9KillZombie(z);
    else{
      const ka=Math.atan2(z.y-player.y,z.x-player.x);
      for(let k=0;k<21;k+=3) moveWithCollision(z,Math.cos(ka)*3,Math.sin(ka)*3);
    }
  }
  for(const d of l9LiveDogs()){
    const dd=dist(cx,cy,d.x,d.y-14);
    if(dd>S.radius+22||!l9LineClear(cx,cy,d.x,d.y-14)) continue;
    l9DamageDog(S.dmg,d); hit++;
    if(!d.dead&&dd<S.stunR+22){
      d.stunT=S.stun; d.state='stun'; d.bone=null; d.moving=false;
      l9Pop('眩晕',d.x,d.y-46,'#7ec8e8',false);
    }
  }
  if(B.floor===6) hit+=l9F6HammerHit(cx,cy,S.radius,S.dmg);
  if(B.floor===4){
    for(const m of [...B.heartMonsters]){
      if(dist(cx,cy,m.x,m.y-16)<=S.radius+18&&l9LineClear(cx,cy,m.x,m.y-16)){
        l9DamageHeartMonster(m,S.dmg); hit++;
      }
    }
    for(let i=B.paras.length-1;i>=0;i--){
      const p=B.paras[i];
      if(dist(cx,cy,p.x,p.y)<=S.radius+8){ l9KillPara(i,false); hit++; }
    }
    for(const t of B.tents){
      if(t.dead) continue;
      if(dist(cx,cy,t.x,t.y-18)<=S.radius+16&&l9LineClear(cx,cy,t.x,t.y-18)){ l9DamageTent(t,S.dmg); hit++; }
    }
    for(const h of B.hearts){
      if(h.dead) continue;
      if(dist(cx,cy,h.x,h.y-16)<=S.radius+L9_F4_HEART_R&&l9LineClear(cx,cy,h.x,h.y-16)){ l9HeartMeleeBlock(h); hit++; }
    }
  }
  if(!hit) l9Say('砸空了',0.9);
  for(let i=B.roaches.length-1;i>=0;i--){
    const r=B.roaches[i];
    if(dist(cx,cy,r.x,r.y)<=S.radius+8){ l9KillRoach(i,false); hit++; }
  }
  if(B.fat&&!B.fat.dead&&dist(cx,cy,B.fat.x,B.fat.y-34)<=S.radius+B.fat.r&&l9LineClear(cx,cy,B.fat.x,B.fat.y-34)){
    l9FatMeleeBlock();
  }
  // 砸地的动静会把丧尸招过来
  for(const z of B.zoms){ if(dist(z.x,z.y,cx,cy)<380){ z.alert=true; z.invest=null; } }
}
function l9DrawSmash(){
  const s=L9S.smash;
  if(!s) return;
  const k=clamp(s.t/s.life,0,1), a=1-k;
  const r=s.r*(0.35+0.65*k);
  ctx.globalAlpha=a*0.5; ctx.strokeStyle='#fff4d8'; ctx.lineWidth=5;
  ctx.beginPath(); ctx.ellipse(s.x,s.y,r,r*0.62,0,0,6.283); ctx.stroke();
  ctx.globalAlpha=a*0.28; ctx.fillStyle='#efe9d8';
  ctx.beginPath(); ctx.ellipse(s.x,s.y,r,r*0.62,0,0,6.283); ctx.fill();
  ctx.globalAlpha=a*0.75; ctx.strokeStyle='#7ec8e8'; ctx.lineWidth=2;
  const sr=L9_HAMMER_SMASH.stunR+22;
  ctx.beginPath(); ctx.ellipse(s.x,s.y,sr,sr*0.62,0,0,6.283); ctx.stroke();
  ctx.globalAlpha=1;
}

/* ==================== 广场：打车引爆 ==================== */
function l9HitCar(){
  const B=L9S;
  if(B.carDead) return;
  B.carHp--;
  GAME.shake=Math.max(GAME.shake,3);
  sfx('panclink',{vol:0.6});
  spawnParticles(L9_PLZ_CAR.x+32,L9_PLZ_CAR.y+64,{n:8,cols:['#ffe27a','#c8c2ae','#8a8474'],spd:70,life:0.4,size:2,grav:140});
  l9Pop('车体 '+Math.max(0,B.carHp)+'/4',L9_PLZ_CAR.x+32,L9_PLZ_CAR.y+20,'#ffe27a',false);
  if(B.carHp<=0) l9StartBoom();
  else l9Say('再打 '+(B.carHp)+' 枪就能引爆',1.4);
}
function l9StartBoom(){
  const B=L9S;
  if(B.cine) return;
  B.carDead=true;
  B.scorch={x:L9_PLZ_CAR.x+32,y:L9_PLZ_CAR.y+64};
  B.cine={stage:'boom',st:0,dip:0,white:0};
  GAME.state='CINE'; GAME.cineT=0; GAME.shake=0; GAME.fade=0; GAME.fadeTarget=0;
  player.aiming=false;
  sfx('boom',{vol:1});
}
function l9LureAll(){
  const B=L9S, c=L9_PLZ_CAR;
  const cx=c.x+32, cy=c.y+64;
  B.lurePts=[];
  for(let i=0;i<8;i++){
    const a=-Math.PI/2+(i-3.5)*0.42;
    B.lurePts.push({x:cx+Math.cos(a)*110,y:cy+Math.sin(a)*96});
  }
  B.zoms.forEach((z,i)=>{
    const p=B.lurePts[i%B.lurePts.length];
    const s=l9FreeSpot(p.x,p.y,40);
    z.invest={x:s.x,y:s.y,t:9999}; z.investT=9999;
    z.alert=false; z.lure=true; z.state='investigate'; z.lostT=0;
  });
  sfx('growl',{vol:0.85});
}

/* ==================== 过场 ==================== */
function l9CineCam(tx,ty,k){
  const cx=clamp(tx,0,MW*32-VW), cy=clamp(ty,0,MH*32-VH);
  cam.x+=(cx-cam.x)*Math.min(1,k);
  cam.y+=(cy-cam.y)*Math.min(1,k);
  cam.x=Math.round(cam.x); cam.y=Math.round(cam.y);
}
function l9Go(stage){
  const B=L9S;
  B.cine={stage,st:0,dip:0,white:0};
  B.st=0;
  GAME.state='CINE'; GAME.cineT=0; GAME.shake=0; GAME.fade=0; GAME.fadeTarget=0;
  player.aiming=false; player.moving=false; player.frame=0;
  flashMsg=''; flashT=0;
}
function l9StartLot(){
  const B=L9S;
  l9Go('lot');
  B.cine.dip=1;
  player.x=L9_LOT_SPAWN.x; player.y=L9_LOT_SPAWN.y+16;
  player.dir=1; player.facing=-Math.PI/2;
  cam.x=Math.round(clamp(player.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(player.y-VH/2,0,MH*32-VH));
  sfx('footstep',{vol:0.4});
}
function l9StartSms(){
  const B=L9S;
  l9Go('sms');
  B.cine.dip=0.4;
  sfx('sms',{vol:0.9});
}
function l9StartDrive(){
  const B=L9S;
  l9Go('drive');
  B.cine.dip=1;
  sfx('engine',{vol:0.4});
}
function l9StartArrive(){
  const B=L9S;
  l9Go('arrive');
  B.cine.dip=1;
  B.plazaReached=true;
  player.x=L9_PLZ_SPAWN.x; player.y=L9_PLZ_SPAWN.y;
  player.dir=1; player.facing=-Math.PI/2;
  l9SpawnCityZombies();
  B.carHp=4; B.carDead=false; B.scorch=null;
  cam.x=Math.round(clamp(L9_PLZ_CAR.x+32-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(300,0,MH*32-VH));
  sfx('engineRev',{vol:0.5});
}
function l9StartCaught(z){
  const B=L9S;
  if(B.cine) return;
  B.cine={stage:'caught',st:0,dip:0,white:0,zx:z?z.x:player.x,zy:z?z.y:player.y};
  GAME.state='CINE'; GAME.cineT=0; GAME.shake=8; GAME.fade=0; GAME.fadeTarget=0;
  player.caught=true; player.aiming=false; player.moving=false;
  if(z){ z.state='idle'; z.alert=true; z.moving=false; }
  sfx('catch',{vol:1}); sfx('bite',{vol:0.9});
}
function l9StartEnter(){
  const B=L9S;
  l9Go('enter');
  B.cine.dip=0;
  sfx('doorcreak',{vol:0.6});
}
function l9StartDogTalk(){
  const B=L9S;
  l9Go('dogtalk');
  B.cine.dip=0;
  l9Talk(L9_TALK_DOG);
}
function l9StartDogIntro(){
  const B=L9S;
  l9Go('dogintro');
  B.cine.dip=0.5;
  B.dogs=[l9MakeDog()];
  B.dogs[0].visible=true;
  sfx('growl',{vol:0.9});
}
function l9StartStairs(){
  const B=L9S;
  if(B.floor===4&&!B.stairsOpen){ l9StartF4Lock(); return; }
  l9Go('stairs');
  B.cine.dip=0;
  sfx('footstep',{vol:0.5});
}
function l9F4NextHeld(){
  const B=L9S;
  for(let i=0;i<3;i++) if(B.f4Shards[i]&&!B.f4Slots[i]) return i;
  return -1;
}
function l9StartF4Lock(){
  const B=L9S;
  l9Go('f4lock');
  B.cine.held=l9F4NextHeld(); B.cine.drag=false; B.cine.qPeek=!!keys.q; B.cine.rPeek=!!mouse.rdown;
  B.cine.msg=''; B.cine.msgT=0; B.cine.solved=false; B.cine.unlockT=0;
  sfx('doorcreak',{vol:0.45});
}
function l9F4CycleHeld(){
  const B=L9S, C=B.cine;
  const list=[];
  for(let i=0;i<3;i++) if(B.f4Shards[i]&&!B.f4Slots[i]) list.push(i);
  if(!list.length){ C.held=-1; return; }
  const at=list.indexOf(C.held);
  C.held=list[(at+1)%list.length]; C.drag=false; C.msg=''; C.msgT=0;
  sfx('ui',{vol:0.45});
}
function l9F4LockSlotAt(x,y){
  for(let i=0;i<L9_F4_LOCK_SLOTS.length;i++){
    const s=L9_F4_LOCK_SLOTS[i];
    if(Math.abs(x-s.x)<=39&&Math.abs(y-s.y)<=48) return i;
  }
  return -1;
}
function l9F4LockPlace(){
  const B=L9S, C=B.cine;
  if(!C||C.stage!=='f4lock'||C.solved) return;
  if(hitUI('f4lockExit')){ l9F4LockLeave(); return; }
  if(!C.drag){ C.msg='先按住右键，拿起手中的碎片'; C.msgT=1.8; return; }
  const slot=l9F4LockSlotAt(mouse.x,mouse.y);
  if(slot<0){
    C.drag=false; C.msg='没有对准槽位 · 碎片退回手中'; C.msgT=1.8;
    sfx('panclink',{vol:0.45}); return;
  }
  if(slot!==C.held){
    C.drag=false; C.msg='槽纹不吻合 · 碎片退回手中'; C.msgT=1.8;
    sfx('panhit',{vol:0.45}); return;
  }
  B.f4Slots[slot]=true; C.drag=false;
  spawnParticles(L9_F4_LOCK_SLOTS[slot].x,L9_F4_LOCK_SLOTS[slot].y,
    {n:18,cols:[L9_F4_SHARD_COLS[slot],'#efe9d8'],spd:70,life:0.7,size:2,grav:60});
  sfx('panclink',{vol:0.8}); sfx('doorcreak',{vol:0.25});
  C.held=l9F4NextHeld();
  if(B.f4Slots.every(Boolean)){
    C.solved=true; C.unlockT=0; C.msg='三槽归位 · 楼梯口开启'; C.msgT=3;
    GAME.shake=7; sfx('rumble',{vol:0.7});
  }else{
    C.msg=L9_F4_SHARD_NAMES[slot]+'已归位 · 按 Q 切换下一块'; C.msgT=1.8;
  }
}
function l9F4LockLeave(){
  const B=L9S;
  l9EndCine();
  l9Say('离开机关 · 已经放好的碎片会保留',2.6);
}
function l9F4LockUpdate(dt){
  const B=L9S, C=B.cine;
  if(!C||C.stage!=='f4lock') return;
  if(C.msgT>0) C.msgT=Math.max(0,C.msgT-dt);
  const q=!!keys.q;
  if(q&&!C.qPeek&&!C.solved) l9F4CycleHeld();
  C.qPeek=q;
  const r=!!mouse.rdown;
  if(r&&!C.rPeek&&!C.solved&&C.held>=0){
    C.drag=true; C.msg='拖到相同形状的槽位 · 左键放入'; C.msgT=2.2; sfx('ui',{vol:0.35});
  }
  if(!r&&C.drag){ C.drag=false; C.msg='碎片退回手中 · 再按住右键拖动'; C.msgT=1.5; }
  C.rPeek=r;
  if(C.solved){
    C.unlockT+=dt;
    if(C.unlockT>=1.05){
      l9OpenStairs(); l9EndCine();
      l9Say('机关开了 · 再按一次 E 就能上五楼',3.2);
    }
  }
}
function l9EndCine(){
  const B=L9S;
  B.cine=null; B.talk=null;
  B.qPeek=!!keys.q; B.ePeek=!!keys.e; B.fPeek=!!keys.f;
  GAME.state='PLAY'; GAME.fade=0.7; GAME.fadeTarget=0; GAME.shake=0;
  B.iframe=Math.max(B.iframe,1.0);
}

/* ---------- 进塔楼 / 换层：重建地图 ---------- */
function l9SpawnFloor2Dogs(){
  const B=L9S;
  B.dogs=[];
  for(const s of L9_F2_DOG_SPOTS){
    const p=l9FreeSpot(s[0]*32+16,s[1]*32+16,30);
    const d=l9MakeDog(p.x,p.y);
    d.facing=Math.atan2(player.y-d.y,player.x-d.x);
    d.dir=dirIndex(d.facing);
    B.dogs.push(d);
  }
}
function l9SpawnFloor5(){
  const B=L9S;
  B.nurses=[];
  for(const s of L9_F5_NURSE_SPOTS){
    const p=l9FreeSpot(s[0]*32+16,s[1]*32+16,18);
    const a=Math.atan2(player.y-p.y,player.x-p.x);
    B.nurses.push({x:p.x,y:p.y,box:{w:14,h:10},facing:a,dir:dirIndex(a),moving:false,animT:0,frame:0});
  }
}
function l9SetupFloor(n){
  const B=L9S;
  B.area='tower'; B.floor=n; B.towerEntered=true;
  if(n===2){ B.f2Entered=true; B.hammerTaken=B.hammerTaken||!!SAVE.hammer; }
  if(n===3) B.f3Entered=true;
  if(n===4) B.f4Entered=true;
  if(n===5) B.f5Entered=true;
  if(n===6) B.f6Entered=true;
  if(n===7){ B.f7Entered=true; B.f7={walk:0,yaw:0,hands:0,noise:0,next:'a',mistakes:0,lastKey:'',scroll:0}; }
  if(n!==7){ l9BuildMap(); buildMapCanvas(); }
  setupRain(0,1,1);
  player.x=L9_TOWER_SPAWN.x; player.y=L9_TOWER_SPAWN.y;
  player.dir=1; player.facing=-Math.PI/2;
  player.caught=false; player.shield=false; player.shoeT=0; player.slowT=0;
  B.hp=3; B.iframe=1.4; B.dead=false; B.hurtFlash=0;
  B.zoms=[]; B.corpses=[]; B.stains=[]; B.gibs=[];
  B.kills=0; B.dogs=[]; B.dogDead=false; B.stairsOpen=n===5;
  B.nurses=[];
  B.mother=null; B.f6Phase=1; B.f6Bloods=[]; B.f6Silks=[]; B.f6Webs=[];
  B.f6Cocoons=[]; B.f6Spiders=[]; B.f6StunT=0; B.f6BindT=0; B.f6PoisonCd=0; B.f6AttackIdx=0; B.f6WinT=0;
  if(n===5){ B.torchOn=false; B.torchBattery=L9_F5_TORCH_TIME; B.torchAng=player.facing; B.torchAim=false; B.torchRPeek=!!mouse.rdown; }
  B.hammerDrop=null; B.boneFly=[]; B.boneLures=[];
  B.chargeT=0; B.hammerCd=0; B.smash=null;
  B.fat=null; B.fatDead=false; B.roaches=[]; B.mists=[]; B.sprayCd=0;
  B.wound=0; B.woundT=0; B.woundSince=0; B.bleedN=0; B.roachBiteCd=0;
  B.hearts=[]; B.heartMonsters=[]; B.tents=[]; B.paras=[]; B.paraT=0; B.paraBiteCd=0;
  B.acidT=0; B.periT=0; B.periWarn=0; B.periActive=0; B.periDir=0; B.f4phase=1;
  B.f4Shards=[false,false,false]; B.f4Drops=[]; B.f4Slots=[false,false,false];
  B.flow=null; B.flowT=0;
  const list=l9EquippedWeapons();
  B.weapon=B.equip[B.weapon]?B.weapon:(list[0]||null);
  items=[];
  if(n!==5&&n!==7){
    const table=n===6?L9_F6_ITEMS:n===4?L9_F4_ITEMS:n===3?L9_F3_ITEMS:n===2?L9_F2_ITEMS:L9_TOWER_ITEMS;
    for(const t of table){
      const p=randItemPos(items)||l9FreeSpot(player.x+200,player.y-200,120);
      items.push({type:t,x:p.x,y:p.y,active:true,respawnT:0,phase:Math.random()*6.28});
    }
  }
  if(n===6) l9SpawnFloor6();
  else if(n===5) l9SpawnFloor5();
  else if(n===4) l9SpawnFloor4();
  else if(n===3) l9SpawnFloor3();
  else if(n===2){ B.bones=Math.max(B.bones,2); l9SpawnFloor2Dogs(); }
  else if(n!==7) l9SpawnTowerZombies();
  cam.x=Math.round(clamp(player.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(player.y-VH/2,0,MH*32-VH));
  B.cine=null; B.talk=null;
  GAME.state='PLAY'; GAME.fade=0.9; GAME.fadeTarget=0; GAME.shake=0; GAME.elapsed=0;
  if(n===7){
    B.banner=''; B.bannerSub=''; B.bannerT=0;
  }else if(n===6){
    B.banner='中 央 大 厦 · 六 层'; B.bannerSub='鬼母 · 10000 血 · 7000 / 4000 血时变身'; B.bannerT=4;
  }else if(n===5){
    B.banner='中 央 大 厦 · 五 层'; B.bannerSub='停电病房 · 5 名护士正在找你'; B.bannerT=4;
  }else if(n===4){
    B.banner='中 央 大 厦 · 四 层'; B.bannerSub='巨兽体内 · 3 颗心脏共 3000 血 · 炸出的怪物碰到即死'; B.bannerT=4.2;
  }else if(n===3){
    B.banner='中 央 大 厦 · 三 层'; B.bannerSub='废弃食堂 · 30 只丧尸 + 吐蟑螂的肥胖丧尸'; B.bannerT=4;
  }else if(n===2){
    B.banner='中 央 大 厦 · 二 层'; B.bannerSub='5 只丧尸狗 · 硬冲很难，用骨头引开'; B.bannerT=3.8;
  }else{
    B.banner='中 央 大 厦 · 一 层'; B.bannerSub='清掉这一层的 50 只丧尸'; B.bannerT=3.6;
  }
}
function l9EnterTower(){
  l9SetupFloor(1);
  l9Say('按 R 打开装备栏 · 把巨人杀手和安全帽装上',3.6);
  sfx('doorcreak',{vol:0.5});
}
function l9EnterFloor2(){
  l9SetupFloor(2);
  l9Say('按 F 朝鼠标方向扔骨头 · 趁狗低头啃的时候下手',4);
  sfx('doorcreak',{vol:0.6}); sfx('growl',{vol:0.7});
}
function l9EnterFloor3(){
  l9SetupFloor(3);
  l9Say('地上有杀虫剂 · 捡起来按 F 朝鼠标喷，左右键照样攻击',4.2);
  sfx('doorcreak',{vol:0.6}); sfx('hiss',{vol:0.5}); sfx('crawl',{vol:0.6});
}
function l9EnterFloor4(){
  l9SetupFloor(4);
  l9Say('整层都是它的身体 · 等心脏暴露了用枪打，近战砍不动',4.6);
  sfx('doorcreak',{vol:0.6}); sfx('rumble',{vol:0.7}); sfx('heartbeat',{vol:0.8}); sfx('roar',{vol:0.6});
}
function l9EnterFloor5(){
  l9SetupFloor(5);
  l9Say('停电了 · 右键开手电，按住左键照向鼠标 · 停下她们也会停',5);
  sfx('doorcreak',{vol:0.6}); sfx('ui',{vol:0.5}); sfx('heartbeat',{vol:0.35});
}
function l9EnterFloor6(){
  l9SetupFloor(6);
  l9StartF6Intro();
}

/* ---------- 过场更新 ---------- */
function l9CineUpdate(dt){
  const B=L9S, C=B.cine;
  if(!C) return;
  C.st+=dt; B.st=C.st;
  l9TalkUpdate(dt);
  if(C.dip>0&&C.stage!=='sms') C.dip=Math.max(0,C.dip-dt*1.6);
  if(C.white>0) C.white=Math.max(0,C.white-dt*2.4);
  if(C.flash>0) C.flash=Math.max(0,C.flash-dt*2);
  if(B.bannerT>0) B.bannerT=Math.max(0,B.bannerT-dt);
  switch(C.stage){
    case 'lot':{
      const k=clamp(C.st/2.6,0,1), e=k*k*(3-2*k);
      const sx=L9_LOT_SPAWN.x, sy=L9_LOT_SPAWN.y+16;
      const ex=L9_LOT_CAR.x-24, ey=L9_LOT_CAR.y+100;
      player.x=lerp(sx,ex,e); player.y=lerp(sy,ey,e);
      player.moving=k<0.98; player.frame=k<0.98?((C.st*7)|0)%4:0;
      player.facing=Math.atan2(ey-sy,ex-sx); player.dir=dirIndex(player.facing);
      l9CineCam(player.x-VW/2,player.y-VH/2-20,dt*3);
      if(C.st>2.8) l9StartSms();
      break;
    }
    case 'sms':{
      l9CineCam(player.x-VW/2,player.y-VH/2-20,dt*3);
      break;
    }
    case 'drive':{
      if(C.st>1.0&&!B.talk&&!C.talked){
        C.talked=true;
        l9Talk(B.smsReply?[
          {who:'维特',text:'我马上到！绫音，你撑住。'},
          {who:'维特',text:'中央大厦……那条路我熟，二十分钟就能到。'},
        ]:[
          {who:'维特',text:'绫音让我快跑……她那边肯定出事了。'},
          {who:'维特',text:'中央大厦，我来了。'},
        ]);
      }
      if(C.st>6.6&&!B.talk) l9StartArrive();
      break;
    }
    case 'arrive':{
      if(C.st<1.3){
        l9CineCam(L9_PLZ_CAR.x+32-VW/2,300,dt*2.4);
      }else{
        l9CineCam(player.x-VW/2,player.y-VH/2-30,dt*2.0);
      }
      if(C.st>2.6&&!B.talk&&!C.talked){
        C.talked=true;
        l9Talk([
          {who:'维特',text:'到了……中央大厦。'},
          {who:'维特',text:'楼下全是丧尸，正门根本进不去。'},
          {who:'维特',text:'把车点着，把它们都引过去——我趁乱溜进去。'},
        ]);
      }
      if(C.st>2.6&&!B.talk){
        l9EndCine();
        l9Say('用散弹枪打那辆车 · 打爆它把丧尸引开',3.4);
      }
      break;
    }
    case 'boom':{
      if(C.st<0.12) C.white=1;
      const c=L9_PLZ_CAR;
      l9CineCam(c.x+32-VW/2,c.y+64-VH/2,dt*4);
      if(C.st<0.6&&Math.random()<0.6){
        spawnParticles(c.x+32+(Math.random()-0.5)*60,c.y+64+(Math.random()-0.5)*80,
          {n:4,cols:['#ffe27a','#ff9040','#c8342c','#4a4640'],spd:180,life:0.8,size:3,grav:200});
      }
      if(C.st>0.5&&!C.lured){ C.lured=true; l9LureAll(); }
      if(C.st>2.6){
        l9EndCine();
        l9Say('它们都围着火堆了 · 按住 Shift 静步，溜进北边的大堂',4);
      }
      break;
    }
    case 'caught':{
      if(C.st>2.6) finishCine(false);
      break;
    }
    case 'enter':{
      const k=clamp((C.st-0.2)/1.5,0,1), e=k*k*(3-2*k);
      player.x=lerp(player.x,L9_LOBBY.x,e*0.2);
      player.y=lerp(player.y,L9_LOBBY.y+40,e*0.2);
      player.dir=1; player.facing=-Math.PI/2;
      player.moving=k<0.95; player.frame=k<0.95?((C.st*7)|0)%4:0;
      l9CineCam(L9_LOBBY.x-VW/2,L9_LOBBY.y-VH/2+40,dt*2.4);
      C.dip=clamp((C.st-1.2)/0.9,0,1);
      if(C.st>2.2) l9EnterTower();
      break;
    }
    case 'dogtalk':{
      l9CineCam(player.x-VW/2,player.y-VH/2-20,dt*2);
      if(!B.talk&&C.st>0.4) l9StartDogIntro();
      break;
    }
    case 'dogintro':{
      const d=B.dogs[0];
      if(!d) break;
      const k=clamp(C.st/3.4,0,1);
      // 从黑暗角落往玩家这边慢慢走出来
      const ex=L9_DOG_CORNER.x+120, ey=L9_DOG_CORNER.y+90;
      d.x=lerp(L9_DOG_CORNER.x-40,ex,k*k*(3-2*k));
      d.y=lerp(L9_DOG_CORNER.y-20,ey,k*k*(3-2*k));
      d.facing=Math.atan2(player.y-d.y,player.x-d.x);
      d.moving=k<0.95; d.animT+=dt;
      d.droolT+=dt;
      if(d.droolT>0.18){
        d.droolT=0;
        spawnParticles(d.x+Math.cos(d.facing)*22,d.y-14,{n:1,cols:['#9fd45a','#c8e89a'],spd:6,life:0.7,size:2,grav:150});
      }
      l9CineCam(d.x-VW/2,d.y-VH/2-10,dt*2.2);
      if(C.st>1.2&&!C.g1){ C.g1=true; sfx('bark',{vol:0.9}); }
      if(C.st>2.2&&!C.g2){ C.g2=true; sfx('growl',{vol:1}); }
      if(C.st>3.5&&!C.lunge){
        C.lunge=true; GAME.shake=10; sfx('screech',{vol:0.9});
        C.white=0.4;
      }
      if(C.st>4.2){
        // 狗退到离玩家一段距离的地方开打
        const a=Math.atan2(d.y-player.y,d.x-player.x);
        d.x=player.x+Math.cos(a)*180; d.y=player.y+Math.sin(a)*180;
        if(boxCollide(d,d.x,d.y)){ const s=l9FreeSpot(player.x+150,player.y-120,80); d.x=s.x; d.y=s.y; }
        d.state='stalk'; d.stateT=0; d.biteCd=1.0; d.pounceCd=2.4;
        l9EndCine();
        B.banner='丧 尸 狗'; B.bannerSub='它比你快 · 撕咬和扑击都会掉血'; B.bannerT=3.2;
        l9Say('它速度是你的一倍半——别转身跑，边退边砍',3.4);
      }
      break;
    }
    case 'stairs':{
      const k=clamp((C.st-0.2)/1.8,0,1), e=k*k*(3-2*k);
      const goal=B.floor===5?L9_F5_STAIR:L9_STAIR_GOAL;
      player.x=lerp(player.x,goal.x,e*0.25);
      player.y=lerp(player.y,goal.y,e*0.25);
      player.dir=1; player.facing=-Math.PI/2;
      player.moving=k<0.95; player.frame=k<0.95?((C.st*7)|0)%4:0;
      l9CineCam(goal.x-VW/2,goal.y-VH/2,dt*2.4);
      C.dip=clamp((C.st-1.4)/1.0,0,1);
      if(C.st>2.6){ if(B.floor===5) l9EnterFloor6(); else if(B.floor===4) l9EnterFloor5(); else if(B.floor===3) l9EnterFloor4(); else if(B.floor===2) l9EnterFloor3(); else l9EnterFloor2(); }
      break;
    }
    case 'f4lock': l9F4LockUpdate(dt); break;
    case 'f6intro': l9F6IntroUpdate(dt); break;
    case 'f6win': if(C.st>4.8) l9EnterFloor7(); break;
    case 'f7door': case 'f7third': case 'f7walk': case 'f7find': case 'f7scratch':
    case 'f7baby': case 'f7kill': case 'f7labTalk': case 'f7transform': case 'f7leave':
    case 'f7plead': case 'f7return': case 'f7scroll': case 'f7shotback': case 'f7shot': case 'f7kneel':
      l9F7Update(dt); break;
    case 'gear': break;
  }
}
function l9CineAdvance(){
  const B=L9S, C=B.cine;
  if(!C) return;
  if(C.f7stage){ l9F7Advance(); return; }
  if(C.stage==='f4lock'){ l9F4LockPlace(); return; }
  if(C.stage==='gear'){ l9GearClick(); return; }
  if(C.stage==='sms'){
    if(hitUI('smsReply')){ B.smsReply=true; sfx('ui',{vol:0.6}); l9StartDrive(); }
    else if(hitUI('smsIgnore')){ B.smsReply=false; sfx('ui',{vol:0.5}); l9StartDrive(); }
    return;
  }
  if(B.talk){ l9TalkAdvance(); return; }
  if(C.stage==='lot'){ l9StartSms(); return; }
  if(C.stage==='drive'){ if(C.st>1.2) l9StartArrive(); return; }
  if(C.stage==='arrive'){ if(C.st>2.6) { l9EndCine(); l9Say('用散弹枪打那辆车 · 打爆它把丧尸引开',3.4);} return; }
  if(C.stage==='boom'){ if(C.st>1.0){ l9EndCine(); l9Say('它们都围着火堆了 · 按住 Shift 静步，溜进北边的大堂',4);} return; }
  if(C.stage==='dogtalk'){ l9StartDogIntro(); return; }
  if(C.stage==='dogintro'){ if(C.st>1.0) C.st=4.2; return; }
}
function l9CineSkip(){
  const B=L9S, C=B.cine;
  if(!C) return;
  if(C.f7stage){ l9F7Skip(); return; }
  if(C.stage==='f4lock'){
    if(C.solved){ l9OpenStairs(); l9EndCine(); l9Say('机关开了 · 再按一次 E 就能上五楼',3.2); }
    else l9F4LockLeave();
    return;
  }
  if(C.stage==='gear'){ l9CloseGear(); return; }
  if(C.stage==='sms'){ B.smsReply=false; l9StartDrive(); return; }
  if(C.stage==='lot'){ l9StartSms(); return; }
  if(C.stage==='drive'){ l9StartArrive(); return; }
  if(C.stage==='arrive'){ l9EndCine(); l9Say('用散弹枪打那辆车 · 打爆它把丧尸引开',3.4); return; }
  if(C.stage==='boom'){ l9EndCine(); l9Say('它们都围着火堆了 · 按住 Shift 静步，溜进北边的大堂',4); return; }
  if(C.stage==='caught'){ finishCine(false); return; }
  if(C.stage==='enter'){ l9EnterTower(); return; }
  if(C.stage==='dogtalk'){ l9StartDogIntro(); return; }
  if(C.stage==='dogintro'){ C.st=4.2; return; }
  if(C.stage==='stairs'){ if(B.floor===5) l9EnterFloor6(); else if(B.floor===4) l9EnterFloor5(); else if(B.floor===3) l9EnterFloor4(); else if(B.floor===2) l9EnterFloor3(); else l9EnterFloor2(); return; }
  if(C.stage==='f6intro'){
    if(C.reveal) l9F6StartBattle();
    else if(!C.talked){ C.talked=true; l9Talk(L9_F6_TALK); }
    return;
  }
  if(C.stage==='f6win'){ l9EnterFloor7(); return; }
}

/* ---------- 过场绘制 ---------- */
function l9CineWorldDraw(){
  worldRender();
  drawVignette(); drawFog();
  P(ctx,0,0,VW,22,'#040407'); P(ctx,VH-22,VW,22,'#040407');
  ctx.globalAlpha=0.25; ctx.fillStyle='#000';
  ctx.fillRect(0,22,VW,6); ctx.fillRect(0,VH-28,VW,6);
  ctx.globalAlpha=1;
  if(L9S.area==='tower'&&L9S.floor===5) l9F5DarkMask();
}
function l9CineUI(){
  const B=L9S, C=B.cine;
  if(!C) return;
  if(C.stage==='f4lock') return;
  if(C.f7stage==='baby') return;
  if(C.stage!=='gear'){
    uiRects.push({id:'cineSkipBtn',x:VW-96,y:12,w:84,h:18});
    ctx.globalAlpha=0.7; ctx.fillStyle='#0b0c12'; ctx.fillRect(VW-96,12,84,18);
    ctx.globalAlpha=0.9; ctx.strokeStyle='#5c5662'; ctx.lineWidth=1;
    ctx.strokeRect(VW-95.5,12.5,83,17);
    ctx.fillStyle='#cfc8b4'; ctx.font='9px '+FONT; ctx.textAlign='center';
    ctx.fillText('跳过本段 »',VW-54,24); ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  ctx.globalAlpha=0.55; ctx.font='8px '+FONT; ctx.fillStyle='#e8dcc0';
  ctx.fillText(L9_CINE_CAP[C.stage]||'中央大厦',18,24); ctx.globalAlpha=1;
  l9TalkDraw();
}
/* 短信界面 */
function l9SmsDraw(){
  const B=L9S;
  const px=VW/2-110, py=52, pw=220, ph=210;
  ctx.globalAlpha=0.55; ctx.fillStyle='#000'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  // 手机外壳
  ctx.fillStyle='#14161c'; ctx.fillRect(px-6,py-8,pw+12,ph+16);
  ctx.strokeStyle='#3a3f48'; ctx.lineWidth=2; ctx.strokeRect(px-6,py-8,pw+12,ph+16);
  ctx.fillStyle='#0a0e14'; ctx.fillRect(px,py,pw,ph);
  P(ctx,px+pw/2-16,py-5,32,3,'#2a2e36');
  // 状态栏
  P(ctx,px,py,pw,16,'#101820');
  ctx.font='8px '+FONT; ctx.fillStyle='#7a9ab0';
  ctx.fillText('23:47',px+8,py+11);
  ctx.textAlign='right'; ctx.fillText('信号 ▮▮▯',px+pw-8,py+11); ctx.textAlign='left';
  // 短信气泡
  ctx.font='bold 9px '+FONT; ctx.fillStyle='#9ad6ff';
  ctx.fillText('绫音',px+12,py+34);
  ctx.fillStyle='#1c2a38'; ctx.fillRect(px+10,py+40,pw-20,44);
  ctx.strokeStyle='#3a5a78'; ctx.lineWidth=1; ctx.strokeRect(px+10.5,py+40.5,pw-21,43);
  ctx.font='13px '+FONT; ctx.fillStyle='#e8f0f8';
  ctx.fillText('维特，快跑！',px+20,py+66);
  ctx.font='8px '+FONT; ctx.fillStyle='#5a7a94';
  ctx.fillText('刚刚',px+20,py+78);
  // 两个选择
  const b1={x:px+10,y:py+104,w:pw-20,h:34};
  const b2={x:px+10,y:py+146,w:pw-20,h:34};
  uiRects.push({id:'smsReply',...b1});
  uiRects.push({id:'smsIgnore',...b2});
  const hov1=mouse.x>=b1.x&&mouse.x<=b1.x+b1.w&&mouse.y>=b1.y&&mouse.y<=b1.y+b1.h;
  const hov2=mouse.x>=b2.x&&mouse.x<=b2.x+b2.w&&mouse.y>=b2.y&&mouse.y<=b2.y+b2.h;
  ctx.fillStyle=hov1?'#2a4a68':'#1a2a3a'; ctx.fillRect(b1.x,b1.y,b1.w,b1.h);
  ctx.strokeStyle=hov1?'#9ad6ff':'#3a5a78'; ctx.strokeRect(b1.x+0.5,b1.y+0.5,b1.w-1,b1.h-1);
  ctx.font='bold 11px '+FONT; ctx.fillStyle='#e8f0f8'; ctx.textAlign='center';
  ctx.fillText('回复：我马上到！',b1.x+b1.w/2,b1.y+21);
  ctx.fillStyle=hov2?'#3a3a44':'#22222a'; ctx.fillRect(b2.x,b2.y,b2.w,b2.h);
  ctx.strokeStyle=hov2?'#c8c2ae':'#4a4a54'; ctx.strokeRect(b2.x+0.5,b2.y+0.5,b2.w-1,b2.h-1);
  ctx.fillStyle='#c8c2ae';
  ctx.fillText('先不管，上车',b2.x+b2.w/2,b2.y+21);
  ctx.textAlign='left';
  ctx.font='8px '+FONT; ctx.fillStyle='#6f6878'; ctx.textAlign='center';
  ctx.fillText('点一个选择 · 回复只是气氛，不改变后面的路',VW/2,py+ph+22);
  ctx.textAlign='left';
}
/* 公路驾驶：年轻的维特自己握方向盘 */
function l9DrawVettWheel(){
  const t=GAME.time;
  const sway=Math.sin(t*1.3)*2;
  ctx.save(); ctx.translate(sway,0);
  // 方向盘
  ctx.strokeStyle='#1b1c21'; ctx.lineWidth=11;
  ctx.beginPath(); ctx.arc(320,306,58,Math.PI*1.02,Math.PI*1.98); ctx.stroke();
  ctx.strokeStyle='#2a2c33'; ctx.lineWidth=7;
  ctx.beginPath(); ctx.arc(320,306,58,Math.PI*1.05,Math.PI*1.95); ctx.stroke();
  ctx.strokeStyle='#3a3d45'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(320,306,58,Math.PI*1.1,Math.PI*1.9); ctx.stroke();
  P(ctx,316,252,7,34,'#24262c'); P(ctx,316,326,7,22,'#24262c');
  P(ctx,268,302,46,7,'#24262c'); P(ctx,326,302,46,7,'#24262c');
  // 两只年轻的手（十点 / 四点），蓝夹克袖口
  P(ctx,264,266,26,18,'#e0b894'); P(ctx,268,262,7,5,'#e0b894'); P(ctx,277,260,6,5,'#e0b894');
  P(ctx,356,286,26,18,'#e0b894'); P(ctx,360,282,6,5,'#e0b894'); P(ctx,368,282,6,5,'#e0b894');
  P(ctx,252,270,16,14,'#202939'); P(ctx,372,290,16,14,'#202939');
  P(ctx,252,270,16,2,'#33415a'); P(ctx,372,290,16,2,'#33415a');
  // 胳膊伸向画面下方
  ctx.fillStyle='#202939';
  ctx.beginPath(); ctx.moveTo(252,282); ctx.lineTo(268,282); ctx.lineTo(230,VH); ctx.lineTo(180,VH); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(372,298); ctx.lineTo(388,298); ctx.lineTo(440,VH); ctx.lineTo(392,VH); ctx.closePath(); ctx.fill();
  ctx.restore();
  // 仪表盘
  P(ctx,0,336,VW,24,'#0f1014');
  P(ctx,60,330,90,10,'#1a2029'); P(ctx,68,332,74,6,'#27384a');
  ctx.globalAlpha=0.5; P(ctx,74,334,18,2,'#6fd8b0'); P(ctx,100,334,30,2,'#6fd8b0'); ctx.globalAlpha=1;
}
function l9DriveDraw(){
  const t=GAME.time;
  ctx.fillStyle='#05070d'; ctx.fillRect(0,0,VW,VH);
  l7DriveOutside(t*1.2,1);
  // 雨丝
  ctx.globalAlpha=0.24;
  for(let i=0;i<48;i++){
    const x=(i*97+t*280)%(VW+40)-20;
    const y=(i*53+t*360)%VH;
    P(ctx,x,y,1,6,'#aebcd0');
  }
  ctx.globalAlpha=1;
  // 雨刷
  const wp=(t*1.6)%2;
  const wa=wp<1?wp:2-wp;
  ctx.save(); ctx.translate(320,340); ctx.rotate(-0.9+wa*1.5);
  ctx.strokeStyle='#0c0d11'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-190); ctx.stroke();
  ctx.restore();
  // 野马引擎盖
  const hg=ctx.createLinearGradient(0,286,0,360);
  hg.addColorStop(0,'#7d1119'); hg.addColorStop(0.4,'#b5222f'); hg.addColorStop(1,'#8c1620');
  ctx.fillStyle=hg;
  ctx.beginPath();
  ctx.moveTo(104,288); ctx.lineTo(536,288); ctx.lineTo(620,VH); ctx.lineTo(20,VH); ctx.closePath(); ctx.fill();
  P(ctx,104,286,432,4,'#d23a44');
  ctx.fillStyle='#e8e4dc';
  ctx.beginPath(); ctx.moveTo(303,290); ctx.lineTo(325,290); ctx.lineTo(319,360); ctx.lineTo(291,360); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(331,290); ctx.lineTo(336,290); ctx.lineTo(338,360); ctx.lineTo(331,360); ctx.closePath(); ctx.fill();
  // 仪表台 + 手
  P(ctx,0,332,VW,28,'#0d0e12'); P(ctx,0,332,VW,2,'#24262d');
  l9DrawVettWheel();
  // 挡风框 / 后视镜
  P(ctx,0,0,VW,20,'#0a0b0f');
  P(ctx,0,0,24,VH,'#0a0b0f'); P(ctx,VW-24,0,24,VH,'#0a0b0f');
  ctx.fillStyle='#0a0b0f';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(70,0); ctx.lineTo(0,236); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(VW,0); ctx.lineTo(VW-70,0); ctx.lineTo(VW,236); ctx.closePath(); ctx.fill();
  P(ctx,272,12,96,20,'#0c0d11'); P(ctx,277,15,86,14,'#202833');
  P(ctx,280,17,80,10,'#0c121a');
  drawVignette();
}
/* 被抓特写 */
function l9CaughtDraw(){
  const C=L9S.cine, t=C.st;
  const zoom=1+0.06*Math.min(t/2,1)+0.004*Math.sin(t*9);
  const shake=Math.sin(t*31)*2.4*Math.max(0,1-t/2);
  ctx.fillStyle='#070508'; ctx.fillRect(0,0,VW,VH);
  ctx.save();
  ctx.translate(VW/2+shake,VH/2); ctx.scale(zoom,zoom); ctx.translate(-VW/2,-VH/2);
  // 逼近的丧尸脸
  const fg=ctx.createRadialGradient(320,180,20,320,180,260);
  fg.addColorStop(0,'#1a1418'); fg.addColorStop(1,'#050406');
  ctx.fillStyle=fg; ctx.fillRect(0,0,VW,VH);
  const head=()=>{
    ctx.beginPath();
    ctx.moveTo(250,60);
    ctx.bezierCurveTo(330,50,400,90,410,170);
    ctx.bezierCurveTo(418,240,390,310,330,330);
    ctx.bezierCurveTo(280,344,230,320,214,260);
    ctx.bezierCurveTo(198,190,200,90,250,60);
    ctx.closePath();
  };
  head(); ctx.fillStyle='#6a7a68'; ctx.fill();
  ctx.save(); head(); ctx.clip();
  const sg=ctx.createLinearGradient(200,0,420,0);
  sg.addColorStop(0,'rgba(20,26,20,0.6)'); sg.addColorStop(0.5,'rgba(20,26,20,0.1)'); sg.addColorStop(1,'rgba(20,26,20,0.5)');
  ctx.fillStyle=sg; ctx.fillRect(190,40,240,320);
  // 腐烂的斑
  ctx.globalAlpha=0.5; ctx.fillStyle='#4a5a44';
  for(const [bx,by,br] of [[250,120,18],[370,150,14],[280,260,20],[350,290,12],[230,200,10]]){
    ctx.beginPath(); ctx.ellipse(bx,by,br,br*0.7,0.3,0,6.283); ctx.fill();
  }
  ctx.globalAlpha=0.6; ctx.fillStyle='#5e1414';
  ctx.beginPath(); ctx.ellipse(360,220,20,26,0.4,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(250,300,16,12,0.2,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  ctx.restore();
  // 浑浊的眼睛
  for(const ex of [270,360]){
    ctx.fillStyle='#1a1410';
    ctx.beginPath(); ctx.ellipse(ex,170,26,18,0,0,6.283); ctx.fill();
    ctx.fillStyle='#c8d0b0';
    ctx.beginPath(); ctx.ellipse(ex,170,18,13,0,0,6.283); ctx.fill();
    ctx.fillStyle='#8a9a78';
    ctx.beginPath(); ctx.arc(ex+4,172,7,0,6.283); ctx.fill();
    ctx.fillStyle='#e8f0d0';
    ctx.beginPath(); ctx.arc(ex-4,166,3,0,6.283); ctx.fill();
  }
  // 张开的嘴
  const jaw=10+Math.sin(t*13)*5;
  ctx.fillStyle='#2a1010';
  ctx.beginPath();
  ctx.moveTo(262,250); ctx.bezierCurveTo(300,240,350,242,382,252);
  ctx.bezierCurveTo(370,290+jaw,300,300+jaw,268,282+jaw*0.4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#e8e0c8';
  for(let i=0;i<9;i++){
    P(ctx,268+i*13,250,7,10,'#e8e0c8');
    P(ctx,272+i*13,282+jaw*0.5,6,9,'#d8d0b8');
  }
  ctx.globalAlpha=0.7; ctx.fillStyle='#6e1616';
  ctx.beginPath(); ctx.ellipse(320,286,30,10,0,0,6.283); ctx.fill();
  ctx.globalAlpha=1;
  // 伸过来的两只手
  ctx.fillStyle='#5a6a58';
  const reach=clamp(t/1.2,0,1);
  ctx.beginPath(); ctx.moveTo(0,VH); ctx.lineTo(0,240-reach*60);
  ctx.bezierCurveTo(80,220-reach*60,150,250-reach*40,190,300);
  ctx.lineTo(150,VH); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(VW,VH); ctx.lineTo(VW,250-reach*60);
  ctx.bezierCurveTo(560,226-reach*60,500,256-reach*40,462,306);
  ctx.lineTo(500,VH); ctx.closePath(); ctx.fill();
  ctx.restore();
  // 血溅到镜头上
  ctx.globalAlpha=clamp((t-0.5)/1.2,0,0.7);
  ctx.fillStyle='#5e0e0e';
  for(const [bx,by,br] of [[80,60,26],[560,90,20],[120,300,18],[520,320,24],[320,40,14]]){
    ctx.beginPath(); ctx.ellipse(bx,by,br,br*0.7,0.4,0,6.283); ctx.fill();
  }
  ctx.globalAlpha=1;
  ctx.font='bold 20px '+FONT; ctx.textAlign='center';
  ctx.fillStyle='rgba(8,4,6,0.7)'; ctx.fillText('被抓住了',VW/2+2,VH-46);
  ctx.fillStyle='#c8342c'; ctx.fillText('被抓住了',VW/2,VH-48);
  ctx.textAlign='left';
}
function l9F4LockHand(x,y,holding){
  ctx.fillStyle='#1b2533';
  ctx.beginPath(); ctx.moveTo(x-48,VH+8); ctx.lineTo(x-34,y+26);
  ctx.lineTo(x+34,y+26); ctx.lineTo(x+58,VH+8); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#2b3b50'; ctx.beginPath(); ctx.moveTo(x-40,VH); ctx.lineTo(x-30,y+30);
  ctx.lineTo(x+30,y+30); ctx.lineTo(x+46,VH); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#d9ad87'; ctx.beginPath(); ctx.ellipse(x,y+8,28,21,-0.08,0,6.283); ctx.fill();
  ctx.fillStyle='#ecc29b';
  for(let i=0;i<4;i++){
    ctx.beginPath(); ctx.roundRect(x-23+i*12,y-8,11,31,5); ctx.fill();
  }
  ctx.fillStyle='#c99573'; ctx.beginPath(); ctx.ellipse(x-27,y+12,10,16,-0.5,0,6.283); ctx.fill();
  ctx.fillStyle='rgba(94,54,42,0.35)'; ctx.fillRect(x-20,y+24,40,2);
  if(holding) l9ShardShape(ctx,holding,x,y-20,1.25,Math.sin(GAME.time*2)*0.035);
}
function l9F4LockDraw(){
  const B=L9S, C=B.cine, t=GAME.time;
  const bg=ctx.createRadialGradient(320,170,20,320,180,390);
  bg.addColorStop(0,'#33262a'); bg.addColorStop(0.55,'#171419'); bg.addColorStop(1,'#050508');
  ctx.fillStyle=bg; ctx.fillRect(0,0,VW,VH);
  // 门洞与两侧肉壁
  ctx.fillStyle='#21191c';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(142,0); ctx.lineTo(166,84); ctx.lineTo(148,286); ctx.lineTo(0,360); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(VW,0); ctx.lineTo(498,0); ctx.lineTo(474,84); ctx.lineTo(492,286); ctx.lineTo(VW,360); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#4a3030'; ctx.lineWidth=3;
  for(let i=0;i<7;i++){
    const yy=28+i*42;
    ctx.beginPath(); ctx.moveTo(0,yy); ctx.bezierCurveTo(48,yy-16,82,yy+24,136,yy+4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(VW,yy+9); ctx.bezierCurveTo(586,yy-8,552,yy+28,504,yy+12); ctx.stroke();
  }
  // 锈管和垂下来的肉须
  ctx.strokeStyle='#0c0d10'; ctx.lineWidth=13;
  ctx.beginPath(); ctx.moveTo(70,0); ctx.lineTo(70,120); ctx.lineTo(105,150); ctx.lineTo(105,262); ctx.stroke();
  ctx.strokeStyle='#453238'; ctx.lineWidth=7;
  ctx.beginPath(); ctx.moveTo(70,0); ctx.lineTo(70,120); ctx.lineTo(105,150); ctx.lineTo(105,262); ctx.stroke();
  ctx.strokeStyle='#0c0d10'; ctx.lineWidth=10;
  ctx.beginPath(); ctx.moveTo(566,0); ctx.lineTo(566,105); ctx.lineTo(532,140); ctx.lineTo(532,248); ctx.stroke();
  ctx.strokeStyle='#3d2b30'; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(566,0); ctx.lineTo(566,105); ctx.lineTo(532,140); ctx.lineTo(532,248); ctx.stroke();
  ctx.strokeStyle='#5c3434'; ctx.lineWidth=3;
  for(const x of [121,518]){
    ctx.beginPath(); ctx.moveTo(x,0);
    ctx.bezierCurveTo(x-12,48,x+13,83,x-2,124+Math.sin(t*1.7+x)*6); ctx.stroke();
  }
  // 主锁盘
  ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fillRect(145,75,350,180);
  const pg=ctx.createLinearGradient(150,80,490,250);
  pg.addColorStop(0,'#40363a'); pg.addColorStop(0.5,'#282429'); pg.addColorStop(1,'#19171c');
  ctx.fillStyle=pg; ctx.fillRect(150,80,340,170);
  ctx.strokeStyle='#6a5148'; ctx.lineWidth=3; ctx.strokeRect(151.5,81.5,337,167);
  ctx.strokeStyle='#100f13'; ctx.lineWidth=2; ctx.strokeRect(158.5,88.5,323,153);
  for(const [x,y] of [[162,92],[478,92],[162,238],[478,238]]){
    ctx.fillStyle='#0e0d11'; ctx.beginPath(); ctx.arc(x,y,4,0,6.283); ctx.fill();
    ctx.strokeStyle='#735a4e'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x-2,y-2); ctx.lineTo(x+2,y+2); ctx.stroke();
  }
  ctx.font='bold 10px '+FONT; ctx.textAlign='center'; ctx.fillStyle='#b9a48c';
  ctx.fillText('楼 梯 口 · 三 槽 锁',320,108);
  ctx.font='8px '+FONT; ctx.fillStyle='#786a68';
  ctx.fillText(C.solved?'锁芯已松开':'碎片形状必须与槽位一致',320,121);
  const hover=C.drag?l9F4LockSlotAt(mouse.x,mouse.y):-1;
  for(let i=0;i<3;i++){
    const s=L9_F4_LOCK_SLOTS[i], placed=B.f4Slots[i];
    ctx.fillStyle='#111015'; ctx.fillRect(s.x-34,s.y-40,68,80);
    ctx.strokeStyle=placed?L9_F4_SHARD_COLS[i]:(hover===i?(hover===C.held?'#8fe8b0':'#d66a62'):'#51434a');
    ctx.lineWidth=hover===i?2:1; ctx.strokeRect(s.x-33.5,s.y-39.5,67,79);
    if(placed){
      const gg=ctx.createRadialGradient(s.x,s.y,2,s.x,s.y,42);
      gg.addColorStop(0,L9_F4_SHARD_COLS[i]+'55'); gg.addColorStop(1,L9_F4_SHARD_COLS[i]+'00');
      ctx.fillStyle=gg; ctx.beginPath(); ctx.arc(s.x,s.y,42,0,6.283); ctx.fill();
      l9ShardShape(ctx,i,s.x,s.y,1.05,0);
    }else{
      l9ShardShape(ctx,i,s.x,s.y,0.92,0,'#08070a');
      ctx.globalAlpha=0.45; l9ShardShape(ctx,i,s.x,s.y,0.92,0,L9_F4_SHARD_COLS[i]); ctx.globalAlpha=1;
    }
    ctx.font='8px '+FONT; ctx.fillStyle=placed?'#d8c8b0':'#776a6c';
    ctx.fillText((placed?'✓ ':'')+L9_F4_SHARD_NAMES[i],s.x,231);
  }
  // 锁芯状态灯
  const done=B.f4Slots.filter(Boolean).length;
  ctx.fillStyle=C.solved?'#79d69a':'#6e3030'; ctx.beginPath(); ctx.arc(320,137,3.5,0,6.283); ctx.fill();
  ctx.font='7px '+FONT; ctx.fillStyle=C.solved?'#8fe8b0':'#9a7770'; ctx.fillText(done+' / 3',320,149);
  // 第一人称持物
  if(C.drag&&C.held>=0){
    l9F4LockHand(mouse.x,mouse.y+12,false);
    l9ShardShape(ctx,C.held,mouse.x,mouse.y-8,1.3,0.04*Math.sin(t*8));
    ctx.strokeStyle='rgba(239,233,216,0.7)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.arc(mouse.x,mouse.y-8,25,-Math.PI/2,-Math.PI/2+6.283*0.75); ctx.stroke();
  }else if(C.held>=0){
    l9F4LockHand(L9_F4_LOCK_HAND.x,L9_F4_LOCK_HAND.y,C.held);
  }else{
    l9F4LockHand(L9_F4_LOCK_HAND.x,L9_F4_LOCK_HAND.y,false);
  }
  // 场景说明
  ctx.fillStyle='rgba(5,5,8,0.72)'; ctx.fillRect(117,255,406,24);
  ctx.font='bold 10px '+FONT; ctx.fillStyle=C.msgT>0?(C.solved?'#8fe8b0':'#e8dcc0'):'#a99b8e';
  ctx.fillText(C.msg||'按住右键拿起碎片 · 拖到槽位后按左键放入',320,271);
  // 碎片栏
  ctx.font='8px '+FONT; ctx.textAlign='right'; ctx.fillStyle='#8a7d78'; ctx.fillText('Q 切换',256,338);
  for(let i=0;i<3;i++){
    const x=276+i*44, y=329, sel=i===C.held;
    ctx.fillStyle='#111015'; ctx.fillRect(x-17,y-9,34,24);
    ctx.strokeStyle=sel?'#e8dcc0':(B.f4Slots[i]?'#51434a':'#2d272d'); ctx.lineWidth=sel?2:1;
    ctx.strokeRect(x-16.5,y-8.5,33,23);
    if(B.f4Shards[i]) l9ShardShape(ctx,i,x,y+2,B.f4Slots[i]?0.42:0.5,0,B.f4Slots[i]?'#665b58':null);
    else{ ctx.fillStyle='#3a3138'; ctx.fillRect(x-2,y-3,4,6); }
  }
  const ex={x:16,y:329,w:72,h:18};
  uiRects.push({id:'f4lockExit',...ex});
  const exHover=mouse.x>=ex.x&&mouse.x<=ex.x+ex.w&&mouse.y>=ex.y&&mouse.y<=ex.y+ex.h;
  ctx.fillStyle=exHover?'#33272b':'#171419'; ctx.fillRect(ex.x,ex.y,ex.w,ex.h);
  ctx.strokeStyle='#5c4a4e'; ctx.strokeRect(ex.x+0.5,ex.y+0.5,ex.w-1,ex.h-1);
  ctx.font='8px '+FONT; ctx.textAlign='center'; ctx.fillStyle='#b9a99b'; ctx.fillText('离开 Esc',ex.x+ex.w/2,ex.y+12);
  ctx.fillStyle='#786a68'; ctx.fillText('右键拖动 · 左键放置 · Q 切换手持物',VW/2,352);
  ctx.textAlign='left';
  drawVignette();
}
function l9CineDraw(){
  const C=L9S.cine;
  if(!C) return;
  if(C.f7stage) l9F7Draw();
  else if(C.stage==='f4lock') l9F4LockDraw();
  else if(C.stage==='drive') l9DriveDraw();
  else if(C.stage==='caught') l9CaughtDraw();
  else if(C.stage==='f6intro') l9F6IntroDraw();
  else if(C.stage==='f6win'){ l9CineWorldDraw(); l9F6WinDraw(); }
  else if(C.stage==='gear'){ l9CineWorldDraw(); l9GearDraw(); }
  else{
    l9CineWorldDraw();
    if(C.stage==='sms') l9SmsDraw();
    if(C.stage==='dogintro'){
      // 角落的黑暗更浓
      ctx.globalAlpha=0.3; ctx.fillStyle='#000'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
    }
  }
  if(C.white>0){ ctx.fillStyle='rgba(255,252,238,'+clamp(C.white,0,1)+')'; ctx.fillRect(0,0,VW,VH); }
  if(C.dip>0){ ctx.fillStyle='rgba(3,3,6,'+clamp(C.dip,0,1)+')'; ctx.fillRect(0,0,VW,VH); }
  l9CineUI();
}

/* ==================== 装备栏（R） ==================== */
function l9GearRows(){
  // 返回可点击的行：{id,x,y,w,h,kind,key,side}
  const rows=[];
  const px=70, py=52;
  const colW=240, rowH=30, step=34;
  const weapons=['scythe','hammer','machete','shotgun'];
  weapons.forEach((k,i)=>{
    rows.push({id:'eq_'+k,x:px+12,y:py+40+i*step,w:colW-24,h:rowH,kind:'weapon',key:k,side:'equip'});
  });
  rows.push({id:'eq_hat',x:px+12,y:py+178,w:colW-24,h:rowH,kind:'hat',key:'hat',side:'equip'});
  weapons.forEach((k,i)=>{
    rows.push({id:'st_'+k,x:px+colW+20+12,y:py+40+i*step,w:colW-24,h:rowH,kind:'weapon',key:k,side:'stash'});
  });
  rows.push({id:'st_hat',x:px+colW+20+12,y:py+178,w:colW-24,h:rowH,kind:'hat',key:'hat',side:'stash'});
  rows.push({id:'gearClose',x:px+colW*2+20-92,y:py+236,w:80,h:22,kind:'close'});
  return rows;
}
function l9ToggleGear(){
  const B=L9S;
  if(GAME.tut||GAME.setOpen) return;
  if(B.cine&&B.cine.stage==='gear'){ l9CloseGear(); return; }
  if(B.area==='tower'&&B.floor===5) return;
  if(GAME.state!=='PLAY'||B.cine||player.caught) return;
  B.cine={stage:'gear',st:0,dip:0,white:0};
  GAME.state='CINE'; GAME.cineT=0;
  player.aiming=false;
  sfx('ui',{vol:0.5});
}
function l9CloseGear(){
  const B=L9S;
  if(!B.cine||B.cine.stage!=='gear') return;
  B.cine=null;
  GAME.state='PLAY'; GAME.fade=0; GAME.fadeTarget=0;
  sfx('ui',{vol:0.4});
}
function l9GearClick(){
  const B=L9S;
  for(const r of l9GearRows()){
    if(mouse.x<r.x||mouse.x>r.x+r.w||mouse.y<r.y||mouse.y>r.y+r.h) continue;
    if(r.kind==='close'){ l9CloseGear(); return; }
    const owned=B.owned[r.key];
    if(!owned){
      l9Say(r.key==='scythe'?'巨人杀手还没拿到（第六关奖励）'
        :(r.key==='hammer'?'骨锤还没拿到（二层丧尸狗全灭后掉落）':'安全帽还没拿到（第八关奖励）'),1.8);
      sfx('empty',{vol:0.4}); return;
    }
    if((r.side==='stash')===B.equip[r.key]) return;
    if(r.side==='stash'){
      B.equip[r.key]=true;
      if(r.kind==='weapon'&&!B.equip[B.weapon]) B.weapon=r.key;
      sfx('pickup',{vol:0.6});
      l9Say('装上了：'+(r.key==='hat'?'安全帽':L9_WEAPONS[r.key].name),1.6);
    }else{
      B.equip[r.key]=false;
      if(r.kind==='weapon'&&B.weapon===r.key){
        const list=l9EquippedWeapons();
        B.weapon=list[0]||null;
        B.swing=null; B.muzzle=null; B.chargeT=0; B.chargeCue=false; B.smash=null;
      }
      sfx('ui',{vol:0.4});
      l9Say('收进仓库：'+(r.key==='hat'?'安全帽':L9_WEAPONS[r.key].name),1.6);
    }
    return;
  }
}
function l9GearDraw(){
  const B=L9S;
  ctx.globalAlpha=0.66; ctx.fillStyle='#04050a'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  const px=70, py=52, colW=240, ph=270;
  // 面板底
  ctx.fillStyle='#0c0e14'; ctx.fillRect(px-8,py-26,colW*2+36,ph+40);
  ctx.strokeStyle='#4a4350'; ctx.lineWidth=1; ctx.strokeRect(px-7.5,py-25.5,colW*2+35,ph+39);
  ctx.font='bold 13px '+FONT; ctx.fillStyle='#e8dcc0'; ctx.textAlign='center';
  ctx.fillText('装 备 栏',px+colW+10,py-8);
  ctx.font='8px '+FONT; ctx.fillStyle='#6f6878';
  ctx.fillText('R / Esc 关闭 · 点仓库里的东西装上，点身上的东西收回去',px+colW+10,py+ph+8);
  ctx.textAlign='left';
  // 两栏标题
  ctx.font='bold 10px '+FONT;
  ctx.fillStyle='#9ad6ff'; ctx.fillText('身上',px+12,py+30);
  ctx.fillStyle='#c8a86a'; ctx.fillText('仓库',px+colW+32,py+30);
  ctx.strokeStyle='#2a2e38';
  ctx.strokeRect(px+0.5,py+0.5,colW,ph-20);
  ctx.strokeRect(px+colW+20.5,py+0.5,colW,ph-20);
  const icons={scythe:ART.l6.scythe,hammer:ART.l9.hammer,machete:ART.l7.machete,shotgun:ART.l8.shotgun,hat:ART.l8.hardhat};
  const names={scythe:'巨人杀手',hammer:'骨锤',machete:'砍刀',shotgun:'散弹枪',hat:'安全帽'};
  const descs={scythe:'挥砍 26 · 范围更大',hammer:'左键 30 · 蓄力砸 50 + 眩晕',machete:'挥砍 20 · 出手快',shotgun:'三发弹丸 · 会招来丧尸',hat:'移动 +20% · 30 秒挡一次伤害'};
  for(const r of l9GearRows()){
    if(r.kind==='close'){
      const hov=mouse.x>=r.x&&mouse.x<=r.x+r.w&&mouse.y>=r.y&&mouse.y<=r.y+r.h;
      ctx.fillStyle=hov?'#2a3a4a':'#1a2230'; ctx.fillRect(r.x,r.y,r.w,r.h);
      ctx.strokeStyle='#5a7a94'; ctx.strokeRect(r.x+0.5,r.y+0.5,r.w-1,r.h-1);
      ctx.font='9px '+FONT; ctx.fillStyle='#cfe0f0'; ctx.textAlign='center';
      ctx.fillText('关闭 (R)',r.x+r.w/2,r.y+15); ctx.textAlign='left';
      uiRects.push(r);
      continue;
    }
    const owned=B.owned[r.key];
    const equipped=B.equip[r.key];
    const inThisSide=(r.side==='equip')?equipped:(owned&&!equipped);
    const hov=mouse.x>=r.x&&mouse.x<=r.x+r.w&&mouse.y>=r.y&&mouse.y<=r.y+r.h;
    ctx.globalAlpha=inThisSide?1:0.32;
    ctx.fillStyle=hov&&inThisSide?'#1e2836':'#12161e';
    ctx.fillRect(r.x,r.y,r.w,r.h);
    ctx.strokeStyle=inThisSide?(r.side==='equip'?'#3a5a78':'#5a4a30'):'#2a2e36';
    ctx.strokeRect(r.x+0.5,r.y+0.5,r.w-1,r.h-1);
    const ic=icons[r.key];
    if(ic){
      if(r.key==='hat') ctx.drawImage(ic,r.x+8,r.y+9,28,14);
      else if(r.key==='shotgun') ctx.drawImage(ic,r.x+6,r.y+11,32,10);
      else if(r.key==='hammer') ctx.drawImage(ic,r.x+7,r.y+2,26,26);
      else ctx.drawImage(ic,r.x+8,r.y+2,26,26);
    }
    ctx.font='bold 10px '+FONT;
    ctx.fillStyle=owned?'#efe9d8':'#5a5660';
    ctx.fillText(names[r.key],r.x+44,r.y+13);
    ctx.font='8px '+FONT; ctx.fillStyle='#8a8494';
    ctx.fillText(owned?descs[r.key]:'还没拿到',r.x+44,r.y+25);
    if(r.key==='shotgun'&&owned){
      ctx.fillStyle='#ffe27a'; ctx.textAlign='right';
      ctx.fillText('子弹 '+B.ammo,r.x+r.w-8,r.y+13); ctx.textAlign='left';
    }
    if(r.key==='hammer'&&owned&&B.hammerCd>0){
      ctx.fillStyle='#8a8494'; ctx.textAlign='right';
      ctx.fillText('重砸 '+B.hammerCd.toFixed(1)+'s',r.x+r.w-8,r.y+13); ctx.textAlign='left';
    }
    ctx.globalAlpha=1;
    if(inThisSide) uiRects.push(r);
  }
  // 当前武器提示
  ctx.font='9px '+FONT; ctx.fillStyle='#6c6474';
  ctx.fillText('当前：'+l9WeaponName()+' · Q 切换顺序：'+(l9EquippedWeapons().map(k=>L9_WEAPONS[k].name).join(' → ')||'空手 · 去仓库装备武器'),px+12,py+ph-4);
  if(B.area==='tower'&&B.floor===2){
    ctx.fillStyle='#c8c2ae';
    ctx.fillText('骨头 '+B.bones+' / '+L9_BONE_MAX+' · 按 F 朝鼠标方向扔出去引狗',px+12,py+ph-26);
  }
  if(B.area==='tower'&&B.floor===3){
    ctx.fillStyle='#a8d088';
    ctx.fillText('杀虫剂 '+B.spray+' / '+L9_SPRAY_MAX+' 喷 · 只杀蟑螂 · 地上捡罐补 '+L9_SPRAY_CAN+' 发',px+12,py+ph-26);
  }
}
document.addEventListener('keydown',e=>{
  if(e.key!=='r'&&e.key!=='R') return;
  if(typeof LV==='undefined'||LV.id!=='tower') return;
  if(GAME.state==='CINE'&&L9S.cine&&L9S.cine.stage==='gear'){ l9CloseGear(); return; }
  l9ToggleGear();
});

/* ==================== 道具 ==================== */
function l9PickItem(it){
  const B=L9S;
  if(it.type==='pain'){ l9CureWound(); l9Heal(1); return true; }
  if(it.type==='shell'){
    B.ammo=Math.min(B.maxAmmo,B.ammo+4);
    l9Pop('+4 子弹',player.x,player.y-36,'#ffe27a',false);
    l9Say('散弹枪子弹 +4',1.2);
    return true;
  }
  if(it.type==='sugar'){
    player.shield=true; player.shieldT=0;
    GAME.stats.shields++;
    l9Say('护盾：能挡下一次伤害',1.4);
    return true;
  }
  if(it.type==='bone'){
    if(B.bones>=L9_BONE_MAX){ l9Say('骨头带不下了（'+L9_BONE_MAX+' 根）',1.2); return 'keep'; }
    B.bones++;
    sfx('pickup',{vol:0.5});
    l9Pop('+1 骨头',player.x,player.y-36,'#efe9d8',false);
    l9Say('骨头 '+B.bones+'/'+L9_BONE_MAX+' · 按 F 扔出去引狗',1.6);
    return true;
  }
  if(it.type==='spray'){
    if(!B.owned.spray){
      B.owned.spray=true;
      B.spray=L9_SPRAY_MAX;
      sfx('pickup',{vol:0.6});
      l9Pop('杀虫剂',player.x,player.y-36,'#a8d088',true);
      l9Say('杀虫剂 '+B.spray+'/'+L9_SPRAY_MAX+' · 按 F 喷射，不影响左右键攻击',2.8);
      return true;
    }
    if(B.spray>=L9_SPRAY_MAX){ l9Say('杀虫剂满了（'+L9_SPRAY_MAX+' 发）',1.2); return 'keep'; }
    B.spray=Math.min(L9_SPRAY_MAX,B.spray+L9_SPRAY_CAN);
    sfx('pickup',{vol:0.5});
    l9Pop('+'+L9_SPRAY_CAN+' 喷',player.x,player.y-36,'#a8d088',false);
    l9Say('杀虫剂 '+B.spray+'/'+L9_SPRAY_MAX+' · 按 F 喷射',1.3);
    return true;
  }
  return false;
}
function l9ItemArt(type){
  if(type==='pain') return ART.l6.pain;
  if(type==='shell') return ART.l6.ammo;
  if(type==='bone') return ART.l9.bone;
  if(type==='spray') return ART.l9.spray;
  return null;
}

/* ==================== 五层：手电与同步护士 ==================== */
function l9F5PlayerSpeed(){
  const p=player;
  return P_SPEED*(p.shoeT>0?1.5:1)*(LV.tileMul?LV.tileMul(tileAt(p.x,p.y)):1)*
    (p.slowT>0?0.55:1)*(p.sneak?0.5:1)*(LV.playerMul?LV.playerMul():1);
}
function l9F5TorchUpdate(dt){
  const B=L9S;
  if(B.floor!==5||B.cine||player.caught) return;
  const r=!!mouse.rdown;
  if(r&&!B.torchRPeek&&!l9PointerOnUI()){
    if(B.torchBattery>0){ B.torchOn=!B.torchOn; sfx('ui',{vol:0.45}); }
    else l9Say('手电没电了 · 关掉电源也省不了剩余电量',2.2);
  }
  B.torchRPeek=r;
  B.torchAim=mouse.down&&!l9PointerOnUI();
  if(B.torchAim){ const w=mWorld(); B.torchAng=Math.atan2(w.y-(player.y-16),w.x-player.x); }
  else B.torchAng=player.facing;
  if(B.torchOn){
    B.torchBattery=Math.max(0,B.torchBattery-dt);
    if(B.torchBattery<=0){ B.torchOn=false; l9Say('手电熄灭了 · 电池只能撑 30 秒',2.8); sfx('beep',{vol:0.4}); }
  }
}
function l9UpdateEnemies(dt){
  const B=L9S;
  if(B.floor!==5||B.area!=='tower'||B.cine||player.caught||GAME.state!=='PLAY') return;
  const chasing=!!player.moving;
  const speed=l9F5PlayerSpeed();
  for(const n of B.nurses){
    if(!chasing){ n.moving=false; continue; }
    const nx=(n.x/32)|0, ny=(n.y/32)|0;
    const same=nx===(player.x/32)|0&&ny===(player.y/32)|0;
    const next=same?null:l9FlowNext(nx,ny);
    const tx=same?player.x:next?next[0]*32+16:n.x;
    const ty=same?player.y:next?next[1]*32+16:n.y;
    const d=dist(n.x,n.y,tx,ty);
    n.moving=d>2;
    if(n.moving){
      n.facing=Math.atan2(ty-n.y,tx-n.x); n.dir=dirIndex(n.facing);
      moveWithCollision(n,Math.cos(n.facing)*speed*dt,Math.sin(n.facing)*speed*dt);
      n.animT+=dt*(speed/16); n.frame=(n.animT|0)%2;
    }
    if(dist(n.x,n.y,player.x,player.y)<L9_F5_CATCH_R){ l9StartCaught(n); return; }
  }
  B.nearest=Math.min(...B.nurses.map(n=>dist(n.x,n.y,player.x,player.y)));
}
function l9DrawNurse(n){
  shadow(n.x,n.y-2,11);
  const reach=dist(n.x,n.y,player.x,player.y)<54;
  const set=reach?ART.l9.nurseReach:ART.l9.nurse;
  const img=set[n.dir][n.moving?n.frame:0];
  ctx.drawImage(img,Math.round(n.x-17),Math.round(n.y-46));
}
function l9F5DarkMask(){
  if(!l9F5Mask) l9F5Mask=makeCanvas(VW,VH);
  const g=l9F5Mask.getContext('2d'), B=L9S;
  const x=player.x-cam.x, y=player.y-16-cam.y;
  g.globalCompositeOperation='source-over'; g.globalAlpha=1;
  g.clearRect(0,0,VW,VH); g.fillStyle='#000'; g.fillRect(0,0,VW,VH);
  g.globalCompositeOperation='destination-out';
  const base=g.createRadialGradient(x,y,0,x,y,L9_F5_BASE_R);
  base.addColorStop(0,'rgba(0,0,0,'+L9_F5_BASE_VIS+')');
  base.addColorStop(0.94,'rgba(0,0,0,'+L9_F5_BASE_VIS+')');
  base.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=base; g.fillRect(x-L9_F5_BASE_R,y-L9_F5_BASE_R,L9_F5_BASE_R*2,L9_F5_BASE_R*2);
  if(B.torchOn&&B.torchBattery>0){
    g.save();
    g.beginPath(); g.moveTo(x,y);
    g.arc(x,y,L9_F5_TORCH_RANGE,B.torchAng-L9_F5_TORCH_ARC,B.torchAng+L9_F5_TORCH_ARC);
    g.closePath(); g.clip();
    const beam=g.createRadialGradient(x,y,4,x,y,L9_F5_TORCH_RANGE);
    beam.addColorStop(0,'rgba(0,0,0,0.98)'); beam.addColorStop(0.68,'rgba(0,0,0,0.92)'); beam.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=beam; g.fillRect(x-L9_F5_TORCH_RANGE,y-L9_F5_TORCH_RANGE,L9_F5_TORCH_RANGE*2,L9_F5_TORCH_RANGE*2);
    g.restore();
  }
  g.globalCompositeOperation='source-over'; g.globalAlpha=1;
  ctx.drawImage(l9F5Mask,0,0);
}
function l9F5TorchDraw(){
  const B=L9S, x=556, y=302, tilt=Math.sin(B.torchAng)*0.16;
  ctx.save(); ctx.translate(x,y); ctx.rotate(tilt);
  if(B.torchOn){
    const glow=ctx.createRadialGradient(-17,-8,1,-17,-8,24);
    glow.addColorStop(0,'rgba(255,239,184,0.35)'); glow.addColorStop(1,'rgba(255,239,184,0)');
    ctx.fillStyle=glow; ctx.fillRect(-44,-32,54,54);
  }
  P(ctx,-3,-4,35,17,'#161d20'); P(ctx,-1,-2,31,4,'#465354'); P(ctx,-1,10,31,4,'#080d0f');
  P(ctx,-39,-12,38,25,'#252f32'); P(ctx,-42,-9,7,19,'#6d7772');
  P(ctx,-44,-6,5,13,B.torchOn?'#fff1b8':'#485456');
  P(ctx,6,-3,14,15,'#343f40'); P(ctx,10,-1,7,2,'#596361');
  P(ctx,12,5,6,5,'#1a2224');
  ctx.fillStyle='#b49372'; ctx.fillRect(8,13,15,13); P(ctx,11,13,10,4,'#c7a582');
  ctx.restore();
  if(B.torchAim){
    ctx.strokeStyle='rgba(232,224,190,0.7)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(mouse.x-5,mouse.y); ctx.lineTo(mouse.x-2,mouse.y);
    ctx.moveTo(mouse.x+2,mouse.y); ctx.lineTo(mouse.x+5,mouse.y);
    ctx.moveTo(mouse.x,mouse.y-5); ctx.lineTo(mouse.x,mouse.y-2);
    ctx.moveTo(mouse.x,mouse.y+2); ctx.lineTo(mouse.x,mouse.y+5); ctx.stroke();
  }
}

/* ==================== 六层：鬼母 ==================== */
function l9F6Locked(){ return L9S.floor===6&&(L9S.f6StunT>0||L9S.f6BindT>0); }
function l9F6SetState(m,s){
  m.state=s; m.stateT=0; m.stateDid=false; m.moving=false;
  if(s==='core') for(let i=0;i<16;i++){ delete m['claw'+i]; delete m['bite'+i]; }
  if(s==='rush') m.rushTouch=false;
}
function l9F6BodyR(m){ return m.phase===1?28:m.phase===2?48:64; }
function l9F6HeadDown(m){
  if(m.state!=='core') return false;
  const w=Math.floor(m.stateT/4), p=m.stateT%4;
  return w>0&&w%3===0&&p>=1.05&&p<2.85;
}
function l9F6HeadPos(m){
  if(m.state!=='core') return {x:m.x,y:m.y-(m.phase===1?58:m.phase===2?102:126)};
  const p=m.stateT%4, k=l9F6HeadDown(m)?clamp((p-1.05)/0.55,0,1)*clamp((2.85-p)/0.35,0,1):0;
  return {x:m.x,y:m.y-118+k*118};
}
function l9F6Landing(m,x,y){
  x=clamp(x,(L9_ARENA.x0+2)*32,(L9_ARENA.x1-2)*32);
  y=clamp(y,(L9_ARENA.y0+2)*32,(L9_ARENA.y1-2)*32);
  if(!boxCollide(m,x,y)) return {x,y};
  for(let r=16;r<=96;r+=16){
    for(let i=0;i<12;i++){
      const a=i/12*Math.PI*2, nx=x+Math.cos(a)*r, ny=y+Math.sin(a)*r;
      if(!boxCollide(m,nx,ny)) return {x:nx,y:ny};
    }
  }
  return {x:m.x,y:m.y};
}
function l9SpawnFloor6(){
  const B=L9S;
  B.mother={
    x:L9_F6_SPAWN.x,y:L9_F6_SPAWN.y,hp:L9_F6_HP,maxHp:L9_F6_HP,phase:1,
    facing:Math.PI/2,box:{w:36,h:24},state:'idle',stateT:0,stateDid:false,
    atkCd:1.8,babyCd:1.4,babyBite:0,hitFlash:0,active:true,dead:false,moving:false,
    targetX:0,targetY:0,retargetT:0,dripT:0,deathT:0,
  };
  B.f6Phase=1;
}
function l9StartF6Intro(){
  const B=L9S, C=B.cine;
  l9Go('f6intro');
  B.cine.talked=false; B.cine.reveal=false; B.cine.revT=0;
  B.cine.step1=false; B.cine.step2=false; B.cine.screamed=false;
  B.mother.active=false;
  player.x=L9_TOWER_SPAWN.x; player.y=L9_TOWER_SPAWN.y;
  player.facing=-Math.PI/2; player.dir=1;
  sfx('footstep',{vol:0.7});
}
function l9F6IntroUpdate(dt){
  const B=L9S, C=B.cine, m=B.mother;
  if(!m) return;
  if(C.st>4.7&&!C.step1){ C.step1=true; sfx('footstep',{vol:0.9}); }
  if(C.st>5.35&&!C.step2){ C.step2=true; sfx('footstep',{vol:1}); }
  if(C.st>6.4&&!C.talked&&!B.talk){ C.talked=true; l9Talk(L9_F6_TALK); }
  if(C.talked&&!B.talk&&!C.reveal){ C.reveal=true; C.revT=0; }
  if(C.reveal){
    C.revT+=dt;
    if(C.revT>0.72&&!C.screamed){
      C.screamed=true; sfx('screech',{vol:1}); sfx('roar',{vol:0.9});
      GAME.shake=11; C.white=0.32;
    }
    if(C.revT>2.65) l9F6StartBattle();
  }
}
function l9F6StartBattle(){
  const B=L9S, m=B.mother;
  if(!m||B.cine.stage!=='f6intro') return;
  l9EndCine();
  m.active=true; m.state='idle'; m.stateT=0; m.atkCd=1.4;
  player.x=L9_TOWER_SPAWN.x; player.y=42*32+16; player.facing=-Math.PI/2;
  B.banner='鬼 母'; B.bannerSub='一阶段 · 年轻女子 · 10000 血'; B.bannerT=3.4;
  l9Say('它不是绫音 · 边退边打，留意前摇',3.4);
  sfx('growl',{vol:0.9});
}
function l9DamageMother(n,target){
  const B=L9S, m=B.mother;
  if(!m||!m.active||m.dead||m.state==='transform') return false;
  if(m.state==='core'&&target!=='head'){
    l9Say('身体刀枪不入 · 等它低下头啃咬时打头颅',1.5);
    l9Pop('无效',m.x,m.y-90,'#c8c2ae',false); sfx('panclink',{vol:0.55});
    return false;
  }
  if(m.state==='core'&&!l9F6HeadDown(m)){
    l9Say('头颅还缩在里面 · 等它伸下来！',1.2);
    l9Pop('没打到',l9F6HeadPos(m).x,l9F6HeadPos(m).y-20,'#c8c2ae',false);
    return false;
  }
  let dmg=n;
  if(B.weapon==='scythe') dmg*=2;
  if(m.state==='core'&&target==='head') dmg*=2;
  m.hp=Math.max(0,m.hp-dmg); m.hitFlash=0.16;
  const p=l9F6HeadPos(m);
  spawnParticles(target==='head'?p.x:m.x,target==='head'?p.y:m.y-32,
    {n:9,cols:['#6e1616','#a52a2a','#e8e2dc'],spd:95,life:0.55,size:2,grav:170});
  sfx('bosshit',{vol:0.72});
  l9Pop('-'+dmg,target==='head'?p.x:m.x,(target==='head'?p.y:m.y-70)-18,'#ff8a76',false);
  if(m.hp<=0){ l9KillMother(); return true; }
  if(m.hp<=7000&&m.phase===1) l9F6Transform(2);
  else if(m.hp<=4000&&m.phase===2) l9F6Transform(3);
  return true;
}
function l9F6Transform(phase){
  const B=L9S, m=B.mother;
  m.phase=phase; B.f6Phase=phase;
  l9F6SetState(m,'transform'); m.active=false;
  B.f6Bloods=[]; B.f6Silks=[];
  B.iframe=Math.max(B.iframe,2.5);
  B.banner=phase===2?'鬼 母 · 二 阶 段':'鬼 母 · 三 阶 段';
  B.bannerSub=phase===2?'膨胀的蜘蛛躯体 · 倒置的头':'巨型蛛躯 · 虫茧与中央头颅'; B.bannerT=3.6;
  l9Say(phase===2?'它变了！蛛丝会减速，跳砸和放射蛛丝要躲开':'它在生出虫茧 · 别被固定在地图上！',3.4);
  GAME.shake=14; sfx('roar',{vol:1}); sfx('rumble',{vol:0.9});
  spawnParticles(m.x,m.y-45,{n:42,cols:['#6e1616','#3a2028','#c8b8a8'],spd:170,life:1,size:3,grav:130});
}
function l9KillMother(){
  const B=L9S, m=B.mother;
  if(!m||m.dead) return;
  m.hp=0; m.dead=true; m.active=false; m.state='dead'; m.stateT=0;
  B.f6Bloods=[]; B.f6Silks=[]; B.f6Webs=[]; B.f6Cocoons=[]; B.f6Spiders=[];
  B.f6StunT=0; B.f6BindT=0; B.f6PoisonCd=0; player.slowT=0;
  B.wound=0; B.woundT=0; B.woundSince=0; B.bleedN=0;
  B.banner='鬼 母 倒 下'; B.bannerSub='六层安静了下来'; B.bannerT=4;
  GAME.shake=16; sfx('splat',{vol:1}); sfx('roar',{vol:0.8});
  spawnParticles(m.x,m.y-50,{n:70,cols:['#6e1616','#8a2020','#e8e2dc','#3a2028'],spd:190,life:1.5,size:3,grav:190});
  B.stains.push({x:m.x,y:m.y,r:90,rot:0.4});
}
function l9F6Poison(){
  const B=L9S;
  if(B.f6PoisonCd>0||B.dead) return;
  B.f6PoisonCd=0.8; l9AddWound('silk');
}
function l9F6PointSeg(px,py,x0,y0,x1,y1){
  const dx=x1-x0, dy=y1-y0, dd=dx*dx+dy*dy;
  const t=dd?clamp(((px-x0)*dx+(py-y0)*dy)/dd,0,1):0;
  return dist(px,py,x0+dx*t,y0+dy*t);
}
function l9F6SpitSilk(ang,count,spread,speed){
  const B=L9S, m=B.mother, ox=m.x, oy=m.y-30;
  for(let i=0;i<count;i++){
    const a=ang+(count===1?0:(i/(count-1)-0.5)*spread);
    B.f6Silks.push({x:ox,y:oy,ang:a,speed,t:0,life:1.65,r:8});
  }
  sfx('hiss',{vol:0.75});
}
function l9F6RadialWebs(){
  const B=L9S, m=B.mother, n=56;
  for(let i=0;i<n;i++){
    const a=i/n*Math.PI*2+(Math.random()-0.5)*0.05, len=210+Math.random()*150;
    B.f6Webs.push({x0:m.x,y0:m.y-12,x1:m.x+Math.cos(a)*len,y1:m.y-12+Math.sin(a)*len,
      t:0,delay:0.9,life:5.2,width:10,poison:true,bind:0,seed:i});
  }
  GAME.shake=6; sfx('hiss',{vol:1});
}
function l9F6CardinalWebs(){
  const B=L9S, m=B.mother;
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2, len=760;
    B.f6Webs.push({x0:m.x,y0:m.y-10,x1:m.x+Math.cos(a)*len,y1:m.y-10+Math.sin(a)*len,
      t:0,delay:1.0,life:6.5,width:24,poison:true,bind:2,seed:i});
  }
  GAME.shake=9; sfx('hiss',{vol:1}); sfx('rumble',{vol:0.7});
}
function l9F6SpawnCocoons(){
  const B=L9S;
  for(let i=0;i<16&&B.f6Cocoons.length<L9_F6_COCOON_MAX;i++){
    let p=null;
    for(let k=0;k<60;k++){
      const x=(14+Math.random()*68)*32, y=(12+Math.random()*40)*32;
      if(dist(x,y,player.x,player.y)<100||dist(x,y,B.mother.x,B.mother.y)<80) continue;
      if(boxCollide({box:{w:14,h:10}},x,y)) continue;
      if(B.f6Cocoons.some(c=>dist(x,y,c.x,c.y)<44)) continue;
      p={x,y}; break;
    }
    if(!p) continue;
    B.f6Cocoons.push({...p,hp:20,maxHp:20,t:0,hitFlash:0,ph:Math.random()*6.28});
  }
  l9Say('虫茧孵出来了 · 30 秒后会有 1 血人形蜘蛛，提前打破它们',3.2);
  sfx('crawl',{vol:0.9});
}
function l9DamageCocoon(c,n){
  const B=L9S, i=B.f6Cocoons.indexOf(c);
  if(i<0) return;
  c.hp-=n; c.hitFlash=0.16;
  spawnParticles(c.x,c.y-10,{n:5,cols:['#d8c8b8','#7a6a62','#6e1616'],spd:55,life:0.4,size:2,grav:140});
  if(c.hp<=0) l9KillCocoon(i);
}
function l9KillCocoon(i){
  const B=L9S, c=B.f6Cocoons[i];
  if(!c) return;
  B.f6Cocoons.splice(i,1);
  spawnParticles(c.x,c.y-8,{n:12,cols:['#d8c8b8','#7a6a62','#4a2028'],spd:75,life:0.55,size:2,grav:150});
  sfx('splat',{vol:0.45});
}
function l9KillSpider(s){
  const B=L9S, i=B.f6Spiders.indexOf(s);
  if(i<0) return;
  B.f6Spiders.splice(i,1);
  spawnParticles(s.x,s.y-8,{n:7,cols:['#6e1616','#c8b8a8','#3a2028'],spd:65,life:0.4,size:2,grav:140});
  sfx('splat',{vol:0.35});
}
function l9F6MeleeHit(w){
  const B=L9S, m=B.mother, cx=player.x, cy=player.y-14;
  if(!m||m.dead) return false;
  let hit=false;
  for(let i=B.f6Spiders.length-1;i>=0;i--){
    const s=B.f6Spiders[i], d=dist(cx,cy,s.x,s.y-8);
    if(d>w.range+8) continue;
    if(Math.abs(angDiff(Math.atan2(s.y-8-cy,s.x-cx),player.facing))>w.arc+0.25) continue;
    if(!l9LineClear(cx,cy,s.x,s.y-8)) continue;
    l9KillSpider(s); hit=true;
  }
  for(let i=B.f6Cocoons.length-1;i>=0;i--){
    const c=B.f6Cocoons[i], d=dist(cx,cy,c.x,c.y-10);
    if(d>w.range+14) continue;
    if(Math.abs(angDiff(Math.atan2(c.y-10-cy,c.x-cx),player.facing))>w.arc+0.25) continue;
    if(!l9LineClear(cx,cy,c.x,c.y-10)) continue;
    l9DamageCocoon(c,w.dmg); hit=true;
  }
  if(!m.active||m.state==='transform') return hit;
  if(m.state==='core'){
    const h=l9F6HeadPos(m), hd=dist(cx,cy,h.x,h.y);
    if(l9F6HeadDown(m)&&hd<w.range+30&&Math.abs(angDiff(Math.atan2(h.y-cy,h.x-cx),player.facing))<w.arc+0.25&&
      l9LineClear(cx,cy,h.x,h.y)) hit=l9DamageMother(w.dmg,'head')||hit;
    else if(hd<w.range+95&&Math.abs(angDiff(Math.atan2(m.y-30-cy,m.x-cx),player.facing))<w.arc+0.3)
      l9DamageMother(w.dmg,'body');
  }else{
    const r=l9F6BodyR(m), d=dist(cx,cy,m.x,m.y-30);
    if(d<w.range+r&&Math.abs(angDiff(Math.atan2(m.y-30-cy,m.x-cx),player.facing))<w.arc+r/Math.max(25,d)&&l9LineClear(cx,cy,m.x,m.y-30))
      hit=l9DamageMother(w.dmg,'body')||hit;
  }
  return hit;
}
function l9F6ShotTarget(px,py){
  const B=L9S, m=B.mother;
  if(!m||m.dead) return null;
  for(const s of B.f6Spiders) if(dist(px,py,s.x,s.y-8)<10) return {kind:'f6spider',o:s};
  for(const c of B.f6Cocoons) if(dist(px,py,c.x,c.y-10)<15) return {kind:'f6cocoon',o:c};
  if(!m.active||m.state==='transform') return null;
  if(m.state==='core'){
    const h=l9F6HeadPos(m);
    if(l9F6HeadDown(m)&&dist(px,py,h.x,h.y)<29) return {kind:'f6mother',target:'head'};
    if(dist(px,py,m.x,m.y-40)<82) return {kind:'f6mother',target:'body'};
  }else{
    const h=l9F6HeadPos(m);
    if(dist(px,py,h.x,h.y)<24||dist(px,py,m.x,m.y-30)<l9F6BodyR(m)+4) return {kind:'f6mother',target:'body'};
    if(m.phase<3&&dist(px,py,m.x,m.y-43)<18) return {kind:'f6mother',target:'body'};
  }
  return null;
}
function l9F6HammerHit(cx,cy,radius,dmg){
  const B=L9S, m=B.mother;
  if(!m||m.dead) return 0;
  let hit=0;
  for(let i=B.f6Spiders.length-1;i>=0;i--) if(dist(cx,cy,B.f6Spiders[i].x,B.f6Spiders[i].y-8)<radius+8){ l9KillSpider(B.f6Spiders[i]); hit++; }
  for(let i=B.f6Cocoons.length-1;i>=0;i--) if(dist(cx,cy,B.f6Cocoons[i].x,B.f6Cocoons[i].y-10)<radius+14){ l9DamageCocoon(B.f6Cocoons[i],dmg); hit++; }
  if(!m.active||m.state==='transform') return hit;
  if(m.state==='core'){
    const h=l9F6HeadPos(m);
    if(l9F6HeadDown(m)&&dist(cx,cy,h.x,h.y)<radius+30){ l9DamageMother(dmg,'head'); hit++; }
    else if(dist(cx,cy,m.x,m.y-40)<radius+82) l9DamageMother(dmg,'body');
  }else if(dist(cx,cy,m.x,m.y-30)<radius+l9F6BodyR(m)){ l9DamageMother(dmg,'body'); hit++; }
  return hit;
}
function l9F6UpdateAdds(dt){
  const B=L9S, m=B.mother;
  if(B.f6PoisonCd>0) B.f6PoisonCd-=dt;
  for(let i=B.f6Bloods.length-1;i>=0;i--){
    const b=B.f6Bloods[i]; b.t+=dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.z+=b.vz*dt;
    if(!b.hostile) b.vz-=260*dt;
    if(b.hostile&&dist(b.x,b.y-b.z,player.x,player.y-14)<17){ l9Hurt(false); B.f6Bloods.splice(i,1); continue; }
    if(b.z<=0&&!b.hostile){
      if(Math.random()<0.16&&B.stains.length<90) B.stains.push({x:b.x,y:b.y,r:5+Math.random()*7,rot:Math.random()});
      B.f6Bloods.splice(i,1);
    }else if(b.t>b.life) B.f6Bloods.splice(i,1);
  }
  for(let i=B.f6Silks.length-1;i>=0;i--){
    const s=B.f6Silks[i]; s.t+=dt;
    s.x+=Math.cos(s.ang)*s.speed*dt; s.y+=Math.sin(s.ang)*s.speed*dt;
    if(s.t>=s.life||isSolidTile((s.x/32)|0,(s.y/32)|0)){ B.f6Silks.splice(i,1); continue; }
    if(dist(s.x,s.y,player.x,player.y-10)<s.r+10){ l9Hurt(false); player.slowT=L9_ROACH_SLOW; B.f6Silks.splice(i,1); }
  }
  for(let i=B.f6Webs.length-1;i>=0;i--){
    const w=B.f6Webs[i]; w.t+=dt;
    if(w.t>=w.life){ B.f6Webs.splice(i,1); continue; }
    if(w.t<w.delay) continue;
    if(l9F6PointSeg(player.x,player.y-10,w.x0,w.y0,w.x1,w.y1)<w.width+8){
      if(w.hit) continue;
      w.hit=true;
      if(w.poison) l9F6Poison();
      if(w.bind>0){ B.f6BindT=Math.max(B.f6BindT,w.bind); l9Pop('束缚 '+w.bind+'s',player.x,player.y-42,'#c9b6e8',true); }
    }
  }
  for(let i=B.f6Cocoons.length-1;i>=0;i--){
    const c=B.f6Cocoons[i]; c.t+=dt; c.hitFlash=Math.max(0,c.hitFlash-dt);
    if(c.t<L9_F6_COCOON_TIME||B.f6Spiders.length>=L9_F6_SPIDER_MAX) continue;
    B.f6Cocoons.splice(i,1);
    const p=l9FreeSpot(c.x,c.y,12);
    B.f6Spiders.push({x:p.x,y:p.y,hp:L9_F6_SPIDER_HP,box:{w:12,h:8},facing:0,animT:Math.random()*3,
      biteCd:0.6,moving:false,ph:Math.random()*6.28});
    spawnParticles(c.x,c.y-8,{n:9,cols:['#d8c8b8','#6e1616'],spd:55,life:0.5,size:2,grav:120});
  }
  for(let i=B.f6Spiders.length-1;i>=0;i--){
    const s=B.f6Spiders[i]; s.animT+=dt; s.biteCd-=dt;
    if(GAME.state!=='PLAY'||l9Busy()||B.dead) continue;
    if(s.biteCd<=0&&dist(s.x,s.y,player.x,player.y)<19){ l9Hurt(false); s.biteCd=1; continue; }
    const tx=clamp((s.x/32)|0,0,MW-1), ty=clamp((s.y/32)|0,0,MH-1), n=l9FlowNext(tx,ty);
    const px=n?n[0]*32+16:player.x, py=n?n[1]*32+16:player.y;
    s.facing=Math.atan2(py-s.y,px-s.x);
    if(dist(s.x,s.y,px,py)>3){ moveWithCollision(s,Math.cos(s.facing)*108*dt,Math.sin(s.facing)*108*dt); s.moving=true; }
    else s.moving=false;
  }
  if(m&&!m.dead&&m.active&&m.phase===1){
    m.dripT-=dt;
    if(m.dripT<=0){
      m.dripT=0.11;
      B.f6Bloods.push({x:m.x+(Math.random()-0.5)*22,y:m.y-26,z:20+Math.random()*14,
        vx:(Math.random()-0.5)*16,vy:(Math.random()-0.5)*8,vz:-10-Math.random()*15,t:0,life:1.6});
    }
  }
}
function l9F6Update(dt){
  const B=L9S, m=B.mother;
  if(!m) return;
  B.f6StunT=Math.max(0,B.f6StunT-dt); B.f6BindT=Math.max(0,B.f6BindT-dt);
  l9F6UpdateAdds(dt);
  if(m.dead){
    m.stateT+=dt;
    if(m.stateT>3.4&&!B.cine&&GAME.state==='PLAY') l9Go('f6win');
    return;
  }
  if(m.state==='transform'){
    m.stateT+=dt;
    if(m.stateT>2.25){ m.active=true; l9F6SetState(m,'idle'); m.atkCd=1.25; }
    return;
  }
  if(!m.active||GAME.state!=='PLAY'||l9Busy()) return;
  m.hitFlash=Math.max(0,m.hitFlash-dt); m.babyBite=Math.max(0,m.babyBite-dt);
  m.atkCd-=dt; m.babyCd-=dt; m.stateT+=dt;
  m.facing=Math.atan2(player.y-m.y,player.x-m.x);
  const pd=dist(m.x,m.y,player.x,player.y);
  if(m.babyCd<=0&&m.phase<3&&pd<62){
    l9Hurt(false); m.babyCd=1.25; m.babyBite=0.38;
    spawnParticles(player.x,player.y-18,{n:6,cols:['#8a1a1a','#c8b8a8'],spd:55,life:0.4,size:2});
  }
  if(m.state==='idle'){
    const pref=m.phase===1?175:m.phase===2?205:225;
    if(pd>pref){
      const tx=(m.x/32)|0, ty=(m.y/32)|0, n=l9FlowNext(tx,ty);
      const px=n?n[0]*32+16:player.x, py=n?n[1]*32+16:player.y;
      const a=Math.atan2(py-m.y,px-m.x), sp=m.phase===1?30:m.phase===2?38:52;
      moveWithCollision(m,Math.cos(a)*sp*dt,Math.sin(a)*sp*dt); m.moving=true;
    }
    if(m.atkCd<=0){
      if(m.phase===1&&pd<360) l9F6SetState(m,pd<L9_F6_CLAW_RANGE&&Math.random()<0.58?'claw':'throw');
      else if(m.phase===2&&pd<390){
        const r=Math.random(); l9F6SetState(m,r<0.38?'jump':r<0.72?'spit':'burst');
      }else if(m.phase===3&&pd<430){
        const s=L9_F6_ATTACKS[B.f6AttackIdx++%L9_F6_ATTACKS.length]; l9F6SetState(m,s);
        if(s==='jump'){ m.targetX=player.x; m.targetY=player.y; }
      }
    }
    return;
  }
  if(m.state==='claw'){
    if(m.stateT>0.62&&!m.stateDid){
      m.stateDid=true; sfx('slash',{vol:0.9}); GAME.shake=5;
      const a=Math.atan2(player.y-m.y,player.x-m.x);
      if(pd<L9_F6_CLAW_RANGE&&Math.abs(angDiff(a,m.facing))<1.0&&l9LineClear(m.x,m.y-20,player.x,player.y-12)) l9Hurt(false);
    }
    if(m.stateT>1.22){ l9F6SetState(m,'idle'); m.atkCd=1.05; }
  }else if(m.state==='throw'){
    if(m.stateT>0.55&&!m.stateDid){
      m.stateDid=true;
      for(let i=-1;i<=1;i++) B.f6Bloods.push({x:m.x+Math.cos(m.facing)*18,y:m.y-18+Math.sin(m.facing)*12,z:0,
        vx:Math.cos(m.facing+i*0.13)*182,vy:Math.sin(m.facing+i*0.13)*182,vz:0,t:0,life:1.7,hostile:true});
      sfx('polewhoosh',{vol:0.8});
    }
    if(m.stateT>1.0){ l9F6SetState(m,'idle'); m.atkCd=1.15; }
  }else if(m.state==='spit'){
    if(m.stateT>0.65&&!m.stateDid){ m.stateDid=true; l9F6SpitSilk(m.facing,3,0.34,205); }
    if(m.stateT>1.12){ l9F6SetState(m,'idle'); m.atkCd=1.35; }
  }else if(m.state==='jump'){
    if(m.stateT>0.86&&!m.stateDid){
      m.stateDid=true;
      const land=l9F6Landing(m,m.targetX,m.targetY);
      m.x=land.x; m.y=land.y; GAME.shake=12; sfx('slam',{vol:1});
      spawnParticles(m.x,m.y,{n:30,cols:['#6e1616','#c8b8a8','#5a4a48'],spd:150,life:0.7,size:3,grav:190});
      if(dist(m.x,m.y,player.x,player.y)<112) l9Hurt(false);
    }
    if(m.stateT>1.72){ l9F6SetState(m,'idle'); m.atkCd=1.55; }
  }else if(m.state==='burst'){
    if(m.stateT>0.95&&!m.stateDid){ m.stateDid=true; l9F6RadialWebs(); }
    if(m.stateT>1.62){ l9F6SetState(m,'idle'); m.atkCd=2.05; }
  }else if(m.state==='rush'){
    if(m.stateT<0.72) return;
    if(!m.stateDid){ m.stateDid=true; m.retargetT=0; sfx('rumble',{vol:0.8}); }
    m.retargetT-=dt;
    if(m.retargetT<=0){
      m.retargetT=0.28;
      const a=Math.random()*6.283, r=30+Math.random()*95;
      m.targetX=clamp(player.x+Math.cos(a)*r,(L9_ARENA.x0+2)*32,(L9_ARENA.x1-2)*32);
      m.targetY=clamp(player.y+Math.sin(a)*r,(L9_ARENA.y0+2)*32,(L9_ARENA.y1-2)*32);
    }
    const a=Math.atan2(m.targetY-m.y,m.targetX-m.x);
    moveWithCollision(m,Math.cos(a)*350*dt,Math.sin(a)*350*dt); m.moving=true;
    if(Math.random()<0.45) spawnParticles(m.x,m.y-15,{n:1,cols:['#6e1616','#3a2028'],spd:30,life:0.35,size:3});
    const touching=dist(m.x,m.y,player.x,player.y)<62;
    if(touching&&!m.rushTouch){ l9Hurt(false); B.f6StunT=1; l9Pop('眩晕 1s',player.x,player.y-44,'#7ec8e8',true); }
    m.rushTouch=touching;
    if(m.stateT>5.72){ l9F6SetState(m,'idle'); m.atkCd=1.9; }
  }else if(m.state==='web'){
    if(m.stateT>0.9&&!m.stateDid){ m.stateDid=true; l9F6CardinalWebs(); }
    if(m.stateT>1.38){ l9F6SetState(m,'idle'); m.atkCd=2.1; }
  }else if(m.state==='cocoon'){
    if(m.stateT>0.78&&!m.stateDid){ m.stateDid=true; l9F6SpawnCocoons(); }
    if(m.stateT>1.3){ l9F6SetState(m,'idle'); m.atkCd=2.7; }
  }else if(m.state==='sweep'){
    if(m.stateT>0.7&&!m.stateDid){
      m.stateDid=true; sfx('slash',{vol:1}); GAME.shake=7;
      const a=Math.atan2(player.y-m.y,player.x-m.x);
      if(pd<165&&Math.abs(angDiff(a,m.facing))<1.42) l9Hurt(false);
    }
    if(m.stateT>1.28){ l9F6SetState(m,'idle'); m.atkCd=1.35; }
  }else if(m.state==='coreMove'){
    const cx=48*32+16, cy=31*32+16, d=dist(m.x,m.y,cx,cy), a=Math.atan2(cy-m.y,cx-m.x);
    if(d>5) moveWithCollision(m,Math.cos(a)*145*dt,Math.sin(a)*145*dt);
    if(d<=5||m.stateT>2.2){
      const land=l9F6Landing(m,cx,cy);
      m.x=land.x; m.y=land.y; l9F6SetState(m,'core'); l9Say('等头颅伸下来 · 身体打不动',2.8);
    }
  }else if(m.state==='core'){
    const cycle=Math.floor(m.stateT/1.65), p=m.stateT%1.65, side=cycle%2===0?-1:1;
    if(p>0.52&&!m['claw'+cycle]){
      m['claw'+cycle]=true;
      if(player.x>m.x-145&&player.x<m.x+145&&player.y>m.y-40&&player.y<m.y+178&&
        (side<0?player.x<m.x-12:player.x>m.x+12)) l9Hurt(false);
    }
    const mouthWindow=Math.floor(m.stateT/4);
    if(mouthWindow>0&&mouthWindow%3===0&&l9F6HeadDown(m)&&!m['bite'+mouthWindow]){
      m['bite'+mouthWindow]=true;
      if(Math.abs(player.x-m.x)<64&&player.y>m.y+30&&player.y<m.y+142) l9Hurt(false);
    }
    if(m.stateT>L9_F6_CORE_TIME){ l9F6SetState(m,'idle'); m.atkCd=1.8; }
  }
}


/* ---------- 六层美术 ---------- */
function l9F6Hand(x,y,a,s,foot){
  ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.scale(s,s);
  P(ctx,-13,-4,25,8,'#8d7770'); P(ctx,-11,-4,21,2,'#c0a094');
  P(ctx,8,-6,10,5,'#b08a7e'); P(ctx,9,-9,3,7,'#c09a8c');
  P(ctx,12,-7,3,9,'#c09a8c'); P(ctx,15,-5,3,8,'#a98478');
  if(foot){ P(ctx,12,-4,15,9,'#9a7c70'); P(ctx,23,-2,5,6,'#c09a8c'); }
  ctx.restore();
}
function l9F6Baby(x,y,s,opt){
  const o=opt||{};
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  if(o.bite) ctx.rotate(Math.sin(GAME.time*30)*0.12);
  P(ctx,-6,-10,12,17,'#b8a096'); P(ctx,-5,-9,10,3,'#d0b4a6');
  P(ctx,-8,-2,16,11,'#a98d84');
  ctx.fillStyle='#d8c0b2'; ctx.beginPath(); ctx.arc(0,-15,8,0,6.283); ctx.fill();
  P(ctx,-6,-19,12,5,'#6a4a44'); P(ctx,-7,-16,2,5,'#6a4a44'); P(ctx,5,-16,2,5,'#6a4a44');
  P(ctx,-4,-16,2,2,'#8a1018'); P(ctx,3,-16,2,2,'#8a1018');
  P(ctx,-3,-11,7,4,'#4a1018'); P(ctx,-2,-10,5,2,'#d8c0b2');
  P(ctx,-10,3,4,10,'#a98d84'); P(ctx,7,3,4,10,'#a98d84');
  P(ctx,-10,11,5,4,'#c0a094'); P(ctx,6,11,5,4,'#c0a094');
  ctx.restore();
}
function l9DrawMother(m,opt){
  const o=opt||{}, B=L9S;
  if(!m) return;
  const scale=o.scale||1;
  ctx.save(); ctx.translate(Math.round(o.x===undefined?m.x:o.x),Math.round(o.y===undefined?m.y:o.y));
  ctx.scale(scale*(o.turn===undefined?1:Math.max(0.04,o.turn)),scale);
  if(m.dead){ ctx.rotate(0.35); ctx.globalAlpha=0.85; }
  if(m.state==='transform'){
    const k=clamp(m.stateT/2.25,0,1);
    ctx.scale(0.8+Math.sin(k*Math.PI)*0.55+k*0.3,0.8+Math.sin(k*Math.PI)*0.4+k*0.25);
  }
  const t=GAME.time;
  if(m.phase===1){
    const step=m.moving?Math.sin(t*7)*2:0;
    P(ctx,-13,-18+step,9,19,'#a88d80'); P(ctx,5,-18-step,9,19,'#a88d80');
    P(ctx,-16,-3+step,13,5,'#c0a094'); P(ctx,5,-3-step,13,5,'#c0a094');
    ctx.fillStyle='#422d35'; ctx.beginPath(); ctx.moveTo(-16,-47); ctx.lineTo(15,-47); ctx.lineTo(22,-11); ctx.lineTo(-22,-11); ctx.closePath(); ctx.fill();
    P(ctx,-17,-43,34,6,'#5e3a42'); P(ctx,-13,-34,26,3,'#2e222b');
    l9F6Hand(-17,-39,-0.55,0.85); l9F6Hand(17,-39,0.55,0.85);
    if(!o.back){
      ctx.fillStyle='#9b7b70'; ctx.beginPath(); ctx.ellipse(0,-27,19,22,0,0,6.283); ctx.fill();
      ctx.fillStyle='#6e1616'; ctx.beginPath(); ctx.ellipse(2,-26,9,12,0,0,6.283); ctx.fill();
      ctx.fillStyle='#3a0d14'; ctx.beginPath(); ctx.ellipse(2,-25,6,9,0,0,6.283); ctx.fill();
      l9F6Baby(2,-23,0.78,{bite:m.babyBite>0});
    }
    ctx.fillStyle='#c0a094'; ctx.beginPath(); ctx.ellipse(0,-59,13,16,0,0,6.283); ctx.fill();
    ctx.fillStyle='#18151c'; ctx.beginPath(); ctx.ellipse(0,-62,17,19,0,0,6.283); ctx.fill();
    P(ctx,-16,-67,5,29,'#18151c'); P(ctx,11,-67,5,29,'#18151c');
    if(o.back){
      P(ctx,-13,-68,26,28,'#201b22'); P(ctx,-9,-71,18,5,'#111016');
      P(ctx,-8,-48,16,3,'#30232c');
    }else{
      P(ctx,-10,-63,7,7,'#d0b4a6'); P(ctx,3,-63,7,7,'#d0b4a6');
      P(ctx,-8,-61,3,2,'#8a1018'); P(ctx,5,-61,3,2,'#8a1018');
      P(ctx,-5,-56,10,3,'#6e3a3a');
      const open=o.scream?12:8;
      ctx.fillStyle='#350b12'; ctx.beginPath(); ctx.ellipse(0,-49,9,open,0,0,6.283); ctx.fill();
      P(ctx,-8,-51,3,5,'#d8c0b2'); P(ctx,5,-51,3,5,'#d8c0b2');
      ctx.fillStyle='#a52a3a'; ctx.beginPath(); ctx.ellipse(1,-46,4,o.scream?8:5,0.1,0,6.283); ctx.fill();
      if(o.scream){ P(ctx,-1,-39,4,13,'#a52a3a'); P(ctx,0,-38,2,11,'#d05a68'); }
    }
  }else{
    const big=m.phase===3?1.34:1, r=(m.phase===3?76:59)*big;
    ctx.scale(big,big);
    const limbs=m.phase===3?12:8;
    for(let i=0;i<limbs;i++){
      const a=i/limbs*6.283+0.18, wob=Math.sin(t*2.2+i)*0.06;
      const x=Math.cos(a)*r*0.72, y=-45+Math.sin(a)*r*0.52;
      const ex=Math.cos(a+wob)*(r+30), ey=-45+Math.sin(a+wob)*(r+23);
      ctx.strokeStyle='#66504d'; ctx.lineWidth=9; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(ex,ey); ctx.stroke();
      ctx.strokeStyle='#9b7b70'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x,y-1); ctx.lineTo(ex,ey-1); ctx.stroke();
      l9F6Hand(ex,ey,a+Math.PI/2,0.82,i%3===0);
    }
    ctx.fillStyle='#49333a'; ctx.beginPath(); ctx.ellipse(0,-48,r,r*0.78,0,0,6.283); ctx.fill();
    ctx.fillStyle='#6e4950'; ctx.beginPath(); ctx.ellipse(-6,-54,r*0.84,r*0.62,0,0,6.283); ctx.fill();
    ctx.fillStyle='#7e5657'; ctx.beginPath(); ctx.ellipse(-15,-65,r*0.54,r*0.34,-0.2,0,6.283); ctx.fill();
    for(let i=0;i<16;i++){
      const a=i*2.39, rr=r*(0.25+(i%5)*0.12);
      ctx.fillStyle=i%3===0?'#9b6a62':'#583b43';
      ctx.beginPath(); ctx.ellipse(Math.cos(a)*rr,-48+Math.sin(a)*rr*0.65,5+(i%3)*2,3+(i%2)*2,a,0,6.283); ctx.fill();
    }
    if(m.state!=='core'&&m.state!=='coreMove'){
      ctx.save(); ctx.translate(0,-99); ctx.rotate(Math.PI);
      ctx.fillStyle='#b89a8e'; ctx.beginPath(); ctx.ellipse(0,-13,16,20,0,0,6.283); ctx.fill();
      ctx.fillStyle='#17141b'; ctx.beginPath(); ctx.ellipse(0,-17,21,18,0,0,6.283); ctx.fill();
      P(ctx,-18,-24,7,25,'#17141b'); P(ctx,11,-24,7,25,'#17141b');
      P(ctx,-11,-15,5,3,'#8a1018'); P(ctx,6,-15,5,3,'#8a1018');
      ctx.fillStyle='#350b12'; ctx.beginPath(); ctx.ellipse(0,-3,12,10,0,0,6.283); ctx.fill();
      P(ctx,-10,-5,4,6,'#d8c0b2'); P(ctx,6,-5,4,6,'#d8c0b2');
      P(ctx,-3,1,7,12,'#a52a3a');
      ctx.restore();
      l9F6Baby(0,-119,1.05,{bite:m.babyBite>0});
    }
    if(m.phase===3){
      for(let i=0;i<10;i++){
        const a=i*2.17, x=Math.cos(a)*r*0.7, y=-48+Math.sin(a)*r*0.53;
        l9F6Baby(x,y-10,0.48+(i%3)*0.07,{bite:i===0&&m.babyBite>0});
      }
    }
  }
  if(m.hitFlash>0){
    ctx.globalAlpha=m.hitFlash*2.2; ctx.fillStyle='#fff0dc';
    ctx.beginPath(); ctx.ellipse(0,m.phase===1?-35:-55,m.phase===1?23:m.phase===2?58:78,m.phase===1?38:48,0,0,6.283); ctx.fill();
  }
  ctx.restore();
}
function l9F6Ground(){
  const B=L9S, m=B.mother;
  if(!m) return;
  if((m.state==='core'||m.state==='coreMove')&&!m.dead){
    ctx.save(); ctx.translate(m.x,m.y-35);
    ctx.fillStyle='#3b2933'; ctx.beginPath(); ctx.ellipse(0,0,340,245,0,0,6.283); ctx.fill();
    ctx.fillStyle='#583842'; ctx.beginPath(); ctx.ellipse(-30,-25,295,205,-0.08,0,6.283); ctx.fill();
    ctx.strokeStyle='#79505a'; ctx.lineWidth=5;
    for(let i=0;i<9;i++){
      const y=-145+i*36;
      ctx.beginPath(); ctx.moveTo(-245,y); ctx.quadraticCurveTo(0,y+32,245,y); ctx.stroke();
    }
    ctx.strokeStyle='#281d29'; ctx.lineWidth=3;
    for(let i=0;i<12;i++){
      const a=i*2.3;
      ctx.beginPath(); ctx.moveTo(Math.cos(a)*50,Math.sin(a)*35);
      ctx.quadraticCurveTo(Math.cos(a+0.4)*170,Math.sin(a+0.4)*120,Math.cos(a)*290,Math.sin(a)*200); ctx.stroke();
    }
    ctx.restore();
  }
  for(const w of B.f6Webs){
    const active=w.t>=w.delay, a=active?clamp(1-(w.t-w.delay)/(w.life-w.delay),0,1):0.28+0.15*Math.sin(GAME.time*9);
    ctx.save(); ctx.globalAlpha=a; ctx.strokeStyle=active?'#c8b8d8':'#887698'; ctx.lineWidth=w.width;
    ctx.beginPath(); ctx.moveTo(w.x0,w.y0); ctx.lineTo(w.x1,w.y1); ctx.stroke();
    ctx.globalAlpha=a*0.45; ctx.lineWidth=1;
    for(let i=1;i<10;i++){
      const k=i/10, x=lerp(w.x0,w.x1,k), y=lerp(w.y0,w.y1,k);
      ctx.beginPath(); ctx.moveTo(x-8,y-8); ctx.lineTo(x+8,y+8); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.globalAlpha=1;
}
function l9F6Telegraph(){
  const B=L9S, m=B.mother;
  if(!m||m.dead||!m.active) return;
  const s=m.state, t=m.stateT, a=0.2+0.16*Math.sin(GAME.time*11);
  ctx.save(); ctx.lineWidth=2; ctx.strokeStyle='#ff6a62'; ctx.fillStyle='rgba(190,30,40,'+a+')';
  if(s==='claw'||s==='sweep'){
    const r=s==='claw'?L9_F6_CLAW_RANGE:165, arc=s==='claw'?1.0:1.42;
    ctx.beginPath(); ctx.moveTo(m.x,m.y-12); ctx.arc(m.x,m.y-12,r,m.facing-arc,m.facing+arc); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(m.x,m.y-12,r,m.facing-arc,m.facing+arc); ctx.stroke();
    for(let i=-2;i<=2;i++){
      const aa=m.facing+i*arc/2;
      ctx.beginPath(); ctx.moveTo(m.x+Math.cos(aa)*30,m.y-12+Math.sin(aa)*30);
      ctx.lineTo(m.x+Math.cos(aa)*r,m.y-12+Math.sin(aa)*r); ctx.stroke();
    }
  }else if(s==='throw'||s==='spit'){
    ctx.beginPath(); ctx.moveTo(m.x,m.y-25); ctx.arc(m.x,m.y-25,s==='throw'?330:280,m.facing-0.24,m.facing+0.24); ctx.closePath(); ctx.fill(); ctx.stroke();
  }else if(s==='jump'){
    const k=clamp(t/0.86,0,1);
    ctx.beginPath(); ctx.ellipse(m.targetX,m.targetY,112*k,65*k,0,0,6.283); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(m.targetX,m.targetY,72*k,42*k,0,0,6.283); ctx.stroke();
  }else if(s==='burst'){
    const r=200+clamp(t/0.95,0,1)*160;
    ctx.beginPath(); ctx.arc(m.x,m.y-12,r,0,6.283); ctx.fill(); ctx.stroke();
  }else if(s==='rush'){
    ctx.beginPath(); ctx.moveTo(m.x,m.y-15); ctx.lineTo(m.targetX,m.targetY); ctx.stroke();
    ctx.beginPath(); ctx.arc(m.targetX,m.targetY,52,0,6.283); ctx.stroke();
  }else if(s==='web'||s==='cocoon'){
    ctx.beginPath(); ctx.arc(m.x,m.y-20,s==='web'?110:150,t*3,t*3+5.4); ctx.stroke();
  }else if(s==='core'){
    const cycle=Math.floor(t/1.65), p=t%1.65, side=cycle%2===0?-1:1;
    if(p<0.52){
      ctx.fillStyle='rgba(190,30,40,'+(0.16+0.25*p/0.52)+')';
      ctx.fillRect(side<0?m.x-145:m.x+12,m.y-40,133,218); ctx.strokeRect(side<0?m.x-145:m.x+12,m.y-40,133,218);
    }
    if(l9F6HeadDown(m)){
      const h=l9F6HeadPos(m); ctx.beginPath(); ctx.arc(h.x,h.y,34,0,6.283); ctx.stroke();
    }
  }
  ctx.restore(); ctx.globalAlpha=1;
}
function l9F6Screen(){
  const B=L9S, m=B.mother;
  if(!m||m.dead) return;
  const names={claw:'狂抓 · 退出红色扇区',throw:'血块 · 横向躲开',spit:'吐丝 · 左右闪避',jump:'跳砸 · 离开落点',
    burst:'放射蛛丝 · 找空隙穿过去',rush:'高速冲撞 · 保持移动',web:'四向巨网 · 离开蛛网路线',
    cocoon:'虫茧孵化 · 提前打破',sweep:'双肢横扫 · 退开',coreMove:'它正在回到中央 · 准备躲爪',
    core:'等头颅伸下再攻击 · 躲开两侧前爪'};
  const txt=names[m.state];
  if(txt&&B.bannerT<=0){
    ctx.font='bold 10px '+FONT; ctx.textAlign='center';
    ctx.fillStyle='rgba(8,8,12,0.72)'; ctx.fillText(txt,VW/2+1,VH-27);
    ctx.fillStyle=m.state==='core'||m.state==='coreMove'?'#ffb27a':'#ff8a76'; ctx.fillText(txt,VW/2,VH-28); ctx.textAlign='left';
  }
  if(B.f6StunT>0||B.f6BindT>0){
    ctx.font='bold 12px '+FONT; ctx.textAlign='center';
    ctx.fillStyle=B.f6StunT>0?'#7ec8e8':'#c9b6e8';
    ctx.fillText((B.f6StunT>0?'眩晕 ':'束缚 ')+Math.max(B.f6StunT,B.f6BindT).toFixed(1)+'s',VW/2,VH/2+42);
    ctx.textAlign='left';
  }
}
function l9F6IntroDraw(){
  const B=L9S, C=B.cine, m=B.mother;
  ctx.fillStyle='#07080c'; ctx.fillRect(0,0,VW,VH);
  if(C.st<2.05){
    const k=clamp(C.st/2.05,0,1), bob=Math.sin(C.st*11)*2;
    ctx.save(); ctx.translate(0,bob);
    ctx.fillStyle='#1b1d24'; ctx.beginPath(); ctx.moveTo(70,0); ctx.lineTo(570,0); ctx.lineTo(420,VH); ctx.lineTo(220,VH); ctx.closePath(); ctx.fill();
    for(let i=0;i<9;i++){
      const y=55+i*31, w=80+i*29;
      P(ctx,320-w,y,w*2,5,i%2?'#34343c':'#3e3c42');
      P(ctx,320-w,y+5,w*2,3,'#111219');
    }
    ctx.strokeStyle='#68616a'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.moveTo(105,20); ctx.lineTo(218,335); ctx.moveTo(535,20); ctx.lineTo(422,335); ctx.stroke();
    for(let i=0;i<6;i++){
      const y=60+i*49; P(ctx,115+i*18,y-15,3,45,'#4a454f'); P(ctx,525-i*18,y-15,3,45,'#4a454f');
    }
    l9F6Hand(204,333,-0.35,1.35); l9F6Hand(438,333,0.35,1.35);
    ctx.restore();
  }else{
    const scan=clamp((C.st-3)/2.4,0,1), yaw=Math.sin(scan*Math.PI)*0.32;
    const vx=320+yaw*260, vy=154;
    ctx.save(); ctx.translate(vx-320,0);
    ctx.fillStyle='#15161d'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(VW,0); ctx.lineTo(vx+135,vy); ctx.lineTo(vx-135,vy); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#25262d'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(vx-135,vy); ctx.lineTo(vx-205,VH); ctx.lineTo(0,VH); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#202128'; ctx.beginPath(); ctx.moveTo(VW,0); ctx.lineTo(vx+135,vy); ctx.lineTo(vx+205,VH); ctx.lineTo(VW,VH); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#2b2a30'; ctx.beginPath(); ctx.moveTo(vx-205,VH); ctx.lineTo(vx+205,VH); ctx.lineTo(vx+135,vy); ctx.lineTo(vx-135,vy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#383740'; ctx.lineWidth=1;
    for(let i=-5;i<=5;i++){ ctx.beginPath(); ctx.moveTo(vx+i*20,vy); ctx.lineTo(vx+i*88,VH); ctx.stroke(); }
    for(let i=1;i<7;i++){ const k=i/6, y=lerp(vy,VH,k*k); ctx.beginPath(); ctx.moveTo(vx-205*k,y); ctx.lineTo(vx+205*k,y); ctx.stroke(); }
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const x=side<0?25+i*47:568-i*47, y=72+i*21;
        P(ctx,x,y,34,49,'#0c111a'); P(ctx,x+3,y+3,28,41,'#1a2634');
        P(ctx,x+16,y+3,2,41,'#383e48'); P(ctx,x+3,y+23,28,2,'#383e48');
      }
      for(let i=0;i<4;i++){
        const x=side<0?18+i*36:560-i*36, y=226+i*25;
        P(ctx,x,y,38,17,'#46414a'); P(ctx,x+3,y-12,31,13,'#57505a');
        P(ctx,x+5,y-17,27,5,'#39353e'); P(ctx,x+2,y+17,3,13,'#302d36'); P(ctx,x+31,y+17,3,13,'#302d36');
      }
    }
    if(C.st<3.25){
      const open=clamp((C.st-2.05)/1.0,0,1), w=135*open;
      ctx.fillStyle='#302c31'; ctx.fillRect(vx-135,120,w,207); ctx.fillRect(vx+135-w,120,w,207);
      P(ctx,vx-135,120,5,207,'#67534a'); P(ctx,vx+130,120,5,207,'#67534a');
    }
    if(C.st>5.15&&m){
      const alpha=clamp((C.st-5.15)/0.5,0,1), approach=clamp((C.st-5.5)/1.2,0,1);
      ctx.globalAlpha=alpha;
      l9DrawMother(m,{x:320,y:298+approach*18,scale:1.7+approach*0.35,
        back:!C.reveal,scream:C.reveal&&C.revT>0.6,turn:C.reveal?clamp(C.revT/0.62,0,1):1});
      ctx.globalAlpha=1;
      if(C.reveal&&C.revT>0.7&&C.revT<1.5){
        ctx.strokeStyle='rgba(210,40,45,'+(0.5*(1.5-C.revT))+')'; ctx.lineWidth=2;
        for(let i=0;i<16;i++){
          const a=i/16*6.283; ctx.beginPath(); ctx.moveTo(320+Math.cos(a)*75,190+Math.sin(a)*65);
          ctx.lineTo(320+Math.cos(a)*115,190+Math.sin(a)*100); ctx.stroke();
        }
      }
    }
    if(C.st>3.1){
      const reach=C.reveal?0.2:clamp((C.st-5.6)/1.0,0,1);
      l9F6Hand(204,333+reach*24,-0.38,1.25); l9F6Hand(438,333+reach*24,0.38,1.25);
    }
    ctx.restore();
  }
  const g=ctx.createRadialGradient(VW/2,VH/2,VH*0.32,VW/2,VH/2,VH*0.9);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,0.72)');
  ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  ctx.font='9px '+FONT; ctx.fillStyle='#8a8494'; ctx.textAlign='center';
  if(C.st>4.7&&C.st<6.2) ctx.fillText('脚 步 声',VW/2,92);
  if(C.reveal&&C.revT>0.72) { ctx.font='bold 18px '+FONT; ctx.fillStyle='#e8dcc0'; ctx.fillText('啊——！',VW/2,104); }
  ctx.textAlign='left';
}
function l9F6WinDraw(){
  ctx.globalAlpha=0.68; ctx.fillStyle='#05060a'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  ctx.textAlign='center'; ctx.font='bold 25px '+FONT; ctx.fillStyle='#e8dcc0';
  ctx.fillText('鬼 母 已 被 击 败',VW/2,145);
  ctx.font='11px '+FONT; ctx.fillStyle='#9a8e9e'; ctx.fillText('六层 · 结束',VW/2,169);
  ctx.font='9px '+FONT; ctx.fillStyle='#6f6878'; ctx.fillText('绫音还在更高处……',VW/2,196);
  ctx.textAlign='left';
}

/* ==================== 主更新 ==================== */
function l9Reset(short){
  const B=L9S;
  B.short=!!short;
  B.ready=true;
  B.hp=3; B.hpMax=3; B.iframe=0; B.hatCd=0; B.hurtFlash=0; B.dead=false;
  B.atkCd=0; B.swing=null; B.muzzle=null; B.shots=[]; B.pops=[];
  B.zoms=[]; B.corpses=[]; B.stains=[]; B.gibs=[];
  B.kills=0; B.dogs=[]; B.dogDead=false; B.stairsOpen=false;
  B.hammerDrop=null;
  B.bones=0; B.boneFly=[]; B.boneLures=[];
  B.chargeT=0; B.hammerCd=0; B.smash=null;
  B.fat=null; B.fatDead=false; B.roaches=[]; B.mists=[]; B.sprayCd=0;
  B.wound=0; B.woundT=0; B.woundSince=0; B.bleedN=0; B.roachBiteCd=0; B.goo=[];
  B.hearts=[]; B.heartMonsters=[]; B.tents=[]; B.paras=[]; B.paraT=0; B.paraBiteCd=0;
  B.acidT=0; B.periT=0; B.periWarn=0; B.periActive=0; B.periDir=0; B.f4phase=1;
  B.f4Shards=[false,false,false]; B.f4Drops=[]; B.f4Slots=[false,false,false];
  B.nurses=[]; B.torchOn=false; B.torchBattery=L9_F5_TORCH_TIME; B.torchAng=-Math.PI/2; B.torchAim=false; B.torchRPeek=false;
  B.mother=null; B.f6Phase=1; B.f6Bloods=[]; B.f6Silks=[]; B.f6Webs=[]; B.f6Cocoons=[]; B.f6Spiders=[];
  B.f6StunT=0; B.f6BindT=0; B.f6PoisonCd=0; B.f6AttackIdx=0; B.f6WinT=0;
  B.talk=null; B.cine=null; B.flow=null; B.flowT=0;
  B.carHp=4; B.carDead=false; B.scorch=null; B.fireT=0;
  B.banner=''; B.bannerSub=''; B.bannerT=0; B.hintT=0; B.nearest=9999;
  B.qPeek=false; B.ePeek=false; B.fPeek=false;
  B.owned.scythe=!!SAVE.scythe; B.owned.hat=!!SAVE.hardhat;
  B.owned.hammer=!!SAVE.hammer;
  B.owned.shotgun=true; B.owned.machete=true;
  if(!short){
    B.equip.machete=true; B.equip.shotgun=true;
    B.equip.scythe=false; B.equip.hat=false; B.equip.hammer=false;
    B.weapon='machete';
  }else{
    const list=l9EquippedWeapons();
    B.weapon=B.equip[B.weapon]?B.weapon:(list[0]||null);
  }
  player.caught=false; player.torn=false; player.shield=false; player.shoeT=0; player.slowT=0;
  if(!short){
    B.plazaReached=false; B.towerEntered=false; B.f2Entered=false; B.f3Entered=false; B.f4Entered=false; B.f5Entered=false; B.f6Entered=false;
    B.floor=1; B.hammerTaken=false;
    B.owned.spray=false; B.spray=0;
    B.ammo=12; B.smsReply=false;
    B.area='city';
    l9BuildMap(); buildMapCanvas();
    setupRain(54,1.35,1.1);
    player.x=L9_LOT_SPAWN.x; player.y=L9_LOT_SPAWN.y;
    B.startPending=true;
  }else if(B.f6Entered){
    l9SetupFloor(6);
    B.ammo=Math.max(B.ammo,24);
    B.startPending=false;
    l9Say('回到六层 · 鬼母血量已重置 · 虫茧和蛛网已清空',3.2);
  }else if(B.f5Entered){
    l9SetupFloor(5);
    B.startPending=false;
    l9Say('回到五层入口 · 手电电量已充满',3);
  }else if(B.f4Entered){
    l9SetupFloor(4);
    B.ammo=Math.max(B.ammo,12);
    B.startPending=false;
    l9Say('回到四层入口 · 枪打暴露心脏 · 炸出的怪物碰到就死',3);
  }else if(B.f3Entered){
    l9SetupFloor(3);
    B.ammo=Math.max(B.ammo,10);
    if(B.owned.spray) B.spray=Math.max(B.spray,4);
    B.startPending=false;
    l9Say('回到三层入口 · 肥胖丧尸只能用枪打，按 F 喷杀虫剂',3);
  }else if(B.f2Entered){
    l9SetupFloor(2);
    B.ammo=Math.max(B.ammo,8);
    B.startPending=false;
    l9Say('回到二层入口 · 5 只丧尸狗，用骨头引开',2.8);
  }else if(B.towerEntered){
    l9SetupFloor(1);
    B.ammo=Math.max(B.ammo,8);
    B.startPending=false;
    l9Say('回到一层入口 · 清掉 50 只丧尸',2.6);
  }else if(B.plazaReached){
    B.area='city';
    l9BuildMap(); buildMapCanvas();
    setupRain(54,1.35,1.1);
    player.x=L9_PLZ_SPAWN.x; player.y=L9_PLZ_SPAWN.y;
    l9SpawnCityZombies();
    B.ammo=Math.max(B.ammo,8);
    B.startPending=false;
    l9Say('回到广场 · 用散弹枪打爆那辆车',2.6);
  }else{
    B.area='city';
    l9BuildMap(); buildMapCanvas();
    setupRain(54,1.35,1.1);
    player.x=L9_LOT_SPAWN.x; player.y=L9_LOT_SPAWN.y;
    B.startPending=true;
  }
  player.dir=1; player.facing=-Math.PI/2;
  cam.x=Math.round(clamp(player.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(player.y-VH/2,0,MH*32-VH));
}
function l9Update(dt){
  const B=L9S;
  if(!B.ready) return;
  if(B.floor===5) l9F5TorchUpdate(dt);
  if(B.startPending){
    B.startPending=false;
    l9StartLot();
    if(GAME.state!=='PLAY') return;
  }
  if(B.bannerT>0) B.bannerT=Math.max(0,B.bannerT-dt);
  if(B.atkCd>0) B.atkCd-=dt;
  if(B.sprayCd>0) B.sprayCd-=dt;
  if(B.iframe>0) B.iframe-=dt;
  if(B.hatCd>0) B.hatCd-=dt;
  if(B.hurtFlash>0) B.hurtFlash-=dt;
  B.hintT+=dt;
  if(B.swing){ B.swing.t+=dt; if(B.swing.t>=B.swing.life) B.swing=null; }
  if(B.muzzle){ B.muzzle.t+=dt; if(B.muzzle.t>=B.muzzle.life) B.muzzle=null; }
  for(let i=B.pops.length-1;i>=0;i--){
    const p=B.pops[i]; p.t+=dt; p.y-=dt*18;
    if(p.t>=p.life) B.pops.splice(i,1);
  }
  for(let i=B.shots.length-1;i>=0;i--){
    B.shots[i].t+=dt;
    if(B.shots[i].t>=B.shots[i].life) B.shots.splice(i,1);
  }
  if(B.carDead) B.fireT+=dt;
  if(B.hammerCd>0) B.hammerCd-=dt;
  if(B.smash){ B.smash.t+=dt; if(B.smash.t>=B.smash.life) B.smash=null; }
  if(B.hammerDrop) B.hammerDrop.t+=dt;
  l9BoneUpdate(dt);
  if(B.floor===3){
    l9FatUpdate(dt);
    l9RoachUpdate(dt);
    l9MistUpdate(dt);
    l9WoundUpdate(dt);
    l9F3Check();
  }
  if(B.floor===4) l9F4Update(dt);
  if(B.floor===6){
    l9F6Update(dt);
    if(!B.mother||!B.mother.dead) l9WoundUpdate(dt);
  }
  for(const it of items){
    if(it.type==='bone'&&!it.active&&it.respawnT>25) it.respawnT=25;
    if(B.floor===3&&it.type==='spray'&&!it.active&&it.respawnT>L9_SPRAY_RESPAWN) it.respawnT=L9_SPRAY_RESPAWN;
  }
  // 寻路场
  B.flowT-=dt;
  if(B.flowT<=0){ B.flowT=0.3; l9BuildFlow(); }
  B.nearest=9999;
  for(const z of B.zoms) l9ZombieUpdate(z,dt);
  l9DogUpdate(dt);
  // 狗的身体别让玩家穿过去
  if(!B.cine){
    for(const d of l9LiveDogs()){
      const dx=player.x-d.x, dy=player.y-d.y;
      if(Math.abs(dx)<24&&Math.abs(dy)<16){
        const px=24-Math.abs(dx), py=16-Math.abs(dy);
        if(px<py) moveWithCollision(player,(dx>=0?1:-1)*(px+1),0);
        else moveWithCollision(player,0,(dy>=0?1:-1)*(py+1));
      }
    }
  }
  if(!player.caught&&!B.dead&&!l9Busy()){
    if(B.floor!==5){
    // 骨锤蓄力：按住右键 0.8 秒蓄满，蓄满后松手也保持
    if(B.weapon==='hammer'&&B.owned.hammer){
      if(mouse.rdown) B.chargeT=Math.min(L9_HAMMER_CHARGE,B.chargeT+dt);
      else if(B.chargeT<L9_HAMMER_CHARGE) B.chargeT=Math.max(0,B.chargeT-dt*2.4);
      if(B.chargeT>=L9_HAMMER_CHARGE&&!B.chargeCue){ B.chargeCue=true; sfx('rumble',{vol:0.35}); }
      if(B.chargeT<L9_HAMMER_CHARGE) B.chargeCue=false;
    }else{ B.chargeT=0; B.chargeCue=false; }
    const q=!!keys['q'];
    if(q&&!B.qPeek) l9CycleWeapon();
    B.qPeek=q;
    const f=!!keys['f'];
    if(f&&!B.fPeek){
      if(B.floor===3){
        const mw=mWorld();
        l9SprayFire(Math.atan2(mw.y-(player.y-14),mw.x-player.x));
      }else if(B.floor===6) l9Say('六层没有骨头 · 左键攻击，Q 换武器',1.2);
      else l9ThrowBone();
    }
    B.fPeek=f;
    const e=!!keys['e'];
    if(e&&!B.ePeek) l9Interact();
    B.ePeek=e;
    if(mouse.down&&!l9PointerOnUI()) l9TryAttack();
    }
  }else{ B.chargeT=0; B.chargeCue=false; }
}
function l9PlayerClick(){
  const B=L9S;
  if(GAME.state!=='PLAY'||!B.ready||player.caught||l9Busy()) return false;
  if(l9PointerOnUI()) return false;
  if(B.floor!==5) l9TryAttack();
  return true;
}
function l9GoalDone(){
  const B=L9S;
  if(B.area==='city'){
    if(!B.plazaReached||!B.carDead||B.cine) return false;
    return dist(player.x,player.y,L9_LOBBY.x,L9_LOBBY.y)<52;
  }
  if(B.floor===5&&!B.cine&&!B.dead) return dist(player.x,player.y,L9_F5_STAIR.x,L9_F5_STAIR.y)<34;
  // 塔楼里楼梯口改成按 E 触发，见 l9Interact
  return false;
}
function l9OnGoalDone(){
  const B=L9S;
  if(B.cine) return;
  if(B.area==='city') l9StartEnter();
  else if(B.floor===5) l9StartStairs();
}
function l9Interact(){
  const B=L9S;
  if(B.floor===5) return;
  if(B.area!=='tower') return;
  if(B.hammerDrop&&dist(player.x,player.y,B.hammerDrop.x,B.hammerDrop.y)<44){ l9TakeHammer(); return; }
  if(l9StairPrompt()) l9StartStairs();
}

/* ==================== 叠加层 ==================== */
function l9Overlay(){
  const B=L9S;
  ctx.save();
  ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  l9DrawGoo();
  l9DrawMists();
  l9DogTelegraph();
  l9DrawBones();
  l9DrawSmash();
  if(B.floor===6) l9F6Telegraph();
  if(B.floor===4) l9DrawAcidBubbles();
  for(const tr of B.shots){
    const a=clamp(1-tr.t/tr.life,0,1);
    ctx.globalAlpha=a*0.9; ctx.strokeStyle='#ffe9b0'; ctx.lineWidth=1.3;
    ctx.beginPath(); ctx.moveTo(tr.x0,tr.y0); ctx.lineTo(tr.tx,tr.ty); ctx.stroke();
    ctx.globalAlpha=a*0.4; ctx.strokeStyle='#fff4d8'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(tr.x0,tr.y0); ctx.lineTo(tr.tx,tr.ty); ctx.stroke();
    ctx.globalAlpha=1;
  }
  if(B.swing){
    const sl=B.swing, a=1-sl.t/sl.life;
    const rr=sl.kind==='hammer'?62:(sl.kind==='scythe'?58:52);
    ctx.globalAlpha=a*0.9; ctx.strokeStyle='#ffffff'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.arc(player.x,player.y-12,rr,sl.ang-0.55,sl.ang+0.55); ctx.stroke();
    ctx.globalAlpha=a*0.55;
    ctx.strokeStyle=sl.kind==='scythe'?'#ff8a76':(sl.kind==='hammer'?'#efe9d8':'#ffe27a');
    ctx.lineWidth=sl.kind==='hammer'?10:8;
    ctx.beginPath(); ctx.arc(player.x,player.y-12,rr-6,sl.ang-0.45,sl.ang+0.45); ctx.stroke();
    ctx.globalAlpha=1;
  }
  if(B.muzzle){
    ctx.globalAlpha=1-B.muzzle.t/B.muzzle.life;
    ctx.fillStyle='#ffe9b0';
    ctx.beginPath(); ctx.arc(B.muzzle.x,B.muzzle.y,7,0,6.283); ctx.fill();
    ctx.globalAlpha=1;
  }
  for(const p of B.pops){
    const a=clamp(1-p.t/p.life,0,1);
    ctx.globalAlpha=a;
    ctx.font=(p.big?'bold 12px ':'bold 9px ')+FONT; ctx.textAlign='center';
    ctx.fillStyle='rgba(8,8,12,0.7)'; ctx.fillText(p.txt,p.x+1,p.y+1);
    ctx.fillStyle=p.col; ctx.fillText(p.txt,p.x,p.y);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  // 广场：车的血量提示
  if(B.area==='city'&&B.plazaReached&&!B.carDead&&!B.cine){
    const c=L9_PLZ_CAR;
    ctx.font='bold 9px '+FONT; ctx.textAlign='center';
    ctx.fillStyle='rgba(8,8,12,0.7)'; ctx.fillText('车体 '+B.carHp+'/4',c.x+33,c.y-9);
    ctx.fillStyle='#ffe27a'; ctx.fillText('车体 '+B.carHp+'/4',c.x+32,c.y-10);
    ctx.textAlign='left';
  }
  // 楼梯口打开或可放置碎片时的导航
  if(B.area==='tower'&&B.floor!==5&&(B.stairsOpen||l9F4LockReady())&&!B.cine&&!B.dead) l9DrawStairGuide();
  if(B.area==='tower'&&B.floor!==5&&!B.cine&&!B.dead){
    if(B.hammerDrop&&dist(player.x,player.y,B.hammerDrop.x,B.hammerDrop.y)<44)
      l9KeyBadge(B.hammerDrop.x,B.hammerDrop.y-52,'E 拾取骨锤');
    else if(l9StairPrompt())
      l9KeyBadge(L9_STAIR_GOAL.x,L9_STAIR_GOAL.y-34,'E '+l9StairVerb());
    if(B.weapon==='hammer'&&B.chargeT>0) l9DrawCharge();
  }
  ctx.restore();
  // 眼睛的光画在黑暗之上
  l9DrawZombieEyes();
  l9DrawDogEyes();
  if(B.floor===6&&!B.cine&&!B.dead) l9F6Screen();
  if(B.area==='tower'&&B.floor===5){ l9F5DarkMask(); l9F5TorchDraw(); }
  // ---- 屏幕层 ----
  if(B.hurtFlash>0){
    ctx.fillStyle='rgba(140,16,16,'+clamp(B.hurtFlash*0.7,0,0.55)+')';
    ctx.fillRect(0,0,VW,VH);
  }
  if(B.bannerT>0&&B.banner&&!B.cine){
    const a=clamp(Math.min(B.bannerT,1.2),0,1);
    ctx.globalAlpha=a; ctx.textAlign='center';
    ctx.font='bold 24px '+FONT;
    ctx.fillStyle='rgba(8,8,12,0.6)'; ctx.fillText(B.banner,VW/2+2,66);
    ctx.fillStyle='#ffe27a'; ctx.fillText(B.banner,VW/2,64);
    if(B.bannerSub){ ctx.font='11px '+FONT; ctx.fillStyle='#d8c8a0'; ctx.fillText(B.bannerSub,VW/2,80); }
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  if(B.hp<=1&&!B.dead&&GAME.state==='PLAY'&&B.area==='tower'){
    const a=0.12+0.07*Math.sin(GAME.time*4.2);
    const g=ctx.createRadialGradient(VW/2,VH/2,VH*0.35,VW/2,VH/2,VH*0.92);
    g.addColorStop(0,'rgba(120,10,10,0)'); g.addColorStop(1,'rgba(150,16,16,'+a+')');
    ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  }
  // 狗跑出画面时的方向箭头
  if(GAME.state==='PLAY'){
    for(const d of l9LiveDogs()){
      const sx=d.x-cam.x, sy=d.y-30-cam.y;
      if(sx<-30||sx>VW+30||sy<-30||sy>VH+30){
        const cx=VW/2, cy=VH/2;
        const adx=Math.max(0.001,Math.abs(sx-cx)), ady=Math.max(0.001,Math.abs(sy-cy));
        const tt=Math.min((VW/2-26)/adx,(VH/2-26)/ady);
        const ix=cx+(sx-cx)*tt, iy=cy+(sy-cy)*tt;
        const ang=Math.atan2(sy-cy,sx-cx);
        ctx.save(); ctx.translate(ix,iy); ctx.rotate(ang);
        ctx.globalAlpha=0.5+0.25*Math.sin(GAME.time*5);
        ctx.fillStyle='#9fd45a';
        ctx.beginPath(); ctx.moveTo(9,0); ctx.lineTo(-5,-6); ctx.lineTo(-1,0); ctx.lineTo(-5,6); ctx.closePath(); ctx.fill();
        ctx.restore(); ctx.globalAlpha=1;
      }
    }
  }
  if(B.floor===4&&!B.cine&&!B.dead) l9F4Screen();
}
function l9KeyBadge(wx,wy,txt){
  const pu=0.6+0.4*Math.sin(GAME.time*5);
  ctx.font='bold 9px '+FONT; ctx.textAlign='center';
  const w=ctx.measureText(txt).width+12;
  ctx.globalAlpha=0.72; ctx.fillStyle='#0a0b10';
  ctx.fillRect(Math.round(wx-w/2),Math.round(wy-10),Math.round(w),15);
  ctx.globalAlpha=0.5+0.4*pu; ctx.strokeStyle='#8fe8b0'; ctx.lineWidth=1;
  ctx.strokeRect(Math.round(wx-w/2)+0.5,Math.round(wy-10)+0.5,Math.round(w)-1,14);
  ctx.globalAlpha=1; ctx.fillStyle='#c8f0d8';
  ctx.fillText(txt,Math.round(wx),Math.round(wy+1));
  ctx.textAlign='left';
}
function l9DrawCharge(){
  const B=L9S;
  const k=clamp(B.chargeT/L9_HAMMER_CHARGE,0,1);
  const full=k>=1;
  const cx=player.x, cy=player.y-14;
  ctx.globalAlpha=0.3+0.3*k; ctx.strokeStyle=full?'#fff4d8':'#e8c76a'; ctx.lineWidth=full?3:2;
  ctx.beginPath(); ctx.arc(cx,cy,26,-Math.PI/2,-Math.PI/2+6.283*k); ctx.stroke();
  if(full){
    const pu=0.26+0.16*Math.sin(GAME.time*9);
    const g=ctx.createRadialGradient(cx,cy,3,cx,cy,32);
    g.addColorStop(0,'rgba(255,233,176,'+pu.toFixed(3)+')');
    g.addColorStop(1,'rgba(255,233,176,0)');
    ctx.globalAlpha=1; ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(cx,cy,32,0,6.283); ctx.fill();
    ctx.globalAlpha=0.9; ctx.font='bold 8px '+FONT; ctx.textAlign='center';
    ctx.fillStyle='rgba(8,8,12,0.7)'; ctx.fillText('蓄满 · 左键重砸',cx+1,cy+35);
    ctx.fillStyle='#fff4d8'; ctx.fillText('蓄满 · 左键重砸',cx,cy+34);
    ctx.textAlign='left';
    if(Math.random()<0.35) spawnParticles(cx+(Math.random()-0.5)*20,cy-10,{n:1,cols:['#fff4d8','#e8c76a'],spd:16,life:0.35,size:1,up:true});
  }
  ctx.globalAlpha=1;
}
function l9DrawStairGuide(){
  const sx=L9_STAIR_GOAL.x-cam.x, sy=L9_STAIR_GOAL.y-cam.y;
  if(sx>18&&sx<VW-18&&sy>30&&sy<VH-16){
    const by=Math.round(sy-60-Math.sin(GAME.time*3)*3);
    const pu=0.55+0.45*Math.sin(GAME.time*4.2);
    ctx.globalAlpha=0.55; ctx.fillStyle='#122a1c';
    ctx.beginPath(); ctx.moveTo(sx,by-10); ctx.lineTo(sx+9,by); ctx.lineTo(sx,by+10); ctx.lineTo(sx-9,by); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.55+0.35*pu; ctx.strokeStyle='#57d08a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(sx,by-10); ctx.lineTo(sx+9,by); ctx.lineTo(sx,by+10); ctx.lineTo(sx-9,by); ctx.closePath(); ctx.stroke();
    ctx.globalAlpha=0.9; ctx.font='bold 8px '+FONT; ctx.textAlign='center';
    ctx.fillStyle='#8fe8b0'; ctx.fillText('楼梯 · 按 E '+l9StairVerb(),sx,by-14);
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

/* ==================== HUD ==================== */
function l9F6Hud(){
  const B=L9S, m=B.mother;
  for(let i=0;i<3;i++) l6BloodDrop(14+i*18,37,i<B.hp,B.hp===1&&i===0);
  ctx.font='bold 10px '+FONT; ctx.textAlign='left';
  ctx.fillStyle=B.weapon==='scythe'?'#ff8a76':'#efe9d8';
  ctx.fillText(l9WeaponName()+(B.weapon==='scythe'?' · 对鬼母双倍':''),14,58);
  if(B.weapon==='shotgun'){
    ctx.fillStyle=B.ammo>0?'#ffe27a':'#a05a50'; ctx.fillText('散弹 '+B.ammo,14,72);
  }else if(B.weapon==='hammer'){
    ctx.fillStyle=B.hammerCd>0?'#8a8494':'#e8c76a';
    ctx.fillText(B.hammerCd>0?'重砸 '+B.hammerCd.toFixed(1)+'s':'右键蓄满 · 左键重砸',14,72);
  }else ctx.fillStyle='#8a8494', ctx.fillText(B.weapon?'左键攻击':'按 R 装备武器',14,72);
  ctx.font='9px '+FONT; ctx.fillStyle='#6c6474'; ctx.fillText('Q 换武器 · R 装备栏',14,86);
  if(B.wound>0){
    ctx.fillStyle='#e07070'; ctx.fillText('蛛丝中毒 '+B.wound+'/'+L9_WOUND_MAX,14,108);
    ctx.fillStyle='#9a7b82'; ctx.fillText(B.wound===1?'还在渗':B.wound===2?'每 15 秒 -1 血':'每 9 秒 -1 血',14,121);
  }
  ctx.globalAlpha=player.shield?1:0.3; ctx.drawImage(ART.sugar,12,139); ctx.globalAlpha=1;
  ctx.globalAlpha=player.shoeT>0?1:0.3; ctx.drawImage(ART.shoe,12,160); ctx.globalAlpha=1;
  if(player.slowT>0){
    ctx.font='9px '+FONT; ctx.fillStyle='#7ec8e8'; ctx.fillText('减速 '+player.slowT.toFixed(1)+'s',38,171);
  }
  if(!m) return;
  const bw=300, bx=VW/2-bw/2, by=12, frac=clamp(m.hp/m.maxHp,0,1);
  ctx.globalAlpha=0.72; ctx.fillStyle='#08090d'; ctx.fillRect(bx-5,by-5,bw+10,42); ctx.globalAlpha=1;
  ctx.strokeStyle='#4b303c'; ctx.lineWidth=1; ctx.strokeRect(bx-4.5,by-4.5,bw+9,41);
  ctx.fillStyle='#281116'; ctx.fillRect(bx,by,bw,10);
  ctx.fillStyle=m.phase===3?'#b03048':m.phase===2?'#c04a42':'#94323e'; ctx.fillRect(bx,by,bw*frac,10);
  ctx.fillStyle='rgba(255,255,255,0.22)'; ctx.fillRect(bx,by,bw*frac,2);
  for(const hp of [7000,4000]){
    const tx=bx+bw*hp/m.maxHp;
    ctx.fillStyle='#d8b8a4'; ctx.fillRect(tx-1,by,2,10);
  }
  ctx.font='bold 11px '+FONT; ctx.textAlign='left'; ctx.fillStyle='#f0c8c0';
  ctx.fillText('鬼母 · 阶段'+'一二三'[m.phase-1],bx,by+25);
  ctx.textAlign='right'; ctx.fillStyle='#e8b0a8';
  ctx.fillText(Math.max(0,Math.ceil(m.hp))+' / 10000',bx+bw,by+25);
  ctx.textAlign='center'; ctx.font='9px '+FONT;
  if(m.state==='core'){
    ctx.fillStyle=l9F6HeadDown(m)?'#8fe8b0':'#c8a24a';
    ctx.fillText(l9F6HeadDown(m)?'头颅伸下来了 · 现在能打':'等头颅伸下来 · 躲开两侧前爪',VW/2,62);
  }else if(m.state==='transform'){
    ctx.fillStyle='#ffb27a'; ctx.fillText('鬼母正在变形……',VW/2,62);
  }else if(B.f6Cocoons.length){
    const next=Math.min(...B.f6Cocoons.map(c=>L9_F6_COCOON_TIME-c.t));
    ctx.fillStyle='#c9b6e8'; ctx.fillText('虫茧 '+B.f6Cocoons.length+' · 下一只 '+Math.ceil(next)+'s 后孵化 · 可以提前打碎',VW/2,62);
  }
  if(B.f6Spiders.length){
    ctx.font='9px '+FONT; ctx.fillStyle='#d8c8b8'; ctx.fillText('人形蜘蛛 '+B.f6Spiders.length+' · 一击可杀',VW/2,77);
  }
  ctx.textAlign='left';
}
function l9Hud(){
  const B=L9S;
  if(!B.ready||GAME.state==='CINE') return;
  if(B.area==='city'){
    if(!B.plazaReached) return;
    ctx.font='bold 10px '+FONT; ctx.textAlign='left';
    ctx.fillStyle='#9ad6ff';
    ctx.fillText(B.carDead?'潜行 · 溜进北边大堂':'目标 · 用散弹枪打爆那辆车',14,37);
    ctx.font='9px '+FONT; ctx.fillStyle='#8a8494';
    ctx.fillText('Shift 静步 · 被抓住就完了',14,51);
    ctx.fillStyle='#ffe27a';
    ctx.fillText('散弹枪子弹 '+B.ammo,14,65);
    ctx.fillStyle='#6c6474';
    ctx.fillText('Q 换武器',14,79);
    ctx.textAlign='left';
    return;
  }
  if(B.floor===5){
    const k=clamp(B.torchBattery/L9_F5_TORCH_TIME,0,1);
    ctx.font='bold 10px '+FONT; ctx.textAlign='left';
    ctx.fillStyle='#d8d0b8'; ctx.fillText('目标 · 摸黑找到楼梯口',14,28);
    ctx.fillStyle=B.torchOn?'#ffe7a8':'#6c6474'; ctx.fillText('手电筒 · '+(B.torchOn?'开启':'关闭'),14,44);
    ctx.fillStyle='#252b2d'; ctx.fillRect(14,50,116,5);
    ctx.fillStyle=k>0.2?'#e8c76a':'#c05a4a'; ctx.fillRect(14,50,116*k,5);
    ctx.font='9px '+FONT; ctx.fillStyle='#bdb49f'; ctx.fillText(Math.ceil(B.torchBattery)+'s',138,55);
    ctx.fillStyle='#7f7a70'; ctx.fillText('右键开关 · 按住左键照向鼠标',14,70);
    ctx.fillText('你停，她们也停 · 被碰到就失败',14,84);
    ctx.textAlign='left';
    return;
  }
  if(B.floor===6){ l9F6Hud(); return; }
  for(let i=0;i<3;i++) l6BloodDrop(14+i*18,37,i<B.hp,B.hp===1&&i===0);
  ctx.font='bold 10px '+FONT; ctx.textAlign='left';
  ctx.fillStyle=(B.weapon==='scythe')?'#ff8a76':(B.weapon==='shotgun'?'#ffe27a':'#efe9d8');
  ctx.fillText('武器 · '+l9WeaponName(),14,58);
  if(B.weapon==='shotgun'){
    ctx.font='bold 10px '+FONT; ctx.fillStyle=B.ammo>0?'#ffe27a':'#a05a50';
    ctx.fillText(String(B.ammo).padStart(2,'0'),14,72);
    for(let i=0;i<Math.min(B.maxAmmo,12);i++){
      ctx.fillStyle=i<B.ammo?'#e8c76a':'#3a3038';
      ctx.fillRect(34+i*5,65,3,7);
    }
    if(B.ammo>12){ ctx.fillStyle='#8a8494'; ctx.fillText('+'+(B.ammo-12),96,72); }
  }else if(B.weapon==='hammer'){
    ctx.font='9px '+FONT;
    if(B.hammerCd>0){ ctx.fillStyle='#8a8494'; ctx.fillText('重砸冷却 '+B.hammerCd.toFixed(1)+'s',14,72); }
    else{ ctx.fillStyle='#e8c76a'; ctx.fillText('右键蓄力 → 左键重砸',14,72); }
  }else{
    ctx.font='9px '+FONT; ctx.fillStyle='#8a8494';
    ctx.fillText(B.weapon?'左键挥砍':'按 R 装备武器',14,72);
  }
  ctx.font='9px '+FONT; ctx.fillStyle='#6c6474';
  ctx.fillText('Q 换武器 · R 装备栏',14,84);
  const sy=94;
  ctx.globalAlpha=player.shield?1:0.3; ctx.drawImage(ART.sugar,12,sy-1); ctx.globalAlpha=1;
  if(player.shield){ ctx.strokeStyle='#ff9ec7'; ctx.lineWidth=1; ctx.strokeRect(11,sy-2,18,18); }
  ctx.globalAlpha=player.shoeT>0?1:0.3; ctx.drawImage(ART.shoe,12,sy+21); ctx.globalAlpha=1;
  if(player.shoeT>0){
    ctx.fillStyle='#33303f'; ctx.fillRect(12,sy+39,16,3);
    ctx.fillStyle='#57d6c9'; ctx.fillRect(12,sy+39,16*clamp(player.shoeT/8,0,1),3);
  }
  const hy=sy+48;
  ctx.globalAlpha=B.equip.hat?1:0.28;
  ctx.drawImage(ART.l8.hardhat,10,hy,24,12);
  ctx.globalAlpha=1;
  ctx.font='9px '+FONT;
  if(B.equip.hat){
    ctx.fillStyle=B.hatCd>0?'#8a8494':'#f2d060';
    ctx.fillText(B.hatCd>0?('安全帽 '+Math.ceil(B.hatCd)+'s'):'安全帽 就绪',38,hy+10);
  }else{
    ctx.fillStyle='#6c6474'; ctx.fillText('安全帽在仓库 (R)',38,hy+10);
  }
  if(B.floor===2){
    const by=hy+24;
    ctx.globalAlpha=B.bones>0?1:0.32;
    ctx.drawImage(ART.l9.bone,12,by);
    ctx.globalAlpha=1;
    ctx.font='bold 10px '+FONT;
    ctx.fillStyle=B.bones>0?'#efe9d8':'#6c6474';
    ctx.fillText('骨头 '+B.bones+'/'+L9_BONE_MAX,38,by+10);
    ctx.font='8px '+FONT; ctx.fillStyle='#6c6474';
    ctx.fillText('F 扔出去引狗',38,by+21);
  }
  if(B.floor===3){
    const by=hy+24;
    ctx.globalAlpha=B.spray>0?1:0.32;
    ctx.drawImage(ART.l9.spray,12,by);
    ctx.globalAlpha=1;
    ctx.font='bold 10px '+FONT;
    ctx.fillStyle=B.spray>0?'#a8d088':'#6c6474';
    ctx.fillText('杀虫剂 '+B.spray+'/'+L9_SPRAY_MAX,38,by+10);
    ctx.font='8px '+FONT; ctx.fillStyle='#6c6474';
    ctx.fillText('F 朝鼠标喷 · 只杀蟑螂 · 不影响攻击',38,by+21);
    const wy=by+32;
    ctx.font='9px '+FONT;
    ctx.fillStyle=B.wound>0?'#e07070':'#6c6474';
    ctx.fillText('伤口',12,wy+8);
    for(let i=0;i<L9_WOUND_MAX;i++){
      ctx.fillStyle=i<B.wound?'#b03030':'#33303f';
      ctx.fillRect(40+i*13,wy,10,8);
      if(i<B.wound){ ctx.fillStyle='rgba(255,255,255,0.2)'; ctx.fillRect(40+i*13,wy,10,2); }
    }
    ctx.font='8px '+FONT;
    if(B.wound>=3){ ctx.fillStyle='#e07070'; ctx.fillText('叠满了 · 每 9 秒 -1 滴血',12,wy+21); }
    else if(B.wound===2){ ctx.fillStyle='#c08070'; ctx.fillText('每 15 秒 -1 滴 · 止疼药能止血',12,wy+21); }
    else if(B.wound===1){ ctx.fillStyle='#8a8494'; ctx.fillText('还在渗 · 止疼药能止血',12,wy+21); }
    if(B.wound>0){
      ctx.fillStyle='#6c6474';
      ctx.fillText('停咬 '+Math.max(0,L9_WOUND_DECAY-B.woundSince).toFixed(1)+'s 后伤口降 1 层',12,wy+44);
    }
    if(player.slowT>0){
      ctx.fillStyle='#7ec8e8';
      ctx.fillText('被咬减速 '+player.slowT.toFixed(1)+'s',12,wy+33);
    }
  }
  // 剩余丧尸 / 狗血条
  ctx.textAlign='center';
  const live=l9LiveDogs();
  if(B.floor===4){
    const tot=B.hearts.reduce((s,h)=>s+Math.max(0,h.hp),0);
    const max=B.hearts.reduce((s,h)=>s+h.maxHp,0);
    const monsters=l9LiveHeartMonsters();
    const w2=300, x=VW/2-w2/2, y=12;
    ctx.globalAlpha=0.55; ctx.fillStyle='#0a0b10'; ctx.fillRect(x-4,y-4,w2+8,40);
    ctx.globalAlpha=1; ctx.strokeStyle='#4b4350'; ctx.lineWidth=1;
    ctx.strokeRect(x-3.5,y-3.5,w2+7,39);
    ctx.fillStyle='#2a1416'; ctx.fillRect(x,y,w2,10);
    const frac=clamp(tot/max,0,1);
    ctx.fillStyle='#b03040'; ctx.fillRect(x,y,w2*frac,10);
    ctx.fillStyle='rgba(255,255,255,0.2)'; ctx.fillRect(x,y,w2*frac,3);
    ctx.font='bold 10px '+FONT; ctx.textAlign='left'; ctx.fillStyle='#f0c8c0';
    ctx.fillText('巨兽 · 阶段'+'一二三'[B.f4phase-1],x,y+22);
    ctx.textAlign='right'; ctx.fillStyle='#e8b0a8';
    ctx.fillText(Math.max(0,Math.round(tot))+' / '+max,x+w2,y+22);
    // 三颗心脏小条
    const hw=88, gap=8, hx0=Math.round(VW/2-(3*hw+2*gap)/2), hy=y+27;
    for(let i=0;i<3;i++){
      const h=B.hearts[i], hx=hx0+i*(hw+gap);
      ctx.fillStyle='#241014'; ctx.fillRect(hx,hy,hw,6);
      if(h&&!h.dead){
        const hf=clamp(h.hp/h.maxHp,0,1);
        ctx.fillStyle=h.exposed?'#e85060':'#7a3038'; ctx.fillRect(hx,hy,hw*hf,6);
        if(h.exposed){ ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.fillRect(hx,hy,hw*hf,2); }
      }else{
        ctx.strokeStyle='#5a3036'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(hx+2,hy+1); ctx.lineTo(hx+hw-2,hy+5);
        ctx.moveTo(hx+hw-2,hy+1); ctx.lineTo(hx+2,hy+5); ctx.stroke();
      }
    }
    ctx.textAlign='center';
    if(B.bannerT<=0){
      if(B.stairsOpen){
        ctx.font='bold 10px '+FONT; ctx.fillStyle='#8fe8b0';
        ctx.fillText('机关已解开 · 走到楼梯口按 E 上五楼',VW/2,64);
      }else if(B.hearts.every(h=>h.dead)&&monsters.length){
        ctx.font='bold 9px '+FONT; ctx.fillStyle='#ff5a4a';
        ctx.fillText('心脏怪物 '+monsters.length+'/3 · 100 血 · 碰到即死',VW/2,64);
      }else if(B.hearts.every(h=>h.dead)){
        ctx.font='bold 9px '+FONT;
        ctx.fillStyle=l9F4AllShards()?'#8fe8b0':'#e8c76a';
        ctx.fillText(l9F4AllShards()?'碎片集齐 · 去楼梯口按 E 放置':'钥匙碎片 '+l9F4ShardCount()+'/3 · 靠近发光碎片自动拾取',VW/2,64);
      }else{
        const anyExp=B.hearts.some(h=>!h.dead&&h.exposed);
        ctx.font='9px '+FONT;
        ctx.fillStyle=anyExp?'#ff8a76':'#8a8494';
        ctx.fillText(anyExp?'心脏暴露了 · 快用枪打！':'心脏缩在肉壁里 · 等它暴露（近战无效）',VW/2,64);
      }
    }
    if(monsters.length){
      ctx.textAlign='center'; ctx.font='8px '+FONT; ctx.fillStyle='#c85a68';
      ctx.fillText('心脏怪物剩 '+monsters.length+' · 镰刀双倍 · 别被碰到',VW/2,79);
    }
  }else if(B.floor===3){
    const f=B.fat, w2=300, x=VW/2-w2/2, y=12;
    ctx.globalAlpha=0.55; ctx.fillStyle='#0a0b10'; ctx.fillRect(x-4,y-4,w2+8,26);
    ctx.globalAlpha=1; ctx.strokeStyle='#4b4350'; ctx.lineWidth=1;
    ctx.strokeRect(x-3.5,y-3.5,w2+7,25);
    ctx.fillStyle='#2a1c1e'; ctx.fillRect(x,y,w2,9);
    if(f&&!f.dead){
      const frac=clamp(f.hp/f.maxHp,0,1);
      ctx.fillStyle='#d8cfc4'; ctx.fillRect(x,y,w2*frac,9);
      ctx.fillStyle='rgba(255,255,255,0.22)'; ctx.fillRect(x,y,w2*frac,3);
    }else{
      ctx.strokeStyle='#5a4046'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(x+2,y+1); ctx.lineTo(x+w2-2,y+8);
      ctx.moveTo(x+w2-2,y+1); ctx.lineTo(x+2,y+8); ctx.stroke();
    }
    ctx.font='bold 10px '+FONT; ctx.textAlign='left'; ctx.fillStyle='#e6e0d8';
    ctx.fillText('肥胖丧尸 · 近战无效',x,y+21);
    ctx.textAlign='right'; ctx.fillStyle='#c8c2ae';
    ctx.fillText(f&&!f.dead?(Math.max(0,Math.round(f.hp))+' / '+f.maxHp):'已倒下',x+w2,y+21);
    ctx.textAlign='center';
    if(B.bannerT<=0){
      if(B.stairsOpen){
        ctx.font='bold 10px '+FONT; ctx.fillStyle='#8fe8b0';
        ctx.fillText('楼梯口开了 · 走过去按 E 上四楼',VW/2,48);
      }else{
        ctx.font='9px '+FONT; ctx.fillStyle='#c8c2ae';
        ctx.fillText('丧尸 剩 '+Math.max(0,30-B.kills)+' / 30',VW/2-70,48);
        ctx.fillStyle=B.roaches.length>300?'#e0a060':'#8a8494';
        ctx.fillText('蟑螂 '+B.roaches.length+' / '+L9_ROACH_MAX,VW/2+70,48);
      }
    }
  }else if(B.floor===1&&!B.dogs.length&&!B.dogDead){
    ctx.font='bold 11px '+FONT; ctx.fillStyle='#c8c2ae';
    ctx.fillText('一层 · 剩余丧尸 '+(50-B.kills)+' / 50',VW/2,24);
  }else if(live.length===1){
    const d=live[0];
    const w2=300, x=VW/2-w2/2, y=12;
    ctx.globalAlpha=0.55; ctx.fillStyle='#0a0b10'; ctx.fillRect(x-4,y-4,w2+8,26);
    ctx.globalAlpha=1; ctx.strokeStyle='#4b4350'; ctx.lineWidth=1;
    ctx.strokeRect(x-3.5,y-3.5,w2+7,25);
    ctx.fillStyle='#2a1c1e'; ctx.fillRect(x,y,w2,9);
    const frac=clamp(d.hp/d.maxHp,0,1);
    ctx.fillStyle='#7ab84a'; ctx.fillRect(x,y,w2*frac,9);
    ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.fillRect(x,y,w2*frac,3);
    ctx.font='bold 10px '+FONT; ctx.textAlign='left'; ctx.fillStyle='#c8e89a';
    ctx.fillText('丧尸狗',x,y+21);
    ctx.textAlign='right'; ctx.fillStyle='#c8c2ae';
    ctx.fillText(Math.max(0,Math.round(d.hp))+' / '+d.maxHp,x+w2,y+21);
    ctx.textAlign='center';
  }else if(live.length>1){
    const n=B.dogs.length, bw=50, gap=7;
    const tot=n*bw+(n-1)*gap, x0=Math.round(VW/2-tot/2), y=16;
    ctx.globalAlpha=0.55; ctx.fillStyle='#0a0b10'; ctx.fillRect(x0-6,y-6,tot+12,30);
    ctx.globalAlpha=1; ctx.strokeStyle='#4b4350'; ctx.lineWidth=1;
    ctx.strokeRect(x0-5.5,y-5.5,tot+11,29);
    for(let i=0;i<n;i++){
      const d=B.dogs[i], x=x0+i*(bw+gap);
      ctx.fillStyle='#2a1c1e'; ctx.fillRect(x,y,bw,7);
      if(!d.dead){
        const frac=clamp(d.hp/d.maxHp,0,1);
        ctx.fillStyle=d.state==='gnaw'?'#c8a24a':(d.stunT>0?'#7ec8e8':'#7ab84a');
        ctx.fillRect(x,y,bw*frac,7);
        ctx.fillStyle='rgba(255,255,255,0.18)'; ctx.fillRect(x,y,bw*frac,2);
      }else{
        ctx.strokeStyle='#5a4046'; ctx.lineWidth=1;
        ctx.beginPath(); ctx.moveTo(x+2,y+1); ctx.lineTo(x+bw-2,y+6);
        ctx.moveTo(x+bw-2,y+1); ctx.lineTo(x+2,y+6); ctx.stroke();
      }
    }
    ctx.font='bold 9px '+FONT; ctx.fillStyle='#c8e89a';
    ctx.fillText('丧尸狗 剩 '+live.length+' / '+n,VW/2,y+19);
  }else if(B.stairsOpen){
    ctx.font='bold 10px '+FONT; ctx.fillStyle='#8fe8b0';
    ctx.fillText('楼梯口开了 · 走过去按 E '+l9StairVerb(),VW/2,24);
  }
  ctx.textAlign='left';
}

/* ==================== 结算 / 相机 / 实体 ==================== */
function l9ResultStats(win){
  const B=L9S;
  const lines=[];
  const fl=B.area==='tower'?(B.floor===7?'七层':B.floor===6?'六层':B.floor===5?'五层':B.floor===4?'四层':B.floor===3?'三层':B.floor===2?'二层':'一层'):'楼下广场';
  if(win){
    lines.push('中央大厦'+fl+'清理完毕　用时 '+fmtTime(Math.round(GAME.elapsed)));
    if(B.floor===6) lines.push('鬼母　10000 血　三阶段全破　绫音还在更高处');
    else if(B.floor===5) lines.push('5 名丧尸护士　成功摆脱　找到了上六楼的楼梯');
    else if(B.floor===4) lines.push('巨兽　3 颗心脏全炸（3000 血）　心脏怪物清除　三块碎片开锁　上五楼');
    else if(B.floor===3) lines.push('丧尸　×'+B.kills+'　肥胖丧尸　已击杀　杀虫剂剩 '+B.spray+' 喷');
    else if(B.floor===2) lines.push('丧尸狗　5 只全灭　取得骨锤');
    else lines.push('丧尸　×'+B.kills+'　丧尸狗　已击败');
    if(B.floor!==5){
      lines.push('武器　'+l9WeaponName()+' · 子弹 '+B.ammo);
      lines.push('装备　'+(B.equip.scythe?'巨人杀手 ':'')+(B.equip.hammer?'骨锤 ':'')+(B.equip.hat?'安全帽':'没装安全帽'));
    }
  }else{
    lines.push('倒在了　'+(B.area==='tower'?'中央大厦'+fl:'大厦楼下广场'));
    const live=l9LiveDogs();
    if(B.area==='tower'&&B.floor===5){
      lines.push('手电筒　剩余 '+Math.ceil(B.torchBattery)+' 秒　被丧尸护士抓住');
    }else if(B.area==='tower'&&B.floor===6){
      lines.push('鬼母剩 '+Math.max(0,Math.ceil(B.mother?B.mother.hp:0))+' / 10000 血　阶段'+'一二三'[(B.mother?B.mother.phase:1)-1]);
      lines.push('虫茧 '+B.f6Cocoons.length+'　人形蜘蛛 '+B.f6Spiders.length+'　伤口 '+B.wound+'/'+L9_WOUND_MAX);
    }else if(B.area==='tower'&&B.floor===4){
      const dead=B.hearts.filter(h=>h.dead).length;
      const tot=B.hearts.reduce((s,h)=>s+Math.max(0,h.hp),0);
      const max=B.hearts.reduce((s,h)=>s+h.maxHp,0);
      lines.push('心脏　炸了 '+dead+' / 3　巨兽剩 '+Math.max(0,Math.round(tot))+' / '+max+' 血');
      lines.push('钥匙碎片 '+l9F4ShardCount()+' / 3　心脏怪物 '+l9LiveHeartMonsters().length+' / 3　被巨兽的身体吞没了');
    }else if(B.area==='tower'&&B.floor===3){
      lines.push('丧尸　剩 '+Math.max(0,30-B.kills)+' / 30　肥胖丧尸 '+(B.fatDead?'已击杀':Math.round(B.fat?B.fat.hp:0)+' 血'));
      lines.push('蟑螂　'+B.roaches.length+' 只　伤口 '+B.wound+'/'+L9_WOUND_MAX+'　杀虫剂 '+B.spray+' 喷');
    }else if(B.area==='tower'&&B.floor===2) lines.push('丧尸狗　剩 '+live.length+' / 5　骨头 '+B.bones);
    else lines.push('丧尸　×'+B.kills+(live.length?'　丧尸狗剩余 '+Math.max(0,Math.round(live[0].hp)):''));
    if(B.floor!==5) lines.push('武器　'+l9WeaponName());
  }
  return lines;
}
function l9CamAdjust(dt){
  return false;
}
function l9DrawF6CoreHead(m){
  const h=l9F6HeadPos(m), down=l9F6HeadDown(m);
  ctx.save(); ctx.translate(Math.round(h.x),Math.round(h.y)); ctx.scale(1.45,1.45);
  ctx.globalAlpha=down?1:0.72;
  ctx.fillStyle='#17141b'; ctx.beginPath(); ctx.ellipse(0,-3,19,23,0,0,6.283); ctx.fill();
  ctx.fillStyle='#b89a8e'; ctx.beginPath(); ctx.ellipse(0,1,13,16,0,0,6.283); ctx.fill();
  P(ctx,-16,-10,5,29,'#17141b'); P(ctx,11,-10,5,29,'#17141b');
  P(ctx,-9,-2,5,3,'#8a1018'); P(ctx,5,-2,5,3,'#8a1018');
  const open=down?13:5;
  ctx.fillStyle='#350b12'; ctx.beginPath(); ctx.ellipse(0,12,12,open,0,0,6.283); ctx.fill();
  P(ctx,-10,8,4,7,'#d8c0b2'); P(ctx,7,8,4,7,'#d8c0b2');
  if(down){
    P(ctx,-4,18,8,15,'#a52a3a'); P(ctx,-1,20,4,12,'#d05a68');
    P(ctx,-6,28,4,3,'#d8c0b2'); P(ctx,3,28,4,3,'#d8c0b2');
  }
  ctx.restore();
}
function l9DrawF6Cocoon(c){
  const k=clamp(c.t/L9_F6_COCOON_TIME,0,1), wig=Math.sin(GAME.time*4+c.ph)*k*2;
  ctx.save(); ctx.translate(Math.round(c.x),Math.round(c.y)); ctx.rotate(wig*0.02);
  shadow(0,0,17);
  ctx.fillStyle=c.hitFlash>0?'#f4e8da':'#b8aca4';
  ctx.beginPath(); ctx.ellipse(0,-15,13,21,0,0,6.283); ctx.fill();
  ctx.strokeStyle='#78666d'; ctx.lineWidth=2;
  for(let i=-1;i<=1;i++){
    ctx.beginPath(); ctx.moveTo(i*6,-33); ctx.quadraticCurveTo(i*10,-14,i*5,2); ctx.stroke();
  }
  for(let i=0;i<3;i++){
    ctx.beginPath(); ctx.moveTo(-11,-25+i*10); ctx.quadraticCurveTo(0,-20+i*10,11,-25+i*10); ctx.stroke();
  }
  P(ctx,-4,-7,3,2,'#4a1018'); P(ctx,2,-7,3,2,'#4a1018');
  ctx.fillStyle='#281d25'; ctx.fillRect(-14,-39,28,3);
  ctx.fillStyle='#c9b6e8'; ctx.fillRect(-14,-39,28*k,3);
  ctx.restore();
}
function l9DrawF6Spider(s){
  const step=Math.sin(s.animT*18)*3;
  ctx.save(); ctx.translate(Math.round(s.x),Math.round(s.y));
  ctx.strokeStyle='#745c5d'; ctx.lineWidth=2;
  for(let i=0;i<4;i++){
    const yy=-9+i*5, side=i%2?1:-1;
    ctx.beginPath(); ctx.moveTo(side*4,yy); ctx.lineTo(side*12,yy-3+step*side); ctx.lineTo(side*16,yy+3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-side*4,yy); ctx.lineTo(-side*12,yy-3-step*side); ctx.lineTo(-side*16,yy+3); ctx.stroke();
  }
  ctx.fillStyle='#9a7d78'; ctx.beginPath(); ctx.ellipse(0,-11,8,11,0,0,6.283); ctx.fill();
  ctx.fillStyle='#c0a094'; ctx.beginPath(); ctx.arc(0,-21,7,0,6.283); ctx.fill();
  P(ctx,-6,-25,12,5,'#211a20'); P(ctx,-5,-21,2,2,'#8a1018'); P(ctx,3,-21,2,2,'#8a1018');
  ctx.fillStyle='#4a1018'; ctx.beginPath(); ctx.ellipse(0,-16,4,s.biteCd>0.75?3:2,0,0,6.283); ctx.fill();
  ctx.restore();
}
function l9Entities(){
  const B=L9S, out=[];
  if(B.floor===6){
    if(B.mother) out.push({x:B.mother.x,y:B.mother.y,h:B.mother.phase===1?92:185,kind:'f6mother',m:B.mother});
    for(const b of B.f6Bloods) out.push({x:b.x,y:b.y-b.z,h:24,kind:'f6blood',b});
    for(const s of B.f6Silks) out.push({x:s.x,y:s.y,h:18,kind:'f6silk',s});
    for(const c of B.f6Cocoons) out.push({x:c.x,y:c.y,h:44,kind:'f6cocoon',c});
    for(const s of B.f6Spiders) out.push({x:s.x,y:s.y,h:32,kind:'f6spider',s});
  }
  for(const z of B.zoms) out.push({x:z.x,y:z.y,h:48,kind:'zom',z});
  for(const n of B.nurses) out.push({x:n.x,y:n.y,h:48,kind:'nurse',n});
  for(const d of B.dogs) if(d.visible) out.push({x:d.x,y:d.y,h:60,kind:'dog',d});
  if(B.fat) out.push({x:B.fat.x,y:B.fat.y,h:80,kind:'fat'});
  if(B.hammerDrop) out.push({x:B.hammerDrop.x,y:B.hammerDrop.y,h:40,kind:'hammer'});
  if(B.floor===4){
    for(const h of B.hearts) out.push({x:h.x,y:h.y,h:60,kind:'heart',heart:h});
    for(const m of B.heartMonsters) out.push({x:m.x,y:m.y,h:50,kind:'heartMonster',monster:m});
    for(const t of B.tents) out.push({x:t.x,y:t.y,h:70,kind:'tent',t});
    for(const s of B.f4Drops) out.push({x:s.x,y:s.y,h:52,kind:'shard',shard:s});
  }
  if(B.area==='city'){
    if(!B.carDead) out.push({x:L9_PLZ_CAR.x+32,y:L9_PLZ_CAR.y+128,h:128,kind:'car'});
    // 停车场那辆始终在
    out.push({x:L9_LOT_CAR.x+32,y:L9_LOT_CAR.y+128,h:128,kind:'lotcar'});
    for(const p of [[24,42],[30,42],[70,44],[76,44],[36,50],[74,52]]){
      out.push({x:p[0]*32+32,y:p[1]*32+128,h:128,kind:'wreck'});
    }
  }
  return out;
}
function l9DrawEntity(e){
  if(e.kind==='f6mother'){
    const m=e.m, core=m.state==='core'||m.state==='coreMove';
    l9DrawMother(m);
    if(core) l9DrawF6CoreHead(m);
    return;
  }
  if(e.kind==='f6blood'){
    const b=e.b, r=b.hostile?7:3;
    shadow(b.x,b.y,r*0.8);
    ctx.fillStyle=b.hostile?'#8d1a28':'#a52a3a';
    ctx.beginPath(); ctx.ellipse(Math.round(b.x),Math.round(b.y-b.z),r,r*1.35,b.t*4,0,6.283); ctx.fill();
    ctx.fillStyle='#d05a68'; ctx.fillRect(Math.round(b.x)-1,Math.round(b.y-b.z)-2,2,2);
    return;
  }
  if(e.kind==='f6silk'){
    const s=e.s, r=s.r+Math.sin(GAME.time*12+s.ang)*1.5;
    ctx.fillStyle='#c8b8d8'; ctx.beginPath(); ctx.arc(Math.round(s.x),Math.round(s.y),r,0,6.283); ctx.fill();
    ctx.strokeStyle='#887698'; ctx.lineWidth=1;
    for(let i=0;i<4;i++){
      const a=s.ang+i*1.57;
      ctx.beginPath(); ctx.moveTo(s.x-Math.cos(a)*r,s.y-Math.sin(a)*r); ctx.lineTo(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r); ctx.stroke();
    }
    return;
  }
  if(e.kind==='f6cocoon'){ l9DrawF6Cocoon(e.c); return; }
  if(e.kind==='f6spider'){ l9DrawF6Spider(e.s); return; }
  if(e.kind==='zom'){ l9DrawZombie(e.z); return; }
  if(e.kind==='nurse'){ l9DrawNurse(e.n); return; }
  if(e.kind==='dog'){ l9DrawDog(e.d); return; }
  if(e.kind==='fat'){ l9DrawFat(L9S.fat); return; }
  if(e.kind==='heart'){ l9DrawHeart(e.heart); return; }
  if(e.kind==='heartMonster'){ l9DrawHeartMonster(e.monster); return; }
  if(e.kind==='shard'){ l9DrawShard(e.shard); return; }
  if(e.kind==='tent'){ l9DrawTent(e.t); return; }
  if(e.kind==='hammer'){
    const t=L9S.hammerDrop?L9S.hammerDrop.t:0;
    const bob=Math.sin(t*2.6)*2;
    shadow(e.x,e.y-2,16);
    const pu=0.30+0.14*Math.sin(t*3.4);
    const g=ctx.createRadialGradient(e.x,e.y-18,2,e.x,e.y-18,34);
    g.addColorStop(0,'rgba(255,233,176,'+pu.toFixed(3)+')');
    g.addColorStop(1,'rgba(255,233,176,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(e.x,e.y-18,34,0,6.283); ctx.fill();
    ctx.drawImage(ART.l9.hammer,Math.round(e.x-20),Math.round(e.y-36+bob));
    return;
  }
  if(e.kind==='car'){
    shadow(e.x,e.y-2,30);
    ctx.drawImage(ART.l9.mustang,e.x-32,e.y-128);
    return;
  }
  if(e.kind==='lotcar'){
    shadow(e.x,e.y-2,30);
    ctx.drawImage(ART.l9.mustang,e.x-32,e.y-128);
    return;
  }
  if(e.kind==='wreck'){
    shadow(e.x,e.y-2,28);
    ctx.drawImage(ART.l9.wreck,e.x-32,e.y-128);
    return;
  }
}
function l9DrawPlayerExtra(){
  const B=L9S;
  if(!B.equip.hat) return;
  const p=player;
  const bob=(p.moving&&!p.aiming)?[0,1,1,0,0][p.frame]:0;
  const headTop=Math.round(p.y-48+10-bob);
  ctx.drawImage(ART.l8.hardhat,Math.round(p.x-9),headTop-6,18,9);
}
function l9Props(){ return []; }
function l9Events(){ return []; }
function l9MenuChar(sx,sy,pose,bob){
  ctx.drawImage(ART.player.down[4],Math.round(sx-16),Math.round(sy-48+bob));
  if(L9S.equip.hat) ctx.drawImage(ART.l8.hardhat,Math.round(sx-9),Math.round(sy-44+bob),18,9);
}

/* ==================== 第七层 · 终幕 ==================== */
const l9F7Imgs={corridor:new Image(),lab:new Image()};
l9F7Imgs.corridor.src='f7-corridor.webp';
l9F7Imgs.lab.src='f7-lab.webp';
function l9F7Go(stage){
  l9Go('f7'+stage);
  const C=L9S.cine;
  C.f7stage=stage;
}
function l9EnterFloor7(){
  l9SetupFloor(7);
  l9F7Go('door');
  sfx('doorcreak',{vol:0.5});
}
function l9F7Next(stage){
  const F=L9S.f7;
  if(stage==='third') sfx('crawl',{vol:0.45});
  if(stage==='scratch'){ sfx('rip',{vol:0.8}); sfx('screech',{vol:0.35}); }
  if(stage==='labTalk') l9Talk(L9_F7_TALK_LAB);
  if(stage==='plead') l9Talk(L9_F7_TALK_PLEAD);
  if(stage==='return') sfx('slam',{vol:0.8});
  if(stage==='shot'){ sfx('shotgun',{vol:1}); GAME.shake=12; }
  l9F7Go(stage);
}
function l9F7Update(dt){
  const B=L9S,C=B.cine,F=B.f7;
  if(C.f7stage==='door'&&C.st>1.0&&!C.opened){ C.opened=true; sfx('doorcreak',{vol:0.7}); }
  if(C.f7stage==='third'&&C.st>5.2) l9F7Next('walk');
  if(C.f7stage==='walk'){
    F.yaw+=(mouse.x-VW/2)*0.00018;
    F.yaw=clamp(F.yaw,-0.16,0.16);
    let move=0;
    if(keys.w||keys.arrowup) move+=1;
    if(keys.s||keys.arrowdown) move-=0.55;
    if(keys.a||keys.arrowleft) F.yaw-=dt*0.25;
    if(keys.d||keys.arrowright) F.yaw+=dt*0.25;
    if(move) F.walk=clamp(F.walk+move*dt*36,0,520);
    if(F.walk>=500&&(keys.e||keys[' ']||keys.enter)) l9F7Next('find');
    if(F.walk>=520&&!C.hint){ C.hint=true; l9Say('实验室 · 按 E 推门',4); }
  }
  if(C.f7stage==='find'&&C.st>3.5) l9F7Next('scratch');
  if(C.f7stage==='scratch'&&C.st>3.2) l9F7Next('baby');
  if(C.f7stage==='baby'){
    const k=keys.a?'a':keys.d?'d':'';
    if(k&&k!==F.lastKey){
      if(k===F.next){
        F.hands=Math.min(8,F.hands+1); F.next=F.next==='a'?'d':'a';
        F.noise=Math.max(0,F.noise-10); sfx('rustle',{vol:0.45});
        if(F.hands>=8) l9F7Next('kill');
      }else{
        F.mistakes++; F.noise=Math.min(100,F.noise+34); sfx('splat',{vol:0.35});
        GAME.shake=3;
      }
    }
    F.lastKey=k;
    F.noise=Math.max(0,F.noise-dt*5);
    if(F.noise>=100){
      F.noise=45; F.hands=Math.max(0,F.hands-2); F.mistakes++;
      C.flash=0.5; l9Say('婴儿剧烈挣扎……稳住双手',1.4);
    }
  }
  if(C.f7stage==='kill'&&C.st>3.1) l9F7Next('labTalk');
  if(C.f7stage==='labTalk'&&!B.talk) l9F7Next('transform');
  if(C.f7stage==='transform'&&C.st>4.6) l9F7Next('leave');
  if(C.f7stage==='leave'&&C.st>4.4) l9F7Next('plead');
  if(C.f7stage==='plead'&&!B.talk) l9F7Next('return');
  if(C.f7stage==='return'&&C.st>5.4) l9F7Next('scroll');
  if(C.f7stage==='scroll'){
    F.scroll=Math.min(1,F.scroll+dt/8);
    if(F.scroll>=1) l9Say('点击 / 空格 · 继续',10);
  }
  if(C.f7stage==='shotback'&&C.st>4.5&&!C.nudged){ C.nudged=true; l9Say('点击 / 空格 · 开枪',10); }
  if(C.f7stage==='shot'&&C.st>5.6) l9F7Next('kneel');
  if(C.f7stage==='kneel'&&C.st>7.5) finishCine(true);
}
function l9F7Advance(){
  const B=L9S,C=B.cine;
  if(!C||!C.f7stage) return false;
  if(C.f7stage==='baby') return true;
  if(B.talk){ l9TalkAdvance(); return true; }
  if(C.f7stage==='door') l9F7Next('third');
  else if(C.f7stage==='third') l9F7Next('walk');
  else if(C.f7stage==='walk'&&B.f7.walk>=500) l9F7Next('find');
  else if(C.f7stage==='scroll') l9F7Next('shotback');
  else if(C.f7stage==='shotback') l9F7Next('shot');
  else l9F7Skip();
  return true;
}
function l9F7Skip(){
  const C=L9S.cine;
  if(!C||!C.f7stage) return;
  const chain=['door','third','walk','find','scratch','baby','kill','labTalk','transform','leave','plead','return','scroll','shotback','shot','kneel'];
  if(C.f7stage==='baby'){ L9S.f7.hands=8; l9F7Next('kill'); return; }
  const i=chain.indexOf(C.f7stage);
  if(i>=0) l9F7Next(chain[Math.min(chain.length-1,i+1)]);
}
function l9F7Image(img,x,y,w,h,alpha){
  if(!img||!img.complete||!img.naturalWidth) return;
  ctx.save(); ctx.globalAlpha=alpha===undefined?1:alpha;
  const s=Math.max(w/img.naturalWidth,h/img.naturalHeight);
  const dw=img.naturalWidth*s,dh=img.naturalHeight*s;
  ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh); ctx.restore();
}
function l9F7Grade(){
  const g=ctx.createRadialGradient(320,170,40,320,180,390);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,0.76)');
  ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  ctx.fillStyle='rgba(20,48,65,0.08)'; ctx.fillRect(0,0,VW,VH);
  for(let i=0;i<90;i++){
    const x=(i*83+((GAME.time*37)|0))%VW,y=(i*47+((GAME.time*29)|0))%VH;
    ctx.fillStyle=i%3?'rgba(255,255,255,0.025)':'rgba(0,0,0,0.09)'; ctx.fillRect(x,y,1,1);
  }
  P(ctx,0,0,VW,18,'#030305'); P(ctx,0,VH-20,VW,20,'#030305');
}
function l9F7Caption(text){
  ctx.font='10px '+FONT; ctx.textAlign='center'; ctx.fillStyle='rgba(0,0,0,0.65)';
  const w=ctx.measureText(text).width+28; ctx.fillRect(320-w/2,28,w,22);
  ctx.fillStyle='#d5d0c3'; ctx.fillText(text,320,43); ctx.textAlign='left';
}
function l9F7Person(x,y,s,opt){
  const o=opt||{},t=GAME.time;
  const walk=o.walk?Math.sin(t*8)*3:0,skin=o.skin||'#c9a184',coat=o.coat||'#d7dbd8';
  ctx.save(); ctx.translate(Math.round(x),Math.round(y+walk)); ctx.scale(s,s);
  if(o.aya){
    P(ctx,-7,-30,14,25,'#263a4a'); P(ctx,-9,-9,6,10,'#17232d'); P(ctx,3,-9,6,10,'#17232d');
    P(ctx,-11,-57,22,29,'#334d62'); P(ctx,-8,-64,16,10,'#d6c5ae');
    ctx.fillStyle='#252b35'; ctx.fillRect(-10,-68,20,13); ctx.fillRect(-12,-58,4,23); ctx.fillRect(8,-58,4,23);
    P(ctx,-5,-59,3,2,'#2b3038'); P(ctx,3,-59,3,2,'#2b3038');
  }else{
    P(ctx,-7,-28,6,28,'#26313d'); P(ctx,2,-28,6,28,'#26313d'); P(ctx,-10,-3,10,3,'#11141a'); P(ctx,2,-3,11,3,'#11141a');
    P(ctx,-10,-54,20,29,coat); P(ctx,-8,-65,16,14,skin);
    ctx.fillStyle='#3a302a'; ctx.fillRect(-9,-68,18,8); ctx.fillRect(-10,-63,4,12);
    if(o.half){
      ctx.save(); ctx.beginPath(); ctx.rect(0,-69,12,23); ctx.clip();
      P(ctx,-10,-68,20,23,'#687260'); P(ctx,1,-59,5,4,'#d8d0b5'); P(ctx,0,-57,2,2,'#8e1f22');
      P(ctx,3,-51,7,2,'#552328'); P(ctx,1,-66,4,4,'#423e32');
      ctx.restore(); P(ctx,0,-69,1,23,'#392d2b');
    }else{ P(ctx,4,-59,3,2,'#292b2c'); }
    if(o.gun){ P(ctx,7,-43,16,5,'#1b1d21'); P(ctx,10,-38,5,9,'#272023'); }
  }
  ctx.restore();
}
function l9F7Baby(x,y,s,dead){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  const tw=dead?0:Math.sin(GAME.time*17)*2;
  ctx.fillStyle='#777b68'; ctx.beginPath(); ctx.ellipse(0,0,12,7,0,0,6.283); ctx.fill();
  P(ctx,-8,-13+tw,16,13,'#8d917d'); P(ctx,-9,-7+tw,4,10,'#777b68'); P(ctx,6,-7-tw,4,10,'#777b68');
  ctx.beginPath(); ctx.arc(0,-18+tw,10,0,6.283); ctx.fillStyle='#9b9e87'; ctx.fill();
  P(ctx,-6,-20+tw,3,2,'#d5d4bb'); P(ctx,3,-20+tw,3,2,'#d5d4bb');
  P(ctx,-2,-14+tw,5,3,'#401b20');
  ctx.restore();
}
function l9F7DoorDraw(){
  const C=L9S.cine,k=clamp((C.st-0.35)/1.7,0,1),e=k*k*(3-2*k);
  l9F7Image(l9F7Imgs.corridor,-100+e*410,0,VW+160,VH,0.45);
  ctx.fillStyle='#111820'; ctx.fillRect(0,0,VW,VH);
  const dw=330*(1-e*0.88);
  ctx.fillStyle='#28333a'; ctx.fillRect(160,25,dw,315);
  ctx.fillStyle='#3e4b52'; ctx.fillRect(166,31,Math.max(0,dw-12),303);
  ctx.fillStyle='#182229'; ctx.fillRect(183,49,Math.max(0,dw-40),120);
  ctx.fillStyle='#53646a'; ctx.fillRect(187,53,Math.max(0,dw-48),3);
  ctx.fillStyle='#aeb6af'; ctx.fillRect(160+dw-27,178,7,28);
  ctx.fillStyle='rgba(225,239,232,'+(e*0.5)+')'; ctx.fillRect(160+dw,30,260*(e),310);
  if(e>0.15) l9F7Image(l9F7Imgs.corridor,-80,0,VW+160,VH,e);
  l9F7Caption(e<0.2?'七层 · 楼梯间':'门后没有声音。安全得有些不真实。');
}
function l9F7ThirdDraw(){
  const C=L9S.cine,k=clamp(C.st/5.2,0,1);
  l9F7Image(l9F7Imgs.corridor,-180-k*170,-40,VW+300,VH+70,0.9);
  ctx.fillStyle='rgba(5,10,15,0.28)'; ctx.fillRect(0,0,VW,VH);
  const px=lerp(170,360,k);
  l9F7Person(px,288,2,{walk:k<0.96});
  const bx=lerp(115,270,clamp((k-0.35)/0.65,0,1));
  l9F7Baby(bx,314,1.3,false);
  ctx.fillStyle='rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.ellipse(px,292,34,8,0,0,6.283); ctx.fill();
  if(k>0.45) l9F7Caption('楼梯间里，有什么跟着爬了出来。');
}
function l9F7WalkDraw(){
  const F=L9S.f7,k=F.walk/520;
  const off=F.yaw*380;
  l9F7Image(l9F7Imgs.corridor,-F.walk*0.82+off,-22,VW+430,VH+45,1);
  const sh=Math.sin(GAME.time*8)*(F.walk>0&&F.walk<500?2:0);
  ctx.save(); ctx.translate(0,sh);
  if(F.walk>440){
    ctx.fillStyle='rgba(8,16,20,0.82)'; ctx.fillRect(420,88,168,206);
    ctx.strokeStyle='#6d9297'; ctx.lineWidth=2; ctx.strokeRect(426,94,156,194);
    ctx.fillStyle='rgba(163,220,221,0.13)'; ctx.fillRect(434,102,140,178);
    l9F7Person(476,236,0.9,{aya:true}); l9F7Person(532,229,0.9,{coat:'#d5dfdc'});
    ctx.font='9px '+FONT; ctx.fillStyle='#a9d9d6'; ctx.fillText('实验室',471,87);
  }
  if(k>0.78){
    ctx.fillStyle='#26313b'; ctx.beginPath(); ctx.moveTo(245,360); ctx.lineTo(280,269); ctx.lineTo(353,269); ctx.lineTo(399,360); ctx.fill();
    P(ctx,283,283,12,49,'#c2a184'); P(ctx,349,295,12,43,'#c2a184');
  }
  ctx.restore();
  ctx.fillStyle='rgba(0,0,0,0.35)'; ctx.fillRect(0,0,VW,48);
  ctx.font='9px '+FONT; ctx.fillStyle='#9cb0b2'; ctx.fillText(F.walk>=500?'实验室 · 按 E 推门':'WASD 沿走廊寻找绫音 · 鼠标转头',18,65);
  const barW=150; ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fillRect(18,76,barW,2); ctx.fillStyle='#7c9d9e'; ctx.fillRect(18,76,barW*k,2);
  l9F7Grade();
}
function l9F7FindDraw(){
  const C=L9S.cine;
  l9F7Image(l9F7Imgs.lab,-20,0,VW+40,VH,1);
  l9F7Person(238,273,1.45,{aya:true});
  l9F7Person(365,261,1.25,{coat:'#d5dfdc'}); l9F7Person(426,266,1.25,{coat:'#c4cecf'}); l9F7Person(486,274,1.2,{coat:'#ddd7c9'});
  ctx.fillStyle='rgba(164,220,221,0.05)'; ctx.fillRect(0,0,VW,VH);
  l9F7Caption('绫音……她在这里。');
  l9F7Grade();
}
function l9F7ScratchDraw(){
  const C=L9S.cine,k=clamp(C.st/3.2,0,1),blood=clamp((C.st-0.6)/1.6,0,1);
  l9F7Image(l9F7Imgs.corridor,-70,-30,VW+160,VH+70,0.35);
  ctx.fillStyle='#11171c'; ctx.fillRect(0,0,VW,VH);
  ctx.save(); ctx.translate(330,150+Math.sin(GAME.time*2)*2);
  ctx.fillStyle='#293542'; ctx.beginPath(); ctx.moveTo(-74,110); ctx.lineTo(-43,-10); ctx.lineTo(35,-10); ctx.lineTo(72,110); ctx.fill();
  P(ctx,-28,0,57,91,'#1c2731');
  ctx.fillStyle='#b99076'; ctx.beginPath(); ctx.ellipse(0,86,44,18,-0.08,0,6.283); ctx.fill();
  for(let i=0;i<3;i++){ ctx.strokeStyle='#6f2228'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(-20+i*18,77); ctx.lineTo(-6+i*18,94); ctx.stroke(); }
  if(blood){ ctx.fillStyle='rgba(111,15,24,'+blood+')'; ctx.beginPath(); ctx.ellipse(4,94,36*blood,9,0,0,6.283); ctx.fill(); P(ctx,-13,86,6,30*blood,'#71141c'); P(ctx,16,82,4,44*blood,'#571017'); }
  ctx.restore();
  l9F7Caption('脚踝……被什么东西抓伤了。');
  l9F7Grade();
}
function l9F7Hand(x,y,s,flip){
  ctx.save(); ctx.translate(x,y); ctx.scale(flip?-s:s,s);
  ctx.fillStyle='#263445'; ctx.beginPath(); ctx.moveTo(-38,110); ctx.lineTo(-26,3); ctx.lineTo(24,0); ctx.lineTo(45,110); ctx.fill();
  ctx.fillStyle='#c9a184'; ctx.beginPath(); ctx.moveTo(-24,8); ctx.lineTo(20,5); ctx.lineTo(25,43); ctx.lineTo(-20,48); ctx.fill();
  for(let i=0;i<4;i++) P(ctx,-18+i*10,2,8,26,'#c9a184');
  P(ctx,17,15,13,27,'#b78b70'); ctx.restore();
}
function l9F7BabyDraw(){
  const F=L9S.f7,C=L9S.cine,k=F.hands/8;
  l9F7Image(l9F7Imgs.corridor,-160,-50,VW+280,VH+100,0.22);
  ctx.fillStyle='#0a1015'; ctx.fillRect(0,0,VW,VH);
  ctx.fillStyle='rgba(67,92,85,0.12)'; ctx.beginPath(); ctx.ellipse(320,292,180,45,0,0,6.283); ctx.fill();
  const gap=lerp(150,39,k),lift=lerp(0,48,k);
  l9F7Hand(320-gap,220-lift,2.1,false); l9F7Hand(320+gap,220-lift,2.1,true);
  l9F7Baby(320,264,2.3,F.hands>=8);
  ctx.fillStyle='#080b0e'; ctx.fillRect(105,70,430,94);
  ctx.strokeStyle='#3d4a4d'; ctx.strokeRect(105.5,70.5,429,93);
  ctx.font='bold 12px '+FONT; ctx.fillStyle='#d8d1bd'; ctx.textAlign='center';
  ctx.fillText('别让它叫出声。',320,94);
  ctx.font='10px '+FONT; ctx.fillStyle='#9caaa7'; ctx.fillText('交替按 A / D 握紧双手 · 按错会发出声音',320,116);
  ctx.fillStyle='#263034'; ctx.fillRect(140,132,360,5); ctx.fillStyle='#a54b4b'; ctx.fillRect(140,132,360*F.noise/100,5);
  ctx.fillStyle='#c8c3b4'; ctx.font='9px '+FONT; ctx.fillText('动静',140,151); ctx.textAlign='right'; ctx.fillText(F.hands+' / 8',500,151);
  ctx.textAlign='left';
  if(C.flash>0){ ctx.fillStyle='rgba(120,15,20,'+C.flash+')'; ctx.fillRect(0,0,VW,VH); }
  l9F7Grade();
}
function l9F7KillDraw(){
  const C=L9S.cine,k=clamp(C.st/3.1,0,1);
  l9F7BabyDraw();
  ctx.fillStyle='rgba(0,0,0,'+clamp((k-0.45)*1.5,0,0.9)+')'; ctx.fillRect(0,0,VW,VH);
  if(k>0.55) l9F7Caption('……');
}
function l9F7FaceCloseup(){
  const shake=Math.sin(GAME.time*19)*1.5;
  ctx.fillStyle='rgba(2,5,7,0.7)'; ctx.fillRect(0,0,VW,VH);
  ctx.save(); ctx.translate(320+shake,162); ctx.scale(5.5,5.5);
  ctx.fillStyle='#3a302a'; ctx.fillRect(-29,-30,58,19); ctx.fillRect(-31,-20,7,33);
  ctx.fillStyle='#c9a184'; ctx.fillRect(-27,-15,54,52);
  ctx.save(); ctx.beginPath(); ctx.rect(0,-16,28,54); ctx.clip();
  ctx.fillStyle='#687260'; ctx.fillRect(0,-16,29,54);
  P(ctx,5,-5,11,8,'#d8d0b5'); P(ctx,10,-2,3,3,'#8e1f22');
  P(ctx,4,7,18,3,'#3e2225'); P(ctx,9,15,8,8,'#552328');
  P(ctx,19,13,4,17,'#434735'); P(ctx,23,20,3,13,'#434735');
  ctx.restore(); P(ctx,0,-16,1,54,'#392d2b');
  P(ctx,-20,-7,11,3,'#25282a'); P(ctx,-18,-5,3,2,'#ddd7c9');
  P(ctx,-23,15,22,2,'#704038'); P(ctx,-4,15,23,3,'#3e2225');
  P(ctx,20,13,3,3,'#d0c7ad');
  ctx.restore();
  const gy=294+Math.sin(GAME.time*21)*2;
  ctx.fillStyle='#1b1d21'; ctx.fillRect(248,gy,124,19); ctx.fillRect(348,gy+13,22,40);
  ctx.fillStyle='#c9a184'; ctx.fillRect(274,gy+9,39,30); ctx.fillRect(238,gy+30,53,30);
  ctx.fillStyle='#263445'; ctx.fillRect(212,gy+47,84,19); ctx.fillRect(0,VH-19,VW,19);
}
function l9F7LabDraw(mode){
  const C=L9S.cine,t=C.st;
  l9F7Image(l9F7Imgs.lab,-10,0,VW+20,VH,1);
  ctx.fillStyle='rgba(6,14,18,0.25)'; ctx.fillRect(0,0,VW,VH);
  if(mode==='labTalk'){
    l9F7Person(170,283,1.65,{aya:true});
    l9F7Person(392,270,1.35,{coat:'#d5dfdc'}); l9F7Person(470,277,1.3,{coat:'#c4cecf'}); l9F7Person(540,283,1.25,{coat:'#ddd7c9'});
  }else if(mode==='transform'){
    ctx.fillStyle='rgba(3,6,8,0.7)'; ctx.fillRect(0,0,VW,VH);
    const k=clamp(t/4.6,0,1),skin=k<0.45?'#b99076':k<0.75?'#92947c':'#687260';
    ctx.save(); ctx.translate(320,170); ctx.rotate(-0.12);
    ctx.fillStyle='#293542'; ctx.beginPath(); ctx.moveTo(-65,160); ctx.lineTo(-38,-35); ctx.lineTo(40,-35); ctx.lineTo(72,160); ctx.fill();
    P(ctx,-25,-25,52,130,'#1b2630'); ctx.fillStyle=skin; ctx.beginPath(); ctx.ellipse(0,102,47,20,0,0,6.283); ctx.fill();
    for(let i=0;i<5;i++) P(ctx,-30+i*14,88,7,19,k>0.5?'#59634f':'#b99076');
    ctx.strokeStyle='#58212a'; ctx.lineWidth=3;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-24+i*14,100);ctx.lineTo(-13+i*14,121);ctx.stroke();}
    if(k>0.55){ctx.fillStyle='rgba(80,12,20,0.55)';ctx.beginPath();ctx.ellipse(0,125,54,10,0,0,6.283);ctx.fill();}
    ctx.restore();
  }else if(mode==='leave'||mode==='plead'){
    const k=mode==='leave'?clamp(t/4.4,0,1):1;
    const ax=lerp(440,690,k);
    l9F7Person(170,291,1.65,{aya:true,walk:k<1});
    l9F7Person(ax,276,1.35,{coat:'#d5dfdc',walk:k<1}); l9F7Person(ax+67,282,1.3,{coat:'#c4cecf',walk:k<1}); l9F7Person(ax+132,288,1.25,{coat:'#ddd7c9',walk:k<1});
    if(mode==='plead'){
      l9F7Person(lerp(292,382,k),292,1.65,{aya:true,walk:k<1});
      P(ctx,ax+8,224,13,4,'#c5b78f');
    }
  }else if(mode==='return'){
    const k=clamp(t/5.4,0,1);
    if(t<1.35){
      const fall=clamp(t/1.1,0,1);
      ctx.save(); ctx.translate(390+fall*25,270+fall*35); ctx.rotate(fall*1.3);
      l9F7Person(0,0,1.65,{aya:true}); ctx.restore();
      l9F7Person(lerp(450,620,fall),276,1.35,{coat:'#ddd7c9',walk:true});
      P(ctx,382+fall*30,245-fall*35,12,4,'#c5b78f');
    }else if(t<3.0){
      l9F7Person(415,310,1.65,{aya:true}); l9F7Person(500,292,1.7,{gun:true,half:true});
    }else l9F7FaceCloseup();
  }else if(mode==='scroll'){
    ctx.fillStyle='rgba(0,0,0,0.66)'; ctx.fillRect(0,0,VW,VH);
    l9F7Person(320,355,3.2,{gun:true,half:true});
  }
  l9F7Grade();
}
function l9F7ScrollDraw(){
  const F=L9S.f7;
  ctx.fillStyle='rgba(2,3,5,0.88)'; ctx.fillRect(0,0,VW,VH);
  ctx.font='15px '+FONT; ctx.fillStyle='#ddd7c9'; ctx.textAlign='center';
  const lines=storyWrap(L9_F7_SCROLL,'15px '+FONT,480),shown=Math.floor(L9_F7_SCROLL.length*F.scroll);
  let used=0;
  for(let i=0;i<lines.length;i++){
    const n=clamp(shown-used,0,lines[i].length); used+=lines[i].length;
    ctx.fillStyle='rgba(0,0,0,0.8)'; ctx.fillText(lines[i].slice(0,n),320,168+i*28);
    ctx.fillStyle='#ddd7c9'; ctx.fillText(lines[i].slice(0,n),320,167+i*28);
  }
  ctx.textAlign='left';
}
function l9F7ShotbackDraw(){
  const C=L9S.cine,k=clamp(C.st/4.5,0,1);
  l9F7Image(l9F7Imgs.lab,-5,0,VW+10,VH,0.75);
  ctx.fillStyle='rgba(3,5,7,0.5)'; ctx.fillRect(0,0,VW,VH);
  l9F7Person(125,322,3.1,{aya:true});
  l9F7Person(470,316,2.9,{gun:true,half:true});
  ctx.strokeStyle='#c4bca8'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(493,185); ctx.lineTo(436,185); ctx.stroke();
  l9F7Caption('他还在笑。');
  l9F7Grade();
}
function l9F7ShotDraw(){
  const C=L9S.cine,t=C.st;
  l9F7Image(l9F7Imgs.lab,-5,0,VW+10,VH,0.65);
  ctx.fillStyle='rgba(3,5,7,0.55)'; ctx.fillRect(0,0,VW,VH);
  l9F7Person(125,322,3.1,{aya:true});
  if(t<0.35){
    const r=35+Math.sin(t*80)*10;
    ctx.fillStyle='rgba(255,223,146,'+(1-t*2)+')'; ctx.beginPath(); ctx.arc(443,185,r,0,6.283); ctx.fill();
    l9F7Person(470,316,2.9,{gun:true,half:true});
  }else{
    const k=clamp((t-0.35)/2.1,0,1),fall=k*k*(3-2*k);
    ctx.save(); ctx.translate(470,lerp(316,347,fall)); ctx.rotate(fall*1.45);
    l9F7Person(0,0,2.9,{gun:true,half:true}); ctx.restore();
    ctx.fillStyle='rgba(93,10,17,'+clamp((t-0.5)/1.8,0,0.9)+')';
    ctx.beginPath(); ctx.ellipse(469,337,92*clamp((t-0.5)/2,0,1),15,0,0,6.283); ctx.fill();
    for(let i=0;i<12;i++){
      const a=i*2.4,sp=(t-0.35)*60;
      P(ctx,470+Math.cos(a)*sp,315+Math.sin(a)*sp*0.45+sp*sp*0.15,3,2,'#7e1820');
    }
  }
  l9F7Grade();
}
function l9F7KneelDraw(){
  const C=L9S.cine,k=clamp(C.st/7.5,0,1),e=k*k*(3-2*k);
  l9F7Image(l9F7Imgs.lab,-5,0,VW+10,VH,0.6);
  ctx.fillStyle='rgba(2,4,6,0.58)'; ctx.fillRect(0,0,VW,VH);
  ctx.fillStyle='rgba(91,10,17,0.85)'; ctx.beginPath(); ctx.ellipse(470,340,95,14,0,0,6.283); ctx.fill();
  ctx.save(); ctx.translate(125,lerp(322,350,e)); ctx.scale(3.1,3.1); ctx.rotate(e*0.18); l9F7Person(0,0,1,{aya:true}); ctx.restore();
  if(e>0.5){ l9F7Hand(102,lerp(260,303,e),1.15,false); l9F7Hand(151,lerp(260,303,e),1.15,true); }
  ctx.fillStyle='rgba(0,0,0,'+clamp((k-0.72)*2,0,0.78)+')'; ctx.fillRect(0,0,VW,VH);
  if(k>0.82){ctx.font='14px '+FONT;ctx.fillStyle='#cfc8b9';ctx.textAlign='center';ctx.fillText('终',320,178);ctx.textAlign='left';}
  l9F7Grade();
}
function l9F7Draw(){
  const C=L9S.cine,s=C.f7stage;
  if(s==='door') l9F7DoorDraw();
  else if(s==='third') l9F7ThirdDraw();
  else if(s==='walk') l9F7WalkDraw();
  else if(s==='find') l9F7FindDraw();
  else if(s==='scratch') l9F7ScratchDraw();
  else if(s==='baby') l9F7BabyDraw();
  else if(s==='kill') l9F7KillDraw();
  else if(s==='transform') l9F7LabDraw('transform');
  else if(s==='leave'||s==='plead'||s==='return') l9F7LabDraw(s);
  else if(s==='scroll') l9F7ScrollDraw();
  else if(s==='shotback') l9F7ShotbackDraw();
  else if(s==='shot') l9F7ShotDraw();
  else if(s==='kneel') l9F7KneelDraw();
  else l9F7LabDraw('labTalk');
}

/* ==================== 第九关 · 中央大厦 ==================== */
function makeTowerLevel(){
  return {
    id:'tower', name:'中央大厦',
    hint:'雨夜的中央大厦。先把楼下的丧尸引开，再一层一层打上去——绫音在第七层。',
    time:999999, objective:'boss',
    rain:[54,1.35,1.1],
    solid:L9SOLID,
    noDyson:true,
    sneak:true,
    get noCrosshair(){ return L9S.area==='tower'&&(L9S.floor===5||L9S.floor===7); },
    hideItemsHud:true,
    hideTimer:true,
    flashSize:20, flashY:104,
    buildArt:l9BuildArt,
    buildMap:l9BuildMap,
    tileDraw:l9TileDraw, tileCol:l9TileCol,
    decal:l9Decal,
    underWorld:l9UnderWorld,
    extraLight:l9ExtraLight,
    lightRadius:l9LightRadius,
    darkAlpha:l9DarkAlpha,
    camBiasY:-30,
    camAdjust:l9CamAdjust,
    overlay:l9Overlay,
    hud:l9Hud,
    items:[],
    props:l9Props,
    reset:l9Reset,
    events:[],
    pickItem:l9PickItem,
    itemArt:l9ItemArt,
    update:l9Update,
    updateEnemies:l9UpdateEnemies,
    onPlayerClick:l9PlayerClick,
    entities:l9Entities,
    drawEntity:l9DrawEntity,
    drawPlayerExtra:l9DrawPlayerExtra,
    playerMul:()=>l9F6Locked()?0:(L9S.equip.hat?1.2:1)*(l9Charging()?0.5:1),
    tileMul:(t)=>(L9S.area==='tower'&&L9S.floor===4&&t===L9_T.ACID)?L9_F4_ACID_MUL:1,
    dangerDist:()=>{
      if(L9S.floor===5) return L9S.nearest;
      if(L9S.floor===4){
        let m=L9S.nearest;
        for(const p of L9S.paras){ const d=dist(player.x,player.y,p.x,p.y); if(d<m) m=d; }
        return m;
      }
      const d=l9NearestDog();
      return d?dist(player.x,player.y,d.x,d.y):L9S.nearest;
    },
    goalDone:l9GoalDone,
    onGoalDone:l9OnGoalDone,
    cineUpdate:l9CineUpdate,
    cineDraw:l9CineDraw,
    cineAdvance:l9CineAdvance,
    cineSkip:l9CineSkip,
    get winMsg(){ return L9S.floor===7?'故事结束 · 中央大厦':L9S.floor===6?'鬼母已死 · 继续向上':L9S.floor===5?'找到楼梯 · 继续向上':L9S.floor===4?'巨兽已死 · 上五楼':L9S.floor===3?'三层清理完毕':L9S.floor===2?'二层清理完毕':'一层清理完毕'; },
    startMsg:'中央大厦',
    resultStats:l9ResultStats,
    get resultTitleWin(){ return L9S.floor===7?'终幕':L9S.floor===6?'击败鬼母':L9S.floor===5?'找到楼梯':L9S.floor===4?'上五楼':L9S.floor===3?'上四楼':L9S.floor===2?'上三楼':'上二楼'; },
    resultTitleFail:'你倒在了中央大厦',
    menu:{cx:48*32,cy:22*32,patrol:[
      {x:44*32,y:20*32,p:2.4},{x:52*32,y:24*32,p:2.8},
    ]},
    menuChar:l9MenuChar,
    dysonSpawn:()=>({x:-9999,y:-9999}),
    dysonSpeed:()=>0,
    introQuick:true,
    get hintText(){
      if(L9S.area==='tower'&&L9S.floor===6)
        return 'WASD 移动 · 左键攻击 · Q 换武器 · 巨人杀手双倍 · 红色预警出现后躲开';
      if(L9S.area==='tower'&&L9S.floor===5)
        return 'WASD 移动 · 右键开关手电 · 按住左键照向鼠标 · 停步可冻结护士 · 找到楼梯';
      if(L9S.area==='tower'&&L9S.floor===4)
        return 'WASD 移动 · 左键攻击 · Q 换武器 · R 装备栏 · E 交互 · 心脏暴露了用枪打';
      return L9S.area==='tower'&&L9S.floor===3
        ? 'WASD 移动 · 左键攻击 · F 喷射 · Q 换武器 · R 装备栏 · E 交互 · Shift 静步'
        : 'WASD 移动 · 左键攻击 · Q 换武器 · R 装备栏 · F 扔骨头 · E 交互 · Shift 静步';
    },
    hintExit:{x:-9999,y:-9999},
    introDoor:{x:-9999,y:-9999},
    tutTitle:'中 央 大 厦',
    tut:[
      '第一段：走出仓库回到车上，绫音会发来短信「维特，快跑！」',
      '回复只是气氛，不影响后面的路；开车到中央大厦楼下',
      '广场全是丧尸：用散弹枪打那辆车 4 枪引爆，把它们都引到火堆边',
      '然后按住 Shift 静步，从北边溜进大堂——广场上一口就死',
      '第二段：一层有 50 只普通丧尸，砍刀一刀一只；你有 3 滴血',
      '止疼药回一滴血，护盾挡一次，鞋子提速，子弹补散弹枪',
      '按 R 打开装备栏：把仓库里的巨人杀手和安全帽装到身上',
      'Q 在巨人杀手 / 骨锤 / 砍刀 / 散弹枪之间切换；枪声会招来附近的丧尸',
      '清完 50 只后会窜出一只丧尸狗：它比你快一倍半，会撕咬和扑击',
      '打赢它，走到它背后的楼梯口按 E 上二楼',
      '二层是 5 只丧尸狗，硬冲很难：捡骨头，按 F 朝鼠标方向扔出去',
      '狗会跑去啃骨头，趁它低头的时候砍它——啃骨头的狗不会咬你',
      '全灭后地上掉骨锤，按 E 拾取：左键 30 伤害，1.5 秒一下',
      '按住右键 0.8 秒蓄满（移速减半），左键砸出 50 伤害 + 中心眩晕 1 秒，5 秒一次',
      '三层是废弃食堂：30 只普通丧尸，外加一只裸露的白皮肥胖丧尸',
      '肥胖丧尸 500 血、走得很慢，近战砍不动它——只能用散弹枪打',
      '它每秒从嘴里吐出 15 只蟑螂，场上最多 450 只，爬得比你快一倍',
      '被蟑螂咬到不会直接掉血：减速 3 秒并叠一层伤口，最多 3 层',
      '1 层不掉血，2 层每 15 秒 -1 滴，3 层每 9 秒 -1 滴；停咬 18 秒伤口降 1 层',
      '止疼药能止血并回一滴血；地上捡杀虫剂，按 F 朝鼠标喷射',
      '杀虫剂喷出扇形滞留雾，只杀蟑螂，最多 7 喷，捡罐补 4 发；不影响左右键攻击',
      '清光 30 只丧尸并打死肥胖丧尸，走到楼梯口按 E 上四楼',
      '四层整层都是那只巨兽的身体：肉壁当墙、肋骨当柱、胃壁当地面',
      '它没有会跑的本体——你要打爆散布在体内的 3 颗心脏，共 3000 血',
      '心脏大部分时间缩在肉壁里（无敌），会周期性暴露，暴露了才能用枪打',
      '近战砍不动心脏；每炸一颗进入下一阶段，心脏暴露的窗口越来越短',
      '散弹枪打暴露的心脏最有效；巨人杀手对触手和心脏怪物双倍伤害',
      '环境会攻击你：胃壁蠕动把你推开、胃酸池更多，踩上去掉血减速',
      '肉须触手会横扫（近战可砍断，会再生），毛孔孵出寄生虫追咬你',
      '每颗心脏炸出 100 血心脏怪物追击；被它碰到一次就死，清掉三只才开机关',
      '每颗心脏掉一块钥匙碎片，靠近会自动拾取；集齐三块后去楼梯口按 E',
      '机关是第一人称：按住右键拖动碎片，左键放入，按 Q 切换手持物',
      '三块碎片各有对应槽位，放错会退回手中；全部归位后再按 E 上五楼',
      '五层停电，只能看见身边三倍人物身高的范围，亮度约 70%，圈外全黑',
      '手电默认关闭：右键开关，按住左键让光束照向鼠标，不按则跟着朝向',
      '手电开启时每秒消耗电量，关闭不耗电；电池总共只能持续照亮 30 秒',
      '5 名丧尸护士一直知道你在哪，速度和你一样；你走她们才走，你停她们就停',
      '停止时她们也不会抓你；但重新起步就会继续逼近，被任何一名碰到立即失败',
      '这一层不能攻击，也没有回血道具；摸到楼梯口会自动通关',
      '六层是鬼母的巢穴：10000 血，剩 7000 / 4000 血时进入二 / 三阶段',
      '一阶段躲开狂抓和血块，也别靠近它腹部探出的婴儿',
      '二阶段躲跳砸，蛛丝会减速；密集放射蛛丝会叠中毒伤口',
      '三阶段冲撞会让你眩晕 1 秒，四向巨网会束缚 2 秒并叠中毒',
      '虫茧 30 秒后孵出 1 血人形蜘蛛；提前打破能省掉很多麻烦',
      '鬼母跑到中央后身体无敌，只有啃咬时伸下的头颅能打',
      '躲开左右前爪，偶尔还有中间的嘴咬；巨人杀手对所有阶段双倍',
    ],
    story:{
      failTitle:'你倒在了中央大厦',
      fail:'雨还在下。大厦的灯一层一层亮着，只是再没有人往上走了。',
      timeoutTitle:'', timeout:'', eatenTitle:'', eaten:'',
      get win(){
        if(L9S.floor===7) return '血清没能救他。维特用自己的最后一课，替所有人完成了这场拯救。雨仍在下，中央大厦的灯一层层熄灭，只留下实验室里绫音跪地的背影。';
        if(L9S.floor===6) return '鬼母的蛛躯终于停止了蠕动，缠满四肢的蛛网一根根松开。维特踩过满地的虫茧，抬头望向更高处——刚才那个女人不是绫音，但绫音一定还在等他。';
        if(L9S.floor===5) return '手电的光在空病房里扫过最后一遍。五名护士的脚步停在门外，维特摸到向上的楼梯，推开门继续往七层跑。';
        if(L9S.floor===4) return '第三颗心脏炸开的瞬间，整层肉壁猛地松弛下来，蠕动静止了。维特捡起三块钥匙碎片，在楼梯口把齿纹、环印和棱柱一一嵌入锁盘。锁芯转动，门后的阶梯露了出来——再上一层，就能靠近绫音了。';
        if(L9S.floor===3) return '肥胖丧尸瘫在翻倒的餐桌之间，地上的蟑螂被雾气泡成一片黑壳。维特跨过那摊黏液，走向通往四楼的台阶——绫音还在第七层。';
        return L9S.floor===2
          ? '最后一只丧尸狗倒下了。维特捡起那把骨头拼成的锤子，掂了掂——通往三楼的楼梯口开了。'
          : '丧尸狗倒在楼梯口前。维特抹了把脸上的血，抬头看向通往二楼的台阶——绫音还在第七层。';
      },
    },
  };
}