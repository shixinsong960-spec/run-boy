/* ==================== RUN BOY · 第七关：皮特家 ====================
    bosses 之后的剧情：长街东段被丧尸堵住 → 皮特在二楼喊话 → 爬梯 → 被抓脚 → 散弹枪特写
   → 进屋 → 二楼道谢 → 下楼大吃 → 柴刀伏笔。
   本文件只声明函数与常量，不读取引擎全局（它在内联引擎之前加载）。
   街道带（瓦片行，自上而下）：
     12..18 后墙带（爬梯 + 二楼亮窗小阳台）
     19..23 后院（东西向横巷）+ 两侧街屋的后屋带
     24..32 皮特家正面（阳台 + 正门 + PETE 招牌）
     33..36 北人行道   37..44 大街   45..48 南人行道   49..57 南侧立面
   后巷是 T 字形：竖画从人行道两栋楼之间的缺口一路向北穿到院墙根，
   横画沿后墙根向东铺到爬梯底下。维特钻进竖画就触发剧情。
   室内是第二张地图：zone='house' 时整图重建，二楼（左卧室上着锁、还整个盖了顶，从外面看不见屋里 ·
   过道 · 右卧室）/ 楼梯 / 一楼（冰箱 · 餐桌 · 墙上的柴刀）。最后这一截是能让玩家自己走的，两层楼都能串着走。 */

const L7T={WF:70,KF:71,IW:72,ST:73,RG:74,FR:75,TB:76,CN:77,BED:78,ALP:79,DR:80,RF:81,SP:82};
const L7SOLID=[L5T.BD,L5T.FN,L5T.RB,L5T.VEH,L7T.IW,L7T.FR,L7T.TB,L7T.CN,L7T.BED,L7T.DR,L7T.RF,L7T.SP];
const L7W=[12,18], L7Y=[19,23], L7H=[24,32], L7SWN=[33,36], L7AS=[37,44], L7SWS=[45,48], L7SB=[49,57];
const L7_X0=2, L7_X1=93;
const L7_ALLEY={x0:30,x1:32};                 // 巷子的竖画（两栋楼之间的缺口）
const L7_BAR={x0:29,x1:45,y0:19,y1:20};       // 巷子的横画（沿后墙根铺到爬梯底下）
const L7_HOUSE={tx:36,ty:24,tw:15,th:9};
const L7_CX=Math.round((L7_HOUSE.tx+7)*32+16);      // 皮特家中线：正门 / 阳台 / 爬梯同一列
const L7_BALC={x:L7_CX,y:L7_HOUSE.ty*32+128};        // 街面那侧的二楼阳台（喊话处）
const L7_LAD={x:L7_CX,y:(L7Y[0])*32};                // 爬梯脚（院子北墙根）
const L7_WIN={x:L7_CX,y:L7_LAD.y-88};                // 爬梯顶的二楼亮窗台
const L7_FRONT={x:L7_CX,y:(L7SWN[1]-1)*32+16};       // 被堵住时站的位置（正门前的斑马线）
const L7_TJUNC={x:(L7_ALLEY.x0+1)*32+16,y:L7_BAR.y1*32+24};  // T 字口：竖画和横画交汇的那块石板
const L7_SPAWN={x:8*32+16,y:(L7AS[0]+4)*32+16};
/* 街中段的两处路口（路灯口 · 巷口）：走过一处，被抓咬就退回这一处重走，剧情不重播。
   第 0 项是街口本身——一处都还没走过，只能退回起点 */
const L7_CHK=[{x:L7_SPAWN.x,y:L7_SPAWN.y},{x:22*32+16,y:(L7AS[0]+4)*32+16},{x:33*32+16,y:(L7AS[0]+4)*32+16}];
const L7_ZN=20;      // 街上同时养着这么多只
const L7_BITE=34;    // 贴到这个距离就是一口，静步也救不了
const L7_BLOCKS=[{tx:2,tw:28,pal:'stone'},{tx:33,tw:3,pal:'wood'},
                 {tx:51,tw:20,pal:'brick'},{tx:71,tw:23,pal:'pale'}];
const L7_SBLOCK=[{tx:2,tw:24,pal:'brick'},{tx:28,tw:22,pal:'pale'},
                 {tx:52,tw:20,pal:'stone'},{tx:74,tw:19,pal:'wood'}];
const L7_PAL={
  brick:{wall:'#6b5a52',wallD:'#4b3f39',trim:'#33302e',win:'#1a222d',lit:'#ffcf82'},
  stone:{wall:'#586064',wallD:'#3d4448',trim:'#2b3033',win:'#141d26',lit:'#9ad6ff'},
  wood:{wall:'#6a5844',wallD:'#4a3c2d',trim:'#302a23',win:'#1a2228',lit:'#ffd27a'},
  pale:{wall:'#7d7f72',wallD:'#5a5c51',trim:'#2f3129',win:'#171d22',lit:'#ffe0a0'},
};

/* ---------- 台词（照原稿，一字不改） ---------- */
const L7_TALK1=[
  {who:'皮特',text:'嘿！年轻人，我的院子后面有个爬梯你快上来！'},
  {who:'维特',text:'啊！太好了。'},
  {who:'皮特',text:'快！'},
];
const L7_TALK2=[
  {who:'维特',text:'谢谢你。'},
  {who:'皮特',act:'用布擦了擦枪管',text:'没事了，年轻人，别担心。'},
  {who:'维特',text:'哦，真是太感谢你了。'},
  {who:'皮特',act:'指了一下一楼',text:'那里还有很多食物，我一个人根本吃不完。'},
];
const L7_TALK3=[
  {who:'维特',text:'真不知道该怎么感谢你，我是维特。'},
  {who:'皮特',text:'皮特。'},
  {who:'皮特',text:'如果不知道怎么感谢我的话，就去帮我磨一下后面的柴刀吧，沾了太多血都锈掉了。'},
  {who:'维特',text:'我已经吃饱了，都交给我吧。'},
];
/* 磨完刀，皮特走过来交代正事（用户原稿，台词一字不改）。
   前三句还在一楼东墙（chat），第四句起切到二楼阳台的第一人称（balc）；
   point 标在「看见对面那栋房子了吗」那句上，特写里皮特的那条胳膊就靠它抬起来 */
const L7_TALK4=[
  {who:'皮特',text:'年轻人手脚就是麻利。'},
  {who:'维特',text:'吃了你的食物，这是应该干的。'},
  {who:'皮特',text:'好了，聊点正事吧。'},
  {who:'维特',text:'……'},
  {who:'皮特',text:'我知道，你箱子里装的是血清，你是要送去中央大厦吧。'},
  {who:'维特',text:'是。'},
  {who:'皮特',text:'帮我个忙，完成了我会告诉你中央大厦的捷径怎么走。'},
  {who:'维特',text:'不会是用那把砍刀去砍那些怪物吧。'},
  {who:'皮特',act:'指了指街对面',point:1,text:'你还真聪明，看见对面那栋房子了吗？'},
  {who:'维特',text:'所以呢？'},
  {who:'皮特',text:'我需要去确认一下我的好友还活着没有，在你来之前一周就已经收不到他的消息了。'},
  {who:'维特',text:'……'},
  {who:'皮特',act:'望着楼下',text:'我们之前会站在阳台用文字互相交流，他告诉我他的食物要吃完了，需要我帮助他们一家人。'},
  {who:'维特',text:'隔了一个街道，扔也扔不过去吧，何况以你们的身体。'},
  {who:'皮特',text:'是的，所以我需要你跟着我去看看，拿上那把砍刀。'},
  {who:'维特',text:'下面可都是怪物，我试试能不能扔块牛肉过去。'},
  {who:'皮特',text:'不用了，我只是想去确认一下他们是不是死了，别浪费我们的食物。'},
  {who:'维特',text:'那该怎么过去，我可不想送命，我还要去送血清。'},
  {who:'皮特',text:'等傍晚落日的时候，这些家伙会安静下来，那时候咱们慢慢摸过去。'},
  {who:'维特',text:'……'},
];
const L7_TALK4_1F=3;                               // 前 3 句在一楼谈，剩下的在二楼阳台
/* 沙发上的等待（用户 2026-11-11 写定，原文照抄）：坐定、报时 18:20 以后开腔，
   说话时落日冻住，等玩家点完最后一句再接着往下沉 */
const L7_TALK_SOFA=[
  {who:'维特',text:'我们就这么干坐着？'},
  {who:'皮特',text:'电视没有信号，你是知道的。'},
  {who:'维特',text:'……'},
];
/* 屋里随便走动时，二楼那扇锁着的门唯一的一句戏：没人解释过为什么 */
const L7_LOCKTALK=[
  {who:'维特',act:'拧了拧门把手',text:'……这扇门从外面上着锁。'},
  {who:'皮特',text:'那间别进去。'},
  {who:'维特',act:'把手放了回去',text:'……好。'},
];
const L7_NAMECOL={'维特':'#efe9d8','皮特':'#ffc98a','丧尸':'#a8c878','旁边':'#a8a4b4','旁白':'#a8a4b4','绫音':'#f0b6c8'};

/* ---------- 天黑以后那三段的台词（用户 2026-11-04 写定，原文照抄，act 是我加的舞台提示） ---------- */
const L7_TALK5=[                                  // 摸过大街那四句
  {who:'皮特',text:'现在是好机会，我们快摸到对面去！'},
  {who:'维特',text:'那刚才给我砍刀的意义在哪？'},
  {who:'皮特',act:'把食指竖在唇前',text:'嘘……'},
  {who:'维特',text:'……'},
];
const L7_TALK6=[                                  // 对面那扇锁着的门前
  {who:'维特',text:'你怎么有他家的钥匙？'},
  {who:'皮特',text:'别惊讶，这条街上大多数房子的钥匙我都有。'},
  {who:'维特',text:'你是说……'},
  {who:'皮特',text:'是的，我是一名职业房东。好了，快进去吧。'},
];
const L7_TALK7=[                                  // 进屋那一句
  {who:'皮特',act:'摆了摆手，往二楼指了指',text:'你去楼上看看，我去他家车库看看，你一时半会找不到车库在哪。'},
];
/* 楼上那两间：一句书房、一句书桌，都是维特自己嘀咕（用户只写了「全是计算机相关的书籍」） */
const L7_TALKS1=[
  {who:'维特',act:'抽出一本翻了翻',text:'《C 程序设计语言》《TCP/IP 详解》《编译原理》……一整面墙，全是计算机的书。'},
  {who:'维特',act:'又塞回去',text:'这年头还有人把这种书写成书。'},
];
const L7_TALKS2=[
  {who:'维特',act:'看了看摊开的那一页',text:'屏幕上还停在一段没跑完的程序。这屋里的活儿是被打断的。'},
];
/* 照片看完那两句（用户原稿，逐字） */
const L7_TALK8=[
  {who:'维特',text:'奇怪，为什么这家只有年轻人的生活痕迹？'},
  {who:'维特',text:'我得去问问皮特。'},
];
/* 冰箱那一摊（用户原稿，逐字） */
const L7_TALK9=[
  {who:'维特',act:'捂住口鼻',text:'哦！天啊，臭死了。'},
  {who:'维特',text:'为什么有这么多腐烂的食物，皮特不是说他们一家没有食物了吗？'},
];
/* 门里门外那七句（用户原稿，逐字）。「皮特，你在干嘛？」是维特跑去门口大喊的那一句 */
const L7_TALK10=[
  {who:'维特',act:'拍门',text:'皮特，你在干嘛？'},
  {who:'皮特',text:'对不起维特，你先呆在这两天，等血清发挥作用了我就来接你。'},
  {who:'维特',text:'你原来想骗走血清！'},
  {who:'皮特',text:'我检查过了，他们家的水源没有被中断，如果只是饿肚子的话撑两天没关系的，对不起维特。'},
  {who:'维特',text:'你在说什么傻话？快放我出去！'},
  {who:'皮特',text:'等我，维特。'},
  {who:'维特',act:'砸了一下门板',text:'快放我出去！你这个该死的混蛋！'},
];
/* 玻璃看完，转过身来那四句（用户原稿，逐字） */
const L7_TALK11=[
  {who:'维特',text:'原来是这样！这里根本没有老人，也不缺食物。'},
  {who:'维特',text:'可恶，被骗了，虽然不知道他骗走我的血清为了什么，但肯定不是好事。'},
  {who:'门外',text:'噢……'},
  {who:'维特',text:'可恶，丧尸都被他吵醒了，还是得赶快回去，谁知道他会不会来救我。'},
];
/* 杀回皮特家之后（用户口述，台词逐字，一个标点都不改）：进门 → 客厅 → 二楼 → 锁着的门 */
const L7_TALK12=[
  {who:'维特',text:'血清果然不见了……'},
  {who:'旁边',text:'哄……'},
  {who:'维特',text:'那是什么？在二楼？'},
];
const L7_TALK13=[
  {who:'维特',text:'好像是从那间锁住的房间里传来的。'},
  {who:'皮特',text:'冷静，玛丽，哦，我会救你的。'},
  {who:'维特',text:'是皮特的声音！'},
  {who:'皮特',text:'冷静！'},
  {who:'旁边',text:'铁链拖动声和女人的嘶吼声不断从房间里传来……'},
];
/* 推开门撞见的那九句（用户原稿，逐字）。第五句皮特抓狂：对话框上会抖着画一张他的脸 */
const L7_TALK14=[
  {who:'皮特',text:'你是怎么跑进来的？！'},
  {who:'维特',text:'皮特，原来你……'},
  {who:'皮特',text:'对不起，我别无选择，我不能放弃我的爱人，她任劳任怨了一辈子，我不能丢下她……'},
  {who:'维特',text:'我懂了，但是血清并不一定能救她啊。'},
  {who:'皮特',rage:1,text:'你说什么？！你就是不想让我用血清！'},
  {who:'维特',text:'这个血清需要送去研究解药，到时候所有人都能得救了。'},
  {who:'皮特',text:'你相信他们会把解药免费给大家用吗？'},
  {who:'维特',text:'……'},
  {who:'皮特',text:'谁也拦不住我！包括你！'},
];
/* 铁链崩断、针管落地之后那六句（用户原稿，逐字） */
const L7_TALK15=[
  {who:'皮特',text:'玛丽，是我啊！'},
  {who:'丧尸',text:'吼！'},
  {who:'维特',text:'皮特先生，我来救你！'},
  {who:'皮特',text:'不用了，我相信玛丽不会伤害我。'},
  {who:'维特',text:'她马上就要咬到你了！皮特先生！'},
  {who:'皮特',text:'……好吧，你快去我卧室里拿手枪。'},
];
/* 拿枪回来那一截（用户原稿，逐字）：前三句是两人还在地上挣扎时，
   后三句是枪响之后。节奏（瞄准 3.5 秒自动扣扳机、枪响后 1.15 秒接话）是我定的 */
const L7_TALK16=[
  {who:'皮特',text:'对不起，玛丽，对不起。'},
  {who:'维特',text:'皮特，把头移开一点，我没有开枪职业照。'},
  {who:'皮特',text:'快动手吧，妈的，我求求你了！'},
];
const L7_TALK17=[
  {who:'皮特',text:'哦，哦……'},
  {who:'维特',text:'虽然我不知道她跟你是什么关系，但是我很抱歉。'},
  {who:'皮特',text:'没事了。'},
];
/* 一枪之后（用户原稿逐字）：出门 → 皮特带路 → 绫音来电。
   鬼脸那一拍的分镜、时长、手机嗡嗡声的落点都是我拟的 */
const L7_TALK18=[
  {who:'皮特',text:'走吧，我送你去你要去的地方。'},
  {who:'维特',text:'中央大厦。'},
  {who:'皮特',text:'我知道有条近路。'},
  {who:'旁白',text:'嗡嗡嗡……'},
  {who:'维特',text:'是我的手机！'},
  {who:'皮特',text:'那还等什么？快接起来！'},
  {who:'维特',text:'喂！'},
  {who:'绫音',text:'喂！皮特，我在中央大厦了，但是我被困在7楼，我好怕……'},
  {who:'维特',text:'绫音！我马上去救你！别怕。'},
  {who:'皮特',text:'哦，还有这种老套的剧情，是哪个土老帽编剧想到的？'},
];
const L7_TALK19=[
  {who:'维特',text:'我们马上就到了，等着我绫音！'},
  {who:'绫音',text:'等等维特！等等！'},
  {who:'维特',text:'怎么了？'},
  {who:'绫音',text:'你们千万别……'},
  {who:'旁边',text:'嘟嘟嘟……'},
  {who:'维特',text:'绫音！绫音！'},
  {who:'皮特',text:'又是这种桥段，好了，少年，我们得快点了，不然女主角该等累了。'},
];
/* 鬼脸那一拍：扭头 → 凑到镜头前 → 双手拍在画面两边 → 鬼脸 → 切回原样 */
const L7_GAG={turn:0.55,walk:1.75,grab:2.35,face:2.85,hold:5.0,cut:5.6,end:6.0};
/* 跟着皮特走（用户 2026-11-13 定）：长街 = 第六关 boss 街的四倍（92 格 ×32px ×4），
   皮特 1.5 倍速，每个街区口停下等。台词是用户原稿，逐字照抄 */
const L7_TALK20=[
  {who:'皮特',text:'按你这个速度，你的女朋友可能等不到救援了。'},
  {who:'维特',text:'来这里干嘛？'},
  {who:'皮特',text:'本来想走近路，但是发现街上的丧尸不知为何都死了，我们直接开车去。'},
];
const L7_FOLLOW_LEN=4*92*32;                       // 11776px
const L7_FOLLOW_STOPS=[2944,5888,8832,11560];      // 三个街区口 + 东头那面院墙
const L7_FPETE_SPD=126;                            // 玩家 84 的 1.5 倍
const L7_FPLAYER_SPD=84;
const L7_F_WAIT=132;                               // 街口等：玩家进这个距离，皮特继续走
const L7_F_TALK=118;                               // 最后一个街口：进这个距离触发三句
const L7_F_LANE=262;                               // 皮特走的那条车道（和废车错开）
const L7_F_MINY=202, L7_F_MAXY=340;
/* 四条街区的废车：都压在人行道/外侧车道（204..240 / 288..324），
   中间 262 那条给皮特留空，玩家要绕 */
const L7_FWRECKS=[
  {x:520, y:222, w:104,h:36, t:0, a:-0.06},
  {x:1500,y:306, w:98, h:34, t:1, a:0.05},
  {x:2260,y:220, w:116,h:40, t:2, a:-0.11},
  {x:3140,y:310, w:100,h:34, t:0, a:0.08},
  {x:3980,y:210, w:212,h:52, t:3, a:-0.03},
  {x:4900,y:306, w:96, h:34, t:1, a:0.1},
  {x:5760,y:218, w:104,h:36, t:0, a:-0.07},
  {x:6620,y:308, w:112,h:38, t:2, a:0.04},
  {x:7440,y:214, w:98, h:34, t:1, a:-0.12},
  {x:8280,y:306, w:104,h:36, t:0, a:0.06},
  {x:9160,y:212, w:154,h:42, t:3, a:-0.05},
  {x:9920,y:308, w:100,h:34, t:1, a:0.09},
  {x:10720,y:218,w:106,h:36, t:0, a:-0.08},
  {x:11320,y:306,w:112,h:38, t:2, a:0.03},
];
const L7_RE={aim:3.5,post:1.15};
/* 回皮特家：从南墙门内侧走到餐桌南边那块空砖，两段路点 */
const L7_RET_WP=[{x:35*32+16,y:33*32+20},{x:35*32+16,y:29*32+16}];
/* 那把锁：四位数 1987（密码和下面三条线索都是我拟的，等用户过目）。
   键盘 3×4：1-9 / C 0 ←，四位满了自动验一次 */
const L7_LOCKCODE='1987';
const L7_LOCKUI={x0:217,y0:126,kw:62,kh:40,gap:10,disp:{x:217,y:76,w:206,h:40}};
const L7_LOCKKEYS=['1','2','3','4','5','6','7','8','9','C','0','←'];

/* 杀回皮特家那一截：砍刀两种打法、丧尸两种扑法。
   2026-11-11 用户嫌太难（「丧尸全部一起扑上来，而且速度这么快，玩家怎么反应」）：
   移动和攻击节奏统一降到 0.6 倍 —— 追击 67.2→40.32、扑/冲位移 260/320→156/192，
   蓄力 1.0→1.67 秒、出手间隔 2.1→3.5 秒；扑/冲的持续时长按 1/0.6 拉长，位移距离不变 */
const L7_FIGHT_RATE=0.6;
const L7_FSPD=67.2*L7_FIGHT_RATE;
const L7_FIGHT={n:20, hp:30, swing:20, fan:30, cd:0.5, fanCd:0.7,
  swingR:66, swingHalf:0.62, fanR:96, fanHalf:1.02, chargeT:0.55,
  wind:1.0/L7_FIGHT_RATE, biteR:52, dashR:118,
  biteSp:260*L7_FIGHT_RATE, dashSp:320*L7_FIGHT_RATE, dashD:96,
  biteT:0.22/L7_FIGHT_RATE, dashT:0.32/L7_FIGHT_RATE,
  atkCd:2.1/L7_FIGHT_RATE};

/* ---------- 关卡状态 ---------- */
const L7S={
  zone:'street',       // 'street' | 'house' | 'tb'（街对面那栋）
  ready:false,
  spawnT:0, dustT:0, herd:false, near:0, zoms:[], parts:[],
  cine:false, stage:'look', t:0, st:0, entry:'street', cutDone:false, way:0,
  line:0, chars:0, acc:0, pause:0, talk:null,
  pete:0, climb:0, climbFrom:0, grabs:0, ended:false,
  fridgeDoor:0, fridgeJig:0, eatT:0, bites:0, biteT:0, flash:0, shakeT:0,
  takeT:0, took:0, setT:0, caseDown:0, caseLand:0,
  pux:0, puy:0, pn:0,
  stepT:0, pushes:0, walked:0, lx:0, ly:0, minD:9999, outT:0, frontT:0,
  free:false, nearKnife:false, nearLock:false, nearProp:null, eHeld:false, homeT:0,
  grindWin:false, dipTo:'', sit:0, sitP:0, sunT:0, ptA:0, sofaTalk:0, sofaHold:0,
  night:false, machTaken:false, knife:false, outDoor:0,
  snT:0, snHeat:0, snAlert:null, snFail:0, snRetry:0, snDone:false,
  snPh:0, snEye:null, snLockX:0, snLockY:0, nearTb:false,
  tbOpen:0, tbPX:0, tbPY:0,
  tbIn:0, tbUp:0, tbGar:0, tbGone:false, tbWalk:false, tbInDone:false, pWay:0, tbStep:false, tbT:0, tb2:false,
  tbFr:0, tbSeen:false, tbFly:0, tbSlam:false, barLine:-1, tbUp2:false,
  wakeDone:false, fight:false, fightCd:0, charge:0, charging:false, slash:null,
  fightKills:0, fightRetry:0, fightInv:0, fightHit:0, fightHitT:0, fightCapZ:null,
  fightX:0, fightY:0, fightPicks:[], nearPete:false, lHeld:false, rHeld:false,
  peteX:0, peteY:0, peteDir:3, peteMove:false,
  ret:0, retPh:'', retT:0, retAmbT:0, retClues:null, retSearch:0,
  lockIn:'', lockErr:0, lockMsg:'', lockMsgT:0, lockShake:0, lockWait:0,
  lockDone:0, lockT:0, lockM:false, lockK:null,
  roomOpen:0, roomFree:false, nearPistol:false, pistol:false, roomFin:0, needle:false,
  roomRage:'', roomRageT:0, roomAmbT:0,
  phonePh:'', phoneT:0, phoneBuzz:0, phoneAnswer:0, phoneDrop:0, phoneDrop2:0, phoneDropT:0, phoneAmbT:0,
  followPh:'', followX:56, followY:278, followPeteX:150, followStop:0, followWait:0,
  followFace:1, followAnim:0, followStepT:0, followAmbT:0, followHead:0,
  followCar:0, followDoor:0, followCue:0, followFin:0, followCam:0,
};

function l7Rng(seed){ return mulberry32(seed); }
function l7Ease(p){ p=clamp(p,0,1); return p*p*(3-2*p); }
function l7Go(stage){ L7S.stage=stage; L7S.st=0; }
function l7CamTo(tx,ty,dt,k){
  const cx=clamp(tx,0,MW*32-VW), cy=clamp(ty,0,MH*32-VH);
  const f=Math.min(1,dt*(k||3));
  cam.x+=(cx-cam.x)*f; cam.y+=(cy-cam.y)*f;
  cam.x=Math.round(cam.x); cam.y=Math.round(cam.y);
}
function l7Stand(){ player.moving=false; player.frame=0; }
/* 皮特走的那条线：按累计长度取点。L7S.way 是全关卡共用的那一个路点下标，
   NPC 没法用它自己走路——只能拿 B.st 参数化，一帧一帧摆过去 */
function l7Path(wp,k){
  let total=0; const seg=[];
  for(let i=1;i<wp.length;i++){
    const d=Math.hypot(wp[i].x-wp[i-1].x,wp[i].y-wp[i-1].y);
    seg.push(d); total+=d;
  }
  let t=clamp(k,0,1)*total;
  for(let i=0;i<seg.length;i++){
    if(t<=seg[i]){
      const q=seg[i]?t/seg[i]:0;
      return {x:Math.round(lerp(wp[i].x,wp[i+1].x,q)),y:Math.round(lerp(wp[i].y,wp[i+1].y,q))};
    }
    t-=seg[i];
  }
  const e=wp[wp.length-1]; return {x:e.x,y:e.y};
}
function l7FreeToward(x,y,tx,ty){
  const dx=tx-x, dy=ty-y, dl=Math.hypot(dx,dy)||1;
  const ux=dx/dl, uy=dy/dl;
  for(let d=0;d<=Math.min(dl,520);d+=16){
    const px=x+ux*d, py=y+uy*d;
    if(!isSolidTile((px/32)|0,(py/32)|0)) return {x:px,y:py};
  }
  return {x:tx,y:ty};
}

/* ==================== 素材 ==================== */
/* 通用临街立面：opt={seed,litRate,board,balcony:{x,y,w},door} */
function l7BldSprite(W,H,palName,opt){
  opt=opt||{};
  const c=makeCanvas(W,H), g=c.getContext('2d');
  const pal=L7_PAL[palName]||L7_PAL.brick;
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const rng=l7Rng(4400+(opt.seed||0)*97+W);
  X(0,0,W,H,pal.wall);
  for(let y=3;y<H;y+=8){
    for(let x=((y/8|0)%2)*7;x<W;x+=21){
      if(rng()<0.2) X(x,y,16,6,pal.wallD);
      else X(x,y,16,1,'rgba(0,0,0,0.10)');
      if(rng()<0.05) X(x+3,y+1,9,2,'rgba(255,255,255,0.06)');
    }
  }
  X(0,0,W,9,'#191b1e'); X(0,9,W,3,pal.trim); X(0,12,W,2,'rgba(0,0,0,0.35)');
  const gf=H-86;
  X(0,gf-5,W,3,pal.trim);
  for(let y=26;y<gf-42;y+=46){
    for(let x=16;x+24<W-14;x+=42){
      const lit=rng()<(opt.litRate||0.16);
      X(x-2,y-2,28,32,pal.trim);
      X(x,y,24,28,lit?pal.lit:pal.win);
      if(lit){
        X(x+2,y+2,20,24,'rgba(255,236,196,0.42)');
        X(x+11,y,2,28,pal.trim); X(x,y+13,24,2,pal.trim);
      }else{
        X(x+2,y+2,20,7,'rgba(150,180,210,0.10)');
        X(x+2,y+22,20,4,'rgba(0,0,0,0.22)');
      }
      X(x-4,y+30,32,3,pal.wallD);
      if(opt.board&&rng()<0.55){
        for(let i=0;i<3;i++) X(x-2,y+3+i*8,28,5,rng()<0.5?'#5a4531':'#4a3828');
      }
    }
  }
  for(let x=12;x+40<W-16;x+=64){
    if(opt.board&&rng()<0.6){
      X(x,gf+8,40,44,'#1b1d20'); X(x+2,gf+10,36,40,'#3a3f45');
      for(let i=0;i<5;i++) X(x+2,gf+12+i*8,36,2,'#2a2e33');
    }else{
      X(x,gf+6,40,48,pal.trim); X(x+3,gf+9,34,42,'#121a20');
      X(x+3,gf+9,34,10,'rgba(150,180,210,0.10)');
    }
    X(x-3,gf+3,46,3,pal.wallD);
  }
  X(0,gf,W,H-gf,'rgba(0,0,0,0.12)');
  for(let x=0;x<W;x+=5){ const hh=3+(rng()*8|0); X(x,H-hh,4,hh,'rgba(10,8,8,0.35)'); }
  X(0,H-2,W,2,'rgba(0,0,0,0.5)');
  if(opt.balcony) l7Balcony(X,opt.balcony);
  return c;
}
function l7Balcony(X,b){
  const bx0=b.x, by=b.y, bw=b.w;
  // 法式落地门 + 屋里的暖光
  X(bx0-2,by-60,bw+4,60,'#2a2622');
  X(bx0,by-58,bw,56,'#3a2f24');
  X(bx0+3,by-54,bw-6,50,'#ffcf8a');
  X(bx0+3,by-54,bw-6,50,'rgba(255,214,150,0.55)');
  X(bx0+(bw>>1)-1,by-54,2,50,'#3a2f24');
  // 阳台台面 + 齐膝铁栏杆（老人站在后面，头和肩膀露出来）
  X(bx0-10,by,bw+20,7,'#6a6058'); X(bx0-10,by+7,bw+20,3,'#3a352f');
  for(let x=bx0-9;x<bx0+bw+9;x+=6) X(x,by-20,2,20,'#2c2f33');
  X(bx0-11,by-22,bw+22,3,'#4a4e52'); X(bx0-11,by-9,bw+22,2,'#3a3e42');
  // 栏杆上一盆早就枯掉的天竺葵
  X(bx0+bw-22,by-32,16,10,'#4a3a28'); X(bx0+bw-20,by-40,4,8,'#4e5a34');
  X(bx0+bw-15,by-38,4,6,'#6a5a3a');
}

/* 皮特家正面（rows 24..32）：阳台在二楼，正门在中间 */
function l7HouseSprite(){
  const W=L7_HOUSE.tw*32, H=L7_HOUSE.th*32;
  const bal={x:7*32+16-30,y:128,w:60};
  const c=l7BldSprite(W,H,'brick',{seed:11,litRate:0.3,balcony:bal});
  const g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const DX=7*32+16;                      // 中线（= L7_CX 的局部坐标）
  // 正门 + 台阶
  X(DX-14,H-70,28,58,'#2f2620'); X(DX-11,H-67,22,54,'#4a3a2a');
  X(DX-8,H-62,16,20,'#3a2c20'); X(DX+6,H-42,3,3,'#c8b070');
  X(DX-20,H-12,40,6,'#7a7268'); X(DX-18,H-7,36,7,'#6a6258');
  // 门楣招牌
  X(DX-28,H-84,56,12,'#241f1a');
  g.font='bold 8px '+FONT; g.textAlign='center'; g.fillStyle='#c9b48a';
  g.fillText('PETE',DX,H-75); g.textAlign='left';
  // 外墙的爬山虎
  const rng=l7Rng(8821);
  for(let i=0;i<30;i++){
    const x=DX-66+rng()*132, y=26+rng()*150;
    X(x,y,3+rng()*4,2+rng()*3,rng()<0.5?'#3c4a2c':'#4a5a34');
  }
  // 阳台上晾着的一条旧毛巾（老人痕迹）
  X(bal.x+bal.w-6,bal.y-21,10,7,'#8a7b62');
  return c;
}

/* 后墙带（rows 12..18）：一整条砖墙背面，中间那扇亮着的窗就是二楼入口 */
function l7WallSprite(){
  const W=(L7_X1-L7_X0+1)*32, H=(L7W[1]-L7W[0]+1)*32;
  const c=makeCanvas(W,H), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const rng=l7Rng(5150);
  X(0,0,W,H,'#4e4741');
  for(let y=2;y<H;y+=7){
    for(let x=((y/7|0)%2)*9;x<W;x+=27){
      X(x,y,22,5,rng()<0.24?'#423b36':'#565048');
      if(rng()<0.08) X(x+4,y+1,10,2,'rgba(255,255,255,0.06)');
    }
  }
  X(0,0,W,5,'#26221f'); X(0,H-3,W,3,'rgba(0,0,0,0.45)');
  // 每隔几户一扇背面小窗 + 落水管
  const hx=(L7_CX-L7_X0*32);
  for(let i=0;i<13;i++){
    const x=40+i*212+((rng()*40)|0);
    if(Math.abs(x-hx)<120) continue;
    const lit=rng()<0.14;
    X(x,22,26,20,'#2a2622'); X(x+2,24,22,16,lit?'#e8c88a':'#141a20');
    X(x-3,42,32,3,'#3a352f');
    if(rng()<0.4){ for(let k=0;k<3;k++) X(x-1,26+k*6,24,4,'#5a4531'); }
  }
  for(let i=0;i<9;i++){
    const x=96+i*300;
    if(Math.abs(x-hx)<110) continue;
    X(x,5,4,H-10,'#3f3a34'); X(x,5,1,H-10,'#5a5248');
  }
  // 墙根的杂草和堆物
  for(let i=0;i<40;i++){
    const x=rng()*W;
    X(x,H-8-(rng()*6|0),2+rng()*4,4,'#3e4a30');
  }
  for(let i=0;i<7;i++){ const x=120+rng()*2600; X(x,H-14,10+rng()*12,7,'#4a4238'); X(x,H-16,10,2,'#5a5248'); }
  // 皮特家的二楼亮窗 + 小阳台（窗台正好在爬梯顶端）
  const wy=L7_WIN.y-L7W[0]*32;
  X(hx-20,wy-46,40,50,'#241f1a');
  X(hx-16,wy-42,32,44,'#ffdfa0');
  X(hx-16,wy-42,32,44,'rgba(255,214,150,0.5)');
  X(hx-1,wy-42,2,44,'#241f1a'); X(hx-16,wy-20,32,2,'#241f1a');
  X(hx-24,wy+4,48,4,'#6a6058'); X(hx-24,wy+8,48,2,'#3a352f');
  for(let x=hx-22;x<=hx+22;x+=6) X(x,wy-16,2,20,'#2c2f33');
  X(hx-24,wy-18,48,3,'#4a4e52');
  // 窗下一道旧血迹（柴刀的伏笔，先只让墙脏着）
  X(hx-12,wy+12,7,3,'#4a2422'); X(hx+2,wy+16,4,2,'#4a2422');
  return c;
}

function l7LadderSprite(){
  const H=L7_LAD.y-L7_WIN.y+8;
  const c=makeCanvas(26,H), g=c.getContext('2d');
  P(g,0,0,3,H,'#7a6a3a'); P(g,23,0,3,H,'#7a6a3a');
  P(g,0,0,3,H,'#8f7c46'); P(g,23,0,1,H,'#5a4c28');
  for(let y=5;y<H;y+=11){ P(g,2,y,22,3,'#6b5c34'); P(g,2,y,22,1,'#94814a'); }
  P(g,0,H-4,26,4,'#4a3f24');
  return c;
}

/* 皮特：pose 0 挥手 / 1 扶栏喊 / 2 端枪 / 3 擦枪管 / 4 指楼下 */
function l7PeteSprite(pose){
  const W=pose>=2?44:26, H=40;
  const c=makeCanvas(W,H), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const fx=W/2-13;                      // 人物左上角
  X(fx+9,30,3,8,'#3b3a40'); X(fx+14,30,3,8,'#3b3a40');
  X(fx+8,38,5,2,'#22242a'); X(fx+13,38,5,2,'#22242a');
  // 旧开衫
  X(fx+6,15,14,16,'#6d5a3f'); X(fx+7,16,12,14,'#7d684a');
  X(fx+11,16,4,14,'#4a5a6a'); X(fx+6,15,14,2,'#57472f');
  X(fx+5,15,16,3,'#4a3d2c');           // 肩上的披巾
  // 头：白头发、老花镜、胡子
  X(fx+9,4,8,10,'#d8b89a'); X(fx+9,4,8,2,'#e8e4dc');
  X(fx+8,5,1,6,'#e8e4dc'); X(fx+17,5,1,6,'#e8e4dc');
  X(fx+9,12,8,2,'#dcd6cc');
  X(fx+10,8,2,2,'#2a2f38'); X(fx+14,8,2,2,'#2a2f38'); X(fx+12,9,2,1,'#2a2f38');
  if(pose===0){
    X(fx+19,6,3,10,'#7d684a'); X(fx+19,3,4,4,'#d8b89a');   // 举起的右手
    X(fx+3,17,3,11,'#7d684a'); X(fx+3,27,3,3,'#d8b89a');
  }else if(pose===1){
    X(fx+3,17,3,9,'#7d684a'); X(fx+20,17,3,9,'#7d684a');   // 扒着栏杆
    X(fx+2,25,4,3,'#d8b89a'); X(fx+20,25,4,3,'#d8b89a');
  }else if(pose===2){
    // 端枪：枪口朝下（朝梯子下方）
    X(fx+2,18,4,9,'#7d684a'); X(fx+18,16,4,9,'#7d684a');
    g.save(); g.translate(fx+6,26); g.rotate(0.6);
    P(g,-2,-3,30,4,'#2a2f36'); P(g,-2,-3,30,1,'#454c55');
    P(g,24,-5,10,5,'#1c2026'); P(g,26,-5,8,2,'#3a3020'); P(g,4,1,5,4,'#4a3a24');
    g.restore();
  }else if(pose===3){
    X(fx+2,18,4,10,'#7d684a'); X(fx+18,16,4,10,'#7d684a');
    g.save(); g.translate(fx+8,24); g.rotate(0.25);
    P(g,-2,-3,28,4,'#2a2f36'); P(g,-2,-3,28,1,'#454c55');
    P(g,22,-5,9,5,'#1c2026'); P(g,24,-5,7,2,'#3a3020');
    P(g,8,0,9,6,'#d8d2c0'); P(g,9,5,7,3,'#c0b8a4');        // 擦枪的布
    g.restore();
  }else{
    X(fx+3,17,3,11,'#7d684a'); X(fx+3,27,3,3,'#d8b89a');
    X(fx+18,15,4,7,'#7d684a'); X(fx+20,21,4,4,'#d8b89a');   // 指向楼下
    X(fx+22,25,3,3,'#d8b89a');
  }
  return c;
}

/* 室内家具 */
function l7FridgeSprite(open){
  const c=makeCanvas(30,42), g=c.getContext('2d');
  P(g,0,4,30,38,'#c9cfd2'); P(g,0,4,30,2,'#e6ebee'); P(g,26,4,4,38,'#9aa3a8');
  P(g,2,10,26,2,'#8b9498'); P(g,2,4,4,38,'#aeb7bb');
  if(open){
    P(g,2,12,26,26,'#2a2018');
    for(let i=0;i<5;i++) P(g,3+i*5,14+i*4,4,3,['#d9553f','#e8c86a','#9fc07a','#dfe4ea','#c07a4a'][i]);
    P(g,4,30,10,4,'#e8e2cf'); P(g,16,32,8,3,'#b6d17a');
  }else{
    P(g,3,14,2,10,'#7c858a'); P(g,3,28,2,10,'#7c858a');
  }
  P(g,0,40,30,2,'rgba(0,0,0,0.4)');
  return c;
}
function l7TableSprite(eaten){
  const W=104, H=64, c=makeCanvas(W,H), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(0,6,W,44,'#6b4a2c'); X(0,6,W,3,'#8a6238'); X(0,47,W,4,'#4a3220');
  for(let i=0;i<7;i++) X(4+i*15,10,1,38,'rgba(0,0,0,0.16)');
  if(eaten){
    X(10,14,22,14,'#dfe4ea'); X(20,18,10,6,'#8a5a3a');
    X(66,16,20,12,'#e6e0cf'); X(70,20,12,4,'#a8603a');
    X(58,34,26,8,'#3a2c20'); X(60,35,22,3,'#c8a05a');
    for(let i=0;i<7;i++) X(14+i*11,38+(i%2)*4,4,2,'#c8bfa8');   // 面包屑
    X(30,20,8,6,'#9a6a4a');
  }else{
    X(10,14,22,14,'#dfe4ea'); X(13,17,16,8,'#c0703a'); X(15,15,6,4,'#e8d9a0');
    X(40,12,18,16,'#d8dee6'); X(43,15,12,9,'#7a9c4a');
    X(66,16,20,12,'#e6e0cf'); X(69,18,14,7,'#a8603a');
    X(86,12,12,12,'#cfd8e0'); X(88,14,8,7,'#e8b04a');
    X(24,34,16,10,'#b0b8c0'); X(27,36,10,5,'#d9553f');
    X(58,34,26,8,'#3a2c20'); X(60,35,22,3,'#c8a05a');
  }
  return c;
}
function l7MacheteSprite(){
  const c=makeCanvas(40,16), g=c.getContext('2d');
  P(g,0,6,14,4,'#4a3520'); P(g,2,7,10,2,'#6a4c2c');
  P(g,13,4,24,7,'#8b949a'); P(g,13,4,24,2,'#aeb6bb');
  P(g,34,3,3,9,'#6c757b');
  for(let i=0;i<9;i++) P(g,15+i*2,6+((i%3)),2,2,'#7a3630');   // 干掉的血痂
  P(g,26,4,7,4,'rgba(106,58,40,0.45)'); P(g,18,8,5,3,'rgba(106,58,40,0.35)');
  P(g,20,9,10,2,'#5d666b');
  return c;
}
function l7BedSprite(){
  const c=makeCanvas(88,56), g=c.getContext('2d');
  P(g,0,0,88,50,'#5a4a52'); P(g,0,0,88,6,'#3e3238');
  P(g,4,8,80,38,'#7a4a52'); P(g,4,8,80,10,'#96606a');
  P(g,6,10,26,8,'#e2dcd0'); P(g,36,10,24,8,'#d8d2c6');
  P(g,0,50,88,4,'#2f262c');
  return c;
}
function l7CounterSprite(){
  const c=makeCanvas(128,40), g=c.getContext('2d');
  P(g,0,4,128,32,'#5d5148'); P(g,0,0,128,6,'#8a7d6c'); P(g,0,6,128,2,'rgba(0,0,0,0.3)');
  for(let i=0;i<4;i++) P(g,6+i*32,12,26,18,'#4a4038');
  P(g,14,10,10,4,'#c8cfd4'); P(g,70,10,16,5,'#a05a3a');
  P(g,0,36,128,4,'rgba(0,0,0,0.45)');
  return c;
}
function l7WindowSprite(){
  const c=makeCanvas(52,36), g=c.getContext('2d');
  P(g,2,0,48,30,'#2a2622'); P(g,5,3,42,22,'#ffcf8a');
  P(g,5,3,42,22,'rgba(255,214,150,0.5)');
  P(g,25,3,2,22,'#2a2622'); P(g,5,13,42,2,'#2a2622');
  P(g,0,28,52,4,'#6a6058'); P(g,0,32,52,2,'#3a352f');
  return c;
}
function l7FoodSprite(){
  const c=makeCanvas(18,14), g=c.getContext('2d');
  P(g,2,6,14,6,'#d9a05a'); P(g,4,4,10,3,'#e8c07a'); P(g,0,12,18,2,'#7a5a30');
  return c;
}
/* 一楼那张沙发：靠背在西边，两个座垫一里一外，坐上去的人脸朝东墙那扇窗 */
function l7SofaSprite(){
  const c=makeCanvas(80,84), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  X(4,78,72,4,'rgba(0,0,0,0.42)');                       // 落在地上的影
  X(8,62,64,16,'#262d24'); X(8,62,64,2,'#313a2e');       // 底座
  X(6,12,18,66,'#3f4a3a'); X(6,12,18,3,'#556250');       // 靠背
  X(22,14,5,64,'#333c31');
  for(let i=0;i<2;i++){                                  // 两个座垫
    const y=26+i*26;
    X(26,y,40,24,'#4a5644'); X(26,y,40,3,'#5d6a55'); X(26,y+21,40,3,'#394335');
    X(28,y+11,36,1,'rgba(0,0,0,0.16)');
  }
  X(22,18,46,9,'#515d4a'); X(22,18,46,2,'#65725d'); X(22,24,46,3,'#3a4436');   // 北端扶手
  X(22,68,46,10,'#45503f'); X(22,68,46,2,'#5a6653'); X(22,75,46,3,'#333b2f');  // 南端扶手
  X(10,78,5,6,'#1e241c'); X(64,78,5,6,'#1e241c');
  return c;
}

/* ---------- 对面家的旋梯：一圈木踏面绕着中柱往上盘，越往上越往画面里侧缩 ----------
   所有像素都关在 L7_TB 那四格 SP 里（世界 y 544..671），梯顶那块落地板就贴着北墙。
   人站不到梯子上，但能站在它南边那一格：要是有一片踏面越过了 671，排序键就会把站在梯脚的人盖住。 */
function l7TbCoilSprite(){
  const W=128, H=127, c=makeCanvas(W,H), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,Math.round(x),Math.round(y),Math.round(w),Math.round(h),col);
  const quad=(p,col)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2) g.lineTo(p[i],p[i+1]); g.closePath(); g.fill(); };
  const cx=64, cy=88, RI=12, RO=54, SQ=0.55, N=13, LS=4.0, st=Math.PI*2/N;
  const pt=(r,a,lift)=>[cx+Math.cos(a)*r, cy+Math.sin(a)*r*SQ - lift];
  X(cx-3,18,6,cy-8,'#33261a'); X(cx-1,18,2,cy-8,'#4b3924');      // 中柱：先垫在整圈踏面底下
  for(let i=0;i<N;i++){
    const a0=-Math.PI/2+i*st, a1=a0+st+0.14, lift=i*LS;
    const worn=i%3===1, c1=worn?'#63492c':'#6f5334';
    quad([pt(RI,a0,lift),pt(RO,a0,lift),pt(RO,a1,lift),pt(RI,a1,lift)].flat(),c1);
    quad([pt(RI,a1,lift),pt(RO,a1,lift),pt(RO,a1,lift+LS),pt(RI,a1,lift+LS)].flat(),'#3a2a18');
    const eo=pt(RO,a1,lift), ei=pt(RI,a1,lift);                  // 踩上的前沿亮一条，踏面才分得开
    quad([ei[0],ei[1],eo[0],eo[1],eo[0],eo[1]-2,ei[0],ei[1]-2].flat(),'#8a6a45');
    const mid=pt((RI+RO)/2,a0+st*0.5,lift);
    X(mid[0]-4,mid[1]+2,7,2,'rgba(255,240,214,0.055)');          // 落灰
    if(i%4===2) X(mid[0]-2,mid[1]-1,4,2,'rgba(0,0,0,0.22)');     // 一块踩掉漆的
    const op=pt(RO-3,a1,lift);                                  // 栏杆立柱 + 一截扶手
    X(op[0]-1,op[1]-11,2,12,'#463320');
    X(op[0]-2,op[1]-13,5,3,'#54402a');
  }
  X(cx-3,10,6,26,'#3a2b1c'); X(cx-2,10,2,26,'#55402a');          // 中柱从最上两级之间穿出来
  X(cx-4,6,9,6,'#7a6238'); X(cx-3,5,7,2,'#c9a24a');              // 铜头
  X(cx-30,2,60,9,'#6f5334'); X(cx-30,2,60,2,'#8a6a45');          // 二楼那块落地板
  X(cx-30,11,60,3,'rgba(0,0,0,0.55)');
  for(let i=0;i<5;i++) X(cx-28+i*14,2,1,9,'rgba(0,0,0,0.20)');
  return c;
}

/* ---------- 后巷：两侧楼山把路夹在中间（路面归 ALP 瓦片，这里只画墙和阴影） ---------- */
function l7AlleySprite(){
  const W=(L7_ALLEY.x1-L7_ALLEY.x0+3)*32, H=(L7H[1]-L7H[0]+1)*32;
  const c=makeCanvas(W,H), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const rng=l7Rng(9310);
  const lane=32, laneW=(L7_ALLEY.x1-L7_ALLEY.x0+1)*32;
  for(const side of [0,1]){
    const pal=L7_PAL[side?L7_BLOCKS[1].pal:L7_BLOCKS[0].pal];
    const wx=side?lane+laneW:0;
    X(wx,0,32,H,pal.wallD); X(wx,0,32,H,'rgba(6,8,10,0.42)');      // 山墙背阴
    for(let y=2;y<H;y+=7){
      X(wx,y,32,1,'rgba(0,0,0,0.22)');
      if(rng()<0.3) X(wx+2+((rng()*24)|0),y+1,6,1,'rgba(255,255,255,0.05)');
    }
    X(side?wx+29:wx,0,3,H,'#20242a');                               // 阳角：楼和巷子之间那条棱
    X(side?wx+29:wx,0,1,H,'rgba(150,160,168,0.20)');
    X(wx,H-46,32,2,'#54524a'); X(wx,H-44,32,44,'#3b3a36');          // 石砌墙基
    for(let y=H-42;y<H-2;y+=9) X(wx,y,32,1,'#2c2b28');
    for(let x=wx+3;x<wx+30;x+=11) X(x,H-44,1,44,'#2c2b28');
    const wy=H-98-((rng()*18)|0);                                   // 半地下窗：钉死的铁栅
    X(wx+5,wy,22,26,'#171a1e'); X(wx+7,wy+2,18,22,'#0d1116');
    for(let x=wx+9;x<wx+25;x+=5) X(x,wy+2,2,22,'#4a5058');
    X(wx+5,wy+12,22,2,'#4a5058'); X(wx+3,wy+26,26,3,'#2a2d31');
    const px=side?wx+6:wx+22;                                       // 落水管
    X(px,4,4,H-54,'#33302c'); X(px,4,1,H-54,'#4e4a44');
    for(let y=20;y<H-58;y+=44) X(px-1,y,6,3,'#26231f');
    X(px+(side?0:2),H-54,4,6,'#26231f');
    const by=60+((rng()*90)|0);                                     // 通风口
    X(wx+(side?16:4),by,12,16,'#22252a');
    for(let i=0;i<4;i++) X(wx+(side?17:5),by+2+i*4,10,2,'#3a3f45');
  }
  X(lane,0,laneW,3,'rgba(0,0,0,0.4)');                              // 巷底：院子的天光从北口漏进来
  X(lane,3,laneW,9,'rgba(150,160,150,0.07)');
  for(let i=0;i<7;i++){                                             // 两侧墙根压出来的阴影
    const a=(0.30-i*0.038).toFixed(3);
    X(lane+i*4,0,4,H,'rgba(0,0,0,'+a+')');
    X(lane+laneW-4-i*4,0,4,H,'rgba(0,0,0,'+a+')');
  }
  X(lane+(laneW>>1)-5,0,10,H,'rgba(0,0,0,0.18)');                   // 中间的明沟
  X(lane+(laneW>>1)-6,0,1,H,'rgba(150,158,166,0.10)'); X(lane+(laneW>>1)+5,0,1,H,'rgba(150,158,166,0.10)');
  const lx=lane-13, ly=58;                                          // 左墙一盏壁灯
  X(lx-3,ly-5,9,4,'#2b2f33'); X(lx-2,ly-1,7,9,'#241f1a'); X(lx-1,ly,5,6,'#ffd9a0');
  g.save(); g.globalCompositeOperation='lighter';
  for(let r=34;r>0;r-=5){
    g.fillStyle='rgba(255,190,120,'+(0.05*(35-r)/34).toFixed(3)+')';
    g.beginPath(); g.arc(lx+2,ly+3,r,0,Math.PI*2); g.fill();
  }
  g.restore();
  X(4,104,22,13,'#22405c'); X(5,105,20,11,'#3a6a92');               // 门牌 + 指向院子的箭头
  X(7,110,10,2,'#dfe8ee'); X(16,107,4,8,'#dfe8ee');
  for(let i=0;i<12;i++){                                            // 路上的脏东西（半透明，不挡人）
    const x=lane+6+((rng()*(laneW-14))|0), y=8+((rng()*(H-20))|0);
    X(x,y,4+((rng()*5)|0),2,rng()<0.5?'rgba(0,0,0,0.26)':'rgba(190,180,160,0.10)');
  }
  return c;
}

/* ---------- 街区背面：院子两侧的一层后屋，把后院夹成一条巷 ---------- */
function l7RearSprite(x0,x1){
  const W=(x1-x0+1)*32, H=(L7Y[1]-L7Y[0]+1)*32;
  const c=makeCanvas(W,H), g=c.getContext('2d');
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const rng=l7Rng(7700+x0);
  X(0,0,W,26,'#2b2823');                                            // 后屋之间那条窄窄的通道
  for(let i=0;i<40;i++) X((rng()*W)|0,(rng()*24)|0,2,1,rng()<0.5?'#33302a':'#23211d');
  let x=0;
  while(x<W-48){
    const w=96+((rng()*3)|0)*32, h=H-26-((rng()*22)|0), y=H-h;
    X(x,y,w,h,['#4d4a44','#474540','#524d46','#43413c'][(rng()*4)|0]);
    X(x,y,w,4,'#5c5a52'); X(x,y+4,w,2,'rgba(0,0,0,0.35)');           // 油毡屋顶的檐口
    for(let i=x+5;i<x+w-8;i+=11) X(i,y+8,2,h-14,'rgba(0,0,0,0.06)');
    const wy=y+18+((rng()*10)|0);
    for(let wx2=x+10;wx2<x+w-20;wx2+=44){
      if(rng()<0.22) continue;
      X(wx2-2,wy-2,26,20,'#2c2a27'); X(wx2,wy,22,16,rng()<0.2?'#c8b884':'#171c22');
      for(let k=1;k<3;k++) X(wx2+k*7,wy,1,16,'#2c2a27');
      X(wx2-3,wy+18,28,2,'#3a3833');
    }
    if(rng()<0.55){ const px=x+8+((rng()*(w-16))|0); X(px,y+6,3,h-10,'#37352f'); X(px,y+6,1,h-10,'#5a574f'); }
    X(x,H-6,w,6,'#241f1b');
    for(let i=0;i<4;i++) X(x+rng()*(w-4),H-10-((rng()*5)|0),3,4,'#3e4a30');
    if(rng()<0.5) X(x+w-18,H-18,14,12,'#4a4238');                    // 煤箱
    x+=w+16+((rng()*3)|0)*16;
  }
  return c;
}

/* ---------- 街对面那家的正门：石套 + 木门 + 一盏门廊灯。
   门洞必须和 pale 那块南立面按 64 栅格自己生成的那扇门对死（局部 x 488..536、y 32..80），
   整套直接烘进立面贴图：这面墙的排序键在门之上，事后再补画等于没画。
   k>0 是开门那一拍，门板绕左合页转出来、越转越窄，只留屋里那道光 ---------- */
function l7TbDoor(g,x,y,w,h,k){
  const X=(a,b,c,d,col)=>P(g,a,b,c,d,col);
  const rng=l7Rng(5120);
  const sx=x-16, sy=y-20, sw=w+32, sh=h+28;
  X(sx,sy,sw,sh,'#5f6358');
  for(let yy=sy+3;yy<sy+sh-2;yy+=8){                          // 一层一层的花岗岩砌块
    const off=((yy-sy)/8|0)%2?0:11;
    X(sx,yy,sw,1,'rgba(0,0,0,0.20)');
    for(let xx=sx+off;xx<sx+sw-2;xx+=22) X(xx,yy,1,8,'rgba(0,0,0,0.13)');
    X(sx,yy+1,sw,1,'rgba(255,255,255,0.05)');
    for(let i=0;i<2;i++) if(rng()<0.4) X(sx+2+(rng()*(sw-6))|0,yy+2+(rng()*4|0),3,1,'rgba(255,255,255,0.05)');
  }
  X(sx,sy,3,sh,'rgba(0,0,0,0.24)'); X(sx+sw-3,sy,3,sh,'rgba(0,0,0,0.24)');
  X(sx-2,sy-2,sw+4,2,'rgba(0,0,0,0.34)');                      // 石套压在墙面上留下的那道投影
  X(sx-2,sy+sh,sw+4,2,'rgba(0,0,0,0.28)');
  const cx=x+(w>>1);
  X(cx-1,sy+2,2,6,'#2b2722');                                  // 门廊灯：吊架 + 灯罩 + 灯芯
  X(cx-6,sy+7,12,4,'#37322b'); X(cx-6,sy+7,12,1,'#4d473d');
  X(cx-5,sy+11,10,8,'#ffd9a0'); X(cx-3,sy+13,6,4,'#fff0c8');
  X(cx-6,sy+19,12,2,'#2b2722');
  g.save(); g.globalCompositeOperation='lighter';
  for(let r=30;r>0;r-=6){
    g.fillStyle='rgba(255,196,124,'+(0.055*(31-r)/30).toFixed(3)+')';
    g.beginPath(); g.arc(cx,sy+15,r,0,Math.PI*2); g.fill();
  }
  g.restore();
  X(x-7,y-7,w+14,6,'#6b6f64'); X(x-7,y-7,w+14,2,'#7d8276');      // 门楣
  X(x-7,y-1,w+14,2,'rgba(0,0,0,0.36)');
  X(x-14,y-2,6,4,'#565a4e'); X(x+w+8,y-2,6,4,'#565a4e');         // 门楣两头探出来的石舌
  X(x,y,w,h-4,'#0d0a08');
  X(x,y,3,h-4,'#241d16'); X(x+w-3,y,3,h-4,'#1b1611');            // 门洞两侧的门套
  const kk=l7Ease(clamp(k||0,0,1));
  const dw=Math.max(0,Math.round((w-6)*(1-0.92*kk)));
  if(kk>0.02){                                                   // 门开了：门厅里那盏灯把屋里照亮，地板一直铺到暗处
    const iw=Math.max(0,w-6);
    X(x+3,y+2,iw,h-6,'#2f2115');
    X(x+3,y+14,iw,h-20,'#4a3419');
    X(x+3,y+h-20,iw,14,'#c08a46');
    X(x+3,y+h-20,iw,3,'rgba(255,226,168,0.70)');
    X(x+3,y+h-27,iw,7,'rgba(255,196,124,0.30)');
    X(x+w-6,y+8,7,26,'rgba(12,10,8,0.55)');                       // 门后立着的衣帽架
    X(x+w-3,y+4,2,4,'rgba(12,10,8,0.55)');
  }
  if(dw>1){
    X(x+3,y+2,dw,h-6,'#4e3421');
    X(x+3,y+2,dw,1,'#6a4b30'); X(x+3,y+h-6,dw,2,'rgba(0,0,0,0.42)');
    for(let i=1;i<3;i++) X(x+3+Math.round(dw*i/3),y+2,1,h-6,'rgba(0,0,0,0.30)');
    if(dw>16){
      // 门后没人住，玻璃本来是脏的；等门一转开，屋里的灯才从玻璃里透出来
      X(x+7,y+6,dw-9,13,kk>0.02?'#c9a061':'#3a3b40');
      X(x+7,y+6,dw-9,3,kk>0.02?'rgba(255,226,170,0.60)':'rgba(214,224,232,0.16)');
      X(x+7+((dw-9)>>1),y+6,1,13,'#5a3f28');
      X(x+6,y+24,dw-7,12,'rgba(0,0,0,0.20)'); X(x+7,y+25,dw-9,10,'#553b25');
      X(x+7,y+40,dw-9,1,'rgba(0,0,0,0.22)');
      X(x+dw-3,y+25,3,5,'#c9a24a');                              // 铜把手
    }
    if(kk>0.02) X(x+3+dw-2,y+2,2,h-6,'rgba(255,206,140,0.45)');  // 转出来的门板内侧吃到屋里的光
  }
  X(x,y+h-5,w,5,'#4f4d46'); X(x,y+h-5,w,1,'#6d6a5f');             // 门槛
  for(let i=0;i<5;i++) X(x+((i*11+3)%w),y+h-4,4,2,'rgba(0,0,0,0.22)');
  X(sx+3,sy+sh-6,7,9,'#2f3630'); X(sx+5,sy+sh-4,3,2,'#b9c1b4');    // 门牌：一个看不清的数字
}
/* 门开以后泼到人行道上的那片光：离门越远越散。
   和傍晚那扇窗光一样画在 y 排序之前，站在门口的人才压得住它，不会被糊成一块橘色 */
function l7TbSpill(a){
  const k=clamp(a,0,1), x0=L7_TBH.x, x1=L7_TBH.x+L7_TBH.w, ty=L7_TBH.y;
  /* 一整块梯形糊上去像探照灯：让光顺着街面衰减，越远越薄，末端直接归零 */
  const lg=ctx.createLinearGradient(0,ty,0,ty-152);
  lg.addColorStop(0,'rgba(255,214,152,'+(0.22*k).toFixed(3)+')');
  lg.addColorStop(0.45,'rgba(255,196,124,'+(0.10*k).toFixed(3)+')');
  lg.addColorStop(1,'rgba(255,180,100,0)');
  ctx.fillStyle=lg;
  ctx.beginPath();
  ctx.moveTo(x0+1,ty); ctx.lineTo(x1-1,ty);
  ctx.lineTo(x1+74,ty-152); ctx.lineTo(x0-74,ty-152);
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.translate(L7_TBH.x+24,ty+6); ctx.scale(1,0.42);
  const g=ctx.createRadialGradient(0,0,4,0,0,86);
  g.addColorStop(0,'rgba(255,222,166,'+(0.34*k).toFixed(3)+')');
  g.addColorStop(0.5,'rgba(255,196,124,'+(0.13*k).toFixed(3)+')');
  g.addColorStop(1,'rgba(255,176,96,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,86,0,Math.PI*2); ctx.fill();
  ctx.restore();
}

function l7BuildArt(){
  l5BuildArt();
  if(ART.l7) return;
  ART.l7={house:l7HouseSprite(), wall:l7WallSprite(), ladder:l7LadderSprite(),
    pete:[l7PeteSprite(0),l7PeteSprite(1),l7PeteSprite(2),l7PeteSprite(3),l7PeteSprite(4)],
    fridge:[l7FridgeSprite(false),l7FridgeSprite(true)], table:[l7TableSprite(false),l7TableSprite(true)],
    machete:l7MacheteSprite(), bed:l7BedSprite(),
    alley:l7AlleySprite(), rear:[l7RearSprite(L7_X0,27),l7RearSprite(69,L7_X1)],
    counter:l7CounterSprite(), win:l7WindowSprite(), food:l7FoodSprite(), sofa:l7SofaSprite(),
    tbcoil:l7TbCoilSprite(), bld:{}, sbld:{}};
  const HOUSE=(L7H[1]-L7H[0]+1)*32;
  L7_BLOCKS.forEach((b,i)=>{
    ART.l7.bld[i]=l7BldSprite(b.tw*32,HOUSE,b.pal,{seed:i*3+1,board:i%2===0});
  });
  L7_SBLOCK.forEach((b,i)=>{
    const src=l7BldSprite(b.tw*32,(L7SB[1]-L7SB[0]+1)*32,b.pal,{seed:i*7+31,board:i%3===0});
    const H=src.height, out=makeCanvas(b.tw*32,H), f=out.getContext('2d');
    f.save(); f.translate(0,H); f.scale(1,-1); f.drawImage(src,0,0); f.restore();
    if(b.pal==='pale'){                                        // 正门烘在这块立面里：局部坐标 = 世界坐标减掉块原点
      l7TbDoor(f,L7_TBH.x-b.tx*32,L7_TBH.y-L7SB[0]*32,L7_TBH.w,L7_TBH.h,0);
    }
    ART.l7.sbld[i]=out;
  });
}

/* ==================== 地图 ==================== */
function l7Set(tx,ty,v){ if(tx>=0&&ty>=0&&tx<MW&&ty<MH) MAP.tiles[ty*MW+tx]=v; }
function l7Fill(x0,y0,x1,y1,v){ for(let x=x0;x<=x1;x++) for(let y=y0;y<=y1;y++) l7Set(x,y,v); }

/* ---------- 街道图 ---------- */
function l7BuildStreet(){
  const A=L5T;
  STRUCTS=[];
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=A.BD;
  l7Fill(L7_X0,L7SWN[0],L7_X1,L7SWN[1],A.SW);
  l7Fill(L7_X0,L7AS[0],L7_X1,L7AS[1],A.AS);
  l7Fill(L7_X0,L7SWS[0],L7_X1,L7SWS[1],A.SW);
  // 院子：北边是后墙，南边是房子，两侧铁栅栏
  l7Fill(29,L7Y[0],67,L7Y[1],A.YD);
  l7Fill(28,L7Y[0],28,L7Y[1],A.FN);
  l7Fill(68,L7Y[0],68,L7Y[1],A.FN);
  // T 字形后巷：竖画从人行道穿到院子，横画沿后墙根铺到爬梯底下
  l7Fill(L7_ALLEY.x0,L7Y[0],L7_ALLEY.x1,L7SWN[1],L7T.ALP);
  l7Fill(L7_BAR.x0,L7_BAR.y0,L7_BAR.x1,L7_BAR.y1,L7T.ALP);
  // 两端封路（他无处可走）
  l7Fill(L7_X0,L7SWN[0],L7_X0+1,L7SWS[1],A.RB);
  l7Fill(L7_X1-1,L7SWN[0],L7_X1,L7SWS[1],A.RB);
  for(let i=0;i<L7_BLOCKS.length;i++){
    const b=L7_BLOCKS[i];
    STRUCTS.push({type:'l7bld',key:i,x:b.tx*32,y:L7H[0]*32,w:b.tw*32,h:(L7H[1]-L7H[0]+1)*32});
  }
  // 巷子的两侧楼山（压在立面 sprite 之上，缺口才像被两栋楼夹住）
  STRUCTS.push({type:'l7alley',x:(L7_ALLEY.x0-1)*32,y:L7H[0]*32,w:(L7_ALLEY.x1-L7_ALLEY.x0+3)*32,h:(L7H[1]-L7H[0]+1)*32});
  // 院子两侧：邻居家的后屋，别让后院外头是一片黑洞
  STRUCTS.push({type:'l7rear',key:0,x:L7_X0*32,y:L7Y[0]*32,w:(27-L7_X0+1)*32,h:(L7Y[1]-L7Y[0]+1)*32});
  STRUCTS.push({type:'l7rear',key:1,x:69*32,y:L7Y[0]*32,w:(L7_X1-69+1)*32,h:(L7Y[1]-L7Y[0]+1)*32});
  for(let i=0;i<L7_SBLOCK.length;i++){
    const b=L7_SBLOCK[i];
    STRUCTS.push({type:'l7sbld',key:i,x:b.tx*32,y:L7SB[0]*32,w:b.tw*32,h:(L7SB[1]-L7SB[0]+1)*32});
  }
  /* 开门那一拍要盖在整面南立面之上：排序键是 y+h，立面 1856，所以这枚门的高度得一路垫到 1860。
     真正画出来的只有顶上那 88px，下面全空 —— 关着的时候它一个像素都不画 */
  STRUCTS.push({type:'l7tbopen',x:L7_TBH.x-16,y:L7_TBH.y-20,w:L7_TBH.w+32,h:(L7SB[1]+1)*32-L7_TBH.y+24});
  STRUCTS.push({type:'l7wall',x:L7_X0*32,y:L7W[0]*32,w:(L7_X1-L7_X0+1)*32,h:(L7W[1]-L7W[0]+1)*32});
  STRUCTS.push({type:'l7house',x:L7_HOUSE.tx*32,y:L7_HOUSE.ty*32,w:L7_HOUSE.tw*32,h:L7_HOUSE.th*32});
  STRUCTS.push({type:'l7ladder',x:L7_LAD.x-13,y:L7_WIN.y-4,w:26,h:96});
  for(const l of [[6,32],[19,32],[27,32],[36,32],[49,32],[63,32],[76,32],[88,32]])
    STRUCTS.push({type:'l5lamp',x:l[0]*32,y:l[1]*32-80,w:16,h:112});
  const veh=[{kind:'taxi',x:12*32,y:39*32,w:64,h:128},{kind:'wreckH',x:24*32,y:41*32,w:128,h:64},
    {kind:'truck',x:55*32,y:38*32,w:160,h:96},{kind:'police',x:70*32,y:42*32,w:64,h:128},
    {kind:'bus',x:82*32,y:38*32,w:224,h:96}];
  for(const v of veh){
    const x0=(v.x/32)|0, y0=(v.y/32)|0;
    l7Fill(x0,y0,x0+((v.w/32)|0)-1,y0+((v.h/32)|0)-1,A.VEH);
    STRUCTS.push({type:'l5veh',kind:v.kind,x:v.x,y:v.y,w:v.w,h:v.h});
  }
  for(const b of [[16,34],[46,34],[60,46],[34,47],[27,34],[34,35]]){
    l7Fill(b[0],b[1],b[0]+1,b[1],A.VEH);
    STRUCTS.push({type:'l5dump',x:b[0]*32,y:b[1]*32,w:48,h:40});
  }
  // 院子里：工具棚、水桶、花盆（都躲开 T 字口，别挡他跑向爬梯）
  l7Fill(36,22,37,22,A.VEH);
  STRUCTS.push({type:'l5dump',x:36*32,y:22*32-6,w:48,h:40});
  l7Fill(63,21,64,21,A.VEH);
  STRUCTS.push({type:'l5dump',x:63*32,y:21*32-6,w:48,h:40});
  STRUCTS.push({type:'l7pot',x:38*32,y:22*32,w:20,h:16});
  STRUCTS.push({type:'l7pot',x:52*32,y:20*32,w:20,h:16});
  PLAYER_SPAWN={x:L7_SPAWN.x,y:L7_SPAWN.y};
}

/* ---------- 皮特家室内图 ---------- */
const L7_2F={x0:26,y0:6,x1:45,y1:18};
const L7_1F={x0:26,y0:19,x1:45,y1:34};
const L7_ST={x0:40,x1:43,y0:16,y1:22};            // 楼梯井（二楼 16..18 / 一楼 19..22）
/* 梯段：贴着梯井右下角起脚，一级一级斜着往左上方上到二楼平台（用户要的就是这个方向）。
   一级 14px、16 级正好铺满 7 格高的梯井；宽两格 64px；全程往左挪 64px。
   实体画在 decal pass（世界坐标，不受瓦片边界摆布），栅栏画在 overlay pass（才会压在人的腿上）*/
const L7_SF={x0:(L7_ST.x1-1)*32,y0:(L7_ST.y1+1)*32,y1:L7_ST.y0*32,w:64,drift:64,rise:14};
const l7StairEdge=y=>L7_SF.x0-(L7_SF.y0-y)*(L7_SF.drift/(L7_SF.y0-L7_SF.y1));
/* 只有画出来的那道梯带能踩：往里让 8px，别贴着扶手和侧板走 */
const L7_SBIN=8;
const l7BandA=y=>l7StairEdge(y)+L7_SBIN;                 // 西沿（扶手那一侧）
const l7BandB=y=>l7StairEdge(y)+L7_SF.w-L7_SBIN;         // 东沿（靠墙那一侧）
const l7InStair=(x,y)=>x>=L7_ST.x0*32&&x<(L7_ST.x1+1)*32&&y>=L7_SF.y1&&y<=L7_SF.y0;
const l7BandOK=(x,y)=>!l7InStair(x,y)||(x>=l7BandA(y)&&x<=l7BandB(y));
const L7_WININ={tx:35,ty:6};                       // 二楼那扇窗（爬梯进来的地方）
/* 二楼的隔断：33 列一堵到底，劈出左边那间（门上着锁）；
   39 列只砌到 13 行，再由 14 行横过来圈出右边那间，门口留一格开在 42 列 ——
   15 行以下整条都是过道和楼梯平台，不然楼梯头就关进卧室里了 */
const L7_LBD={tx:33,ty:11};                        // 锁住的那扇门
const L7_LBDOR={x:(L7_LBD.tx+1)*32+8,y:L7_LBD.ty*32+16};   // 站在门前试锁的锚点
const L7_LBR={x0:27,y0:7,x1:32,y1:17};             // 左边那间卧室：整片盖了顶，从上面看不见屋里
/* 锁开之后那间房：玛丽绑在椅子上，皮特守着她 */
const L7_ROOM_AT={x:32*32-8,y:11*32+16};           // 推门进来站的那一格（门内侧）
const L7_ROOM_CHAIR={tx:29,ty:11};                 // 玛丽那把椅子
const L7_ROOM_LAMP={x:27*32+14,y:15*32-18};        // 屋里唯一那盏小灯（灯头中心）
const L7_PISTOL={x:43*32+4,y:7*32-6};              // 右卧室柜面上的手枪（视觉底边）
const L7_PISTOL_AT={x:43*32+8,y:8*32+18};          // 够得着柜面的落脚点
/* 两段第一人称的节拍表：推门看见 / 铁链崩断 */
const L7_RI={notice:1.3,thrash:2.1,turn:2.8,talk:3.4};
const L7_RB={walk:1.2,lean:1.9,thrash:2.2,snap:2.7,grab:3.0,fly:3.15,land:3.8,pick:4.1,pocket:4.8,talk:5.2};
const L7_2FTOP=L7_2F.y0*32;                        // 镜头能抬到的最高处（二楼天花板）
const L7_FRIDGE={tx:27,ty:23};
const L7_TABLE={tx:33,ty:26};
const L7_MACH={tx:45,ty:27};
const L7_HOUSE_SPAWN={x:(L7_WININ.tx+1)*32+16,y:(L7_WININ.ty+1)*32+18};
const L7_PETE_2F={x:37*32,y:11*32+16};              // 二楼聊天时站的位置（脚点）
const L7_PETE_1F={x:(L7_TABLE.tx+1)*32+22,y:L7_TABLE.ty*32-12};   // 一楼：站在餐桌对面
const L7_EATCAM={x:L7_TABLE.tx*32-196,y:L7_TABLE.ty*32-132};      // 吃饭那块的取景
/* 血清箱落地的那块厨房地砖：正对冰箱门，维特弯腰就能放下 */
const L7_CASE={x:L7_FRIDGE.tx*32+28,y:L7_FRIDGE.ty*32+52};
const L7_SET_DROP=0.34;                       // 箱子从手里压到地上的秒数
const L7_DOWN_SPD=238, L7_TABLE_SPD=198;      // 饿着腿脚快：下楼/走到桌边都比原来快三成
/* ---- 磨完刀那一段：皮特走来交代正事 → 二楼阳台 → 下楼 → 沙发等落日 ---- */
const L7_SOFA={tx:42,ty:29};                  // 一楼那张双人沙发，脸朝东墙那扇窗
const L7_SWIN={tx:45,ty:29};                  // 东墙那扇窗：傍晚的光就从这儿漫进来
const L7_SEAT=[{x:1381,y:950},{x:1381,y:976}];   // 0=皮特（靠里那垫）1=维特（靠镜头那垫）
const L7_SOFA_GOAL={x:41*32+18,y:30*32+26};  // 坐下之前站的那格地砖：沙发西侧
const L7_STAIRTOP={x:Math.round(l7StairEdge(524)+L7_SF.w/2),y:524};
const L7_PETE_IN=[{x:1398,y:812},{x:1392,y:848},{x:1384,y:882}];   // 从桌边走过来，站到维特对面
const L7_PETE_DOWN=[{x:1314,y:524},{x:1340,y:624},{x:1372,y:726},{x:1382,y:828}]; // 他先下去，在楼下等着
const L7_PETE_SEAT=[{x:1382,y:828},{x:1378,y:890},{x:1381,y:950}];               // 再走到自己那个座儿
const L7_DOWN2_WP=[{x:1315,y:524},{x:1343,y:620},{x:1369,y:712},{x:1380,y:762},{x:1330,y:986}];
const L7_CHAT_AT={x:1428,y:884};        // 磨完刀维特站着的位置：柴刀跟前，脸朝西等皮特过来
const L7_CHAT_TALK=1.05;      // 皮特从桌边踱过来（一段 75px），站定了才开口
const L7_PETE_SIT=1.25;       // 他比维特早到半拍，坐下后就不动了
const L7_SIT_AT=0.55;         // 维特站一会儿再坐下去
const L7_DUSK_AT=3.4;         // 坐到天黑之间这段“等”的时长（后面用 sunT 一路推到傍晚）
const L7_SOFA_TALK=6.0;       // 报时已经翻到 18:20（sunT>0.5）之后再坐一会儿，两个人才开口
const L7_SOFA_END=9.6;        // 沙发这拍结束，切窗外特写（对白期间时钟冻住，不算进这 9.6 秒）
/* ---- 太阳落下去以后那一串：皮特取下柴刀递给维特 → 推开一楼大门 → 摸过大街 ---- */
const L7_MACH_STAND={x:1330,y:986};          // 维特站起来等着的那块地砖（沙发西侧）
const L7_PETE_MACH=[{x:1381,y:950},{x:1400,y:912},{x:1404,y:900}];   // 从座儿上起来 → 东墙柴刀底下
const L7_PETE_GIVE=[{x:1404,y:900},{x:1378,y:946},{x:1362,y:986}];   // 揣着刀回身走到维特跟前
/* 31 行那两排台面（cols 30..33 / 37..40）拦在中间，直线插值会从他身上穿过去，只能先南下再沿 32 行走 */
const L7_PETE_OUT=[{x:1362,y:986},{x:1360,y:1032},{x:1148,y:1040},{x:1140,y:1076}];
const L7_MT={walk:1.5, grab:2.3, back:3.4, hand:4.7, door:6.6, push:7.6, end:9.4};
/* 皮特把门顶开以后，维特也得走过去——「带着维特推开大门」，不能让人一直站在沙发边上 */
const L7_VIT_DOOR=[{x:1266,y:1040},{x:1204,y:1074}];
/* ---- 夜里的街：摸过大街那一段 ---- */
/* 它们站在原地发呆，一人一道视线。[x, y, 朝向, 摆幅, 周期]（0=东，π/2=南，π=西，-π/2=北）
   静步时那道理光圈只有 75px，所以这一图的规矩是：任何一条从北边门口到对面门口的线上，
   最多同时被两道光照着，而且两道光的扫动周期错开——留得出喘气的缝。撞身上（34px）另算。 */
const L7_NZ=[
  [1196,1166, Math.PI*0.22, 0.50, 4.6],   // 东北角，背对垃圾堆，往东南看
  [1318,1114, Math.PI*0.62, 0.60, 5.8],   // 北人行道上，低头往西南看
  [1540,1174, Math.PI*0.85, 0.55, 4.1],   // 东北往东，压住右边那条道
  [1682,1116,-Math.PI*0.62, 0.50, 6.4],   // 最东头，脸朝西北
  [1206,1298,-Math.PI*0.18, 0.55, 5.1],   // 西侧车道，慢悠悠往东北摆
  [1352,1262, Math.PI*0.50, 0.34, 7.2],   // 第一道横栏：脸朝正南，光全泼在 x1300 那一侧，中间留缝
  [1462,1272,-Math.PI*0.50, 0.75, 4.6],   // 横栏右半：脸朝北来回摆，每隔几秒正好刮一下 1408 那条道
  [1620,1258, Math.PI*0.55, 0.60, 4.9],   // 东侧第二道，压 x1620 一带
  [1180,1426, Math.PI*0.42, 0.50, 6.7],   // 西侧第三道，往东南
  [1352,1420,-Math.PI*0.44, 0.60, 5.3],   // 车道中线偏南：脸朝北偏东摆，扫到 1408 那一步只有四分之一的时间
  [1536,1456, Math.PI*0.26, 0.55, 4.3],   // 南人行道西边，往东南
  [1478,1548, Math.PI*0.50, 1.00, 4.0],   // 就在对面门口东边：脸朝南大摆，门前那几步得等它摆过去
];
const L7_EYE={r:126,half:0.55,near:34,snk:0.6};     // 静步时视线半径打个六折
/* 对面那家的正门：门洞 48×48，中心压在 pale 那块南立面自己生成的那扇门（local x 492..532）上。
   南立面是上下翻过来贴的，门洞离街沿 32px，和皮特家那扇门的比例一致 */
const L7_TBH={x:1384,y:1600,w:48,h:48};
const L7_TBDOR={x:L7_TBH.x+24,y:48*32+24};          // 门口那块能站人的砖：(1408,1560)
const L7_UT={key:0.9, turn:2.1, open:3.1, end:4.4}; // 掏钥匙 → 回头 → 门开 → 说话 → 切黑
const L7_VIT_TB=[{x:1352,y:1556}];                  // 维特退到门西侧：两个人和门同一格画面
const L7_TB_PETE={x:1404,y:1562};                   // 皮特站着开锁的那个脚点
const L7_TB_LAMP={x:L7_TBH.x+24,y:L7_TBH.y-14};     // 门廊那盏灯

/* 屋里这些东西都能按 E 搭一下手，说完就完，不改流程。
   x/y 是「人站得住的那个点」而不是物件本身的位置，r 是够不够近；同屏里几件离得近时取最近的那件 */
const L7_INSPECT=[
  {tag:'垃圾袋',hint:'按 E · 翻一下垃圾袋',sfx:'rustle',x:29*32,y:30*32,r:46,
   lines:[{who:'维特',act:'拎起来晃了晃',text:'好臭，还是别翻垃圾袋了。'}]},
  {tag:'垃圾袋',hint:'按 E · 翻一下垃圾袋',sfx:'rustle',x:44*32,y:12*32,r:46,
   lines:[{who:'维特',act:'手伸到一半又缩回来',text:'……楼上也一样。今天不翻了。'}]},
  {tag:'冰箱',hint:'按 E · 拉开冰箱门',sfx:'doorcreak',not:'ret',x:(L7_FRIDGE.tx+2)*32-8,y:(L7_FRIDGE.ty+1)*32+22,r:48,
   lines:[{who:'维特',act:'拉开一条缝',text:'罐头、肉，还有半盒鸡蛋。'},
          {who:'皮特',text:'一个人吃不完，别客气。'},
          {who:'维特',act:'把门推回去',text:'……我已经拿得够多了。'}]},
  /* 只在上楼找密码这一拍才搭手；r 也收紧了，人得真站到桌边，提示才浮出来 */
  {tag:'餐桌',hint:'按 E · 收拾一下桌子',sfx:'panclink',need:'retSearch',x:(L7_TABLE.tx+1)*32+12,y:(L7_TABLE.ty+2)*32+14,r:34,clue:'note',
   lines:[{who:'维特',act:'把盘子摞成一叠',text:'三个人的份，我一个人吃完了。'}],
   retLines:[{who:'维特',act:'从桌缝里抠出半张便条',text:'“……四位数。后两位是 87。前两位被油浸透了。”'}]},
  {tag:'窗',hint:'按 E · 朝窗外看一眼',sfx:'wind',x:(L7_WININ.tx+1)*32,y:(L7_2F.y0+1)*32+24,r:46,
   lines:[{who:'维特',act:'朝街上望了一眼',text:'还在转。天亮之前下去就是送死。'}]},
  {tag:'床',hint:'按 E · 按一按床垫',sfx:'rustle',x:41*32+16,y:11*32+14,r:46,clue:'photo',
   lines:[{who:'维特',act:'按了按床垫',text:'铺得整整齐齐，好久没人睡过了。'}],
   retLines:[{who:'维特',act:'掀开床垫，摸出一张旧照片',text:'照片背面写着一行字：“玛丽，1987 年的夏天。”'},
             {who:'维特',act:'把照片翻回来',text:'……四位数。那把锁要的，就是这个。'}]},
  {tag:'矮柜',hint:'按 E · 拉开抽屉',sfx:'woodcrack',x:31*32+16,y:32*32+12,r:46,clue:'ledger',
   lines:[{who:'维特',act:'拉开一条缝又推上',text:'……一抽屉散弹。这老头一个人守了多久。'}],
   retLines:[{who:'维特',act:'拉开抽屉，摸出一本硬皮账本',text:'最后一页用铅笔圈着一个数：1987。'},
             {who:'维特',act:'合上账本',text:'……圈得这么用力。这个数对他很重要。'}]},
  {tag:'沙发',hint:'按 E · 按一拍沙发垫',sfx:'rustle',x:L7_SOFA.tx*32-14,y:(L7_SOFA.ty+2)*32+12,r:46,
   lines:[{who:'维特',act:'按了按坐垫',text:'我想坐一会休息了，好累，这沙发看着就舒服。'}]},
];

/* ==================== 对面那家：zone='tb' ====================
   一间真能走进去的屋子，南北排布是照着「上楼」这个动作反着摆的：南墙正门（两个人从画面下方进来）→
   门厅（北头一道旋梯，梯顶一直顶到画面上沿）→ 西边厨房（北墙一扇通往车库的小门，皮特就从那儿走的）→
   东边客厅。同一张图再往北接二楼（L7_TB2）：15 行是它的南墙，正好压在 16 行那堵一楼北墙上面，
   和皮特家二楼一个叠法。上楼那一拍切黑之后换到那一层，人才是从下往上走过去的那件事才成立。
   二楼隔成两间：西边书房（整面北墙的书）、东边卧室（床头柜上那只相框），中间只剩梯口一小条平台。
   屋子 20 格宽 = 正好一张画面，所以摄像机 x 钉死；一楼 y 跟着人走，二楼只有 12 格高，y 也钉死。 */
const L7_TB={x0:36,y0:16,x1:55,y1:31};
const L7_TB2={x0:36,y0:4,x1:55,y1:15};                // 北边那片二楼：12 格高，正好一屏
const L7_TBHALL={x0:43,y0:17,x1:49,y1:30};             // 中间那道门厅
const L7_TBKIT={x0:37,y0:17,x1:41,y1:30};              // 西边厨房
const L7_TBLIV={x0:51,y0:17,x1:54,y1:30};              // 东边客厅
const L7_TB2STU={x0:37,y0:5,x1:42,y1:14};              // 二楼西边那间：书房（里头是整面墙的书）
const L7_TB2BED={x0:49,y0:5,x1:54,y1:14};              // 二楼东边那间：卧室
const L7_TB2LND={x0:44,y0:5,x1:47,y1:12};              // 梯口那一小条平台，再往南就是楼板上的洞
const L7_TBDOOR={x:L7_TBH.x,y:L7_TB.y1*32-2,w:L7_TBH.w,h:44};  // 正门：x 必须和街上那张立面里的门洞对死
const L7_TBCOIL={x:44*32,y:17*32,w:128,h:128};         // 旋梯占的那 4×4 格：紧贴北墙，落地板就是画面上沿
const L7_TBSTEP={x:46*32+16,y:21*32+18};               // 梯脚前那一格：站上去按 E 就上楼
const L7_TBGAR={x:38*32,y:L7_TB.y0*32+4,w:64,h:6};     // 厨房北墙那扇通往车库的门
const L7_TBSOFA={tx:51,ty:19};                         // 客厅那张双人沙发：靠西墙，脸朝东
const L7_TBLAMP={x:53*32+10,y:28*32+8};                // 客厅南角那盏落地灯
const L7_TBSPAWN={x:46*32+16,y:28*32+16};              // 进门后站定的那格
const L7_TBFR={x:40*32+16,y:29*32+24};                 // 够冰箱得站在它西侧那格：南边被灶台挡死了
const L7_TB2HOLE={x:44*32,y:13*32,w:128,h:64};         // 二楼楼板上的那个洞：就在南墙根，一楼的梯顶从这儿钻出来
const L7_TB2_AT={x:46*32+16,y:12*32+24};               // 上到二楼站定的那格 = 平台南头，洞口就在脚前
const L7_TB2_IN={x:46*32+16,y:14*32+12};               // 下楼：往洞里迈半步，人就从这儿交回旋梯
const L7_TB2SHELF={x:37*32,y:5*32-14,w:192,h:56};      // 书房那面北墙：一路摆到西墙根
const L7_TB2DESK={x:39*32-6,y:9*32-18,w:78,h:78};      // 书桌摆在屋子中间：摊开的书 + 还亮着的显示器
const L7_TB2FRAME={x:50*32,y:6*32-16,w:30,h:44};       // 床头柜，柜面上立着那只相框
const L7_TB2LAMP={x:53*32+10,y:9*32+8};                // 卧室那盏灯：和楼下的在同一列，省得再算
const L7_TBCAMX=L7_TB.x0*32;                           // 钉死的摄像机 x
const L7_TBCAMY0=L7_TB.y0*32-8, L7_TBCAMY1=L7_TB.y1*32-360+8;   // 360 写死：这一层拿不到 VH（引擎常量在它后面）
const L7_TB2CAM=L7_TB2.y0*32;                          // 二楼那一屏：正好压在它自己的北墙上沿
/* tbin：街上走到门口 → 切黑；tb1：屋里门厅，皮特打手势 → 说那句 → 往车库去；spiral：上楼那拍 */
const L7_TBI={ink:0.5, end:3.2};
const L7_TB1={gest:0.9};                            // 站定后一拍皮特就抬手：别再空站两秒多
const L7_TBT={up:3.0, end:4.6, out:0.75};              // out：站上落地板后再往北迈那半步（人走出画面上沿）
const L7_TB2T={in:0.85, end:2.2};                      // 下楼：走进洞里 → 从画面下沿沉下去
const L7_TPH={min:0.35, max:16};                       // 相片：至少看一眼，盯着看也会自己收手
const L7_TGL={walk:4.6, shut:5.5, end:7.4};            // 门上玻璃：他穿过街 → 进了自家门 → 灯灭
/* 走进来的路点：门洞在 43~44 格（世界 x 1384..1432），人一落脚只能在 30 行 */
const L7_TB_VIT=[{x:L7_TBDOOR.x+24,y:30*32+26},{x:L7_TBDOOR.x+40,y:27*32+24}];
const L7_TB_PW=[{x:L7_TBDOOR.x+24,y:30*32+22},{x:L7_TBDOOR.x+10,y:28*32+10}];   // 屋里皮特走进门厅的路点
/* 皮特去车库：从西隔墙那个两格宽的门洞穿进厨房，沿 41 列北上（饭桌在 38~40 列，别贴过去）到北墙那扇门 */
const L7_TB_GAR=[{x:1360,y:726},{x:1328,y:690},{x:1328,y:576},{x:1248,y:568}];
const L7_TB_STEP=[{x:L7_TBSTEP.x,y:L7_TBSTEP.y}];     // 从屋里任意位置走到梯脚
const L7_TB_RUN=[{x:L7_TBDOOR.x+24,y:29*32+26}];       // 门被摔上：从屋里任意位置跑去拍门
/* 从冰箱到门口不能直着走：42 列那道隔墙只有 22/23 行一个门洞，
   直线会被墙顶住原地站满兜底时间——先北上出门洞，再沿门厅南下到门 */
const L7_TB_RUN_WP=[{x:41*32+16,y:24*32+16},{x:41*32+16,y:22*32+24},
  {x:42*32+28,y:22*32+24},{x:43*32+24,y:24*32+16},{x:L7_TBDOOR.x+24,y:29*32+26}];
const L7TBCAM={x:L7_TBCAMX,y:L7_TBCAMY1};

/* 对面这屋里的东西也能搭一下手（不改流程，说完就完）；只有带 go 的那几件改流程。
   冰箱的味儿一进门就闻得到（2026-11-11 用户改口：原先挂 tbUp2、上过二楼才提示），不再设门槛 */
const L7_TBINSPECT=[
  {tag:'旋梯',hint:'按 E · 上楼',sfx:'woodcrack',x:L7_TBSTEP.x,y:L7_TBSTEP.y,r:52,go:'spiral',
   lines:[{who:'旁白',text:'楼上的地板随时会塌——还是先上去看看。'}]},
  {tag:'沙发',hint:'按 E · 按一拍沙发垫',sfx:'rustle',x:L7_TBSOFA.tx*32-12,y:(L7_TBSOFA.ty+2)*32+10,r:46,
   lines:[{who:'维特',act:'按了按坐垫',text:'和皮特家那是一张的款式。这条街都是他的。'}]},
  {tag:'茶几',hint:'按 E · 看一眼那叠报纸',sfx:'rustle',x:53*32+12,y:21*32+18,r:44,
   lines:[{who:'维特',act:'翻开最上面那张',text:'日期停在上个月？难道这家人上个月就离开了吗？奇怪'}]},
  {tag:'车库门',hint:'按 E · 推开那扇门',sfx:'doorcreak',x:38*32+32,y:17*32+24,r:46,
   lines:[{who:'维特',act:'侧耳听了听',text:'底下有扳手的声音。皮特已经进去了。'}]},
  {tag:'冰箱',hint:'哪里来的味道？刚才怎么没闻见？ · 按 E 拉开冰箱门',sfx:'doorcreak',not:'wakeDone',x:L7_TBFR.x,y:L7_TBFR.y,r:46,go:'fridge'},
  {tag:'正门',hint:'按 E · 冲出去，杀回皮特家',sfx:'doorcreak',need:'wakeDone',x:L7_TBDOOR.x+24,y:29*32+26,r:52,go:'fight'},
];
/* 二楼那两间：书架、书桌、床说完就完；相框（photo）放大看，梯口（down）下楼 */
const L7_TB2INSPECT=[
  {tag:'梯口',hint:'按 E · 下楼',sfx:'woodcrack',x:L7_TB2_AT.x,y:L7_TB2_AT.y,r:50,go:'tbdown',
   lines:[{who:'旁白',text:'洞底下黑成一团，下去还得踩着那道旋梯。'}]},
  {tag:'书架',hint:'按 E · 抽一本下来',sfx:'rustle',x:39*32+16,y:6*32+24,r:46,lines:L7_TALKS1},
  {tag:'书桌',hint:'按 E · 看一眼那台显示器',sfx:'panclink',x:39*32+20,y:11*32+24,r:44,lines:L7_TALKS2},
  {tag:'相框',hint:'按 E · 凑近看那张相片',sfx:'rustle',x:50*32+16,y:7*32+24,r:44,go:'photo'},
  {tag:'床',hint:'按 E · 按一按床垫',sfx:'rustle',x:53*32+16,y:8*32+24,r:42,
   lines:[{who:'维特',act:'把压痕抹平',text:'两个枕头都睡得塌下去了。这一间倒是天天有人住。'}]},
];
function l7TbProps(){ return L7S.tb2?L7_TB2INSPECT:L7_TBINSPECT; }

function l7BuildHouse(){
  const A=L5T, T=L7T, open=!!L7S.roomOpen;
  STRUCTS=[];
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=A.BD;
  const ring=(r,col)=>{
    l7Fill(r.x0,r.y0,r.x1,r.y0,col); l7Fill(r.x0,r.y1,r.x1,r.y1,col);
    l7Fill(r.x0,r.y0,r.x0,r.y1,col); l7Fill(r.x1,r.y0,r.x1,r.y1,col);
  };
  // 二楼：左卧室（上着锁、整片盖了顶）· 中间过道 · 右卧室
  l7Fill(L7_2F.x0+1,L7_2F.y0+1,L7_2F.x1-1,L7_2F.y1-1,T.WF);
  ring(L7_2F,T.IW);
  l7Fill(33,7,33,17,T.IW);
  l7Fill(L7_LBD.tx,L7_LBD.ty,L7_LBD.tx,L7_LBD.ty,open?T.WF:T.DR);   // 左卧室唯一的那扇门：锁开了就大敞着
  l7Fill(39,7,39,13,T.IW);
  l7Fill(40,14,44,14,T.IW);
  l7Fill(42,14,42,14,T.WF);                               // 右卧室的门口，正对楼梯平台
  l7Fill(L7_ST.x0,L7_ST.y0,L7_ST.x1,18,T.ST);
  if(!open) l7Fill(L7_LBR.x0,L7_LBR.y0,L7_LBR.x1,L7_LBR.y1,T.RF);   // 那间锁着的卧室盖了顶：屋里有什么没人看得见
  l7Fill(35,10,37,13,T.RG);                               // 过道：窗光正好落在毯子上
  l7Fill(40,9,42,10,T.BED);  l7Fill(41,7,44,7,T.CN);
  l7Fill(43,10,44,13,T.RG);
  if(open){
    l7Fill(L7_ROOM_CHAIR.tx,L7_ROOM_CHAIR.ty,L7_ROOM_CHAIR.tx+1,L7_ROOM_CHAIR.ty,T.CN);   // 椅子 / 玛丽 / 皮特这一团踩不进去
    l7Fill(27,15,27,15,T.CN);                                                              // 墙角那盏小灯的矮几
    STRUCTS.push({type:'l7mchair',x:L7_ROOM_CHAIR.tx*32-8,y:L7_ROOM_CHAIR.ty*32-16,w:44,h:54});
    STRUCTS.push({type:'l7mpair',x:L7_ROOM_CHAIR.tx*32-26,y:L7_ROOM_CHAIR.ty*32-30,w:96,h:88});
    STRUCTS.push({type:'l7mlamp',x:27*32+2,y:15*32-12,w:28,h:40});
    if(!L7S.pistol) STRUCTS.push({type:'l7pistol',x:L7_PISTOL.x,y:L7_PISTOL.y,w:26,h:40});
  }
  // 一楼
  l7Fill(L7_1F.x0+1,L7_1F.y0+1,L7_1F.x1-1,L7_1F.y1-1,T.WF);
  ring(L7_1F,T.IW);
  l7Fill(27,20,32,24,T.KF);
  l7Fill(L7_ST.x0,19,L7_ST.x1,L7_ST.y1,T.ST);
  l7Fill(L7_1F.x0+1,23,L7_1F.x0+1,24,T.KF);
  l7Fill(L7_FRIDGE.tx,L7_FRIDGE.ty,L7_FRIDGE.tx+1,L7_FRIDGE.ty,T.FR);
  l7Fill(L7_TABLE.tx,L7_TABLE.ty,L7_TABLE.tx+2,L7_TABLE.ty+1,T.TB);
  l7Fill(30,31,33,31,T.CN);
  l7Fill(37,31,40,31,T.CN);
  l7Fill(L7_SOFA.tx,L7_SOFA.ty,L7_SOFA.tx+1,L7_SOFA.ty+1,T.CN);   // 沙发那两格是坐面，人踩不进去
  // 一楼大门（封死：外面全是它们）
  l7Fill(34,34,36,34,T.IW);
  STRUCTS.push({type:'l7inbed3',x:40*32,y:9*32-8,w:88,h:56});
  STRUCTS.push({type:'l7incn',x:41*32,y:7*32-14,w:128,h:40});
  STRUCTS.push({type:'l7inwin',x:(L7_WININ.tx)*32-10,y:L7_2F.y0*32-8,w:52,h:36});
  STRUCTS.push({type:'l7infridge',x:L7_FRIDGE.tx*32-1,y:L7_FRIDGE.ty*32-16,w:30,h:42});
  STRUCTS.push({type:'l7intable',x:L7_TABLE.tx*32,y:L7_TABLE.ty*32-12,w:104,h:64});
  STRUCTS.push({type:'l7incn',x:30*32,y:31*32-14,w:128,h:40});
  STRUCTS.push({type:'l7incn2',x:37*32,y:31*32-14,w:128,h:40});
  STRUCTS.push({type:'l7sofa',x:L7_SOFA.tx*32-8,y:L7_SOFA.ty*32-12,w:80,h:84});
  STRUCTS.push({type:'l7inwin1',x:L7_SWIN.tx*32-6,y:L7_SWIN.ty*32-6,w:44,h:76});
  STRUCTS.push({type:'l7machete',x:L7_MACH.tx*32-8,y:L7_MACH.ty*32-6,w:40,h:16});
  STRUCTS.push({type:'l7indoor',x:34*32,y:L7_1F.y1*32-6,w:96,h:40});
  PLAYER_SPAWN={x:L7_HOUSE_SPAWN.x,y:L7_HOUSE_SPAWN.y};
}

/* 对面那家：一楼整层都能走 + 北边那一小片二楼。见上面 zone='tb' 那段注释里的房间划分 */
function l7BuildTb(){
  const A=L5T, T=L7T;
  STRUCTS=[];
  for(let i=0;i<MW*MH;i++) MAP.tiles[i]=A.BD;
  const ring=(r,col)=>{
    l7Fill(r.x0,r.y0,r.x1,r.y0,col); l7Fill(r.x0,r.y1,r.x1,r.y1,col);
    l7Fill(r.x0,r.y0,r.x0,r.y1,col); l7Fill(r.x1,r.y0,r.x1,r.y1,col);
  };
  l7Fill(L7_TB.x0+1,L7_TB.y0+1,L7_TB.x1-1,L7_TB.y1-1,T.WF);   // 全屋先铺木地板：石板那种灰格子太像仓库
  ring(L7_TB,T.IW);
  l7Fill(L7_TB2.x0+1,L7_TB2.y0+1,L7_TB2.x1-1,L7_TB2.y1-1,T.WF);   // 二楼：压在 15 行那道墙上，16 行是一楼的北墙
  ring(L7_TB2,T.IW);
  l7Fill(L7_TBKIT.x0,L7_TBKIT.y0,L7_TBKIT.x1,L7_TBKIT.y1,T.KF);   // 只有厨房那一片是石板
  l7Fill(50,17,50,30,T.IW); l7Fill(50,22,50,23,T.KF);              // 东隔墙 + 门洞
  l7Fill(42,17,42,30,T.IW); l7Fill(42,22,42,23,T.KF);              // 西隔墙 + 门洞
  l7Fill(37,30,41,30,T.CN);                                        // 厨房南墙那一排灶台
  l7Fill(41,29,41,29,T.FR);                                        // 冰箱塞在厨房东南角
  l7Fill(38,22,40,23,T.TB);                                        // 厨房那张饭桌
  l7Fill(51,30,54,30,T.CN);                                        // 客厅南墙那一排矮柜
  l7Fill(44,17,47,20,T.SP);                                        // 旋梯那四格：踩不进去，紧贴北墙
  l7Fill(L7_TBSOFA.tx,L7_TBSOFA.ty,L7_TBSOFA.tx+1,L7_TBSOFA.ty+1,T.CN);
  l7Fill(53,20,54,20,T.CN);                                        // 茶几两格
  l7Fill(48,29,48,29,T.CN); l7Fill(48,26,48,26,T.CN);              // 门厅：衣帽架 + 一把翻倒的椅子
  l7Fill(38,18,38,18,T.CN);                                        // 厨房西北角那两只纸箱
  /* 二楼：两道隔断把屋子切成书房 / 梯口 / 卧室三块，楼板上的洞留在南墙根 */
  l7Fill(43,5,43,14,T.IW);  l7Fill(43,9,43,10,T.WF);               // 西边那道隔断 + 两格宽的门洞
  l7Fill(48,5,48,14,T.IW);  l7Fill(48,9,48,10,T.WF);               // 东边那道
  l7Fill(37,5,42,5,T.CN);                                          // 书房的北墙：一整面书，从西墙根摆到隔断
  l7Fill(39,9,40,10,T.TB);                                         // 书桌摆在屋子中间
  l7Fill(44,13,47,14,T.SP);                                       // 楼板上的洞：底下就是旋梯的落地板
  l7Fill(51,6,53,7,T.BED); l7Fill(50,6,50,6,T.CN);                 // 床 + 床头柜（相框立在柜面上）
  l7Fill(52,14,53,14,T.CN);                                       // 卧室南墙那只矮柜
  /* 排序键是 y+h。贴在北墙、东墙、南墙上的东西 h 都给得很小：
     人站到它跟前（y 更大）必须压住它，只有人在它后面（y 更小）才该被它盖住。 */
  STRUCTS.push({type:'l7indoor',src:'tb',x:L7_TBDOOR.x,y:L7_TBDOOR.y,w:L7_TBDOOR.w,h:44});
  STRUCTS.push({type:'l7tbcn',x:37*32,y:30*32-14,w:160,h:40});
  STRUCTS.push({type:'l7tbsp',x:L7_TBCOIL.x,y:L7_TBCOIL.y,w:128,h:127});
  STRUCTS.push({type:'l7sofa',x:L7_TBSOFA.tx*32-8,y:L7_TBSOFA.ty*32-12,w:80,h:84});
  STRUCTS.push({type:'l7tbct',x:53*32+2,y:20*32-8,w:62,h:44});
  STRUCTS.push({type:'l7tblamp',x:L7_TBLAMP.x,y:28*32-6,w:20,h:64});
  STRUCTS.push({type:'l7tbgar',x:L7_TBGAR.x,y:L7_TBGAR.y,w:64,h:6});
  STRUCTS.push({type:'l7tbwin',x:55*32-4,y:27*32-8,w:40,h:6});
  STRUCTS.push({type:'l7tbwin',x:48*32,y:L7_TB.y0*32-6,w:64,h:6});
  /* 屋里的零碎：空了一年，东西都还在原位，只是蒙了灰 */
  STRUCTS.push({type:'l7infridge',src:'tb',x:41*32-1,y:29*32-16,w:30,h:42});
  STRUCTS.push({type:'l7incn',x:51*32,y:30*32-14,w:128,h:40});                 // 客厅南墙那排矮柜
  STRUCTS.push({type:'l7tbjunk',kind:'dtable',x:38*32-6,y:22*32-8,w:116,h:76});
  STRUCTS.push({type:'l7tbjunk',kind:'cupboard',x:37*32+2,y:29*32-18,w:44,h:52});
  STRUCTS.push({type:'l7tbjunk',kind:'rack',x:48*32+2,y:29*32-24,w:28,h:44});
  STRUCTS.push({type:'l7tbjunk',kind:'chair',x:48*32-4,y:26*32-14,w:40,h:28});
  STRUCTS.push({type:'l7tbjunk',kind:'box',x:38*32,y:18*32-14,w:32,h:30});
  /* 二楼那两间：书架墙、书桌、床头柜上的相框、床、南墙矮柜、三面窗、卧室那盏灯 */
  STRUCTS.push({type:'l7tbshelf',x:L7_TB2SHELF.x,y:L7_TB2SHELF.y,w:L7_TB2SHELF.w,h:L7_TB2SHELF.h});
  STRUCTS.push({type:'l7tbdesk',x:L7_TB2DESK.x,y:L7_TB2DESK.y,w:L7_TB2DESK.w,h:L7_TB2DESK.h});
  STRUCTS.push({type:'l7tbstool',x:L7_TB2FRAME.x,y:L7_TB2FRAME.y,w:L7_TB2FRAME.w,h:L7_TB2FRAME.h});
  STRUCTS.push({type:'l7inbed3',x:51*32,y:6*32-8,w:88,h:56});
  STRUCTS.push({type:'l7tbjunk',kind:'cupboard',x:52*32,y:14*32-16,w:64,h:34});
  STRUCTS.push({type:'l7tbwin',x:55*32-4,y:8*32-8,w:40,h:6});
  STRUCTS.push({type:'l7tbwin',x:52*32,y:L7_TB2.y0*32-6,w:64,h:6});
  STRUCTS.push({type:'l7tbwin',x:36*32-4,y:7*32-8,w:40,h:6});
  STRUCTS.push({type:'l7tblamp',x:L7_TB2LAMP.x,y:9*32-6,w:20,h:64});
  STRUCTS.push({type:'l7tbjunk',kind:'box',x:54*32,y:12*32-14,w:32,h:30});
  PLAYER_SPAWN={x:L7_TBSPAWN.x,y:L7_TBSPAWN.y};
}

function l7BuildMap(){
  const z=L7S.zone;
  if(z==='house') l7BuildHouse(); else if(z==='tb') l7BuildTb(); else l7BuildStreet();
}

function l7Props(){
  if(L7S.zone==='tb') return [];
  if(L7S.zone==='house'){
    return [{type:'bag',x:44*32,y:12*32,phase:2},{type:'bag',x:29*32,y:30*32,phase:5}];
  }
  const out=[];
  for(const c of [[10,38.6],[17,43.2],[27,36.4],[38,45.8],[44,38.2],[52,42.6],[64,36.4],[73,44.2],[85,40.6]])
    out.push({type:'cone',x:c[0]*32,y:c[1]*32,phase:Math.random()*6});
  out.push({type:'corpse',x:21*32,y:41*32,rot:0.9});
  out.push({type:'corpse',x:59*32,y:39*32,rot:2.4});
  out.push({type:'corpse',x:47*32,y:35*32,rot:5.6});
  for(const b of [[33,35,1],[48,44,2],[66,34,3],[40,22,4],[55,21,5]])
    out.push({type:'bag',x:b[0]*32,y:b[1]*32,phase:b[2]});
  return out;
}

function l7Decal(g){
  const P2=(x,y,w,h,c)=>P(g,x,y,w,h,c);
  if(L7S.zone==='house'){ l7HouseDecal(P2); return; }
  if(L7S.zone==='tb'){ l7TbDecal(P2); return; }
  for(let x=4;x<92;x+=4) P2(x*32,(L7AS[0]+4)*32+14,42,3,'rgba(215,212,196,0.30)');
  for(let x=4;x<92;x+=7){
    P2(x*32,(L7AS[0]+4)*32+2,60,2,'rgba(186,164,74,0.22)');
    P2(x*32,(L7AS[0]+4)*32+26,60,2,'rgba(186,164,74,0.22)');
  }
  // 正门前的斑马线
  for(let y=L7SWN[0]+1;y<=L7SWS[1]-1;y+=2) P2(41*32+2,y*32+4,150,12,'rgba(220,220,210,0.28)');
  for(const m of [[14,41],[30,39],[50,43],[68,40],[86,42]]){
    P2(m[0]*32+8,m[1]*32+8,16,16,'#202226');
    P2(m[0]*32+10,m[1]*32+10,12,12,'#2c2f32');
    for(let i=0;i<4;i++) P2(m[0]*32+12,m[1]*32+12+i*3,8,1,'#383b3e');
  }
  for(let i=0;i<30;i++){
    const rng=l7Rng(9100+i*53);
    const x=(4+rng()*88)*32, y=(L7SWN[0]+rng()*15)*32;
    if(rng()<0.6) P2(x,y,3+rng()*9,1+rng()*3,'rgba(8,8,10,0.24)');
    else P2(x,y,1,4+rng()*9,'rgba(8,8,10,0.2)');
  }
  // 院子的踩踏痕 + 墙根的拖痕
  for(let i=0;i<14;i++){
    const rng=l7Rng(9500+i*29);
    P2((29+rng()*38)*32,(L7Y[0]+rng()*4)*32,10+rng()*16,4+rng()*5,'rgba(20,24,18,0.24)');
  }
  for(let i=0;i<5;i++) P2((44+i*7)*32,(L7AS[1]-1)*32+6,26,3,'rgba(74,26,24,0.30)');
  ctx.save();
  ctx.globalAlpha=0.10; ctx.fillStyle='#ded9c6'; ctx.font='bold 20px '+FONT;
  ctx.fillText('E A S T   S I D E',58*32,(L7AS[1]-1)*32-6);
  ctx.restore();
}

function l7HouseDecal(P2){
  const X=(x,y,w,h,c)=>P2(x,y,w,h,c);
  // 二楼：窗台洒进来的那道暖光
  X((L7_WININ.tx)*32+6,(L7_2F.y0+1)*32+2,44,58,'rgba(255,206,130,0.14)');
  // 一楼：厨房瓷砖缝、餐桌下的油渍、门口的鞋印
  X(27*32,20*32,6*32,5*32,'rgba(255,255,255,0.02)');
  X(33*32+16,29*32+16,72,10,'rgba(40,26,16,0.30)');
  for(let i=0;i<26;i++){
    const rng=l7Rng(7700+i*37);
    X((L7_1F.x0+1+rng()*18)*32,(L7_1F.y0+1+rng()*14)*32,2+rng()*6,1+rng()*3,'rgba(20,14,10,0.22)');
  }
  for(let i=0;i<9;i++){
    const rng=l7Rng(8100+i*19);
    X((34+rng()*4)*32,(32.6+rng()*1.2)*32,5,3,'rgba(60,40,26,0.5)');
  }
  // 墙根的影子
  for(const r of [L7_2F,L7_1F]){
    X(r.x0*32,r.y0*32+30,(r.x1-r.x0+1)*32,2,'rgba(0,0,0,0.22)');
    X(r.x0*32,r.y1*32-2,(r.x1-r.x0+1)*32,3,'rgba(0,0,0,0.3)');
  }
  /* 梯段：一行一行横着刷过去，每一行的左右边界都跟着斜率挪，所以斜边是连续的而不是瓦片的锯齿。
     每级下沿 3px 压暗（那是还没踩上去就先看见的立面）、第 4px 一条亮边（踏面的前沿），
     踏面隔级换个色 —— 读起来是一级一级，不是块斜坡 */
  for(let y=L7_SF.y0-1;y>=L7_SF.y1;y--){
    const h=L7_SF.y0-y, inS=h%L7_SF.rise;
    X(l7StairEdge(y),y,L7_SF.w,1,
      inS<3?'#231a11':inS===3?'#7d6242':(((h/L7_SF.rise)&1)?'#574329':'#523f28'));
  }
  for(let y=L7_SF.y0-1;y>=L7_SF.y1;y--){
    const ex=l7StairEdge(y);
    X(ex-4,y,4,1,'#3e3020'); X(ex-1,y,1,1,'#77603f');          // 近侧那根斜上去的木梁，栅栏立在它上面
    X(ex-10,y+3,6,1,'rgba(0,0,0,0.15)');                        // 落在旁边地板上的影子
    X(ex+L7_SF.w,y,3,1,'rgba(0,0,0,0.28)');                     // 远侧靠墙的暗缝
  }
  X(l7StairEdge(L7_SF.y1),L7_SF.y1-2,L7_SF.w,2,'#6d563a');      // 最上一级的边口，接二楼平台
  /* 锁开以后这间房：门扇贴着东墙敞开、椅子底下垫着旧毯、铁链从椅背一路拖到西墙的锚环上 */
  if(L7S.roomOpen){
    X(33*32-6,11*32-52,6,52,'#4a3524');                 // 朝屋里敞开的那扇门：贴着东墙
    X(33*32-6,11*32-52,6,1,'#6d5336'); X(33*32-6,11*32-52,1,52,'#5a422c');
    X(33*32-5,11*32-46,4,16,'#3a2a1c'); X(33*32-5,11*32-26,4,16,'#3a2a1c');
    X(33*32-2,11*32-32,1,3,'#b8a06a');                  // 门把手
    const cx=L7_ROOM_CHAIR.tx*32+16, cy=L7_ROOM_CHAIR.ty*32+22;
    for(let dy=-15;dy<=15;dy+=2){                        // 椅子底下那块旧毯
      const hw=Math.round(46*Math.sqrt(Math.max(0,1-(dy/17)*(dy/17))));
      X(cx-hw,cy+dy,hw*2,2,dy<0?'rgba(92,44,46,0.5)':'rgba(74,34,38,0.5)');
    }
    X(cx-30,cy+4,52,18,'rgba(70,20,20,0.30)');           // 血渍
    X(cx-18,cy+10,30,5,'rgba(52,12,12,0.42)');
    for(let i=0;i<16;i++){                               // 从椅背拖到西墙锚环上的铁链
      const k=i/15, lx=Math.round(lerp(cx-42,27*32+20,k)), ly=Math.round(lerp(L7_ROOM_CHAIR.ty*32+2,9*32+18,k));
      X(lx,ly+((i&1)?1:0),3,2,i<15?'#8a8f96':'#6b7078');
      if(i%2) X(lx+1,ly-1,1,1,'#b8bcc2');
    }
    X(27*32+17,9*32+14,6,6,'#5f656c'); X(27*32+18,9*32+15,4,4,'#2a2c30');   // 锚环
    for(const s of [[cx-58,cy+26],[cx+34,cy+20],[cx-8,cy+34],[cx+52,cy+8]])
      X(s[0],s[1],3,2,'#7d838a');                        // 崩落的链节
    for(let i=0;i<7;i++){                                // 椅子腿在木地板上抓出的划痕
      const a=7.4+i*0.23;
      X(Math.round(cx-20+Math.cos(a)*34),Math.round(cy-4+Math.sin(a)*18),7,1,'rgba(18,12,8,0.4)');
    }
    X(27*32+6,15*32+24,24,3,'rgba(0,0,0,0.28)');         // 小灯矮几的影子
  }
}

/* 对面这屋里的地面：没人住了一年，灰是匀的，只有从门口到旋梯那一路踩得发亮 */
function l7TbDecal(P2){
  const X=(x,y,w,h,c)=>P2(x,y,w,h,c);
  X(L7_TB.x0*32,L7_TB.y0*32+30,(L7_TB.x1-L7_TB.x0+1)*32,2,'rgba(0,0,0,0.22)');
  X(L7_TB.x0*32,L7_TB.y1*32-2,(L7_TB.x1-L7_TB.x0+1)*32,3,'rgba(0,0,0,0.30)');
  for(const tx of [42,50]){                                   // 两道隔墙落在地砖上的影子
    X(tx*32+30,L7_TB.y0*32+32,2,18*32,'rgba(0,0,0,0.18)');
    X(tx*32-3,L7_TB.y0*32+32,3,18*32,'rgba(0,0,0,0.24)');
  }
  for(let i=0;i<30;i++){                                      // 到处一样的浮灰
    const rng=l7Rng(6300+i*41);
    X((L7_TB.x0+1+rng()*18)*32,(L7_TB.y0+1+rng()*14)*32,2+rng()*6,1+rng()*3,'rgba(255,244,220,0.035)');
  }
  for(let i=0;i<9;i++){                                       // 门口到梯脚那一路的鞋印：从南墙那头的门走到北头的梯脚
    const rng=l7Rng(6700+i*23);
    X(46*32-14+(rng()*26|0),(29-i*0.9)*32,5,3,'rgba(24,18,12,0.42)');
  }
  X(43*32+6,26*32,7*32,3,'rgba(255,236,196,0.05)');           // 正门漏进来的一条天光
  for(let i=0;i<4;i++) X(38*32+8+i*14,18*32+10,9,4,'rgba(10,8,6,0.30)');  // 厨房地上几摊陈油
  /* 沙发前那块毯：直接用 RG 那格红，冷色一压就发紫，改成在木地板上重刷一条灰棕的 */
  const rx=51*32+3, ry=18*32+2, rw=4*32-6, rh=3*32-4;
  X(rx,ry,rw,rh,'#4a4235');
  X(rx,ry,rw,3,'#5a5142'); X(rx,ry+rh-3,rw,3,'#39332a');
  for(let i=0;i<5;i++) X(rx+8+i*23,ry+7,9,rh-14,'#413a2f');
  for(let i=0;i<9;i++){ X(rx-3,ry+3+i*10,3,5,'#564d3e'); X(rx+rw,ry+3+i*10,3,5,'#564d3e'); }
  const cx=L7_TBCOIL.x+64, cyy=L7_TBCOIL.y+88;
  /* 楼板里开的这个洞是方的：四边各钉一道木沿，里面才是往下盘的梯。
     远边压暗、近边吃灯，左右两道从暗走到亮，洞底再往下渐深 */
  const ox=L7_TBCOIL.x, oy=L7_TBCOIL.y;
  for(let i=0;i<24;i++) X(ox+5,oy+6+i*5,118,5,'rgba(0,0,0,'+(0.015+i*0.007).toFixed(3)+')');
  X(ox,oy,128,5,'#33291e'); X(ox,oy+4,128,2,'#221a12');
  X(ox,oy+122,128,6,'#6d5537'); X(ox,oy+122,128,1,'#8a6a45'); X(ox,oy+127,128,2,'#3a2c1c');
  for(let i=0;i<12;i++){
    const t=i/11, col=t<0.5?'#3b2f22':'#5a4630';
    X(ox,oy+5+i*10,5,10,col); X(ox+123,oy+5+i*10,5,10,t>0.62?'#6d5537':col);
  }
  for(let dy=-13;dy<=13;dy+=2){                                  // 旋梯压在地面上一圈软影
    const hw=Math.round(56*Math.sqrt(Math.max(0,1-(dy/15)*(dy/15))));
    X(cx-hw,cyy+dy,hw*2,2,'rgba(11,10,8,0.26)');
  }
  /* ---- 二楼那一小片：灰比楼下匀，洞沿比楼下的亮（头顶就一盏灯） ---- */
  X(L7_TB2.x0*32,L7_TB2.y0*32+30,(L7_TB2.x1-L7_TB2.x0+1)*32,2,'rgba(0,0,0,0.22)');
  X(L7_TB2.x0*32,L7_TB2.y1*32-2,(L7_TB2.x1-L7_TB2.x0+1)*32,3,'rgba(0,0,0,0.30)');
  for(let i=0;i<16;i++){
    const rng=l7Rng(6900+i*31);
    X((L7_TB2.x0+1+rng()*18)*32,(L7_TB2.y0+1+rng()*10)*32,2+rng()*6,1+rng()*3,'rgba(255,244,220,0.035)');
  }
  const hx=L7_TB2HOLE.x, hy=L7_TB2HOLE.y, hw2=L7_TB2HOLE.w, hh2=L7_TB2HOLE.h;
  for(let i=0;i<7;i++) X(hx+5,hy+5+i*8,hw2-10,7,'rgba(0,0,0,'+(0.10+i*0.05).toFixed(3)+')');
  X(hx-3,hy-3,hw2+6,4,'#6d5537'); X(hx-3,hy-3,hw2+6,1,'#8a6a45');    // 上头的洞沿吃灯，读得出这是个口子
  X(hx-3,hy+hh2,hw2+6,4,'#3b2f22');                                   // 下头那道在影子里
  for(let i=0;i<7;i++){ X(hx-3,hy+i*10,3,10,'#4a3826'); X(hx+hw2,hy+i*10,3,10,'#5a4630'); }
  X(hx-9,hy+hh2+4,hw2+18,5,'rgba(11,10,8,0.30)');                    // 洞口往屋里压出来的一道影
}

/* ---------- 瓦片 ---------- */
function l7TileCol(t){
  switch(t){
    case L7T.WF: case L7T.ST: case L7T.FR: case L7T.TB: case L7T.CN: case L7T.BED: return '#4a3626';
    case L7T.KF: return '#5f5a4e';
    case L7T.RG: return '#5a2c30';
    case L7T.SP: return '#1a1611';
    case L7T.IW: return '#3a3128';
    case L7T.RF: return '#3a352d';
    case L7T.DR: return '#5a3f26';
    case L7T.ALP: return '#3f4247';
  }
  return l5TileCol(t);
}
function l7TileDraw(g,tx,ty,t){
  const X=(x,y,w,h,col)=>P(g,x,y,w,h,col);
  const rng=l7Rng(hash2(tx,ty)*7e8|0);
  if(t===L7T.WF||t===L7T.ST||t===L7T.FR||t===L7T.TB||t===L7T.CN||t===L7T.BED){
    X(0,0,32,32,'#4e3a28');
    for(let y=0;y<32;y+=8){
      X(0,y,32,1,'rgba(0,0,0,0.22)');
      X((rng()*26)|0,y+2,6,1,'rgba(255,220,170,0.06)');
    }
    X((rng()*30)|0,0,1,32,'rgba(0,0,0,0.16)');
    return;
  }
  if(t===L7T.KF){
    X(0,0,32,32,((tx+ty)%2)?'#6a6458':'#5b564d');
    X(0,0,32,1,'rgba(255,255,255,0.05)'); X(0,0,1,32,'rgba(0,0,0,0.2)');
    if(rng()<0.3) X((rng()*24)|0,(rng()*24)|0,5,4,'rgba(255,255,255,0.05)');
    return;
  }
  if(t===L7T.RG){
    X(0,0,32,32,'#5a2c30'); X(2,2,28,28,'#6b3a3c');
    if(((tx+ty)%4)===0) X(8,12,16,8,'#7d4a44');
    return;
  }
  if(t===L7T.SP){
    /* 旋梯占的那几格：struct 盖不住边角，这里就垫一层井底的黑，别让地板从梯段缝里露出来 */
    X(0,0,32,32,'#1a1611');
    X(0,0,32,1,'rgba(0,0,0,0.4)');
    for(let i=0;i<5;i++){ const px=(rng()*28)|0, py=(rng()*28)|0; X(px,py,4,3,'rgba(40,32,22,0.5)'); }
    return;
  }
  if(t===L7T.ALP){
    // 后巷的石板路：比人行道暗、比黑洞亮，贴墙的两条永远照不到太阳
    X(0,0,32,32,'#3f4247');
    for(let y=0;y<32;y+=8){
      const off=((y/8)&1)?8:0;
      for(let x=off-16;x<32;x+=16){
        const v=rng();
        X(x,y,15,7,v<0.28?'#474b51':(v<0.62?'#3a3d42':'#43474d'));
      }
      X(0,y+7,32,1,'#2a2d31');
    }
    X(0,0,32,1,'#2a2d31');
    if(rng()<0.3) X(4+((rng()*20)|0),4+((rng()*20)|0),7,3,'rgba(0,0,0,0.30)');
    if(rng()<0.12) X(6+((rng()*18)|0),6+((rng()*18)|0),9,4,'rgba(120,140,130,0.10)');
    if(isSolidTile(tx-1,ty)) X(0,0,5,32,'rgba(0,0,0,0.30)');
    if(isSolidTile(tx+1,ty)) X(27,0,5,32,'rgba(0,0,0,0.30)');
    return;
  }
  if(t===L7T.DR){
    /* 锁住的门：门板得铺满整格，四周留一圈门框的话看着就是只木箱，不像墙上的一道门。
       上下是墙 → 门开在竖墙里（接缝在上下两条边）；否则开在横墙里（接缝在左右） */
    const wall=(dx,dy)=>{
      const nx=tx+dx, ny=ty+dy;
      if(nx<0||ny<0||nx>=MW||ny>=MH) return false;
      return MAP.tiles[ny*MW+nx]===L7T.IW;
    };
    const vert=wall(0,-1)||wall(0,1);
    X(0,0,32,32,'#6b4a2c');
    if(vert){
      for(let x=6;x<32;x+=8) X(x,0,1,32,'rgba(0,0,0,0.17)');
      X(0,0,32,2,'#2c1d0e'); X(0,30,32,2,'#2c1d0e');
      X(0,2,32,2,'#8a6238'); X(0,28,32,2,'#4a3320');
    }else{
      for(let y=6;y<32;y+=8) X(0,y,32,1,'rgba(0,0,0,0.17)');
      X(0,0,2,32,'#2c1d0e'); X(30,0,2,32,'#2c1d0e');
      X(2,0,2,32,'#8a6238'); X(28,0,2,32,'#4a3320');
    }
    X(12,8,3,7,'#8f959b'); X(17,8,3,7,'#8f959b'); X(12,7,8,3,'#b3b9bf');   // 锁环
    X(10,13,12,11,'#c9a94a'); X(10,13,12,2,'#e8cf7e'); X(10,22,12,2,'#8a7024');
    X(15,16,2,4,'#4a3a12'); X(14,19,4,3,'#4a3a12');                        // 钥匙孔
    return;
  }
  if(t===L7T.RF){
    /* 那间锁着的卧室盖了顶：俯下去就是一坡发乌的旧油毡瓦。
       四边只要不接着另一块屋顶就补一条檐口，读起来才是一个鼓起来的体积，不是块深色地垫 */
    const rf=(dx,dy)=>{
      const nx=tx+dx, ny=ty+dy;
      if(nx<0||ny<0||nx>=MW||ny>=MH) return false;
      return MAP.tiles[ny*MW+nx]===L7T.RF;
    };
    const rx=(L7_LBR.x0+L7_LBR.x1+1)*16-tx*32;                    // 屋脊：正对这间屋的横向中线
    const west=rx>0;                                              // 脊以西那一坡朝着街面的光，压暗的一坡在东边
    const c1=west?'#4a4238':'#3e382f', c2=west?'#433c33':'#39332c';
    X(0,0,32,32,c2);
    for(let y=0;y<32;y+=8){
      X(0,y,32,7,rng()<0.5?c1:c2);
      X(0,y+7,32,1,'#211d18');
      for(let x=((y/8)&1)?3:11;x<32;x+=16) X(x,y,1,6,'rgba(0,0,0,0.20)');   // 瓦缝，上下两排错开半块
    }
    if(rx>=0&&rx<32){ X(rx-2,0,5,32,'#524a3f'); X(rx-1,0,1,32,'rgba(255,236,196,0.14)'); }
    if(!rf(0,-1)){ X(0,0,32,3,'#585046'); X(0,3,32,1,'rgba(0,0,0,0.42)'); }
    if(!rf(0,1)){ X(0,29,32,3,'#413a32'); X(0,28,32,1,'rgba(0,0,0,0.35)'); }
    if(!rf(-1,0)){ X(0,0,3,32,'#504840'); X(3,0,1,32,'rgba(0,0,0,0.35)'); }
    if(!rf(1,0)){ X(29,0,3,32,'#3a342d'); X(28,0,1,32,'rgba(0,0,0,0.35)'); }
    return;
  }
  if(t===L7T.IW){
    const openAt=(dx,dy)=>{
      const nx=tx+dx, ny=ty+dy;
      if(nx<0||ny<0||nx>=MW||ny>=MH) return false;
      const v=MAP.tiles[ny*MW+nx];
      return v!==L5T.BD&&v!==L7T.IW&&v!==L7T.RF;    // 盖上顶的那间不算开口
    };
    const inside=openAt(0,1), room=openAt(0,-1)||openAt(-1,0)||openAt(1,0);
    X(0,0,32,32,inside?'#6a5c4a':(room?'#5c5142':'#42392f'));
    if(inside){
      X(0,0,32,26,'#5a4d3d');
      for(let x=2;x<32;x+=9) X(x,0,1,26,'rgba(0,0,0,0.10)');
      X(0,26,32,4,'#3d3428'); X(0,30,32,2,'rgba(0,0,0,0.4)');
    }else if(room){
      for(let x=0;x<32;x+=6) X(x,0,2,32,'rgba(0,0,0,0.07)');
      X(0,0,32,2,'rgba(0,0,0,0.28)'); X(0,30,32,2,'rgba(0,0,0,0.3)');
    }else{
      for(let x=0;x<32;x+=6) X(x,0,2,32,'rgba(0,0,0,0.08)');
      X(0,0,32,2,'rgba(0,0,0,0.35)');
    }
    /* 顶是压在墙上面的：贴着屋顶的那一侧补一道檐影，才读得出这道墙顶着一块板而不是又一块地面 */
    const eave=(dx,dy)=>{
      const nx=tx+dx, ny=ty+dy;
      if(nx<0||ny<0||nx>=MW||ny>=MH) return;
      if(MAP.tiles[ny*MW+nx]!==L7T.RF) return;
      if(dx>0) X(28,0,4,32,'rgba(0,0,0,0.34)');
      else if(dx<0) X(0,0,4,32,'rgba(0,0,0,0.34)');
      else if(dy>0) X(0,28,32,4,'rgba(0,0,0,0.34)');
      else X(0,0,32,4,'rgba(0,0,0,0.34)');
    };
    eave(1,0); eave(-1,0); eave(0,1); eave(0,-1);
    return;
  }
  l5TileDraw(g,tx,ty,t);
}

/* ---------- 结构 / 道具绘制 ---------- */
/* 冰箱门一开，冷气的光就摊在厨房地砖上。
   underWorld 画在 y 排序之前，人和家具才会压在光上面，而不是被光糊掉。 */
function l7UnderWorld(){
  const B=L7S;
  if(B.night) l7DrawEyes();                 // 夜里的街：先铺视线，人和箱子压在上面
  if(B.tbOpen>0.02&&B.zone==='street') l7TbSpill(B.tbOpen);   // 门开了，屋里的光泼到人行道上
  if(B.zone!=='house') return;
  if(B.fridgeDoor>0.02){
    const a=B.fridgeDoor, x=L7_FRIDGE.tx*32+36, y=L7_FRIDGE.ty*32+30;
    ctx.save();
    ctx.translate(x,y); ctx.scale(1,0.5);              // 冷光是摊在地上的一摊，不是个圆
    const g=ctx.createRadialGradient(0,0,4,0,0,110);
    g.addColorStop(0,'rgba(202,232,255,'+(0.30*a).toFixed(3)+')');
    g.addColorStop(0.42,'rgba(150,192,236,'+(0.12*a).toFixed(3)+')');
    g.addColorStop(1,'rgba(120,160,210,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(0,0,110,0,Math.PI*2); ctx.fill();
    ctx.restore();
    // 门槛底下压两条最亮的，读起来才像冷气漫出来而不是一块污渍
    ctx.globalAlpha=0.22*a; ctx.fillStyle='#dcecf8'; ctx.fillRect(x-30,y-2,46,3);
    ctx.globalAlpha=0.11*a; ctx.fillRect(x-22,y+4,34,2);
    ctx.globalAlpha=1;
  }
  /* 傍晚从东墙那扇窗斜着铺进来的一片：往西越摊越宽，靠窗那截最亮。
     画在 y 排序之前，坐在沙发上的人才压得住它，不会整个人糊成一块橘色 */
  if(B.sunT>0.01){
    const k=clamp(B.sunT,0,1), wy=L7_SWIN.ty*32;
    ctx.globalAlpha=0.12*k; ctx.fillStyle='#ffb066';
    ctx.beginPath();
    ctx.moveTo(1440,wy-2); ctx.lineTo(1440,wy+58);
    ctx.lineTo(1136,wy+104); ctx.lineTo(1136,wy-44);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha=1;
    ctx.save();
    ctx.translate(1404,wy+34); ctx.scale(1,0.5);
    const g2=ctx.createRadialGradient(0,0,6,0,0,150);
    g2.addColorStop(0,'rgba(255,200,118,'+(0.34*k).toFixed(3)+')');
    g2.addColorStop(0.5,'rgba(238,150,84,'+(0.13*k).toFixed(3)+')');
    g2.addColorStop(1,'rgba(214,120,72,0)');
    ctx.fillStyle=g2; ctx.beginPath(); ctx.arc(0,0,150,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
}
/* 一团往外散的光：日头、刀光、窗子里漏出来的都是它 */
function l7Bloom(x,y,r,a,c0,c1){
  if(a<=0.002||r<=0) return;
  const g=ctx.createRadialGradient(x,y,1,x,y,r);
  g.addColorStop(0,c0||'rgba(255,246,214,'+a.toFixed(3)+')');
  g.addColorStop(0.42,c1||'rgba(238,156,96,'+(a*0.30).toFixed(3)+')');
  g.addColorStop(1,'rgba(200,110,80,0)');
  ctx.fillStyle=g;
  ctx.fillRect(Math.round(x-r),Math.round(y-r),Math.round(r*2),Math.round(r*2));
}
/* 东墙上那扇窗：白天是一片发灰的天光，傍晚从上往下烧成橘红，日头一点点沉到屋脊底下。
   窗外的街景一概不画——「只要夕阳」那截留给 l7DrawSunset 的特写 */
function l7Win1Draw(s){
  const B=L7S, k=clamp(B.sunT,0,1);
  const x=Math.round(s.x), y=Math.round(s.y), w=s.w, h=s.h;
  const gy=y+2, gh=h-12;
  P(ctx,x-2,y-3,w+4,h+6,'#241f1a');                 // 墙上掏出来的那个洞
  P(ctx,x-2,y-3,w+4,2,'#3d3529');                   // 洞的上沿吃一点室内的光
  ctx.fillStyle='#111720'; ctx.fillRect(x+1,gy,w-2,gh);
  let g=ctx.createLinearGradient(0,gy,0,gy+gh);
  g.addColorStop(0,'rgba(96,116,138,'+(0.92*(1-k)).toFixed(3)+')');
  g.addColorStop(1,'rgba(172,182,180,'+(0.86*(1-k)).toFixed(3)+')');
  ctx.fillStyle=g; ctx.fillRect(x+1,gy,w-2,gh);
  g=ctx.createLinearGradient(0,gy,0,gy+gh);
  g.addColorStop(0,'rgba(118,70,84,'+(0.92*k).toFixed(3)+')');
  g.addColorStop(0.55,'rgba(216,112,72,'+(0.9*k).toFixed(3)+')');
  g.addColorStop(1,'rgba(250,190,110,'+(0.95*k).toFixed(3)+')');
  ctx.fillStyle=g; ctx.fillRect(x+1,gy,w-2,gh);
  if(k>0.02){                                       // 日头：越沉越低，最后落进屋脊底下
    const sy=gy+gh*lerp(0.20,1.04,k), sx=x+(w>>1);
    l7Bloom(sx,sy,14+26*k,0.62*k);
    ctx.globalAlpha=0.95*k; ctx.fillStyle='#fff2ca';
    ctx.beginPath(); ctx.arc(sx,sy,4,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  ctx.globalAlpha=0.55+0.35*k; ctx.fillStyle='#1a1c22';   // 远处的屋脊线
  ctx.fillRect(x+1,gy+gh-8,w-2,8);
  ctx.fillRect(x+5,gy+gh-12,7,5); ctx.fillRect(x+20,gy+gh-14,10,7); ctx.fillRect(x+32,gy+gh-11,7,4);
  ctx.globalAlpha=1;
  P(ctx,x+(w>>1)-1,gy,2,gh,'#241f1a'); P(ctx,x+1,gy+(gh>>1)-1,w-2,2,'#241f1a');   // 窗棂
  P(ctx,x-4,y+h-10,w+8,4,'#5c5348'); P(ctx,x-4,y+h-6,w+8,3,'#38322a');            // 窗台
}
/* ==================== 对面那家的家具（都是每帧现画的小件，不进 ART 缓存） ====================
   这间屋子空了一年：所有木头面都蒙着灰，玻璃一律是冷的、不透光。
   唯一的光源是门厅那盏落地灯和开着的正门。 */
function l7TbCounterDraw(s){
  const X=(x,y,w,h,c)=>P(ctx,x,y,w,h,c);
  const x=s.x, y=s.y, w=s.w;
  X(x,y+8,w,26,'#443c34');                                       // 柜体
  X(x,y+8,w,2,'#5c5349'); X(x,y+34,w,3,'rgba(0,0,0,0.45)');
  X(x,y+3,w,6,'#6f6558'); X(x,y+3,w,1,'#8a7f6e');                // 台面
  for(let i=0;i<5;i++){                                          // 五扇柜门，把手都朝上
    const dx=x+4+i*32;
    X(dx,y+12,26,20,'#3b352d'); X(dx,y+12,26,1,'rgba(255,255,255,0.05)');
    X(dx+19,y+16,4,2,'#7d8489');
  }
  X(x+34,y+2,38,7,'#2f3338'); X(x+36,y+4,34,6,'#1b1f24');        // 水槽：一个干了的内盆
  X(x+51,y+1,3,6,'#8d959b'); X(x+49,y-2,7,3,'#a8b0b6');
  X(x+100,y+1,42,7,'#3a3530');                                  // 灶台
  for(let i=0;i<2;i++){ X(x+106+i*20,y+2,15,5,'#22201d'); X(x+108+i*20,y+3,11,3,'#141312'); }
  X(x+96,y+8,2,20,'rgba(0,0,0,0.3)');
  for(let i=0;i<9;i++){                                          // 台面上几摊陈年的灰
    const rng=l7Rng(7700+i*37);
    X(x+6+(rng()*(w-14))|0,y+4,3+(rng()*7|0),1,'rgba(255,244,220,0.05)');
  }
}
function l7TbTableDraw(s){
  const X=(x,y,w,h,c)=>P(ctx,x,y,w,h,c);
  const x=s.x, y=s.y, w=s.w;
  X(x+2,y+30,w-4,4,'rgba(10,8,6,0.45)');                         // 地上的影
  X(x,y+8,w,20,'#5a4630'); X(x,y+8,w,2,'#71583c'); X(x,y+26,w,2,'#3a2c1c');
  for(let i=0;i<4;i++) X(x+(i<2?1:w-4),y+(i%2?24:10),3,20,'#3d2f1f');   // 四条腿
  const nx=x+9, ny=y+11;                                         // 一叠没人取的报纸
  for(let i=0;i<4;i++){
    X(nx+i,ny+i*2,26,7,i===3?'#ded8c8':'#c9c3b2');
    X(nx+i,ny+i*2,26,1,'rgba(255,255,255,0.4)');
    for(let k=0;k<4;k++) X(nx+i+3,ny+i*2+2+k,17,1,'rgba(70,66,58,0.5)');
  }
  X(x+w-22,y+13,13,8,'#3c4038'); X(x+w-21,y+14,11,6,'#22261f');   // 满着的烟灰缸
  X(x+w-19,y+15,3,2,'#c8c2b4'); X(x+w-15,y+16,4,2,'#b8b2a4');
}
function l7TbLampDraw(s){
  const X=(x,y,w,h,c)=>P(ctx,x,y,w,h,c);
  const x=s.x, y=s.y, cx=x+10;
  X(cx-8,y+58,17,5,'#2e2822'); X(cx-6,y+56,13,3,'#3d362e');       // 底座
  X(cx-1,y+14,3,44,'#4a4136'); X(cx-1,y+14,1,44,'#6a5f4f');       // 杆
  X(cx-12,y+4,25,12,'#7d6a4a'); X(cx-12,y+4,25,2,'#9b8560');      // 灯罩
  X(cx-12,y+14,25,2,'#544632');
  X(cx-9,y+16,19,3,'#ffd9a0');
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let r=42;r>0;r-=6){
    ctx.fillStyle='rgba(255,196,124,'+(0.055*(43-r)/42).toFixed(3)+')';
    ctx.beginPath(); ctx.arc(cx,y+18,r,0,Math.PI*2); ctx.fill();
  }
  ctx.restore();
}
function l7TbGarDraw(s){
  const X=(x,y,w,h,c)=>P(ctx,x,y,w,h,c);
  const x=s.x, y=s.y, w=s.w, h=40;
  X(x-4,y-4,w+8,h+4,'#3f372e'); X(x-4,y-4,w+8,3,'#4e463a');       // 门框
  X(x,y,w,h-4,'#54422e');
  for(let i=6;i<w;i+=9) X(x+i,y,1,h-4,'rgba(0,0,0,0.20)');        // 竖板
  X(x,y,w,2,'#3a2d1e'); X(x+w-2,y,2,h-4,'#312618');
  X(x+8,y+6,w-16,12,'#1c1e22'); X(x+9,y+7,w-18,10,'#2a2d33');     // 一块看不清东西的小窗
  X(x+9,y+7,w-18,2,'rgba(190,206,220,0.13)');
  X(x+w-13,y+24,4,4,'#8b9196'); X(x+w-13,y+24,4,1,'#b7bec4');     // 把手
  X(x,y+h-5,w,2,'rgba(255,214,152,0.16)');                        // 底下透出来的一线光：皮特在下面开着灯
  X(x,y+h-3,w,3,'rgba(0,0,0,0.5)');
}
function l7TbWinDraw(s){
  const X=(x,y,w,h,c)=>P(ctx,x,y,w,h,c);
  const x=s.x, y=s.y, w=s.w, h=40;
  if(w<=44){                                                      // 开在东墙（竖墙）：一道窄口子
    X(x-2,y-3,w+4,h+2,'#463d33'); X(x-2,y-3,w+4,2,'#585044');
    X(x,y,w,h-6,'#232833');
    X(x+2,y+2,w-4,h-10,'#101826');                                // 外头是夜里的院子，什么都没有
    X(x+2,y+2,w-4,4,'rgba(150,178,214,0.10)');
    X(x+(w>>1)-1,y,2,h-6,'#3a322a');
    X(x,y+h-8,w,2,'#5b5245'); X(x,y+h-6,w,3,'#2e2a24');
  }else{                                                          // 开在南墙（朝观众这一面）：宽口子
    X(x-4,y-4,w+8,h+4,'#463d33'); X(x-4,y-4,w+8,3,'#585044');
    X(x,y,w,h-6,'#232833'); X(x+3,y+3,w-6,h-12,'#0f1522');
    X(x+3,y+3,w-6,5,'rgba(150,178,214,0.10)');
    X(x+(w>>1)-1,y,2,h-6,'#3a322a'); X(x,y+(h>>1)-4,w,2,'#3a322a');
    X(x-4,y+h-8,w+8,4,'#5b5245'); X(x-4,y+h-4,w+8,3,'#2e2a24');
    for(let i=0;i<5;i++) X(x+2+i*14,y+h-7,9,2,'rgba(255,244,220,0.05)');
  }
}
/* 屋里那些零碎：一张饭桌、一只墙柜、衣帽架、一把翻倒的椅子、两只纸箱。
   都是几笔矩形，不值得进 ART 缓存 */
function l7TbJunkDraw(s){
  const X=(x,y,w,h,c)=>P(ctx,x,y,w,h,c);
  const x=s.x, y=s.y, w=s.w, h=s.h, k=s.kind;
  if(k==='dtable'){
    X(x+10,y+46,w-20,6,'rgba(10,8,6,0.42)');                       // 地上的影
    X(x+6,y+16,w-12,7,'#6a533a');                                  // 桌面远边
    X(x+4,y+22,w-8,20,'#5a4630'); X(x+4,y+22,w-8,2,'#7b6041');
    X(x+4,y+40,w-8,3,'#3a2c1c');
    for(const dx of [10,w-14]) X(x+dx,y+42,4,14,'#3d2f1f');         // 四条腿
    for(const dx of [14,w-28]){                                    // 两把推进去的椅子
      X(x+dx,y+4,14,10,'#5a4630'); X(x+dx,y+4,14,2,'#71583c');
      X(x+dx,y+14,14,3,'#3d2f1f');
      X(x+dx+1,y+17,3,12,'#3d2f1f'); X(x+dx+10,y+17,3,12,'#3d2f1f');
    }
    X(x+(w>>1)-9,y+24,18,10,'#41372c'); X(x+(w>>1)-8,y+25,16,8,'#2f2820');   // 一只没人收的碗
    for(let i=0;i<6;i++){
      const rng=l7Rng(4100+i*53);
      X((x+8+rng()*(w-20))|0,y+23,4+((rng()*6)|0),1,'rgba(255,244,220,0.05)');
    }
    return;
  }
  if(k==='cupboard'){
    X(x,y,w,h,'#4a4034'); X(x,y,w,2,'#5d5142'); X(x,y+h-3,w,3,'#2f281f');
    X(x+3,y+4,w-6,h-10,'#39312a');
    const dw=((w-12)>>1);
    for(let i=0;i<2;i++){
      const dx=x+5+i*(dw+2);
      X(dx,y+6,dw,h-14,'#453b2f'); X(dx,y+6,dw,1,'rgba(255,255,255,0.06)');
      X(dx+dw-4,y+12,3,2,'#7d8489');
    }
    X(x-1,y+h,w+2,3,'rgba(10,8,6,0.4)');                           // 钉在墙上，底下压一道影
    return;
  }
  if(k==='rack'){
    X(x+10,y+40,12,4,'#2e2822'); X(x+15,y+6,4,36,'#4a4136'); X(x+15,y+6,1,36,'#6a5f4f');
    X(x+2,y+4,w-4,3,'#4a4136'); X(x+2,y+4,w-4,1,'#5f5546');
    X(x+3,y+7,9,21,'#3c4652'); X(x+3,y+7,9,2,'#4e5a68'); X(x+3,y+26,9,4,'#333c47');
    X(x+18,y+7,8,17,'#4b3f3a'); X(x+18,y+7,8,2,'#5d4f48');
    X(x+4,y+30,7,2,'rgba(255,244,220,0.05)');
    return;
  }
  if(k==='chair'){
    X(x+4,y+20,w-8,4,'rgba(10,8,6,0.4)');
    X(x+6,y+12,22,7,'#5a4630'); X(x+6,y+12,22,2,'#71583c');         // 侧过来的座面
    X(x+26,y+6,7,19,'#4e3d28'); X(x+26,y+6,7,2,'#63503a');          // 躺平的靠背
    for(let i=0;i<2;i++) X(x+9+i*11,y+3,4,11,'#3d2f1f');            // 两条腿朝天
    X(x+8,y+1,12,3,'#3d2f1f');
    return;
  }
  X(x+2,y+22,28,5,'rgba(10,8,6,0.4)');                              // box：两只摞着的纸箱
  X(x,y+12,20,14,'#6e5f42'); X(x,y+12,20,2,'#82724f'); X(x+9,y+12,2,14,'#55472f');
  X(x+12,y+2,18,12,'#7a6a4a'); X(x+12,y+2,18,2,'#8d7c58'); X(x+20,y+2,2,12,'#5f5138');
  X(x+14,y+6,14,1,'rgba(0,0,0,0.25)');
}
/* 书房那面书墙：五层搁板，书脊一本本竖着码过去，中间挑四本封面朝外。
   封面上那行字只有 4px，笔画是糊的——维特得凑到跟前按 E 才念得出《C 程序设计语言》，这是故意的 */
function l7TbShelfDraw(s){
  const X=(x,y,w,h,c)=>P(ctx,x,y,w,h,c);
  const x=s.x, y=s.y, w=s.w, h=s.h;
  const COLS=['#6d4b3f','#4b5a6d','#5f6b46','#7a5a2e','#5a3f52','#8a6a4a','#3f5a52','#6b6b78','#7d4141','#4a4a3f'];
  X(x,y,w,h,'#241c14');                                       // 柜体
  X(x,y,w,3,'#3f3122'); X(x,y+h-4,w,4,'#1a140e');
  for(const dx of [x,x+w-4]) X(dx,y,4,h,'#3a2c1c');           // 两道侧板
  const rows=5, rh=Math.floor((h-10)/rows);
  for(let r=0;r<rows;r++){
    const by=y+6+(r+1)*rh;                                    // 这一层搁板的板面
    const rng=l7Rng(9100+r*131);
    let dx=x+7;
    while(dx<x+w-13){
      const bw=3+((rng()*5)|0), bh=rh-3-((rng()*5)|0);
      const c=COLS[(rng()*COLS.length)|0];
      X(dx,by-bh,bw,bh,c); X(dx,by-bh,bw,1,'rgba(255,244,214,0.13)');
      if(bw>=5) X(dx+1,by-bh+3,bw-2,1,'rgba(226,212,176,0.30)');   // 书脊上那道烫金题签
      if(rng()<0.09) X(dx,by-bh,bw,2,'rgba(0,0,0,0.34)');           // 往里歪的一本
      dx+=bw+1;
      if(rng()<0.05) dx+=4;                                        // 抽空了一格：走了一个人拿走的
    }
    X(x+4,by,w-8,3,'#4a3826'); X(x+4,by,w-8,1,'#6a5334');
  }
  const fc=[[0,26,'#b8543e','C'],[2,74,'#3e6bb8','SICP'],[1,128,'#6b8a4a','C++'],[3,150,'#8a6a2e','GO']];
  ctx.font='4px '+FONT; ctx.textAlign='left';
  for(const f of fc){
    const by=y+6+(f[0]+1)*rh, bx=x+f[1];
    X(bx-1,by-rh-1,rh+3,rh+2,'#1a140e');                        // 摊开面朝外的书：往后靠在小架子上
    X(bx,by-rh,rh+1,rh+1,f[2]); X(bx,by-rh,rh+1,2,'rgba(255,255,255,0.20)');
    X(bx+rh-1,by-rh,2,rh+1,'rgba(0,0,0,0.35)');
    X(bx+2,by-rh+3,rh-3,1,'rgba(246,240,220,0.62)');
    ctx.fillStyle='rgba(246,240,220,0.72)'; ctx.fillText(f[3],bx+2,by-4);
  }
  for(let i=0;i<7;i++){                                         // 柜顶一层浮灰
    const rng=l7Rng(9700+i*17);
    X(x+4+(rng()*(w-12))|0,y+1,3+(rng()*7|0),1,'rgba(255,244,220,0.06)');
  }
}
/* 书桌：屋子中间那张，摊开的书压在键盘旁边，显示器还亮着——这屋里的活儿是被打断的 */
function l7TbDeskDraw(s){
  const X=(x,y,w,h,c)=>P(ctx,x,y,w,h,c);
  const x=s.x, y=s.y, w=s.w, h=s.h;
  X(x+8,y+h-8,w-16,6,'rgba(10,8,6,0.42)');                      // 地上的影
  X(x+10,y+46,14,26,'#4e3d28'); X(x+10,y+46,14,2,'#63503a');     // 椅子（推到桌边，背朝观众）
  X(x+12,y+34,10,14,'#5a4630'); X(x+30,y+30,16,18,'#4a3826');
  X(x+4,y+24,w-8,20,'#5a4630');                                  // 桌面（前缘）
  X(x+4,y+24,w-8,2,'#7b6041'); X(x+4,y+42,w-8,3,'#3a2c1c');
  for(const dx of [8,w-12]) X(x+dx,y+44,4,16,'#3d2f1f');         // 四条腿
  X(x+6,y+16,w-12,9,'#6a533a');                                  // 桌面远边（往里那一截）
  const mx=x+18, my=y+2;                                          // 显示器：屏幕朝南，正好对过来看的人
  X(mx-2,my-2,34,20,'#3a3530'); X(mx,my,30,16,'#201c18');
  X(mx+1,my+1,28,14,'#0d1410');
  for(let i=0;i<5;i++){                                          // 屏上那几行还没跑完的代码
    const rng=l7Rng(9800+i*29);
    X(mx+3,my+3+i*2,(6+rng()*17)|0,1,i===4?'#8ff0a4':'#5fd07a');
  }
  X(mx+26,my+12,2,2,'#c8ffb0');                                  // 光标
  X(mx+12,my+16,8,4,'#2e2a26'); X(mx+10,my+19,12,3,'#3a3530');   // 机座
  X(x+40,y+8,20,14,'#3f3b34'); X(x+41,y+9,18,12,'#55504a');      // 主机箱
  for(let i=0;i<3;i++) X(x+43,y+11+i*3,14,1,'#2a2622');
  const ox=x+8, oy=y+28;                                          // 摊开的书
  X(ox-1,oy-1,30,11,'#2f2820');
  X(ox,oy,14,9,'#e6e0cf'); X(ox+15,oy,14,9,'#ded8c8');
  X(ox+7,oy,1,9,'#b8b2a0');
  for(let i=0;i<3;i++){ X(ox+2,oy+2+i*2,10,1,'rgba(70,66,58,0.55)'); X(ox+17,oy+2+i*2,10,1,'rgba(70,66,58,0.55)'); }
  X(x+42,y+28,20,4,'#c9c3b2'); X(x+44,y+29,16,2,'#8a8474');       // 键盘
  X(x+64,y+28,6,4,'#4a4438');                                     // 一只马克杯
  X(x+64,y+27,6,1,'#6a6458');
}
/* 床头柜 + 柜面上那只相框：框里那张两人合照在小尺寸上只剩两个亮点，
   细节留给按 E 之后的那张全屏放大 */
function l7TbStoolDraw(s){
  const X=(x,y,w,h,c)=>P(ctx,x,y,w,h,c);
  const x=s.x, y=s.y, w=s.w, h=s.h;
  X(x,y+8,w,h-8,'#4a4034'); X(x,y+8,w,2,'#5d5142'); X(x,y+h-3,w,3,'#2f281f');
  X(x+3,y+14,w-6,9,'#39312a'); X(x+3,y+25,w-6,9,'#39312a');       // 两层抽屉
  X(x+12,y+17,6,2,'#7d8489'); X(x+12,y+28,6,2,'#7d8489');
  X(x+2,y+6,w-4,4,'#6f6558'); X(x+2,y+6,w-4,1,'#8a7f6e');         // 柜面
  const fx=x+5, fy=y-8;                                           // 相框立在柜面上，往墙上靠一点
  X(fx-1,fy-1,20,15,'#1c1610');
  X(fx,fy,18,13,'#6a5334'); X(fx,fy,18,1,'#8a6a45');
  X(fx+2,fy+2,14,9,'#b9c4cc');                                    // 相纸
  X(fx+2,fy+2,14,1,'rgba(255,255,255,0.5)');
  X(fx+4,fy+5,4,5,'#4a3f52'); X(fx+10,fy+5,4,5,'#5d4a3a');        // 两个并肩的人
  X(fx+5,fy+3,2,2,'#d8b89a'); X(fx+11,fy+3,2,2,'#d8b89a');
  X(fx+2,fy+9,14,2,'rgba(90,110,120,0.5)');                       // 底下一道草地
  X(fx+14,fy+2,2,2,'rgba(255,250,220,0.6)');                      // 玻璃上那一点反光
}
/* 对面那台冰箱打开以后：格子全糊了，底下淌出一摊，苍蝇在门框里打转。
   画在 fridge[1] 上面那一层，所以只有门真推开（k>0）才有 */
function l7TbRotDraw(sx,sy,k){
  const X=(x,y,w,h,c)=>P(ctx,sx+x,sy+y,w,h,c);
  const t=L7S.tbFly;
  X(3,13,24,24,'#2b2a1e');
  X(4,16,9,5,'#6b6a3c'); X(14,14,7,4,'#7a5a4a'); X(21,18,5,6,'#5c5c34');   // 胀袋 / 发黑的肉 / 一格酸奶
  X(5,23,6,4,'#8a8f5a'); X(12,22,9,6,'#4a3a2c'); X(22,26,5,4,'#6d7040');
  X(3,31,25,4,'#3a3320');                                                  // 最下层淌成一摊
  X(4,32,7,2,'#59522f'); X(13,33,9,2,'#4a4526');
  X(6,36,3,5,'rgba(90,84,40,0.75)');                                       // 顺着门皮淌下来的
  ctx.globalAlpha=0.5*clamp(k*2,0,1);
  X(2,12,26,3,'#c8d0a0');                                                   // 霉菌那一层白霜
  ctx.globalAlpha=1;
  for(let i=0;i<5;i++){                                                     // 苍蝇：绕着门框那点转，一只一个相位
    const a=t*(4.6+i*0.7)+i*2.1, rx=13+Math.cos(a)*(5+i*2), ry=22+Math.sin(a*1.6)*4;
    ctx.globalAlpha=0.55+0.35*Math.sin(a*5);
    X(Math.round(rx),Math.round(ry),1,1,'#0d0f10');
    ctx.globalAlpha=1;
  }
}
/* 锁开以后那间房里的三件东西：空椅子（链子断了）、还箍着皮特的玛丽、墙角那盏小灯 */
function l7RoomChairDraw(s){
  const x=s.x, y=s.y;
  P(ctx,x+4,y+2,5,46,'#3a2a1c');                       // 椅背立柱（远）
  P(ctx,x+4,y+2,2,46,'#5a422c');
  P(ctx,x+22,y+4,5,44,'#3a2a1c');                      // 椅背立柱（近）
  P(ctx,x+22,y+4,2,44,'#5a422c');
  for(let i=0;i<3;i++){ P(ctx,x+7,y+6+i*10,18,4,'#4a3524'); P(ctx,x+7,y+6+i*10,18,1,'#5f4830'); }
  P(ctx,x+4,y+36,28,6,'#5a422c'); P(ctx,x+4,y+36,28,2,'#6d5336');   // 坐面
  P(ctx,x+6,y+42,4,10,'#3a2a1c'); P(ctx,x+26,y+42,4,10,'#3a2a1c');
  P(ctx,x+7,y+50,4,2,'#241a10'); P(ctx,x+27,y+50,4,2,'#241a10');
  for(let i=0;i<6;i++){                                // 还挂在椅背上的断链
    const lx=x+27+(i&1), ly=y+6+i*5;
    P(ctx,lx,ly,4,3,i%2?'#6b7078':'#8a8f96');
    if(i===5) P(ctx,lx,ly+3,2,5,'#7d838a');
  }
  P(ctx,x+6,y+40,26,3,'rgba(0,0,0,0.25)');             // 椅子腿在毯子上压出的影
}
function l7RoomPairDraw(s){
  const x=s.x, y=s.y, t=GAME.time;
  const j=Math.sin(t*3.1)*1.2, j2=Math.sin(t*4.7+1)*0.8;
  P(ctx,x+40,y+44,12,3,'rgba(0,0,0,0.28)');
  P(ctx,x+62,y+46,16,3,'rgba(0,0,0,0.25)');
  /* 玛丽：从椅子上扑起来，双臂箍住皮特的肩 */
  P(ctx,x+20,y+66,6,18,'#8f9f72'); P(ctx,x+30,y+66,6,18,'#8f9f72');
  P(ctx,x+18,y+82,10,4,'#6a4a3a'); P(ctx,x+29,y+82,10,4,'#6a4a3a');
  P(ctx,x+14,y+38,26,30,'#b8b2a0');                    // 脏裙子
  P(ctx,x+14,y+38,26,3,'#cfc9b8');
  P(ctx,x+16,y+56,22,6,'#7a2a2a');                     // 裙摆上的血
  P(ctx,x+36,y+30,10,26,'#93a374');                    // 朝皮特探过去的肩
  P(ctx,x+38,y+50,20,5,'#8f9f72');                     // 箍住他腰的右臂
  P(ctx,x+38,y+30,22,5,'#8f9f72');                     // 压在他肩上的左臂
  P(ctx,x+54,y+28,6,6,'#a4b284');                      // 扣住肩膀的手
  const hx=x+40+Math.round(j), hy=y+18+Math.round(j2);
  P(ctx,hx-4,hy,12,12,'#8f9f72');                      // 头埋在他颈边
  P(ctx,hx-6,hy-3,6,10,'#241d18');                     // 长发
  P(ctx,hx-8,hy+2,5,12,'#241d18');
  P(ctx,hx+5,hy+3,3,2,'#e8e4c8');                      // 一只发白的眼
  P(ctx,hx+3,hy+8,6,3,'#3a1414');                      // 张开的嘴
  P(ctx,hx+4,hy+8,1,2,'#d8d0b0'); P(ctx,hx+6,hy+8,1,2,'#d8d0b0');
  P(ctx,hx+7,hy+11,2,5,'#5a1a1a');                     // 顺下巴淌下来的血
  /* 皮特：被箍得弯下腰，手还想去够掉在地上的针管 */
  P(ctx,x+62,y+62,7,20,'#3b3a40'); P(ctx,x+76,y+62,7,20,'#3b3a40');
  P(ctx,x+60,y+80,12,4,'#22242a'); P(ctx,x+74,y+80,12,4,'#22242a');
  P(ctx,x+54,y+34,30,32,'#7d684a');                    // 大衣
  P(ctx,x+54,y+34,30,3,'#8e7856');
  P(ctx,x+58,y+46,22,3,'#6d5a3f');
  P(ctx,x+44,y+38,12,7,'#7d684a');                     // 被拽得前倾的肩
  P(ctx,x+42,y+42,12,4,'#d8b89a');                     // 撑出去的胳膊
  P(ctx,x+70,y+42,14,5,'#7d684a'); P(ctx,x+82,y+46,5,5,'#d8b89a');
  const phx=x+52+Math.round(j*0.6), phy=y+24+Math.round(j2*0.6);
  P(ctx,phx-2,phy,12,11,'#d8b89a');                    // 侧过去的头
  P(ctx,phx-4,phy-3,12,4,'#e8e4dc'); P(ctx,phx-4,phy+1,5,8,'#e8e4dc');
  P(ctx,phx+7,phy+2,2,2,'#2a2f38');                    // 眼镜
  P(ctx,phx+3,phy+7,6,2,'#a89a88');
  P(ctx,phx+2,phy+9,8,3,'#dcd6cc');                    // 白胡子
  P(ctx,x+52,y+30,3,3,'#8a8f96'); P(ctx,x+55,y+32,3,3,'#6b7078'); P(ctx,x+57,y+35,3,3,'#8a8f96');
  ctx.globalAlpha=0.5+0.3*Math.sin(t*5.3);
  P(ctx,hx+9,hy+6,1,1,'#e8e4c8');
  ctx.globalAlpha=1;
}
function l7RoomLampDraw(s){
  const x=s.x, y=s.y;
  P(ctx,x+4,y+28,20,4,'#4a3524'); P(ctx,x+4,y+28,20,1,'#6d5336');
  P(ctx,x+6,y+32,3,8,'#3a2a1c'); P(ctx,x+19,y+32,3,8,'#3a2a1c');
  P(ctx,x+12,y+16,2,12,'#6b7078');                     // 灯座
  P(ctx,x+7,y+13,12,3,'#8a8f96');
  P(ctx,x+8,y+5,9,9,'#c9a061');                        // 灯罩
  P(ctx,x+9,y+6,7,7,'#ffe2a0');
  const g=ctx.createRadialGradient(x+12,y+9,1,x+12,y+9,28);
  g.addColorStop(0,'rgba(255,220,150,0.30)'); g.addColorStop(1,'rgba(255,200,120,0)');
  ctx.fillStyle=g; ctx.fillRect(x-16,y-19,56,56);
}
function l7PistolDraw(s){
  const x=s.x, y=s.y-7;
  P(ctx,x+2,y+3,20,4,'#2b2d33');                       // 枪管
  P(ctx,x+1,y+3,20,1,'#4c505a');
  P(ctx,x+6,y,8,7,'#34363e');                          // 转轮
  P(ctx,x+7,y+1,6,5,'#2a2c32');
  P(ctx,x+8,y+2,1,3,'#6a6e78'); P(ctx,x+11,y+2,1,3,'#6a6e78');
  P(ctx,x+13,y+5,6,9,'#3a3d45');                       // 握把斜向下
  P(ctx,x+14,y+6,2,7,'#2a2c32');
  P(ctx,x+5,y+7,4,1,'#5a5e68');                        // 扳机护圈
  ctx.globalAlpha=0.35+0.15*Math.sin(GAME.time*2.4);
  P(ctx,x+2,y+2,20,1,'rgba(220,225,235,0.5)');         // 柜面上的灯在枪身上的一道冷光
  ctx.globalAlpha=1;
}
function l7DrawStruct(s){
  const A=ART.l7;
  switch(s.type){
    case 'l7wall': ctx.drawImage(A.wall,s.x,s.y); return;
    case 'l7inwin1': l7Win1Draw(s); return;
    case 'l7sofa': ctx.drawImage(A.sofa,s.x,s.y); return;
    case 'l7house':{
      ctx.drawImage(A.house,s.x,s.y);
      const a=0.5+0.18*Math.sin(GAME.time*2.6);
      ctx.globalAlpha=a*0.42; ctx.fillStyle='#ffcf8a';
      ctx.fillRect(L7_BALC.x-30,L7_BALC.y-56,60,54);
      ctx.globalAlpha=1; return;}
    case 'l7ladder': ctx.drawImage(A.ladder,s.x,s.y); return;
    case 'l7pot':
      ctx.fillStyle='#7a4a2c'; ctx.fillRect(s.x,s.y+4,20,12);
      ctx.fillStyle='#8a5a34'; ctx.fillRect(s.x,s.y+4,20,3);
      ctx.fillStyle='#4e5a34'; ctx.fillRect(s.x+3,s.y-2,5,7); ctx.fillRect(s.x+11,s.y,4,6);
      return;
    case 'l7bld': ctx.drawImage(A.bld[s.key],s.x,s.y); return;
    case 'l7alley': ctx.drawImage(A.alley,s.x,s.y); return;
    case 'l7rear': ctx.drawImage(A.rear[s.key],s.x,s.y); return;
    case 'l7sbld': ctx.drawImage(A.sbld[s.key],s.x,s.y); return;
    case 'l7tbopen':                                            // 门关上时这枚 struct 一个像素都不画
      if(L7S.tbOpen>0.02) l7TbDoor(ctx,L7_TBH.x,L7_TBH.y,L7_TBH.w,L7_TBH.h,L7S.tbOpen);
      return;
    case 'l7tbsp': ctx.drawImage(A.tbcoil,s.x,s.y); return;
    case 'l7tbcn': l7TbCounterDraw(s); return;
    case 'l7tbct': l7TbTableDraw(s); return;
    case 'l7tblamp': l7TbLampDraw(s); return;
    case 'l7tbgar': l7TbGarDraw(s); return;
    case 'l7tbwin': l7TbWinDraw(s); return;
    case 'l7tbjunk': l7TbJunkDraw(s); return;
    case 'l7tbshelf': l7TbShelfDraw(s); return;
    case 'l7tbdesk': l7TbDeskDraw(s); return;
    case 'l7tbstool': l7TbStoolDraw(s); return;
    case 'l7inwin': ctx.drawImage(A.win,s.x,s.y); return;
    case 'l7machete': if(!L7S.machTaken) ctx.drawImage(A.machete,s.x,s.y); return;
    case 'l7infridge':{
      const k=s.src==='tb'?(L7S.tbFr||0):L7S.fridgeDoor, jx=L7S.fridgeJig>0?((Math.random()*2-1)*L7S.fridgeJig*9)|0:0;
      if(k<=0.02){ ctx.drawImage(A.fridge[0],s.x+jx,s.y); return; }
      ctx.drawImage(A.fridge[1],s.x+jx,s.y);                   // 门开了：露出里面码着的吃食
      if(s.src==='tb') l7TbRotDraw(s.x+jx,s.y,k);              // 对面这台的「吃食」是一柜子烂掉的
      // 门板绕右侧合页转出来，投影越转越窄，最后只剩一条边
      const w=Math.max(2,Math.round(26*(1-l7Ease(k)))), dx=s.x+jx+28-w;
      P(ctx,dx,s.y+4,w,38,'#c9cfd2');
      P(ctx,dx,s.y+4,w,2,'#eef2f4');
      P(ctx,dx,s.y+4,1,38,'#8b9498');
      P(ctx,dx+w-1,s.y+4,1,38,'#7f878c');
      P(ctx,dx,s.y+40,w,2,'rgba(0,0,0,0.45)');
      if(w>6){ P(ctx,dx+1,s.y+13,2,9,'#7c858a'); P(ctx,dx+1,s.y+27,2,10,'#7c858a'); }
      return;}
    case 'l7intable': ctx.drawImage(A.table[L7S.bites>2?1:0],s.x,s.y); return;
    case 'l7incn': case 'l7incn2': ctx.drawImage(A.counter,s.x,s.y); return;
    case 'l7inbed3': ctx.drawImage(A.bed,s.x,s.y); return;
    case 'l7mchair': l7RoomChairDraw(s); return;
    case 'l7mpair': l7RoomPairDraw(s); return;
    case 'l7mlamp': l7RoomLampDraw(s); return;
    case 'l7pistol': if(!L7S.pistol) l7PistolDraw(s); return;
    case 'l7indoor':{
      const g=ctx, tb=s.src==='tb';
      const DW=s.w||96;                                  // 街对面那扇门比皮特家窄一半，画宽了会糊到地砖上
      const k=clamp((tb?L7S.tbIn:L7S.outDoor)||0,0,1), ww=Math.round(DW*(1-0.80*k));
      if(k>0.01){                                       // 门开的那条缝：外头是夜里的街，一片冷蓝
        g.fillStyle='#141b28'; g.fillRect(s.x+ww,s.y,DW-ww,34);
        g.globalAlpha=0.10+0.20*k; g.fillStyle='#7f92b4';
        g.fillRect(s.x,s.y+34,DW,12); g.globalAlpha=1;
      }
      g.save(); g.beginPath(); g.rect(s.x-6,s.y-12,ww+6,58); g.clip();
      g.fillStyle='#3a2c20'; g.fillRect(s.x,s.y,DW,34);
      g.fillStyle='#4a3826'; g.fillRect(s.x+3,s.y+3,DW-6,28);
      const n=Math.max(1,Math.round(DW/32)), sp=(DW-16)/n;
      g.fillStyle='#6a5236';
      for(let i=0;i<n;i++) g.fillRect(s.x+8+i*sp,s.y+8,Math.max(4,sp-6),20);
      g.fillStyle='#5a4531'; g.fillRect(s.x-4,s.y-8,DW+8,7);
      g.fillStyle='#3a2c1c'; g.fillRect(s.x+Math.round(DW*0.42),s.y+12,4,8);
      const pw=ww-Math.max(5,Math.round(DW*0.16))*2;     // 对面这扇门上半截镶玻璃：关上时脏，转开后透屋里的光
      if(tb&&pw>8){
        const px=s.x+Math.max(5,Math.round(DW*0.16));
        P(g,px,s.y+5,pw,13,k>0.02?'#c9a061':'#3a3b40');
        P(g,px,s.y+5,pw,2,k>0.02?'rgba(255,226,170,0.45)':'rgba(214,224,232,0.14)');
        P(g,px+(pw>>1),s.y+5,1,13,'#5a3f28');
      }
      g.restore();
      if(k>0.01){ g.fillStyle='#2b2118'; g.fillRect(s.x,s.y,3,34); }   // 合页那一侧留下的门边
      return;}
  }
  if(typeof l5DrawStruct==='function') l5DrawStruct(s);
}
function l7DrawProp(pr){
  if(typeof l5DrawProp==='function'&&l5DrawProp(pr)) return true;
  return false;
}
function l7Entities(){
  const out=[];
  for(const z of L7S.zoms) out.push({type:'zom',x:z.x,y:z.y,z:z});
  return out;
}
function l7DrawEntity(e){
  if(e.type==='zom'){ l5DrawZombie(e.z); return; }
}

/* ==================== 丧尸群：会追、会丢、会咬 ==================== */
/* 按住 Shift = 压住脚步：追你的那一只在 1 秒内转成徘徊（mill），不再朝他身上挤；
   放开 Shift 或者一头扎进人堆（34px），就是被抓咬——一口即倒，退回上一个路口。
   唯独皮特家门口那一截（blockade）还是老规矩：只挤不咬，人堆把他顶到门口上剧情。 */
const L7_DOORS=[[24,34],[29,34],[50,34],[61,34],[72,34],[55,34],[36,47],[57,47],[18,47],[78,47]];
function l7MakeZom(x,y,runner,state){
  return {x,y,v:((x*7+y*13)|0)%3,facing:Math.PI,moving:false,animT:Math.random()*2,
    state:state||'chase',koT:0,alert:true,runner:!!runner,gibbed:false,box:{w:12,h:9},
    lostT:0,mh:Math.random()*Math.PI*2,mt:Math.random()*2};
}
function l7SpawnWave(dt){
  const B=L7S, p=player;
  B.spawnT-=dt;
  if(B.spawnT>0||B.zoms.length>=L7_ZN) return;
  B.spawnT=B.herd?0.6:1.0;
  let dx,dy;
  if(Math.random()<0.4){
    const d=L7_DOORS[(Math.random()*L7_DOORS.length)|0];
    dx=d[0]*32+16; dy=d[1]*32+16;
  }else{
    const side=(p.x>L7_CX||B.herd)?-1:1;
    dx=side>0?cam.x+VW+52+Math.random()*40:cam.x-52-Math.random()*40;
    dy=(L7AS[0]+1+Math.random()*6)*32;
  }
  dx=clamp(dx,(L7_X0+4)*32,(L7_X1-4)*32); dy=clamp(dy,L7SWN[0]*32+8,L7SWS[1]*32-8);
  if(dist(dx,dy,p.x,p.y)<130) return;              // 别在维特脸上生成——一睁眼就被咬死不是他的错
  const probe={box:{w:12,h:9}};
  if(boxCollide(probe,dx,dy)) dy=(L7AS[0]+2)*32+16;   // 街沿不通就挪到马路中间
  if(boxCollide(probe,dx,dy)) return;                 // 还不通这一拍不生成——绝不能生在维特身上把他顶回去
  const z=l7MakeZom(dx,dy,Math.random()<0.28);
  if(z.x>p.x+150) z.state='wall';               // 前面的只是堵着，不放路（也免得把他顶回西边）
  B.zoms.push(z);
  if(Math.random()<0.5) sfx('growl',{vol:0.26,pan:clamp((z.x-p.x)/400,-1,1)});
}
/* 追丢了 → 就地转成游荡。给一个背对维特的初始方向，先离他远点再说 */
function l7ToMill(z){
  const p=player;
  z.state='mill'; z.lostT=0; z.alert=false; z.moving=false;
  z.mh=Math.atan2(p.y-z.y,p.x-z.x)+Math.PI+(Math.random()-0.5)*1.6;
  z.mt=1+Math.random()*1.6;
  if(Math.random()<0.5) sfx('growl',{vol:0.2,pan:clamp((z.x-p.x)/300,-1,1)});
}
function l7MillZom(z,dt,dx,dy,d){
  const p=player;
  z.mt-=dt;
  if(z.mt<=0){ z.mt=1.1+Math.random()*1.7; z.mh+=(Math.random()-0.5)*1.9; }
  /* 静步时这些游荡的家伙会绕着他走：真要被咬，只能怪他自己往人堆里扎 */
  if(d<82){
    let diff=angDiff(Math.atan2(-dy,-dx),z.mh);
    z.mh+=clamp(diff,-1,1)*Math.min(1,dt*2.4);
  }
  z.facing=z.mh;
  const sp=20;
  const nx=z.x+Math.cos(z.mh)*sp*dt, ny=z.y+Math.sin(z.mh)*sp*dt;
  let okx=false,oky=false;
  if(!boxCollide(z,nx,z.y)){ z.x=nx; okx=true; }
  if(!boxCollide(z,z.x,ny)){ z.y=ny; oky=true; }
  if(!okx&&!oky) z.mh+=1.7+Math.random()*0.9;      // 撞墙就换个方向，别贴着墙磨
  z.moving=okx||oky;
  if(z.moving) z.animT+=dt*(sp/38);
}
function l7ZomUpdate(z,dt){
  const B=L7S, p=player;
  const dx=p.x-z.x, dy=(p.y-6)-z.y, d=Math.hypot(dx,dy)||1;
  if(B.cap===0&&!B.blockade&&d<L7_BITE){ l7Bite(z); return; }
  if(z.state==='chase'){
    /* 静步：他不再往前挤，这一只就开始忘——1 秒后转游荡 */
    if(p.sneak&&d>=40){ z.lostT+=dt; if(z.lostT>1||d>460) l7ToMill(z); }
    else z.lostT=0;
  }else if(z.state==='wall'&&!p.sneak&&d<160){ z.state='chase'; z.lostT=0; }
  if(d<44){                                     // 挤住：人被尸群推着走
    z.facing=Math.atan2(dy,dx);
    z.moving=false; z.animT+=dt*0.5;
    /* 认出他的那些不让路——贴上去就是一口；没认出的（堵路的、游荡的）压着脚步时
       会侧身让开，人堆是一寸寸挤得过去的。一撒开腿跑，它们让得没他快，34px 内必挨咬 */
    const give=z.state==='chase'?9:(p.sneak?50:30);
    const gx=z.x-dx/d*give*dt, gy=z.y-dy/d*give*dt;
    if(!boxCollide(z,gx,gy)){ z.x=gx; z.y=gy; }
    B.pux+=dx/d; B.puy+=dy/d; B.pn++;
    if(!z.touch){ z.touch=1; L7S.pushes++; }
    if(z.state!=='wall'&&Math.random()<dt*1.6) sfx('rustle',{vol:0.28,pan:clamp((z.x-p.x)/300,-1,1)});
    return;
  }
  if(d>78) z.touch=0;
  if(z.state==='mill'){ l7MillZom(z,dt,dx,dy,d); return; }
  if(z.state!=='chase'){ z.moving=false; z.animT+=dt*0.6; return; }
  z.facing=Math.atan2(dy,dx);
  const sp=z.runner?96:58;
  const nx=z.x+dx/d*sp*dt, ny=z.y+dy/d*sp*dt;
  let moved=false;
  if(!boxCollide(z,nx,z.y)){ z.x=nx; moved=true; }
  if(!boxCollide(z,z.x,ny)){ z.y=ny; moved=true; }
  if(!moved){
    const sgn=z.slideDir||(z.slideDir=Math.random()<0.5?-1:1);
    if(!boxCollide(z,z.x,z.y+sgn*sp*dt)) z.y+=sgn*sp*dt;
    else if(!boxCollide(z,z.x-sgn*sp*dt,z.y)) z.x-=sgn*sp*dt;
  }
  z.moving=moved;
  if(moved) z.animT+=dt*(sp/38);
}
/* 被抓咬：咬住 → 尸群围上来 → 黑幕 → 上一个路口。和夜袭那一截是同一套拍子 */
function l7Bite(z){
  const B=L7S, p=player;
  B.cap=1; B.capT=0; B.capZ=z; B.capX=p.x; B.capY=p.y; B.caps++;
  B.pushes=0;
  sfx('bite',{vol:0.7,pan:clamp((z.x-p.x)/300,-1,1)});
  sfx('screech',{vol:0.5}); GAME.shake=6;
  flashMsg='被咬住了！'; flashT=1.6;
}
function l7CapUpdate(dt){
  const B=L7S, p=player;
  B.capT+=dt;
  p.x=B.capX; p.y=B.capY; l7Stand();
  for(const z of B.zoms){
    if(z===B.capZ) continue;
    const dx=p.x-z.x, dy=(p.y-8)-z.y, d=Math.hypot(dx,dy)||1;
    z.facing=Math.atan2(dy,dx);
    z.moving=d>26;
    if(d>26){
      const gx=z.x+dx/d*Math.min(d-24,62*dt), gy=z.y+dy/d*Math.min(d-24,62*dt);
      if(!boxCollide(z,gx,gy)){ z.x=gx; z.y=gy; }
    }
    z.animT+=dt*3;
  }
  const z=B.capZ;
  if(z){
    const dx=p.x-z.x, dy=(p.y-12)-z.y, d=Math.hypot(dx,dy)||1;
    z.facing=Math.atan2(dy,dx); z.moving=true; z.animT+=dt*7;
    if(d>15){ const sp=Math.min(d-13,180*dt); z.x+=dx/d*sp; z.y+=dy/d*sp; }
  }
  if(B.cap===1){
    if(B.capT>0.8){ B.cap=2; GAME.fadeTarget=1; }
    return;
  }
  if(GAME.fade>0.9) l7CapReset();
}
function l7CapReset(){
  const B=L7S, p=player;
  const c=L7_CHK[B.chk];
  B.cap=0; B.capZ=null; B.capT=0;
  /* 检查点周围那一圈人撤干净，别一睁眼又挨一口；剩下的全转成游荡 */
  for(let i=B.zoms.length-1;i>=0;i--) if(dist(B.zoms[i].x,B.zoms[i].y,c.x,c.y)<180) B.zoms.splice(i,1);
  for(const z of B.zoms){ z.touch=0; if(z.state==='chase') l7ToMill(z); }
  p.x=c.x; p.y=c.y; p.dir=3; p.facing=0; l7Stand();
  cam.x=Math.round(clamp(p.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(p.y-VH*0.5,0,MH*32-VH));
  GAME.fadeTarget=0; GAME.shake=0;
  B.spawnT=0.9; B.near=0; B.minD=9999; B.pux=0; B.puy=0; B.pn=0;
  flashMsg='退回上一个路口'; flashT=1.8;
  thinkSay('……没事。压住脚步，别往它们身上挤。',4.4);
  sfx('wind',{vol:0.3});
}
function l7Nearest(){
  let best=9999;
  for(const z of L7S.zoms){ const d=dist(z.x,z.y,player.x,player.y); if(d<best) best=d; }
  L7S.minD=Math.min(L7S.minD,best);
  return Math.max(0,best-10);
}

/* ==================== 半可玩段：一边被推一边往东 ==================== */
function l7StreetLoaded(){ return MAP.tiles[(L7AS[0]+4)*MW+8]===L5T.AS; }
function l7Reset(){
  const B=L7S;
  B.zone='street'; B.ready=true; B.cine=false; B.ended=false; B.stage='look'; B.t=0; B.st=0;
  B.entry='street'; B.cutDone=false; B.way=0;
  B.spawnT=1.2; B.dustT=0; B.herd=false; B.near=0; B.zoms.length=0; B.parts.length=0;
  B.line=0; B.chars=0; B.acc=0; B.pause=0; B.talk=null;
  B.pete=0; B.climb=0; B.climbFrom=0; B.grabs=0; B.fridgeDoor=0; B.eatT=0; B.bites=0;
  B.takeT=0; B.took=0; B.setT=0; B.caseDown=0; B.caseLand=0;
  B.fridgeJig=0; B.biteT=0;
  B.flash=0; B.shakeT=0; B.stepT=0; B.outT=0;
  B.free=false; B.nearKnife=false; B.nearLock=false; B.nearProp=null; B.eHeld=false; B.homeT=0;
  B.pushes=0; B.walked=0; B.minD=9999; B.frontT=0;
  B.pux=0; B.puy=0; B.pn=0; B.lx=player.x; B.ly=player.y;
  B.stairOn=false; B.spx=player.x; B.spy=player.y; B.bobA=0; LV.playerYOff=0;
  B.grindWin=false; B.dipTo=''; B.sit=0; B.sitP=0; B.sunT=0; B.ptA=0; B.sofaTalk=0; B.sofaHold=0;
  B.night=false; B.machTaken=false; B.knife=false; B.outDoor=0;
  B.snT=0; B.snHeat=0; B.snAlert=null; B.snFail=0; B.snRetry=0; B.snDone=false;
  B.snPh=0; B.snEye=null; B.nearTb=false; B.tbOpen=0;
  B.tbIn=0; B.tbUp=0; B.tbGar=0; B.tbGone=false; B.tbWalk=false; B.tbInDone=false; B.pWay=0; B.tbStep=false; B.tbT=0; B.tb2=false;
  B.tbFr=0; B.tbSeen=false; B.tbFly=0; B.tbSlam=false; B.barLine=-1; B.tbUp2=false;
  B.wakeDone=false; B.fight=false; B.fightCd=0; B.charge=0; B.charging=false; B.slash=null;
  B.fightKills=0; B.fightRetry=0; B.fightInv=0; B.fightHit=0; B.fightHitT=0; B.fightCapZ=null;
  B.fightPicks=[]; B.nearPete=false; B.lHeld=false; B.rHeld=false;
  B.ret=0; B.retPh=''; B.retT=0; B.retAmbT=0; B.retClues=null; B.retSearch=0;
  B.lockIn=''; B.lockErr=0; B.lockMsg=''; B.lockMsgT=0; B.lockShake=0; B.lockWait=0;
  B.lockDone=0; B.lockT=0; B.lockM=false; B.lockK=null;
  B.roomOpen=0; B.roomFree=false; B.nearPistol=false; B.pistol=false; B.roomFin=0;
  B.needle=false; B.roomRage=''; B.roomRageT=0; B.roomAmbT=0;
  B.endPh=''; B.endT=0; B.endSFX=0; B.endFlash=0; B.endPost=0;
  B.phonePh=''; B.phoneT=0; B.phoneBuzz=0; B.phoneAnswer=0;
  B.phoneDrop=0; B.phoneDrop2=0; B.phoneDropT=0; B.phoneAmbT=0;
  B.followPh=''; B.followX=56; B.followY=278; B.followPeteX=150; B.followStop=0; B.followWait=0;
  B.followFace=1; B.followAnim=0; B.followStepT=0; B.followAmbT=0; B.followHead=0;
  B.followCar=0; B.followDoor=0; B.followCue=0; B.followFin=0; B.followCam=0;
  B.cap=0; B.capT=0; B.capZ=null; B.capX=0; B.capY=0; B.caps=0;
  B.chk=0; B.blockade=false;
  LV.sneak=true;                       // 街上这一截靠 Shift 压脚步，屋里再关掉
  LV.hidePlayer=false; LV.camLock=null;
  l7GrindReset();
  player.carrying=true;
  // 重玩会跳过 loadLevel：这里把世界换回街道
  if(!l7StreetLoaded()){ l7BuildStreet(); buildMapCanvas(); props=l7Props(); }
}

function l7Update(dt){
  if(GAME.state!=='PLAY'||!L7S.ready) return;
  const B=L7S, p=player;
  B.t+=dt; B.st+=dt;
  if(B.zone!=='street'){ l7FreeUpdate(dt); return; } // 屋里/对面家：街上那套推力别带进来
  if(B.fight){ l7FightUpdate(dt); return; }          // 杀回皮特家：砍刀 + 扑咬，另是一套
  if(B.night){ l7SneakUpdate(dt); return; }          // 夜袭那一截：不推不挤，只有视线
  B.dustT+=dt;
  if(B.dustT>0.24){
    B.dustT=0;
    B.parts.push({x:Math.random()*VW,y:60+Math.random()*220,vx:6+Math.random()*16,
      vy:-0.6-Math.random()*4,t:0,life:1.8+Math.random()*1.6,size:1+((Math.random()*2)|0),
      col:Math.random()<0.5?'#d8cfae':'#9a9172',a:0.12+Math.random()*0.12});
  }
  for(let i=B.parts.length-1;i>=0;i--){
    const q=B.parts[i]; q.t+=dt; q.x+=q.vx*dt; q.y+=q.vy*dt;
    if(q.t>=q.life) B.parts.splice(i,1);
  }
  B.blockade=(p.x>L7_CX-360&&p.y>L7SWN[0]*32-16);  // 皮特家门口这一截：老规矩，只挤不咬
  if(B.cap){ l7CapUpdate(dt); return; }            // 被咬住那一拍：人钉在地上，尸群围上来
  const wpx=p.x-B.lx, wpy=p.y-B.ly;             // 上一帧的位移（自己走的 + 被撞的）
  if(Math.abs(wpx)<200&&Math.abs(wpy)<200) B.walked+=Math.hypot(wpx,wpy);
  B.lx=p.x; B.ly=p.y;
  l7Nearest();
  B.pux=0; B.puy=0; B.pn=0;
  for(const z of B.zoms) l7ZomUpdate(z,dt);
  if(B.pn){                                    // 挤成一团时的合力：沉，但顶得过去
    const m=Math.hypot(B.pux,B.puy)||1, f=Math.min(24,4+B.pn*2.5)*dt;
    moveWithCollision(p,B.pux/m*f,B.puy/m*f);
  }
  let near=0, chase=0;
  for(const z of B.zoms){
    if(dist(z.x,z.y,p.x,p.y)<130) near++;
    if(z.state==='chase') chase++;
  }
  B.near=near; B.chase=chase;
  l7SpawnWave(dt);
  // 走到一半，后面的群涌上来（走得快也会触发，否则尸群永远追不上他）
  if(!B.herd&&(GAME.elapsed>12||p.x>L7_CX-420)){
    B.herd=true;
    for(const z of B.zoms) if(z.state==='wall'&&z.x<p.x) z.state='chase';
    flashMsg=null;
    thinkSay('后面……全是它们。只能往前。',3.4);
    sfx('screech',{vol:0.45});
  }
  /* 走过一处路口就把它记成「上一个存档点」：被抓咬了从这里重走，剧情不重播 */
  if(B.chk<L7_CHK.length-1&&p.x>=L7_CHK[B.chk+1].x){
    B.chk++;
    sfx('ui',{vol:0.35});
    flashMsg='记住这个路口'; flashT=1.6;
  }
  const inLane=(p.x>(L7_ALLEY.x0-0.4)*32&&p.x<(L7_ALLEY.x1+1.4)*32&&p.y<L7SWN[0]*32);  // 钻进后巷
  const ran=(p.y<L7Y[1]*32+48);              // 慌不择路穿到巷子尽头的院子
  const close=B.blockade;                    // 已经走到皮特家这一段，门口被堵死
  B.frontT=close?B.frontT+dt:0;
  if(ran){ l7BeginCine('yard'); return; }
  if(inLane){ l7BeginCine('alley'); return; }
  if(close&&(B.frontT>2.5||near>=6||p.x>L7_CX-40)) { l7BeginCine(); return; }
  if(near>=10&&p.x>L7_CX-560) l7BeginCine();  // 人堆真把东段最后一截堵死了，上剧情
  if(GAME.elapsed>90) l7BeginCine();          // 兜底：不能让他一辈子站在街上
}

/* ==================== 夜袭：摸过大街（可玩潜行） ==================== */
/* 门开了，街上这些玩意儿全在发呆。玩家从皮特家门口一路挪到对面那栋的门口：
   每只丧尸只有一道视线（地上那个扇形），踩进去就前功尽弃——不掉血、不判负，退回门口重来。
   按住 Shift 静步，视线半径打个六折；跑着过去就只能绕着光走。 */
function l7SneakZoms(){
  const B=L7S;
  B.zoms.length=0;
  for(let i=0;i<L7_NZ.length;i++){
    const s=L7_NZ[i], z=l7MakeZom(s[0],s[1],false,'daze');
    z.fac=s[2]; z.sw=s[3]; z.per=s[4]; z.facing=s[2];
    z.alert=false; z.moving=false; z.animT=i*0.7;
    B.zoms.push(z);
  }
}
function l7StartSneak(){
  const B=L7S, p=player;
  B.zone='street';
  if(!l7StreetLoaded()) l7BuildStreet();
  buildMapCanvas(); props=l7Props();
  items=[]; particles.length=0; B.parts.length=0;
  B.cine=false; B.free=false; B.night=true; B.knife=true;
  B.machTaken=true;                 // 刀已经在维特手里：跳过 mach 那一段也不能让墙上还挂着一把
  B.stage='sneak'; B.st=0; B.snT=0; B.snPh=0; B.snHeat=0;
  B.snAlert=null; B.snEye=null; B.nearTb=false; B.eHeld=true; B.tbOpen=0;
  B.talk=null; B.grabs=0; B.herd=false; B.near=0; B.minD=9999;
  l7SneakZoms();
  p.x=L7_FRONT.x; p.y=L7_FRONT.y; p.carrying=false;
  p.dir=0; p.facing=Math.PI*0.5; l7Stand();
  B.pete=1; B.peteX=L7_FRONT.x-40; B.peteY=L7_FRONT.y-4; B.peteMove=false;
  LV.sneak=true; LV.camLock=null; LV.hidePlayer=false;
  cam.x=Math.round(clamp(p.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(p.y-VH*0.5,0,MH*32-VH));
  GAME.state='PLAY'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  thinkText=''; thinkT=0;
  sfx('doorcreak',{vol:0.4});
  l7Talk(L7_TALK5);
}
/* 那一道视线扫到人了没有 */
function l7EyeHit(z){
  const p=player;
  const dx=p.x-z.x, dy=(p.y-12)-z.y, d=Math.hypot(dx,dy)||1;
  if(d<L7_EYE.near) return 2;                                  // 直接撞身上
  const r=p.sneak?L7_EYE.r*L7_EYE.snk:L7_EYE.r;
  if(d>r) return 0;
  if(Math.abs(angDiff(Math.atan2(dy,dx),z.facing))>L7_EYE.half) return 0;
  return 1;
}
function l7SnSpot(z){
  const B=L7S, p=player;
  B.snPh=1; B.snT=0; B.snAlert=z; B.snLockX=p.x; B.snLockY=p.y;
  B.snHeat=1; B.snEye=z;
  sfx('screech',{vol:0.5}); GAME.shake=5;
  flashMsg='被看见了！'; flashT=1.6;
}
function l7SnReset(){
  const B=L7S, p=player;
  B.snPh=0; B.snAlert=null; B.snEye=null; B.snHeat=0; B.snRetry++;
  l7SneakZoms();
  p.x=L7_FRONT.x; p.y=L7_FRONT.y; p.dir=0; p.facing=Math.PI*0.5; l7Stand();
  B.peteX=L7_FRONT.x-40; B.peteY=L7_FRONT.y-4; B.peteMove=false;
  GAME.fadeTarget=0; GAME.shake=0;
  flashMsg='退回皮特家门口'; flashT=1.8;
  thinkSay('……它们还在发呆。绕着地上那道光走。',4.6);
  sfx('wind',{vol:0.3});
}
function l7SneakUpdate(dt){
  const B=L7S, p=player;
  B.snT+=dt;
  for(let i=0;i<B.zoms.length;i++){
    const z=B.zoms[i];
    if(B.snPh===1&&B.snAlert===z) continue;                 // 扑过来的那一只单独算
    z.facing=z.fac+Math.sin(B.t/z.per*Math.PI*2+i*1.3)*z.sw;
    z.moving=false; z.animT+=dt*0.6;
  }
  if(B.talk){ l7TalkUpdate(dt); return; }                   // 皮特说话这几句不判视线
  /* 皮特跟在身后：离得远了才追，近了就站着——他只是陪着，不会挡路 */
  if(B.snPh===0){
    let gx,gy;
    const vx=p.x-L7_FRONT.x, vy=p.y-L7_FRONT.y, vl=Math.hypot(vx,vy);
    if(vl<20){ gx=L7_FRONT.x-40; gy=L7_FRONT.y-4; }
    else { gx=p.x-vx/vl*34; gy=p.y-vy/vl*34+6; }
    const dx=gx-B.peteX, dy=gy-B.peteY, d=Math.hypot(dx,dy);
    B.peteMove=d>20;
    if(B.peteMove){ const sp=Math.min(d,74*dt); B.peteX+=dx/d*sp; B.peteY+=dy/d*sp; }
  }
  const e=!!keys['e'];
  if(B.snPh===1){
    const z=B.snAlert;
    p.x=B.snLockX; p.y=B.snLockY; l7Stand();
    if(z){
      const dx=p.x-z.x, dy=(p.y-12)-z.y, d=Math.hypot(dx,dy)||1;
      z.facing=Math.atan2(dy,dx); z.moving=true; z.animT+=dt*7;
      if(d>16){ const sp=Math.min(d-14,150*dt); z.x+=dx/d*sp; z.y+=dy/d*sp; }
    }
    if(B.snT>0.78){ B.snPh=2; GAME.fadeTarget=1; }
    B.eHeld=e; return;
  }
  if(B.snPh===2){
    p.x=B.snLockX; p.y=B.snLockY; l7Stand();
    if(GAME.fade>0.9) l7SnReset();
    B.eHeld=e; return;
  }
  let eye=null, hard=false, ed=9999;
  for(const z of B.zoms){
    const h=l7EyeHit(z);
    if(h){ const d=dist(z.x,z.y,p.x,p.y); if(d<ed){ ed=d; eye=z; hard=h===2; } if(h===2) break; }
  }
  B.snEye=eye;
  if(eye){
    /* 两道光叠着的那几条缝只有半秒多的空档：贴着边挪过去来得及，站在光里数秒必被抓。
       撞身上（hard）仍旧是立刻翻车，不在这个档位里讲情面。 */
    B.snHeat=Math.min(1,B.snHeat+dt*(hard?3:(0.36+0.7*(1-ed/L7_EYE.r))));
    if(hard||B.snHeat>=1){ l7SnSpot(eye); return; }
    if(B.snHeat>0.05&&Math.random()<dt*1.2) sfx('rustle',{vol:0.22,pan:clamp((eye.x-p.x)/300,-1,1)});
  }else B.snHeat=Math.max(0,B.snHeat-dt*1.4);
  B.nearTb=dist(p.x,p.y,L7_TBDOR.x,L7_TBDOR.y)<54;
  if(e&&!B.eHeld&&B.nearTb){ B.eHeld=true; l7BeginUnlock(); return; }
  B.eHeld=e;
}
/* 到了对面门口：把控制权交回过场机（潜行那一截本身是 PLAY 态） */
function l7BeginUnlock(){
  const B=L7S;
  B.cine=true; B.talk=null; B.snEye=null; B.snHeat=0;
  B.way=0; B.tbPX=B.peteX; B.tbPY=B.peteY;          // 皮特从跟在身后的那个位置走回门口，别一帧跳过去
  player.dir=0; player.facing=Math.PI/2; l7Stand();  // 到了门口自然是脸朝门
  l7Go('unlock');
  GAME.state='CINE'; GAME.cineT=0; GAME.fadeTarget=0; GAME.shake=0;
  thinkText=''; thinkT=0;
  sfx('rustle',{vol:0.5});
}
/* 地上那十二道扇形：画在 y 排序之前，人和箱子才压得住它们 */
function l7DrawEyes(){
  const B=L7S, p=player;
  if(GAME.state!=='PLAY'||B.zone!=='street') return;   // 扇形是潜行时的仪表盘：过场里和屋里都不该出现
  const r=p.sneak?L7_EYE.r*L7_EYE.snk:L7_EYE.r;
  for(const z of B.zoms){
    const seen=B.snEye===z, a=seen?0.30:0.13;
    ctx.globalAlpha=a;
    ctx.fillStyle=seen?'#ffc25a':'#e8dcae';
    ctx.beginPath(); ctx.moveTo(z.x,z.y-14);
    ctx.arc(z.x,z.y-14,r,z.facing-L7_EYE.half,z.facing+L7_EYE.half);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha=seen?0.55:0.20;
    ctx.strokeStyle=seen?'#ffd98a':'#cfd6b4'; ctx.lineWidth=1;
    ctx.beginPath();
    for(const s of [-1,1]){
      ctx.moveTo(z.x,z.y-14);
      ctx.lineTo(z.x+Math.cos(z.facing+s*L7_EYE.half)*r,z.y-14+Math.sin(z.facing+s*L7_EYE.half)*r);
    }
    ctx.stroke();
    ctx.globalAlpha=1;
  }
}

/* ==================== 过场链 ==================== */
function l7BeginCine(entry){
  const B=L7S, p=player;
  if(B.cine) return;
  B.cine=true;
  B.entry=entry||'street';
  const inLane=(B.entry!=='street');
  p.aiming=false; p.panHeld=false; p.grenadeHeld=false;
  p.carrying=true;
  if(B.entry==='alley'){
    // 摆到巷底的 T 字口：这个构图才同时装得下他、爬梯和皮特的亮窗
    p.x=L7_TJUNC.x; p.y=L7_TJUNC.y; B.way=2; GAME.fade=1;
  }else if(B.entry==='yard'){
    p.x=L7_LAD.x-2; p.y=L7_LAD.y+14;
    GAME.fade=Math.max(GAME.fade,0.5);
  }else if(Math.abs(p.x-L7_CX)>170||p.y<L7SWN[0]*32-8||p.y>L7SWN[1]*32+8){
    // 不在门口那条人行道上：切一刀，把他摆到门前的台阶下，构图才装得下阳台和人
    p.x=L7_FRONT.x; p.y=L7_FRONT.y; GAME.fade=1;
  }else GAME.fade=Math.max(GAME.fade,0.55);
  GAME.fadeTarget=0;
  B.zoms.length=0;
  if(inLane){
    // 院子里堆成一团，够不着爬梯；巷口也被它们堵住
    for(let i=0;i<9;i++){
      const z=l7MakeZom(L7_LAD.x-150+((i*57)%300),628+((i*43)%120),i%4===0,'wall');
      z.facing=-Math.PI/2; B.zoms.push(z);
    }
    for(let i=0;i<9;i++){
      const z=l7MakeZom((L7_ALLEY.x0+(i%3))*32+16,(L7SWN[1]-1-((i/3)|0)*3)*32+16,false,'wall');
      z.facing=-Math.PI/2; B.zoms.push(z);
    }
  }else{
    // 门口堵成一团：它们挤在街上，进不了巷子
    for(let i=0;i<10;i++){
      const a=i/10*Math.PI*2;
      const x=clamp(L7_CX+Math.cos(a)*(150+Math.random()*90),(L7_X0+1)*32,(L7_X1-1)*32);
      const y=clamp(L7_FRONT.y+Math.sin(a)*(58+Math.random()*66),L7SWN[0]*32+8,L7SWS[1]*32-8);
      const z=l7MakeZom(x,y,false,'wall');
      z.facing=-Math.PI/2; B.zoms.push(z);
    }
    for(let i=0;i<6;i++){
      const z=l7MakeZom((L7_ALLEY.x0+(i%3))*32+16,(L7SWN[0]+2+((i/3)|0)*4)*32+16,false,'wall');
      z.facing=Math.PI/2; B.zoms.push(z);
    }
  }
  GAME.state='CINE'; GAME.cineT=0; GAME.shake=0;
  l7Go('look'); B.pete=0;
  p.dir=1; p.facing=-Math.PI/2; l7Stand();
  cam.x=Math.round(clamp(p.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(p.y-VH*0.62,0,MH*32-VH));
  sfx('screech',{vol:0.5}); sfx('growl',{vol:0.5}); GAME.shake=5;
}

function l7Talk(lines){
  L7S.talk=lines; L7S.line=0; L7S.chars=0; L7S.acc=0; L7S.pause=0;
  sfx('ui',{vol:0.3});
}
function l7TalkUpdate(dt){
  const B=L7S, line=B.talk[B.line];
  const key=B.stage+':'+B.line;
  if(line.rage){
    if(B.roomRage!==key){ B.roomRage=key; B.roomRageT=0; sfx('bang',{vol:0.5}); sfx('growl',{vol:0.45}); GAME.shake=5; }
    B.roomRageT+=dt;
  }else if(B.roomRage){ B.roomRage=''; B.roomRageT=0; }
  if(B.chars>=line.text.length) return;        // 打完字就停住，等玩家按空格或点左键
  if(B.pause>0){ B.pause-=dt; return; }
  B.acc+=dt*24;
  while(B.acc>=1&&B.chars<line.text.length){
    B.acc-=1;
    const ch=line.text[B.chars++];
    if('，。！？…；：—'.includes(ch)){ B.pause=0.12; break; }
  }
}
/* PLAY 态（屋里自由走）没有 cineAdvance 通道，按 E 开的对白框得另找一条输入 */
function l7TalkInput(){
  if(!L7S.talk) return false;
  l7TalkAdvance();
  return true;
}
function l7TalkAdvance(){
  const B=L7S;
  if(!B.talk) return;
  const line=B.talk[B.line];
  if(B.chars<line.text.length){ B.chars=line.text.length; B.acc=0; B.pause=0; return; }
  if(B.line<B.talk.length-1){ B.line++; B.chars=0; B.acc=0; B.pause=0; sfx('ui',{vol:0.3}); return; }
  const stage=B.stage; B.talk=null;
  if(stage==='talk1'){
    if(B.entry==='yard'){ l7Go('climb'); sfx('crawl',{vol:0.6}); }
    else l7Go('run');
  }
  else if(stage==='talk2'){ B.pete=1; L7S.way=0; l7Go('down'); }
  else if(stage==='talk3') l7Go('knife');
  else if(stage==='chat') l7Dip('balc');
  else if(stage==='balc') l7Dip('down2');
  else if(stage==='unlock') l7Dip('tbin');
  else if(stage==='fridge') l7Go('slam');            // 冰箱那两句一完，门外就是那一声「嘭」
  else if(stage==='bar') l7Dip('glass');             // 砸完那一下，切到门上玻璃那一屏
  else if(stage==='wake') l7WakeFree();              // 想明白了：控制权交回屋里，门口能冲出去
  else if(stage==='roomin') l7BeginRoomBreak();      // 房间里那九句说完，皮特就拿着针管走向玛丽
  else if(stage==='roombreak') l7RoomFree();         // 铁链断了以后那六句说完，控制权交回来让他去拿枪
  else if(stage==='roomend'){                        // 拿枪回来：前一组话推完就抬枪；后一组推完就收黑
    if(B.endPh==='pre'){ B.endPh='aim'; B.endT=0; sfx('heartbeat',{vol:0.4}); }
    else if(B.endPh==='shot'){ B.endPh='out'; B.endT=0; }
  }
  else if(stage==='phone'){                          // 门口的电话：第一段说完就演鬼脸，第二段说完收黑
    if(B.phonePh==='call1') l7PhoneGag();
    else if(B.phonePh==='call2'){ B.phonePh='out'; B.phoneT=0; }
  }
  else if(stage==='retfree') l7RetTalkDone();        // 客厅三句 / 二楼五句：按相位往下推
  else if(stage==='followtalk') l7EnterFollowHop();  // 街角三句一完，两个人拐进东头那道院墙
}
/* 黑一刀再换景：阳台那段和窗外那段都是独立画的第一人称，中间必须有个切 */
function l7Dip(to){ const B=L7S; B.dipTo=to; l7Go('dip'); }
function l7EnterBalc(){
  const B=L7S;
  B.pete=1; l7Go('balc');
  l7Talk(L7_TALK4.slice(L7_TALK4_1F));
  GAME.fadeTarget=0;
  sfx('wind',{vol:0.24});
}
function l7EnterDown2(){
  const B=L7S, p=player;
  p.x=L7_STAIRTOP.x; p.y=L7_STAIRTOP.y; B.way=0;
  p.dir=1; p.facing=-Math.PI/2; l7Stand();
  cam.y=Math.round(clamp(L7_STAIRTOP.y-VH*0.54,0,MH*32-VH));
  B.pete=1; B.sit=0; B.sitP=0; B.ptA=0; B.sofaTalk=0; B.sofaHold=0;
  l7Go('down2'); GAME.fadeTarget=0;
  sfx('footstep',{vol:0.42});
}
function l7EnterSun(){ L7S.dipTo=''; l7Go('sun'); GAME.fadeTarget=0; sfx('wind',{vol:0.3}); }
/* 天黑透了：屋里这一拍不切世界，只把两个人从沙发上摆回地砖上 */
function l7EnterMach(){
  const B=L7S, p=player;
  if(B.zone!=='house'){
    B.zone='house'; l7BuildHouse(); buildMapCanvas(); props=l7Props();
    items=[]; particles.length=0; B.parts.length=0; B.zoms.length=0;
  }
  p.x=L7_MACH_STAND.x; p.y=L7_MACH_STAND.y;
  p.dir=3; p.facing=0; l7Stand();
  B.sit=0; B.sitP=0; B.ptA=0; B.pete=1;
  B.machTaken=false; B.knife=false; B.outDoor=0; B.way=0;
  LV.hidePlayer=false;
  cam.x=L7_ROOMCAM_X; cam.y=736;
  l7Go('mach'); GAME.fadeTarget=0;
  sfx('wind',{vol:0.2});
}
/* 皮特这一拍的走位和手上的活：全部按 B.st 参数化，一帧一帧摆过去（皮特只有一套正面 sprite，没有朝向） */
function l7PeteMach(){
  const B=L7S, t=B.st;
  const o={x:L7_PETE_MACH[0].x, y:L7_PETE_MACH[0].y, reach:0, push:0};
  if(t<L7_MT.walk){ const k=l7Ease(t/L7_MT.walk); o.x=lerp(L7_PETE_MACH[0].x,L7_PETE_MACH[2].x,k); o.y=lerp(L7_PETE_MACH[0].y,L7_PETE_MACH[2].y,k); }
  else if(t<L7_MT.back){ const a=L7_PETE_MACH[2]; o.x=a.x; o.y=a.y;
    o.reach=l7Ease(clamp((t-L7_MT.walk)/(L7_MT.grab-L7_MT.walk),0,1)); }
  else if(t<L7_MT.hand){ const a=l7Path(L7_PETE_GIVE,l7Ease(clamp((t-L7_MT.back)/(L7_MT.hand-L7_MT.back),0,1)));
    o.x=a.x; o.y=a.y; }
  else if(t<L7_MT.door){ const a=l7Path(L7_PETE_OUT,l7Ease(clamp((t-L7_MT.hand)/(L7_MT.door-L7_MT.hand),0,1)));
    o.x=a.x; o.y=a.y; }
  else{ const a=L7_PETE_OUT[L7_PETE_OUT.length-1]; o.x=a.x; o.y=a.y;
    o.push=l7Ease(clamp((t-L7_MT.door)/(L7_MT.push-L7_MT.door),0,1)); }
  return o;
}
/* 刀提在维特右手里的落点：过场递到手的那一下和之后每一帧都用它，才不会跳 */
function l7KnifeAt(p){
  let ox=0, oy=0;
  if(p.dir===2) ox=-14; else if(p.dir===3) ox=6; else if(p.dir===1) oy=-6;
  return {x:p.x+ox, y:p.y-22+oy};
}
/* 枪到手以后，同一只手换成左轮：沿用刀的锚点，握把正好压在掌心 */
function l7HandPistolAt(k){
  const x=Math.round(k.x)+2, y=Math.round(k.y)+2;
  P(ctx,x+4,y+1,7,5,'#34363e');                        // 机身
  P(ctx,x+4,y+1,7,1,'#4c505a');
  P(ctx,x+6,y,4,3,'#3a3d45');                          // 转轮
  P(ctx,x+7,y+1,2,1,'#6a6e78');
  P(ctx,x+10,y+2,8,3,'#2b2d33');                       // 枪管
  P(ctx,x+10,y+2,8,1,'#4c505a');
  P(ctx,x+1,y+4,5,7,'#3a3d45');                        // 握把
  P(ctx,x+2,y+5,2,5,'#2a2c32');
  P(ctx,x+8,y+6,3,1,'#5a5e68');                        // 扳机护圈
}
/* 一串钥匙：吊环上挂两把，先举到眼前看一眼，再压向锁眼 */
function l7DrawKeys(a){
  const B=L7S;
  const up=l7Ease(clamp((B.st-L7_UT.key)/0.4,0,1)), dn=l7Ease(clamp((B.st-(L7_UT.turn-0.3))/0.7,0,1));
  let x,y;
  if(up<1){ x=lerp(a.x+9,a.x+12,up);  y=lerp(a.y-14,a.y-30,up); }
  else    { x=lerp(a.x+12,a.x+15,dn); y=lerp(a.y-30,a.y-13,dn); }
  x=Math.round(x); y=Math.round(y);
  P(ctx,x-2,y-2,5,5,'#8a6d2c'); P(ctx,x-1,y-1,3,3,'#0d0b08');
  const sw=Math.sin(B.t*6)*0.32;
  for(let i=0;i<2;i++){
    const ang=sw+(i?0.52:-0.46), ex=x+Math.sin(ang)*11, ey=y+Math.cos(ang)*11;
    for(let q=1;q<=3;q++){ const t=q/3;
      P(ctx,Math.round(x+(ex-x)*t)-1,Math.round(y+(ey-y)*t),3,2,'#c9a24a'); }
    P(ctx,Math.round(ex)-2,Math.round(ey)-1,4,3,'#e8c874');
  }
}
/* 这一拍里刀在谁手上：钉子上摘起来 → 一路提在皮特手里 → 最后半拍递进维特手里 */
function l7DrawMachHand(a){
  const B=L7S, t=B.st;
  let hx, hy;
  if(t<L7_MT.back){
    const r=l7Ease(clamp((t-L7_MT.walk)/(L7_MT.grab-L7_MT.walk),0,1));
    hx=lerp(L7_MACH.tx*32+6,a.x+8,r); hy=lerp(L7_MACH.ty*32+2,a.y-26,r);
  }else{
    const k=l7Ease(clamp((t-(L7_MT.hand-0.5))/0.5,0,1)), v=l7KnifeAt(player);
    hx=lerp(a.x+8,v.x,k); hy=lerp(a.y-26,v.y,k);
    for(let i=1;i<=3;i++){                              // 递出去这半拍，皮特那条胳膊也得跟过去
      const q=i/3;
      P(ctx,Math.round(lerp(a.x+4,hx-4,q))-3,Math.round(lerp(a.y-26,hy,q)-2),6,5,'#7d684a');
    }
  }
  ctx.drawImage(ART.l7.machete,Math.round(hx-6),Math.round(hy-6));
}

/* 过场里的自动走位：沿着不挡路的方向一步步挪 */
function l7Walk(dt,tx,ty,speed){
  const p=player, dx=tx-p.x, dy=ty-p.y, d=Math.hypot(dx,dy);
  if(d<8){ p.moving=false; return true; }
  const step=Math.min(d,speed*dt);
  moveWithCollision(p,dx/d*step,dy/d*step);
  p.facing=Math.atan2(dy,dx); p.dir=dirIndex(p.facing);
  p.moving=true; p.animT+=dt*(speed/16); p.frame=(p.animT|0)%4;
  L7S.stepT-=dt;
  if(L7S.stepT<=0){ L7S.stepT=0.33; sfx('footstep',{vol:0.42}); }
  return false;
}
function l7WalkTo(dt,wp,speed){
  const p=player;
  const t=wp[L7S.way];
  if(!t){ L7S.way=0; return true; }
  if(l7Walk(dt,t.x,t.y,speed)){ L7S.way++; return L7S.way>=wp.length; }
  return false;
}
const L7_RUN_WP=[{x:1008,y:1120},{x:1008,y:760},{x:1008,y:660},{x:L7_LAD.x-6,y:L7_LAD.y+12}];

function l7CineCam(dt){
  const B=L7S, p=player;
  const RX=L7_1F.x0*32+16;                       // 室内：整间屋子刚好铺满画面
  const clampY=(v)=>clamp(v,L7_1F.y0*32-8,L7_1F.y1*32-VH+8);
  switch(B.stage){
    case 'look': case 'talk1':
      // 巷底 T 字口：镜头同时框住石板路、爬梯和二楼那扇亮窗
      if(B.entry!=='street') l7CamTo(L7_TJUNC.x-80,L7_WIN.y-VH*0.30,dt,2.4);
      else l7CamTo((p.x+L7_BALC.x)/2-VW/2,L7_BALC.y-46,dt,2.4);
      return;
    case 'run':
      l7CamTo(p.x-VW/2,p.y-VH*0.56,dt,4); return;
    case 'climb': case 'grab': case 'into':
      l7CamTo(L7_LAD.x-VW/2,L7_WIN.y-VH*0.52,dt,3); return;
    case 'stand': case 'talk2':
      l7CamTo(RX,L7_2F.y0*32-12,dt,3); return;
    case 'down': case 'table':
      l7CamTo(RX,clampY(p.y-VH*0.54),dt,3.4); return;
    case 'set': case 'take':
      l7CamTo(RX,clampY(L7_FRIDGE.ty*32-VH*0.36),dt,3); return;
    case 'eat': case 'talk3':
      l7CamTo(RX,clampY(L7_EATCAM.y),dt,3); return;
    case 'knife': case 'out':
      l7CamTo(RX,clampY(L7_EATCAM.y),dt,2.2); return;
    case 'retin':                                   // 从南墙门口走进客厅：和自由走那段用同一个取景公式
      l7CamTo(RX,l7FreeCamY(p.y),dt,3); return;
    case 'chat': case 'dip':
      l7CamTo(RX,clampY(L7_CHAT_AT.y-VH*0.54),dt,3); return;
    case 'mach':
      // 取刀 → 递刀 → 开一楼大门：取景要一路压到门槛，压不住门就看不见人在推
      l7CamTo(RX,clampY(p.y-VH*0.42),dt,2.4); return;
    case 'unlock':
      // 门口这一拍：石套和门廊灯都要进画，两个人站在门洞北边，所以取景压在门上沿
      l7CamTo(L7_TBH.x+24-VW/2,L7_TBH.y-VH*0.5,dt,2.6); return;
    case 'down2':
      // 下楼梯这一段要看得见梯井上头，室内那套 clampY 会把二楼截掉，用自由走那段的范围
      l7CamTo(RX,l7FreeCamY(p.y),dt,3); return;
    case 'sofa':
      l7CamTo(RX,clampY(L7_SEAT[1].y-VH*0.42),dt,2.4); return;
    /* 对面那家的三拍：屋子正好一张画面宽，x 从头到尾钉死 */
    case 'tbin':
      l7CamTo(L7_TBCAMX,L7_TBCAMY1,dt,3); return;        // 两个人从画面下沿那道门槛进来
    case 'tb1':
      // 这拍就守着维特这一格：皮特往车库去是他的事，镜头不再跟过去又荡回来
      l7CamTo(L7_TBCAMX,l7TbCamY(p.y),dt,2.4); return;
    case 'spiral':
      l7CamTo(L7_TBCAMX,L7_TBCAMY0,dt,2.6); return;         // 上楼这一拍画面钉在北墙那一头
    case 'tbdown':
      l7CamTo(L7_TBCAMX,L7_TB2CAM,dt,2.6); return;          // 下楼这一拍：整屏都是二楼
    case 'fridge':
      l7CamTo(L7_TBCAMX,l7TbCamY(L7_TBFR.y),dt,2.8); return;
    case 'slam': case 'bar': case 'wake':
      // 门就在冰箱东边两格：这一截画面不用动，人自己跑过去
      l7CamTo(L7_TBCAMX,L7_TBCAMY1,dt,2.8); return;
  }
  l7CamTo(p.x-VW/2,p.y-VH*0.56,dt,4);
}

function l7CineUpdate(dt){
  const B=L7S, p=player;
  if(!B.cine||B.ended) return;
  LV.playerYOff=0; B.bobA=0;                 // 过场里人是摆好的，别把走路那点起伏带进来
  B.t+=dt; B.st+=dt;
  if(B.stage.indexOf('follow')===0){ LV.hidePlayer=true; l7FollowUpdate(dt); return; }
  LV.hidePlayer=(B.stage==='climb'||B.stage==='grab'||B.stage==='into'||
    B.stage==='balc'||B.stage==='sun'||B.stage==='photo'||B.stage==='glass'||
    B.stage==='roomin'||B.stage==='roombreak'||B.stage==='roomend'||B.stage==='phone'||
    (B.sit>0.5&&(B.stage==='sofa'||B.stage==='dip')));
  B.flash=Math.max(0,B.flash-dt*3.2);
  B.fridgeJig=Math.max(0,B.fridgeJig-dt);     // 门轴 / 关门震一下
  B.caseLand=Math.max(0,B.caseLand-dt);       // 血清箱落地的压扁
  if(B.stage==='lock'){ l7LockUpdate(dt); return; }     // 密码锁：整屏自己画，世界那一层不进画
  if(B.stage==='grind'){ l7GrindUpdate(dt); return; }   // 磨刀特写不画世界，摄像机也别动
  if(B.stage==='roomin'){ l7RoomInUpdate(dt); return; }        // 门后那间房：三段第一人称
  if(B.stage==='roombreak'){ l7RoomBreakUpdate(dt); return; }
  if(B.stage==='roomend'){ l7RoomEndUpdate(dt); return; }
  if(B.stage==='phone'){ l7PhoneUpdate(dt); return; }
  if(B.stage==='balc'||B.stage==='sun'){                 // 这两拍同样是独立画的画面
    if(B.talk) l7TalkUpdate(dt);
    // 指路那条胳膊：台词点到「对面那栋房子」才抬起来，说完再缓缓放下
    const tgt=(B.talk&&B.talk[B.line]&&B.talk[B.line].point)?1:0;
    B.ptA+=(tgt-B.ptA)*Math.min(1,dt*5.5);
    if(tgt&&B.ptA<0.12) sfx('rustle',{vol:0.4});
    if(B.stage==='sun'&&B.st>6.6) GAME.fadeTarget=1;
    if(B.stage==='sun'&&B.st>7.8) l7Dip('mach');
    return;
  }
  /* 相片、门上玻璃：两张自己画的整屏画面，世界那一层根本不进画，摄像机也别碰它 */
  if(B.stage==='photo'||B.stage==='glass'){
    l7Stand();
    if(B.stage==='photo'){
      const e=!!keys['e'];
      if(e&&!B.eHeld&&B.st>L7_TPH.min) l7EndPhoto();
      B.eHeld=e;
      if(B.st>L7_TPH.max) l7EndPhoto();
    }else{
      const cue=(a,f)=>{ if(B.st>a&&B.st-dt<=a) f(); };
      B.stepT-=dt;
      if(B.stepT<=0){ B.stepT=0.55; if(B.st<L7_TGL.walk) sfx('footstep',{vol:0.19}); }
      cue(L7_TGL.shut,()=>sfx('doorcreak',{vol:0.42}));
      cue(L7_TGL.shut+0.5,()=>{ sfx('slam',{vol:0.4}); sfx('wind',{vol:0.3}); });
      if(B.st>L7_TGL.end) l7BeginWake();
    }
    return;
  }
  l7CineCam(dt);
  // 街上的群：过场里只在原地挤，但会扭头盯着他
  for(const z of B.zoms){
    z.animT+=dt*(z.moving?1.6:0.5);
    if(B.stage!=='closeup'&&dist(z.x,z.y,p.x,p.y)<260) z.facing=Math.atan2((p.y-6)-z.y,p.x-z.x);
  }
  switch(B.stage){
    case 'retin':{
      const wp=L7_RET_WP;
      if(l7WalkTo(dt,wp,72)||B.st>11) l7EnterRetFree();
      break;}
    case 'look':
      l7Stand();
      if(B.st>0.7&&!B.pete){ B.pete=1; sfx('rustle',{vol:0.5}); sfx('ui',{vol:0.45}); }
      if(B.st>2.2){ l7Go('talk1'); l7Talk(L7_TALK1); }
      break;
    case 'talk1':
      l7Stand();
      l7TalkUpdate(dt);
      break;
    case 'run':{
      B.pete=0;
      if(B.st<0.4) l7Stand();
      else{
        if(B.way===0&&B.st>0.4&&B.st-dt<=0.4){
          // 巷子里先塞几只，视觉上是他挤进去的
          for(let i=0;i<4;i++) B.zoms.push(l7MakeZom(L7_FRONT.x-40-i*26,L7_FRONT.y+8*i,Math.random()<0.4,'chase'));
        }
        if(l7WalkTo(dt,L7_RUN_WP,196)){
          L7S.way=0;
          p.x=L7_LAD.x-2; p.y=L7_LAD.y+12; l7Stand();
          l7Go('climb');
          sfx('crawl',{vol:0.6});
          B.zoms.length=0;
          for(let i=0;i<9;i++) B.zoms.push(l7MakeZom(L7_LAD.x-140+Math.random()*280,L7_LAD.y+24+Math.random()*60,Math.random()<0.3,'wall'));
          for(let i=0;i<3;i++){                        // 跟着他挤进院子的三只
            const z=l7MakeZom(L7_LAD.x-46+i*44,L7_LAD.y+16+i*5,false,'wall');
            z.facing=-Math.PI/2; B.zoms.push(z);
          }
        }else if(B.st>11){      // 万一被什么卡住，直接跳到梯子下
          p.x=L7_LAD.x-2; p.y=L7_LAD.y+12; B.way=0; l7Go('climb'); sfx('crawl',{vol:0.6});
        }
      }
      break;}
    case 'climb':{
      const k=clamp(B.st/2.5,0,1);
      B.climb=l7Ease(k);
      p.moving=false;
      if(B.st>0.5&&Math.random()<dt*2.4) sfx('crawl',{vol:0.5});
      if(B.st>0.7) B.pete=2;                        // 老人从屋里出现在窗口
      if(B.st>1.55){ B.grabs=1; l7Go('grab'); sfx('catch',{vol:0.8}); GAME.shake=6; }
      break;}
    case 'grab':
      B.grabs=1;
      if(B.st>1.9){ l7Go('closeup'); B.flash=0.35; }
      break;
    case 'closeup':
      if(B.st>1.0&&B.st<1.2&&!B.cutDone){
        B.cutDone=true; B.flash=0.6; GAME.shake=14;
        sfx('gunshot',{vol:1}); sfx('splat',{vol:0.9}); sfx('screech',{vol:0.4});
      }
      if(B.st>3.0){ l7Go('into'); }
      break;
    case 'into':{
      const k=l7Ease(clamp(B.st/1.15,0,1));
      if(B.st<dt*2){ B.climbFrom=B.climb; B.grabs=0; }
      B.climb=B.climbFrom+(1.3-B.climbFrom)*k;
      if(B.st>0.5) GAME.fadeTarget=1;
      if(B.st>1.5){ l7EnterHouse(); }
      break;}
    case 'stand':
      l7Stand();
      if(B.st>1.4){ B.pete=1; l7Go('talk2'); l7Talk(L7_TALK2); }
      break;
    case 'talk2':
      l7Stand();
      B.pete=B.talk[B.line].act==='用布擦了擦枪管'?3:(B.talk[B.line].act==='指了一下一楼'?4:1);
      l7TalkUpdate(dt);
      break;
    case 'down':{
      const wp=L7_DOWN_WP;
      B.pete=1;                                   // 老人指完楼下，胳膊也就放下来了
      if(l7WalkTo(dt,wp,L7_DOWN_SPD)||B.st>10){
        const e=wp[wp.length-1];
        p.x=e.x; p.y=e.y; L7S.way=0; l7Stand();
        p.dir=2; p.facing=Math.PI;
        l7Go('set'); B.setT=0;
      }
      break;}
    case 'set':{                                  // 弯腰把血清箱搁在冰箱门前
      l7Stand(); p.dir=2; p.facing=Math.PI;
      B.setT+=dt;
      if(!B.caseDown&&B.setT>=L7_SET_DROP){
        B.caseDown=1; B.caseLand=0.24; player.carrying=false;
        sfx('woodcrack',{vol:0.55}); sfx('rustle',{vol:0.7});
        spawnParticles(L7_CASE.x,L7_CASE.y-2,{n:10,cols:['#8a7a5e','#b8a884','#6a5c46'],
          ang:-Math.PI/2,spread:2.6,spd:54,life:0.42,size:2,grav:250});
        GAME.shake=2.4;
      }
      if(B.setT>0.92){
        l7Go('take'); B.takeT=0; B.took=0; B.fridgeJig=0.2;
        sfx('doorcreak',{vol:0.8}); sfx('rustle',{vol:0.5});
      }
      break;}
    case 'take':{                                 // 拉开门 → 伸手进去拿 → 关上门
      l7Stand(); p.dir=2; p.facing=Math.PI;
      B.takeT+=dt;
      const T=B.takeT;
      B.fridgeDoor=T<0.30?l7Ease(T/0.30):(T<0.98?1:1-l7Ease((T-0.98)/0.26));
      if(T>0.56&&!B.took){
        B.took=1; sfx('pickup',{vol:0.75});
        spawnParticles(L7_FRIDGE.tx*32+24,L7_FRIDGE.ty*32+16,{n:8,
          cols:['#e8d9a0','#dfe4ea','#9fc07a','#c07a4a'],spd:46,life:0.45,size:2,grav:180});
      }
      if(B.fridgeDoor>0.5&&T<1.0&&Math.random()<dt*11)     // 冷气顺着门往下淌
        spawnParticles(L7_FRIDGE.tx*32+26,L7_FRIDGE.ty*32+14,{n:1,cols:['#cfe4f4'],
          ang:0.55,spread:1.3,spd:16,life:0.85,size:1,grav:26});
      if(T>1.34){
        B.fridgeDoor=0; B.fridgeJig=0.16; L7S.way=0; l7Go('table');
        sfx('slam',{vol:0.42}); sfx('rustle',{vol:0.4});
      }
      break;}
    case 'table':{
      if(l7WalkTo(dt,L7_TABLE_WP,L7_TABLE_SPD)||B.st>8){
        const wp=L7_TABLE_WP, e=wp[wp.length-1];
        p.x=e.x; p.y=e.y; L7S.way=0; l7Stand();
        p.dir=1; p.facing=-Math.PI/2;
        B.eatT=0; B.bites=0; B.biteT=0; l7Go('eat');
      }
      break;}
    case 'eat':{
      B.eatT+=dt; B.biteT+=dt; l7Stand();
      p.dir=1; p.facing=-Math.PI/2;
      const need=L7_BITE_T.filter(t=>B.eatT>=t).length;
      while(B.bites<Math.min(5,need)){
        B.bites++; B.biteT=0;
        sfx(B.bites%2?'chew':'chomp',{vol:0.8});
        if(B.bites===5) sfx('heal',{vol:0.26});   // 最后一口咽下去
        spawnParticles(p.x+4,p.y-38,{n:4,cols:['#e8d9a0','#c8a05a','#dfe4ea'],   // 碎屑掉回桌上
          ang:0.3,spread:1.5,spd:34,life:0.5,size:2,grav:230});
      }
      if(B.eatT>L7_EAT_END){ l7Go('talk3'); l7Talk(L7_TALK3); }
      break;}
    case 'talk3':
      l7Stand(); p.dir=1; p.facing=-Math.PI/2;
      B.pete=B.line>=2?4:1;
      l7TalkUpdate(dt);
      break;
    case 'knife':
      l7Stand(); p.dir=3; p.facing=0; B.pete=1;
      if(B.st>L7_KNIFE_END){ l7Go('out'); GAME.fadeTarget=1; }
      break;
    case 'out':
      l7Stand();
      GAME.fadeTarget=1;
      B.outT+=dt;
      // 黑到底才把人交回玩家手里：直接落地会在黑幕里看不见屋子
      if(B.outT>L7_OUT_END&&GAME.fade>0.88) l7FreeStart();
      break;
    /* ---- 磨完刀这一段：皮特过来交代正事 → 阳台 → 下楼 → 沙发等落日 ---- */
    case 'chat':{
      p.x=L7_CHAT_AT.x; p.y=L7_CHAT_AT.y;
      l7Stand(); p.dir=2; p.facing=Math.PI; B.pete=1;
      if(B.st>L7_CHAT_TALK&&B.st-dt<=L7_CHAT_TALK) sfx('rustle',{vol:0.45});   // 他站定了
      if(B.st>L7_CHAT_TALK&&!B.talk) l7Talk(L7_TALK4.slice(0,L7_TALK4_1F));
      if(B.talk) l7TalkUpdate(dt);
      break;}
    case 'mach':{
      B.pete=1; B.sit=0; B.sitP=0;
      B.machTaken=B.st>L7_MT.walk;
      B.knife=B.st>L7_MT.hand;
      B.outDoor=l7PeteMach().push;
      B.sunT=Math.max(0,B.sunT-dt*1.1);              // 最后那点橘色从屋里抽走，外头已经全黑
      if(B.st<=L7_MT.push){ p.x=L7_MACH_STAND.x; p.y=L7_MACH_STAND.y; p.dir=3; p.facing=0; l7Stand(); }
      else if(l7WalkTo(dt,L7_VIT_DOOR,88)||B.st>L7_MT.end-0.3){
        const e=L7_VIT_DOOR[L7_VIT_DOOR.length-1];
        p.x=e.x; p.y=e.y; l7Stand();
      }else l7Stand();
      const cue=(a,f)=>{ if(B.st>a&&B.st-dt<=a) f(); };
      cue(L7_MT.walk,()=>sfx('woodcrack',{vol:0.45}));
      cue(L7_MT.hand,()=>sfx('rustle',{vol:0.5}));
      cue(L7_MT.door,()=>sfx('doorcreak',{vol:0.55}));
      cue(L7_MT.push,()=>sfx('wind',{vol:0.42}));
      if(B.st>L7_MT.end) l7Dip('sneak');
      break;}
    case 'unlock':{
      B.sit=0; B.sitP=0; B.peteMove=false;
      B.pete=1;                     // 抬不抬手交给 l7PetePose 看 B.st：这里写 0 等于把皮特整帧关掉
      /* 皮特钉在门口：手在口袋里翻 → 一串钥匙举起来 → 门开了往东侧挪一步让路。
         维特退到西侧那半张人行道，一个东一个西，中间正好让出整扇门 */
      const side=clamp((B.st-L7_UT.open)/1.2,0,1), ink=clamp(B.st/0.5,0,1);
      const px=lerp(B.tbPX,L7_TB_PETE.x,ink), py=lerp(B.tbPY,L7_TB_PETE.y,ink);
      B.peteX=Math.round(lerp(px,1452,side)); B.peteY=Math.round(lerp(py,1564,side));
      B.tbOpen=l7Ease(clamp((B.st-L7_UT.open)/0.75,0,1));
      if(B.st<0.55||l7WalkTo(dt,L7_VIT_TB,74)) l7Stand();
      const cue=(a,f)=>{ if(B.st>a&&B.st-dt<=a) f(); };
      cue(0.3,()=>sfx('rustle',{vol:0.5}));
      cue(L7_UT.key,()=>sfx('panclink',{vol:0.55}));
      cue(L7_UT.key+0.6,()=>sfx('panclink',{vol:0.38}));
      cue(L7_UT.turn,()=>sfx('rustle',{vol:0.4}));
      cue(L7_UT.open,()=>{ sfx('doorcreak',{vol:0.6}); sfx('wind',{vol:0.36}); });
      if(B.st>L7_UT.open+0.3&&!B.talk) l7Talk(L7_TALK6);
      if(B.talk) l7TalkUpdate(dt);
      break;}
    /* ---- 对面这一家：tbin 跨门槛 → tb1 皮特带门、比划二楼、去车库 → spiral 盘上二楼 ---- */
    case 'tbin':{
      B.pete=1; B.sit=0; B.sitP=0;
      /* 进屋只走一趟：l7WalkTo 走完会把 way 归零，若还每帧喂它，人就会在
         门槛和门厅之间掉头重走——进门后那阵「进来出去」就是从这里来的，
         所以到位以后用 tbInDone 把这段走路整个锁死 */
      if(!B.tbInDone){
        if(B.st<0.4) l7Stand();
        else if(l7WalkTo(dt,L7_TB_VIT,80)||B.st>L7_TBI.end){
          const e=L7_TB_VIT[L7_TB_VIT.length-1];
          p.x=e.x; p.y=e.y; B.way=0; l7Stand();
          B.tbInDone=true;
        }else l7Stand();
      }else l7Stand();
      /* 皮特同理：路点走完（pWay 顶到 length）就停，不再把游标拨回 0 */
      if(B.st>0.75&&B.pWay<L7_TB_PW.length) l7PeteTo(dt,L7_TB_PW,74);
      const cue=(a,f)=>{ if(B.st>a&&B.st-dt<=a) f(); };
      cue(0.5,()=>sfx('footstep',{vol:0.3}));
      cue(1.5,()=>sfx('footstep',{vol:0.26}));
      if(B.st>L7_TBI.end){ B.tbT=0; l7Go('tb1'); }
      break;}
    case 'tb1':{
      /* 皮特这次没关门（tbIn 一直留着 1）：他赶着去车库，门就那么敞着——
         这一拍留着的这道光，到 fridge 那拍被「嘭」一下掐掉才是个转折。
         这里不能再写 B.pete=1：他进了车库就得靠那一下归零才藏得掉，每帧强设等于把他钉在门口 */
      if(!B.tbWalk&&B.st>L7_TB1.gest){ B.tbWalk=true; B.pWay=0; l7Talk(L7_TALK7); }
      if(B.talk) l7TalkUpdate(dt);
      l7Stand();
      if(B.tbWalk&&!B.talk&&!B.tbGone){
        /* 镜头钉在维特身上，不跟着皮特往车库跑：他自己走进厨房那道门、从画面上沿出去，
           就算到了；车库门声补在画外，镜头也就不用跟过去再荡回来 */
        l7PeteTo(dt,L7_TB_GAR,92);
        if(B.peteY<=L7_TBCAMY1-10){ B.tbGone=true; B.pete=0; B.tbT=0; sfx('doorcreak',{vol:0.4}); }
      }else if(B.tbGone){
        const was=B.tbT; B.tbT+=dt;
        if(was<=0.7&&B.tbT>0.7) sfx('panclink',{vol:0.26});   // 车库门在画外带上，锁舌咔一下
      }
      /* 只等皮特真的走掉；别再按秒数硬切——玩家读得慢一点，那句「皮特已经进去了」
         就会跟还站在门口的人同框 */
      if(B.tbT>1.35) l7TbFree(false);
      break;}
    case 'spiral':{
      B.pete=0; B.sit=0; B.sitP=0;
      if(!B.tbStep){
        if(l7WalkTo(dt,L7_TB_STEP,104)||B.st>8){
          p.x=L7_TBSTEP.x; p.y=L7_TBSTEP.y; B.way=0; B.tbStep=true; l7Stand();
          sfx('woodcrack',{vol:0.5});
        }else l7Stand();
        break;
      }
      l7Stand(); LV.hidePlayer=true;
      if(B.tbUp<1){
        B.tbUp=Math.min(1,B.tbUp+dt/2.0);
        B.stepT-=dt;
        if(B.stepT<=0){ B.stepT=0.3; sfx('woodcrack',{vol:0.26}); }
        const q=l7TbCoilAt(B.tbUp);
        p.x=Math.round(q.x); p.y=Math.round(q.y);
      }else{
        /* 盘到顶以后人还站在梯圈上，画面往北就是那道隔墙：
           让他继续朝北迈半步、一寸寸淡掉，走到画面上沿以外再切黑——
           「上二楼」这件事是往上走出来的，不是从梯子上凭空消失 */
        B.tbT+=dt;
        const k=clamp(B.tbT/L7_TBT.out,0,1);
        p.y=Math.round(lerp(558,L7_TBCAMY0-8,l7Ease(k)));
        if(k>=1||B.st>L7_TBT.end+L7_TBT.out+0.6) l7Dip('tb2');
      }
      break;}
    case 'tbdown':{
      /* 下楼是上楼那一拍的倒放：先往洞口迈半步，再顺着洞一寸寸沉下去，
         从画面下沿消失——南墙根那道洞底下就是旋梯的落地板 */
      B.pete=0; B.sit=0; B.sitP=0;
      l7Stand();
      if(B.tbT<L7_TB2T.in){
        B.tbT+=dt;
        const k=l7Ease(B.tbT/L7_TB2T.in);
        p.x=Math.round(lerp(L7_TB2_AT.x,L7_TB2_IN.x,k));
        p.y=Math.round(lerp(L7_TB2_AT.y,L7_TB2_IN.y,k));
        if(B.tbUp===0){ B.tbUp=1; sfx('woodcrack',{vol:0.42}); }   // 交给 l7TbOver 里那个梯圈上的人
      }else{
        B.tbT+=dt;                                    // 这一段推进的唯一来源：漏了它，人就永远站在洞口
        const k=clamp((B.tbT-L7_TB2T.in)/(L7_TB2T.end-L7_TB2T.in),0,1);
        p.y=Math.round(lerp(L7_TB2_IN.y,L7_TB2CAM+VH+52,l7Ease(k)));
        B.stepT-=dt;
        if(B.stepT<=0){ B.stepT=0.3; if(k<1) sfx('woodcrack',{vol:0.24}); }
        if(k>=1) l7Dip('tb1f');
      }
      break;}
    /* ---- 收尾三拍：冰箱（腐食）→ slam（门被摔上、跑过去）→ bar（门里门外七句） ---- */
    case 'fridge':{
      B.pete=0; B.sit=0; B.sitP=0; B.tbFly+=dt;
      l7Stand();
      if(B.tbFr<1){
        B.tbFr=Math.min(1,B.tbFr+dt*2.6);
        if(B.tbFr>=1) sfx('rustle',{vol:0.42});
      }else if(!B.talk) l7Talk(L7_TALK9);            // 说完那两句，l7TalkAdvance 直接接到 slam
      if(B.talk) l7TalkUpdate(dt);
      break;}
    case 'slam':{
      B.pete=0;
      if(!B.tbSlam){
        B.tbSlam=true; B.way=0; B.tbFly=0;
        sfx('slam',{vol:0.95}); GAME.shake=7; B.flash=0.34;   // 「嘭」：门口那道光当场掐掉
      }
      B.tbIn=1-clamp(B.st/0.28,0,1);
      if(B.st<0.18){ l7Stand(); break; }
      p.dir=0;
      if(l7WalkTo(dt,L7_TB_RUN_WP,300)||B.st>4){
        const e=L7_TB_RUN[0]; p.x=e.x; p.y=e.y; B.way=0; l7Stand();
        l7Go('bar');
      }else l7Stand();
      break;}
    case 'bar':{
      /* 皮特这一拍整个不出现：他在门外。两句「拍门/砸门」各顶一下画面，
         最后一句说完 l7TalkAdvance 把镜头切到门玻璃那一屏 */
      B.pete=0; B.sit=0; B.sitP=0;
      p.dir=0; l7Stand();
      if(!B.talk) l7Talk(L7_TALK10);
      if(B.talk){
        l7TalkUpdate(dt);
        const L=B.talk[B.line];
        if(L&&L.act&&B.barLine!==B.line){
          B.barLine=B.line; GAME.shake=L.act[0]==='砸'?5:3; sfx('slam',{vol:0.5});
        }
      }
      break;}
    case 'wake':
      l7Stand();
      if(B.talk) l7TalkUpdate(dt);
      break;
    case 'dip':
      l7Stand(); GAME.fadeTarget=1;
      if(B.st>0.62&&GAME.fade>0.9){
        const to=B.dipTo; B.dipTo='';
        if(to==='balc') l7EnterBalc();
        else if(to==='down2') l7EnterDown2();
        else if(to==='sun') l7EnterSun();
        else if(to==='mach') l7EnterMach();
        else if(to==='sneak') l7StartSneak();
        else if(to==='tbin') l7EnterTb();
        else if(to==='tb2') l7EnterTb2();
        else if(to==='tb1f') l7EnterTb1F();
        else if(to==='glass') l7EnterGlass();
        else l7Finish();
      }
      break;
    case 'down2':{
      B.pete=1;
      if(l7WalkTo(dt,L7_DOWN2_WP,132)||B.st>13){
        const e=L7_DOWN2_WP[L7_DOWN2_WP.length-1];
        p.x=e.x; p.y=e.y; B.way=0; l7Go('sofa');
      }else l7Stand();
      break;}
    case 'sofa':{
      p.dir=3; p.facing=0;
      B.pete=B.st<L7_PETE_SIT?1:0;
      B.sitP=l7Ease(clamp((B.st-(L7_PETE_SIT-0.2))/0.3,0,1));
      B.sit=l7Ease(clamp((B.st-L7_SIT_AT)/0.6,0,1));
      const k=B.sit;
      p.x=Math.round(lerp(L7_SOFA_GOAL.x,L7_SEAT[1].x,k));
      p.y=Math.round(lerp(L7_SOFA_GOAL.y,L7_SEAT[1].y,k));
      l7Stand();
      if(k>0&&k<1&&B.st-L7_SIT_AT<dt*2) sfx('rustle',{vol:0.55});
      /* 等落日的空档：坐到 18:20 以后自动开一段闲聊，对白一开就把落日冻住，
         免得玩家还在读第三句、窗外那拍已经切走了 */
      if(B.sofaTalk<2){
        if(!B.sofaTalk&&B.st-B.sofaHold>=L7_SOFA_TALK&&B.sit>=1){ B.sofaTalk=1; l7Talk(L7_TALK_SOFA); }
        if(B.sofaTalk===1){
          if(B.talk){ l7TalkUpdate(dt); B.sofaHold+=dt; }
          else B.sofaTalk=2;
        }
      }
      const ts=B.st-B.sofaHold;
      B.sunT=l7Ease(clamp((ts-L7_DUSK_AT)/4.6,0,1));
      if(B.sunT>0.02&&B.sunT<0.98&&Math.random()<dt*0.7) sfx('wind',{vol:0.16});
      if(ts>L7_SOFA_END) l7Dip('sun');
      break;}
    default: l7Stand(); break;
  }
}
/* 走位路点：终点必须在能站人的地砖上（角色碰撞盒 14×10，脚点 y 要 ≥ 所在格下边界）
   冰箱那一排台面在 23 行实心，所以厨房地砖只能停在 24 行 y=786
   二楼先沿过道南下、再沿 15 行平台东去：中间那道隔断拦着，斜着走会一路撞墙 */
const L7_DOWN_WP=[{x:36*32+16,y:15*32+16},{x:(L7_ST.x0+2)*32,y:15*32+16},
  {x:(L7_ST.x0+2)*32,y:(L7_ST.y0+2)*32+16},{x:(L7_ST.x0+2)*32,y:(L7_ST.y1-1)*32+16},
  {x:L7_FRIDGE.tx*32+52,y:L7_FRIDGE.ty*32+50}];
const L7_TABLE_WP=[{x:L7_FRIDGE.tx*32+86,y:L7_FRIDGE.ty*32+34},
  {x:(L7_TABLE.tx-2)*32,y:(L7_TABLE.ty+2)*32+2},
  {x:(L7_TABLE.tx+1)*32+22,y:(L7_TABLE.ty+2)*32+26}];
/* 五口的节奏：开头饿疯了三口连着来，后两口才慢下来——一口比一口慢才像吃饱了 */
const L7_BITE_T=[0.26,0.62,1.02,1.48,2.02];
const L7_EAT_END=2.7;
const L7_KNIFE_END=1.9, L7_OUT_END=1.4;       // 看到柴刀 / 收在"下一步去磨刀"上

/* 进屋：整张地图换成皮特家室内 */
function l7EnterHouse(){
  const B=L7S;
  B.zone='house'; B.cutDone=false;
  l7BuildHouse();
  buildMapCanvas();
  props=l7Props();
  items=[]; particles.length=0; B.parts.length=0; B.zoms.length=0;
  player.x=L7_HOUSE_SPAWN.x; player.y=L7_HOUSE_SPAWN.y;
  player.carrying=true; player.dir=1; player.facing=-Math.PI/2; l7Stand();
  cam.x=Math.round(clamp(player.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(player.y-VH*0.4,0,MH*32-VH));
  LV.hidePlayer=false;
  B.climb=0; B.climbFrom=0; B.grabs=0; B.pete=1;
  flashMsg=''; flashT=0; thinkText=''; thinkT=0;
  l7Go('stand');
  GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  sfx('rustle',{vol:0.5}); sfx('heal',{vol:0.3});
}

/* ---------- 把控制权交回玩家：屋里这一截是能走的，一直走到东墙 ---------- */
const L7_ROOMCAM_X=L7_1F.x0*32+16;              // 整间屋子刚好铺满画面的那个 x
const L7CAM={x:L7_ROOMCAM_X,y:L7_1F.y0*32-8};
function l7FreeStart(){
  const B=L7S, p=player;
  B.cine=false; B.free=true; B.stage='free'; B.st=0; B.outT=0; B.homeT=0;
  B.talk=null; B.eHeld=false; B.nearKnife=false; B.nearLock=false; B.nearProp=null;
  LV.camLock=L7CAM; LV.hidePlayer=false;
  GAME.state='PLAY'; GAME.cineT=0; GAME.fadeTarget=0; GAME.shake=0;
  p.dir=3; p.facing=0; l7Stand();
  B.stairOn=false; B.spx=p.x; B.spy=p.y; B.bobA=0; LV.playerYOff=0;
  L7CAM.x=L7_ROOMCAM_X;
  L7CAM.y=Math.round(l7FreeCamY(p.y));
  cam.x=L7CAM.x; cam.y=L7CAM.y;
  thinkSay('就是这把。皮特说沾了太多血……',3.6);
  sfx('wind',{vol:0.22});
}
/* 屋子只有 19 格宽，摄像机 x 必须钉死，跟人走会把两边的虚空带进画面；
   y 则要一路从二楼天花板放到一楼地面，两层楼才真能串着走 */
function l7FreeCamY(y){ return clamp(y-VH*0.54,L7_2FTOP,L7_1F.y1*32-VH+8); }
function l7On2F(){ return player.y<L7_1F.y0*32-16; }
/* 够得着的东西里挑最近的一件：站在这儿既能翻垃圾又能按床时，提示不能两句一起响 */
function l7NearProp(){
  const p=player; let best=null,bd=1e9;
  const tbl=L7S.zone==='tb'?l7TbProps():L7_INSPECT;
  for(const o of tbl){
    if(o.need&&!L7S[o.need]) continue;               // 还没到该搭手的时候
    if(o.not&&L7S[o.not]) continue;                  // 过了这一拍就别再搭手（冰箱演完就不再重播）
    const d=dist(p.x,p.y,o.x,o.y);
    if(d<o.r&&d<bd){ bd=d; best=o; }
  }
  return best;
}
/* 楼梯只认建模：斜梯带随 y 一路往左挪，人在带上就跟着它一寸寸偏；
   从带子外面顶进来（撞扶手、撞楼梯侧面）就把这一帧的位移整段退回去，绝不把人瞬移。
   顺带按走路的节拍给 LV.playerYOff 一个上下起伏，看着才是一级一级踩上去的 */
function l7StairGuide(dt){
  const B=L7S, p=player;
  if(l7InStair(p.x,p.y)&&(p.x<l7BandA(p.y)||p.x>l7BandB(p.y))){
    if(B.stairOn) p.x=clamp(p.x,l7BandA(p.y),l7BandB(p.y));
    else if(l7BandOK(B.spx,B.spy)&&Math.hypot(p.x-B.spx,p.y-B.spy)<12){ p.x=B.spx; p.y=B.spy; }
    else p.x=clamp(p.x,l7BandA(p.y),l7BandB(p.y));
  }
  B.stairOn=l7InStair(p.x,p.y);
  B.spx=p.x; B.spy=p.y;
  const want=B.stairOn&&p.moving?1:0;
  B.bobA+= (want-B.bobA)*Math.min(1,dt*(want>B.bobA?9:6));
  LV.playerYOff=-Math.abs(Math.sin(p.animT*Math.PI))*3*B.bobA;
}
function l7FreeUpdate(dt){
  const B=L7S, p=player;
  LV.sneak=false;                      // 进屋就不用压脚步了，Shift 还给跑
  if(B.zone==='tb'){ l7TbFreeUpdate(dt); return; }
  l7StairGuide(dt);
  B.homeT+=dt;
  L7CAM.y=Math.round(l7FreeCamY(p.y));
  B.nearKnife=!B.ret&&dist(p.x,p.y,L7_MACH.tx*32+8,L7_MACH.ty*32+16)<72;   // 砍刀已经在他手里，墙上那钩子别再搭手
  B.nearLock=!B.roomOpen&&dist(p.x,p.y,L7_LBDOR.x,L7_LBDOR.y)<58;          // 门开了就不用再对着锁按 E
  B.nearPistol=!!B.roomFree&&!B.pistol&&dist(p.x,p.y,L7_PISTOL.x,L7_PISTOL.y)<62;
  B.retSearch=!!B.ret&&B.retPh==='lock'&&B.stage==='retfree';   // 找密码这一拍：上过二楼、还没开锁
  B.nearProp=l7NearProp();
  /* 拿枪这一截：门里还关着玛丽和皮特，走近那间房就听得见铁链和闷吼 */
  if(B.roomFree){
    B.roomAmbT-=dt;
    if(B.roomAmbT<=0){
      B.roomAmbT=1.7+Math.random()*1.4;
      if(dist(p.x,p.y,L7_ROOM_CHAIR.tx*32+16,L7_ROOM_CHAIR.ty*32+16)<300){
        if(Math.random()<0.5) sfx('growl',{vol:0.11,pan:-0.4});
        else sfx('panclink',{vol:0.09,pan:-0.4});
      }
    }
    if(B.pistol&&B.stage==='roomfree'&&p.x<33*32-18&&p.y>10.4*32&&p.y<12.6*32){ l7BeginRoomEnd(); return; }
  }
  /* 杀回来这一截：门后的铁链声一直响，人一上二楼就把那五句放出来 */
  if(B.ret){
    B.retT+=dt;
    B.retAmbT-=dt;
    if(B.retAmbT<=0){
      B.retAmbT=1.7+Math.random()*1.7;
      if(dist(p.x,p.y,L7_LBDOR.x,L7_LBDOR.y)<280){
        if(Math.random()<0.55) sfx('panclink',{vol:0.1,pan:-0.25});
        else sfx('growl',{vol:0.09,pan:-0.25});
      }
    }
    if(B.retPh==='up'&&l7On2F()&&p.y<17*32){
      B.retPh='up2'; B.retT=0; B.eHeld=true;
      l7Talk(L7_TALK13); sfx('growl',{vol:0.34});
      return;
    }
    if(B.retPh==='up'&&B.retT>24&&B.retT-dt<=24) thinkSay('……去二楼。楼梯在这屋子的东边。',3.8);
    if(B.retPh==='lock'&&B.retT>26&&B.retT-dt<=26) thinkSay('锁是四位数。屋里应该有地方写着。',4.0);
  }
  const e=!!keys['e'];
  if(B.talk){ l7TalkUpdate(dt); B.eHeld=true; return; }
  if(e&&!B.eHeld){
    if(B.nearPistol){ B.eHeld=true; l7TakePistol(); return; }   // 柜面上那把枪排最前
    if(B.nearKnife&&!B.ret){ l7BeginGrind(); return; }      // 只有柴刀会改流程，它排最前
    if(B.nearLock){
      B.eHeld=true;
      if(B.ret){ if(B.retPh==='lock') l7BeginLock(); }        // 剧情没走到这儿之前，锁只是背景
      else { l7Talk(L7_LOCKTALK); sfx('panclink',{vol:0.55}); }
      return;
    }
    if(B.nearProp){
      B.eHeld=true;
      if(B.ret&&B.nearProp.clue&&B.retClues) B.retClues[B.nearProp.clue]=1;
      l7Talk((B.ret&&B.nearProp.retLines)?B.nearProp.retLines:B.nearProp.lines);
      sfx(B.nearProp.sfx,{vol:0.5});
      return;
    }
  }
  B.eHeld=e;
  if(!B.ret&&B.homeT>7&&B.homeT-dt<=7) thinkSay('……磨完这刀，就能动身了。',3.4);
}

/* ==================== 对面那家：进门 / 屋里可走 / 上二楼 ==================== */
function l7TbCamY(y){ return clamp(y-VH*0.54,L7_TBCAMY0,L7_TBCAMY1); }
/* 旋梯上的脚点：k=0 在梯脚，k=1 站上二楼那块落地板。
   这套几何和 l7TbCoilSprite 里的圆是同一份，改了那边要改这边 */
function l7TbCoilAt(k){
  const a=-Math.PI/2+k*Math.PI*2, r=40;
  return {x:L7_TBCOIL.x+64+Math.cos(a)*r, y:L7_TBCOIL.y+88+Math.sin(a)*r*0.55-k*52};
}
/* 皮特自己去车库：只挪 peteX/peteY，不碰玩家那套 way */
function l7PeteTo(dt,wp,spd){
  const B=L7S, t=wp[B.pWay];
  if(!t){ B.pWay=0; return true; }
  const dx=t.x-B.peteX, dy=t.y-B.peteY, d=Math.hypot(dx,dy);
  if(d<6){ B.pWay++; return B.pWay>=wp.length; }
  const s=Math.min(d,spd*dt);
  B.peteX+=dx/d*s; B.peteY+=dy/d*s;
  return false;
}
/* 整层换地图：黑到底再出来，人已经站在门槛内侧 */
function l7EnterTb(){
  const B=L7S, p=player;
  B.zone='tb'; B.free=false; B.cine=true; B.cutDone=false;
  l7BuildTb(); buildMapCanvas();
  props=l7Props();
  items=[]; particles.length=0; B.parts.length=0; B.zoms.length=0;
  B.tbIn=1; B.tbGar=0; B.tbUp=0; B.tbGone=false; B.tbWalk=false; B.tbInDone=false; B.tbT=0;
  B.way=0; B.pWay=0; B.tbStep=false;
  B.pete=1; B.peteX=L7_TBDOOR.x+34; B.peteY=30*32+2;   // 他跟 in 门槛进来，先钉在维特身后那半格
  B.talk=null; B.nearProp=null; B.nearKnife=false; B.nearLock=false; B.eHeld=false;
  p.x=L7_TB_VIT[0].x; p.y=L7_TB_VIT[0].y; p.dir=1; p.facing=-Math.PI/2; l7Stand();   // 刚跨进门，脸朝屋里
  cam.x=L7_TBCAMX; cam.y=Math.round(L7_TBCAMY1);       // 画面压在门槛那一头：两个人是从下沿走进来的
  LV.camLock=null; LV.hidePlayer=false; LV.sneak=false;
  flashMsg=''; flashT=0; thinkText=''; thinkT=0;
  l7Go('tbin');
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  sfx('doorcreak',{vol:0.35}); sfx('wind',{vol:0.3});
}
/* 屋里这两截交给玩家：up=false 在一楼（四件东西能搭手，改流程的是旋梯和冰箱），
   up=true 在二楼（书房、书桌、床、相框，加梯口那一下下楼） */
function l7TbCamYFor(y){ return L7S.tb2?L7_TB2CAM:Math.round(l7TbCamY(y)); }
function l7TbFree(up,quiet){
  const B=L7S, p=player;
  B.tb2=!!up;
  if(up) B.tbUp2=true;                    // 上去过这一回，楼下的冰箱这才轮到说话
  B.cine=false; B.free=true; B.stage=up?'tb2free':'tbfree'; B.st=0; B.homeT=0;
  B.talk=null; B.eHeld=false; B.nearProp=null;
  B.pete=0;                               // 交回控制权时皮特已经在车库，地图上不能还留着他
  LV.camLock=L7TBCAM; LV.hidePlayer=false; LV.sneak=false;
  GAME.state='PLAY'; GAME.cineT=0; GAME.fadeTarget=0; GAME.shake=0;
  p.dir=1; p.facing=-Math.PI/2; l7Stand();
  L7TBCAM.x=L7_TBCAMX; L7TBCAM.y=l7TbCamYFor(p.y);
  cam.x=L7TBCAM.x; cam.y=L7TBCAM.y;
  if(!quiet) thinkSay(up?'……这楼里安静得能听见自己的呼吸。'
    :(B.tbUp2?'……什么味儿？是从冰箱那边过来的。':'楼上。皮特让我先上去看看。'),3.4);
  sfx('wind',{vol:0.2});
}
function l7TbFreeUpdate(dt){
  const B=L7S;
  B.homeT+=dt;
  B.tbFly+=dt;
  L7TBCAM.y=l7TbCamYFor(player.y);
  B.nearProp=l7NearProp();
  const e=!!keys['e'];
  if(B.talk){ l7TalkUpdate(dt); B.eHeld=true; return; }
  if(e&&!B.eHeld&&B.nearProp){
    B.eHeld=true; sfx(B.nearProp.sfx,{vol:0.5});
    const go=B.nearProp.go;
    if(go==='spiral'){ l7BeginSpiral(); return; }
    if(go==='tbdown'){ l7BeginTbDown(); return; }
    if(go==='photo'){ l7BeginPhoto(); return; }
    if(go==='fridge'){ l7BeginFridge(); return; }
    if(go==='fight'){ l7StartFight(); return; }
    l7Talk(B.nearProp.lines); return;
  }
  B.eHeld=e;
  if(B.homeT>9&&B.homeT-dt<=9)
    thinkSay(B.tb2?'……下楼去。这一屋子事，得问皮特。'
      :(B.tbUp2?'……哪里来的味道？冰箱那边。':'……门让皮特带上了。就剩楼上了。'),3.4);
}
function l7BeginSpiral(){
  const B=L7S;
  B.cine=true; B.free=false; B.talk=null; B.way=0; B.tbStep=false; B.tbT=0;
  B.tb2=false; B.tbUp=0; B.stepT=0;
  LV.camLock=null; LV.hidePlayer=false;
  GAME.state='CINE'; GAME.cineT=0; GAME.fadeTarget=0; GAME.shake=0;
  l7Go('spiral');
  sfx('rustle',{vol:0.4});
}
/* 下楼那一拍：人也交给旋梯，只不过方向反过来 */
function l7BeginTbDown(){
  const B=L7S;
  B.cine=true; B.free=false; B.talk=null; B.tbT=0; B.stepT=0; B.tbUp=1;
  LV.camLock=null;
  GAME.state='CINE'; GAME.cineT=0; GAME.fadeTarget=0; GAME.shake=0;
  l7Go('tbdown');
  sfx('woodcrack',{vol:0.34});
}
/* 相片：整屏第一人称，人在原地不动（这一屏根本不画世界），看完再放回去 */
function l7BeginPhoto(){
  const B=L7S;
  B.cine=true; B.free=false; B.talk=null; B.eHeld=false;
  LV.camLock=null;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  l7Go('photo');
  sfx('rustle',{vol:0.5});
}
function l7EndPhoto(){
  const B=L7S;
  const first=!B.tbSeen; B.tbSeen=true;
  l7TbFree(true,true);                  // 先回到二楼那屏，再把两句嘀咕压上去
  if(first) l7Talk(L7_TALK8);
}
/* 冰箱：人一到位就够着把手，门推开→那一柜子烂的→两句→门外那一声 */
function l7BeginFridge(){
  const B=L7S, p=player;
  B.cine=true; B.free=false; B.talk=null; B.way=0; B.eHeld=false;
  B.tb2=false; B.tbUp=0; B.tbFr=0; B.tbSlam=false;
  p.x=L7_TBFR.x; p.y=L7_TBFR.y; p.dir=1; l7Stand();
  LV.camLock=null;
  GAME.state='CINE'; GAME.cineT=0; GAME.fadeTarget=0; GAME.shake=0;
  l7Go('fridge');
  sfx('doorcreak',{vol:0.6});
}
/* ============ 跳过落点：每组开场那一帧，和顺着播下来是同一个状态 ============ */
/* 上到二楼：人站在梯口平台南头，洞口就在脚前 */
function l7EnterTb2(){
  const B=L7S, p=player;
  B.tbUp=0; B.tbT=0; B.tbStep=false; B.pete=0;
  p.x=L7_TB2_AT.x; p.y=L7_TB2_AT.y;
  l7TbFree(true);
}
/* 回到一楼：人放在梯脚那一格 */
function l7EnterTb1F(){
  const B=L7S, p=player;
  B.tb2=false; B.tbUp=0; B.tbT=0; B.tbStep=false; B.pete=0; B.tbUp2=true;
  p.x=L7_TBSTEP.x; p.y=L7_TBSTEP.y;
  l7TbFree(false);
}
/* 门已经摔上了：直接站在门口那一格，七句话在等着 */
function l7EnterBar(){
  const B=L7S, p=player;
  B.tbIn=0; B.tbSlam=true; B.barLine=-1; B.pete=0;
  p.x=L7_TB_RUN[0].x; p.y=L7_TB_RUN[0].y; p.dir=0; l7Stand();
  B.cine=true; B.free=false; B.talk=null;
  LV.camLock=null; LV.hidePlayer=false;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  l7Go('bar');
}
/* 收尾那一屏：透过门上的玻璃看皮特一个人回对面 */
function l7EnterGlass(){
  const B=L7S;
  B.cine=true; B.free=false; B.talk=null; B.pete=0; B.stepT=0;
  LV.camLock=null;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  l7Go('glass');
  sfx('wind',{vol:0.26});
}

function l7Finish(){
  const B=L7S;
  if(B.ended) return;
  B.ended=true; B.cine=false; B.free=false; B.talk=null; B.flash=0;
  if(cvs&&cvs.style) cvs.style.cursor='';
  /* 车开出东段长街：这一段不回到任何一张 MAP，结算面板压在最后那一帧街景上 */
  if(B.followFin){
    B.cine=false; B.free=false; B.talk=null; B.followPh='fin';
    LV.hidePlayer=false; LV.camLock=null;
    GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
    LV.resultTitleWin='上 路 了';
    LV.story.win='野马驶出东段长街。城心的灯还亮着，绫音在七楼等着。';
    finishCine(true); return;
  }
  /* 收尾的面板压在门口那一屏：门已经摔上，玻璃后面是黑的，人就站在这儿 */
  if(B.zone==='tb'){
    B.tb2=false; B.tbUp=0; B.pete=0; B.tbIn=0; B.tbGar=1;
    LV.hidePlayer=false; LV.camLock=L7TBCAM;
    L7TBCAM.x=L7_TBCAMX; L7TBCAM.y=Math.round(L7_TBCAMY1);
    cam.x=L7TBCAM.x; cam.y=L7TBCAM.y;
    player.x=L7_TB_RUN[0].x; player.y=L7_TB_RUN[0].y;
    player.dir=0; player.facing=Math.PI/2; l7Stand();
    GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
    finishCine(true); return;
  }
  LV.camLock=null; LV.hidePlayer=false;
  if(cvs&&cvs.style) cvs.style.cursor='';
  /* 皮特家二楼：锁开了，人就站在门口——结算面板压在这一帧上，别再换回街道 */
  if(B.zone==='house'){
    B.cine=false; B.free=false; B.talk=null; B.pete=0;
    const p=player;
    if(B.roomFin){                      // 门后那间房：面板压在屋里这一帧（结局只写到举枪为止）
      p.x=L7_ROOM_AT.x; p.y=L7_ROOM_AT.y; p.dir=2; p.facing=Math.PI; l7Stand();
      B.roomFree=true; B.pistol=true;
      LV.resultTitleWin='没 事 了';
      LV.story.win='枪响了。玛丽终于不再动了。皮特躺在那儿，很久没有起来。';
    }else{
      p.x=L7_LBDOR.x+22; p.y=L7_LBDOR.y+4; p.dir=2; p.facing=Math.PI; l7Stand();
    }
    LV.camLock=L7CAM;
    L7CAM.x=L7_ROOMCAM_X; L7CAM.y=Math.round(l7FreeCamY(p.y));
    cam.x=L7CAM.x; cam.y=L7CAM.y;
    GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
    finishCine(true); return;
  }
  // 世界换回街道：结算面板和主菜单都画在这条街上
  B.zone='street';
  l7BuildStreet(); buildMapCanvas(); props=l7Props();
  items=[]; particles.length=0; B.parts.length=0;
  player.x=L7_LAD.x-2; player.y=L7_LAD.y+14; player.carrying=false;
  player.dir=1; player.facing=-Math.PI/2; l7Stand();
  cam.x=Math.round(clamp(player.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(player.y-VH*0.5,0,MH*32-VH));
  GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  finishCine(true);
}
/* ==================== 杀回皮特家：玻璃看完 → 想明白 → 出门砍杀 ==================== */
/* 玻璃那一屏播完不再结算：转过身来四句（用户原稿），然后控制权交回屋里，南墙正门按 E 冲出去 */
function l7BeginWake(){
  const B=L7S, p=player;
  B.zone='tb'; l7BuildTb(); buildMapCanvas(); props=l7Props();
  items=[]; particles.length=0; B.parts.length=0; B.zoms.length=0;
  B.cine=true; B.free=false; B.talk=null; B.pete=0; B.fight=false; B.night=false;
  B.tb2=false; B.tbUp=0; B.tbIn=0; B.tbGar=1;
  LV.camLock=null; LV.hidePlayer=false; LV.sneak=false;
  p.carrying=false; p.x=L7_TB_RUN[0].x; p.y=L7_TB_RUN[0].y; p.dir=1; p.facing=-Math.PI/2; l7Stand();
  cam.x=L7_TBCAMX; cam.y=Math.round(L7_TBCAMY1);
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  l7Go('wake'); l7Talk(L7_TALK11);
  sfx('growl',{vol:0.4}); sfx('wind',{vol:0.25});
}
function l7WakeFree(){
  const B=L7S, p=player;
  B.wakeDone=true;
  l7TbFree(false,true);
  p.x=L7_TBDOOR.x+24; p.y=29*32+26; p.dir=1; p.facing=-Math.PI/2; l7Stand();
  L7TBCAM.y=l7TbCamYFor(p.y); cam.x=L7_TBCAMX; cam.y=L7TBCAM.y;
  thinkSay('……得赶快回皮特家。门就在南边。',4.0);
  sfx('growl',{vol:0.3});
}
/* 冲出对面家：世界换回大街，二十只醒来丧尸铺在两家之间，砍出一条路回皮特家 */
function l7StartFight(){
  const B=L7S, p=player;
  B.zone='street';
  if(!l7StreetLoaded()) l7BuildStreet();
  buildMapCanvas(); props=l7Props();
  items=[]; particles.length=0; B.parts.length=0;
  B.fight=true; B.night=false; B.knife=true; B.cine=false; B.free=false;
  B.stage='fight'; B.st=0; B.talk=null; B.eHeld=true;
  B.fightCd=0; B.charge=0; B.charging=false; B.slash=null;
  B.fightKills=0; B.fightInv=0; B.fightHit=0; B.fightHitT=0; B.fightCapZ=null;
  B.lHeld=false; B.rHeld=false; B.nearPete=false;
  B.cap=0; B.blockade=false; B.herd=false; B.zoms.length=0;
  LV.sneak=false; LV.camLock=null; LV.hidePlayer=false;
  p.carrying=false; p.shield=false; p.shieldT=0; p.shoeT=0;
  p.x=L7_TBDOR.x; p.y=L7_TBDOR.y; p.dir=1; p.facing=-Math.PI/2; l7Stand();
  l7FightZoms(); l7FightPicks();
  cam.x=Math.round(clamp(p.x-VW/2,0,MW*32-VW));
  cam.y=Math.round(clamp(p.y-VH*0.5,0,MH*32-VH));
  GAME.state='PLAY'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  thinkText=''; thinkT=0;
  thinkSay('砍出一条路，回街对面的皮特家。',3.8);
  sfx('doorcreak',{vol:0.5}); sfx('screech',{vol:0.4});
}
/* 二十只铺在两家之间的街上：固定种子，离门口远一点，别一睁眼就被扑 */
function l7FightZoms(){
  const B=L7S; B.zoms.length=0;
  const rnd=l7Rng(20261107); let guard=0;
  while(B.zoms.length<L7_FIGHT.n&&guard++<800){
    const x=1160+rnd()*520, y=1130+rnd()*350;
    if(dist(x,y,L7_TBDOR.x,L7_TBDOR.y)<185) continue;
    if(boxCollide({box:{w:12,h:9}},x,y)) continue;
    let crowd=false; for(const z of B.zoms) if(dist(z.x,z.y,x,y)<46){ crowd=true; break; }
    if(crowd) continue;
    const z=l7MakeZom(x,y,false,'chase');
    z.hp=L7_FIGHT.hp; z.atk=null; z.atkCd=(0.6+rnd()*1.4)/L7_FIGHT_RATE; z.wind=0; z.animT=rnd()*2;
    B.zoms.push(z);
  }
}
function l7FightPicks(){
  L7S.fightPicks=[
    {type:'shoe',x:1256,y:1316,active:true,respawnT:0},
    {type:'shield',x:1544,y:1284,active:true,respawnT:0},
    {type:'shoe',x:1476,y:1444,active:true,respawnT:0},
    {type:'shield',x:1300,y:1188,active:true,respawnT:0},
  ];
}
function l7FightPickUpdate(dt){
  const B=L7S, p=player;
  for(const it of B.fightPicks){
    if(!it.active){
      it.respawnT-=dt;
      if(it.respawnT<=0){ it.active=true; spawnParticles(it.x,it.y-4,{n:6,cols:['#ffffff','#ffe27a'],spd:30,life:0.4,size:1}); }
      continue;
    }
    if(dist(it.x,it.y,p.x,p.y)<20){
      if(it.type==='shoe'){ p.shoeT=8; spawnParticles(p.x,p.y-2,{n:8,cols:['#57d6c9','#8ef0e6'],spd:40,life:0.4,size:2}); }
      else { if(p.shield) continue; p.shield=true; p.shieldT=0; spawnParticles(p.x,p.y-14,{n:10,cols:['#9ad6ff','#ffffff'],spd:50,life:0.5,size:2}); }
      it.active=false; it.respawnT=22; sfx('pickup',{vol:0.8});
    }
  }
}
function l7FightUpdate(dt){
  const B=L7S, p=player;
  B.fightCd=Math.max(0,B.fightCd-dt);
  B.fightInv=Math.max(0,B.fightInv-dt);
  if(B.slash){ B.slash.t+=dt; if(B.slash.t>=B.slash.life) B.slash=null; }
  if(B.fightHit){ l7FightHitUpdate(dt); return; }
  /* 左键轻点=挥砍；按住右键蓄力、松开=前方扇形重砍 */
  const ld=!!mouse.down, rd=!!mouse.rdown;
  if(rd&&!B.rHeld){ B.charging=true; B.charge=0; sfx('charge',{vol:0.3}); }
  if(B.charging){
    if(rd) B.charge=Math.min(1,B.charge+dt/L7_FIGHT.chargeT);
    else { B.charging=false; if(B.charge>0.2&&B.fightCd<=0) l7Swing(true); B.charge=0; }
  }
  if(ld&&!B.lHeld&&!B.charging&&B.fightCd<=0) l7Swing(false);
  B.lHeld=ld; B.rHeld=rd;
  l7FightPickUpdate(dt);
  for(const z of B.zoms) l7FightZomUpdate(z,dt);
  for(let i=B.zoms.length-1;i>=0;i--){ const z=B.zoms[i]; if(z.state==='ko'&&z.koT<=0) B.zoms.splice(i,1); }
  B.nearPete=dist(p.x,p.y,L7_FRONT.x,L7_FRONT.y)<62;
  const e=!!keys['e'];
  if(e&&!B.eHeld&&B.nearPete){ l7EnterReturn(); return; }   // 冲进门：故事还没完，别在这儿结算
  B.eHeld=e;
}
/* 丧尸：追 → 蓄力 1 秒（扑咬近身 / 冲撞中距）→ 前冲。蓄力时锁定方向，人能侧身躲开 */
function l7FightZomUpdate(z,dt){
  const B=L7S, p=player, F=L7_FIGHT;
  if(z.state==='ko'){ z.koT-=dt; z.animT+=dt*0.4; return; }
  const dx=p.x-z.x, dy=(p.y-6)-z.y, d=Math.hypot(dx,dy)||1;
  z.atkCd=Math.max(0,(z.atkCd||0)-dt);
  if(z.state==='wind'){
    z.wind-=dt; z.moving=false; z.facing=Math.atan2(dy,dx); z.animT+=dt*2.5*L7_FIGHT_RATE;
    if(z.wind<=0){
      z.lx=dx/d; z.ly=dy/d;
      if(z.atk==='bite'){ z.state='lunge'; z.lt=F.biteT; }
      else { z.state='dash'; z.lt=F.dashT; z.dashD=0; }
      sfx('screech',{vol:0.28,pan:clamp((z.x-p.x)/300,-1,1)});
    }
    return;
  }
  if(z.state==='lunge'||z.state==='dash'){
    const sp=z.state==='dash'?F.dashSp:F.biteSp;
    const nx=z.x+z.lx*sp*dt, ny=z.y+z.ly*sp*dt;
    if(!boxCollide(z,nx,ny)){ z.x=nx; z.y=ny; }
    z.moving=true; z.animT+=dt*6*L7_FIGHT_RATE; z.lt-=dt;
    if(z.state==='dash') z.dashD+=sp*dt;
    if(B.fightInv<=0&&!B.fightHit&&dist(z.x,z.y,p.x,p.y-6)<(z.state==='dash'?26:22)){ l7FightHit(z); return; }
    if(z.lt<=0||(z.state==='dash'&&z.dashD>=F.dashD)){ z.state='chase'; z.atk=null; }
    return;
  }
  z.facing=Math.atan2(dy,dx);
  if(d<F.dashR&&z.atkCd<=0){
    z.state='wind'; z.wind=F.wind; z.atk=d<F.biteR?'bite':'dash'; z.atkCd=F.atkCd; z.moving=false;
    sfx('growl',{vol:0.22,pan:clamp((z.x-p.x)/300,-1,1)});
    return;
  }
  const sp=L7_FSPD;
  const nx=z.x+dx/d*sp*dt, ny=z.y+dy/d*sp*dt;
  let moved=false;
  if(!boxCollide(z,nx,z.y)){ z.x=nx; moved=true; }
  if(!boxCollide(z,z.x,ny)){ z.y=ny; moved=true; }
  if(!moved){
    const sgn=z.slideDir||(z.slideDir=Math.random()<0.5?-1:1);
    if(!boxCollide(z,z.x,z.y+sgn*sp*dt)) z.y+=sgn*sp*dt;
    else if(!boxCollide(z,z.x-sgn*sp*dt,z.y)) z.x-=sgn*sp*dt;
  }
  z.moving=moved; if(moved) z.animT+=dt*(sp/38);
}
function l7Swing(fan){
  const B=L7S, p=player, F=L7_FIGHT;
  const m=mWorld();
  const ang=Math.atan2(m.y-(p.y-14),m.x-p.x);
  p.facing=ang; p.dir=dirIndex(ang);
  const range=fan?F.fanR:F.swingR, half=fan?F.fanHalf:F.swingHalf, dmg=fan?F.fan:F.swing;
  B.fightCd=fan?F.fanCd:F.cd;
  B.slash={x:p.x,y:p.y-18,ang,t:0,life:fan?0.28:0.18,sc:fan?1.5:1,fan};
  let hit=0;
  for(const z of B.zoms){
    if(z.state==='ko') continue;
    const dx=z.x-p.x, dy=(z.y-8)-(p.y-14), d=Math.hypot(dx,dy)||1;
    if(d>range||Math.abs(angDiff(Math.atan2(dy,dx),ang))>half) continue;
    z.hp-=dmg; hit++;
    spawnParticles(z.x,z.y-12,{n:8,cols:['#5e1412','#8a1c18','#ffffff'],spd:80,life:0.35,size:2,grav:140});
    if(z.hp<=0) l7FightKill(z);
    else { z.state='chase'; z.atk=null; z.x+=dx/d*9; z.y+=dy/d*9; }
  }
  sfx('slash',{vol:fan?0.95:0.8}); if(fan) sfx('woodcrack',{vol:0.3});
  GAME.shake=Math.max(GAME.shake,fan?5:3);
  if(hit) GAME.hitstop=Math.max(GAME.hitstop,0.04);
}
function l7FightKill(z){
  const B=L7S;
  z.state='ko'; z.koT=4; z.hp=0; B.fightKills++;
  spawnParticles(z.x,z.y-10,{n:14,cols:['#8a2020','#5e1412','#a8564a','#d0b090'],spd:110,life:0.5,size:2,grav:160});
  sfx('rip',{vol:0.5,pan:clamp((z.x-player.x)/300,-1,1)});
}
/* 被碰到：有盾挡一次（盾碎），没盾就扑倒 → 黑幕 → 退回对面家屋里 */
function l7FightHit(z){
  const B=L7S, p=player;
  if(p.shield){
    p.shield=false; B.fightInv=1.1;
    z.state='chase'; z.atk=null; z.atkCd=1.6/L7_FIGHT_RATE;
    const dx=z.x-p.x, dy=z.y-p.y, d=Math.hypot(dx,dy)||1;
    if(!boxCollide(z,z.x+dx/d*22,z.y+dy/d*22)){ z.x+=dx/d*22; z.y+=dy/d*22; }
    spawnParticles(p.x,p.y-14,{n:16,cols:['#9ad6ff','#ffffff','#57d6c9'],spd:95,life:0.5,size:2});
    sfx('shieldbreak',{vol:0.8}); GAME.shake=5;
    flashMsg='保护盾碎了！'; flashT=1.4;
    return;
  }
  B.fightHit=1; B.fightHitT=0; B.fightCapZ=z; B.fightX=p.x; B.fightY=p.y;
  sfx('bite',{vol:0.7}); sfx('screech',{vol:0.5}); GAME.shake=7;
  flashMsg='被扑倒了！'; flashT=1.6;
}
function l7FightHitUpdate(dt){
  const B=L7S, p=player;
  B.fightHitT+=dt; p.x=B.fightX; p.y=B.fightY; l7Stand();
  const z=B.fightCapZ;
  if(z){
    const dx=p.x-z.x, dy=(p.y-12)-z.y, d=Math.hypot(dx,dy)||1;
    z.facing=Math.atan2(dy,dx); z.moving=true; z.animT+=dt*7;
    if(d>14){ const sp=Math.min(d-12,160*dt); z.x+=dx/d*sp; z.y+=dy/d*sp; }
  }
  if(B.fightHit===1){ if(B.fightHitT>0.8){ B.fightHit=2; GAME.fadeTarget=1; } return; }
  if(GAME.fade>0.9) l7FightReset();
}
function l7FightReset(){
  const B=L7S, p=player;
  B.fightHit=0; B.fightCapZ=null; B.fightRetry++;
  B.fight=false; B.zone='tb'; B.wakeDone=true; B.slash=null; B.charging=false; B.charge=0;
  l7BuildTb(); buildMapCanvas(); props=l7Props();
  items=[]; particles.length=0; B.parts.length=0; B.zoms.length=0;
  p.shield=false; p.shieldT=0; p.shoeT=0; p.carrying=false;
  l7TbFree(false,true);
  p.x=L7_TBDOOR.x+24; p.y=29*32+26; p.dir=1; p.facing=-Math.PI/2; l7Stand();
  L7TBCAM.y=l7TbCamYFor(p.y); cam.x=L7_TBCAMX; cam.y=L7TBCAM.y;
  GAME.fadeTarget=0; GAME.shake=0;
  flashMsg='退回屋里'; flashT=1.8;
  thinkSay('……不行。喘口气，再冲一次。',4.2);
  sfx('wind',{vol:0.3});
}
/* 战斗段贴在世界上的那一层：道具、蓄力圈、丧尸蓄力警示、挥砍弧光、皮特家门口那个 E */
function l7FightDraw(){
  const B=L7S, p=player;
  for(const it of B.fightPicks){
    if(!it.active) continue;
    const bob=Math.sin(GAME.time*3+it.x)*2;
    const spr=it.type==='shoe'?ART.shoe:ART.sugar;
    ctx.globalAlpha=0.3+0.15*Math.sin(GAME.time*4);
    ctx.fillStyle=it.type==='shoe'?'#57d6c9':'#9ad6ff';
    ctx.beginPath(); ctx.ellipse(it.x,it.y+2,12,5,0,0,7); ctx.fill();
    ctx.globalAlpha=1;
    if(spr) ctx.drawImage(spr,Math.round(it.x-spr.width/2),Math.round(it.y-20+bob));
  }
  if(B.charging&&B.charge>0.02){
    ctx.globalAlpha=0.55; ctx.strokeStyle=B.charge>=1?'#ffe27a':'#ff9a6a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(p.x,p.y-10,20,-Math.PI/2,-Math.PI/2+B.charge*Math.PI*2); ctx.stroke();
    ctx.globalAlpha=1;
  }
  for(const z of B.zoms){
    if(z.state!=='wind') continue;
    const k=1-z.wind/L7_FIGHT.wind;
    ctx.globalAlpha=0.4+0.4*k; ctx.strokeStyle=z.atk==='dash'?'#ff5a3c':'#ff8a5a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(z.x,z.y-8,16+6*k,0,Math.PI*2); ctx.stroke();
    ctx.globalAlpha=0.9; ctx.fillStyle='#ff5a3c'; ctx.font='bold 10px '+FONT; ctx.textAlign='center';
    ctx.fillText('!',z.x,z.y-30); ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  if(B.slash){
    const s=B.slash, k=1-s.t/s.life, r=(s.fan?60:46)*s.sc, hf=s.fan?1.05:0.7;
    ctx.globalAlpha=k*0.85; ctx.strokeStyle=s.fan?'#ffd27a':'#e8eef2'; ctx.lineWidth=s.fan?4:3;
    ctx.beginPath(); ctx.arc(s.x,s.y,r,s.ang-hf,s.ang+hf); ctx.stroke();
    ctx.globalAlpha=k*0.22; ctx.fillStyle=s.fan?'#ffb060':'#cfe0f2';
    ctx.beginPath(); ctx.moveTo(s.x,s.y); ctx.arc(s.x,s.y,r,s.ang-hf,s.ang+hf); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=1;
  }
  if(B.nearPete){
    ctx.globalAlpha=0.6+0.3*Math.sin(GAME.time*5); ctx.fillStyle='#ffe27a';
    ctx.font='bold 12px '+FONT; ctx.textAlign='center';
    ctx.fillText('E',L7_FRONT.x,L7_FRONT.y-30); ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}

/* ==================== 杀回皮特家之后：客厅 → 二楼 → 那把锁 ==================== */
/* 砍到门口，按 E 冲进门：世界换回皮特家室内，从南墙门内侧走到客厅（用户口述的第一段） */
function l7EnterReturn(){
  const B=L7S, p=player;
  B.fight=false; B.zoms.length=0; B.ended=false;
  B.zone='house'; B.cine=true; B.free=false;
  B.ret=1; B.retPh='in'; B.retT=0; B.retAmbT=0.9; B.retClues={};
  B.roomOpen=0; B.roomFree=false; B.nearPistol=false; B.pistol=false; B.roomFin=0;
  B.needle=false; B.roomRage=''; B.roomRageT=0; B.roomAmbT=0;
  B.endPh=''; B.endT=0; B.endSFX=0; B.endFlash=0; B.endPost=0;
  l7BuildHouse(); buildMapCanvas(); props=l7Props();
  items=[]; particles.length=0; B.parts.length=0;
  B.talk=null; B.eHeld=true; B.nearKnife=false; B.nearLock=false; B.nearProp=null;
  B.pete=0; B.peteX=0; B.peteY=0; B.homeT=0; B.way=0; B.knife=true;
  B.machTaken=true;                 // 砍刀在手上，东墙那个钩子必须是空的（跳过 mach 时 machTaken 会漏成 false）
  B.stairOn=false; B.spx=p.x; B.spy=p.y; B.bobA=0; LV.playerYOff=0;
  B.sit=0; B.sitP=0; B.sunT=0;
  B.caseDown=0; B.caseLand=0; B.fridgeDoor=0; B.fridgeJig=0; B.lockDone=0;
  LV.sneak=false; LV.camLock=null; LV.hidePlayer=false;
  p.carrying=false; p.shield=false; p.shieldT=0; p.shoeT=0;
  p.x=L7_RET_WP[0].x; p.y=L7_RET_WP[0].y; p.dir=1; p.facing=-Math.PI/2; l7Stand();
  L7CAM.x=L7_ROOMCAM_X; L7CAM.y=Math.round(l7FreeCamY(p.y));
  cam.x=L7CAM.x; cam.y=L7CAM.y;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  if(cvs&&cvs.style) cvs.style.cursor='';
  l7Go('retin');
  sfx('doorcreak',{vol:0.45}); sfx('wind',{vol:0.25});
}
/* 跳过键的落点：直接站到客厅那块地砖上，再接同一段 retfree */
function l7EnterRetFree(){
  const B=L7S, p=player, e=L7_RET_WP[L7_RET_WP.length-1];
  p.x=e.x; p.y=e.y; B.way=0; p.dir=1; p.facing=-Math.PI/2; l7Stand();
  l7RetFree();
}
/* 走进客厅，把控制权交回玩家：客厅那三句（用户口述，逐字） */
function l7RetFree(){
  const B=L7S, p=player;
  B.cine=false; B.free=true; B.stage='retfree'; B.st=0;
  B.retPh='living'; B.retT=0; B.eHeld=true; B.talk=null; B.nearProp=null;
  LV.camLock=L7CAM; LV.hidePlayer=false; LV.sneak=false;
  GAME.state='PLAY'; GAME.cineT=0; GAME.fadeTarget=0; GAME.shake=0;
  p.dir=1; p.facing=-Math.PI/2; l7Stand();
  L7CAM.x=L7_ROOMCAM_X; L7CAM.y=Math.round(l7FreeCamY(p.y));
  cam.x=L7CAM.x; cam.y=L7CAM.y;
  l7Talk(L7_TALK12);
  sfx('growl',{vol:0.24});
}
/* 客厅三句 / 二楼五句收尾：按相位往下推，推完就是「去楼上」→「去锁门前」 */
function l7RetTalkDone(){
  const B=L7S;
  if(B.retPh==='living'){
    B.retPh='up'; B.retT=0;
    thinkSay('……声音在楼上。上去看看。',4.2);
    sfx('growl',{vol:0.22});
  }else if(B.retPh==='up2'){
    B.retPh='lock'; B.retT=0;
    thinkSay('……就在那扇锁着的门后面。',4.2);
    sfx('panclink',{vol:0.35});
  }
}
/* 靠近锁着的门按 E：四位数字键盘（整屏第一人称） */
function l7BeginLock(){
  const B=L7S, p=player;
  if(B.stage==='lock') return;
  B.cine=true; B.free=false; B.talk=null; B.eHeld=true;
  B.lockIn=''; B.lockErr=0; B.lockMsg=''; B.lockMsgT=0; B.lockShake=0; B.lockWait=0;
  B.lockDone=0; B.lockT=0; B.lockK={}; B.lockM=!!mouse.down;
  LV.camLock=null; LV.hidePlayer=false; LV.sneak=false;
  GAME.state='CINE'; GAME.cineT=0; GAME.fadeTarget=0; GAME.shake=0;
  if(cvs&&cvs.style) cvs.style.cursor='';
  p.dir=2; p.facing=Math.PI; l7Stand();
  l7Go('lock');
  sfx('panclink',{vol:0.55});
}
/* Esc：先退开，回去翻线索，锁面不丢 */
function l7LockExit(){
  const B=L7S;
  B.lockIn=''; B.lockK={}; B.lockM=!!mouse.down;
  B.cine=false; B.free=true; B.stage='retfree'; B.st=0; B.eHeld=true; B.retT=0;
  LV.camLock=L7CAM; LV.hidePlayer=false;
  GAME.state='PLAY'; GAME.cineT=0; GAME.fadeTarget=0; GAME.shake=0;
  L7CAM.x=L7_ROOMCAM_X; L7CAM.y=Math.round(l7FreeCamY(player.y));
  cam.x=L7CAM.x; cam.y=L7CAM.y;
  thinkSay('……再找找。这个数，屋里应该有。',3.6);
  sfx('ui',{vol:0.4});
}
function l7LockKeyAt(i){
  const U=L7_LOCKUI, col=i%3, row=(i/3)|0;
  return {x:U.x0+col*(U.kw+U.gap),y:U.y0+row*(U.kh+U.gap),w:U.kw,h:U.kh};
}
function l7LockPressAt(x,y){
  const B=L7S;
  if(B.lockDone) return false;
  for(let i=0;i<12;i++){
    const r=l7LockKeyAt(i);
    if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h){ l7LockType(L7_LOCKKEYS[i]); return true; }
  }
  return false;
}
function l7LockType(k){
  const B=L7S;
  if(B.lockDone) return;
  if(k==='C'){ B.lockIn=''; B.lockWait=0; B.lockMsg=''; B.lockMsgT=0; sfx('empty',{vol:0.45}); return; }
  if(k==='←'){ B.lockIn=B.lockIn.slice(0,-1); B.lockWait=0; sfx('empty',{vol:0.5}); return; }
  if(k==='ok'){ B.lockWait=0; l7LockCheck(); return; }
  if(B.lockIn.length>=4) return;
  B.lockIn+=k;
  sfx('beep',{vol:0.5});
  if(B.lockIn.length>=4) B.lockWait=0.24;      // 四位一满，顿一下自动验
}
function l7LockCheck(){
  const B=L7S;
  if(B.lockDone||B.lockIn.length<4) return;
  if(B.lockIn===L7_LOCKCODE){
    B.lockDone=1; B.lockT=0; B.lockMsg='咔哒。'; B.lockMsgT=99; B.lockShake=0; B.lockWait=0;
    sfx('panclink',{vol:0.85}); sfx('heal',{vol:0.25}); GAME.shake=2;
    return;
  }
  B.lockErr++; B.lockIn=''; B.lockShake=0.55; B.lockWait=0;
  sfx('empty',{vol:0.75}); sfx('woodcrack',{vol:0.25});
  B.lockMsg=B.lockErr>=5?'……1987。那本账上圈着的。'
    :B.lockErr>=3?'……后两位，好像是 87。'
    :'锁没动。四个数。';
  B.lockMsgT=3.6;
}
function l7LockUpdate(dt){
  const B=L7S;
  B.lockShake=Math.max(0,B.lockShake-dt);
  B.lockMsgT=Math.max(0,B.lockMsgT-dt);
  if(B.lockDone){
    B.lockT+=dt;
    if(B.lockT>0.35&&B.lockT-dt<=0.35) sfx('doorcreak',{vol:0.7});
    if(B.lockT>0.9&&B.lockT-dt<=0.9) sfx('wind',{vol:0.4});
    if(B.lockT>1.1) GAME.fadeTarget=1;
    if(GAME.fade>0.95) l7EnterRoom();      // 锁开了不再结算：黑一下，门后那间房才是戏
    return;
  }
  if(!B.lockK) B.lockK={};
  for(let d=0;d<10;d++){
    const k=String(d), on=!!keys[k];
    if(on&&!B.lockK[k]) l7LockType(k);
    B.lockK[k]=on;
  }
  const bs=!!keys['backspace'], en=!!keys['enter'], es=!!keys['escape'];
  if(bs&&!B.lockK.bs) l7LockType('←');
  if(en&&!B.lockK.en) l7LockType('ok');
  B.lockK.bs=bs; B.lockK.en=en;
  if(es&&!B.lockK.es) l7LockExit();
  B.lockK.es=es;
  const md=!!mouse.down;
  if(md&&!B.lockM) l7LockPressAt(mouse.x,mouse.y);
  B.lockM=md;
  if(B.lockWait>0){ B.lockWait-=dt; if(B.lockWait<=0) l7LockCheck(); }
}
/* ==================== 锁开之后：门后的那个房间 ==================== */
/* 四位数字对上，黑一下再亮起来：人已经站在门里，眼里先是皮特手里的针管。
   这一截全是第一人称，世界那一层不画——l7CineDraw 到这几拍会直接转到 l7DrawRoomScene */
function l7EnterRoom(){
  const B=L7S, p=player;
  if(B.ended) return;
  B.roomOpen=1; B.roomFree=false; B.roomFin=0; B.pistol=false; B.nearPistol=false;
  B.needle=false; B.roomRage=''; B.roomRageT=0; B.roomAmbT=0;
  B.endPh=''; B.endT=0; B.endSFX=0; B.endFlash=0; B.endPost=0;
  B.phonePh=''; B.phoneT=0; B.phoneBuzz=0; B.phoneAnswer=0;
  B.phoneDrop=0; B.phoneDrop2=0; B.phoneDropT=0; B.phoneAmbT=0;
  B.cine=true; B.free=false; B.talk=null; B.line=0; B.chars=0; B.acc=0; B.pause=0;
  B.lockDone=1; B.lockT=0;
  B.zone='house'; B.ret=1; B.retPh='lock'; B.pete=0; B.sit=0; B.sitP=0;
  l7BuildHouse(); buildMapCanvas(); props=l7Props();
  items=[]; particles.length=0; B.parts.length=0; B.zoms.length=0;
  B.eHeld=true; B.stairOn=false; B.spx=p.x; B.spy=p.y; B.bobA=0; LV.playerYOff=0;
  p.x=L7_ROOM_AT.x; p.y=L7_ROOM_AT.y; p.dir=2; p.facing=Math.PI; l7Stand();
  p.carrying=false;
  LV.sneak=false; LV.camLock=L7CAM; LV.hidePlayer=true;
  L7CAM.x=L7_ROOMCAM_X; L7CAM.y=Math.round(l7FreeCamY(p.y));
  cam.x=L7CAM.x; cam.y=L7CAM.y;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  if(cvs&&cvs.style) cvs.style.cursor='';
  l7Go('roomin');
  sfx('doorcreak',{vol:0.55}); sfx('wind',{vol:0.22});
}
/* 第一拍：看见皮特和玛丽 → 玛丽扭头抓狂 → 皮特转头 → 那九句 */
function l7RoomInUpdate(dt){
  const B=L7S, t=B.st;
  const cue=(a,f)=>{ if(t>a&&t-dt<=a) f(); };
  cue(L7_RI.notice,()=>{ sfx('panclink',{vol:0.5}); sfx('growl',{vol:0.3}); GAME.shake=2; });
  cue(L7_RI.thrash,()=>{ sfx('screech',{vol:0.34}); sfx('rustle',{vol:0.4}); GAME.shake=3; });
  cue(L7_RI.turn,()=>{ sfx('rustle',{vol:0.45}); });
  cue(L7_RI.talk,()=>{ l7Talk(L7_TALK14); sfx('heartbeat',{vol:0.3}); });
  if(B.talk) l7TalkUpdate(dt);
}
/* 第二拍：皮特拿着针管走近玛丽 → 铁链崩断 → 针管飞出去 → 维特捡起来揣进口袋 */
function l7BeginRoomBreak(){
  const B=L7S;
  B.stage='roombreak'; B.st=0; B.stepT=0;
  B.talk=null; B.line=0; B.chars=0; B.acc=0; B.pause=0;
  B.roomRage=''; B.roomRageT=0;
  sfx('heartbeat',{vol:0.3});
}
function l7RoomBreakUpdate(dt){
  const B=L7S, t=B.st;
  const cue=(a,f)=>{ if(t>a&&t-dt<=a) f(); };
  B.stepT-=dt;
  if(B.stepT<=0&&t<L7_RB.lean){ B.stepT=0.32; sfx('footstep',{vol:0.2,pan:0.2}); }
  cue(L7_RB.thrash,()=>sfx('panclink',{vol:0.4,pan:-0.3}));
  cue(L7_RB.snap,()=>{ sfx('woodcrack',{vol:0.8}); sfx('screech',{vol:0.6}); sfx('panclink',{vol:0.7,pan:-0.2}); GAME.shake=7; });
  cue(L7_RB.grab,()=>{ sfx('growl',{vol:0.55,pan:-0.2}); sfx('rustle',{vol:0.5}); GAME.shake=4; });
  cue(L7_RB.fly,()=>{ sfx('panclink',{vol:0.3,pan:-0.1}); });
  cue(L7_RB.land,()=>{ sfx('panclink',{vol:0.55,pan:-0.2}); GAME.shake=1.5; });
  cue(L7_RB.pick,()=>{ sfx('pickup',{vol:0.5}); });
  cue(L7_RB.pocket,()=>{ sfx('rustle',{vol:0.4}); });
  cue(L7_RB.talk,()=>{ l7Talk(L7_TALK15); sfx('heartbeat',{vol:0.28}); });
  if(B.talk) l7TalkUpdate(dt);
}
/* 控制权交回来：门口那扇门大敞着，皮特的卧室在走廊东头，手枪压在柜面上 */
function l7RoomFree(){
  const B=L7S, p=player;
  if(!B.roomOpen){
    B.roomOpen=1; l7BuildHouse(); buildMapCanvas(); props=l7Props();
    items=[]; particles.length=0; B.parts.length=0;
  }
  B.roomOpen=1; B.roomFree=true; B.roomFin=0; B.pistol=false; B.nearPistol=false;
  B.needle=true;
  B.cine=false; B.free=true; B.stage='roomfree'; B.st=0; B.homeT=0;
  B.talk=null; B.line=0; B.chars=0; B.pause=0;
  B.roomRage=''; B.roomRageT=0; B.roomAmbT=1.6;
  B.ret=1; B.retPh='lock'; B.eHeld=true;
  B.pete=0; B.sit=0; B.sitP=0;
  LV.camLock=L7CAM; LV.hidePlayer=false; LV.sneak=false;
  GAME.state='PLAY'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  p.x=L7_ROOM_AT.x; p.y=L7_ROOM_AT.y; p.dir=3; p.facing=0; l7Stand();
  B.stairOn=false; B.spx=p.x; B.spy=p.y; B.bobA=0; LV.playerYOff=0;
  L7CAM.x=L7_ROOMCAM_X; L7CAM.y=Math.round(l7FreeCamY(p.y));
  cam.x=L7CAM.x; cam.y=L7CAM.y;
  if(cvs&&cvs.style) cvs.style.cursor='';
  thinkSay('手枪……在隔壁卧室。',3.4);
  LV.hintText='往东走 · 皮特的卧室在走廊尽头 · 按 E 拿起手枪';
  GAME.hintT=Math.max(GAME.hintT,12);          // 底下的旧教学提示别再和这一截的任务提示叠在一起
  sfx('doorcreak',{vol:0.35});
}
function l7EnterRoomFree(){ l7RoomFree(); }
/* 右卧室柜面上那把枪：拿起就走，不弹对白框 */
function l7TakePistol(){
  const B=L7S;
  if(B.pistol) return;
  B.pistol=true; B.nearPistol=false;
  flashMsg='拿 到 手 枪'; flashT=1.8;
  LV.hintText='枪在手上 · 回西边那间锁着的房间';
  sfx('pickup',{vol:0.6}); sfx('panclink',{vol:0.25});
  thinkSay('……上膛的。皮特一直把它压在柜面上。',3.6);
}
/* 拿枪回来：推开门看见玛丽把皮特压在砖地上，枪抬起之前先有三句 */
function l7BeginRoomEnd(){
  const B=L7S;
  if(B.roomFin||B.stage==='roomend') return;
  B.roomFin=1; B.cine=true; B.free=false; B.talk=null;
  B.eHeld=true; B.roomAmbT=0;
  B.endPh='pre'; B.endT=0; B.endSFX=0.6; B.endFlash=0; B.endPost=0;
  LV.hidePlayer=true; LV.camLock=L7CAM;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  if(cvs&&cvs.style) cvs.style.cursor='';
  l7Go('roomend');
  sfx('heartbeat',{vol:0.4});
}
/* 扣扳机：白闪 + 枪声 + 碎头，之后枪口还抬着 */
function l7EndShoot(){
  const B=L7S;
  B.endPh='shot'; B.endT=0; B.endPost=0; B.endFlash=1;
  sfx('gunshot',{vol:0.95}); sfx('splat',{vol:0.8});
  GAME.shake=11;
}
/* pre（挣扎三句）→ aim（枪抬起、来回瞄，3.5 秒自动扣）→ shot（枪响，1.15 秒后接后三句）→ out（收黑结算） */
function l7RoomEndUpdate(dt){
  const B=L7S, t=B.st;
  const cue=(a,f)=>{ if(t>a&&t-dt<=a) f(); };
  B.endFlash=Math.max(0,B.endFlash-dt*4.2);
  if(B.endPh==='pre'){
    cue(1.0,()=>{ l7Talk(L7_TALK16); sfx('heartbeat',{vol:0.35}); });
    B.endSFX-=dt;
    if(B.endSFX<=0){                    // 两个人一直在地上挣，声音不能停
      B.endSFX=0.8+Math.random()*0.6;
      if(Math.random()<0.55) sfx('rustle',{vol:0.24});
      else sfx('growl',{vol:0.16,pan:-0.1});
      if(Math.random()<0.25) GAME.shake=1.5;
    }
    if(B.talk) l7TalkUpdate(dt);
    return;
  }
  B.endT+=dt;
  if(B.endPh==='aim'){
    const ec=(a,f)=>{ if(B.endT>a&&B.endT-dt<=a) f(); };
    ec(0.5,()=>sfx('heartbeat',{vol:0.4}));
    ec(1.7,()=>sfx('heartbeat',{vol:0.46}));
    ec(2.8,()=>sfx('heartbeat',{vol:0.52}));
    if(B.endT>=L7_RE.aim) l7EndShoot();
    return;
  }
  if(B.endPh==='shot'){
    if(!B.endPost&&B.endT>=L7_RE.post){ B.endPost=1; l7Talk(L7_TALK17); sfx('heartbeat',{vol:0.3}); }
    if(B.talk) l7TalkUpdate(dt);
    return;
  }
  if(B.endPh==='out'){
    GAME.fadeTarget=1;
    if(GAME.fade>0.95) l7BeginPhone();
  }
}
/* ==================== 一枪之后：门口的电话 + 皮特打破第四堵墙 ==================== */
/* 房间里那一段收黑以后不再直接结算：切到门口这一屏，把用户给的两段电话对白和鬼脸演完 */
function l7BeginPhone(){
  const B=L7S;
  B.cine=true; B.free=false; B.talk=null; B.zone='house';
  B.roomFin=1;
  B.endPh=''; B.endT=0; B.endPost=0; B.endFlash=0;
  B.phonePh='call1'; B.phoneT=0; B.phoneBuzz=0; B.phoneAnswer=0;
  B.phoneDrop=0; B.phoneDrop2=0; B.phoneDropT=0; B.phoneAmbT=3.6;
  LV.hidePlayer=true; LV.camLock=null;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  if(cvs&&cvs.style) cvs.style.cursor='';
  l7Go('phone');
  l7Talk(L7_TALK18);
  sfx('wind',{vol:0.22});
}
/* 土老帽编剧那句话一推完：皮特扭头看镜头，凑过来做鬼脸 */
function l7PhoneGag(){
  const B=L7S;
  if(B.phonePh!=='call1') return;
  B.talk=null; B.line=0; B.chars=0; B.pause=0;
  B.phonePh='gag'; B.phoneT=0;
  sfx('beep',{vol:0.28});
}
function l7PhoneCall2(){
  const B=L7S;
  B.phonePh='call2'; B.phoneT=0; B.talk=null;
  l7Talk(L7_TALK19);
  sfx('ui',{vol:0.3});
}
function l7PhoneUpdate(dt){
  const B=L7S;
  B.phoneT+=dt;
  const t=B.phoneT;
  B.phoneAmbT-=dt;
  if(B.phoneAmbT<=0){ B.phoneAmbT=5.5+Math.random()*2.5; sfx('wind',{vol:0.14}); }
  if(B.phonePh==='call1'||B.phonePh==='call2'){
    if(B.talk){
      const ln=B.line;
      if(B.phonePh==='call1'){
        if(ln===3){                                 // 「嗡嗡嗡……」：手机在裤袋里震
          B.phoneBuzz-=dt;
          if(B.phoneBuzz<=0){ B.phoneBuzz=1.15; sfx('sms',{vol:0.46}); GAME.shake=Math.max(GAME.shake,1.2); }
        }
        if(ln>=6&&!B.phoneAnswer){ B.phoneAnswer=1; sfx('beep',{vol:0.22}); }
      }else{
        if(ln===4&&!B.phoneDrop){ B.phoneDrop=1; B.phoneDropT=0.52; sfx('empty',{vol:0.5}); }
        if(B.phoneDropT>0){
          B.phoneDropT-=dt;
          if(B.phoneDropT<=0.22&&!B.phoneDrop2){ B.phoneDrop2=1; sfx('empty',{vol:0.42}); }
        }
      }
      l7TalkUpdate(dt);
    }
    return;
  }
  if(B.phonePh==='gag'){
    const cue=(a,f)=>{ if(t>a&&t-dt<=a) f(); };
    cue(0.32,()=>sfx('beep',{vol:0.3}));                        // 猛地把头扭过来
    cue(0.85,()=>sfx('footstep',{vol:0.32}));
    cue(1.25,()=>sfx('footstep',{vol:0.36}));
    cue(1.65,()=>sfx('footstep',{vol:0.4}));
    cue(L7_GAG.grab,()=>{ sfx('woodcrack',{vol:0.55}); GAME.shake=9; });   // 两只手拍在画面两边
    cue(L7_GAG.face,()=>sfx('goof',{vol:0.5}));                 // 鬼脸
    cue(L7_GAG.cut,()=>{ sfx('rustle',{vol:0.38}); sfx('beep',{vol:0.16}); });
    if(t>=L7_GAG.end) l7PhoneCall2();
    return;
  }
  if(B.phonePh==='out'){
    GAME.fadeTarget=1;
    if(GAME.fade>0.95) l7BeginFollow();
  }
}

/* ==================== 跟着皮特：四倍长街（可玩） ==================== */
/* 这一段不走 MAP：整条街 11776px 比引擎那张 96×64 的图长得多，
   所以是一屏自己画的滚动街景，WASD 由 l7FollowUpdate 自己读键、自己判碰撞 */
function l7BeginFollow(){
  const B=L7S;
  B.cine=true; B.free=false; B.talk=null; B.ended=false;
  B.followPh='walk'; B.followFin=0;
  B.followX=56; B.followY=278; B.followPeteX=150; B.followStop=0; B.followWait=0;
  B.followFace=1; B.followAnim=0; B.followStepT=0; B.followAmbT=4.2; B.followHead=0;
  B.followCar=0; B.followDoor=0; B.followCue=0; B.followCam=0;
  B.phonePh=''; B.phoneT=0;
  LV.hidePlayer=true; LV.camLock=null;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  if(cvs&&cvs.style) cvs.style.cursor='';
  l7Go('follow');
  sfx('wind',{vol:0.24});
}
function l7FollowCaption(){
  const B=L7S, blk=Math.min(3,Math.floor(B.followPeteX/2944));
  if(B.stage==='follow'||B.stage==='followtalk') return '东段长街 · '+(blk+1)+'/'+4+' 街区 · 19:4'+(0+blk);
  if(B.stage==='followhop') return '东段长街 · 东头院墙 · 19:44';
  if(B.stage==='followyard') return '院 子 · 19:45';
  if(B.stage==='followdrive') return '东段长街 · 车里 · 19:47';
  return '东段长街 · 19:49';
}
function l7FollowPeteY(){
  const B=L7S;
  return B.followPeteX<420 ? lerp(300,L7_F_LANE,B.followPeteX/420) : L7_F_LANE;
}
function l7FollowBlocked(x,y){
  for(const w of L7_FWRECKS){
    if(Math.abs(x-w.x)<w.w/2+6&&Math.abs(y-w.y)<w.h/2+5) return true;
  }
  if(x>L7_FOLLOW_STOPS[3]-6&&y<210) return true;   // 东头院墙那一截不能穿过去
  return false;
}
function l7EnterFollowTalk(){
  const B=L7S;
  if(B.followPh==='talk') return;
  B.followPh='talk'; B.followWait=2;
  B.followFace=1;
  l7Go('followtalk');
  l7Talk(L7_TALK20);
  sfx('ui',{vol:0.3});
}
function l7EnterFollowHop(){
  const B=L7S;
  B.followPh='hop'; B.talk=null;
  l7Go('followhop'); GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  sfx('wind',{vol:0.22});
}
function l7EnterFollowYard(){
  const B=L7S;
  B.followPh='yard'; B.talk=null; B.followCar=0; B.followDoor=0; B.followCue=0;
  l7Go('followyard'); GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  sfx('wind',{vol:0.16});
}
function l7EnterFollowDrive(){
  const B=L7S;
  B.followPh='drive'; B.talk=null; B.followHead=0; B.followCue=0;
  l7Go('followdrive'); GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  sfx('engineRev',{vol:0.5}); sfx('wind',{vol:0.18});
}
function l7EnterFollowZoom(){
  const B=L7S;
  B.followPh='zoom'; B.talk=null;
  l7Go('followzoom'); B.followCue=0; GAME.fade=0; GAME.fadeTarget=0; GAME.shake=0;
  sfx('engine',{vol:0.34});
}
function l7FollowCue(a,f){
  const B=L7S;
  if(B.st>a&&B.st-a<=0.034) f();
}
function l7FollowUpdate(dt){
  const B=L7S;
  if(B.stage==='follow'){ l7FollowWalkUpdate(dt); return; }
  if(B.stage==='followtalk'){
    if(B.talk) l7TalkUpdate(dt);
    return;
  }
  if(B.stage==='followhop'){ l7FollowHopUpdate(dt); return; }
  if(B.stage==='followyard'){ l7FollowYardUpdate(dt); return; }
  if(B.stage==='followdrive'){ l7FollowDriveUpdate(dt); return; }
  if(B.stage==='followzoom'){ l7FollowZoomUpdate(dt); return; }
}
function l7FollowWalkUpdate(dt){
  const B=L7S;
  let dx=0, dy=0;
  if(keys['a']||keys['arrowleft']) dx--;
  if(keys['d']||keys['arrowright']) dx++;
  if(keys['w']||keys['arrowup']) dy--;
  if(keys['s']||keys['arrowdown']) dy++;
  const moving=(dx||dy)?1:0;
  if(moving){
    const l=Math.hypot(dx,dy)||1;
    const nx=B.followX+dx/l*L7_FPLAYER_SPD*dt;
    if(!l7FollowBlocked(nx,B.followY)) B.followX=nx;
    const ny=B.followY+dy/l*L7_FPLAYER_SPD*dt;
    if(!l7FollowBlocked(B.followX,ny)) B.followY=ny;
    B.followX=clamp(B.followX,0,L7_FOLLOW_LEN-24);
    B.followY=clamp(B.followY,L7_F_MINY,L7_F_MAXY);
    if(dx) B.followFace=dx<0?-1:1;
    B.followAnim+=dt*8.4;
    B.followStepT-=dt;
    if(B.followStepT<=0){ B.followStepT=0.34; sfx('footstep',{vol:0.2}); }
  }else{
    B.followAnim+=dt*1.2;
  }
  // 皮特：走到下一个街口就站住等，玩家进圈才继续（最后一个是东头院墙）
  const stop=L7_FOLLOW_STOPS[B.followStop];
  if(B.followWait===0){
    B.followPeteX=Math.min(stop,B.followPeteX+L7_FPETE_SPD*dt);
    if(B.followPeteX>=stop-0.01){
      B.followPeteX=stop;
      if(B.followStop<L7_FOLLOW_STOPS.length-1){
        B.followWait=1;
        sfx('ui',{vol:0.18});
      }else{
        B.followWait=2;
      }
    }
  }else if(B.followWait===1){
    if(B.followX>B.followPeteX-L7_F_WAIT){
      B.followWait=0; B.followStop++;
      sfx('footstep',{vol:0.24});
    }
  }
  B.followCam=Math.round(clamp(B.followX-VW*0.34,0,L7_FOLLOW_LEN-VW));
  // 最后一个街口：走到皮特跟前就把三句接上
  if(B.followWait===2&&B.followStop===L7_FOLLOW_STOPS.length-1){
    const py=l7FollowPeteY();
    if(Math.hypot(B.followPeteX-B.followX,py-B.followY)<L7_F_TALK) l7EnterFollowTalk();
  }
  B.followAmbT-=dt;
  if(B.followAmbT<=0){
    B.followAmbT=5.2+Math.random()*3.6;
    sfx(Math.random()<0.55?'wind':'siren',{vol:0.10+Math.random()*0.06});
  }
}
function l7FollowHopUpdate(dt){
  const B=L7S;
  l7FollowCue(0.55,()=>sfx('footstep',{vol:0.32}));
  l7FollowCue(1.05,()=>{ sfx('rustle',{vol:0.5}); sfx('footstep',{vol:0.34}); });
  l7FollowCue(1.35,()=>{ sfx('woodcrack',{vol:0.3}); GAME.shake=3; });
  l7FollowCue(1.55,()=>sfx('footstep',{vol:0.36}));
  l7FollowCue(2.15,()=>{ sfx('rustle',{vol:0.45}); sfx('woodcrack',{vol:0.24}); });
  l7FollowCue(2.55,()=>{ sfx('slam',{vol:0.24}); GAME.shake=2.4; });
  if(B.st>2.7) GAME.fadeTarget=1;
  if(B.st>3.0) l7EnterFollowYard();
}
function l7FollowYardUpdate(dt){
  const B=L7S;
  l7FollowCue(2.0,()=>sfx('doorcreak',{vol:0.4}));
  l7FollowCue(2.45,()=>sfx('doorcreak',{vol:0.34}));
  l7FollowCue(3.4,()=>sfx('doorcreak',{vol:0.36}));
  l7FollowCue(3.85,()=>{ sfx('slam',{vol:0.28}); GAME.shake=1.6; });
  l7FollowCue(4.15,()=>{ sfx('slam',{vol:0.24}); GAME.shake=1.2; });
  l7FollowCue(4.55,()=>{ sfx('engineRev',{vol:0.55}); sfx('rev',{vol:0.2}); });
  l7FollowCue(4.75,()=>{ sfx('engine',{vol:0.4}); });
  l7FollowCue(5.55,()=>sfx('engineRev',{vol:0.4}));
  if(B.st>5.7) GAME.fadeTarget=1;
  if(B.st>6.0) l7EnterFollowDrive();
}
function l7FollowDriveUpdate(dt){
  const B=L7S;
  // 转头看一眼皮特握着方向盘，再转回前方
  let tgt=0;
  if(B.st>2.4&&B.st<4.6) tgt=1;
  if(B.st>=4.6) tgt=0;
  B.followHead+=(tgt-B.followHead)*Math.min(1,dt*5.2);
  if(B.st>1.0){
    B.followStepT-=dt;
    if(B.followStepT<=0){ B.followStepT=0.46; sfx('engine',{vol:0.2}); }
  }
  l7FollowCue(0.4,()=>{ sfx('engineRev',{vol:0.36}); sfx('engine',{vol:0.32}); });
  l7FollowCue(2.0,()=>sfx('wind',{vol:0.18}));
  l7FollowCue(5.0,()=>sfx('engineRev',{vol:0.3}));
  if(B.st>7.0) GAME.fadeTarget=1;
  if(B.st>7.4) l7EnterFollowZoom();
}
function l7FollowZoomUpdate(dt){
  const B=L7S;
  B.followStepT-=dt;
  if(B.followStepT<=0){ B.followStepT=1.6; sfx('engine',{vol:0.12}); }
  if(B.st>6.3) GAME.fadeTarget=1;
  if(B.st>7.0){ B.followFin=1; l7Finish(); }
}
function l7FollowStepAnim(){
  const B=L7S;
  return Math.sin(B.followAnim)*0.5+0.5;
}
/* 皮特的小人：侧身走（引擎里他没有走路帧，这一段自己画） */
function l7FollowPeteFig(sx,sy,walk,face,phase,a){
  ctx.save();
  ctx.globalAlpha=a;
  ctx.translate(Math.round(sx),Math.round(sy));
  if(face<0) ctx.scale(-1,1);
  const sw=walk?Math.sin(phase)*4:0;
  ctx.globalAlpha=a*0.28; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,-1,11,3.5,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=a;
  P(ctx,-7+sw*0.5,-13,5,12,'#3b352e'); P(ctx,2-sw*0.5,-13,5,12,'#332e28');
  P(ctx,-9+sw*0.5,-3,8,3,'#1c1a18'); P(ctx,1-sw*0.5,-3,8,3,'#1c1a18');
  P(ctx,-9,-35,18,23,'#7d684a'); P(ctx,-8,-34,16,21,'#8a7251');
  P(ctx,-9,-33,4,14,'#6d5a3f'); P(ctx,-9,-22,18,2,'#5f4d36');
  P(ctx,6,-32+sw*0.3,4,15,'#7d684a'); P(ctx,6,-18+sw*0.3,5,4,'#d8b89a');
  P(ctx,-5,-46,11,11,'#d8b89a');
  P(ctx,-6,-48,13,4,'#e8e4dc'); P(ctx,-7,-44,3,7,'#e8e4dc'); P(ctx,5,-44,3,7,'#e8e4dc');
  P(ctx,-5,-39,9,5,'#e8e4dc'); P(ctx,2,-43,2,2,'#2a2f38');
  P(ctx,-4,-37,4,1,'#b9a58e');
  // 背上那把散弹枪
  ctx.save(); ctx.translate(-1,-26); ctx.rotate(-0.62);
  P(ctx,-2,-14,4,30,'#2a2f36'); P(ctx,-3,12,6,6,'#4a3a24'); P(ctx,-2,-15,4,4,'#454c55');
  ctx.restore();
  ctx.restore();
}

/* ---------- 长街：一屏自己画的滚动街景（不碰 MAP） ---------- */
function l7FRand(i){ const x=Math.sin(i*127.1+311.7)*43758.5453; return x-Math.floor(x); }
function l7FRR(x,y,w,h,r,fill){
  r=Math.max(0,Math.min(r,Math.abs(w)/2,Math.abs(h)/2));
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
  if(fill){ ctx.fillStyle=fill; ctx.fill(); }
}
function l7FollowSky(off){
  const k=clamp(off/L7_FOLLOW_LEN,0,1);
  const g=ctx.createLinearGradient(0,0,0,198);
  g.addColorStop(0,'#060810'); g.addColorStop(0.52,'#0e1220'); g.addColorStop(1,'#1e2130');
  ctx.fillStyle=g; ctx.fillRect(0,0,VW,198);
  const gg=ctx.createRadialGradient(VW*0.72,152,8,VW*0.72,152,250);
  gg.addColorStop(0,'rgba(255,146,78,'+(0.08+0.11*k).toFixed(3)+')');
  gg.addColorStop(1,'rgba(255,146,78,0)');
  ctx.fillStyle=gg; ctx.fillRect(0,0,VW,198);
  const px=off*0.2;
  for(let i=-1;i<10;i++){
    const bx=Math.round(i*90-(px%90));
    const hh=24+((l7FRand(i+3)*48)|0);
    const bw=56+((l7FRand(i+7)*42)|0);
    P(ctx,bx,152-hh,bw,hh,'#10131c');
    if(l7FRand(i+11)>0.45) P(ctx,bx+6,152-hh-7,12,7,'#0d1018');
    for(let wy=160-hh;wy<146;wy+=10){
      for(let wx=bx+6;wx<bx+bw-5;wx+=9){
        if(l7FRand(wx*0.13+wy*0.31+i)>0.74){
          ctx.globalAlpha=0.28+0.32*l7FRand(wx+wy);
          P(ctx,wx,wy,2,2,'#c9a55a'); ctx.globalAlpha=1;
        }
      }
    }
  }
  ctx.globalAlpha=0.15; ctx.fillStyle='#cfd8e8';
  ctx.beginPath(); ctx.arc(VW-92,52,17,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.07; ctx.beginPath(); ctx.arc(VW-92,52,27,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
}
function l7FollowGround(off){
  P(ctx,0,196,VW,32,'#2b2c33');
  P(ctx,0,196,VW,3,'#3b3c45');
  P(ctx,0,226,VW,3,'#484952');
  for(let x=-(off%32);x<VW;x+=32) P(ctx,Math.round(x),200,1,26,'#24252b');
  P(ctx,0,229,VW,93,'#14161c');
  for(let i=0;i<28;i++){
    const x=Math.round((i*53+(off*0.6)%53)-60);
    const y=Math.round(234+l7FRand(i*4.1)*80);
    P(ctx,x,y,1+((l7FRand(i*2.2)*2)|0),1,'#1e2129');
  }
  for(let x=-(off%72);x<VW;x+=72){
    P(ctx,Math.round(x),274,34,3,'#575343'); P(ctx,Math.round(x),274,34,1,'#736d56');
  }
  for(let i=0;i<9;i++){
    const x=Math.round((i*151+(off*0.8)%151)-80);
    const y=Math.round(240+((i*37)%72));
    ctx.globalAlpha=0.4; P(ctx,x,y,13,1,'#0b0c10'); P(ctx,x+13,y+1,7,1,'#0b0c10'); ctx.globalAlpha=1;
  }
  P(ctx,0,322,VW,3,'#484952');
  P(ctx,0,325,VW,21,'#292a31');
  for(let x=-(off%32);x<VW;x+=32) P(ctx,Math.round(x),329,1,17,'#222329');
  P(ctx,0,346,VW,14,'#1b1c23');
  for(let i=0;i<9;i++){
    const x=Math.round(((i*97-off*0.92)%(VW+140))-70);
    P(ctx,x,342,46,5,'#25262e'); P(ctx,x+7,336,8,7,'#2f3039');
  }
}
function l7FollowFacade(i,off,t){
  const slot=232;
  const bx=Math.round(i*slot-off+l7FRand(i*1.3)*14);
  if(bx>VW+40||bx+slot< -40) return;
  const w=slot-10+Math.round(l7FRand(i*2.7)*8);
  const block=clamp(Math.floor((i*slot)/2944),0,3);
  const bh=84+((l7FRand(i*3.3)*74)|0);
  const top=196-bh;
  const style=((i+block*3)%4+4)%4;   // i 从 -1 起，负数取模会越出四套配色
  const pal=[
    ['#37302f','#433a37','#1e1a1a'],
    ['#2f333a','#3a3f47','#1b1e23'],
    ['#262b38','#303648','#171b25'],
    ['#312c28','#3b3530','#1c1816'],
  ][style];
  P(ctx,bx,top,w,bh,pal[0]);
  P(ctx,bx,top,w,3,pal[1]);
  P(ctx,bx,top,3,bh,pal[1]);
  P(ctx,bx+w-3,top,3,bh,pal[2]);
  // 楼层线
  for(let y=top+22;y<192;y+=24) P(ctx,bx+2,y,w-4,1,pal[2]);
  // 屋顶杂物
  if(l7FRand(i*6.3)>0.5){ P(ctx,bx+10,top-7,18,7,'#23252c'); P(ctx,bx+13,top-11,12,4,'#2c2f38'); }
  if(l7FRand(i*9.1)>0.66){ P(ctx,bx+w-30,top-9,9,9,'#2a2c34'); P(ctx,bx+w-28,top-13,5,4,'#3a3d47'); }
  // 窗
  const nw=Math.max(2,Math.floor((w-22)/26));
  for(let r=0;r<Math.max(1,Math.floor((bh-42)/24));r++){
    for(let c=0;c<nw;c++){
      const wx=bx+13+c*26, wy=top+17+r*24;
      if(wx+14>bx+w-9) continue;
      const lit=l7FRand(i*13+r*7+c*3.7)>0.56;
      P(ctx,wx-1,wy-1,16,15,'#181a20');
      if(lit){
        const fl=(l7FRand(i*4.4+c*2.2)>0.92&&Math.sin(t*9+r+c)>0.2)?0.35:1;
        ctx.globalAlpha=0.5*fl; P(ctx,wx,wy,14,13,'#d3a257');
        ctx.globalAlpha=0.85*fl; P(ctx,wx+3,wy+4,8,6,'#f0c47c'); ctx.globalAlpha=1;
        P(ctx,wx+6,wy,1,13,'#2a241d'); P(ctx,wx,wy+6,14,1,'#2a241d');
      }else{
        P(ctx,wx,wy,14,13,'#0b0d12');
        if(l7FRand(i*8.8+c+r)>0.6){ ctx.globalAlpha=0.4; P(ctx,wx+2,wy+2,10,1,'#3a4a58'); P(ctx,wx+5,wy+7,6,1,'#3a4a58'); ctx.globalAlpha=1; }
      }
      P(ctx,wx-2,wy+13,18,2,'#202228');
    }
  }
  // 一层：门面 / 卷帘门
  const shop=l7FRand(i*7.4)>0.35;
  if(shop){
    P(ctx,bx+9,150,w-18,46,'#15171d');
    P(ctx,bx+11,154,w-22,26,'#20242c');
    for(let x=bx+15;x<bx+w-14;x+=17){ P(ctx,x,156,12,22,'#2b3038'); P(ctx,x+1,157,10,20,'#161a20'); }
    P(ctx,bx+11,182,w-22,3,'#383c45');
    // 招牌
    const sign=['24H','旅 馆','药 房','修 车','酒 吧','仓 储','当 铺'][(((i+block*2)%7)+7)%7];
    P(ctx,bx+13,142,w-26,8,'#1a1c22');
    ctx.font='7px '+FONT; ctx.textAlign='center';
    ctx.fillStyle=block===1?'#7bd8cf':'#c9a55a';
    ctx.fillText(sign,bx+w/2,149);
    ctx.textAlign='left';
    if(block===1){
      ctx.globalAlpha=0.5+0.4*Math.abs(Math.sin(t*1.7+i));
      P(ctx,bx+17,136,w-34,3, i%2?'#c05a9a':'#5ab6c0'); ctx.globalAlpha=1;
    }
  }else{
    P(ctx,bx+11,158,30,38,'#101216');
    P(ctx,bx+13,160,26,34,'#1a1d23');
    P(ctx,bx+14,162,24,30,'#0a0c10');
    P(ctx,bx+36,177,2,5,'#6a6a5a');
    P(ctx,bx+9,152,w-18,7,'#20232a');
  }
  // 爬山虎 / 水渍 / 涂鸦
  if(l7FRand(i*5.9)>0.7){
    ctx.globalAlpha=0.28; P(ctx,bx+w-16,top+18,10,60,'#1d2a1e'); P(ctx,bx+w-20,top+40,8,42,'#223022'); ctx.globalAlpha=1;
  }
  if(l7FRand(i*11.3)>0.76){
    ctx.globalAlpha=0.35; ctx.font='7px '+FONT; ctx.fillStyle='#6a4a72';
    ctx.fillText('NO',bx+20,174); ctx.fillText('WAY',bx+23,182); ctx.globalAlpha=1;
  }
}
function l7FollowFacades(off,t){
  P(ctx,0,58,VW,138,'#090b11');
  const slot=232, first=Math.floor((off-300)/slot);
  for(let i=first;i<first+6;i++) l7FollowFacade(i,off,t);
  // 横跨街道的电缆
  ctx.globalAlpha=0.5;
  for(let i=0;i<3;i++){
    const y=74+i*13, sag=6+i*3;
    ctx.strokeStyle='#0e1015'; ctx.lineWidth=1; ctx.beginPath();
    for(let x=0;x<=VW;x+=32){
      const yy=y+Math.sin((x+off*0.9+i*70)*0.04)*sag*0.3;
      if(x===0) ctx.moveTo(x,yy); else ctx.lineTo(x,yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha=1;
}
function l7FollowLamps(off,t){
  const slot=336, first=Math.floor((off-220)/slot);
  for(let i=first;i<first+4;i++){
    const x=Math.round(i*slot+120-off);
    if(x<-80||x>VW+80) continue;
    const brk=l7FRand(i*7.7)<0.22;
    const fl=brk?(Math.sin(t*11+i*2.3)>0.34?1:0.18):1;
    P(ctx,x-2,146,3,50,'#262930'); P(ctx,x-7,143,13,4,'#3a3e46');
    P(ctx,x-1,190,5,7,'#1e2026');
    ctx.globalAlpha=0.9*fl; P(ctx,x-6,146,12,3,'#ffe0a0'); ctx.globalAlpha=1;
    ctx.save(); ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(x,150,3,x,150,52);
    g.addColorStop(0,'rgba(255,206,130,'+(0.2*fl).toFixed(3)+')');
    g.addColorStop(1,'rgba(255,206,130,0)');
    ctx.fillStyle=g; ctx.fillRect(x-52,98,104,104);
    const g2=ctx.createRadialGradient(x,228,6,x,228,92);
    g2.addColorStop(0,'rgba(255,186,108,'+(0.12*fl).toFixed(3)+')');
    g2.addColorStop(1,'rgba(255,186,108,0)');
    ctx.fillStyle=g2; ctx.beginPath(); ctx.ellipse(x,230,74,27,0,0,Math.PI*2); ctx.fill();
    ctx.restore();
  }
  // 街口的红绿灯：东边亮红，坏的那盏黄灯闪
  for(let k=1;k<4;k++){
    const x=Math.round(L7_FOLLOW_STOPS[k]-300-off);
    if(x<-40||x>VW+40) continue;
    P(ctx,x,120,3,76,'#23262d'); P(ctx,x-6,108,15,30,'#15171c');
    P(ctx,x-4,111,11,8,'#3a1414'); P(ctx,x-3,112,9,6,'#c33a32');
    P(ctx,x-4,121,11,8,'#1a1a12'); P(ctx,x-3,122,9,6,'#3a3820');
    P(ctx,x-4,131,11,8,'#12301c'); P(ctx,x-3,132,9,6,'#1f4a2c');
    ctx.globalAlpha=0.35+0.25*Math.sin(t*2.4+k);
    P(ctx,x-9,108,21,2,'#c33a32'); ctx.globalAlpha=1;
  }
}
function l7FollowCorpses(off){
  const slot=118, first=Math.floor((off-220)/slot);
  for(let i=first;i<first+9;i++){
    if(i<3) continue;
    const r1=l7FRand(i*2.31), r2=l7FRand(i*4.77), r3=l7FRand(i*8.13);
    const x=i*slot+r1*88, y=208+r2*124;
    if(L7_FWRECKS.some(w=>Math.abs(x-w.x)<w.w/2+20&&Math.abs(y-w.y)<w.h/2+16)) continue;
    const sx=Math.round(x-off);
    if(sx<-30||sx>VW+30) continue;
    ctx.save(); ctx.translate(sx,Math.round(y));
    // 尸体横在路面上，只左右歪一点；整圈转会把它们转成「站着」
    ctx.rotate((r3-0.5)*(r3>0.87?1.1:0.7));
    ctx.globalAlpha=0.5; ctx.fillStyle='#240f13';
    ctx.beginPath(); ctx.ellipse(0,4,16,7,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=0.82; ctx.fillStyle='#1a0c0f';
    ctx.beginPath(); ctx.ellipse(-7,5,9,4,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    P(ctx,-14,-2,13,6,'#3a3f37'); P(ctx,-15,-1,4,4,'#2c302a');
    P(ctx,-2,-4,15,8,'#484d40'); P(ctx,-1,-3,12,6,'#555a4a');
    P(ctx,-3,3,9,3,'#3a3f37');
    P(ctx,10,-3,7,7,'#7a7c62'); P(ctx,11,-4,5,3,'#33352b');
    P(ctx,3,-7,4,3,'#6f725a');
    if(r1>0.55){ P(ctx,-8,-8,4,7,'#484d40'); P(ctx,-9,-9,3,3,'#7a7c62'); }
    else P(ctx,1,-9,5,4,'#4f1518');
    if(r2>0.7){ P(ctx,-18,-3,5,3,'#3a3f37'); }
    // 乌鸦
    if(r2>0.82){
      P(ctx,4,-10,5,4,'#0e0f12'); P(ctx,8,-11,3,3,'#0e0f12'); P(ctx,11,-11,2,1,'#6a5a32');
    }
    ctx.restore();
  }
}
function l7FollowWreck(w,off){
  const x=Math.round(w.x-off), y=Math.round(w.y);
  if(x<-180||x>VW+180) return;
  ctx.save(); ctx.translate(x,y); ctx.rotate(w.a||0);
  ctx.globalAlpha=0.42; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,7,w.w*0.5,w.h*0.42,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  if(w.t===3){
    const col='#3b3f45', dark='#23262b';
    // 侧翻在路面上的大巴：朝上的一面是整排车窗，底下四个轮子
    l7FRR(-w.w/2,-w.h/2,w.w,w.h,7,col);
    P(ctx,-w.w/2+6,-w.h/2+2,w.w-12,2,'#4a5058');
    // 窗带
    P(ctx,-w.w/2+8,-w.h/2+7,w.w-16,13,'#14171c');
    const winX=-w.w/2+8, winW=w.w-16, winN=Math.max(3,Math.round(winW/26)), winS=winW/winN;
    for(let i=0;i<winN;i++){
      const bx=Math.round(winX+i*winS);
      if(i<winN-1) P(ctx,Math.round(winX+(i+1)*winS)-2,-w.h/2+7,2,13,'#343a43');
      P(ctx,bx+1,-w.h/2+8,Math.max(6,Math.round(winS)-7),2,'rgba(150,186,208,0.13)');
    }
    // 两扇碎窗
    P(ctx,-w.w*0.30,-w.h/2+7,24,13,'#27323c');
    ctx.globalAlpha=0.55; P(ctx,-w.w*0.30+7,-w.h/2+10,2,8,'#7d94a8');
    P(ctx,-w.w*0.30+14,-w.h/2+8,2,11,'#7d94a8'); ctx.globalAlpha=1;
    // 腰线
    P(ctx,-w.w/2+6,-2,w.w-12,4,'#5a6068');
    P(ctx,-w.w/2+6,2,w.w-12,1,'#262b32');
    // 车门
    P(ctx,-w.w/2+16,9,18,w.h-18,'#2b3038');
    P(ctx,-w.w/2+18,10,14,w.h-20,'#1a1e24');
    // 划痕与路面的反光
    ctx.globalAlpha=0.5;
    P(ctx,-w.w*0.10,-w.h/2+22,w.w*0.32,2,'#8a5a3a');
    P(ctx,w.w*0.16,w.h/2-13,w.w*0.20,2,'#1b1e23');
    P(ctx,-w.w/2+20,-w.h/2+2,w.w-40,2,'#8a5a3a');
    ctx.globalAlpha=1;
    // 四个轮子
    for(const wx of [-w.w/2+32,-w.w/2+54,w.w/2-54,w.w/2-32]){
      l7FRR(wx-9,w.h/2-4,18,12,5,'#111216');
      P(ctx,wx-5,w.h/2-1,10,6,'#2a2d33');
      P(ctx,wx-2,w.h/2+1,4,3,'#3c4048');
    }
    // 车头尾的灯
    P(ctx,w.w/2-4,-w.h/2+4,5,4,'#a83a34');
    P(ctx,-w.w/2-1,-w.h/2+4,5,4,'#c9be8a');
  }else{
    const burn=w.t===1, van=w.t===2;
    const body=burn?'#23252a':(van?'#3a3f46':'#4a3f3c');
    const roof=burn?'#191b1f':(van?'#2c3036':'#332c2a');
    l7FRR(-w.w/2,-w.h/2,w.w,w.h,8,body);
    l7FRR(-w.w*0.24,-w.h/2+5,w.w*0.48,w.h-10,5,roof);
    P(ctx,-w.w*0.22,-w.h/2+7,w.w*0.44,4,'#12151a');
    P(ctx,-w.w*0.22,w.h/2-11,w.w*0.44,4,'#12151a');
    P(ctx,-w.w*0.22,-w.h/2+8,w.w*0.44,1,'#5a6068');
    P(ctx,-w.w/2-2,-w.h/2+5,5,9,'#15171b');
    P(ctx,-w.w/2-2,w.h/2-14,5,9,'#15171b');
    P(ctx,w.w/2-3,-w.h/2+5,5,9,'#15171b');
    P(ctx,w.w/2-3,w.h/2-14,5,9,'#15171b');
    P(ctx,w.w/2-10,-w.h/2+4,6,3,'#c9be8a'); P(ctx,w.w/2-10,w.h/2-7,6,3,'#a83a34');
    if(burn){
      for(let i=0;i<8;i++){
        ctx.globalAlpha=0.4+0.4*Math.abs(Math.sin(GAME.time*2+i));
        P(ctx,-w.w/2+10+((l7FRand(i+w.x)*10)|0)*9,-6+((l7FRand(i*3+w.x)*22)|0),2,2,'#c8642a');
      }
      ctx.globalAlpha=1;
    }
    if(van){
      P(ctx,-w.w*0.18,-w.h/2+2,w.w*0.36,2,'#5a6068');
      ctx.globalAlpha=0.5; P(ctx,-w.w*0.14,-w.h/2+3,w.w*0.28,3,'#20242a'); ctx.globalAlpha=1;
    }
    if(l7FRand(w.x*0.7)>0.55){
      ctx.save(); ctx.translate(-w.w*0.36,0); ctx.rotate(0.7);
      P(ctx,-3,-w.h/2-4,6,w.h*0.55,body); ctx.restore();
    }
    // 碎玻璃
    ctx.globalAlpha=0.5;
    for(let i=0;i<5;i++) P(ctx,-w.w*0.1+i*9,8+((i*5)%7),2,1,'#8fa6b8');
    ctx.globalAlpha=1;
  }
  ctx.restore();
}
function l7FollowWrecks(off){ for(const w of L7_FWRECKS) l7FollowWreck(w,off); }
function l7FollowWallEnd(off,t){
  const x=Math.round(11500-off);
  if(x>VW+80) return;
  P(ctx,x-24,58,360,138,'#2b2322');
  for(let y=62;y<196;y+=8) P(ctx,x-24,y,360,1,'#231c1b');
  for(let y=62,k=0;y<196;y+=8,k++){
    for(let bx=x-24+(k%2?11:0);bx<x+336;bx+=22) P(ctx,bx,y,1,8,'#241d1c');
  }
  P(ctx,x-28,54,368,8,'#3a3230');
  // 铁门
  P(ctx,x+34,116,126,80,'#121419');
  P(ctx,x+34,116,126,3,'#2c3038');
  for(let bx=x+40;bx<x+154;bx+=11){ P(ctx,bx,120,2,74,'#3b3f47'); P(ctx,bx+5,118,1,2,'#555a62'); }
  P(ctx,x+36,154,122,3,'#2a2e35');
  // 门后的院子：暖灯 + 野马车顶
  ctx.globalAlpha=0.5;
  const g=ctx.createRadialGradient(x+96,150,4,x+96,150,90);
  g.addColorStop(0,'rgba(255,196,110,0.5)'); g.addColorStop(1,'rgba(255,196,110,0)');
  ctx.fillStyle=g; ctx.fillRect(x+6,60,182,136); ctx.globalAlpha=1;
  P(ctx,x+62,86,70,30,'#6e141c'); P(ctx,x+68,82,58,8,'#8a1a24');
  P(ctx,x+88,82,18,8,'#d8d4c8');
  ctx.globalAlpha=0.7; P(ctx,x+60,112,74,2,'#c8402c'); ctx.globalAlpha=1;
  // 门牌
  P(ctx,x+18,128,12,22,'#1a1c22');
  ctx.font='8px '+FONT; ctx.fillStyle='#c9a55a'; ctx.textAlign='center';
  ctx.fillText('院',x+24,144); ctx.textAlign='left';
  ctx.globalAlpha=0.5+0.3*Math.sin(t*2.1);
  P(ctx,x+94,110,12,3,'#ffd27a'); ctx.globalAlpha=1;
}
function l7DrawFollowWalk(){
  const B=L7S, off=B.followCam;
  l7FollowSky(off);
  l7FollowGround(off);
  l7FollowFacades(off,B.t);
  l7FollowWallEnd(off,B.t);
  l7FollowCorpses(off);
  l7FollowWrecks(off);
  l7FollowLamps(off,B.t);
  const py=l7FollowPeteY(), peX=Math.round(B.followPeteX-off), wiX=Math.round(B.followX-off);
  const mv=(keys['a']||keys['d']||keys['w']||keys['s']||keys['arrowleft']||keys['arrowright']||keys['arrowup']||keys['arrowdown'])?1:0;
  const witt=()=>{
    ctx.globalAlpha=0.3; ctx.fillStyle='#000';
    ctx.beginPath(); ctx.ellipse(wiX,B.followY-1,10,3.2,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    const fr=mv?((B.followAnim|0)%4):4;
    const img=ART.player[B.followFace<0?'left':'right'][fr];
    ctx.drawImage(img,wiX-16,Math.round(B.followY)-48);
  };
  const pete=()=>{
    const face=B.followWait?-1:1;
    l7FollowPeteFig(peX,py,B.followWait?0:1,face,B.t*8.2,1);
    if(B.followWait===1){                       // 只有站在街口等人的时候才冒感叹号
      ctx.globalAlpha=0.55+0.25*Math.sin(B.t*4);
      ctx.fillStyle='#ffd27a';
      const yy=py-58+Math.sin(B.t*3)*2;
      ctx.beginPath(); ctx.moveTo(peX,yy); ctx.lineTo(peX-4,yy-6); ctx.lineTo(peX+4,yy-6); ctx.closePath(); ctx.fill();
      ctx.globalAlpha=1;
    }
  };
  if(py<B.followY){ pete(); witt(); } else { witt(); pete(); }
  // 夜色压一层，再补回街灯的暖
  ctx.globalAlpha=0.2; ctx.fillStyle='#050812'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  drawVignette();
}
function l7FollowHud(){
  const B=L7S;
  ctx.globalAlpha=0.55; ctx.font='8px '+FONT; ctx.fillStyle='#cfe0f2';
  ctx.fillText(l7FollowCaption(),18,24);
  // 四段街区进度
  const done=clamp(B.followStop/Math.max(1,L7_FOLLOW_STOPS.length-1),0,1);
  ctx.globalAlpha=0.5;
  for(let i=0;i<4;i++){
    P(ctx,VW-124+i*28,16,22,3,i<B.followStop?'#ffd27a':'#4a4650');
  }
  P(ctx,VW-124,20,106,1,'#3a3640');
  ctx.globalAlpha=0.9;
  ctx.font='bold 9px '+FONT; ctx.fillStyle='#e8dcc0'; ctx.textAlign='center';
  ctx.fillText(B.followWait?'皮特在前面等你':'WASD 跟上皮特',VW/2,348);
  ctx.textAlign='left';
  // 皮特在画外时，右边缘给个箭头
  const peX=B.followPeteX-B.followCam;
  if(peX>VW-10){
    const yy=clamp(l7FollowPeteY()-40,30,VH-40);
    ctx.globalAlpha=0.5+0.3*Math.sin(B.t*5);
    ctx.fillStyle='#ffd27a';
    ctx.beginPath(); ctx.moveTo(VW-14,yy); ctx.lineTo(VW-24,yy-6); ctx.lineTo(VW-24,yy+6); ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.6; ctx.font='8px '+FONT; ctx.textAlign='right';
    ctx.fillText(Math.round(Math.abs(B.followPeteX-B.followX)/32)+'m',VW-28,yy+3);
    ctx.textAlign='left';
  }
  ctx.globalAlpha=1;
  drawVignette();
}
function l7DrawFollowTalk(){
  l7DrawFollowWalk();
  l7CineUI();
  if(L7S.talk) l7TalkBox();
}
function l7LockFaceDraw(){
  const B=L7S, d=L7_LOCKUI.disp;
  const sh=B.lockShake>0?Math.sin(B.lockShake*70)*B.lockShake*10:0;
  ctx.fillStyle='#100d10'; ctx.fillRect(0,0,VW,VH);
  /* 走廊那点余光：从脚底往上打的一束 */
  ctx.globalAlpha=0.055; ctx.fillStyle='#ffd9a0';
  ctx.beginPath(); ctx.moveTo(VW/2-42,VH); ctx.lineTo(VW/2-200,0); ctx.lineTo(VW/2+200,0); ctx.lineTo(VW/2+42,VH);
  ctx.closePath(); ctx.fill(); ctx.globalAlpha=1;
  ctx.save(); ctx.translate(Math.round(sh),0);
  for(let i=0;i<9;i++){
    const x=i*72-6;
    P(ctx,x,0,70,VH,i%2?'#2a2019':'#2e231c');
    P(ctx,x,0,2,VH,'#1a1410'); P(ctx,x+68,0,2,VH,'#191310');
    for(let y=18;y<VH;y+=44) P(ctx,x+9+((i*17+y)%22),y,26,1,'rgba(0,0,0,0.18)');
  }
  P(ctx,0,42,VW,8,'#3a2b20'); P(ctx,0,44,VW,2,'#4a382a');
  P(ctx,0,VH-34,VW,34,'#1c1510'); P(ctx,0,VH-38,VW,4,'#120d09');
  P(ctx,176,26,288,14,'#4a4640'); P(ctx,176,26,288,3,'#6c675f'); P(ctx,176,37,288,3,'#24211e');
  for(const rx of [186,444]) P(ctx,rx,31,7,3,'#2a2724');
  /* 锁板 */
  const px=195,py=64,pw=250,ph=252;
  P(ctx,px-7,py-7,pw+14,ph+14,'#221d19');
  P(ctx,px,py,pw,ph,'#3c3833');
  P(ctx,px,py,pw,3,'#5a554e'); P(ctx,px,py+ph-3,pw,3,'#25211d');
  P(ctx,px,py,3,ph,'#4c4741'); P(ctx,px+pw-3,py,3,ph,'#2c2825');
  for(const q of [[px+9,py+9],[px+pw-15,py+9],[px+9,py+ph-15],[px+pw-15,py+ph-15]])
    P(ctx,q[0],q[1],6,6,'#6c675f');
  /* 显示屏 */
  P(ctx,d.x-4,d.y-4,d.w+8,d.h+8,'#1a1714');
  P(ctx,d.x,d.y,d.w,d.h,'#0a0f0c');
  P(ctx,d.x,d.y,d.w,2,'#2a3a30');
  P(ctx,d.x,d.y+2,2,d.h-2,'#17241d');
  const sw=34, sg=12, tw=sw*4+sg*3, sx0=d.x+(d.w-tw)/2, sy=d.y+7, shh=28;
  for(let i=0;i<4;i++){
    const x=sx0+i*(sw+sg);
    P(ctx,x,sy,sw,shh,'#0d1411'); P(ctx,x,sy+shh-2,sw,2,'#1e2e26');
  }
  const col=B.lockDone?'#9af08a':(B.lockShake>0?'#ff6a4a':'#ffd27a');
  ctx.font='bold 22px '+FONT; ctx.textAlign='center'; ctx.textBaseline='middle';
  for(let i=0;i<4;i++){
    const ch=B.lockIn[i]||'';
    ctx.globalAlpha=ch?1:0.3; ctx.fillStyle=col;
    ctx.fillText(ch||'–',sx0+i*(sw+sg)+sw/2,sy+shh/2+1);
  }
  ctx.globalAlpha=1; ctx.textBaseline='alphabetic'; ctx.textAlign='left';
  /* 12 个键 */
  for(let i=0;i<12;i++){
    const r=l7LockKeyAt(i);
    const hot=!B.lockDone&&mouse.x>=r.x&&mouse.x<=r.x+r.w&&mouse.y>=r.y&&mouse.y<=r.y+r.h;
    P(ctx,r.x,r.y,r.w,r.h,hot?'#57514a':'#43403a');
    P(ctx,r.x,r.y,r.w,3,hot?'#7a736a':'#5a554e');
    P(ctx,r.x,r.y+r.h-3,r.w,3,'#26221f');
    P(ctx,r.x,r.y,2,r.h,'#4f4a44'); P(ctx,r.x+r.w-2,r.y,2,r.h,'#2e2a26');
    ctx.font='bold 16px '+FONT; ctx.textAlign='center';
    ctx.fillStyle=hot?'#ffe9b0':'#d8d2c6';
    ctx.fillText(L7_LOCKKEYS[i],r.x+r.w/2,r.y+r.h/2+6);
  }
  ctx.textAlign='left';
  ctx.restore();
  /* 键盘底下的状态行 + 已找到的线索 */
  const msg=B.lockMsgT>0&&B.lockMsg?B.lockMsg
    :(B.lockDone?'咔哒。':'输入四位数字');
  ctx.font='bold 11px '+FONT; ctx.textAlign='center';
  ctx.globalAlpha=B.lockDone?0.95:0.8;
  ctx.fillStyle=B.lockDone?'#9af08a':(B.lockShake>0?'#ff8a72':'#cfc8b4');
  ctx.fillText(msg,VW/2,332);
  ctx.textAlign='left'; ctx.globalAlpha=1;
  const cl=B.retClues||{}, arr=[];
  if(cl.note) arr.push('便条 · 后两位 87');
  if(cl.ledger) arr.push('账本 · 1987');
  if(cl.photo) arr.push('照片 · 1987');
  /* 只找到便条的人会卡在「前两位是多少」：直接把还没翻的两处写出来，别再让他在两层楼里瞎转 */
  if(!arr.length) arr.push('还没找到 · 一楼餐桌便条、矮柜 / 二楼床垫');
  else if(!cl.ledger&&!cl.photo) arr.push('前两位 · 一楼矮柜 / 二楼床垫');
  ctx.font='8px '+FONT; ctx.globalAlpha=0.55; ctx.fillStyle='#8fbfae'; ctx.textAlign='center';
  ctx.fillText('线索　'+arr.join('　·　'),VW/2,350);
  ctx.textAlign='left'; ctx.globalAlpha=1;
}
/* 锁开了：门板朝屋里让开，缝里是黑的，最后切黑接结算 */
function l7LockDoorDraw(){
  const B=L7S;
  const k=l7Ease(clamp(B.lockT/1.0,0,1));
  const w=Math.max(8,VW*(1-k*0.92));
  ctx.fillStyle='#050507'; ctx.fillRect(0,0,VW,VH);
  ctx.globalAlpha=0.10+0.18*k; ctx.fillStyle='#8a6a3a';
  ctx.fillRect(Math.round(w),0,VW-Math.round(w),VH); ctx.globalAlpha=1;
  for(let i=0;i<8;i++){
    const x=Math.round(w*i/8), x2=Math.round(w*(i+1)/8);
    P(ctx,x,0,Math.max(1,x2-x),VH,i%2?'#251c16':'#2b211a');
  }
  P(ctx,0,42,Math.round(w),8,'#3a2b20');
  P(ctx,0,VH-34,Math.round(w),34,'#1a130e');
  const px=Math.round(195*w/VW), pw=Math.round(250*w/VW);
  if(pw>18){ P(ctx,px,64,pw,252,'#2a2723'); P(ctx,px,64,pw,3,'#464039'); }
  ctx.globalAlpha=0.55; P(ctx,Math.round(w)-2,0,2,VH,'#7a6244'); ctx.globalAlpha=1;
  ctx.font='9px '+FONT; ctx.globalAlpha=0.5; ctx.fillStyle='#cfc8b4';
  ctx.fillText('皮特家 · 二楼 · 19:27',18,24); ctx.globalAlpha=1;
}
function l7LockDraw(){
  const B=L7S;
  if(B.lockDone&&B.lockT>0.45){ l7LockDoorDraw(); drawVignette(); return; }
  l7LockFaceDraw();
  drawVignette();
  ctx.font='8px '+FONT; ctx.globalAlpha=0.5; ctx.fillStyle='#e8dcc0';
  ctx.fillText('皮特家 · 二楼 · 19:27',18,24);
  ctx.textAlign='right'; ctx.fillText('Esc · 先退开',VW-18,24);
  ctx.textAlign='left'; ctx.globalAlpha=1;
}

/* ==================== 剧情组 ==================== */
/* 一组 = 一处场景里的一段戏：一段对白，或者一个动作节拍。
   跳过键只跳过正在播的这一组，落点是下一组开场那一帧，
   所以每组的入口都复用自然流转那同一个函数——跳过去和顺着播下来是同一个状态。
   go 留空的几组（阳台喊话 / 皮特交代 / 对面开门 / 门上玻璃）只能由前一手游戏段自然演出来，
   跳过键够不到：它们前面分别是潜行、磨刀小游戏、夜袭潜行、门里门外那七句，那几截是可玩的或本身就是最后一组。 */
const L7_GROUP=[
  {n:'阳台喊话',  s:['look','talk1']},
  {n:'爬梯遇袭',  s:['run','climb','grab','closeup','into'], go:l7EnterClimb},
  {n:'进屋道谢',  s:['stand','talk2'],                       go:l7EnterHouse},
  {n:'下楼大吃',  s:['down','set','take','table','eat'],     go:l7EnterEat},
  {n:'自报家门',  s:['talk3'],                               go:l7EnterNames},
  {n:'柴刀伏笔',  s:['knife','out'],                         go:l7EnterKnife},
  {n:'屋里走动',  s:['free','grind'],                        go:l7FreeStart},
  {n:'皮特交代',  s:['chat']},
  {n:'阳台委托',  s:['balc'],                                go:l7EnterBalc},
  {n:'沙发等落日',s:['down2','sofa'],                        go:l7EnterDown2},
  {n:'窗外落日',  s:['sun'],                                 go:l7EnterDusk},
  {n:'皮特取刀',  s:['mach'],                                go:l7EnterMach},
  {n:'摸过大街',  s:['sneak'],                               go:l7StartSneak},
  {n:'对面开门',  s:['unlock']},
  {n:'走进对面家',s:['tbin','tb1'],                          go:l7EnterTb},
  {n:'楼下走动',  s:['tbfree'],                             go:l7EnterTbFree},
  {n:'旋梯上楼',  s:['spiral'],                             go:l7EnterTb2},
  {n:'二楼查看',  s:['tb2free','photo'],                    go:l7EnterTb2},
  {n:'旋梯下楼',  s:['tbdown'],                             go:l7EnterTb1F},
  {n:'腐坏的食物',s:['fridge'],                             go:l7BeginFridge},
  {n:'门被摔上',  s:['slam','bar'],                         go:l7EnterBar},
  {n:'门上玻璃',  s:['glass']},
  {n:'丧尸醒了',  s:['wake'],                               go:l7BeginWake},
  {n:'杀回皮特家',s:['fight'],                              go:l7StartFight},
  {n:'回到客厅',  s:['retin'],                              go:l7EnterReturn},
  {n:'上楼看看',  s:['retfree'],                            go:l7EnterRetFree},
  {n:'那把锁',    s:['lock'],                               go:l7BeginLock},
  {n:'推门看见',  s:['roomin'],                             go:l7EnterRoom},
  {n:'铁链崩断',  s:['roombreak'],                          go:l7BeginRoomBreak},
  {n:'去拿手枪',  s:['roomfree'],                           go:l7EnterRoomFree},
  {n:'一枪爆头',  s:['roomend']},
  {n:'跟着皮特',  s:['follow']},                                    // 可玩：四倍长街自己走，跳过键够不到
  {n:'街角的对话',s:['followtalk']},
  {n:'翻墙进院',  s:['followhop'],                            go:l7EnterFollowHop},
  {n:'院子里的野马',s:['followyard'],                          go:l7EnterFollowYard},
  {n:'开往市中心',s:['followdrive'],                           go:l7EnterFollowDrive},
  {n:'车消失在街上',s:['followzoom'],                          go:l7EnterFollowZoom},
];
function l7GroupIdx(st){
  for(let i=0;i<L7_GROUP.length;i++) if(L7_GROUP[i].s.indexOf(st)>=0) return i;
  return -1;
}

/* 跳过落点用的几个入口：把人摆到「上一组刚演完」的那个位置，再把该归零的计数归零 */
function l7EnterClimb(){
  const B=L7S;
  B.cine=false;                         // 重铺门口那群尸：l7BeginCine 自己会把他摆回门前台阶下
  l7BeginCine('street');
  l7Go('run');
  B.way=0; B.pete=0; B.climb=0; B.climbFrom=0; B.grabs=0; B.cutDone=false; B.flash=0;
  player.carrying=true;
}
function l7EnterEat(){
  const B=L7S, p=player;
  if(B.zone!=='house') l7EnterHouse();
  const a=L7_DOWN_WP[0];
  p.x=a.x; p.y=a.y; p.carrying=true; B.way=0;
  p.dir=2; p.facing=Math.PI; l7Stand();
  B.setT=0; B.takeT=0; B.took=0; B.eatT=0; B.bites=0; B.biteT=0;
  B.caseDown=0; B.caseLand=0; B.fridgeDoor=0; B.fridgeJig=0;
  B.pete=1; l7Go('down');
}
/* 餐桌那两组的公共起手：已经吃完了，箱子搁在冰箱门前，人还在桌边 */
function l7SitTable(){
  const B=L7S, p=player;
  if(B.zone!=='house') l7EnterHouse();
  const e=L7_TABLE_WP[L7_TABLE_WP.length-1];
  p.x=e.x; p.y=e.y; p.carrying=false; B.way=0; l7Stand();
  B.setT=L7_SET_DROP; B.takeT=2; B.took=1; B.caseDown=1; B.caseLand=0;
  B.fridgeDoor=0; B.fridgeJig=0; B.eatT=L7_EAT_END; B.bites=5; B.biteT=0;
  B.pete=1;
}
function l7EnterNames(){ l7SitTable(); l7Go('talk3'); l7Talk(L7_TALK3); }
function l7EnterKnife(){ l7SitTable(); l7Go('knife'); }
/* 落日那一拍：直接从「天已经黄了」接进来，不然特写里还是大白天 */
function l7EnterDusk(){ L7S.sunT=1; L7S.ptA=0; l7EnterSun(); }
/* 对面这屋里交给玩家：皮特已经进了车库，大门还敞着——到 fridge 那一拍才关上 */
function l7EnterTbFree(){
  const B=L7S, p=player;
  B.tbIn=1; B.tbGar=0; B.tbGone=true; B.tbWalk=true; B.pete=0;
  p.x=L7_TB_VIT[1].x; p.y=L7_TB_VIT[1].y;
  l7TbFree(false);
}

function l7CineAdvance(){
  const B=L7S;
  if(B.stage==='grind') return;             // 磨刀时按住的是左键，不能当成"推进剧情"
  if(B.stage==='lock') return;              // 密码锁自己收点击（l7LockUpdate 里按边沿判键），别让一下就把戏推走
  /* 跟着皮特这一段只有对白吃输入：走路要玩家自己按键，别让空格把镜头推走 */
  if(B.stage.indexOf('follow')===0){ if(B.talk) l7TalkAdvance(); return; }
  if(B.talk){ l7TalkAdvance(); return; }
  if(B.stage==='photo'){ if(B.st>L7_TPH.min) l7EndPhoto(); return; }   // 空格/点击=把相片放回去
  if(B.stage==='look'){ B.st=99; return; }
  if(B.stage==='climb'||B.stage==='grab'){ B.st=99; }
}
function l7CineSkip(){
  const B=L7S;
  if(B.stage==='grind'||B.stage==='lock') return;
  if(B.ended||!B.cine) return;
  /* 门口这一屏三段都是同一 stage：跳过只往前推一段（对白 → 鬼脸 → 第二段对白 → 收黑） */
  if(B.stage==='phone'){
    B.talk=null; B.line=0; B.chars=0; B.pause=0;
    if(B.phonePh==='call1') l7PhoneGag();
    else if(B.phonePh==='gag') l7PhoneCall2();
    else if(B.phonePh==='call2'){ B.phonePh='out'; B.phoneT=0; }
    return;
  }
  /* 走街这一段：跳过不是「跳过剧情」，是直接到东头院墙把三句接上 */
  if(B.stage==='follow'){
    B.followStop=L7_FOLLOW_STOPS.length-1; B.followWait=2;
    B.followPeteX=L7_FOLLOW_STOPS[L7_FOLLOW_STOPS.length-1];
    B.followX=Math.max(B.followX,B.followPeteX-70);
    B.followY=clamp(l7FollowPeteY(),L7_F_MINY,L7_F_MAXY);
    B.followCam=Math.round(clamp(B.followX-VW*0.34,0,L7_FOLLOW_LEN-VW));
    l7EnterFollowTalk();
    return;
  }
  B.talk=null; B.line=0; B.chars=0; B.pause=0;
  /* 黑幕那一拍算「下一组还没开演」：跳过就是别切了，直接开演；
     其余各拍跳的都是「眼下这一组剩下的部分」，所以往后找第一组有入口的 */
  const dip=B.stage==='dip';
  const cur=l7GroupIdx(dip?B.dipTo:B.stage)+(dip?0:1);
  B.dipTo='';
  for(let n=Math.max(0,cur);n<L7_GROUP.length;n++){
    if(L7_GROUP[n].go){ L7_GROUP[n].go(); return; }
  }
  B.sit=0;
  if(B.stage.indexOf('follow')===0) B.followFin=1;
  l7Finish();
}

/* ==================== 过场绘制 ==================== */
/* 爬梯中的维特：脚点 + 翻进窗里时的淡出 */
function l7ClimbPos(){
  const B=L7S;
  const kick=(B.stage==='grab')?Math.sin(B.st*22)*3:0;
  const feet=(L7_LAD.y+8)-B.climb*((L7_LAD.y+8)-(L7_WIN.y-4));
  return {x:L7_LAD.x+kick, y:feet, a:clamp((1.3-B.climb)/0.3,0,1)};
}
/* 皮特站在哪：街上那侧的阳台 / 院子里那扇亮窗 / 二楼 / 一楼餐桌对面 */
function l7PeteAnchor(){
  const B=L7S;
  if(B.zone==='tb'||B.night) return {x:Math.round(B.peteX),y:Math.round(B.peteY),rail:null};   // 跟着人走的那一截，位置自己存着
  if(B.zone==='street'){
    if(B.entry==='street'&&(B.stage==='look'||B.stage==='talk1')) return {x:L7_BALC.x,y:L7_BALC.y,rail:'balc'};
    return {x:L7_WIN.x,y:L7_WIN.y+2,rail:'win'};
  }
  if(B.stage==='stand'||B.stage==='talk2') return {x:L7_PETE_2F.x,y:L7_PETE_2F.y,rail:null};
  if(B.stage==='dip'&&B.dipTo==='balc') return {x:L7_PETE_IN[2].x,y:L7_PETE_IN[2].y,rail:null};
  if(B.stage==='chat'){ const a=l7Path(L7_PETE_IN,clamp((B.st-0.1)/L7_CHAT_TALK,0,1)); return {x:a.x,y:a.y,rail:null}; }
  if(B.stage==='down2'){ const a=l7Path(L7_PETE_DOWN,clamp((B.st+0.55)/3.4,0,1)); return {x:a.x,y:a.y,rail:null}; }
  if(B.stage==='sofa'){ const a=l7Path(L7_PETE_SEAT,clamp(B.st/L7_PETE_SIT,0,1)); return {x:a.x,y:a.y,rail:null}; }
  if(B.stage==='mach'){ const a=l7PeteMach(); return {x:a.x,y:a.y,rail:null}; }
  return {x:L7_PETE_1F.x,y:L7_PETE_1F.y,rail:null};
}
function l7PetePose(){
  const B=L7S;
  if(B.zone==='tb'){
    if(B.stage==='tb1'&&B.talk) return 0;                                // 抬起胳膊往二楼指了指
    return 1;
  }
  if(B.night){
    if(B.stage==='unlock'&&B.st>=L7_UT.key&&B.st<L7_UT.turn) return 0;   // 掏钥匙那一段抬手
    return 1;
  }
  if(B.zone==='street'){
    if(B.stage==='climb'||B.stage==='grab'||B.stage==='into'||B.stage==='closeup') return B.pete||2;
    const wave=(B.stage==='talk1')?(B.line===0||B.line===2):true;
    if(wave&&B.pete===1) return ((B.t*3.2)|0)%2?0:1;
    return B.pete||1;
  }
  if(B.stage==='chat') return B.st<L7_CHAT_TALK?0:1;   // 走过来时抬手打了个招呼
  if(B.stage==='down2'||B.stage==='sofa'||B.stage==='dip') return 1;   // 扶着楼梯下来
  if(B.stage==='mach') return (B.st>L7_MT.walk&&B.st<L7_MT.back)?0:1;   // 抬手去够墙上那把刀
  return B.pete||1;
}
function l7RailOver(a){
  if(!a.rail) return;
  const x0=a.x, y0=a.y;
  ctx.fillStyle='#2c2f33';
  if(a.rail==='balc'){ for(let x=x0-39;x<=x0+39;x+=6) ctx.fillRect(x,y0-20,2,20); ctx.fillStyle='#4a4e52'; ctx.fillRect(x0-41,y0-22,82,3); }
  else{ for(let x=x0-22;x<=x0+22;x+=6) ctx.fillRect(x,y0-18,2,20); ctx.fillStyle='#4a4e52'; ctx.fillRect(x0-24,y0-18,48,3); }
}
/* ---------- 放箱 / 开冰箱 这两拍要的手和道具 ---------- */
/* 一段胳膊：袖口三节 + 手掌，从肩头接到手里的东西 */
function l7Arm(sx,sy,hx,hy){
  for(let i=1;i<=3;i++){
    const k=i/3;
    P(ctx,Math.round(sx+(hx-sx)*k)-3,Math.round(sy+(hy-sy)*k)-2,6,5,'#3b3a40');
  }
  P(ctx,Math.round(hx)-3,Math.round(hy)-3,6,6,'#d8a88a');
  P(ctx,Math.round(hx)-3,Math.round(hy)-3,6,1,'#b8896c');
}
/* take 拍里那只手伸到哪儿了：拉开门探进去，再拎到腰边退回来 */
function l7ReachHand(){
  const B=L7S, p=player, T=B.takeT;
  const inK=l7Ease(clamp((T-0.30)/0.26,0,1));
  const outK=l7Ease(clamp((T-0.62)/0.30,0,1));
  const sx=p.x-11, sy=p.y-38;                          // 左肩
  const fx=L7_FRIDGE.tx*32+13, fy=L7_FRIDGE.ty*32-5;   // 冰箱里那格
  const ax=lerp(sx,fx,inK), ay=lerp(sy,fy,inK);
  return {sx:sx, sy:sy, e:Math.max(inK,outK), x:lerp(ax,p.x-13,outK), y:lerp(ay,p.y-24,outK)};
}
/* 搁在地砖上的血清箱：落那一下压扁再弹回来 */
function l7DrawCaseFloor(){
  const B=L7S, sp=ART.l5.cooler, L=L7_CASE;
  shadow(L.x,L.y,13);
  const k=B.caseLand/0.24, sq=k>0?Math.round(Math.sin(k*Math.PI)*3):0;
  ctx.drawImage(sp,Math.round(L.x-14-sq),Math.round(L.y-22+sq),28+sq*2,24-sq);
}
/* 手里的口粮：越吃越短，每咬一口抬一下手 */
function l7DrawFood(){
  const B=L7S, p=player, sp=ART.l7&&ART.l7.food;
  if(!sp||B.bites>=5) return;
  const st=B.stage;
  let hx,hy,grip=false;
  if(st==='take'){
    if(!B.took) return;
    const h=l7ReachHand(); hx=h.x-8; hy=h.y-6;
  } else if(st==='table'||st==='eat'){
    const bob=st==='table'?Math.sin(B.t*10)*2:Math.sin(clamp(B.biteT/0.26,0,1)*Math.PI)*7;
    hx=p.x+7; hy=p.y-40-bob;
    grip=true;
    l7Arm(p.x+11,p.y-28,hx+sp.width-3,hy+8);
  } else return;
  const gone=Math.round(sp.width*Math.min(4,B.bites)/6);
  ctx.drawImage(sp,gone,0,sp.width-gone,sp.height,Math.round(hx+gone),Math.round(hy),sp.width-gone,sp.height);
  if(grip) P(ctx,Math.round(hx+sp.width-5),Math.round(hy+7),4,5,'#d8a88a');
}
/* 楼梯近侧的镂空栅栏：柱子 6px 一根、高 22px（差不多半个身子），顶栏跟着梯段一起斜上去。
   画在 overlay 而不是地图上 —— 它得压在站在梯段上的人的腿上，人才是「在栏杆那边」往上走 */
function l7StairRail(){
  const H=22;
  for(let y=L7_SF.y0-4;y>L7_SF.y1+2;y-=6){
    const ex=l7StairEdge(y);
    P(ctx,ex-3,y-H,2,H,'#2b2e32'); P(ctx,ex-3,y-H,1,H,'#41464b');
  }
  for(let y=L7_SF.y1+2;y<L7_SF.y0-2;y++){
    const ex=l7StairEdge(y);
    P(ctx,ex-5,y-H,7,2,'#474b50'); P(ctx,ex-5,y-H,7,1,'#5d6268');
  }
  for(const y of [L7_SF.y0-4,L7_SF.y1+2]){                 // 两头的新柱：收住整排栅栏
    const ex=l7StairEdge(y);
    P(ctx,ex-5,y-H-3,5,H+6,'#3a3e43'); P(ctx,ex-5,y-H-3,2,H+6,'#4d5257');
  }
}
/* 腐食那团味儿：冰箱门一开就浮在门口，苍蝇绕着圈。门开着就一直在那儿 */
function l7TbStink(){
  const B=L7S, k=clamp(B.tbFr,0,1), x=L7_TBFR.x-10, y=L7_TBFR.y-30;
  ctx.globalAlpha=0.14*k; ctx.fillStyle='#7a8a3a';
  ctx.fillRect(x-6,y-16,44,42);
  ctx.globalAlpha=0.5*k;
  for(let i=0;i<6;i++){
    const a=B.tbFly*(1.5+i*0.31)+i*1.1;
    ctx.fillStyle=i%2?'#1a1c14':'#3a3d24';
    ctx.fillRect(Math.round(x+10+Math.cos(a)*(8+(i%3)*5)),Math.round(y-4+Math.sin(a*1.4)*7),2,2);
  }
  ctx.globalAlpha=1;
}
/* 对面这屋里的两层皮：盘梯子上那个人（引擎那份已经藏起来，脚点跟着踏面走）+ 按 E 的浮标 */
function l7TbOver(){
  const B=L7S, p=player;
  if(B.tbFr>0.02) l7TbStink();
  if(B.tbUp>0){
    const spr=ART.player.up[((B.t*6)|0)%4];
    /* 上楼最后一小截：人往画面上沿以外走，一寸寸淡掉；下楼那一拍不淡，他是往洞里沉 */
    ctx.globalAlpha=B.stage==='spiral'?clamp((p.y-L7_TBCAMY0)/34,0,1):1;
    ctx.drawImage(spr,Math.round(p.x-16),Math.round(p.y-47));
    ctx.globalAlpha=1;
    return;
  }
  if(!B.free||B.talk) return;
  for(const o of l7TbProps()){
    const near=B.nearProp===o, exit=!!o.go, k=near?1:0.5;
    ctx.globalAlpha=(0.4+0.34*Math.sin(GAME.time*4.4))*k;
    ctx.strokeStyle='#ffe27a'; ctx.lineWidth=2;
    ctx.strokeRect(o.x-22,o.y-14,44,26);
    ctx.globalAlpha=1;
    if(!near&&!exit) continue;
    const bx=Math.round(o.x), by=Math.round(o.y-34-Math.sin(GAME.time*3)*2);
    ctx.globalAlpha=near?1:0.5;
    ctx.fillStyle='#0d0f14'; ctx.fillRect(bx-11,by-11,22,20);
    ctx.strokeStyle=near?'#ffe27a':'#8a8272'; ctx.lineWidth=1;
    ctx.strokeRect(bx-10.5,by-10.5,21,19);
    ctx.fillStyle=near?'#ffe27a':'#c9c2ae'; ctx.font='bold 12px '+FONT;
    ctx.textAlign='center'; ctx.fillText('E',bx,by+4);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}
function l7DrawOver(){
  const B=L7S, A=ART.l7;
  /* 柴刀递到手以后就一直提着：夜里摸过街那一整段都在他右手里。
     画在这一层而不是 drawPlayerExtra —— 沙发/台面这些底边更靠南的 struct 会把他连刀一起盖掉。
     拿到手枪以后这只手换成左轮，砍刀不再出现在身上 */
  if(B.knife&&A&&A.machete&&!(B.stage==='mach'&&B.st<=L7_MT.hand)){
    const k=l7KnifeAt(player), bob=player.moving?Math.sin(player.animT*3)*1.2:0;
    if(B.pistol) l7HandPistolAt({x:k.x,y:k.y+bob});
    else ctx.drawImage(A.machete,Math.round(k.x),Math.round(k.y+bob));
  }
  if(B.pete&&B.stage!=='closeup'){
    const spr=A.pete[l7PetePose()], a=l7PeteAnchor();
    ctx.drawImage(spr,Math.round(a.x-spr.width/2),Math.round(a.y-spr.height));
    l7RailOver(a);
    if(B.stage==='mach'&&B.st>L7_MT.walk&&B.st<=L7_MT.hand) l7DrawMachHand(a);
    if(B.stage==='unlock'&&B.st>=L7_UT.key-0.05&&B.st<=L7_UT.open+0.15) l7DrawKeys(a);
    if(B.stage==='grab'&&B.st>1.2){
      ctx.globalAlpha=0.9; ctx.fillStyle='#ffe6a8';
      ctx.beginPath(); ctx.arc(a.x+16,a.y-14,9,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
    }
  }
  // 爬梯中的维特：一手抓梯，一手举着血清箱
  if(B.zone==='street'&&(B.stage==='climb'||B.stage==='grab'||B.stage==='into')){
    const f=l7ClimbPos(), spr=ART.player.up[(B.t*5|0)%4];
    ctx.globalAlpha=f.a;
    ctx.drawImage(spr,Math.round(f.x-16),Math.round(f.y-47));
    P(ctx,f.x+9,f.y-30+Math.sin(B.t*5)*2,7,9,'#3b3a40');             // 举箱的那条胳膊
    ctx.drawImage(ART.l5.cooler,Math.round(f.x+8),Math.round(f.y-42+Math.sin(B.t*5)*2));
    ctx.globalAlpha=1;
    if(B.grabs){                                                     // 它也爬上来了：脑袋顶到维特脚底下
      const hx=f.x-2, hy=f.y-2, bx=f.x+12, by=f.y+44;
      P(ctx,hx-9,hy+3,18,16,'#7f8f62');                               // 往上顶的脑袋
      P(ctx,hx-9,hy+3,18,3,'#93a374'); P(ctx,hx+6,hy+3,3,16,'#5f6f45');
      P(ctx,hx-6,hy+8,4,4,'#12160e'); P(ctx,hx+2,hy+8,4,4,'#12160e');
      P(ctx,hx-5,hy+14,10,4,'#241d14');
      for(let i=0;i<3;i++) P(ctx,hx-4+i*4,hy+14,2,3,'#dcd8c6');
      P(ctx,hx-14,hy+18,28,16,'#465236');                             // 肩，压在下面那格梯子上
      P(ctx,hx-14,hy+18,28,3,'#556343');
      for(let i=0;i<5;i++){                                           // 从它肩上够到靴子的那条胳膊
        const k=i/4;
        P(ctx,bx+(hx-bx)*k-3,by+(hy-by)*k-2,7,7,'#6f7f52');
      }
      P(ctx,hx-7,hy-4,13,6,'#8a9a6a');                                // 扣住靴子的手
      for(let i=0;i<3;i++) P(ctx,hx-6+i*5,hy-9,3,6,'#9aab78');
    }
  }
  if(B.zone==='street') return;
  if(B.zone==='tb'){ l7TbOver(); return; }
  l7StairRail();
  // 柴刀的伏笔 → 可操作段：墙上那把刀一直闪，走近了才亮出「按 E」。
  // 杀回来这一截刀已经提在手上，墙上那钩子就别再闪了
  if(!B.ret&&(B.stage==='knife'||B.stage==='out'||B.free)){
    const k=B.nearKnife?1:0.55;
    ctx.globalAlpha=(0.45+0.35*Math.sin(GAME.time*4.4))*k;
    ctx.strokeStyle='#ffe27a'; ctx.lineWidth=2;
    ctx.strokeRect(L7_MACH.tx*32-11,L7_MACH.ty*32-11,46,24);
    ctx.globalAlpha=1;
    if(B.free){
      const bx=L7_MACH.tx*32+12, by=L7_MACH.ty*32-30-Math.sin(GAME.time*3)*2;
      ctx.globalAlpha=B.nearKnife?1:0.45;
      ctx.fillStyle='#0d0f14'; ctx.fillRect(bx-11,by-11,22,20);
      ctx.strokeStyle=B.nearKnife?'#ffe27a':'#6b6472'; ctx.lineWidth=1;
      ctx.strokeRect(bx-10.5,by-10.5,21,19);
      ctx.fillStyle=B.nearKnife?'#ffe27a':'#9a94a4'; ctx.font='bold 12px '+FONT;
      ctx.textAlign='center'; ctx.fillText('E',bx,by+4);
      ctx.textAlign='left'; ctx.globalAlpha=1;
    }
  }
  // 杀回来以后：二楼走廊西头那扇锁着的门，走近了给个 E 的记号
  if(B.ret&&B.free&&B.nearLock){
    const bx=L7_LBDOR.x, by=L7_LBDOR.y-46-Math.sin(GAME.time*3)*2;
    ctx.globalAlpha=1; ctx.fillStyle='#0d0f14'; ctx.fillRect(bx-11,by-11,22,20);
    ctx.strokeStyle='#ffe27a'; ctx.lineWidth=1; ctx.strokeRect(bx-10.5,by-10.5,21,19);
    ctx.fillStyle='#ffe27a'; ctx.font='bold 12px '+FONT; ctx.textAlign='center';
    ctx.fillText('E',bx,by+4); ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  // 门开了以后：东边卧室柜面上那把枪，走近了才亮 E
  if(B.roomFree&&B.nearPistol){
    const bx=L7_PISTOL.x-24, by=L7_PISTOL.y+30-Math.sin(GAME.time*3)*2;
    ctx.globalAlpha=1; ctx.fillStyle='#0d0f14'; ctx.fillRect(bx-11,by-11,22,20);
    ctx.strokeStyle='#ffe27a'; ctx.lineWidth=1; ctx.strokeRect(bx-10.5,by-10.5,21,19);
    ctx.fillStyle='#ffe27a'; ctx.font='bold 12px '+FONT; ctx.textAlign='center';
    ctx.fillText('E',bx,by+4); ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  // 血清箱搁在冰箱脚边，放下之后就一直在那儿
  if(B.caseDown) l7DrawCaseFloor();
  // 开冰箱那只手
  if(B.stage==='take'){
    const h=l7ReachHand();
    if(h.e>0.03) l7Arm(h.sx,h.sy,h.x,h.y);
  }
  l7DrawFood();
  // 沙发上那两位：站着的那张图一收，坐下的这截就淡进来（黑幕那一下也得接着画）
  if(B.sitP>0||B.sit>0){
    l7SitFigure(L7_SEAT[0].x,L7_SEAT[0].y,0,clamp(B.sitP,0,1));
    l7SitFigure(L7_SEAT[1].x,L7_SEAT[1].y,1,clamp((B.sit-0.45)/0.4,0,1));
  }
}
function l7DrawDust(){
  const B=L7S;
  for(const p of B.parts){
    const k=1-p.t/p.life;
    ctx.globalAlpha=k*(p.a||0.24);
    ctx.fillStyle=p.col;
    ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
  }
  ctx.globalAlpha=1;
}
function l7CineCaption(){
  const B=L7S;
  if(B.stage.indexOf('follow')===0) return l7FollowCaption();
  if(B.zone==='street'&&!B.night) return 'C 城 · 东段 · 06:40';   // 天黑以后别再挂白天那个表
  if(B.stage==='retin') return '皮特家 · 一楼 · 19:26';
  if(B.stage==='chat') return '皮特家 · 一楼 · 07:02';
  if(B.stage==='balc') return '皮特家 · 二楼阳台 · 07:05';
  if(B.stage==='down2') return '皮特家 · 二楼 → 一楼 · 07:08';
  if(B.stage==='sofa') return '皮特家 · 一楼 · '+(B.sunT>0.5?'18:20':'07:12');
  if(B.stage==='sun'){
    const k=l7Ease(clamp(B.st/5.6,0,1));               // 日头沉下去这二十来分钟，表也跟着走
    return '窗外 · 18:'+(26+Math.round(26*k));
  }
  if(B.stage==='mach') return '皮特家 · 一楼 · 18:54';
  if(B.stage==='unlock') return '街对面 · 18:58';
  if(B.stage==='tbin') return '街对面 · 19:01';
  if(B.stage==='tb1') return '街对面 · 一楼 · 19:03';
  if(B.stage==='spiral') return '街对面 · 一楼 → 二楼 · 19:06';
  if(B.stage==='photo') return '街对面 · 二楼 · 19:09';
  if(B.stage==='tbdown') return '街对面 · 二楼 → 一楼 · 19:11';
  if(B.stage==='fridge') return '街对面 · 一楼 · 19:13';
  if(B.stage==='slam'||B.stage==='bar') return '街对面 · 一楼 · 19:15';
  if(B.stage==='glass') return '街对面 · 门里往外 · 19:16';
  if(B.stage==='roomin'||B.stage==='roombreak'||B.stage==='roomfree') return '皮特家 · 二楼 · 锁着的房间 · 19:29';
  if(B.stage==='roomend') return '皮特家 · 二楼 · 锁着的房间 · 19:'+((B.endPh==='pre'||B.endPh==='aim')?'31':'32');
  if(B.stage==='phone') return '皮特家 · 门外 · 19:35';
  if(B.stage==='dip') return B.dipTo==='balc'?'皮特家 · 一楼 → 二楼 · 07:04':
    B.dipTo==='down2'?'皮特家 · 二楼 → 一楼 · 07:08':
    B.dipTo==='mach'?'皮特家 · 一楼 · 18:52':
    B.dipTo==='sneak'?'皮特家 → 街对面 · 18:56':
    B.dipTo==='unlock'?'街对面 · 门口 · 18:57':
    B.dipTo==='tbin'?'街对面 · 19:00':
    B.dipTo==='tb2'?'街对面 · 一楼 → 二楼 · 19:07':
    B.dipTo==='tb1f'?'街对面 · 二楼 → 一楼 · 19:12':
    B.dipTo==='glass'?'街对面 · 门口 · 19:16':'皮特家 · 一楼 · 18:24';
  return '皮特家 · 二楼 → 一楼';
}
function l7CineUI(){
  const B=L7S;
  uiRects.push({id:'cineSkipBtn',x:VW-96,y:12,w:84,h:18});
  ctx.globalAlpha=0.7; ctx.fillStyle='#0b0c12'; ctx.fillRect(VW-96,12,84,18);
  ctx.globalAlpha=0.9; ctx.strokeStyle='#5c5662'; ctx.lineWidth=1;
  ctx.strokeRect(VW-95.5,12.5,83,17);
  ctx.globalAlpha=0.9; ctx.fillStyle='#cfc8b4'; ctx.font='9px '+FONT; ctx.textAlign='center';
  ctx.fillText('跳过本段 »',VW-54,24); ctx.textAlign='left'; ctx.globalAlpha=1;
  ctx.globalAlpha=0.5; ctx.font='8px '+FONT; ctx.fillStyle='#e8dcc0';
  ctx.fillText(l7CineCaption(),18,24);
  ctx.globalAlpha=1;
}
function l7TalkBox(){
  const B=L7S, line=B.talk[B.line];
  // 阳台那一拍底下压着的只是栏杆水泥台，把框往下挪，好让皮特整个人露出来
  const bx=34,by=B.stage==='balc'?300:(B.zone==='house'?282:286),bw=VW-68,bh=50;
  /* 皮特抓狂那一句：整只框跟着他的手抖，右上方再压一张炸毛的脸 */
  const rk=line.rage?B.roomRageT:0;
  ctx.save();
  if(rk>0) ctx.translate(Math.round(Math.sin(GAME.time*47)*2.2),Math.round(Math.cos(GAME.time*53)*1.4));
  ctx.globalAlpha=0.78; ctx.fillStyle='#080910'; ctx.fillRect(bx,by,bw,bh);
  ctx.globalAlpha=0.65; ctx.strokeStyle='#4a4350'; ctx.lineWidth=1;
  ctx.strokeRect(bx+0.5,by+0.5,bw-1,bh-1);
  ctx.globalAlpha=1;
  ctx.font='bold 10px '+FONT; ctx.fillStyle=L7_NAMECOL[line.who]||'#efe9d8';
  ctx.fillText(line.who,bx+12,by-4);
  if(line.act){
    ctx.font='9px '+FONT; ctx.fillStyle='#8f8898';
    ctx.fillText('（'+line.act+'）',bx+12+ctx.measureText(line.who).width+46,by-5);
  }
  const txt=line.text.slice(0,B.chars);
  const lines=storyWrap(txt,'12px '+FONT,bw-28);
  ctx.font='12px '+FONT; ctx.fillStyle='#efe9d8';
  for(let i=0;i<lines.length;i++) ctx.fillText(lines[i],bx+14,by+21+i*16);
  ctx.textAlign='right'; ctx.font='8px '+FONT; ctx.fillStyle='#6f6878';
  ctx.fillText(B.chars<line.text.length?'点击 / 空格 显示全文':'点击 / 空格 继续',bx+bw-12,by+bh-8);
  ctx.textAlign='left';
  ctx.restore();
  if(rk>0) l7RageFace(bx+bw-42,by-6,rk);
}

/* ---------- 第一人称特写：一枪打掉它的头 ---------- */
/* ==================== 收尾三段：沙发上 / 二楼阳台 / 窗外 ==================== */
/* 两个座垫只隔 30 个像素，所以这截必须压到一人多高：
   整张图从 y-26 到 y+4，站着的那张归世界画，坐下的样子只能在这儿拼出来 */
function l7SitFigure(x,y,who,a){
  if(a<=0.02) return;
  const B=L7S, pete=(who===0);
  const coat=pete?'#7d684a':'#8a2f2f', coatD=pete?'#6d5a3f':'#6b2323';
  const skin=pete?'#d8b89a':'#d9a878', hair=pete?'#e8e4dc':'#3a2c24';
  const leg=pete?'#3b3a40':'#3a4a66', shoe=pete?'#22242a':'#d8d4c8';
  ctx.save(); ctx.globalAlpha=a;
  P(ctx,x-1,y-6,12,6,leg);                              // 大腿往前伸，冲着窗
  P(ctx,x+7,y-3,4,4,leg); P(ctx,x+5,y+1,9,3,shoe);      // 膝盖底下那点小腿、鞋
  P(ctx,x-11,y-15,13,3,coatD);                          // 肩
  P(ctx,x-11,y-14,12,15,coatD); P(ctx,x-10,y-13,9,12,coat);
  P(ctx,x-6,y-24,9,10,skin);                            // 侧过去的头：脸朝着东边那扇窗
  P(ctx,x-8,y-25,5,11,hair); P(ctx,x-7,y-26,8,3,hair);
  if(pete){ P(ctx,x+1,y-21,2,2,'#2a2f38'); P(ctx,x,y-17,4,3,'#dcd6cc'); }  // 老花镜、白胡子
  else{ P(ctx,x+1,y-21,2,2,'#2a2420'); P(ctx,x-1,y-25,4,3,hair); }         // 维特额前那撮
  P(ctx,x-7,y-12,4,9,coat); P(ctx,x-6,y-4,5,4,skin);    // 搭在膝盖上的那只手
  const k=clamp(B.sunT,0,1);
  if(k>0.02){                                           // 落日从窗口给他描一道边
    ctx.globalAlpha=a*(0.30+0.55*k); ctx.fillStyle='#ffb86a';
    P(ctx,x+2,y-24,2,9); P(ctx,x,y-13,2,13); P(ctx,x+9,y-5,2,5);
    ctx.globalAlpha=a*0.55*k; ctx.fillStyle='#e0813f'; P(ctx,x+3,y-23,2,22);
  }
  ctx.restore();
}
/* 傍晚那束光一寸寸压进屋：窗口那边烧暖，整间屋子往暗里沉 */
function l7SunsetWash(){
  const B=L7S, k=clamp(B.sunT,0,1);
  if(k<=0.01) return;
  const g=ctx.createLinearGradient(VW,0,VW*0.26,VH*0.42);
  g.addColorStop(0,'rgba(255,158,72,'+(0.21*k).toFixed(3)+')');
  g.addColorStop(0.42,'rgba(226,116,74,'+(0.09*k).toFixed(3)+')');
  g.addColorStop(1,'rgba(120,70,90,0)');
  ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  ctx.globalAlpha=0.17*k; ctx.fillStyle='#171233'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
}
/* ---------- 二楼阳台（第一人称）：清晨的街、对面那栋房子、皮特抬手指过去 ---------- */
function l7DrawBalc(){
  const B=L7S, W=VW, H=VH, t=B.t;
  const RY=262;                                  // 顶栏：这一屏只有两只手扣在它上面
  const LIT={x:250,y:134,w:36,h:42};             // 对面那扇亮着灯的窗
  const pk=clamp(B.ptA,0,1);
  /* 天 */
  let g=ctx.createLinearGradient(0,0,0,168);
  g.addColorStop(0,'#26304c'); g.addColorStop(0.40,'#576381');
  g.addColorStop(0.72,'#b58a72'); g.addColorStop(1,'#f0c187');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,168);
  /* 早上那轮日头：低、白，把云底烧亮 */
  const SX=552, SY=112;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(SX,SY,158,0.30,'rgba(255,244,206,0.32)','rgba(255,196,130,0.10)');
  ctx.restore();
  ctx.globalAlpha=0.9; ctx.fillStyle='#fff8dc';
  ctx.beginPath(); ctx.arc(SX,SY,10,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  for(let i=0;i<4;i++){
    const cx=W+90-((i*173+t*9)%(W+180)), cy=22+i*20+(i%2)*8, cw=56+i*13;
    ctx.globalAlpha=0.18+i*0.05; ctx.fillStyle=i%2?'#e8c6a2':'#c9cdd6';
    ctx.fillRect(cx,cy,cw,5); ctx.fillRect(cx+10,cy-4,cw-24,4); ctx.fillRect(cx+5,cy+5,cw-14,3);
    ctx.globalAlpha=1;
  }
  for(let i=0;i<3;i++){                            // 往远处去的三只鸟
    const bx=470+i*24+Math.sin(t*0.7+i)*7, by=60+i*15+Math.sin(t*1.5+i*2)*3;
    ctx.globalAlpha=0.5; ctx.strokeStyle='#2b2f3c'; ctx.lineWidth=1; ctx.beginPath();
    ctx.moveTo(bx-3,by); ctx.lineTo(bx,by-2); ctx.lineTo(bx+3,by); ctx.stroke(); ctx.globalAlpha=1;
  }
  /* 对面那栋：一整面砖墙横在街那边，右边让开一段，好看清街还在往远处去 */
  const FY=112, FB=252, FW=472;
  P(ctx,0,FY,FW,FB-FY,'#463a34');
  P(ctx,0,FY,FW,5,'#5b4d42'); P(ctx,0,FY+5,FW,2,'#31281f');
  ctx.globalAlpha=0.15; ctx.fillStyle='#1e1713';
  for(let y=FY+9;y<FB-4;y+=9) for(let x=((y/9|0)%2)*13;x<FW;x+=39) ctx.fillRect(x,y,26,1);
  ctx.globalAlpha=1;
  P(ctx,FW-6,FY,6,FB-FY,'#332a24');                // 这栋楼的山墙：收住右边
  for(let r=0;r<2;r++) for(let c=0;c<4;c++){
    const x=26+c*112, y=FY+22+r*54, lit=(r===0&&c===2);
    P(ctx,x-3,y-3,42,48,'#2b241e');
    if(lit){
      const lg=ctx.createLinearGradient(0,y,0,y+42);
      lg.addColorStop(0,'#f2c78a'); lg.addColorStop(1,'#c07a3c');
      ctx.fillStyle=lg; ctx.fillRect(x,y,36,42);
      ctx.globalAlpha=0.55; ctx.fillStyle='#8a5a2c'; ctx.fillRect(x,y,36,2); ctx.globalAlpha=1;
      P(ctx,x+7,y+11,22,17,'#f7e6c4');             // 糊在玻璃后面的一张纸
      ctx.globalAlpha=0.5; ctx.fillStyle='#6b5340';
      for(let i=0;i<4;i++) ctx.fillRect(x+10,y+15+i*4,16,1);
      ctx.globalAlpha=1;
      P(ctx,x+16,y,4,42,'#3a2c1e');                // 窗棂也染成暖的
    }else{
      ctx.fillStyle='#161a20'; ctx.fillRect(x,y,36,42);
      ctx.globalAlpha=0.5; ctx.fillStyle='#4a4a52'; ctx.fillRect(x,y,36,3); ctx.globalAlpha=1;
      if((r+c)%2){                                  // 钉死的：两道横板、板上还留着钉
        ctx.fillStyle='#5c4a32'; ctx.fillRect(x-2,y+8,40,6); ctx.fillRect(x-2,y+26,40,6);
        ctx.fillStyle='#6d5940'; ctx.fillRect(x-2,y+8,40,2); ctx.fillRect(x-2,y+26,40,2);
        ctx.fillStyle='#2a241c';
        for(const nx of [x+2,x+30]) for(const ny of [y+10,y+28]) ctx.fillRect(nx,ny,2,2);
      }
    }
  }
  P(ctx,196,226,26,26,'#241d18'); P(ctx,196,226,26,2,'#3d3229');   // 底楼那扇门
  P(ctx,60,232,60,20,'#1b1e24'); P(ctx,60,232,60,2,'#3c3a3a');     // 钉了的店面
  /* 右边让开的那一段：街还在往远处走 */
  for(let i=0;i<3;i++){
    const x=478+i*54, w=44, top=128-i*10+((i*7)%9);
    ctx.globalAlpha=0.86-i*0.12; ctx.fillStyle=i?'#454a5c':'#4e5366';
    ctx.fillRect(x,top,w,FB-top); ctx.globalAlpha=1;
    ctx.globalAlpha=0.34; ctx.fillStyle='#2c3040';
    for(let y=top+8;y<FB-8;y+=16) for(let xx=x+5;xx<x+w-6;xx+=13) ctx.fillRect(xx,y,6,7);
    ctx.globalAlpha=1;
  }
  /* 街面 */
  P(ctx,0,FB,W,10,'#4c4a44'); P(ctx,0,FB,W,2,'#5d5a51');
  P(ctx,0,FB+10,W,54,'#31343c');
  ctx.globalAlpha=0.42; ctx.fillStyle='#c8bd9a';
  for(let x=6;x<W;x+=56) ctx.fillRect(x,288,30,3);
  ctx.globalAlpha=1;
  ctx.globalAlpha=0.3; ctx.fillStyle='#dfe4ea';
  for(let i=0;i<14;i++) ctx.fillRect(20+i*44,266+((i*29)%46),3,2);   // 碎玻璃
  ctx.globalAlpha=1;
  P(ctx,0,316,W,10,'#3f3b36');                                        // 这边这条人行道
  /* 撂在道上的那辆车 */
  const CX=88, CY=270;
  P(ctx,CX,CY,98,20,'#4c5566'); P(ctx,CX+18,CY-9,60,12,'#3a4353');
  P(ctx,CX+22,CY-7,52,8,'#212836'); P(ctx,CX,CY,98,2,'#69748c');
  ctx.globalAlpha=0.55; ctx.fillStyle='#12141a';
  ctx.fillRect(CX+8,CY+18,16,4); ctx.fillRect(CX+74,CY+18,16,4);
  ctx.fillRect(CX-6,CY+6,104,3); ctx.globalAlpha=1;                   // 底下压着的影
  /* 街上的它们：从二楼看下去就十来个像素，慢慢挪 */
  const bz=(x,y,s,ph)=>{
    const sw=Math.sin(t*1.1+ph)*s*0.12;
    ctx.globalAlpha=0.42; ctx.fillStyle='#14161c'; ctx.fillRect(x-s*0.5,y-1,s,2); ctx.globalAlpha=1;
    P(ctx,x-s*0.32,y-s*0.60+sw,s*0.64,s*0.60,'#4d5a3c');
    P(ctx,x-s*0.24,y-s,s*0.48,s*0.44,'#8a9a6a');
    P(ctx,x-s*0.20,y-s*0.38,s*0.18,s*0.38,'#39432f'); P(ctx,x+s*0.04,y-s*0.38,s*0.18,s*0.38,'#39432f');
    P(ctx,x+s*0.26,y-s*0.56+sw,s*0.34,s*0.16,'#6f7f52');
  };
  bz(214,262,12,0); bz(322,268,13,1.7); bz(126,300,15,3.1);
  bz(404,296,16,0.8); bz(500,278,12,2.4); bz(560,308,17,4.2);
  ctx.globalAlpha=0.5; ctx.fillStyle='#2f3628';                       // 躺着的两具
  ctx.fillRect(66,300,22,5); ctx.fillRect(438,266,18,4); ctx.globalAlpha=1;
  if(pk>0.02){ ctx.save(); ctx.globalCompositeOperation='lighter';
    l7Bloom(LIT.x+LIT.w/2,LIT.y+LIT.h/2,54,0.16*pk); ctx.restore(); }
  /* 栏杆：镂空，人隔着柱子看街 */
  ctx.fillStyle='#23262b';
  for(let x=8;x<W;x+=16) ctx.fillRect(x,RY+4,3,58);
  P(ctx,0,RY,W,6,'#4a4e54'); P(ctx,0,RY,W,2,'#6a727c');
  P(ctx,0,RY+34,W,3,'#3a3e44');
  P(ctx,0,RY+58,W,H-RY-58,'#332c26'); P(ctx,0,RY+58,W,3,'#4c433a');
  ctx.globalAlpha=0.10; ctx.fillStyle='#ffcf8a'; ctx.fillRect(0,RY+58,W,10); ctx.globalAlpha=1;
  /* 这一屏一个人都不露：栏杆上扣着四只手，左边那对是皮特的，右边是维特自己的，小臂只露一截就收到画面外 */
  const PET={sk:'#cfae8e',skHi:'#e2c4a2',fg:'#a8845c',sl:'#7d684a',slD:'#4a3b26',hi:'#c8b28c'};
  const VIT={sk:'#d9a878',skHi:'#ecc394',fg:'#bd8a5e',sl:'#8a2f2f',slD:'#571d1d',hi:'#ffd9a0'};
  const grip=(hx,C)=>{
    const ex=hx+(hx-W*0.5)*0.09;                           // 手肘往外撇一点，胳膊不是两根平行木条
    P(ctx,hx-10,RY+6,21,11,C.sk); P(ctx,hx-10,RY+6,21,2,C.skHi);
    for(let i=0;i<4;i++) P(ctx,hx-9+i*5,RY+15,4,8,C.fg);
    P(ctx,hx-7,RY+12,14,3,C.slD);                          // 袖口
    l7Quad(hx-6,RY+14,hx+6,RY+14,ex+11,H,ex-11,H,C.sl);    // 腕口 12 收到底边 22，再宽就是木板了
    l7Quad(hx-6,RY+14,hx-3,RY+14,ex-11,H,ex-7,H,C.slD);
    ctx.globalAlpha=0.30;
    l7Quad(hx+3,RY+14,hx+6,RY+14,ex+11,H,ex+8,H,C.hi);
    ctx.globalAlpha=1;
  };
  /* 皮特那只指路的手：pk=0 时和 grip 一模一样扣在栏上，抬起来时手肘、手腕连成一条指向那扇亮窗的线 */
  const petePoint=(pk)=>{
    const k=pk*pk*(3-2*pk);
    const ax=150, ay=H+18;                                 // 手肘始终压在画面底边以外
    const hx=lerp(176,LIT.x+2,k), hy=lerp(RY+6,LIT.y+LIT.h+22,k);
    const dx=hx-ax, dy=hy-ay, dl=Math.hypot(dx,dy)||1, ux=dx/dl, uy=dy/dl, nx=-uy, ny=ux;
    l7Quad(hx+nx*6,hy+ny*6,hx-nx*6,hy-ny*6,ax-nx*11,ay-ny*11,ax+nx*11,ay+ny*11,PET.sl);
    l7Quad(hx+nx*6,hy+ny*6,hx+nx*3,hy+ny*3,ax+nx*11,ay+ny*11,ax+nx*7,ay+ny*7,PET.slD);
    P(ctx,hx-10,hy,21,11,PET.sk); P(ctx,hx-10,hy,21,2,PET.skHi);
    const fl=Math.round(8*(1-k));
    for(let i=0;i<4;i++) if(fl>0) P(ctx,hx-9+i*5,hy+9,4,fl,PET.fg);
    if(k>0.08){                                            // 食指顺这条线伸出去，指尖搭到窗下沿
      for(let d=4;d<=20;d+=2) P(ctx,Math.round(hx+ux*d)-1,Math.round(hy+uy*d)-1,3,3,'#e0bd96');
    }
  };
  grip(104,PET); petePoint(pk);
  grip(404,VIT); grip(488,VIT);
  /* 暗角：这是一只眼睛贴着的画面，不是镜头 */
  const vg=ctx.createRadialGradient(W*0.5,H*0.46,H*0.30,W*0.5,H*0.46,H*1.05);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(6,5,12,0.62)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
}
/* ---------- 窗外特写：只给夕阳，别的什么都不给 ---------- */
function l7DrawSunset(){
  const B=L7S, W=VW, H=VH, T=B.st;
  const k=l7Ease(clamp(T/5.6,0,1));                    // 日头一路沉到屋脊底下
  const wx=92, wy=26, ww=W-184, wh=248;
  ctx.fillStyle='#1a1512'; ctx.fillRect(0,0,W,H);      // 墙：视野外全是它
  P(ctx,wx-10,wy-10,ww+20,wh+20,'#2c241c');
  P(ctx,wx-10,wy-10,ww+20,4,'#40362a'); P(ctx,wx-10,wy+wh+4,ww+20,6,'#241d16');
  ctx.save();
  ctx.beginPath(); ctx.rect(wx,wy,ww,wh); ctx.clip();
  let g=ctx.createLinearGradient(0,wy,0,wy+wh);
  g.addColorStop(0,'#2b2145'); g.addColorStop(0.28,'#6a3a56');
  g.addColorStop(0.56,'#bd5b3e'); g.addColorStop(0.80,'#f0954a'); g.addColorStop(1,'#ffd68f');
  ctx.fillStyle=g; ctx.fillRect(wx,wy,ww,wh);
  /* 一层层云，全被底下的光从下面烧亮 */
  for(let i=0;i<6;i++){
    const cy=wy+22+i*26, cx=wx+((i*97)%180)-30, cw=110+((i*53)%120);
    ctx.globalAlpha=0.34-i*0.03; ctx.fillStyle=i<3?'#4a3050':'#8a4a44';
    ctx.fillRect(cx,cy,cw,7); ctx.fillRect(cx+18,cy-4,cw-46,4);
    ctx.globalAlpha=0.30-i*0.02; ctx.fillStyle=i<3?'#c06a4a':'#ffbb6e';
    ctx.fillRect(cx,cy+5,cw,3); ctx.fillRect(cx+18,cy+7,cw-46,2);
    ctx.globalAlpha=1;
  }
  /* 日头 */
  const sx=wx+ww*0.54, sy=lerp(wy+wh*0.16,wy+wh*1.06,k);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(sx,sy,74+86*k,0.40+0.20*k);
  ctx.restore();
  ctx.globalAlpha=0.96; ctx.fillStyle='#fff0bd';
  ctx.beginPath(); ctx.arc(sx,sy,17,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.5; ctx.fillStyle='#ffe9a8';
  ctx.beginPath(); ctx.arc(sx,sy,26,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  for(let i=0;i<5;i++){                       // 从日盘横着拉出去的光带
    const yy=sy-24+i*12, ww2=(28+i*22)*(1-Math.abs(i-2)*0.12);
    ctx.globalAlpha=0.16+0.05*i; ctx.fillStyle='#ffd08a';
    ctx.fillRect(sx-ww2/2,yy,ww2,3);
    ctx.globalAlpha=1;
  }
  /* 远处的屋脊：日头最后就沉到这排影子底下 */
  const RY2=wy+wh-54;
  ctx.fillStyle='#191220'; ctx.fillRect(wx,RY2,ww,54);
  for(const s of [[wx+26,18],[wx+96,26],[wx+150,14],[wx+236,30],[wx+306,20],[wx+372,26]]){
    ctx.fillStyle='#191220'; ctx.fillRect(s[0],RY2-s[1],s[1]+10,s[1]);   // 一户户的山墙
    ctx.fillRect(s[0]+8,RY2-s[1]-12,6,12);                               // 烟囱
  }
  ctx.fillRect(wx+ww-84,RY2-46,52,46);                                   // 那口水塔
  ctx.fillRect(wx+ww-90,RY2-50,64,5); ctx.fillRect(wx+ww-62,RY2-70,4,22);
  ctx.globalAlpha=0.55; ctx.fillStyle='#ff9a4a';                          // 屋脊上那条烧亮的边
  for(const s of [[wx+26,18],[wx+96,26],[wx+150,14],[wx+236,30],[wx+306,20],[wx+372,26]])
    ctx.fillRect(s[0],RY2-s[1],s[1]+10,2);
  ctx.fillRect(wx+ww-90,RY2-50,64,2); ctx.globalAlpha=1;
  for(let i=0;i<4;i++){                                                    // 落日前最后飞过的一排
    const bx=wx+((i*121+T*26)%(ww+40))-20, by=wy+34+i*13;
    ctx.globalAlpha=0.45; ctx.strokeStyle='#241c26'; ctx.lineWidth=1; ctx.beginPath();
    ctx.moveTo(bx-3,by); ctx.lineTo(bx,by-2); ctx.lineTo(bx+3,by); ctx.stroke(); ctx.globalAlpha=1;
  }
  ctx.restore();
  /* 窗棂压在光前面 */
  P(ctx,wx+(ww>>1)-2,wy,4,wh,'#221c16'); P(ctx,wx,wy+(wh>>2)-1,ww,3,'#221c16');
  P(ctx,wx+(ww>>1)-2,wy,1,wh,'#3a2f24'); P(ctx,wx,wy+(wh>>2)-1,ww,1,'#3a2f24');
  P(ctx,wx-12,wy-12,4,wh+24,'#3b3229'); P(ctx,wx+ww+8,wy-12,4,wh+24,'#3b3229');
  /* 光淌到窗台上这一截 */
  P(ctx,wx-16,wy+wh+6,ww+32,10,'#6b5a44'); P(ctx,wx-16,wy+wh+6,ww+32,2,'#8a7458');
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const sg=ctx.createLinearGradient(0,wy+wh+6,0,wy+wh+34);
  sg.addColorStop(0,'rgba(255,176,92,'+(0.34+0.16*k).toFixed(3)+')');
  sg.addColorStop(1,'rgba(255,150,80,0)');
  ctx.fillStyle=sg; ctx.fillRect(wx-24,wy+wh+6,ww+48,28);
  ctx.restore();
  /* 光里的浮尘 */
  for(let i=0;i<16;i++){
    const px=wx+26+((i*79+T*7)%(ww-40)), py=wy+wh+16-((i*37+T*11)%120);
    ctx.globalAlpha=0.14+((i*13)%5)*0.05; ctx.fillStyle='#ffdcae';
    ctx.fillRect(Math.round(px),Math.round(py),2,2); ctx.globalAlpha=1;
  }
  /* 屋里那两个人不再出现：这一截只留给窗外 */
  const vg=ctx.createRadialGradient(W*0.5,H*0.44,H*0.24,W*0.5,H*0.44,H*1.02);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(8,5,14,0.66)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
}
function l7DrawCloseup(){
  const B=L7S, W=VW, H=VH;
  const t=B.st, shot=t>1.0;
  const climb=l7Ease(clamp(t/0.52,0,1));                          // 它顺着梯子爬上来的那一下
  const drop=l7Ease(clamp((t-1)/0.8,0,1));                        // 脑袋没了，身子往下坠
  const slump=clamp((t-1.8)/1.6,0,1);                             // 坠到底之后还顺着梯子往下滑出去
  const grip=shot?1-clamp((t-1)/0.15,0,1):clamp((t-0.3)/0.18,0,1); // 脑袋一炸手立刻就松（松慢了胳膊会缩成一摞方块）
  const kick=shot?Math.sin(t*34)*3*(1-drop):Math.sin(t*19)*9;     // 维特那条腿在蹬
  const LR=[196,312], LW=15;                                      // 梯子两根立柱
  const AX=240, AY=118;                                           // 被抓住的那只脚踝
  const TX=252, TY=206;                                           // 开枪那一刻脑袋在哪（墙上的血就糊在这）
  const hx=TX, hy=TY+116*(1-climb)+drop*84+slump*46;              // 丧尸的头
  /* ---- 砖墙 ---- */
  ctx.fillStyle='#2b2622'; ctx.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=13){
    for(let x=((y/13|0)%2)*17;x<W;x+=51){
      ctx.fillStyle=((x+y)|0)%3?'#3a342e':'#443c34';
      ctx.fillRect(x,y,48,10);
      ctx.fillStyle='#221d19'; ctx.fillRect(x,y+9,51,2); ctx.fillRect(x+48,y,3,11);
      ctx.fillStyle='rgba(255,222,178,0.055)'; ctx.fillRect(x,y,48,1);
    }
  }
  ctx.globalAlpha=0.15; ctx.fillStyle='#5d6a52';                   // 墙上几道陈年水渍
  for(let i=0;i<5;i++) ctx.fillRect(38+i*133,0,25,H*(0.28+((i*7)%5)/13));
  ctx.globalAlpha=1;
  const g=ctx.createRadialGradient(W*0.66,-46,26,W*0.66,-46,330);  // 窗口漏下来的暖光
  g.addColorStop(0,'rgba(255,206,130,0.40)'); g.addColorStop(1,'rgba(255,206,130,0)');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  /* ---- 糊在墙上的那一片：钉在墙上，身子坠下去也不会跟着走 ---- */
  if(shot){
    const bk=clamp((t-1)/0.42,0,1);
    ctx.globalAlpha=0.82;
    for(let i=0;i<30;i++){
      const a=Math.PI*0.70+i*0.104, r=(10+i*3.1)*bk;
      ctx.fillStyle=i%3?'#5e1412':'#7c2a24';
      ctx.fillRect(TX-10+Math.cos(a)*r*0.86,TY-8+Math.sin(a)*r*0.5,5+(i%4)*3,4+(i%3)*2);
    }
    /* 顺墙往下淌的几道：位置成对有疏有密、长短差得开、深浅也不一 ——
       等距等长的竖条看着像暖气片，不像血 */
    const DX=[-52,-41,-14,-3,10,32,49], DL=[54,17,88,26,63,20,42];
    for(let i=0;i<DX.length;i++){
      const x=TX+DX[i], y0=TY-12+((i*7)%15), L=DL[i]*bk;
      ctx.globalAlpha=0.24+((i*5)%4)*0.11;
      ctx.fillStyle=i%2?'#4d0f0d':'#5e1412';
      ctx.fillRect(x,y0,2,L);
      ctx.fillRect(x-1,y0+L,4,4); ctx.fillRect(x,y0+L+4,2,3);        // 坠到底挂着的一滴
      ctx.globalAlpha=1;
    }
    /* 血雾不是一个圆盘子：十几团大小不一的糊在一起，边缘要碎，外面再撒一圈细点 */
    for(let i=0;i<16;i++){
      const a=i*2.399, r=26+((i*37)%9)*7;
      ctx.globalAlpha=0.085*bk; ctx.fillStyle='#7c2a24';
      ctx.beginPath(); ctx.arc(TX-8+Math.cos(a)*r*0.9,TY-6+Math.sin(a)*r*0.62,15+(i%5)*7,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha=0.5*bk; ctx.fillStyle='#5e1412';
    for(let i=0;i<26;i++){
      const a=i*2.399+0.7, r=64+((i*53)%11)*7, s=2+(i%3);
      ctx.fillRect(TX-6+Math.cos(a)*r,TY-6+Math.sin(a)*r*0.7,s,s);
    }
    ctx.globalAlpha=1;
  }
  /* ---- 梯子：光在右上，所以立柱的影子压在左边 ---- */
  ctx.globalAlpha=0.34; ctx.fillStyle='#000';
  for(const rx of LR) ctx.fillRect(rx-14,0,LW+7,H);
  for(let y=30;y<H;y+=68) ctx.fillRect(LR[0]-14,y+12,LR[1]-LR[0]+LW+16,11);
  ctx.globalAlpha=1;
  for(const rx of LR){
    P(ctx,rx,0,LW,H,'#5a4529'); P(ctx,rx,0,4,H,'#755c39'); P(ctx,rx+LW-4,0,4,H,'#3a2c19');
    for(let y=14;y<H;y+=47) P(ctx,rx+4,y,LW-8,3,'#4a3822');        // 立柱上的擦痕
  }
  for(let y=30;y<H;y+=68){
    P(ctx,LR[0],y,LR[1]-LR[0]+LW,12,'#4e3a22');
    P(ctx,LR[0],y,LR[1]-LR[0]+LW,3,'#6d5330');
    P(ctx,LR[0],y+9,LR[1]-LR[0]+LW,3,'#2c2114');
  }
  /* ---- 溅在梯子前脸上的：血只糊在墙里，横档把血线切成一段一段，看着像栅栏。
         脑袋就在梯子前面炸，横档和立柱正面也得挂住一滩 ---- */
  if(shot){
    const bl=clamp((t-1)/0.42,0,1);
    ctx.globalAlpha=0.78*bl;
    /* 横档正面溅的是一串长短不一的点子，不是整条红板 —— 画成矩形就变成"梯子刷了层漆" */
    for(let i=0;i<15;i++){
      ctx.fillStyle=i%3?'#4d0f0d':'#5e1412';
      const d=-56+i*8+((i*13)%3);
      ctx.fillRect(TX+d,166+((i*5)%7),4+((i*7)%6),4+((i*11)%6));
      ctx.fillRect(TX+d+1,178,2,4+((i*17)%10));                    // 挂在下沿的一滴
    }
    for(let i=0;i<11;i++){
      ctx.fillStyle=i%2?'#5e1412':'#4d0f0d';
      ctx.fillRect(TX-48+i*10+((i*7)%4),234+((i*9)%7),3+((i*5)%5),3+((i*3)%5));
    }
    ctx.fillStyle='#4d0f0d';
    ctx.fillRect(LR[0]+3,180,5,54); ctx.fillRect(LR[0]+4,236,3,30);   // 顺立柱淌下去的两道
    ctx.fillRect(LR[1]+2,196,5,44);
    ctx.globalAlpha=1;
  }
  /* ---- 维特另一条腿：已经踩上更上面那格，脚尖搭在横档上 ---- */
  P(ctx,262,-12,22,34,'#2f3c54'); P(ctx,278,-12,6,34,'#26304a');
  P(ctx,260,18,25,10,'#c9c5b8'); P(ctx,260,18,25,3,'#e2ded2');
  P(ctx,258,26,28,7,'#2f2b26'); P(ctx,258,26,28,2,'#4a443c'); P(ctx,258,31,28,3,'#4fbfb4');
  /* ---- 丧尸：已经爬上来了，脑袋就顶在维特脚底下 ---- */
  ctx.save();
  if(shot){ ctx.translate(hx,hy+120); ctx.rotate(drop*0.12); ctx.translate(-hx,-(hy+120)); }
  /* 身子：肩比梯子窄一点，两根立柱还露在外面，才看得出它是扒在梯子上 */
  P(ctx,hx-52,hy+24,104,150,'#3f4634');
  P(ctx,hx-52,hy+24,104,10,'#4e5640');
  P(ctx,hx+40,hy+24,12,150,'#333a2a'); P(ctx,hx-52,hy+24,8,150,'#333a2a');
  P(ctx,hx-20,hy+26,40,26,'#2a2f22');                            // 领口
  P(ctx,hx-6,hy+30,12,116,'#343c2a');                            // 门襟
  for(let i=0;i<4;i++) P(ctx,hx-3,hy+46+i*26,6,6,'#1f241a');     // 扣子
  P(ctx,hx-44,hy+50,26,42,'#48513c');                            // 左肩胛鼓出来的一块
  P(ctx,hx-41,hy+66,21,26,'#171c11');                            // 破开的口子，里头是黑的
  P(ctx,hx-37,hy+70,15,4,'#77836a'); P(ctx,hx-37,hy+79,12,4,'#77836a');   // 两根肋骨
  P(ctx,hx-41,hy+66,21,3,'#59634a'); P(ctx,hx-44,hy+62,4,32,'#39412e');   // 崩开的布边 / 卷起来的一条
  P(ctx,hx+16,hy+74,24,50,'#5c4a3a'); P(ctx,hx+16,hy+74,24,4,'#6f5a48');
  P(ctx,hx+16,hy+96,24,3,'#463828');
  const tg=ctx.createLinearGradient(0,hy+24,0,H);                // 往下沉进阴影里
  tg.addColorStop(0,'rgba(0,0,0,0)'); tg.addColorStop(1,'rgba(6,7,5,0.62)');
  ctx.fillStyle=tg; ctx.fillRect(hx-56,hy+24,112,H-hy-24);
  /* 够上去的那条胳膊：肩 → 肘（压得往下坠）→ 维特的脚踝。二次贝塞尔的中间项是 2uk，少乘一个 k 整条线就飞了。
     松手之后整条胳膊缩回身子旁边 —— 身子都掉下去了还留一只手拽着靴子，看着像挂了根绳子 */
  const SHX=hx-50, SHY=hy+40;
  const HX=lerp(AX,SHX+26,1-grip), HY=lerp(AY+10,SHY-26,1-grip);
  const EX=(SHX+HX)/2-16, EY=(SHY+HY)/2+34;
  const bx2=(k)=>{const u=1-k; return u*u*SHX+2*u*k*EX+k*k*HX-10;};
  const by2=(k)=>{const u=1-k; return u*u*SHY+2*u*k*EY+k*k*HY-10;};
  const aw=(k)=>Math.round(24-10*k);                          // 肩膀粗、手腕细；一整条等宽的方块看着像梯子
  for(let i=0;i<=14;i++){
    const k=i/14, w=aw(k);
    P(ctx,bx2(k),by2(k),w,w+2,k<0.5?'#4e5a3a':'#5d6b46');
  }
  for(let i=0;i<=14;i++){                                          // 胳膊下面那一道暗边
    const k=i/14, w=aw(k);
    P(ctx,bx2(k),by2(k)+w-3,w,5,'#3b4530');
  }
  for(let i=0;i<=14;i++){                                           // 受光的上边缘，只在靠肩那半截还有光
    const k=i/14; if(k>0.62) continue;
    P(ctx,bx2(k),by2(k),aw(k),4,'#61704a');
  }
  /* 另一只手还死死攥着立柱 */
  P(ctx,hx+40,hy+2,26,20,'#5d6b46'); P(ctx,hx+40,hy+2,26,3,'#71835a');
  for(let i=0;i<4;i++) P(ctx,hx+34,hy+4+i*5,12,4,'#6a7a52');
  if(!shot){
    /* 从下往上的一张脸：下颌最宽、额头往后收，底面那一圈全是阴影 */
    P(ctx,hx-34,hy-24,68,52,'#8a9a6a');
    P(ctx,hx-27,hy-34,54,16,'#7b8b5e');
    P(ctx,hx-34,hy+18,68,10,'#6c7a52');
    P(ctx,hx+26,hy-34,8,60,'#9fae7e'); P(ctx,hx-34,hy-34,7,60,'#5f6c48');
    P(ctx,hx-27,hy-20,54,7,'#33401f');                            // 眉骨压下来的一片
    P(ctx,hx-24,hy-11,17,12,'#12160e'); P(ctx,hx+7,hy-11,17,12,'#12160e');
    ctx.globalAlpha=0.72+0.28*Math.sin(t*9);
    P(ctx,hx-20,hy-7,7,6,'#dcecc4'); P(ctx,hx+11,hy-7,7,6,'#dcecc4');
    ctx.globalAlpha=1;
    P(ctx,hx-16,hy-25,8,7,'#2a2f1c'); P(ctx,hx+7,hy-25,8,7,'#2a2f1c');    // 两个鼻孔
    P(ctx,hx-22,hy+4,44,15,'#241d14');                                     // 张开的嘴
    for(let i=0;i<7;i++) P(ctx,hx-19+i*6,hy+5+(i%2)*2,4,8-(i%3),'#dcd8c6');
    P(ctx,hx-6,hy+13,11,6,'#6d1f1b');                                       // 牙缝里的黑血
    P(ctx,hx-30,hy-31,13,9,'#5a6644'); P(ctx,hx-27,hy-28,7,5,'#3f4a30');    // 额上的裂口
    P(ctx,hx+14,hy+17,9,5,'#4d0f0d');                                       // 下巴上挂的一道
  }else{
    /* 剩下的半截脖子：先补一段颈把脑袋和肩连上 —— 头一没，茬口和领口之间会露出一截空墙 */
    P(ctx,hx-19,hy-10,38,38,'#46523c'); P(ctx,hx-19,hy-10,38,4,'#55634a');
    P(ctx,hx+11,hy-10,8,38,'#39412e'); P(ctx,hx-19,hy-10,6,38,'#3b4531');
    P(ctx,hx-24,hy-22,48,14,'#4a5440');
    P(ctx,hx-20,hy-27,10,7,'#4a5440'); P(ctx,hx-2,hy-29,12,9,'#4a5440'); P(ctx,hx+14,hy-25,8,5,'#4a5440');
    P(ctx,hx-18,hy-20,36,8,'#5e1412'); P(ctx,hx-12,hy-18,24,4,'#8a2a26');
    P(ctx,hx-6,hy-16,9,6,'#c8c2b0');                                   // 一小截脊椎
    P(ctx,hx-22,hy-10,44,8,'#39412e');
    P(ctx,hx+8,hy-22,7,17,'#6d1f1b');                                  // 挂下来的一条皮
    P(ctx,hx-16,hy+4,10,20,'#5e1412');                                 // 从茬口淌进领口的一道
  }
  if(grip>0.02) P(ctx,HX-30,HY-8,26,22,'#7a8a5a');                  // 手掌先垫在脚踝后面
  ctx.restore();
  /* ---- 维特被抓住的那条腿（压在手上面）---- */
  ctx.save(); ctx.translate(AX-13,-8); ctx.rotate(kick*0.005);
  P(ctx,0,0,26,112,'#3a4a66'); P(ctx,0,0,26,4,'#2c3850');
  P(ctx,19,0,7,112,'#2b3752');                                    // 裤腿自己收的一道暗
  P(ctx,3,8,14,86,'#46587a');                                     // 受光的一面
  P(ctx,2,94,22,16,'#d8d4c8'); P(ctx,2,94,22,3,'#efece0');        // 袜子
  P(ctx,0,106,27,18,'#2f2b26'); P(ctx,0,106,27,4,'#4a443c');      // 靴子
  P(ctx,2,120,24,4,'#57d6c9'); P(ctx,0,114,6,10,'#4a443c');
  ctx.restore();
  /* ---- 扣住靴子的四根手指（画在腿前面才叫扣住）----
     手指得跟着手掌一起缩回去：只把 alpha 淡掉的话，胳膊都垂下去了靴子上还挂着四根指头 */
  if(grip>0.02){
    const fpx=HX-AX, fpy=HY-AY-10;
    ctx.save(); ctx.translate(hx,hy+120); ctx.rotate(shot?drop*0.12:0); ctx.translate(-hx,-(hy+120));
    ctx.globalAlpha=grip;
    for(let i=0;i<4;i++){
      const fx=AX-24+i*7+fpx, curl=grip*13;
      P(ctx,fx,AY-4+fpy,6,20,'#8a9a6a'); P(ctx,fx,AY-4+fpy,6,3,'#a5b685');
      P(ctx,fx-1,AY+16-curl+fpy,8,6+curl,'#7d8d5e'); P(ctx,fx+1,AY+18-curl+fpy,4,3,'#5c6a45');
    }
    ctx.globalAlpha=1; ctx.restore();
  }
  /* ---- 维特自己那两只手：一手抓梯、一手还吊着血清箱 ---- */
  P(ctx,LR[0]-6,-4,26,30,'#c2926f'); P(ctx,LR[0]-6,-4,26,5,'#dcae85');
  for(let i=0;i<4;i++) P(ctx,LR[0]-2+i*6,20,5,12,'#a8795a');
  P(ctx,LR[0]-8,26,30,5,'#9a6e4f');
  ctx.save(); ctx.translate(96,34+Math.sin(t*6)*3); ctx.rotate(-0.1+Math.sin(t*5)*0.05);
  P(ctx,-5,-30,11,32,'#8b7f6a'); P(ctx,-5,-30,11,4,'#a2957d');      // 提箱的那条胳膊
  P(ctx,-16,0,44,34,'#e8eef0'); P(ctx,-16,0,44,5,'#f8fbfc'); P(ctx,-16,26,44,8,'#b9c4c8');
  P(ctx,-12,6,36,14,'#5fd8cb'); P(ctx,-8,10,10,6,'#eafffc');
  P(ctx,-16,0,4,34,'#c8d0d4'); P(ctx,24,0,4,34,'#aab4b8');
  ctx.restore();
  /* ---- 皮特的散弹枪从他头顶上方伸进来，枪口压到丧尸脑袋边上 ---- */
  const inK=l7Ease(clamp((t-0.28)/0.6,0,1));
  const outK=shot?l7Ease(clamp((t-1.75)/0.85,0,1)):0;
  const mux=lerp(612,330,inK)+outK*300, muy=lerp(-132,138,inK)-outK*210;
  const aim=Math.atan2(TY-muy,TX-mux);
  ctx.save(); ctx.translate(mux,muy); ctx.rotate(aim); ctx.scale(0.84,0.84);
  if(shot){                                                          // 后坐：整支枪往后一顿再顶回来
    const rb=Math.max(0,1-(t-1)/0.26);
    ctx.translate(-rb*18,0); ctx.rotate(rb*0.05);
  }
  /* 管子在上方（皮特是俯着打的），护木、枪托和两只手挂在下面。
     这套配色跟街上那个端枪的皮特是同一份：金属 #2a2f36、木 #4a3a24、老人手背 #d8b89a */
  const cyc=shot?Math.sin(clamp((t-1.08)/0.52,0,1)*Math.PI)*30:0;    // 枪响完他拉了一下泵
  P(ctx,-258,2,252,9,'#20262d'); P(ctx,-258,2,252,2,'#3c4650');       // 下管（弹仓）
  P(ctx,-258,11,252,2,'#12161a');                                     // 两管之间那道缝
  P(ctx,-258,13,252,12,'#2a2f36'); P(ctx,-258,13,252,3,'#454c55');    // 上管
  P(ctx,-258,23,252,2,'#171b21');
  for(let x=-250;x<-8;x+=9) P(ctx,x,25,6,3,'#39424c');                // 散热肋
  P(ctx,-258,25,6,3,'#454c55'); P(ctx,-8,26,7,4,'#8b94a0');           // 肋 / 准星
  P(ctx,-259,2,13,24,'#171b21'); P(ctx,-257,4,9,20,'#333d47');        // 枪口箍
  P(ctx,-262,-2,66,18,'#4a3a24'); P(ctx,-262,-2,66,4,'#6b5232');      // 枪托（大半在画外）
  P(ctx,-262,12,66,4,'#2f2416'); P(ctx,-244,-2,10,14,'#3a2d1b');      // 托底的弯
  P(ctx,-216,-18,26,20,'#4a3a24'); P(ctx,-216,-18,26,3,'#6b5232');    // 手枪握把
  P(ctx,-198,-8,46,20,'#242a31'); P(ctx,-198,-8,46,3,'#3e4751');      // 机匣
  ctx.strokeStyle='#1a1e23'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(-186,-8); ctx.lineTo(-186,-16); ctx.lineTo(-172,-16); ctx.stroke();
  P(ctx,-180,-13,4,8,'#1a1e23');                                      // 扳机
  /* ---- 前面这套：护木 + 泵把 + 推它的那只手，一起前后滑 ---- */
  ctx.save(); ctx.translate(-cyc,0);
  P(ctx,-206,-6,88,12,'#4a3a24'); P(ctx,-206,-6,88,3,'#6b5232');      // 护木
  P(ctx,-206,3,88,3,'#2f2416');
  P(ctx,-152,-17,34,12,'#20252c');
  for(let i=0;i<9;i++) P(ctx,-150+i*3.6,-17,2,12,'#4a3a24');          // 泵把防滑纹
  P(ctx,-186,-30,34,18,'#7d684a'); P(ctx,-186,-30,34,3,'#937d5c');    // 小臂（开衫袖子）
  P(ctx,-186,-15,34,3,'#4a3d2c');
  P(ctx,-158,-28,32,16,'#d8b89a'); P(ctx,-158,-28,32,3,'#ecd0b2');    // 手背
  P(ctx,-158,-28,5,16,'#b89878');
  for(let i=0;i<4;i++){                                               // 四根指头跨过泵把，指节在木头上
    const fx=-154+i*8;
    P(ctx,fx,-20,6,22,'#d8b89a'); P(ctx,fx+5,-20,1,22,'#a8845f'); P(ctx,fx,-20,6,3,'#ecd0b2');
    P(ctx,fx,0,6,3,'#8f7457');
  }
  ctx.restore();
  /* ---- 后面这套：扣扳机的那只手，压在握把上 ---- */
  P(ctx,-262,-28,38,17,'#7d684a'); P(ctx,-262,-28,38,3,'#937d5c');
  P(ctx,-262,-14,38,3,'#4a3d2c');
  P(ctx,-230,-26,26,15,'#d8b89a'); P(ctx,-230,-26,26,3,'#ecd0b2');
  P(ctx,-230,-26,4,15,'#b89878');
  for(let i=0;i<3;i++){
    const fx=-226+i*8;
    P(ctx,fx,-18,6,20,'#d8b89a'); P(ctx,fx+5,-18,1,20,'#a8845f'); P(ctx,fx,-18,6,3,'#ecd0b2');
    P(ctx,fx,0,6,3,'#8f7457');
  }
  P(ctx,-204,-14,7,10,'#d8b89a');                                     // 拇指搭在机匣上
  if(shot){
    const fl=clamp(1-(t-1)/0.17,0,1);
    if(fl>0.01){
      const sp=11, R0=21+36*(1-fl);
      ctx.save(); ctx.translate(4,13); ctx.scale(1.5,1); ctx.rotate((1-fl)*0.5); ctx.globalAlpha=fl;
      ctx.fillStyle='#ffd98a'; ctx.beginPath();
      for(let i=0;i<sp*2;i++){ const a=i/(sp*2)*Math.PI*2, rr=(i%2?0.38:1)*R0;
        const px=Math.cos(a)*rr, py=Math.sin(a)*rr; i?ctx.lineTo(px,py):ctx.moveTo(px,py); }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle='#fff8e2'; ctx.beginPath();
      for(let i=0;i<sp*2;i++){ const a=(i+0.5)/(sp*2)*Math.PI*2, rr=(i%2?0.42:1)*R0*0.52;
        const px=Math.cos(a)*rr, py=Math.sin(a)*rr; i?ctx.lineTo(px,py):ctx.moveTo(px,py); }
      ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.globalAlpha=fl*0.9; ctx.fillStyle='#fff2c0'; ctx.beginPath();   // 往前那道火舌
      ctx.moveTo(-2,6); ctx.lineTo(-2,21); ctx.lineTo(54+42*(1-fl),13); ctx.closePath(); ctx.fill();
      ctx.globalAlpha=1;
    }
  }
  ctx.restore();
  /* ---- 机匣右侧崩出来的那发空弹壳 ---- */
  if(shot){
    const sk=clamp((t-1.06)/0.9,0,1);
    if(sk<1){
      const ex=mux+Math.cos(aim)*(-145)-Math.sin(aim)*5, ey=muy+Math.sin(aim)*(-145)+Math.cos(aim)*5;
      ctx.save(); ctx.translate(ex+56*sk,ey-30*sk+160*sk*sk); ctx.rotate(sk*9.5);
      ctx.globalAlpha=1-sk*0.55;
      P(ctx,-5,-3,10,6,'#c9a24a'); P(ctx,-5,-3,10,2,'#e8c878'); P(ctx,3,-3,2,6,'#8a6a2a');
      ctx.globalAlpha=1; ctx.restore();
    }
  }
  /* ---- 崩飞的碎块：顺着枪口来的方向喷出去，各自一条弹道，最后被重力拽下去 ---- */
  if(shot){
    const k=clamp((t-1)/0.62,0,1);
    const hs=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x);};
    ctx.globalAlpha=1-k*0.9;
    for(let i=0;i<17;i++){
      const a=aim+(hs(i)-0.5)*2.3, sp=52+hs(i+9)*168;
      const gx2=TX+Math.cos(a)*sp*k, gy2=TY-16+Math.sin(a)*sp*k*0.8-46*k+330*k*k;
      ctx.save(); ctx.translate(gx2,gy2); ctx.rotate(a+k*6+i);
      P(ctx,-4,-3,6+hs(i+3)*5|0,4+hs(i+5)*4|0,i%4===3?'#6d1f1b':(i%2?'#8a9a6a':'#6f7c52'));
      if(i%5===0) P(ctx,-2,-2,4,3,'#dcd8c6');                     // 混在里面的碎牙和骨渣
      ctx.restore();
    }
    if(k>0.34){                                                      // 半颗脑袋翻着跟头砸下去
      const hk=clamp((k-0.34)/0.66,0,1);
      ctx.save(); ctx.translate(TX-30-hk*44,TY+10+hk*150); ctx.rotate(-0.5-hk*4.2); ctx.globalAlpha=1-hk*0.85;
      P(ctx,-16,-13,32,26,'#8a9a6a'); P(ctx,-16,-13,32,5,'#5a6644');
      P(ctx,-11,-4,10,7,'#141810'); P(ctx,-9,7,18,6,'#241d14');
      P(ctx,4,-13,12,26,'#6d1f1b');
      ctx.globalAlpha=1; ctx.restore();
    }
    ctx.globalAlpha=1;
    for(let i=0;i<5;i++){                                            // 落在他靴子上又弹开的血点
      const bk2=clamp((t-1.1-i*0.12)/0.5,0,1);
      if(bk2<=0||bk2>=1) continue;
      P(ctx,AX-18+i*9,AY+30-Math.sin(bk2*Math.PI)*24+bk2*40,3,3,'#7c2a24');
    }
  }
  /* ---- 硝烟：枪口那一路倒着往皮特那边飘，脑袋上另有一缕往上冒 ---- */
  if(shot){
    const sk=clamp((t-1.05)/1.7,0,1), cs=Math.cos(aim), sn=Math.sin(aim);
    for(let i=0;i<6;i++){
      const d=12+i*12+sk*58, sp=8+i*2.6+sk*22, a=Math.max(0,(1-sk)*(0.22-i*0.026));
      const gx=mux-cs*d+Math.sin(sk*3+i)*7, gy=muy-sn*d-sk*14;
      const rg=ctx.createRadialGradient(gx,gy,0,gx,gy,sp);
      rg.addColorStop(0,'rgba(202,196,182,'+a.toFixed(3)+')'); rg.addColorStop(1,'rgba(150,144,132,0)');
      ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(gx,gy,sp,0,Math.PI*2); ctx.fill();
    }
    for(let i=0;i<4;i++){
      const sp=9+i*4+sk*16, a=Math.max(0,(1-sk)*(0.17-i*0.03));
      const gx=TX-16+i*13+Math.sin(sk*2.4+i*1.7)*9, gy=TY-4-sk*(46+i*20);
      const rg=ctx.createRadialGradient(gx,gy,0,gx,gy,sp);
      rg.addColorStop(0,'rgba(168,150,140,'+a.toFixed(3)+')'); rg.addColorStop(1,'rgba(120,108,100,0)');
      ctx.fillStyle=rg; ctx.beginPath(); ctx.arc(gx,gy,sp,0,Math.PI*2); ctx.fill();
    }
  }
  /* ---- 枪响那一下的白闪（震动由 GAME.shake 管）：
     整屏铺平白会把画面洗成灰的，所以只抬一点点底，亮度全压在枪口到脑袋那一段的光晕里 ---- */
  if(B.flash>0.01){
    ctx.globalAlpha=Math.min(1,B.flash)*0.13; ctx.fillStyle='#fff6e0';
    ctx.fillRect(0,0,W,H);
    const fx=mux+Math.cos(aim)*22, fy=muy+Math.sin(aim)*22, fr=52+210*B.flash;
    const fg=ctx.createRadialGradient(fx,fy,0,fx,fy,fr);
    fg.addColorStop(0,'rgba(255,248,224,'+(B.flash*0.7).toFixed(3)+')');
    fg.addColorStop(0.45,'rgba(255,240,206,'+(B.flash*0.24).toFixed(3)+')');
    fg.addColorStop(1,'rgba(255,236,200,0)');
    ctx.globalAlpha=1; ctx.fillStyle=fg;
    ctx.beginPath(); ctx.arc(fx,fy,fr,0,Math.PI*2); ctx.fill();
    const hr=44+56*(1-B.flash);
    const hg=ctx.createRadialGradient(TX,TY,0,TX,TY,hr);
    hg.addColorStop(0,'rgba(255,238,214,'+(B.flash*0.34).toFixed(3)+')');
    hg.addColorStop(1,'rgba(255,232,206,0)');
    ctx.fillStyle=hg; ctx.beginPath(); ctx.arc(TX,TY,hr,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  const vg=ctx.createRadialGradient(W/2,H*0.55,H*0.25,W/2,H*0.55,H*0.95);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(4,4,8,0.72)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
  if(t>1.9&&t<3.2){
    ctx.globalAlpha=clamp((t-1.9)/0.4,0,1)*clamp((3.2-t)/0.5,0,1);
    ctx.font='11px '+FONT; ctx.fillStyle='#d8cfb4'; ctx.textAlign='center';
    ctx.fillText('皮特的散弹枪，比他想的要响得多。',W/2,H-26);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}

/* ==================== 磨柴刀：鼠标小游戏 ==================== */
/* 七段，每段磨刀刃上不同的一截。时长、要磨的行程、警示圈收缩的快慢都不同，越往后越紧。
   按住左键压在本段那截刀上来回拖 → 行程攒进度；拖出那截 → 进度往回掉；
   警示圈收到和刀面上那个圈重合的那一刻松手才算过，收早了要重磨，时限走完还没收住手就废了。 */
/* 七段：n 名称、x0/x1 刀身上的位置、dur 这段的时限、need 要走的行程、warn 提前多久出圈
   need 按「这段能磨的宽度 × 时限」折算，各段都要求 3～3.6 个来回/秒：
   窄段如果照抄宽段的行程，手腕速度得翻一倍才追得上，那是手感上的不公平 */
const L7_GRIND=[
  {n:'刀根',x0:176,x1:222,dur:5.6,need: 940,warn:1.70},
  {n:'后刃',x0:222,x1:268,dur:5.0,need: 870,warn:1.50},
  {n:'刀腹',x0:268,x1:322,dur:5.4,need:1180,warn:1.40},
  {n:'中段',x0:322,x1:366,dur:4.4,need: 770,warn:1.30},
  {n:'前刃',x0:366,x1:410,dur:4.6,need: 840,warn:1.20},
  {n:'收窄',x0:410,x1:446,dur:3.8,need: 550,warn:1.10},
  {n:'刀尖',x0:446,x1:480,dur:3.4,need: 470,warn:1.00},
];
const L7_GBAND=[198,264];       // 手要压在「刀背到石面」这一条带里才算数
const L7_GMAX=24;               // 每帧最多只算 24px 行程：甩鼠标刷不满
const L7_GDRAIN=0.055;          // 拖偏：进度每秒往回掉这么多
const L7_GEARLY=0.16;           // 收早了扣掉的进度：扣完还能再磨回来，不至于一下毁掉整段
const L7_GRING=20;              // 警示圈缩到刀面上这个圈，就是该松手的一刻
const L7_GWIN=4;                // 七段里要磨成四段
const L7_GGIVE=4;               // 废掉四段就再也凑不满四段，整局重来
/* 锈 → 钢：底色是发乌的旧钢，锈是另外铺上去的斑，所以色带只走灰到亮 */
const L7_POLRAMP=['#4a4a48','#54544f','#5f5e57','#6a6960','#76756a','#838276',
  '#918f82','#a1a095','#b3b4ab','#c6cac2','#dbe4e6','#f2fafd'];
/* 刀身轮廓：刀背、刃口各一条折线，填充、高光、火星都从这两条线取值，改形状只改这里 */
const L7_SPINE=[[152,212],[250,203],[340,199],[430,197],[496,196]];
const L7_EDGE=[[152,244],[250,253],[340,254],[420,249],[470,235],[508,212]];
function l7LineY(pts,x){
  if(x<=pts[0][0]) return pts[0][1];
  for(let i=1;i<pts.length;i++){
    if(x<=pts[i][0]){
      const a=pts[i-1], b=pts[i];
      return lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));
    }
  }
  return pts[pts.length-1][1];
}
const L7G={phase:'g', seg:0, t:0, prog:0, hold:false, px:0, py:0, off:0, hot:0, slip:0,
  rasp:0, brk:0, shk:0, glow:0, lit:false, msg:'', msgCol:'#efe9d8', msgT:0, win:0, fail:0,
  res:[], pol:[], sparks:[], tex:[], grit:[], strokes:0, swept:0, retries:0};

function l7GrindReset(){
  const G=L7G;
  G.phase='g'; G.seg=0; G.t=0; G.prog=0; G.hold=false; G.off=0; G.hot=0; G.slip=0; G.lit=false;
  G.rasp=0; G.brk=0; G.shk=0; G.glow=0; G.msg=''; G.msgT=0; G.win=0; G.fail=0; G.swept=0;
  G.res=[]; G.pol=[]; G.sparks.length=0;
  for(let i=0;i<L7_GRIND.length;i++){ G.pol[i]=0; }
  if(!G.tex.length){
    const r=l7Rng(21);
    for(let i=0;i<190;i++) G.tex.push({x:154+r()*350,y:198+r()*56,s:1+(r()<0.5?1:0)+(r()<0.14?1:0),d:r()});
    const q=l7Rng(88);
    for(let i=0;i<210;i++) G.grit.push({x:126+q()*418,y:230+q()*44,s:1+(q()<0.3?1:0),d:q()});
  }
}
/* 本段的三个时刻：圈出来 / 圈重合（=该松手）/ 时限走完 */
function l7GrindTiming(S){
  const warnAt=S.dur-S.warn, conv=warnAt+S.warn*0.72;
  return {warnAt:warnAt, conv:conv, b0:conv-0.20, b1:Math.min(S.dur,conv+0.26)};
}
function l7GrindRadius(S,t){
  const T=l7GrindTiming(S), k=clamp((t-T.warnAt)/S.warn,0,1);
  return k<=0.72?lerp(66,L7_GRING,k/0.72):lerp(L7_GRING,3,(k-0.72)/0.28);
}
function l7GrindMsg(t,c){ const G=L7G; G.msg=t; G.msgCol=c||'#efe9d8'; G.msgT=2.6; }
function l7BeginGrind(){
  const B=L7S;
  l7GrindReset();
  L7G.px=mouse.x; L7G.py=mouse.y; L7G.hold=false;
  B.cine=true; B.free=false; B.nearKnife=false; B.stage='grind'; B.st=0;
  LV.camLock=null;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  thinkText=''; thinkT=0;
  if(cvs&&cvs.style) cvs.style.cursor='none';       // 鼠标就是那只手，别露出系统光标
  sfx('panclink',{vol:0.55}); sfx('rustle',{vol:0.4});
  l7GrindMsg('按住左键，压在这截刀上来回磨','#cfd6e2');
}
function l7GrindSparks(dx){
  const G=L7G;
  const n=1+(Math.random()*2|0);
  for(let i=0;i<n;i++){
    G.sparks.push({x:mouse.x+(Math.random()-0.5)*10,
      y:l7LineY(L7_EDGE,mouse.x-G.off)+1+(Math.random()*4|0),
      vx:-dx*6+(Math.random()-0.5)*100,vy:-46-Math.random()*140,t:0,
      life:0.2+Math.random()*0.32,size:1+(Math.random()<0.4?1:0),
      col:['#ffe9a0','#fff6d8','#ffb85c','#ff8a3c'][(Math.random()*4)|0]});
  }
}
function l7GrindUpdate(dt){
  const G=L7G;
  for(let i=G.sparks.length-1;i>=0;i--){
    const s=G.sparks[i]; s.t+=dt; s.x+=s.vx*dt; s.y+=s.vy*dt; s.vy+=560*dt;
    if(s.t>=s.life) G.sparks.splice(i,1);
  }
  G.msgT=Math.max(0,G.msgT-dt);
  G.glow=Math.max(0,G.glow-dt*2.4);
  G.shk=Math.max(0,G.shk-dt*3.6);
  G.hot=Math.max(0,G.hot-dt*0.7);
  G.t+=dt;
  if(G.phase==='brk'){
    G.brk-=dt;
    if(G.brk<=0) l7GrindNext();
    return;
  }
  if(G.phase==='retry'){
    G.brk-=dt;
    if(G.brk<=0) l7GrindRestart();
    return;
  }
  if(G.phase==='shine'){
    for(let i=0;i<G.pol.length;i++) if(G.res[i]) G.pol[i]=Math.min(1,G.pol[i]+dt*1.8);
    G.brk-=dt;
    if(G.brk<=0.6) GAME.fadeTarget=1;
    if(G.brk<=0) l7GrindWin();
    return;
  }
  const S=L7_GRIND[G.seg], T=l7GrindTiming(S);
  const mx=mouse.x, my=mouse.y, down=!!mouse.down;
  const dx=mx-G.px, dy=my-G.py, moved=Math.hypot(dx,dy);
  const cx=(S.x0+S.x1)/2;
  G.off=lerp(G.off,clamp((mx-cx)*0.05,-6,6),Math.min(1,dt*9));
  // 判定走刀身局部坐标：画面里那截黄框是跟着刀一起挪的，手要压在看得见的那截上
  const lx=mx-G.off;
  const onBlade=(lx>=S.x0-2&&lx<=S.x1+2&&my>=L7_GBAND[0]&&my<=L7_GBAND[1]);
  if(down&&G.prog<1&&onBlade){
    G.prog=Math.min(1,G.prog+Math.min(moved,L7_GMAX)/S.need);
    G.slip=Math.max(0,G.slip-dt*4);
    G.hot=Math.min(1,G.hot+dt*1.5);
    G.strokes++;
    G.rasp-=dt;
    if(G.rasp<=0){
      G.rasp=0.14;
      sfx('rustle',{vol:0.3});
      if(Math.random()<0.45) sfx('panclink',{vol:0.15});
    }
    if(moved>1.5) l7GrindSparks(dx);
  } else if(down&&!onBlade){
    G.prog=Math.max(0,G.prog-L7_GDRAIN*dt);
    G.slip=Math.min(1,G.slip+dt*3.2);
  } else {
    G.slip=Math.max(0,G.slip-dt*3);
  }
  if(G.prog>=1&&!G.lit){
    G.lit=true; sfx('heal',{vol:0.22});
    l7GrindMsg('磨满了——等圈收到刀面上那一圈，松手','#bfe0f2');
  }
  if(G.prog<1) G.lit=false;
  // 松手的那一刻判定
  if(G.hold&&!down){
    if(G.prog>=1&&G.t>=T.b0&&G.t<=T.b1) l7GrindJudge(1,'');
    else if(G.prog>=1){
      G.prog=Math.max(0,G.prog-L7_GEARLY); G.lit=false; G.shk=2.4;
      sfx('doorcreak',{vol:0.45});
      l7GrindMsg('收早了，刃口还没走顺','#e8b880');
    }
  }
  // 时限走完：还压着手（没收）或者根本没磨满，这段就废了
  if(G.t>=S.dur) l7GrindJudge(0,G.prog>=1?'手没收住':'磨得不够');
  G.hold=down; G.px=mx; G.py=my;
}
function l7GrindJudge(ok,why){
  const G=L7G, S=L7_GRIND[G.seg];
  if(G.phase!=='g') return;
  G.res[G.seg]=ok?1:0;
  G.pol[G.seg]=ok?1:Math.min(0.4,G.pol[G.seg]);
  G.hold=false;
  if(ok){
    G.win++; G.glow=0.6;
    sfx('shield',{vol:0.5});
    l7GrindMsg(S.n+'　磨出钢了','#bfe0f2');
  } else {
    G.fail++; G.shk=4.5;
    sfx('bang',{vol:0.42}); sfx('doorcreak',{vol:0.35});
    l7GrindMsg(S.n+'　这一段废了 · '+why,'#e88a80');
  }
  G.phase='brk'; G.brk=1.1;
}
function l7GrindNext(){
  const G=L7G;
  if(G.fail>=L7_GGIVE){ l7GrindGiveUp(); return; }
  if(G.seg>=L7_GRIND.length-1){ l7GrindShine(); return; }
  G.seg++; G.phase='g'; G.t=0; G.prog=0; G.lit=false; G.slip=0; G.hold=!!mouse.down;
  const S=L7_GRIND[G.seg];
  l7GrindMsg('第 '+(G.seg+1)+' 段 · '+S.n,'#cfd6e2');
}
function l7GrindGiveUp(){
  const G=L7G;
  G.phase='retry'; G.brk=3.2; G.shk=5;
  sfx('rumble',{vol:0.5});
  l7GrindMsg('皮特：「不碍事，回过来重磨一遍。」','#ffc98a');
}
function l7GrindRestart(){
  const G=L7G;
  G.seg=0; G.prog=0; G.t=0; G.fail=0; G.win=0; G.lit=false; G.res=[]; G.retries++;
  for(let i=0;i<L7_GRIND.length;i++) G.pol[i]=0;
  G.phase='g'; G.hold=!!mouse.down;
  l7GrindMsg('第 1 段 · '+L7_GRIND[0].n+'　这次手腕放匀','#cfd6e2');
}
function l7GrindShine(){
  const G=L7G;
  G.phase='shine'; G.brk=3.9; G.t=0; G.swept=0;
  sfx('slash',{vol:0.55}); sfx('shield',{vol:0.75});
  l7GrindMsg('刀刃磨出了一线白光','#eaf4ff');
}
function l7GrindWin(){
  const B=L7S, p=player;
  B.grindWin=true;
  // 从磨刀特写里淡回来：人还站在柴刀跟前，脸朝西——皮特就在这边过来
  B.cine=true; B.free=false; B.nearKnife=false; B.stage='chat'; B.st=0; B.way=0;
  B.pete=1; B.sit=0; B.sitP=0; B.sunT=0; B.dipTo='';
  p.x=L7_CHAT_AT.x; p.y=L7_CHAT_AT.y; p.dir=2; p.facing=Math.PI; l7Stand();
  LV.camLock=null; LV.hidePlayer=false;
  cam.x=L7_1F.x0*32+16; cam.y=690;
  GAME.state='CINE'; GAME.cineT=0; GAME.fade=1; GAME.fadeTarget=0; GAME.shake=0;
  if(cvs&&cvs.style) cvs.style.cursor='';            // 那只手收回去，系统光标别再跟着走
  thinkText=''; thinkT=0;
  sfx('rustle',{vol:0.4}); sfx('wind',{vol:0.2});
}

/* ---------- 特写画面：油石、柴刀、那只手 ---------- */
function l7Quad(x1,y1,x2,y2,x3,y3,x4,y4,col){
  ctx.fillStyle=col; ctx.beginPath();
  ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.lineTo(x3,y3); ctx.lineTo(x4,y4);
  ctx.closePath(); ctx.fill();
}
/* 柴刀的轮廓：刀背一条折线、刃口一条折线，前端收成一个斜切的刀头 */
function l7BladePath(){
  ctx.beginPath();
  ctx.moveTo(L7_SPINE[0][0],L7_SPINE[0][1]);
  for(let i=1;i<L7_SPINE.length;i++) ctx.lineTo(L7_SPINE[i][0],L7_SPINE[i][1]);
  for(let i=L7_EDGE.length-1;i>=0;i--) ctx.lineTo(L7_EDGE[i][0],L7_EDGE[i][1]);
  ctx.closePath();
}
function l7BladePol(x){
  const G=L7G, n=L7_GRIND.length;
  const val=i=>{ let k=G.pol[i]||0; if(i===G.seg&&(G.phase==='g'||G.phase==='brk')) k=Math.max(k,G.prog*0.5); return k; };
  if(x<=L7_GRIND[0].x0) return val(0);
  if(x>=L7_GRIND[n-1].x1) return val(n-1);
  for(let i=0;i<n-1;i++){
    const b=(L7_GRIND[i].x1+L7_GRIND[i+1].x0)/2;        // 交界留 18px 过渡，锈不会切出一条直缝
    if(x<b-9) return val(i);
    if(x<=b+9) return lerp(val(i),val(i+1),(x-(b-9))/18);
  }
  return val(n-1);
}
function l7GrindRoom(){
  const G=L7G;
  ctx.fillStyle='#221d1a'; ctx.fillRect(0,0,VW,VH);
  for(let y=0;y<150;y+=15){                       // 身后的横木板
    ctx.fillStyle=((y/15|0)%2)?'#2d2622':'#322a25';
    ctx.fillRect(0,y,VW,13);
    ctx.fillStyle='#1a1512'; ctx.fillRect(0,y+13,VW,2);
  }
  for(let i=0;i<11;i++){ const x=(i*67+21)%VW; P(ctx,x,16+((i*53)%126),6,3,'#1d1815'); }
  ctx.fillStyle='#141110'; ctx.fillRect(0,150,VW,18);          // 踢脚线
  ctx.fillStyle='#241e19'; ctx.fillRect(0,168,VW,VH-168);
  const g=ctx.createRadialGradient(VW*0.42,-34,22,VW*0.42,-34,340);
  g.addColorStop(0,'rgba(255,204,132,0.30)'); g.addColorStop(1,'rgba(255,204,132,0)');
  ctx.fillStyle=g; ctx.fillRect(0,0,VW,VH);
  const c=ctx.createRadialGradient(VW-40,124,8,VW-40,124,240);
  c.addColorStop(0,'rgba(150,190,236,0.13)'); c.addColorStop(1,'rgba(150,190,236,0)');
  ctx.fillStyle=c; ctx.fillRect(0,0,VW,VH);
}
function l7GrindStone(){
  const G=L7G;
  // 木凳：凳面 + 一条凳腿的暗影
  l7Quad(96,300,548,294,584,338,60,346,'#4a3826');
  l7Quad(96,300,548,294,552,304,98,310,'#5c4630');
  for(let x=110;x<540;x+=64) P(ctx,x,308+(x%3),42,3,'#3a2a1b');
  ctx.globalAlpha=0.5; ctx.fillStyle='#000000'; ctx.fillRect(60,338,524,22); ctx.globalAlpha=1;
  // 油石：上面 + 侧面 + 磨出来的那道槽
  l7Quad(128,242,514,236,536,272,146,278,'#6d7580');
  l7Quad(146,278,536,272,540,292,150,298,'#4b515a');
  l7Quad(128,242,514,236,516,242,130,248,'#7d858f');
  ctx.globalAlpha=0.5; ctx.fillStyle='#3b4046'; ctx.fillRect(150,292,392,6); ctx.globalAlpha=1;
  for(const q of G.grit){                        // 石面的砂粒
    ctx.globalAlpha=0.16+q.d*0.22;
    ctx.fillStyle=q.d>0.6?'#8a929c':'#474d54';
    ctx.fillRect(Math.round(q.x),Math.round(q.y),q.s,q.s);
  }
  ctx.globalAlpha=1;
  // 泼过水的湿痕：一段亮一段暗（刀身盖住石面的后半截，湿痕留在靠人这侧）
  ctx.globalAlpha=0.22; ctx.fillStyle='#9fb2c4'; ctx.fillRect(160,262,300,4);
  ctx.globalAlpha=0.14; ctx.fillStyle='#cfe0ee'; ctx.fillRect(196,269,180,3);
  ctx.globalAlpha=1;
  // 正在磨的那一截下面被蹭热了
  if(G.phase==='g'||G.phase==='brk'){
    const S=L7_GRIND[G.seg], cx=(S.x0+S.x1)/2;
    ctx.globalAlpha=0.18+0.4*G.hot;
    ctx.fillStyle='#dfeaf6';
    ctx.fillRect(S.x0+Math.round(G.off),l7LineY(L7_EDGE,cx)-1,S.x1-S.x0,5);
    ctx.globalAlpha=1;
  }
}
function l7GrindBlade(){
  const G=L7G;
  ctx.save(); ctx.translate(Math.round(G.off),0);
  // 刀柄：木握 + 铜箍 + 一截贴在凳边的挂绳
  l7Quad(52,216,152,210,152,246,52,240,'#4e371f');
  for(let x=58;x<148;x+=12) P(ctx,x,214+(x%2),3,30,'#3d2a17');
  P(ctx,140,209,14,38,'#8a7a44'); P(ctx,140,209,14,5,'#b0a060'); P(ctx,140,242,14,5,'#5f5430');
  ctx.strokeStyle='#6a5a3a'; ctx.lineWidth=2; ctx.beginPath();
  ctx.moveTo(56,230); ctx.quadraticCurveTo(42,240,46,254); ctx.stroke();
  // 压在石面上的那道影：刀是搁在石头上的，不是飘在石头前面
  ctx.globalAlpha=0.34; ctx.fillStyle='#000000';
  for(let x=152;x<508;x+=4) ctx.fillRect(x,l7LineY(L7_EDGE,x),4,5);
  ctx.globalAlpha=1;
  // 刀身：底色按磨亮程度切片，锈是铺在上面的斑，磨到哪一截哪一截的锈先掉
  l7BladePath(); ctx.save(); ctx.clip();
  for(let x=150;x<512;x+=4){
    const k=l7BladePol(x);
    ctx.fillStyle=L7_POLRAMP[Math.min(L7_POLRAMP.length-1,Math.round(k*(L7_POLRAMP.length-1)))];
    ctx.fillRect(x,190,4,74);
  }
  // 锈皮厚薄不匀：钢面若是一律上棕，看着就成了木头。分两趟画，别拿上一片的透明度画下一片的底色
  for(let x=150;x<512;x+=4){
    const k=l7BladePol(x);
    const rv=0.30+0.16*(0.5+0.5*Math.sin(x*0.055))+0.08*Math.sin(x*0.21);
    ctx.globalAlpha=clamp((1-k)*(rv+0.14),0,0.62);
    ctx.fillStyle=k<0.35?'#6d3a1c':'#8a5a34';
    ctx.fillRect(x,190,4,74);
  }
  ctx.globalAlpha=1;
  for(const t of G.tex){
    const k=l7BladePol(t.x);
    if(k>0.95) continue;
    ctx.globalAlpha=clamp(0.74-k*0.8,0,0.74)*t.d;
    ctx.fillStyle=t.d>0.66?'#96501f':(t.d>0.34?'#6d3a1c':'#3b2a20');
    ctx.fillRect(Math.round(t.x),Math.round(t.y),t.s,t.s);
  }
  ctx.globalAlpha=clamp(0.55-G.pol[0]*0.55,0,0.55);   // 刀根那两截的血渍
  ctx.fillStyle='#4d0f0d';
  for(let i=0;i<7;i++) ctx.fillRect(176+i*11,216+((i*7)%20),7,3);
  ctx.globalAlpha=1;
  for(let x=152;x<508;x+=4){                          // 斜磨出来的亮带 + 锻出来的厚刀背
    const k=l7BladePol(x);
    ctx.globalAlpha=0.14+0.46*k;
    ctx.fillStyle=k>0.5?'#f4fbff':'#bda982';
    ctx.fillRect(x,l7LineY(L7_EDGE,x)-5,4,5);
    ctx.globalAlpha=0.32; ctx.fillStyle='#14100c';
    ctx.fillRect(x,l7LineY(L7_SPINE,x),4,4);
  }
  ctx.globalAlpha=1;
  const sg=ctx.createLinearGradient(0,196,0,258);      // 钢面的纵向反光
  sg.addColorStop(0,'rgba(255,255,255,0.20)'); sg.addColorStop(0.42,'rgba(255,255,255,0.03)');
  sg.addColorStop(1,'rgba(0,0,0,0.30)');
  ctx.fillStyle=sg; ctx.fillRect(146,190,370,74);
  if(G.phase==='shine'){                              // 收尾那一下扫光，只走刀面
    const k=clamp((G.t-0.25)/1.25,0,1);
    const wx=lerp(150,510,l7Ease(k));
    ctx.globalAlpha=0.9*Math.sin(k*Math.PI);
    ctx.fillStyle='#ffffff'; ctx.fillRect(wx-4,190,8,74);
    ctx.globalAlpha=1;
  }
  ctx.restore();
  l7BladePath(); ctx.strokeStyle='#1e1a16'; ctx.lineWidth=2; ctx.stroke();
  for(let x=152;x<508;x+=4){                          // 刃口线：磨透了的截才咬得住光
    const k=l7BladePol(x);
    ctx.globalAlpha=0.2+0.75*k;
    ctx.fillStyle=k>0.66?'#f8fdff':'#c9b48c';
    ctx.fillRect(x,l7LineY(L7_EDGE,x)-2,4,2);
  }
  ctx.globalAlpha=1;
  ctx.restore();
}
function l7GrindZoneMark(S){
  const G=L7G;
  const bl=0.5+0.5*Math.sin(GAME.time*5.4);
  const cx=(S.x0+S.x1)/2;
  const ytop=l7LineY(L7_SPINE,cx)-13, ybot=l7LineY(L7_EDGE,cx)+7;
  ctx.save(); ctx.translate(Math.round(G.off),0);
  ctx.globalAlpha=0.10+0.07*bl; ctx.fillStyle='#ffe27a';
  ctx.fillRect(S.x0,ytop,S.x1-S.x0,ybot-ytop); ctx.globalAlpha=1;
  for(const x of [S.x0,S.x1]){                      // 上下四个夹角，把这一截框出来
    P(ctx,x-1,ytop,2,9,'#ffe27a'); P(ctx,x-1,ybot-9,2,9,'#ffe27a');
    P(ctx,x-9,ytop,9,2,'#ffe27a'); P(ctx,x-9,ybot-2,9,2,'#ffe27a');
  }
  ctx.globalAlpha=0.55+0.35*bl;                      // 一个来回的箭头
  ctx.strokeStyle='#ffe27a'; ctx.lineWidth=2; ctx.beginPath();
  ctx.moveTo(S.x0+7,ytop-7); ctx.lineTo(S.x1-7,ytop-7); ctx.stroke();
  for(const sx of [[S.x0+7,-1],[S.x1-7,1]]){
    ctx.beginPath(); ctx.moveTo(sx[0],ytop-7);
    ctx.lineTo(sx[0]+sx[1]*7,ytop-11); ctx.moveTo(sx[0],ytop-7);
    ctx.lineTo(sx[0]+sx[1]*7,ytop-3); ctx.stroke();
  }
  ctx.globalAlpha=1; ctx.restore();
}
function l7GrindHand(){
  const G=L7G, mx=Math.round(mouse.x), my=Math.round(mouse.y);
  const down=mouse.down, lift=down?0:9;
  const tilt=clamp((mx-G.px)*0.02,-0.2,0.2);
  if(!down){                                       // 手抬起来了，刀面上留个影
    ctx.globalAlpha=0.3; ctx.fillStyle='#000000';
    ctx.beginPath(); ctx.ellipse(mx,my+14,13,4,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  }
  else{                                            // 压住的时候手是落在刀面上的，先铺一层影再画手
    ctx.globalAlpha=0.22; ctx.fillStyle='#000000';
    ctx.beginPath(); ctx.ellipse(mx,my+20,19,6,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  }
  ctx.save(); ctx.translate(mx,my+lift); ctx.rotate(tilt);
  const skin='#c2926f', lit='#dcae85', dark='#9a6e4f', edge='#7c5638';
  P(ctx,-12,24,24,VH,skin);                         // 小臂从画面下沿伸进来
  P(ctx,-12,24,4,VH,dark); P(ctx,8,24,4,VH,dark);
  /* 握刀的手：四根手指卷到刀的另一面去了，正面只剩一整块手背和一排指节。
     这个尺寸上把指头一根根画出来，画出来的是一把叉子 */
  P(ctx,-15,-2,30,28,skin);
  P(ctx,-15,-2,30,3,lit);
  P(ctx,11,-2,4,28,dark);
  for(let i=0;i<4;i++){                             // 指节顶出一条不平整的边
    const kx=-14+i*7;
    P(ctx,kx,-7,7,7,skin); P(ctx,kx,-7,7,2,lit); P(ctx,kx+6,-7,1,9,edge);
  }
  P(ctx,-15,22,30,4,edge);                          // 手背压在小臂上的那道影
  P(ctx,-22,2,8,20,skin); P(ctx,-22,2,2,20,dark);   // 拇指按在靠自己这面的刀上
  P(ctx,-22,18,8,4,edge);
  ctx.restore();
}
function l7GrindSparksDraw(){
  const G=L7G;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(const s of G.sparks){
    const k=1-s.t/s.life;
    ctx.globalAlpha=k*0.95; ctx.fillStyle=s.col;
    ctx.fillRect(Math.round(s.x),Math.round(s.y),s.size,s.size);
  }
  ctx.globalAlpha=1; ctx.restore();
}
function l7GrindRing(S){
  const G=L7G, T=l7GrindTiming(S);
  if(G.t<T.warnAt||G.phase!=='g') return;
  const r=l7GrindRadius(S,G.t);
  const inBand=(G.t>=T.b0&&G.t<=T.b1);
  const hx=Math.round(mouse.x), hy=Math.round(mouse.y);
  // 目标圈：刀面、石面都算得亮，所以先垫一层再描边
  ctx.globalAlpha=0.10; ctx.fillStyle=inBand?'#8ef0ad':'#ffffff';
  ctx.beginPath(); ctx.arc(hx,hy,L7_GRING,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.9; ctx.lineWidth=2;
  ctx.strokeStyle=inBand?'#8ef0ad':'#e6eef8';
  ctx.beginPath(); ctx.arc(hx,hy,L7_GRING,0,Math.PI*2); ctx.stroke();
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){   // 四个卡口，圈小到哪里算重合
    ctx.beginPath();
    ctx.moveTo(hx+Math.cos(a)*(L7_GRING-4),hy+Math.sin(a)*(L7_GRING-4));
    ctx.lineTo(hx+Math.cos(a)*(L7_GRING+4),hy+Math.sin(a)*(L7_GRING+4));
    ctx.stroke();
  }
  const near=clamp(1-(r-L7_GRING)/34,0,1);             // 收过来的圈：越近越偏黄
  ctx.strokeStyle=inBand?'#fff2c0':(near>0.6?'#ffd08a':'#ff8a6a');
  ctx.beginPath(); ctx.arc(hx,hy,r,0,Math.PI*2); ctx.stroke();
  ctx.globalAlpha=1;
  if(inBand){
    ctx.globalAlpha=0.5+0.5*Math.sin(GAME.time*26);
    ctx.strokeStyle='#ffffff'; ctx.beginPath();
    ctx.arc(hx,hy,L7_GRING+5,0,Math.PI*2); ctx.stroke(); ctx.globalAlpha=1;
    ctx.font='bold 11px '+FONT; ctx.textAlign='center';
    ctx.fillStyle=G.lit?'#8ef0ad':'#e88a80';
    ctx.fillText(G.lit?'松 手':'还没磨满',hx,hy-L7_GRING-12);
    ctx.textAlign='left';
  }
}
function l7GrindBar(S){
  const G=L7G, n=L7_GRIND.length, cw=54, gp=4;
  const tw=n*cw+(n-1)*gp, x0=Math.round((VW-tw)/2), y=24, h=13;
  ctx.globalAlpha=0.62; ctx.fillStyle='#0a0b10'; ctx.fillRect(x0-10,y-16,tw+20,48);
  ctx.globalAlpha=0.5; ctx.strokeStyle='#4a4350'; ctx.lineWidth=1;
  ctx.strokeRect(x0-9.5,y-15.5,tw+19,47); ctx.globalAlpha=1;
  ctx.font='8px '+FONT; ctx.fillStyle='#8f8898';
  ctx.fillText('第 '+(G.seg+1)+'／'+n+' 段 · '+S.n,x0-4,y-6);
  ctx.textAlign='right';
  ctx.fillStyle=G.fail>=L7_GGIVE-1?'#e88a80':'#9aa4b4';
  // 第四下就整局重来了，别让计数器写出「4／3」这种数
  ctx.fillText('磨成 '+G.win+' 需 '+L7_GWIN+' · 废掉 '+Math.min(G.fail,L7_GGIVE-1)+'／'+(L7_GGIVE-1),x0+tw+4,y-6);
  ctx.textAlign='left';
  for(let i=0;i<n;i++){
    const x=x0+i*(cw+gp), cur=(i===G.seg&&G.phase!=='shine');
    ctx.fillStyle='#171a21'; ctx.fillRect(x,y,cw,h);
    const done=G.res[i];
    let f=0,col='#c8d5e2';
    if(done===1){ f=1; col='#a9d6ee'; }
    else if(done===0){ f=1; col='#7e3a2c'; }
    else if(cur){ f=clamp(G.prog,0,1); col=G.prog>=1?'#bfe0f2':'#ffe27a'; }
    if(f>0){
      ctx.fillStyle=col; ctx.fillRect(x+1,y+1,Math.round((cw-2)*f),h-2);
      ctx.globalAlpha=0.34; ctx.fillStyle='#ffffff';
      ctx.fillRect(x+1,y+1,Math.round((cw-2)*f),2); ctx.globalAlpha=1;
    }
    if(done===0){
      ctx.strokeStyle='#e8776a'; ctx.lineWidth=2; ctx.beginPath();
      ctx.moveTo(x+9,y+3); ctx.lineTo(x+cw-9,y+h-3);
      ctx.moveTo(x+cw-9,y+3); ctx.lineTo(x+9,y+h-3); ctx.stroke();
    } else if(done===1){
      ctx.globalAlpha=0.5; ctx.fillStyle='#f6fbff'; ctx.fillRect(x+3,y+2,2,h-4); ctx.globalAlpha=1;
    }
    if(cur){
      ctx.strokeStyle='#ffe27a'; ctx.lineWidth=1; ctx.strokeRect(x+0.5,y+0.5,cw-1,h-1);
      const rem=clamp(1-G.t/S.dur,0,1);
      const warn=G.t>=l7GrindTiming(S).warnAt;
      ctx.globalAlpha=0.9;
      ctx.fillStyle=warn?(Math.sin(GAME.time*18)>0?'#ff8a6a':'#ffd08a'):'#7fd6a8';
      ctx.fillRect(x,y+h+3,Math.round(cw*rem),3);
      ctx.globalAlpha=1;
    }
  }
}
function l7GrindCaption(){
  const G=L7G;
  if(G.msgT<=0) return;
  ctx.globalAlpha=clamp(G.msgT/0.5,0,1)*0.95;
  ctx.font='11px '+FONT; ctx.textAlign='center';
  ctx.fillStyle='#05060a';
  const w=ctx.measureText(G.msg).width;
  ctx.globalAlpha*=1; ctx.fillRect(VW/2-w/2-9,VH-52,w+18,20);
  ctx.fillStyle=G.msgCol; ctx.fillText(G.msg,VW/2,VH-38);
  ctx.textAlign='left'; ctx.globalAlpha=1;
}
function l7DrawGrind(){
  const G=L7G, S=L7_GRIND[Math.min(G.seg,L7_GRIND.length-1)];
  ctx.save();
  if(G.shk>0.01) ctx.translate(Math.round((Math.random()-0.5)*G.shk*2),Math.round((Math.random()-0.5)*G.shk*2));
  l7GrindRoom();
  l7GrindStone();
  l7GrindBlade();
  if(G.phase==='g') l7GrindZoneMark(S);
  l7GrindSparksDraw();
  if(G.phase!=='shine') l7GrindHand();
  ctx.restore();
  if(G.slip>0.02){                                 // 手拖到别处去了：整幅泛一点红
    ctx.globalAlpha=0.12*G.slip; ctx.fillStyle='#c0402c';
    ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  }
  if(G.glow>0.01){
    ctx.globalAlpha=Math.min(0.5,G.glow*0.8); ctx.fillStyle='#dff0ff';
    ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  }
  l7GrindBar(S);
  if(G.phase==='g') l7GrindRing(S);
  l7GrindCaption();
  if(G.phase==='shine'&&G.t>1.5){
    ctx.globalAlpha=clamp((G.t-1.5)/0.5,0,1)*0.95;
    ctx.font='11px '+FONT; ctx.textAlign='center'; ctx.fillStyle='#ffc98a';
    ctx.fillText('皮特：「行了——够快了。放回去吧。」',VW/2,VH-70);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
  const vg=ctx.createRadialGradient(VW/2,VH*0.52,VH*0.28,VW/2,VH*0.52,VH*1.02);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(4,4,8,0.74)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,VW,VH);
  ctx.globalAlpha=0.5; ctx.font='8px '+FONT; ctx.fillStyle='#e8dcc0';
  ctx.fillText('皮特家 · 一楼东墙 · 06:56',18,VH-14);
  ctx.globalAlpha=1;
}

/* ---------- 相片特写：整屏凑近了看那一张（第一人称） ---------- */
/* 老彩印，冲印早跑色了：天发青、脸发橘、四角发黄，玻璃上还留着别人摸过的指纹。
   这一屏不画世界也不画维特——除了手里这一张，全在焦外 */
function l7DrawPhoto(){
  const B=L7S, W=VW, H=VH, T=B.st, R=l7Rng(90814);
  const FW=316, FH=250, BD=15, MT=13;
  const FX=-FW/2, FY=-FH/2, px=FX+BD+MT, py=FY+BD+MT, pw=FW-2*(BD+MT), ph=FH-2*(BD+MT);
  /* ---- 焦外：卧室糊成一团，只有床头那盏灯还认得出来 ---- */
  let bg=ctx.createLinearGradient(0,0,W*0.35,H);
  bg.addColorStop(0,'#241a13'); bg.addColorStop(0.55,'#160f0c'); bg.addColorStop(1,'#0b0807');
  ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(78,132,210,0.30,'rgba(255,206,142,0.30)','rgba(206,124,68,0.10)');
  ctx.restore();
  ctx.globalAlpha=0.26; ctx.fillStyle='#4a3a26'; ctx.fillRect(10,182,150,14);     // 床沿
  ctx.globalAlpha=0.20; ctx.fillStyle='#54452f'; ctx.fillRect(22,152,86,30);      // 枕头
  ctx.globalAlpha=0.30; ctx.fillStyle='#2c2318'; ctx.fillRect(520,222,120,138);   // 床头柜
  ctx.globalAlpha=0.18; ctx.fillStyle='#3a3124'; ctx.fillRect(532,246,96,20);
  ctx.globalAlpha=0.55; ctx.fillStyle='#5a4630'; ctx.fillRect(574,186,6,38);      // 灯杆
  ctx.fillStyle='#6b5236'; ctx.beginPath();                                       // 就这一盏还亮着
  ctx.moveTo(556,158); ctx.lineTo(598,158); ctx.lineTo(608,186); ctx.lineTo(546,186); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=0.34; ctx.fillStyle='#f0c884'; ctx.fillRect(548,186,56,5); ctx.globalAlpha=1;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(576,176,124,0.16,'rgba(255,206,142,0.22)','rgba(206,124,68,0.07)');
  ctx.restore();
  /* ---- 手里的相框：微微一晃，往下歪一点点 ---- */
  ctx.save();
  ctx.translate(W*0.5+Math.sin(T*0.9)*1.6,166+Math.sin(T*1.3)*1.1);
  ctx.rotate(-0.032+Math.sin(T*0.62)*0.005);
  ctx.globalAlpha=0.50; ctx.fillStyle='#000'; ctx.fillRect(FX+9,FY+14,FW,FH);   // 挡住了灯
  ctx.globalAlpha=1;
  P(ctx,FX,FY,FW,FH,'#4a3220');
  P(ctx,FX,FY,FW,5,'#6d4c2e'); P(ctx,FX,FY,5,FH,'#5f4128');
  P(ctx,FX+FW-6,FY,6,FH,'#2e1f13'); P(ctx,FX,FY+FH-6,FW,6,'#241708');
  ctx.globalAlpha=0.26; ctx.fillStyle='#20140c';
  for(let i=0;i<9;i++) ctx.fillRect(FX+4,FY+10+i*27+((i*13)%6),FW-8,1);
  ctx.globalAlpha=1;
  /* 卡纸：四边各吃一道影 */
  P(ctx,FX+BD,FY+BD,FW-2*BD,FH-2*BD,'#d8cfb6');
  P(ctx,FX+BD,FY+BD,FW-2*BD,3,'#efe7d0');
  ctx.globalAlpha=0.5; ctx.fillStyle='#a89a7c'; ctx.fillRect(px-2,py-2,pw+4,ph+4); ctx.globalAlpha=1;
  /* ================= 相片本体 ================= */
  ctx.save(); ctx.beginPath(); ctx.rect(px,py,pw,ph); ctx.clip(); ctx.translate(px,py);
  let sg=ctx.createLinearGradient(0,0,0,ph);
  sg.addColorStop(0,'#7fa6b2'); sg.addColorStop(0.30,'#a6c2c2'); sg.addColorStop(0.50,'#c6cbb0');
  sg.addColorStop(0.52,'#93a369'); sg.addColorStop(1,'#57693f');
  ctx.fillStyle=sg; ctx.fillRect(0,0,pw,ph);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(pw-46,26,92,0.34,'rgba(255,246,214,0.40)','rgba(255,214,150,0.12)');   // 那天日头不错
  ctx.restore();
  for(const tr of [[26,64,30],[pw-30,58,26],[pw-84,72,17]]){              // 树：有个干、有向阳的一面
    ctx.fillStyle='#5a4630'; ctx.fillRect(tr[0]-2,tr[1]+tr[2]*0.42,4,28);
    ctx.fillStyle='#55683f'; ctx.beginPath(); ctx.ellipse(tr[0],tr[1],tr[2],tr[2]*0.72,0,0,7); ctx.fill();
    ctx.fillStyle='#6f8452'; ctx.beginPath();
    ctx.ellipse(tr[0]+tr[2]*0.24,tr[1]-tr[2]*0.22,tr[2]*0.60,tr[2]*0.42,0,0,7); ctx.fill();
  }
  ctx.globalAlpha=0.72; ctx.fillStyle='#4e6040'; ctx.fillRect(0,84,pw,10); ctx.globalAlpha=1;
  ctx.fillStyle='#d9d2bc';                                               // 白栅栏
  for(let x=4;x<pw;x+=17){
    ctx.fillRect(x,90,6,20);
    ctx.beginPath(); ctx.moveTo(x,90); ctx.lineTo(x+3,85); ctx.lineTo(x+6,90); ctx.closePath(); ctx.fill();
  }
  P(ctx,0,96,pw,3,'#c9c2aa'); P(ctx,0,104,pw,3,'#bcb49b');
  ctx.globalAlpha=0.5; ctx.strokeStyle='#7e8f57'; ctx.lineWidth=1;
  for(let i=0;i<24;i++){ const x=R()*pw, y=114+R()*(ph-116); ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+1.5,y-4); ctx.stroke(); }
  ctx.globalAlpha=1;
  const M={sk:'#d59a6a',skHi:'#e9b789',skD:'#a86e44',hair:'#33241a',eye:'#5a4030',lip:'#8f4a3a',blush:'#c2725a',sh:'#8fa3ad',shHi:'#b6c6ce',shD:'#6a7d88'};
  const F={sk:'#dfa87c',skHi:'#f0c69a',skD:'#b27a4e',hair:'#5a3a24',eye:'#4a3326',lip:'#a5503f',blush:'#d0836a',sh:'#c5786a',shHi:'#dda294',shD:'#96554a'};
  /* ---- 他的身子：浅蓝衬衫，领口敞着 ---- */
  ctx.fillStyle=M.sh; ctx.beginPath();
  ctx.moveTo(58,ph); ctx.lineTo(60,112); ctx.quadraticCurveTo(74,94,96,96);
  ctx.quadraticCurveTo(118,98,126,120); ctx.lineTo(128,ph); ctx.closePath(); ctx.fill();
  ctx.fillStyle=M.sk; ctx.fillRect(94,90,9,10);                          // 敞出来的那截脖子
  ctx.fillStyle=M.shD; ctx.fillRect(100,100,3,ph-100);                    // 门襟
  ctx.fillStyle=M.shHi;
  ctx.beginPath(); ctx.moveTo(98,96); ctx.lineTo(111,101); ctx.lineTo(98,113); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(96,96); ctx.lineTo(84,102); ctx.lineTo(96,113); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,244,216,0.24)'; ctx.fillRect(116,104,10,ph-104);
  ctx.globalAlpha=0.32; ctx.fillStyle=M.shD; ctx.fillRect(62,110,10,ph-110); ctx.globalAlpha=1;
  /* ---- 她的身子：砖红连衣裙，白领会反光 ---- */
  ctx.fillStyle=F.sh; ctx.beginPath();
  ctx.moveTo(138,ph); ctx.lineTo(141,118); ctx.quadraticCurveTo(149,104,166,104);
  ctx.quadraticCurveTo(188,112,194,140); ctx.lineTo(196,ph); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=0.34; ctx.fillStyle=F.shD;                            // 裙子上几道横褶
  for(const fy of [122,136,152,170]) ctx.fillRect(141,fy,52,1.5); ctx.globalAlpha=1;
  ctx.fillStyle='#efe7d4';
  ctx.beginPath(); ctx.ellipse(152,108,9,4,-0.30,0,7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(167,108,9,4,0.30,0,7); ctx.fill();
  ctx.fillStyle='rgba(255,246,222,0.30)'; ctx.fillRect(186,118,8,ph-118);
  /* ---- 两个人的手：他一条胳膊兜到她肩后，只露两头；她整条胳膊绕到他身后，只露四指 ---- */
  ctx.fillStyle=M.sh; ctx.beginPath();
  ctx.moveTo(114,106); ctx.quadraticCurveTo(152,86,192,98);
  ctx.lineTo(192,110); ctx.quadraticCurveTo(152,99,114,117); ctx.closePath(); ctx.fill();
  ctx.globalAlpha=0.26; ctx.fillStyle='#2c2218'; ctx.beginPath();
  ctx.moveTo(114,113); ctx.quadraticCurveTo(152,93,192,105);
  ctx.lineTo(192,110); ctx.quadraticCurveTo(152,99,114,117); ctx.closePath(); ctx.fill(); ctx.globalAlpha=1;
  for(let i=0;i<4;i++){
    ctx.fillStyle=M.sk; ctx.beginPath(); ctx.ellipse(193,103+i*4.6,6.4,3.0,0.20,0,7); ctx.fill();
    ctx.fillStyle=M.skHi; ctx.beginPath(); ctx.ellipse(197.5,102.6+i*4.6,2.2,1.9,0,0,7); ctx.fill();
  }
  /* 她的手：四根手指并在他腰侧，指尖朝里 */
  ctx.fillStyle=F.sk; ctx.beginPath(); ctx.ellipse(58,150,6,10,0.10,0,7); ctx.fill();
  for(let i=0;i<4;i++){
    ctx.fillStyle=F.sk; ctx.beginPath(); ctx.ellipse(64+i*3.4,140+i*5.0,6.2,2.9,0.12,0,7); ctx.fill();
    ctx.fillStyle=F.skHi; ctx.beginPath(); ctx.ellipse(59.4+i*3.4,139.6+i*5.0,2.0,1.7,0,0,7); ctx.fill();
  }
  ctx.globalAlpha=0.28; ctx.fillStyle=F.skD; ctx.fillRect(58,160,24,2.5); ctx.globalAlpha=1;
  /* ---- 两张脸：都在笑，都朝镜头，头一人歪一半 ---- */
  const face=(hx,hy,rx,ry,C,tilt,girl)=>{
    ctx.save(); ctx.translate(hx,hy); ctx.rotate(tilt);
    const nx=rx*0.44, ny=ry*0.06;
    ctx.fillStyle=C.sk; ctx.beginPath(); ctx.ellipse(-rx+1,2,3.5,5.5,0,0,7); ctx.fill();
    ctx.fillStyle=C.skD; ctx.beginPath(); ctx.ellipse(-rx+1.5,2,1.6,3,0,0,7); ctx.fill();
    ctx.fillStyle=C.hair; ctx.beginPath(); ctx.ellipse(0,-ry*0.12,rx*1.09,ry*0.98,0,0,7); ctx.fill();
    const fg=ctx.createLinearGradient(-rx,-ry,rx*0.8,ry);
    fg.addColorStop(0,C.skHi); fg.addColorStop(0.55,C.sk); fg.addColorStop(1,C.skD);
    ctx.fillStyle=fg; ctx.beginPath(); ctx.ellipse(0,0,rx*0.97,ry*0.95,0,0,7); ctx.fill();
    ctx.globalAlpha=0.34; ctx.fillStyle=C.skHi;
    ctx.beginPath(); ctx.ellipse(0,-ry*0.45,rx*0.60,ry*0.30,0,0,7); ctx.fill();
    ctx.globalAlpha=0.26; ctx.fillStyle=C.skD;
    ctx.beginPath(); ctx.ellipse(0,ry*0.62,rx*0.50,ry*0.26,0,0,7); ctx.fill();
    ctx.globalAlpha=1;
    ctx.globalAlpha=0.40; ctx.fillStyle=C.skD;                          // 鼻子只吃一侧的影，不是一道竖线
    ctx.beginPath(); ctx.moveTo(-0.6,ny-2); ctx.quadraticCurveTo(2.4,ry*0.16,1.4,ry*0.26);
    ctx.lineTo(-0.6,ry*0.20); ctx.closePath(); ctx.fill(); ctx.globalAlpha=1;
    ctx.fillStyle=C.skHi; ctx.beginPath(); ctx.ellipse(0.6,ry*0.28,2.2,1.7,0,0,7); ctx.fill();
    ctx.fillStyle=C.skD; ctx.fillRect(-2.2,ry*0.34,1.3,1.0); ctx.fillRect(1.4,ry*0.34,1.3,1.0);
    ctx.globalAlpha=0.30; ctx.fillStyle=C.blush;
    for(const sx of [-1,1]){ ctx.beginPath(); ctx.ellipse(sx*rx*0.62,ry*0.30,rx*0.24,ry*0.13,0,0,7); ctx.fill(); }
    ctx.globalAlpha=1;
    for(const sx of [-1,1]){
      const ex=sx*nx;
      ctx.fillStyle=C.hair; ctx.beginPath();                              // 眉
      ctx.moveTo(ex-4.0,-ry*0.36); ctx.quadraticCurveTo(ex,-ry*0.48,ex+4.0,-ry*0.34);
      ctx.lineTo(ex+4.0,-ry*0.28); ctx.quadraticCurveTo(ex,-ry*0.41,ex-4.0,-ry*0.30); ctx.fill();
      ctx.fillStyle='#f0e9db'; ctx.beginPath(); ctx.ellipse(ex,ny,3.4,2.0,0,0,7); ctx.fill();
      ctx.fillStyle=C.eye; ctx.beginPath(); ctx.arc(ex+0.3,ny,1.75,0,7); ctx.fill();
      ctx.fillStyle='#120d09'; ctx.beginPath(); ctx.arc(ex+0.3,ny,0.9,0,7); ctx.fill();
      ctx.fillStyle='#ffffff'; ctx.fillRect(ex-0.6,ny-1.5,1.3,1.2);
      ctx.globalAlpha=0.32; ctx.fillStyle=C.skD;
      ctx.beginPath(); ctx.ellipse(ex,ny-1.9,3.4,1.2,0,0,7); ctx.fill(); ctx.globalAlpha=1;
      if(girl){ ctx.strokeStyle=C.hair; ctx.lineWidth=1; ctx.beginPath();
        ctx.moveTo(ex-3.4,ny-2.2); ctx.quadraticCurveTo(ex,ny-3.7,ex+3.4,ny-2.4); ctx.stroke(); }
      else{ ctx.fillStyle=C.skD; ctx.fillRect(ex-3,ny+2.6,6,0.9); }
    }
    const my=ry*0.58, mw=rx*0.32;                                       // 嘴：合着牙的笑，不是龇牙
    ctx.fillStyle=C.lip; ctx.beginPath();
    ctx.moveTo(-mw,my-1.6); ctx.quadraticCurveTo(0,my+ry*0.24,mw,my-1.6);
    ctx.quadraticCurveTo(0,my+ry*0.05,-mw,my-1.6); ctx.fill();
    ctx.fillStyle='rgba(246,240,228,0.80)'; ctx.fillRect(-mw*0.58,my-0.5,mw*1.16,1.3);
    ctx.fillStyle=C.skD; ctx.fillRect(-mw-1.5,my-2.8,1.5,2.4); ctx.fillRect(mw,my-2.8,1.5,2.4);
    ctx.globalAlpha=0.30; ctx.fillStyle=C.skD;
    ctx.beginPath(); ctx.ellipse(0,my+ry*0.30,rx*0.30,ry*0.10,0,0,7); ctx.fill(); ctx.globalAlpha=1;
    ctx.fillStyle=C.hair; ctx.beginPath();                              // 压住额前的那一层
    ctx.moveTo(-rx*1.02,-ry*0.26); ctx.quadraticCurveTo(-rx*0.92,-ry*1.06,0,-ry*1.04);
    ctx.quadraticCurveTo(rx*0.96,-ry*1.02,rx*1.02,-ry*0.22);
    ctx.lineTo(rx*0.88,-ry*0.24); ctx.quadraticCurveTo(rx*0.44,-ry*0.66,-rx*0.30,-ry*0.52);
    ctx.quadraticCurveTo(-rx*0.74,-ry*0.42,-rx*0.88,-ry*0.18); ctx.closePath(); ctx.fill();
    if(girl){
      ctx.fillStyle=C.hair;                                 // 长发：贴着耳朵挂到肩上，不是两根绳子
      for(const s of [-1,1]){
        ctx.beginPath();
        ctx.moveTo(s*rx*0.52,-ry*0.62);
        ctx.quadraticCurveTo(s*rx*1.32,-ry*0.10,s*rx*1.10,ry*1.42);
        ctx.quadraticCurveTo(s*rx*0.92,ry*1.86,s*rx*0.40,ry*1.72);
        ctx.quadraticCurveTo(s*rx*0.66,ry*0.66,s*rx*0.26,-ry*0.34);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha=0.26; ctx.fillStyle='#ffe6bc';
      for(let i=0;i<3;i++) ctx.fillRect(rx*0.62+i*2.4,-ry*0.20+i*11,1.2,9);
      ctx.globalAlpha=1;
    }else{
      ctx.globalAlpha=0.32; ctx.fillStyle=C.skD;                        // 发际线下一点影，别剪成锯齿
      ctx.fillRect(-rx*0.62,-ry*0.30,rx*1.24,1.6); ctx.globalAlpha=1;
    }
    ctx.restore();
  };
  face(101,62,16,20,M,0.13,false);
  face(147,76,15,19,F,-0.17,true);
  /* ---- 冲印的毛病：跑色、颗粒、灰点、擦痕、一个折角 ---- */
  ctx.globalAlpha=0.15; ctx.fillStyle='#d8a05a'; ctx.fillRect(0,0,pw,ph);
  ctx.globalAlpha=0.09; ctx.fillStyle='#6a4a8a'; ctx.fillRect(0,ph*0.60,pw,ph*0.40);
  const pv=ctx.createRadialGradient(pw*0.5,ph*0.42,ph*0.30,pw*0.5,ph*0.50,ph*1.05);
  pv.addColorStop(0,'rgba(0,0,0,0)'); pv.addColorStop(1,'rgba(96,66,26,0.42)');
  ctx.fillStyle=pv; ctx.fillRect(0,0,pw,ph);
  for(let i=0;i<140;i++){ ctx.globalAlpha=0.03+R()*0.05; ctx.fillStyle='#fff'; ctx.fillRect(R()*pw,R()*ph,1,1); }
  for(let i=0;i<20;i++){ ctx.globalAlpha=0.18+R()*0.3;
    ctx.fillStyle=i%3?'#efe6d2':'#8a7250'; ctx.fillRect(R()*pw,R()*ph,1+(i%5===0?1:0),1); }
  ctx.globalAlpha=0.20; ctx.strokeStyle='#e8dfc8'; ctx.lineWidth=1;
  for(let i=0;i<3;i++){ ctx.beginPath(); ctx.moveTo(18+i*72,ph-4); ctx.lineTo(36+i*76,14+i*9); ctx.stroke(); }
  ctx.globalAlpha=1;
  ctx.fillStyle='rgba(240,228,196,0.22)'; ctx.beginPath();               // 左下角那道折痕
  ctx.moveTo(0,ph); ctx.lineTo(26,ph); ctx.lineTo(0,ph-22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='rgba(120,92,48,0.35)'; ctx.beginPath();
  ctx.moveTo(26,ph); ctx.lineTo(0,ph-22); ctx.stroke();
  ctx.font='9px '+FONT; ctx.fillStyle='rgba(236,148,62,0.88)'; ctx.textAlign='right';
  ctx.fillText('09 8 14',pw-7,ph-8); ctx.textAlign='left';               // 胶片机的橙色日期
  ctx.restore();
  /* ---- 框里的玻璃：一道斜反光、一盏灯的倒影、两枚指纹 ---- */
  ctx.save(); ctx.beginPath(); ctx.rect(FX,FY,FW,FH); ctx.clip();
  ctx.globalAlpha=0.085; ctx.fillStyle='#cfe4f2'; ctx.beginPath();
  ctx.moveTo(FX+26,FY+FH); ctx.lineTo(FX+112,FY+FH); ctx.lineTo(FX+FW,FY+44); ctx.lineTo(FX+FW,FY+118);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(FX+44,FY+52,52,0.11,'rgba(255,214,152,0.22)','rgba(214,140,80,0.08)');
  ctx.restore();
  ctx.globalAlpha=0.07; ctx.strokeStyle='#e8eef6'; ctx.lineWidth=2;
  for(const fp of [[FX+FW-40,FY+FH-64],[FX+FW-26,FY+FH-42]]){
    for(let i=0;i<6;i++){ ctx.beginPath(); ctx.arc(fp[0],fp[1],3+i*2.2,i*0.5,i*0.5+2.1); ctx.stroke(); }
  }
  ctx.globalAlpha=1; ctx.restore();
  /* ---- 维特的两只手：框子夹在拇指与指尖之间，指头是细的，不是两块面团 ---- */
  const SK='#d9a878', SKH='#ecc394', SKD='#a87a4e', SL='#7c2828', SLD='#4e1a1a';
  const digit=(x0,y0,ang,len,wid,nail)=>{
    ctx.save(); ctx.translate(x0,y0); ctx.rotate(ang);
    ctx.fillStyle=SK; ctx.beginPath();
    ctx.moveTo(0,-wid); ctx.quadraticCurveTo(len*0.55,-wid,len,-wid*0.42);
    ctx.quadraticCurveTo(len*1.10,0,len,wid*0.42); ctx.quadraticCurveTo(len*0.55,wid,0,wid);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha=0.55; ctx.fillStyle=SKH;
    ctx.beginPath(); ctx.ellipse(len*0.42,-wid*0.34,len*0.34,wid*0.30,0,0,7); ctx.fill();
    ctx.globalAlpha=0.30; ctx.fillStyle=SKD;
    ctx.beginPath(); ctx.ellipse(len*0.42,wid*0.52,len*0.40,wid*0.30,0,0,7); ctx.fill();
    ctx.globalAlpha=1;
    if(nail){ ctx.fillStyle='#e6bd93'; ctx.beginPath();
      ctx.ellipse(len*0.86,0,wid*0.44,wid*0.60,0,0,7); ctx.fill(); }
    ctx.restore();
  };
  ctx.save(); ctx.translate(FX+FW-28,FY+FH-14); ctx.rotate(-0.30);
  ctx.fillStyle=SL; ctx.beginPath();
  ctx.moveTo(8,14); ctx.lineTo(236,-64); ctx.lineTo(250,46); ctx.lineTo(22,36); ctx.closePath(); ctx.fill();
  ctx.fillStyle=SLD; ctx.beginPath();
  ctx.moveTo(8,14); ctx.lineTo(236,-64); ctx.lineTo(244,-46); ctx.lineTo(14,22); ctx.closePath(); ctx.fill();
  P(ctx,-4,10,26,9,'#6b2424');
  ctx.fillStyle=SK; ctx.beginPath(); ctx.ellipse(12,18,14,10,0.30,0,7); ctx.fill();       // 拇指根上那一坨
  digit(12,13,-2.15,28,8.4,true);                                                         // 拇指：短，粗，压在框面上
  ctx.restore();
  ctx.save(); ctx.translate(FX+24,FY+FH-6); ctx.rotate(0.05);
  ctx.fillStyle=SL; ctx.beginPath();
  ctx.moveTo(-10,14); ctx.lineTo(-228,-58); ctx.lineTo(-244,50); ctx.lineTo(-24,36); ctx.closePath(); ctx.fill();
  ctx.fillStyle=SLD; ctx.beginPath();
  ctx.moveTo(-10,14); ctx.lineTo(-228,-58); ctx.lineTo(-238,-40); ctx.lineTo(-16,22); ctx.closePath(); ctx.fill();
  P(ctx,-16,10,26,9,'#6b2424');
  ctx.fillStyle=SK; ctx.beginPath(); ctx.ellipse(16,19,17,11,0.05,0,7); ctx.fill();       // 手背托在框子底下
  ctx.fillStyle=SKH; ctx.beginPath(); ctx.ellipse(12,14,13,4.5,0.05,0,7); ctx.fill();
  const FL=[20,24,21,16];                                                                // 食指到小指：中间那根顶得最高
  for(let i=0;i<4;i++) digit(2+i*9.5,15,-1.68+i*0.085,FL[i],4.2,true);                   // 四根指尖扣住下边那道框
  ctx.restore();
  ctx.restore();
  /* ---- 眼睛贴得太近了：四周还是黑的，只有这一张是亮的 ---- */
  const vg=ctx.createRadialGradient(W*0.5,H*0.46,H*0.30,W*0.5,H*0.46,H*1.08);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(4,3,8,0.70)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=0.62; ctx.font='11px '+FONT; ctx.textAlign='center'; ctx.fillStyle='#e9dfc4';
  ctx.fillText('按 E · 把相片放回去',W*0.5,H-16);
  ctx.textAlign='left'; ctx.globalAlpha=1;
}
/* ---------- 收尾：透过门上那块玻璃往外看（第一人称） ---------- */
/* 门里是维特，门外是皮特。玻璃就这么大一块，所以街、尸群、对面那扇门
   全得挤在 312×156 里；他一路走一路蹲，两段停顿是躲东西 */
function l7GlassStep(u){
  const SG=[[0,0.30,0.22],[0.22,0.34,0.34],[0.34,0.72,0.62],[0.72,0.75,0.70],[0.75,1,1]];
  let a=0;
  for(const s of SG){
    if(u<=s[2]) return lerp(s[0],s[1],(u-a)/((s[2]-a)||1));
    a=s[2];
  }
  return 1;
}
function l7DrawGlass(){
  const B=L7S, W=VW, H=VH, T=B.st;
  const GX=164, GY=34, GW=312, GH=156, GB=GY+GH;
  /* ---- 屋里这一面：门框以外就是墙 ---- */
  ctx.fillStyle='#0f0c0a'; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(30,H-44,180,0.26,'rgba(255,196,120,0.26)','rgba(206,116,60,0.09)');   // 身后那盏灯
  ctx.restore();
  ctx.globalAlpha=0.42; ctx.fillStyle='#2a1f16'; ctx.fillRect(0,330,W,30);       // 门底下漏出来的一条地砖
  ctx.globalAlpha=0.20; ctx.fillStyle='#c9a061'; ctx.fillRect(0,330,W,4); ctx.globalAlpha=1;
  /* ---- 门扇：一整块木头，中间掏了块玻璃 ---- */
  P(ctx,112,6,416,H-6,'#3f2c1b');
  P(ctx,112,6,416,5,'#57422b'); P(ctx,516,6,12,H-6,'#291a0e');
  ctx.globalAlpha=0.26; ctx.fillStyle='#1c120a';
  for(let i=0;i<11;i++) ctx.fillRect(118,18+i*30+((i*11)%7),402,1);
  ctx.globalAlpha=1;
  P(ctx,96,0,16,H,'#241a12'); P(ctx,528,0,16,H,'#241a12');
  P(ctx,96,0,3,H,'#3d3022'); P(ctx,541,0,3,H,'#3d3022');
  ctx.globalAlpha=0.34; ctx.fillStyle='#000'; ctx.fillRect(128,10,8,H-10); ctx.globalAlpha=1;
  /* ---- 玻璃外面那条街 ---- */
  ctx.save(); ctx.beginPath(); ctx.rect(GX,GY,GW,GH); ctx.clip();
  let sky=ctx.createLinearGradient(0,GY,0,GY+92);
  sky.addColorStop(0,'#0e1224'); sky.addColorStop(0.52,'#1b2038'); sky.addColorStop(1,'#33314a');
  ctx.fillStyle=sky; ctx.fillRect(GX,GY,GW,96);
  ctx.fillStyle='#dfe6f0';
  for(const s of [[196,46],[232,42],[268,52],[300,44],[352,40],[396,50],[438,46],[214,58],[286,62],[376,58],[414,38],[252,48]]){
    ctx.globalAlpha=0.16+((s[0]*7)%9)*0.035; ctx.fillRect(s[0],s[1],1.6,1.6);
  }
  ctx.globalAlpha=1;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(226,58,64,0.20,'rgba(206,220,244,0.26)','rgba(150,170,210,0.09)');
  ctx.restore();
  ctx.fillStyle='#e6ecf4'; ctx.beginPath(); ctx.arc(226,58,7,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#14161f'; ctx.beginPath(); ctx.arc(229,56,6,0,Math.PI*2); ctx.fill();
  const ROW=136, FAR=126;
  /* 对过那一排：越靠右越近，皮特家就在最右那一格 */
  for(const ho of [[164,88,74,1],[240,88,64,0],[306,96,84,2],[392,102,84,1]]){
    const x=ho[0], w=ho[1], top=ho[2], lit=ho[3];
    P(ctx,x,top,w,FAR-top,'#241f26');
    P(ctx,x,top,w,2,'#332c34');
    ctx.fillStyle='#12101a';
    for(let c=0;c<2;c++) for(let r=0;r<2;r++) ctx.fillRect(x+8+c*26,top+10+r*16,18,13);
    if(lit===1){ ctx.globalAlpha=0.5; ctx.fillStyle='#f0c07a'; ctx.fillRect(x+8,top+10,18,13); ctx.globalAlpha=1; }
    if(lit===2){ ctx.globalAlpha=0.30; ctx.fillStyle='#c8a86a'; ctx.fillRect(x+34,top+26,18,13); ctx.globalAlpha=1; }
    ctx.globalAlpha=0.5; ctx.fillStyle='#2e2730'; ctx.fillRect(x,top-7,w/2,7); ctx.globalAlpha=1;
  }
  /* 街面 */
  P(ctx,GX,FAR,GW,10,'#2a2830'); P(ctx,GX,FAR,GW,2,'#3b3844');
  P(ctx,GX,ROW,GW,20,'#1e2028'); P(ctx,GX,ROW,GW,2,'#2f323c');
  P(ctx,GX,ROW+20,GW,GB-ROW-20,'#282522');
  ctx.globalAlpha=0.30; ctx.fillStyle='#8f8668';
  for(let x=172;x<GX+GW;x+=46) ctx.fillRect(x,ROW+9,24,2);
  ctx.globalAlpha=0.22; ctx.fillStyle='#4a5060';
  ctx.fillRect(230,ROW+2,60,16); ctx.fillRect(240,ROW-4,40,8); ctx.globalAlpha=1;
  /* 路灯：杆子得落在玻璃里才看得见，光先摊在街面上，再给灯头本身一层晕 */
  ctx.save(); ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=0.13; ctx.fillStyle='#f0c884'; ctx.beginPath();
  ctx.moveTo(172,62); ctx.lineTo(190,62); ctx.lineTo(224,GB); ctx.lineTo(138,GB); ctx.closePath(); ctx.fill();
  ctx.restore(); ctx.globalAlpha=1;
  ctx.fillStyle='#141319'; ctx.fillRect(178,60,4,112);
  ctx.fillStyle='#1c1a20'; ctx.fillRect(171,55,18,5);
  ctx.globalAlpha=0.9; ctx.fillStyle='#ffe4ac'; ctx.fillRect(173,60,14,3); ctx.globalAlpha=1;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(180,62,42,0.22,'rgba(255,214,150,0.32)','rgba(220,150,80,0.10)');
  ctx.restore();
  /* 它们 */
  const zo=(x,y,s,ph,arm)=>{
    const sw=Math.sin(T*1.2+ph)*s*0.05;
    ctx.globalAlpha=0.5; ctx.fillStyle='#08090d';
    ctx.beginPath(); ctx.ellipse(x,y,s*0.42,s*0.11,0,0,7); ctx.fill(); ctx.globalAlpha=1;
    const body=(c,c2)=>{
      ctx.fillStyle=c; ctx.beginPath();                                 // 塌下去的一条肩，身子才不像个陀螺
      ctx.moveTo(x-s*0.19,y+sw); ctx.lineTo(x+s*0.19,y+sw);
      ctx.lineTo(x+s*0.26,y-s*0.44); ctx.quadraticCurveTo(x+s*0.10,y-s*0.58,x-s*0.20,y-s*0.50);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle=c2; ctx.fillRect(x-s*0.17,y-s*0.46,s*0.34,s*0.10);
      ctx.fillStyle=c;
      ctx.fillRect(x-s*0.16,y-s*0.02,s*0.12,s*0.02+6); ctx.fillRect(x+s*0.05,y-s*0.02,s*0.12,s*0.02+6);
      ctx.fillRect(x-s*0.05,y-s*0.58,s*0.10,s*0.10);                    // 脖子
      ctx.beginPath(); ctx.arc(x-s*0.02,y-s*0.66,s*0.135,0,7); ctx.fill();
      ctx.fillStyle='#0b0d09'; ctx.fillRect(x-s*0.11,y-s*0.71,s*0.05,s*0.05);
    };
    body('#2b3327','#1c2218');
    if(arm){ ctx.fillStyle='#38412f';
      ctx.fillRect(x+s*0.16,y-s*0.50,s*0.44,s*0.09); ctx.fillRect(x+s*0.52,y-s*0.44,s*0.10,s*0.20); }
    else{ ctx.fillStyle='#262d22'; ctx.fillRect(x-s*0.28,y-s*0.46,s*0.09,s*0.30); }
    ctx.globalAlpha=0.18; ctx.fillStyle='#b8c8d8'; ctx.fillRect(x-s*0.24,y-s*0.52,s*0.05,s*0.50); ctx.globalAlpha=1;
  };
  zo(190,190,64,0.4,1); zo(250,186,58,2.1,0); zo(324,181,50,1.2,1);
  zo(392,172,44,3.0,0); zo(428,164,38,0.7,1); zo(208,158,36,2.6,0); zo(344,150,30,1.6,1);
  /* 皮特：一路往对面那扇门去，中间蹲两次 */
  const pk=l7GlassStep(clamp(T/L7_TGL.walk,0,1));
  const inx=398, iny=130;
  const PX=lerp(198,inx,pk), PY=lerp(189,iny,pk), PS=lerp(58,25,pk);
  const crouch=pk<0.99?Math.max(0,Math.sin(T*2.0))*PS*0.14:0;
  if(T<L7_TGL.shut+0.25){
    const lean=0.20+0.06*clamp(1-pk,0,1);
    ctx.save(); ctx.translate(PX,PY-crouch); ctx.rotate(lean*0.5);
    const cl='#3c3a30', clD='#282820', sk='#b9977a', ha='#cfc8bc';
    ctx.globalAlpha=0.4; ctx.fillStyle='#07080c';
    ctx.beginPath(); ctx.ellipse(0,0,PS*0.36,PS*0.10,0,0,7); ctx.fill(); ctx.globalAlpha=1;
    P(ctx,-PS*0.20,-PS*0.02,PS*0.13,PS*0.34,clD);              // 后面那条腿
    P(ctx,PS*0.02,-PS*0.04,PS*0.13,PS*0.36,cl);
    P(ctx,-PS*0.26,-PS*0.62,PS*0.52,PS*0.60,cl);               // 弓着的背
    P(ctx,-PS*0.26,-PS*0.62,PS*0.52,PS*0.07,clD);
    ctx.fillStyle=sk; ctx.beginPath(); ctx.ellipse(PS*0.12,-PS*0.70,PS*0.13,PS*0.12,0,0,7); ctx.fill();
    ctx.fillStyle=ha; ctx.beginPath(); ctx.ellipse(PS*0.06,-PS*0.78,PS*0.15,PS*0.10,-0.2,0,7); ctx.fill();
    P(ctx,-PS*0.02,-PS*0.66,PS*0.10,PS*0.30,cl);               // 往前探的那条胳膊
    P(ctx,PS*0.04,-PS*0.40,PS*0.16,PS*0.08,sk);
    ctx.globalAlpha=0.16; ctx.fillStyle='#a9c2e0';
    ctx.fillRect(-PS*0.28,-PS*0.60,PS*0.06,PS*0.56); ctx.globalAlpha=1;
    ctx.restore();
  }
  /* 对面那扇门：先开、他进去、再关上，灯一点点死掉 */
  const DR={x:386,y:100,w:24,h:26};
  const openK=clamp((T-L7_TGL.shut)/0.45,0,1);
  const shutK=clamp((T-(L7_TGL.shut+0.5))/0.4,0,1);
  const doorOn=openK*(1-shutK);                   // 光只在门开着的那道缝里漏出来，他进去、门合一合就断
  if(doorOn>0.02){
    ctx.save(); ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=0.30*doorOn; ctx.fillStyle='#e8b06a'; ctx.beginPath();
    ctx.moveTo(DR.x,DR.y); ctx.lineTo(DR.x+DR.w,DR.y);
    ctx.lineTo(DR.x+DR.w+30,ROW+14); ctx.lineTo(DR.x-28,ROW+14); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.globalAlpha=0.75*doorOn; ctx.fillStyle='#f2c98a'; ctx.fillRect(DR.x,DR.y,DR.w,DR.h); ctx.globalAlpha=1;
    const crossK=clamp((T-(L7_TGL.shut+0.12))/0.5,0,1);      // 他侧身跨进去的那一小段
    ctx.globalAlpha=0.92*doorOn; ctx.fillStyle='#2a1a10';
    ctx.fillRect(DR.x+DR.w-7-crossK*(DR.w-9),DR.y+4,7,DR.h-4); ctx.globalAlpha=1;
  }
  P(ctx,DR.x-2,DR.y-2,DR.w+4,DR.h+4,'#2b2016');
  if(openK>0.02&&shutK<0.98){
    ctx.save(); ctx.translate(DR.x,DR.y); ctx.scale(1-openK*0.55+shutK*0.55,1);
    ctx.fillStyle='#3a2a1a'; ctx.fillRect(0,0,DR.w,DR.h);
    ctx.fillStyle='#4a3624'; ctx.fillRect(0,0,DR.w,2);
    ctx.restore();
  }else P(ctx,DR.x,DR.y,DR.w,DR.h,'#241a12');
  P(ctx,DR.x+DR.w-5,DR.y+13,3,3,'#8a7248');
  ctx.globalAlpha=0.5; ctx.fillStyle='#e0b070'; ctx.fillRect(DR.x+DR.w+8,DR.y+2,9,12); ctx.globalAlpha=1;
  ctx.restore();
  /* ---- 玻璃本身：花的、裂的、还反着屋里的灯 ---- */
  ctx.save(); ctx.beginPath(); ctx.rect(GX,GY,GW,GH); ctx.clip();
  ctx.globalAlpha=0.12; ctx.fillStyle='#9fb6cc'; ctx.fillRect(GX,GY,GW,GH);
  ctx.globalAlpha=0.07; ctx.strokeStyle='#dce8f4'; ctx.lineWidth=1;
  for(let i=0;i<9;i++){ const x=GX+18+i*34, w=((i*37)%9)-4;
    ctx.beginPath(); ctx.moveTo(x+w,GY+4);
    ctx.bezierCurveTo(x-7,GY+GH*0.33,x+8,GY+GH*0.66,x+w+3,GB-4); ctx.stroke(); }
  ctx.globalAlpha=0.055; ctx.strokeStyle='#cfe0f2'; ctx.lineWidth=3;    // 一片一片的脏，画成开口弧就不是泡泡了
  for(const sm of [[GX+46,GY+42,30,-0.5],[GX+118,GY+86,38,0.3],[GX+186,GY+34,26,0.9],
                   [GX+244,GY+104,34,-0.2],[GX+292,GY+58,30,0.6]]){
    ctx.beginPath(); ctx.ellipse(sm[0],sm[1],sm[2],sm[2]*0.32,sm[3],0.25,2.55); ctx.stroke();
  }
  ctx.globalAlpha=0.04; ctx.fillStyle='#e8f0fa';                        // 谁用袖子抹过这一块
  ctx.beginPath(); ctx.ellipse(GX+96,GY+116,54,17,-0.10,0,7); ctx.fill();
  ctx.globalAlpha=0.5; ctx.strokeStyle='#0c0e14'; ctx.lineWidth=1;      // 左上角那道裂
  ctx.beginPath(); ctx.moveTo(GX+12,GY+6); ctx.lineTo(GX+40,GY+40); ctx.lineTo(GX+30,GY+74);
  ctx.moveTo(GX+40,GY+40); ctx.lineTo(GX+76,GY+34);
  ctx.moveTo(GX+40,GY+40); ctx.lineTo(GX+52,GY+76); ctx.stroke();
  ctx.globalAlpha=1;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(GX+34,GB-10,62,0.11,'rgba(255,196,120,0.18)','rgba(206,120,60,0.05)');
  ctx.restore();
  ctx.globalAlpha=0.045; ctx.fillStyle='#f0d8a8';                        // 玻璃上糊着他自己的一点头、一点肩
  ctx.beginPath(); ctx.arc(306,GB+8,15,0,7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(306,GB+48,44,28,0,0,7); ctx.fill();
  ctx.globalAlpha=1; ctx.restore();
  /* ---- 窗沿、下面的门板、把手 ---- */
  P(ctx,GX-8,GY-8,GW+16,8,'#4f3722'); P(ctx,GX-8,GY-8,GW+16,2,'#6b4e2e');
  P(ctx,GX-8,GB,GW+16,8,'#3a2818'); P(ctx,GX-8,GB+5,GW+16,3,'#241708');
  P(ctx,GX-8,GY-8,8,GH+16,'#453021'); P(ctx,GX+GW,GY-8,8,GH+16,'#453021');
  ctx.globalAlpha=0.5; ctx.fillStyle='#0a0a0e';
  ctx.fillRect(GX,GY,GW,5); ctx.fillRect(GX,GY,5,GH); ctx.globalAlpha=1;
  P(ctx,150,GB+16,340,122,'#3a2718');
  P(ctx,150,GB+16,340,4,'#241708');
  ctx.globalAlpha=0.20; ctx.fillStyle='#120c07';                        // 门板木纹
  for(let i=0;i<6;i++) ctx.fillRect(154,GB+22+i*17+((i*7)%5),332,1); ctx.globalAlpha=1;
  P(ctx,168,GB+32,304,84,'#2b1c11');                                    // 凹进去的那一块：上左吃影、下右吃光
  P(ctx,168,GB+32,304,3,'#180f07'); P(ctx,168,GB+32,3,84,'#180f07');
  P(ctx,168,GB+113,304,3,'#5b4128'); P(ctx,469,GB+32,3,84,'#4e3520');
  P(ctx,150,GB+134,340,4,'#1d1208');
  P(ctx,492,196,26,74,'#2b2118'); P(ctx,492,196,26,2,'#4a3a26');         // 门锁那一条铜牌
  P(ctx,496,206,18,8,'#7d7a6c'); P(ctx,496,206,18,2,'#a5a294');
  ctx.globalAlpha=0.7; ctx.fillStyle='#181410'; ctx.fillRect(502,208,6,4); ctx.globalAlpha=1;
  P(ctx,496,236,22,9,'#8a8676'); P(ctx,496,236,22,2,'#b3afa0');          // 压下来的把手
  P(ctx,496,243,7,7,'#6b675a');
  P(ctx,494,262,24,10,'#7d7a6c'); P(ctx,494,262,24,2,'#a5a294');         // 底下的插销
  /* ---- 两只手按在门板上：上一拍还在砸，这一拍只能贴着 ---- */
  const palm=(hx,rot,mir)=>{
    const SK='#d9a878',SKH='#ecc394',SKD='#a8753f';
    ctx.save(); ctx.translate(hx,300); ctx.rotate(rot); ctx.scale(mir,1);
    ctx.fillStyle='#7c2828'; ctx.beginPath();                           // 袖子一路往下出画
    ctx.moveTo(-19,18); ctx.lineTo(19,18); ctx.lineTo(34,150); ctx.lineTo(-34,150); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#571d1d'; ctx.beginPath();
    ctx.moveTo(-19,18); ctx.lineTo(-7,18); ctx.lineTo(-16,150); ctx.lineTo(-34,150); ctx.closePath(); ctx.fill();
    P(ctx,-21,12,42,9,'#6b2424'); P(ctx,-21,12,42,2,'#8a3636');         // 袖口
    ctx.fillStyle=SK; ctx.beginPath(); ctx.ellipse(0,2,15,14,0,0,7); ctx.fill();
    const FL=[11,15,13,9];                                              // 食指到小指：中指最长，一根比一根短
    for(let i=0;i<4;i++){
      const fx=-10.5+i*7.0, tp=-FL[i]-8;
      ctx.fillStyle=SK; ctx.beginPath();
      ctx.moveTo(fx-3.0,4); ctx.lineTo(fx+3.0,4);
      ctx.quadraticCurveTo(fx+3.1,tp+5,fx,tp);
      ctx.quadraticCurveTo(fx-3.1,tp+5,fx-3.0,4); ctx.closePath(); ctx.fill();
      ctx.fillStyle=SKH; ctx.beginPath(); ctx.ellipse(fx,tp+2.2,2.3,2.7,0,0,7); ctx.fill();
    }
    ctx.fillStyle=SK; ctx.beginPath(); ctx.ellipse(15,8,5.0,9.5,0.42,0,7); ctx.fill();  // 拇指斜着贴住门
    ctx.fillStyle=SKH; ctx.beginPath(); ctx.ellipse(19,2,2.2,2.8,0.42,0,7); ctx.fill();
    ctx.globalAlpha=0.28; ctx.fillStyle=SKD;                            // 指缝的一道道影
    for(let i=0;i<3;i++) ctx.fillRect(-7.4+i*7.0,-12,1.1,15);
    ctx.globalAlpha=1; ctx.restore();
  };
  palm(200,-0.07,1);
  palm(434,0.07,-1);
  const vg=ctx.createRadialGradient(W*0.5,H*0.42,H*0.26,W*0.5,H*0.46,H*1.06);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(3,3,7,0.72)');
  ctx.fillStyle=vg; ctx.fillRect(0,0,W,H);
  const inK=clamp(T/0.5,0,1);
  if(inK<1){ ctx.globalAlpha=1-inK; ctx.fillStyle='#06060a'; ctx.fillRect(0,0,W,H); ctx.globalAlpha=1; }
}

/* 冰箱这一拍：门开在下半屏，正好压在对话条底下，所以那股味儿得往画面上头涌出去才看得见 */
function l7FridgeStink(){
  const B=L7S, up=clamp((B.tbFr-0.30)/0.70,0,1);
  if(up<=0.01) return;
  const x=L7_TBFR.x-cam.x+15, y=L7_TBFR.y-cam.y+8;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  for(let i=0;i<5;i++){
    const hy=y-12-i*22-((B.tbFly*9+i*23)%18), hw=20+i*13;
    ctx.globalAlpha=(0.10-i*0.014)*up; ctx.fillStyle=i%2?'#93a05c':'#aab472';
    ctx.beginPath(); ctx.ellipse(x+Math.sin(B.tbFly*0.9+i*1.7)*(9+i*3),hy,hw,hw*0.52,0,0,7); ctx.fill();
  }
  ctx.restore();
  ctx.globalAlpha=0.07*up; ctx.fillStyle='#7e8a4e'; ctx.fillRect(0,0,VW,VH);   // 整屏都发馊了
  ctx.globalAlpha=1;
}

/* ---------- 门后那间房：三段第一人称 ---------- */
/* 从门口往里看：左右是门框的黑，尽头是发霉的墙纸和护墙板，地板一路往画面下沿铺开。
   灯在左墙那一盏，光只够照到椅子和皮特的半张脸 */
function l7PovRoomBg(t){
  const W=VW, H=VH;
  ctx.fillStyle='#0b0907'; ctx.fillRect(0,0,W,H);
  const top=18, bot=246;
  ctx.fillStyle='#3a3128'; ctx.fillRect(54,top,532,bot-top);
  for(let x=54;x<586;x+=16){
    P(ctx,x,top,1,bot-top,'rgba(0,0,0,0.16)');
    P(ctx,x+8,top,1,bot-top,'rgba(255,240,210,0.025)');
  }
  /* 墙上洇开的水渍和几块翘起来的墙皮 */
  for(const s of [[96,62,66,38],[300,42,48,26],[436,74,84,50],[520,140,46,30]]){
    ctx.globalAlpha=0.10; ctx.fillStyle='#1a120c';
    ctx.beginPath(); ctx.ellipse(s[0],s[1],s[2],s[3],0.3,0,Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha=1;
  P(ctx,150,92,26,18,'#241b14'); P(ctx,152,94,22,14,'#3a2a1d');
  P(ctx,506,122,30,22,'#241b14'); P(ctx,508,124,26,18,'#392c1f');
  P(ctx,54,196,532,50,'#2c2218');                       // 护墙板
  P(ctx,54,196,532,3,'#4a3826');
  for(let x=70;x<586;x+=62){ P(ctx,x,204,2,36,'#231a12'); P(ctx,x+2,204,1,36,'#3d2e1f'); }
  P(ctx,54,242,532,4,'#1a130e');
  /* 地板：一条一条横着往下压，缝距越近越宽 */
  P(ctx,54,246,532,H-246,'#2a2017');
  let y=246, rh=5, i=0;
  while(y<H){
    P(ctx,54,y,532,1,'rgba(0,0,0,0.35)');
    P(ctx,54,y+1,532,1,'rgba(255,220,170,0.03)');
    for(let k=0;k<7;k++) P(ctx,54+((k*97+i*53)%532),y,1,rh,'rgba(0,0,0,0.22)');
    y+=rh; i++; rh=Math.min(20,Math.round(rh*1.22));
  }
  /* 左墙那盏小灯：一小团暖黄，照不亮整间屋 */
  P(ctx,92,148,2,30,'#4a4038'); P(ctx,84,176,18,4,'#5f5346');
  P(ctx,88,180,10,12,'#6b5a40'); P(ctx,90,182,6,8,'#ffe2a0');
  ctx.save(); ctx.globalCompositeOperation='lighter';
  l7Bloom(93,186,54,0.30,'rgba(255,226,160,0.34)','rgba(214,150,90,0.10)');
  ctx.restore();
  /* 门框：这一整屏是从门洞里看进去的 */
  P(ctx,0,0,54,H,'#0d0a08'); P(ctx,54,0,8,H,'#2a1d12'); P(ctx,60,0,2,H,'#3d2b1a');
  P(ctx,586,0,54,H,'#0d0a08'); P(ctx,578,0,8,H,'#2a1d12'); P(ctx,584,0,2,H,'#3d2b1a');
  P(ctx,0,0,W,18,'#0d0a08'); P(ctx,54,14,532,6,'#2a1d12');
  const g=ctx.createLinearGradient(0,H,0,H-150);        // 走廊漏进来的一道余光
  g.addColorStop(0,'rgba(255,210,150,0.10)'); g.addColorStop(1,'rgba(255,210,150,0)');
  ctx.fillStyle=g; ctx.fillRect(54,H-150,532,150);
  P(ctx,54,240,532,6,'rgba(0,0,0,0.30)');
}
function l7PovChair(cx,base,sh,tilt){
  ctx.save();
  ctx.translate(Math.round(sh),0);
  ctx.translate(cx,base); ctx.rotate(tilt||0); ctx.translate(-cx,-base);
  P(ctx,cx-38,base-40,6,40,'#32241a');                  // 后腿
  P(ctx,cx+26,base-38,6,38,'#3a2a1c');                  // 前腿
  P(ctx,cx-40,base-24,10,4,'#3a2a1c');                  // 横撑
  P(ctx,cx-40,base-46,76,7,'#4a3524');                  // 坐面
  P(ctx,cx-40,base-46,76,2,'#5f4830');
  P(ctx,cx-44,base-116,7,74,'#3a2a1c');                 // 高椅背（人朝右坐）
  P(ctx,cx-44,base-116,2,74,'#5a422c');
  for(let i=0;i<3;i++){ P(ctx,cx-38,base-112+i*14,30,5,'#4a3524'); P(ctx,cx-38,base-112+i*14,30,1,'#5f4830'); }
  ctx.restore();
}
/* 椅背到墙锚的那根铁链：tighten=0 松垂，1 被绷成一条直线 */
function l7PovChains(cx,base,tighten,broken,t){
  P(ctx,96,184,9,9,'#5f656c'); P(ctx,98,186,5,5,'#1c1e22');
  const ex=cx-48, ey=base-108, n=14;
  for(let i=0;i<n;i++){
    if(broken&&i>3&&i<11) continue;                     // 中间那几节崩飞了
    const q=i/(n-1);
    const sag=Math.sin(q*Math.PI)*(13-clamp(tighten,0,1)*13);
    const x=Math.round(lerp(101,ex,q));
    const y=Math.round(lerp(189,ey,q)+sag);
    P(ctx,x,y,4,3,i%2?'#6b7078':'#8a8f96');
  }
  if(broken){
    const k=clamp((t-L7_RB.snap)/0.9,0,1);
    for(let i=0;i<9;i++){
      const a=i*0.7, sp=(36+i*9)*k;
      const x=Math.round(150+Math.cos(a)*sp), y=Math.round(240+Math.sin(a)*sp-30*k);
      P(ctx,x,y,3,2,i%2?'#8a8f96':'#6b7078');
    }
  }
}
/* 玛丽：还坐在椅子上（被反绑），抬头、挣链子全靠 t 推 */
function l7PovMarySeated(cx,base,t){
  const awake=clamp((t-L7_RI.notice)/0.35,0,1);
  const thr=Math.max(0,t-L7_RI.thrash);
  const j=thr>0?Math.sin(thr*26)*2.2:Math.sin(t*3)*0.6;
  const j2=thr>0?Math.sin(thr*31+1)*1.6:0;
  ctx.save(); ctx.translate(Math.round(j),Math.round(j2));
  P(ctx,cx+6,base-54,9,34,'#8f9f72');                   // 垂着的腿
  P(ctx,cx+18,base-54,9,34,'#8f9f72');
  P(ctx,cx+4,base-22,13,5,'#6a4a3a'); P(ctx,cx+16,base-22,13,5,'#6a4a3a');
  P(ctx,cx+2,base-18,18,2,'#8a8f96'); P(ctx,cx+18,base-16,10,2,'#6b7078');   // 脚踝上的链
  P(ctx,cx-10,base-84,42,36,'#b0aa9a');                 // 裙子
  P(ctx,cx-10,base-84,42,4,'#c8c2b0');
  P(ctx,cx-6,base-56,34,8,'#6e2424');                   // 下摆的血
  P(ctx,cx,base-108,30,30,'#b8b2a0');                   // 上身
  P(ctx,cx+2,base-108,26,5,'#c8c2b0');
  P(ctx,cx+8,base-96,16,12,'#7a2a2a');                  // 胸前的血
  P(ctx,cx-14,base-100,16,7,'#8f9f72'); P(ctx,cx-20,base-94,8,8,'#8f9f72');   // 反绑在椅背上的胳膊
  P(ctx,cx+18,base-100,16,7,'#8f9f72'); P(ctx,cx+30,base-94,8,8,'#8f9f72');
  P(ctx,cx-8,base-98,44,3,'#8a8f96'); P(ctx,cx-8,base-88,44,3,'#7d838a');    // 缠在身上的两道链
  const hx=cx+10, hy=base-126+Math.round((1-awake)*7);
  P(ctx,hx,hy,20,20,'#8f9f72');                          // 头：先垂着，注意到门口才抬起来
  P(ctx,hx-4,hy-2,10,20,'#241d18');
  P(ctx,hx-8,hy+6,8,16,'#241d18');
  P(ctx,hx+12,hy+5,4,3,awake>0.5?'#e8e4c8':'#8f8a78');   // 眼睛
  P(ctx,hx+10,hy+12,8,4,'#3a1414');                      // 嘴
  P(ctx,hx+11,hy+12,1,2,'#d8d0b0'); P(ctx,hx+14,hy+12,1,2,'#d8d0b0');
  P(ctx,hx+15,hy+16,2,6,'#5a1a1a');
  if(awake>0.5&&thr>0){ P(ctx,hx+14,hy+6,1,1,'#e8e4c8'); }
  ctx.restore();
}
/* 挣开以后：从椅子上扑起来，双臂箍住皮特 */
function l7PovMaryLunge(x,base,t){
  const j=Math.sin(t*13)*1.5;
  ctx.save(); ctx.translate(Math.round(j),0);
  P(ctx,x-14,base-52,9,48,'#8f9f72');                   // 腿
  P(ctx,x+2,base-54,9,50,'#8f9f72');
  P(ctx,x-18,base-6,13,5,'#6a4a3a'); P(ctx,x,base-6,13,5,'#6a4a3a');
  P(ctx,x-20,base-92,44,45,'#b0aa9a');                  // 裙子
  P(ctx,x-20,base-92,44,4,'#cfc9b8');
  P(ctx,x-14,base-52,30,8,'#6e2424');
  P(ctx,x-12,base-124,30,34,'#b8b2a0');                 // 朝他探过去的上身
  P(ctx,x+14,base-118,10,26,'#93a374');
  P(ctx,x+6,base-116,30,6,'#8f9f72');                   // 双臂箍上去
  P(ctx,x+6,base-96,34,6,'#8f9f72');
  P(ctx,x+34,base-114,8,8,'#a4b284'); P(ctx,x+38,base-94,8,8,'#a4b284');
  const hx=x+16, hy=base-142;
  P(ctx,hx,hy,20,20,'#8f9f72');
  P(ctx,hx-4,hy-2,10,22,'#241d18');
  P(ctx,hx-8,hy+6,8,18,'#241d18');
  P(ctx,hx+12,hy+5,4,3,'#e8e4c8');
  P(ctx,hx+9,hy+9,2,2,'#3a1414');
  P(ctx,hx+10,hy+12,8,4,'#3a1414');
  P(ctx,hx+11,hy+12,1,2,'#d8d0b0'); P(ctx,hx+14,hy+12,1,2,'#d8d0b0');
  P(ctx,hx+15,hy+16,2,6,'#5a1a1a');
  P(ctx,x+36,base-104,3,3,'#8a8f96'); P(ctx,x+38,base-100,3,3,'#6b7078'); P(ctx,x+36,base-96,3,3,'#8a8f96');
  ctx.restore();
}
function l7PovNeedle(x,y,ang,sc){
  ctx.save(); ctx.translate(Math.round(x),Math.round(y)); ctx.rotate(ang); ctx.scale(sc,sc);
  P(ctx,-2,-3,18,6,'#c9d6da'); P(ctx,-2,-3,18,1,'#eef4f6'); P(ctx,-2,2,18,1,'#8b979c');
  P(ctx,0,-2,10,4,'#9fe0c8'); P(ctx,1,-2,8,2,'#c8f4e2');        // 血清
  P(ctx,16,-1,3,3,'#b8c4c8');
  P(ctx,19,-0.5,9,1,'#dfe8ec');                                   // 针头
  P(ctx,-8,-2,7,4,'#8b979c'); P(ctx,-10,-3,3,6,'#6b777c');        // 推杆
  ctx.restore();
}
/* 皮特：侧身朝左（对着玛丽）；turn=1 是猛地扭过头来；grabbed 时人已经被箍弯了 */
function l7PovPete(x,base,turn,lean,grabbed,t){
  const ln=clamp(lean,0,1), sway=Math.round(ln*6);
  ctx.globalAlpha=0.35; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(x,base+2,30,7,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  P(ctx,x-16,base-40,10,36,'#3b3a40'); P(ctx,x+8,base-40,10,36,'#3b3a40');
  P(ctx,x-22,base-5,17,5,'#22242a'); P(ctx,x+5,base-5,17,5,'#22242a');
  P(ctx,x-20-sway,base-98,36,60,'#7d684a');                     // 大衣
  P(ctx,x-20-sway,base-98,36,4,'#8e7856');
  P(ctx,x+4-sway,base-98,12,60,'#6b5840');
  P(ctx,x-18-sway,base-72,32,3,'#5f4c36');
  P(ctx,x-16-sway,base-88,6,20,'#8a7454');
  P(ctx,x-26-sway,base-108,26,22,'#7d684a');                    // 肩
  P(ctx,x-26-sway,base-108,26,3,'#8e7856');
  const hx=x-16-sway-Math.round(ln*4), hy=base-134;
  const tw=clamp(turn,0,1);
  P(ctx,hx-10,hy,22,22,'#d8b89a');                              // 脸
  P(ctx,hx-12,hy-4,26,7,'#e8e4dc');                             // 白发
  P(ctx,hx-13,hy+2,6,14,'#e8e4dc');
  P(ctx,hx-10,hy+10,18,4,'#dcd6cc');                            // 白胡子
  if(tw<0.5){
    P(ctx,hx+10,hy+5,3,7,'#c8a88a');                            // 侧脸：鼻梁
    P(ctx,hx+6,hy+5,2,2,'#2a2f38');
    P(ctx,hx+4,hy+10,1,1,'#7a4a3a');
  }else{
    P(ctx,hx+2,hy+5,3,2,'#2a2f38'); P(ctx,hx+10,hy+5,3,2,'#2a2f38');   // 正脸：镜片反着光
    P(ctx,hx+5,hy+6,5,1,'#8a8f96');
    P(ctx,hx+2,hy+9,3,2,'#2a2420'); P(ctx,hx+10,hy+9,3,2,'#2a2420');
    P(ctx,hx+5,hy+15,6,2,'#b08a72');
  }
  if(!grabbed){
    const ax=x-30-sway, ay=base-95;
    P(ctx,ax-2,ay,10,10,'#7d684a');                             // 攥针管的那条胳膊
    P(ctx,ax-14,ay+6+Math.round(ln*6),8,8,'#7d684a');
    P(ctx,ax-20,ay+10+Math.round(ln*6),8,6,'#d8b89a');
    l7PovNeedle(ax-28,ay+8+Math.round(ln*6),-0.9,1);
  }else{
    P(ctx,x-36,base-88,10,8,'#7d684a');                         // 被拽开的那条胳膊
    P(ctx,x-44,base-86,7,6,'#d8b89a');
  }
  P(ctx,x+10-sway,base-92,7,9,'#d8b89a');
}
/* 从画面底下伸上来的那只手：捡针管 / 揣进口袋 */
function l7PovHand(hx,hy,k){
  const e=l7Ease(clamp(k,0,1));
  const x=Math.round(hx), y=Math.round(hy);
  for(let i=0;i<7;i++){                                          // 袖子从画面下沿一截截爬上来
    const q=i/6, sx=Math.round(lerp(hx+26,x+6,q)), sy=Math.round(lerp(VH+8,y+16,q));
    P(ctx,sx-9,sy-8,20,18,'#8a2f2f'); P(ctx,sx-9,sy-8,20,2,'#a8433f');
  }
  P(ctx,x-10,y-6,22,15,'#d9a878');                               // 手背
  P(ctx,x-10,y-6,22,3,'#e8c2a0');
  P(ctx,x-12,y-2,6,9,'#d9a878');
  P(ctx,x-4,y+6,4,5+Math.round((1-e)*3),'#d9a878');             // 正在合拢的手指
  P(ctx,x+2,y+7,4,5+Math.round((1-e)*3),'#d9a878');
  P(ctx,x+8,y+6,4,4+Math.round((1-e)*3),'#d9a878');
  P(ctx,x-8,y-2,2,2,'#e8c2a0');
}
  /* 举起来的那把枪：结局占位用 */
function l7PovPistolArm(k,aim){
  const e=l7Ease(clamp(k,0,1));
  const hx=Math.round(lerp(620,452,e)), hy=Math.round(lerp(390,286,e));
  const ax=hx+10, ay=hy+16, bx=VW+40, by=VH+20;
  const len=Math.hypot(bx-ax,by-ay), ang=Math.atan2(by-ay,bx-ax);
  ctx.save(); ctx.translate(ax,ay); ctx.rotate(ang);      // 一条胳膊从画面右下角斜着伸上来
  P(ctx,0,-11,len,22,'#6b2426');
  P(ctx,0,-11,len,3,'#8f3430');
  P(ctx,0,7,len,3,'#481719');
  P(ctx,0,-11,12,22,'#521c1e');                            // 袖口
  P(ctx,0,-11,12,2,'#7a2a2c');
  ctx.restore();
  P(ctx,hx-4,hy-8,22,17,'#d9a878'); P(ctx,hx-4,hy-8,22,3,'#e8c2a0');   // 手
  P(ctx,hx-8,hy-3,6,10,'#d9a878');
  ctx.save();                                              // 手腕抬起来，枪口对着她的头
  ctx.translate(hx,hy); ctx.rotate(aim||0); ctx.translate(-hx,-hy);
  P(ctx,hx+8,hy-4,14,20,'#3a3d45');                                     // 握把
  P(ctx,hx+10,hy-2,10,16,'#2b2d33');
  P(ctx,hx-36,hy-12,50,10,'#34363e');                                   // 枪管
  P(ctx,hx-36,hy-12,50,2,'#4c505a');
  P(ctx,hx-36,hy-4,50,2,'#202227');
  P(ctx,hx-8,hy-16,14,5,'#2b2d33');                                     // 转轮
  P(ctx,hx-5,hy-15,8,3,'#3f424a');
  P(ctx,hx-18,hy-14,4,3,'#1e2024');
  P(ctx,hx-30,hy-10,6,6,'#17181c');                                     // 枪口
  ctx.restore();
}
/* 对话框上那张皮特抓狂的脸：歪、抖、眼里冒红 */
function l7RageFace(cx,bottom,t){
  const jx=Math.round(Math.sin(t*47)*2), jy=Math.round(Math.cos(t*53)*1.6);
  const x=cx-32, y=bottom-64;
  ctx.save();
  ctx.globalAlpha=0.9; ctx.fillStyle='rgba(18,10,10,0.92)'; ctx.fillRect(x,y,64,64);
  P(ctx,x,y,64,2,'#6a2a24'); P(ctx,x,y+62,64,2,'#3a1612');
  const g=ctx.createRadialGradient(cx+jx,bottom-32+jy,4,cx+jx,bottom-32+jy,34);
  g.addColorStop(0,'rgba(255,90,60,0.24)'); g.addColorStop(1,'rgba(255,60,40,0)');
  ctx.fillStyle=g; ctx.fillRect(x,y,64,64);
  const fx=cx-16+jx, fy=y+14+jy;
  P(ctx,fx-2,fy-5,38,9,'#e8e4dc');                                      // 白发炸起来
  P(ctx,fx-6,fy+2,8,14,'#e8e4dc'); P(ctx,fx+32,fy+2,6,12,'#e8e4dc');
  P(ctx,fx,fy,34,38,'#d8b89a'); P(ctx,fx+2,fy+2,30,4,'#e8c8a8');
  P(ctx,fx+2,fy+12,10,7,'#f4efe6'); P(ctx,fx+20,fy+12,10,7,'#f4efe6');  // 眼镜
  P(ctx,fx+2,fy+12,10,1,'#2a2f38'); P(ctx,fx+20,fy+12,10,1,'#2a2f38');
  P(ctx,fx+12,fy+13,8,1,'#2a2f38');
  P(ctx,fx+4,fy+16,3,3,'#c03a24'); P(ctx,fx+22,fy+16,3,3,'#c03a24');    // 眼睛
  P(ctx,fx+4,fy+24,26,12,'#3a1010');                                    // 张大嘴
  for(let i=0;i<4;i++) P(ctx,fx+6+i*6,fy+24,4,4,'#e8e2cc');
  P(ctx,fx+8,fy+32,4,3,'#e8e2cc'); P(ctx,fx+16,fy+32,4,3,'#e8e2cc');
  P(ctx,fx+6,fy+28,16,3,'#8a2a24');
  P(ctx,fx+30,fy+8,6,16,'#c8a88a');                                     // 侧脸鼻梁
  ctx.globalAlpha=0.45+0.4*Math.sin(t*23);
  ctx.strokeStyle='#ff6a4a'; ctx.lineWidth=1;
  for(let i=0;i<6;i++){
    const a=-Math.PI/2+(i-2.5)*0.42;
    ctx.beginPath();
    ctx.moveTo(cx+jx+Math.cos(a)*30,bottom-34+jy+Math.sin(a)*30);
    ctx.lineTo(cx+jx+Math.cos(a)*40,bottom-34+jy+Math.sin(a)*40);
    ctx.stroke();
  }
  ctx.globalAlpha=1;
  ctx.restore();
}
/* 推门看见 / 铁链崩断：两段共用同一张屋子，动作按节拍表走 */
function l7DrawRoomScene(mode){
  const B=L7S, t=B.st, cx=246, base=330;
  l7PovRoomBg(t);
  if(mode==='in'){
    const thr=Math.max(0,t-L7_RI.thrash);
    l7PovChair(cx,base,thr>0?Math.sin(thr*26)*2.4:0,0);
    l7PovChains(cx,base,Math.max(0,(t-L7_RI.thrash)/1.4),false,t);
    l7PovMarySeated(cx,base,t);
    l7PovPete(430,334,t>L7_RI.turn?1:0,0,false,t);
  }else{
    const lean=clamp((t-L7_RB.walk)/(L7_RB.lean-L7_RB.walk),0,1);
    const px=Math.round(lerp(430,346,lean));
    if(t<L7_RB.snap){
      l7PovChair(cx,base,Math.sin(t*9)*0.8,0);
      l7PovChains(cx,base,0.55+0.45*lean,false,t);
      l7PovMarySeated(cx,base,t);
      l7PovPete(px,334,0,lean,false,t);
    }else{
      const storm=clamp((t-L7_RB.snap)/0.45,0,1);
      l7PovChair(cx-10,base,0,0.16*storm);                    // 椅子被撞得歪过去
      l7PovChains(cx,base,1,true,t);
      if(t<L7_RB.grab+0.12){
        l7PovMaryLunge(294,base,t);
        l7PovPete(px,334,0,0.85,true,t);
      }else{
        l7PovMaryLunge(316,base,t);
        l7PovPete(372,334,0,0,true,t);
      }
      /* 针管：从皮特手里飞出去，落在地板上；4.1 秒那只手伸下来把它捡走 */
      if(t<L7_RB.pick+0.2){
        if(t<L7_RB.land){
          const k=clamp((t-L7_RB.fly)/(L7_RB.land-L7_RB.fly),0,1);
          l7PovNeedle(lerp(300,286,k),lerp(246,338,k)-Math.sin(k*Math.PI)*34,k*7.2,1);
        }else l7PovNeedle(286,338,1.9,1);
      }
      if(t>=L7_RB.pick&&t<L7_RB.pocket+0.7){
        const pk=clamp((t-L7_RB.pick)/0.3,0,1);
        const out=clamp((t-L7_RB.pocket)/0.5,0,1);
        l7PovHand(286,338-Math.round(pk*4)+Math.round(out*46),pk);
      }
    }
  }
  drawVignette();
  /* 门框四角再压一层黑，别让人忘了这是从门缝里看进去的 */
  ctx.globalAlpha=0.5; ctx.fillStyle='#000';
  ctx.fillRect(0,0,44,VH); ctx.fillRect(VW-44,0,44,VH); ctx.globalAlpha=1;
}
/* ---------- 结局：玛丽把皮特压在砖地上，维特举枪 ---------- */
/* 一条由粗像素块拼起来的胳膊（肩 → 手），w 是粗细 */
function l7PovLimb(x0,y0,x1,y1,w,col,colL){
  const n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/5));
  for(let i=0;i<n;i++){
    const q=i/(n-1);
    const x=Math.round(lerp(x0,x1,q)-w/2), y=Math.round(lerp(y0,y1,q)-w/2);
    P(ctx,x,y,w,w,col);
    if(colL) P(ctx,x,y,w,1,colL);
  }
}
/* 皮特：仰在砖地上，头朝左，腿伸向右边 */
function l7PovPeteDown(t){
  const breath=Math.round(Math.sin(t*2.2)*0.8);
  ctx.globalAlpha=0.32; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(390,304,86,10,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  P(ctx,400,276,62,15,'#3b3a40'); P(ctx,400,276,62,3,'#4a4a52');
  P(ctx,458,272,17,12,'#22242a'); P(ctx,458,272,17,3,'#34363e');
  P(ctx,324,246+breath,84,32,'#7d684a'); P(ctx,324,246+breath,84,4,'#8e7856');
  P(ctx,324,274+breath,84,4,'#5f4c36');
  P(ctx,390,250+breath,16,28,'#6b5840');
  P(ctx,406,248+breath,4,30,'#4a3826');
  P(ctx,332,258+breath,22,3,'#8a7454'); P(ctx,352,266+breath,20,2,'#6f5b42');
  P(ctx,312,252,28,27,'#d8b89a');
  P(ctx,306,246,34,8,'#e8e4dc'); P(ctx,304,252,7,20,'#e8e4dc');
  P(ctx,320,260,3,8,'#c8a88a');
  P(ctx,326,261,2,2,'#2a2f38');
  P(ctx,314,270,18,5,'#dcd6cc');
  P(ctx,318,266,10,2,'#7a4a3a');
  P(ctx,324,254,6,2,'#8a8f96');
}
/* 玛丽：跪压在皮特身上。屁股在后，背是一道拱，脸冲着他的脸。
   dip 是她往他脸上砸的幅度，fall 是枪响后身子滑下去的幅度 */
function l7PovMaryDown(t,dip,fall,headless){
  const base=302, j=Math.round(Math.sin(t*17)*1.1);
  const f=Math.round(fall*20), x=408+Math.round(fall*12);
  ctx.save(); ctx.translate(j,f);
  ctx.globalAlpha=0.28; ctx.fillStyle='#000';                      // 她压在他身上的影子
  ctx.beginPath(); ctx.ellipse(x-22,base-52,54,15,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  P(ctx,x+6,base-52,22,46,'#757064'); P(ctx,x+6,base-52,22,3,'#8a8577');  // 跪着的腿
  P(ctx,x+2,base-6,28,7,'#6a4a3a'); P(ctx,x+2,base-6,28,2,'#7c5b4b');
  P(ctx,x-18,base-54,20,20,'#8f9f72'); P(ctx,x-18,base-54,20,3,'#a4b284'); // 膝盖顶在他腰上
  P(ctx,x-2,base-58,38,32,'#8a8577'); P(ctx,x-2,base-58,38,3,'#a39d8d');   // 屁股和裙子
  P(ctx,x-16,base-42,54,14,'#7c776a'); P(ctx,x-16,base-42,54,2,'#918c7d');
  P(ctx,x-10,base-40,32,5,'#6e2424'); P(ctx,x-4,base-38,14,2,'#8a2e2e');   // 下摆的血
  P(ctx,x-10,base-64,40,10,'#8a8577'); P(ctx,x-10,base-64,40,2,'#a39d8d'); // 背：几条矮块拼出圆拱
  P(ctx,x-26,base-68,40,10,'#8a8577'); P(ctx,x-26,base-68,40,2,'#a39d8d');
  P(ctx,x-38,base-72,38,10,'#8a8577'); P(ctx,x-38,base-72,38,2,'#a39d8d');
  P(ctx,x-48,base-78,34,10,'#8a8577'); P(ctx,x-48,base-78,34,2,'#a39d8d');
  P(ctx,x-48,base-68,60,7,'#6e6a5f');                                      // 背下的暗面
  P(ctx,x-34,base-74,14,7,'#7a2a2a');                                      // 背上也洇着血
  const hx=x-74, hy2=base-78+dip;
  if(!headless){
    P(ctx,hx+18,hy2+20,12,10,'#7d8d62');                             // 脖子
    P(ctx,hx,hy2,28,28,'#8f9f72');                                   // 脸朝左（冲着皮特）
    P(ctx,hx-2,hy2-6,30,8,'#241d18');                                // 头发盖
    P(ctx,hx+18,hy2-2,12,20,'#241d18');                              // 后脑
    P(ctx,hx+22,hy2+16,8,18,'#241d18');                              // 长发垂到肩
    P(ctx,hx+24,hy2+32,6,10,'#1d1713');
    P(ctx,hx+4,hy2+5,6,5,'#e8e4c8');                                 // 眼睛
    P(ctx,hx+5,hy2+6,3,3,'#3a1414');
    P(ctx,hx-2,hy2+14,13,7,'#3a1414');                               // 朝他张开的嘴
    P(ctx,hx-1,hy2+14,1,2,'#d8d0b0'); P(ctx,hx+3,hy2+14,1,2,'#d8d0b0'); P(ctx,hx+8,hy2+14,1,2,'#d8d0b0');
    P(ctx,hx-2,hy2+19,3,6,'#5a1a1a');
  }else{
    P(ctx,hx+22,hy2+16,16,12,'#5e1010');                             // 脖子断口
    P(ctx,hx+24,hy2+18,12,4,'#8a1a1a');
    P(ctx,hx+20,hy2+12,6,4,'#5e1010');
  }
  ctx.restore();
  return {x:hx+j, y:hy2+f};
}
/* 皮特的两只手：顶住玛丽的下巴，不让她咬下来；枪响以后滑回自己胸口 */
function l7PovPeteArms(mx,my,relax,trem){
  const tr=trem||0;
  const h1x=Math.round(lerp(mx+16,356,relax)+tr), h1y=Math.round(lerp(my+27,270,relax)-tr*0.5);
  const h2x=Math.round(lerp(mx+30,372,relax)-tr*0.6), h2y=Math.round(lerp(my+22,274,relax)+tr*0.4);
  P(ctx,346,264,14,10,'#7d684a'); P(ctx,360,270,14,10,'#7d684a');
  l7PovLimb(352,270,h1x,h1y,8,'#d8b89a','#e8c2a0');
  l7PovLimb(366,276,h2x,h2y,8,'#d8b89a','#e8c2a0');
  P(ctx,h1x-6,h1y-4,13,10,'#d9a878');
  P(ctx,h2x-6,h2y-4,13,10,'#d9a878');
  P(ctx,h1x-3,h1y-3,2,2,'#e8c2a0');
  P(ctx,h2x-3,h2y-3,2,2,'#e8c2a0');
}
/* 头被打爆：血雾、碎块、墙上的溅点、脖子断口 */
function l7PovHeadGore(hx,hy,k){
  const r=clamp(k,0,1);
  ctx.globalAlpha=0.30*(1-r*0.35); ctx.fillStyle='#7a1a1a';
  ctx.beginPath(); ctx.ellipse(hx-8,hy+4,16+26*r,9+16*r,-0.25,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  for(let i=0;i<16;i++){
    const a=-2.6+(i%8)*0.33, sp=26+((i*37)%13)*6;
    const x=Math.round(hx+Math.cos(a)*sp*r);
    const y=Math.round(hy+Math.sin(a)*sp*r+150*r*r);
    P(ctx,x,y,2+(i%3),2+(i%3),i%2?'#8a1a1a':'#5e1010');
    if(i%4===0) P(ctx,x+1,y+1,1,1,'#c04a3a');
  }
  if(r>0.35){
    const a2=(r-0.35)/0.65;
    ctx.globalAlpha=0.4*a2; ctx.fillStyle='#5e1010';
    for(const q of [[296,176,16,9],[314,162,9,6],[282,194,7,5],[328,186,5,4]]){
      ctx.beginPath(); ctx.ellipse(q[0],q[1],q[2],q[3],0.4,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha=1;
  }
}
/* 结局整屏：挣扎 → 举枪来回瞄 → 一枪，玛丽从皮特身上滑下去 */
function l7DrawRoomEnd(){
  const B=L7S, t=B.st, ph=B.endPh;
  l7PovRoomBg(t);
  l7PovChair(232,300,0,-0.2);
  P(ctx,282,292,5,3,'#8a8f96'); P(ctx,288,296,5,3,'#6b7078');
  P(ctx,276,298,5,3,'#8a8f96'); P(ctx,296,290,4,3,'#6b7078');
  const deadK=ph==='shot'?clamp((B.endT-0.05)/0.75,0,1):(ph==='out'?1:0);
  if(deadK>0.01){
    ctx.globalAlpha=0.5; ctx.fillStyle='#4a0f0f';
    ctx.beginPath(); ctx.ellipse(398,296,28+34*deadK,5+6*deadK,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
  }
  const dip=(ph==='pre'||ph==='aim')?Math.round((Math.sin(t*2.7)+1)*6+Math.sin(t*17)*1.2):0;
  l7PovPeteDown(t);
  const mh=l7PovMaryDown(t,dip,deadK,deadK>0.02);
  l7PovPeteArms(mh.x,mh.y,deadK,(ph==='pre'||ph==='aim')?Math.sin(t*23)*1.3:0);
  if(deadK>0) l7PovHeadGore(mh.x+11,mh.y+11,deadK);
  if(ph==='aim'||ph==='shot'){
    const GX0=-46, GY0=-42;
    let gx=GX0, gy=GY0, rise=1, ga=0.05;
    if(ph==='aim'){
      rise=clamp(B.endT/0.9,0,1);
      const a=Math.max(0,B.endT-0.9);
      gx=GX0+Math.sin(a*3.4)*16+Math.sin(a*8.1)*2.5;
      gy=GY0+Math.sin(a*3.1)*5;
      ga=0.05+Math.sin(a*3.4)*0.045;              // 枪口跟着呼吸在她头上晃
    }else if(ph==='shot'){
      gx=GX0-15+Math.min(1,B.endT/0.22)*21;       // 后坐力往右一顿
      gy=GY0-4*Math.max(0,1-B.endT/0.3);
      ga=0.05+0.12*Math.max(0,1-B.endT/0.25);     // 枪口往上一跳
      const dk=clamp((B.endT-0.5)/1.1,0,1);       // 枪响之后枪慢慢垂下去，把两个人让出来
      gx+=46*dk; gy+=58*dk; ga*=1-dk;
    }
    ctx.save(); ctx.translate(Math.round(gx),Math.round(gy));
    l7PovPistolArm(rise,ga);
    ctx.restore();
    if(ph==='shot'&&B.endT<0.16){                  // 枪口火
      const c=Math.cos(ga), s=Math.sin(ga);
      const fx=452+gx-30*c+10*s, fy=286+gy-30*s-10*c;
      ctx.globalAlpha=0.95; ctx.fillStyle='#ffe9a0';
      ctx.beginPath(); ctx.arc(fx,fy,7+10*(1-B.endT/0.16),0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#fff6e0'; ctx.beginPath(); ctx.arc(fx,fy,3,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
    }
  }
  if(B.endFlash>0){                                // 枪响那一白
    ctx.globalAlpha=Math.min(1,B.endFlash*0.85); ctx.fillStyle='#fff6e0';
    ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  }
  drawVignette();
  ctx.globalAlpha=0.5; ctx.fillStyle='#000';
  ctx.fillRect(0,0,44,VH); ctx.fillRect(VW-44,0,44,VH); ctx.globalAlpha=1;
}
/* ---------- 一枪之后：皮特家门口的夜、那通电话、以及他凑到镜头前的鬼脸 ---------- */
/* 夜里的门廊：左边一盏路灯，右边是皮特家刚出来的那扇门和亮着的窗 */
function l7PhoneBg(t){
  const sky=ctx.createLinearGradient(0,0,0,260);
  sky.addColorStop(0,'#070b14'); sky.addColorStop(0.58,'#0e1626'); sky.addColorStop(1,'#1a2131');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,260);
  const mg=ctx.createRadialGradient(84,54,4,84,54,92);
  mg.addColorStop(0,'rgba(196,214,240,0.5)'); mg.addColorStop(1,'rgba(196,214,240,0)');
  ctx.fillStyle=mg; ctx.fillRect(0,0,190,160);
  P(ctx,78,46,13,13,'#dde5f1'); P(ctx,82,50,5,5,'#eef3fa'); P(ctx,88,55,3,3,'#c8d2e2');
  for(let i=0;i<38;i++){                          // 星点固定，别一帧一闪
    const sx=(i*97+23)%VW, sy=8+(i*53)%150, a=0.18+0.16*Math.sin(t*0.6+i);
    ctx.globalAlpha=a; ctx.fillStyle='#cfe0f2'; ctx.fillRect(sx,sy,1,1);
  }
  ctx.globalAlpha=1;
  // 远处的楼：只留轮廓和几扇没熄的窗
  P(ctx,0,168,150,92,'#0a0f18'); P(ctx,150,150,96,110,'#0b111c'); P(ctx,246,176,44,84,'#091019');
  for(const w of [[26,186],[58,206],[112,188],[170,170],[196,196],[222,178],[258,196]]){
    ctx.globalAlpha=0.3+0.22*Math.sin(t*0.9+w[0]); P(ctx,w[0],w[1],5,7,'#8a7a58');
  }
  ctx.globalAlpha=1;
  // 皮特家的门脸
  P(ctx,286,68,354,234,'#241b16');
  for(let y=82;y<302;y+=14) P(ctx,286,y,354,1,'#1b1410');
  P(ctx,276,50,364,18,'#140f0d'); P(ctx,276,68,364,4,'#0c0807');
  P(ctx,300,64,10,6,'#1c1512'); P(ctx,560,64,10,6,'#1c1512');
  // 半开的门：里面是暖的
  P(ctx,330,166,66,136,'#0e0907');
  P(ctx,336,172,54,130,'#1a100b');
  const dg=ctx.createLinearGradient(336,172,390,302);
  dg.addColorStop(0,'#7d4c26'); dg.addColorStop(0.55,'#3a2414'); dg.addColorStop(1,'#160e09');
  ctx.fillStyle=dg; ctx.fillRect(336,172,54,130);
  P(ctx,324,166,8,136,'#3d2a1c'); P(ctx,322,160,72,8,'#2e2016');
  P(ctx,336,296,54,6,'#0c0705');
  // 门楣上的小灯
  P(ctx,358,130,4,16,'#2a2c34'); P(ctx,348,144,24,7,'#3a3d45'); P(ctx,352,151,16,3,'#ffcf8a');
  const lg=ctx.createRadialGradient(360,150,3,360,150,56);
  lg.addColorStop(0,'rgba(255,196,112,0.42)'); lg.addColorStop(1,'rgba(255,196,112,0)');
  ctx.fillStyle=lg; ctx.fillRect(300,92,140,150);
  // 窗：屋里还亮着
  P(ctx,480,132,72,66,'#2c1f16');
  P(ctx,486,138,60,54,'#e0a45e');
  const wg=ctx.createRadialGradient(516,164,6,516,164,80);
  wg.addColorStop(0,'rgba(255,190,112,0.30)'); wg.addColorStop(1,'rgba(255,190,112,0)');
  ctx.fillStyle=wg; ctx.fillRect(430,90,180,160);
  P(ctx,514,138,4,54,'#3a2a1c'); P(ctx,486,160,60,4,'#3a2a1c');
  ctx.globalAlpha=0.24; P(ctx,492,146,22,28,'#7a4a24'); P(ctx,524,146,14,22,'#7a4a24'); ctx.globalAlpha=1;
  // 地面：人行道 / 路缘 / 车道
  P(ctx,0,300,VW,32,'#232630');
  for(let x=0;x<VW;x+=32) P(ctx,x,300,1,32,'#1b1e26');
  for(let y=312;y<332;y+=10) P(ctx,0,y,VW,1,'#1c1f27');
  P(ctx,0,332,VW,6,'#14161d'); P(ctx,0,338,VW,22,'#0e1015');
  ctx.globalAlpha=0.5; P(ctx,240,348,120,3,'#3a3f4a'); ctx.globalAlpha=1;
  // 左边的路灯：冷白的一束压在地上
  P(ctx,58,96,5,206,'#22252c'); P(ctx,58,96,34,4,'#2c3038'); P(ctx,88,100,7,5,'#3a3f48');
  const lp=ctx.createRadialGradient(92,104,3,92,104,96);
  lp.addColorStop(0,'rgba(210,228,248,0.55)'); lp.addColorStop(1,'rgba(210,228,248,0)');
  ctx.fillStyle=lp; ctx.fillRect(0,40,200,180);
  const lc=ctx.createLinearGradient(0,108,0,320);
  lc.addColorStop(0,'rgba(200,220,245,0.13)'); lc.addColorStop(1,'rgba(200,220,245,0)');
  ctx.fillStyle=lc;
  ctx.beginPath(); ctx.moveTo(82,106); ctx.lineTo(112,106); ctx.lineTo(212,320); ctx.lineTo(20,320);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha=0.16; ctx.fillStyle='#bcd0e8';
  ctx.beginPath(); ctx.ellipse(112,320,86,12,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
}
/* 维特：侧脸朝右。wp 0=手垂着 1=手机在裤袋里震 2=拿在手里 3=贴在耳边 */
function l7PhoneWitt(x,y,s,t,wp){
  ctx.save(); ctx.translate(Math.round(x),Math.round(y)); ctx.scale(s,s);
  const bob=Math.round(Math.sin(t*1.9)*1);
  ctx.globalAlpha=0.32; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,1,17,4,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  P(ctx,-8,-38,7,33,'#2e3a52'); P(ctx,2,-38,7,33,'#28334a');
  P(ctx,-11,-6,10,6,'#d7d3c6'); P(ctx,2,-6,11,6,'#c9c5b8');
  P(ctx,-12,-74+bob,24,38,'#8a2f2f'); P(ctx,-12,-74+bob,24,3,'#a8433f');
  P(ctx,-12,-74+bob,7,38,'#6b2323'); P(ctx,-2,-70+bob,4,28,'#a8433f');
  P(ctx,-5,-74+bob,10,4,'#5c1c1e');
  const hy=-90+bob;
  P(ctx,-9,hy,17,16,'#d9a878'); P(ctx,-9,hy,17,3,'#e8c2a0');
  P(ctx,-10,hy-3,18,6,'#3a2c24'); P(ctx,-11,hy,4,11,'#2c211b');
  P(ctx,5,hy+7,4,4,'#c99562'); P(ctx,3,hy+6,2,2,'#2a2420');
  P(ctx,-4,hy+11,6,2,'#a86a4a');
  P(ctx,-16,-70+bob,5,24,'#7a2828'); P(ctx,-17,-48+bob,6,6,'#d9a878');
  if(wp<2){
    P(ctx,11,-70+bob,5,24,'#7a2828'); P(ctx,11,-48+bob,6,6,'#d9a878');
  }else if(wp===2){
    P(ctx,11,-70+bob,5,17,'#7a2828'); P(ctx,11,-55+bob,10,5,'#7a2828');
    P(ctx,17,-54+bob,7,7,'#d9a878');
    P(ctx,19,-52+bob,5,10,'#1c2028'); P(ctx,20,-51+bob,3,6,'#8fd8ff');
  }else{
    P(ctx,9,-70+bob,5,18,'#7a2828'); P(ctx,9,-73+bob,10,5,'#7a2828');
    P(ctx,12,hy+7,7,7,'#d9a878');
    P(ctx,12,hy+4,5,10,'#1c2028'); P(ctx,13,hy+5,3,6,'#a8e2ff');
    ctx.globalAlpha=0.32+0.16*Math.sin(t*5); ctx.strokeStyle='#9ad6ff'; ctx.lineWidth=1;
    for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(15,hy+9,7+i*4,-0.7,0.7); ctx.stroke(); }
    ctx.globalAlpha=1;
  }
  if(wp===1){                                      // 裤袋里那团亮，配着外圈一道一道的震
    const k=0.5+0.5*Math.sin(t*18);
    P(ctx,4,-50,5,10,'#191d24'); P(ctx,5,-49,3,6,'#8fd8ff');
    ctx.globalAlpha=0.24+0.3*k; ctx.strokeStyle='#9ad6ff'; ctx.lineWidth=1;
    for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(7,-45,8+i*5,-1.1,1.1); ctx.stroke(); }
    ctx.globalAlpha=1;
  }
  ctx.restore();
}
/* 皮特：侧脸朝左；front=刚把头扭向“我们”。smirk=第二段电话里那点坏笑 */
function l7PhonePeteSide(x,y,s,t,front,walk,smirk){
  ctx.save(); ctx.translate(Math.round(x),Math.round(y)); ctx.scale(s,s);
  const bob=Math.round(Math.sin(t*1.7)*1);
  const sw=walk?Math.sin(t*7.5)*5:0;
  ctx.globalAlpha=0.32; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,1,18,4,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  P(ctx,-9+sw,-36,8,32,'#3a3a42'); P(ctx,2-sw,-36,8,32,'#33333b');
  P(ctx,-12+sw,-5,12,5,'#22242a'); P(ctx,1-sw,-5,12,5,'#22242a');
  P(ctx,-15,-70+bob,30,36,'#7d684a'); P(ctx,-15,-70+bob,30,3,'#8e7856');
  P(ctx,-15,-70+bob,10,36,'#6d5a3f'); P(ctx,-3,-68+bob,6,28,'#4a5a6a');
  P(ctx,-18,-66+bob,5,22,'#6d5a3f'); P(ctx,-18,-46+bob,6,5,'#d8b89a');
  P(ctx,13,-66+bob,5,22,'#6d5a3f'); P(ctx,13,-46+bob,6,5,'#d8b89a');
  const hy=-88+bob;
  if(front){
    P(ctx,-10,hy,20,18,'#d8b89a'); P(ctx,-10,hy,20,3,'#e8c8a8');
    P(ctx,-12,hy-4,24,8,'#e8e4dc'); P(ctx,-13,hy+2,5,11,'#e8e4dc'); P(ctx,8,hy+2,5,11,'#e8e4dc');
    P(ctx,-9,hy+6,7,5,'#f4efe6'); P(ctx,3,hy+6,7,5,'#f4efe6');
    P(ctx,-8,hy+7,3,3,'#2a2f38'); P(ctx,4,hy+7,3,3,'#2a2f38');
    P(ctx,-2,hy+11,4,3,'#c8a88a');
    P(ctx,-6,hy+14,12,3,'#dcd6cc'); P(ctx,-4,hy+14,8,2,'#b08a72');
    ctx.globalAlpha=0.9; P(ctx,-2,hy-20,3,9,'#ffe27a'); P(ctx,-2,hy-8,3,3,'#ffe27a'); ctx.globalAlpha=1;
  }else{
    P(ctx,-10,hy,17,17,'#d8b89a'); P(ctx,-10,hy,17,3,'#e8c8a8');
    P(ctx,-12,hy-4,20,7,'#e8e4dc'); P(ctx,6,hy+2,3,10,'#e8e4dc');
    P(ctx,-11,hy+8,4,4,'#c8a88a');
    P(ctx,-8,hy+7,5,4,'#f4efe6'); P(ctx,-7,hy+8,2,2,'#2a2f38');
    P(ctx,-10,hy+12,6,2,'#dcd6cc');
    P(ctx,-8,hy+15,6,2,smirk?'#a86a5a':'#b08a72');
    if(smirk){ P(ctx,-4,hy+13,4,1,'#8a4a3a'); P(ctx,-9,hy+4,4,2,'#e8e4dc'); }
  }
  ctx.restore();
}
/* 两只手从画面左右拍上来，攥住镜头两边 */
function l7PhoneGrabHand(side,y,t,off){
  const trem=Math.round(Math.sin(t*26)*1.2);
  ctx.save();
  if(side<0){ ctx.translate(-Math.round(off||0),y+trem); }
  else{ ctx.translate(VW+Math.round(off||0),y+trem); ctx.scale(-1,1); }
  P(ctx,0,26,88,150,'#6d5a3f');
  P(ctx,0,26,88,8,'#8e7856');
  P(ctx,78,16,18,150,'#4a3d2c');
  P(ctx,92,4,74,168,'#d9a878');
  P(ctx,92,4,74,12,'#e8c2a0');
  for(let i=0;i<4;i++){
    const fy=-62+i*48;
    P(ctx,146,fy,62,36,'#d9a878');
    P(ctx,146,fy,62,5,'#e8c2a0');
    P(ctx,198,fy+7,14,24,'#cf9a7a');
    P(ctx,164,fy+28,38,4,'#c08a68');
  }
  P(ctx,116,112,70,48,'#d9a878');
  P(ctx,116,112,70,6,'#e8c2a0');
  P(ctx,150,146,44,14,'#c9916e');
  ctx.restore();
}
/* 鬼脸：脸占满屏幕，舌头甩、眼睛对在一起、眉毛一高一低 */
function l7PhoneGagFace(u){
  ctx.fillStyle='#0a0607'; ctx.fillRect(0,0,VW,VH);
  const bg=ctx.createRadialGradient(320,150,24,320,180,330);
  bg.addColorStop(0,'rgba(126,84,46,0.46)'); bg.addColorStop(0.55,'rgba(58,36,22,0.22)');
  bg.addColorStop(1,'rgba(8,5,6,0)');
  ctx.fillStyle=bg; ctx.fillRect(0,0,VW,VH);
  ctx.globalAlpha=0.18; ctx.fillStyle='#c88a4a';          // 背后还留着门里那点暖光
  ctx.fillRect(0,110,VW,110); ctx.globalAlpha=1;
  const wob=Math.sin(u*3.2)*4, wobY=Math.cos(u*4.1)*3;
  const fs=1.03+0.018*Math.sin(u*6.5);
  ctx.save(); ctx.translate(320+wob,180+wobY); ctx.scale(fs,fs);
  P(ctx,-190,118,380,140,'#5a4834');                      // 大衣肩
  P(ctx,-190,118,380,6,'#725b40');
  P(ctx,-130,86,260,40,'#6d5a3f');
  P(ctx,-126,-30,20,58,'#d0ab8a'); P(ctx,106,-30,20,58,'#d0ab8a');   // 耳朵
  P(ctx,-110,-114,220,238,'#d8b89a');                     // 脸
  P(ctx,-110,-114,220,12,'#e8c8a8');
  P(ctx,-110,86,220,38,'#c8a182');
  P(ctx,-118,-132,236,30,'#e8e4dc');                      // 白发
  P(ctx,-128,-116,22,92,'#e8e4dc'); P(ctx,106,-116,22,92,'#e8e4dc');
  P(ctx,-116,-124,40,16,'#f4f0e6'); P(ctx,62,-126,46,16,'#f4f0e6');
  P(ctx,-72,-84,116,3,'#c8a182'); P(ctx,-58,-70,86,2,'#c8a182');     // 抬头纹
  const ebL=-Math.round(Math.sin(u*6)*6), ebR=Math.round(Math.sin(u*6+2.1)*6);
  P(ctx,-98,-58+ebL,78,12,'#f0ece2'); P(ctx,20,-58+ebR,78,12,'#f0ece2');  // 白眉毛
  // 眼镜
  P(ctx,-104,-44,82,74,'#4a4f58'); P(ctx,22,-44,82,74,'#4a4f58');
  P(ctx,-96,-38,66,62,'rgba(214,228,238,0.20)'); P(ctx,30,-38,66,62,'rgba(214,228,238,0.20)');
  P(ctx,-14,-24,28,5,'#4a4f58'); P(ctx,-20,-40,9,4,'#4a4f58');
  P(ctx,-92,-34,56,26,'#f6f2ea'); P(ctx,36,-34,56,26,'#f6f2ea');      // 眼白
  const cross=Math.sin(u*7)*2;
  P(ctx,-58+cross,-30,13,18,'#2a2420'); P(ctx,46+cross,-30,13,18,'#2a2420');  // 两只眼珠往中间对
  ctx.globalAlpha=0.55; ctx.strokeStyle='#c04a34'; ctx.lineWidth=1;
  for(const e of [[-86,-32],[60,-32]]){ ctx.beginPath(); ctx.moveTo(e[0],e[1]); ctx.lineTo(e[0]-8,e[1]-6); ctx.stroke(); }
  ctx.globalAlpha=1;
  P(ctx,-30,2,60,50,'#cf9f80'); P(ctx,-26,4,22,10,'#e0b696');           // 鼻子
  P(ctx,-14,40,10,8,'#8a5a48'); P(ctx,4,40,10,8,'#8a5a48');
  P(ctx,-64,50,128,18,'#eeeae0'); P(ctx,-64,50,60,10,'#f6f2ea'); P(ctx,4,50,60,10,'#f6f2ea'); // 胡子
  P(ctx,-54,68,108,40,'#2e0c0c');                        // 嘴
  for(let i=0;i<5;i++) P(ctx,-46+i*20,68,15,9,'#e8e2cc');                // 上牙
  P(ctx,-96,92,24,58,'#ece8de'); P(ctx,72,92,24,58,'#ece8de');           // 白胡子
  P(ctx,-82,112,164,42,'#ece8de');
  for(let i=0;i<7;i++) P(ctx,-82+i*24,146,14,10,'#e2ded2');
  const tw=Math.sin(u*9)*12;                             // 舌头甩出胡子外
  ctx.fillStyle='#d05a66';
  ctx.beginPath(); ctx.ellipse(tw,126,24,34,0.12,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#e88a92';
  ctx.beginPath(); ctx.ellipse(tw-4,112,10,20,0.12,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=0.2; ctx.fillStyle='#c05a4a';                          // 两颊
  ctx.beginPath(); ctx.ellipse(-90,44,26,14,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(90,44,26,14,0,0,Math.PI*2); ctx.fill();
  ctx.globalAlpha=1;
  ctx.restore();
  const hk=l7Ease(clamp(u/0.22,0,1));                    // 手从画外拍进来
  l7PhoneGrabHand(-1,180,Math.max(0,u-0.22),140*(1-hk));
  l7PhoneGrabHand(1,180,Math.max(0,u-0.22),140*(1-hk));
  ctx.globalAlpha=0.5*(1-hk);
  ctx.fillStyle='#000'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  drawVignette();
  ctx.globalAlpha=0.55; ctx.fillStyle='#000';
  ctx.fillRect(0,0,10,VH); ctx.fillRect(VW-10,0,10,VH); ctx.globalAlpha=1;
}
function l7PhoneState(){
  const B=L7S, line=B.talk?B.line:-1;
  let wp=0;
  if(B.phonePh==='call1') wp=line>=6?3:line>=4?2:(line===3?1:0);
  else if(B.phonePh==='call2') wp=line>=5?2:3;
  else if(B.phonePh==='gag') wp=3;
  else if(B.phonePh==='out') wp=2;
  return {wp:wp,line:line};
}
function l7DrawPhone(){
  const B=L7S, t=B.phoneT;
  const shx=Math.round((Math.random()*2-1)*GAME.shake), shy=Math.round((Math.random()*2-1)*GAME.shake);
  ctx.save(); ctx.translate(shx,shy);
  if(B.phonePh==='gag'){
    if(t>=L7_GAG.grab){
      l7PhoneGagFace(t-L7_GAG.grab);
      ctx.restore();
      return;
    }
    l7PhoneBg(B.t);
    l7PhoneWitt(202,318,1.05,B.t,3);
    const front=t>=0.32;
    const walkK=clamp((t-L7_GAG.turn)/(L7_GAG.walk-L7_GAG.turn),0,1);
    const zoomK=clamp((t-L7_GAG.walk)/(L7_GAG.grab-L7_GAG.walk),0,1);
    const sc=1+0.9*l7Ease(walkK)+1.9*l7Ease(zoomK);
    const px=432-26*l7Ease(walkK), py=318+4*l7Ease(walkK)+2*zoomK;
    l7PhonePeteSide(px,py,sc,B.t,front,walkK>0.02&&zoomK<0.98,false);
    ctx.globalAlpha=0.3*l7Ease(zoomK); ctx.fillStyle='#000';
    ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
    ctx.globalAlpha=0.4; ctx.fillStyle='#000';
    ctx.fillRect(0,0,28,VH); ctx.fillRect(VW-28,0,28,VH); ctx.globalAlpha=1;
    ctx.restore();
    return;
  }
  l7PhoneBg(B.t);
  const st=l7PhoneState();
  l7PhoneWitt(202,318,1.05,B.t,st.wp);
  l7PhonePeteSide(432,316,1.0,B.t,false,false,B.phonePh==='call2');
  ctx.globalAlpha=0.4; ctx.fillStyle='#000';
  ctx.fillRect(0,0,28,VH); ctx.fillRect(VW-28,0,28,VH); ctx.globalAlpha=1;
  ctx.restore();
  drawVignette();
}

/* ---------- 翻墙：侧视一小段，墙后就是院子 ---------- */
function l7HopFig(x,y,sc,who,climb,phase){
  ctx.save(); ctx.translate(Math.round(x),Math.round(y)); ctx.scale(sc,sc);
  const pete=(who==='pete');
  const coat=pete?'#7d684a':'#8a2f2f', coatD=pete?'#6d5a3f':'#6b2323';
  const skin=pete?'#d8b89a':'#d9a878', hair=pete?'#e8e4dc':'#3a2c24';
  const leg=pete?'#3b3a40':'#3a4a66', shoe=pete?'#22242a':'#d8d4c8';
  const sw=Math.sin(phase)*3;
  P(ctx,-7+(climb>0.3?2:sw*0.4),-16,6,16,leg);
  P(ctx,2-(climb>0.3?1:-sw*0.4),-16,6,16,leg);
  P(ctx,-8,-2,8,3,shoe); P(ctx,1,-2,8,3,shoe);
  P(ctx,-10,-38,20,24,coatD); P(ctx,-9,-37,18,22,coat);
  P(ctx,-10,-25,20,2,'#5f4d36');
  if(climb>0.04){
    const k=climb;
    ctx.save(); ctx.translate(-10,-36); ctx.rotate(-1.15*k);
    P(ctx,-2,-16,4,18,coat); P(ctx,-2,-18,4,4,skin); ctx.restore();
    ctx.save(); ctx.translate(9,-36); ctx.rotate(1.05*k);
    P(ctx,-2,-16,4,18,coat); P(ctx,-2,-18,4,4,skin); ctx.restore();
  }else{
    P(ctx,-13,-35+sw*0.3,4,15,coat); P(ctx,-13,-21+sw*0.3,4,4,skin);
    P(ctx,8,-35-sw*0.3,4,15,coat); P(ctx,8,-21-sw*0.3,4,4,skin);
  }
  P(ctx,-6,-50,12,12,skin);
  P(ctx,-7,-52,14,4,hair); P(ctx,-8,-48,3,8,hair); P(ctx,6,-48,3,8,hair);
  if(pete){ P(ctx,-6,-44,11,5,'#e8e4dc'); P(ctx,-4,-42,3,2,'#b9a58e'); }
  else P(ctx,3,-46,3,2,'#2a2420');
  ctx.restore();
}
function l7DrawFollowHop(){
  const B=L7S, t=B.st;
  // 夜空 + 远处城市
  const g=ctx.createLinearGradient(0,0,0,150);
  g.addColorStop(0,'#080a14'); g.addColorStop(1,'#1b2130');
  ctx.fillStyle=g; ctx.fillRect(0,0,VW,150);
  ctx.globalAlpha=0.16; ctx.fillStyle='#ff9a5a';
  ctx.beginPath(); ctx.arc(520,130,90,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  for(let i=0;i<8;i++){
    const bx=40+i*78, hh=30+((l7FRand(i+2)*50)|0);
    P(ctx,bx,142-hh,54,hh,'#10131b');
    for(let wy=150-hh;wy<136;wy+=9) if(l7FRand(wy+i)>0.7) P(ctx,bx+8+((l7FRand(i+wy)*38)|0),wy,2,2,'#c9a55a');
  }
  // 墙后的院子：一盏吊灯，野马的车顶露在墙上面
  P(ctx,0,104,VW,44,'#151a20');
  P(ctx,264,104,260,42,'#161d22');
  // 车顶：上窄下宽的一点透视，两条白条从车头拉到车尾
  ctx.beginPath(); ctx.moveTo(316,112); ctx.lineTo(486,112); ctx.lineTo(498,154); ctx.lineTo(304,154); ctx.closePath();
  ctx.fillStyle='#b5222f'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(316,112); ctx.lineTo(486,112); ctx.lineTo(490,120); ctx.lineTo(312,120); ctx.closePath();
  ctx.fillStyle='#d23a44'; ctx.fill();
  P(ctx,330,121,26,9,'#0d141c'); P(ctx,446,121,22,7,'#0d141c');       // 前挡 / 后窗
  ctx.beginPath(); ctx.moveTo(374,113); ctx.lineTo(388,113); ctx.lineTo(390,153); ctx.lineTo(372,153); ctx.closePath();
  ctx.fillStyle='#e8e4dc'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(396,113); ctx.lineTo(404,113); ctx.lineTo(406,153); ctx.lineTo(394,153); ctx.closePath();
  ctx.fillStyle='#e8e4dc'; ctx.fill();
  P(ctx,304,150,194,4,'#7d1119');
  ctx.globalAlpha=0.45; P(ctx,316,151,178,2,'#c02633'); ctx.globalAlpha=1;
  // 吊灯
  P(ctx,462,0,2,56,'#1a1c22');
  ctx.globalAlpha=0.9; P(ctx,456,56,14,5,'#ffe0a0'); ctx.globalAlpha=1;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const lg=ctx.createRadialGradient(463,60,3,463,60,110);
  lg.addColorStop(0,'rgba(255,204,126,0.22)'); lg.addColorStop(1,'rgba(255,204,126,0)');
  ctx.fillStyle=lg; ctx.fillRect(353,0,220,170); ctx.restore();
  // 时间轴
  const WY=164;                                       // 墙头那一沿：两个人踩着它翻过去
  const peteRun=clamp(t/0.55,0,1);
  let px=lerp(70,250,peteRun), py=312, pcl=0, psc=1, pBe=false;
  if(t>=0.55&&t<1.35){ const k=l7Ease((t-0.55)/0.8); px=lerp(250,300,k); py=lerp(312,WY,k); pcl=l7Ease(Math.min(1,k*1.35)); }
  else if(t>=1.35&&t<1.55){ const k=(t-1.35)/0.2; px=lerp(300,336,k); py=WY; pcl=1; }
  else if(t>=1.55){ const k=clamp((t-1.55)/0.35,0,1); px=336; py=lerp(WY,320,l7Ease(k)); pcl=0.4*(1-k); psc=1-0.14*k; pBe=true; }
  const wt=t-0.75;
  let wx=-60, wy=312, wcl=0, wsc=1, wBe=false;
  if(wt>0){
    if(wt<0.55){ wx=lerp(-40,250,l7Ease(wt/0.55)); }
    else if(wt<1.35){ const k=l7Ease((wt-0.55)/0.8); wx=lerp(250,300,k); wy=lerp(312,WY,k); wcl=l7Ease(Math.min(1,k*1.3)); }
    else if(wt<1.55){ const k=(wt-1.35)/0.2; wx=lerp(300,332,k); wy=WY; wcl=1; }
    else { const k=clamp((wt-1.55)/0.35,0,1); wx=332; wy=lerp(WY,320,l7Ease(k)); wcl=0.4*(1-k); wsc=1-0.14*k; wBe=true; }
  }
  // 墙后的人（先画，墙会盖住）
  if(pBe) l7HopFig(px,py,psc,'pete',pcl,t*13);
  if(wBe) l7HopFig(wx,wy,wsc,'witt',wcl,t*13+1.2);
  // 围墙
  P(ctx,0,WY,VW,306-WY,'#372b27');
  P(ctx,0,WY,VW,9,'#4a3c36');
  P(ctx,0,WY,VW,2,'#5f4e44');
  P(ctx,0,WY+9,VW,2,'#2b211e');
  P(ctx,0,300,VW,6,'#1c1715');
  for(let y=WY+16;y<300;y+=9){
    P(ctx,0,y,VW,1,'#2b211e');
    for(let x=(y%18?0:11);x<VW;x+=24) P(ctx,x,y,1,9,'#2c221f');
  }
  for(let i=0;i<16;i++){
    ctx.globalAlpha=0.22; P(ctx,20+i*40,196+((i*37)%88),11,3,'#5a4038'); ctx.globalAlpha=1;
  }
  // 墙前的人
  if(!pBe&&t>0.01) l7HopFig(px,py,psc,'pete',pcl,t*13);
  if(!wBe&&wt>0) l7HopFig(wx,wy,wsc,'witt',wcl,t*13+1.2);
  // 墙根那只木箱：踩脚用，得画在墙前面
  P(ctx,232,262,54,44,'#4a3a24'); P(ctx,236,266,46,36,'#5a472c');
  P(ctx,232,262,54,4,'#6a5636'); P(ctx,256,262,3,44,'#3a2c1a');
  P(ctx,232,280,54,2,'#3f3220'); P(ctx,240,296,8,3,'#6a5636');
  // 街面
  P(ctx,0,306,VW,54,'#14161c');
  P(ctx,0,306,VW,3,'#33353c');
  const pk=clamp((t-1.55)/0.3,0,1);
  if(t>1.55){ ctx.globalAlpha=0.4*(1-pk); ctx.fillStyle='#8a7a5a'; ctx.fillRect(300,300,80,14); ctx.globalAlpha=1; }
  // 顶上的标题条暗角
  ctx.globalAlpha=0.22; ctx.fillStyle='#050812'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  drawVignette();
}
/* ---------- 院子：俯视的野马 ---------- */
function l7YardGround(){
  P(ctx,0,0,VW,VH,'#15171b');
  P(ctx,18,34,VW-36,300,'#25282d');
  for(let i=0;i<26;i++){
    ctx.globalAlpha=0.5;
    const x=24+l7FRand(i*3.1)*(VW-48), y=40+l7FRand(i*5.7)*286;
    P(ctx,Math.round(x),Math.round(y),1+((l7FRand(i)*3)|0),1,'#1d2025');
    ctx.globalAlpha=1;
  }
  for(let i=0;i<18;i++){
    const x=24+l7FRand(i*4.7)*(VW-48), y=40+l7FRand(i*8.3)*286;
    ctx.globalAlpha=0.35; P(ctx,Math.round(x),Math.round(y),3,4,'#2d332b'); P(ctx,Math.round(x)+3,Math.round(y)+1,2,3,'#333a2f'); ctx.globalAlpha=1;
  }
  // 四周的砖墙
  P(ctx,0,0,VW,34,'#332925'); P(ctx,0,0,VW,3,'#463a32');
  for(let y=6;y<34;y+=7) P(ctx,0,y,VW,1,'#28201d');
  P(ctx,0,34,VW,6,'#141215');
  P(ctx,0,0,18,VH,'#2b2320'); P(ctx,VW-18,0,18,VH,'#2b2320');
  for(let y=0;y<VH;y+=8){ P(ctx,0,y,18,1,'#221b19'); P(ctx,VW-18,y,18,1,'#221b19'); }
  // 南墙 + 铁门（两人进来的地方）
  P(ctx,0,VH-22,VW,22,'#241e1c');
  for(let y=VH-18;y<VH;y+=7) P(ctx,0,y,VW,1,'#1d1715');
  P(ctx,62,VH-34,96,34,'#111318');
  for(let x=70;x<154;x+=10) P(ctx,x,VH-32,2,30,'#343840');
  P(ctx,62,VH-36,96,3,'#3f434b');
  // 灯
  P(ctx,318,0,2,26,'#15171c');
  ctx.globalAlpha=0.92; P(ctx,311,26,16,6,'#ffe0a0'); ctx.globalAlpha=1;
  ctx.save(); ctx.globalCompositeOperation='lighter';
  const g=ctx.createRadialGradient(319,30,4,319,30,220);
  g.addColorStop(0,'rgba(255,204,126,0.26)'); g.addColorStop(1,'rgba(255,204,126,0)');
  ctx.fillStyle=g; ctx.fillRect(60,0,520,330); ctx.restore();
}
function l7YardCar(cx,cy,openL,openR,lit){
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(-0.045);
  ctx.globalAlpha=0.5; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,10,58,100,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  P(ctx,-56,-64,13,26,'#141519'); P(ctx,43,-64,13,26,'#141519');
  P(ctx,-56,40,13,26,'#141519'); P(ctx,43,40,13,26,'#141519');
  P(ctx,-54,-62,9,20,'#2a2c33'); P(ctx,45,-62,9,20,'#2a2c33');
  P(ctx,-54,42,9,20,'#2a2c33'); P(ctx,45,42,9,20,'#2a2c33');
  l7FRR(-47,-90,94,180,16,'#8c1620');
  l7FRR(-44,-86,88,172,14,'#b5222f');
  P(ctx,-44,-86,88,6,'#d23a44');
  // 白色赛车条纹
  P(ctx,-13,-86,9,172,'#e8e4dc'); P(ctx,4,-86,4,172,'#e8e4dc');
  P(ctx,-40,-84,80,12,'#a31d28');
  // 前灯
  P(ctx,-38,-91,20,5,'#ffe6a8'); P(ctx,18,-91,20,5,'#ffe6a8');
  P(ctx,-46,-89,92,3,'#cfd4dc');
  // 挡风玻璃 / 车顶 / 后窗
  P(ctx,-34,-44,68,22,'#0d141c'); P(ctx,-30,-42,60,18,'#1a2836');
  l7FRR(-37,-24,74,64,9,'#b5222f');
  P(ctx,-31,-20,62,8,'#c9303c');
  P(ctx,-30,42,60,20,'#0d141c'); P(ctx,-26,44,52,15,'#1c2a38');
  P(ctx,-41,64,82,20,'#a91f2b');
  P(ctx,-46,87,92,3,'#cfd4dc');
  P(ctx,-36,88,18,4,'#b3241f'); P(ctx,18,88,18,4,'#b3241f');
  // 车门缝 / 后视镜 / 门把手
  P(ctx,-47,-32,94,2,'#6d1019'); P(ctx,-47,38,94,2,'#6d1019');
  P(ctx,-53,-36,9,13,'#a31d28'); P(ctx,44,-36,9,13,'#a31d28');
  P(ctx,-44,-10,4,8,'#cfd4dc'); P(ctx,40,-10,4,8,'#cfd4dc');
  P(ctx,-4,16,8,8,'#cfd4dc'); P(ctx,-2,18,4,4,'#6f747c');
  // 打开的车门
  if(openL>0.02){
    ctx.save(); ctx.translate(-47,-32); ctx.rotate(openL*1.15);
    P(ctx,0,0,7,72,'#a91f2b'); P(ctx,1,4,3,60,'#e8e4dc'); P(ctx,0,66,7,6,'#6d1019');
    ctx.restore();
  }
  if(openR>0.02){
    ctx.save(); ctx.translate(47,-32); ctx.rotate(-openR*1.15);
    P(ctx,-7,0,7,72,'#a91f2b'); P(ctx,-4,4,3,60,'#d8d4c8'); P(ctx,-7,66,7,6,'#6d1019');
    ctx.restore();
  }
  if(lit>0.02){
    ctx.save(); ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=lit;
    const g=ctx.createRadialGradient(0,-92,4,0,-92,120);
    g.addColorStop(0,'rgba(255,240,200,0.5)'); g.addColorStop(1,'rgba(255,240,200,0)');
    ctx.fillStyle=g; ctx.fillRect(-120,-210,240,150); ctx.restore();
  }
  ctx.restore();
}
function l7DrawFollowYard(){
  const B=L7S, t=B.st;
  l7YardGround();
  const openL=clamp((t-1.95)/0.35,0,1)*clamp(1-(t-4.0)/0.35,0,1);
  const openR=clamp((t-3.4)/0.35,0,1)*clamp(1-(t-3.9)/0.35,0,1);
  const lit=clamp((t-4.7)/0.35,0,1);
  l7YardCar(330,188,openL,openR,lit);
  // 皮特：从门口走到主驾那侧（左边）
  let px=90,py=318,pfade=1,pmv=0;
  if(t<0.55){ px=90; }
  else if(t<2.0){ const k=l7Ease(clamp((t-0.55)/1.45,0,1)); px=lerp(90,264,k); py=lerp(318,196,k); pmv=1; }
  else { px=264; py=196; }
  if(t>2.15) pfade=clamp(1-(t-2.15)/0.3,0,1);
  if(pfade>0.02) l7FollowPeteFig(px,py,pmv,1,t*9,0.95*pfade);
  // 维特：先沿南墙根绕到副驾那一侧，再贴着车身往北——不能从车身上穿过去
  let wx=40,wy=332,wfade=1,wmv=0;
  if(t<0.7){ wx=40; wy=332; }
  else if(t<1.9){ const k=l7Ease(clamp((t-0.7)/1.2,0,1)); wx=lerp(40,404,k); wy=332; wmv=1; }
  else if(t<3.35){ const k=l7Ease(clamp((t-1.9)/1.45,0,1)); wx=404; wy=lerp(332,198,k); wmv=1; }
  else { wx=404; wy=198; }
  if(t>3.5) wfade=clamp(1-(t-3.5)/0.3,0,1);
  if(wfade>0.02){
    ctx.globalAlpha=wfade;
    const fr=wmv?((t*8.4)|0)%4:4;
    ctx.drawImage(ART.player.up[fr],Math.round(wx)-16,Math.round(wy)-48);
    ctx.globalAlpha=1;
  }
  // 开关门的声音已经走 update；关门之后一点震动
  if(t>4.05&&t<4.3) GAME.shake=Math.max(GAME.shake,1.2);
  // 引擎着了以后尾气
  if(t>4.6){
    for(let i=0;i<5;i++){
      const k=clamp((t-4.6-i*0.14)/0.9,0,1);
      if(k<=0||k>=1) continue;
      ctx.globalAlpha=(1-k)*0.24;
      ctx.fillStyle='#8a8c94';
      ctx.beginPath(); ctx.ellipse(330+((l7FRand(i+2)*20)|0)-10,286+k*34,8+k*12,4+k*5,0,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=1;
    }
  }
  ctx.globalAlpha=0.18; ctx.fillStyle='#050812'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  drawVignette();
  // 院子里那盏灯在风里摆一点
  ctx.globalAlpha=0.05+0.02*Math.sin(t*2.6);
  ctx.fillStyle='#ffd9a0'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
}
/* ---------- 副驾第一人称：看路 → 转头看皮特握方向盘 → 再看市中心 ---------- */
function l7DriveSkyline(px,grow){
  const base=182;
  ctx.save(); ctx.translate(px,0);
  const glow=ctx.createRadialGradient(330,base,10,330,base,300);
  glow.addColorStop(0,'rgba(255,150,80,'+(0.12+0.12*grow).toFixed(3)+')');
  glow.addColorStop(1,'rgba(255,150,80,0)');
  ctx.fillStyle=glow; ctx.fillRect(0,0,VW,base+10);
  for(let i=-1;i<11;i++){
    const bx=i*64;
    const hh=(34+((l7FRand(i+5)*74)|0))*(0.55+0.45*grow);
    const bw=42+((l7FRand(i+9)*22)|0);
    P(ctx,bx,base-hh,bw,hh,'#0c1019');
    P(ctx,bx,base-hh,bw,2,'#1b2433');
    for(let wy=base-hh+8;wy<base-6;wy+=9){
      for(let wx=bx+5;wx<bx+bw-4;wx+=8){
        if(l7FRand(wx*0.21+wy*0.37+i)>0.72){
          ctx.globalAlpha=0.3+0.4*l7FRand(wx+wy); P(ctx,wx,wy,2,2,'#ffcf7a'); ctx.globalAlpha=1;
        }
      }
    }
  }
  // 中央大厦：高，亮，顶上一盏红航标
  const tx=300-px*0.4, th=92+34*grow;
  P(ctx,tx,base-th,34,th,'#101724'); P(ctx,tx+3,base-th+6,28,th-6,'#182234');
  for(let wy=base-th+12;wy<base-6;wy+=8) P(ctx,tx+5,wy,24,1,'#23324a');
  for(let wy=base-th+12;wy<base-6;wy+=8)
    for(let wx=tx+6;wx<tx+28;wx+=6) if(l7FRand(wx*0.5+wy)>0.42) P(ctx,wx,wy,2,3,'#ffd88a');
  P(ctx,tx+15,base-th-6,4,6,'#6a1a1a');
  ctx.globalAlpha=0.55+0.4*Math.sin(GAME.time*4);
  P(ctx,tx+16,base-th-8,2,2,'#ff3a2a'); ctx.globalAlpha=1;
  ctx.restore();
}
function l7DriveOutside(t,head){
  const sh=Math.round(150*head);
  ctx.save(); ctx.translate(sh,0);
  const sky=ctx.createLinearGradient(0,0,0,190);
  sky.addColorStop(0,'#05070f'); sky.addColorStop(0.62,'#101626'); sky.addColorStop(1,'#2a2230');
  ctx.fillStyle=sky; ctx.fillRect(-160,0,VW+320,190);
  l7DriveSkyline(-((t*26)%120),clamp(t/7,0,1));
  // 两侧掠过的楼
  const p0=(t*0.55)%1;
  for(let i=0;i<9;i++){
    const p=((i/9)+p0)%1;
    const yy=196+(VH-196)*Math.pow(p,1.7);
    const sc=0.3+p*1.25;
    for(const side of [-1,1]){
      const bx=330+side*(48+330*sc);
      const bw=52*sc, bh=150*sc;
      if(bx-bw< -80||bx+bw>VW+80) continue;
      P(ctx,Math.round(bx-bw),Math.round(yy-bh),Math.round(bw),Math.round(bh),i%2?'#0d1119':'#111520');
      for(let wy=yy-bh+10*sc;wy<yy-8*sc;wy+=13*sc)
        for(let wx=bx-bw+6*sc;wx<bx-6*sc;wx+=10*sc)
          if(l7FRand(i+wx+wy)>0.58){ ctx.globalAlpha=0.4; P(ctx,Math.round(wx),Math.round(wy),Math.max(1,Math.round(2*sc)),Math.max(1,Math.round(2*sc)),'#ffce7a'); ctx.globalAlpha=1; }
    }
  }
  // 路面
  P(ctx,-160,182,VW+320,180,'#0a0c11');
  ctx.fillStyle='#14161d';
  ctx.beginPath(); ctx.moveTo(330-54,182); ctx.lineTo(330+54,182); ctx.lineTo(VW+160,VH); ctx.lineTo(-160,VH); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#5f5a48'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(330-54,182); ctx.lineTo(-120,VH); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(330+54,182); ctx.lineTo(VW+120,VH); ctx.stroke();
  for(let i=0;i<10;i++){
    const p=((i*0.13+t*0.42)%1);
    const yy=182+(VH-182)*Math.pow(p,1.8);
    const w=2+10*p, h=4+26*p;
    ctx.globalAlpha=0.28+0.42*p;
    P(ctx,Math.round(330-w/2),Math.round(yy),Math.round(w),Math.round(h),'#c9c0a0');
    ctx.globalAlpha=1;
  }
  // 路边的死尸/废车，快速掠过
  for(let i=0;i<5;i++){
    const p=((i*0.23+t*0.5+0.11)%1);
    const yy=190+(VH-190)*Math.pow(p,1.7);
    const side=(i%2)?1:-1;
    const xx=330+side*(70+330*(0.3+p*1.2));
    if(xx<-40||xx>VW+40) continue;
    ctx.globalAlpha=0.55;
    P(ctx,Math.round(xx)-8,Math.round(yy)-4,16,4,'#1b1d22');
    P(ctx,Math.round(xx)-10,Math.round(yy)-6,6,3,'#24262b');
    ctx.globalAlpha=1;
  }
  // 路过的路灯
  for(let i=0;i<4;i++){
    const p=((i*0.34+t*0.55)%1);
    const yy=188+(VH-188)*Math.pow(p,1.7);
    const side=(i%2)?1:-1;
    const xx=330+side*(60+340*(0.25+p*1.2));
    const hh=40+70*p;
    P(ctx,Math.round(xx),Math.round(yy-hh),2,Math.round(hh),'#12141a');
    ctx.globalAlpha=0.5+0.3*p;
    P(ctx,Math.round(xx)-6,Math.round(yy-hh),13,3,'#ffdf9e'); ctx.globalAlpha=1;
  }
  ctx.restore();
}
function l7DrawPeteWheel(head){
  if(head<=0.01) return;
  const off=-250*(1-head);
  ctx.save(); ctx.translate(off,0); ctx.globalAlpha=Math.min(1,head*1.6);
  // 皮特的侧身（司机位在左边，侧脸朝着前面的路）
  P(ctx,30,152,106,108,'#7d684a'); P(ctx,32,154,100,104,'#8a7251');
  P(ctx,24,240,120,58,'#6d5a3f');                    // 大衣下摆
  P(ctx,118,168,10,44,'#7d684a');                    // 靠窗那条胳膊
  P(ctx,116,168,2,44,'#6d5a3f');
  // 安全带斜着压过胸口，把这块大衣切开
  ctx.fillStyle='#3d3427';
  ctx.beginPath(); ctx.moveTo(34,166); ctx.lineTo(48,160); ctx.lineTo(140,250); ctx.lineTo(126,256); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#544733';
  ctx.beginPath(); ctx.moveTo(37,166); ctx.lineTo(42,164); ctx.lineTo(133,252); ctx.lineTo(128,254); ctx.closePath(); ctx.fill();
  P(ctx,92,172,28,10,'#6a5636'); P(ctx,96,180,22,3,'#5f4d36');   // 领子
  P(ctx,88,166,18,10,'#c9a385');                     // 脖子
  // 头：后脑 → 额头（脸朝右）
  P(ctx,62,118,50,58,'#d8b89a');
  P(ctx,106,122,10,32,'#dcbf9f');
  P(ctx,56,110,58,14,'#e8e4dc');                     // 那一圈白发
  P(ctx,56,120,10,32,'#ded9d0');
  P(ctx,64,108,44,5,'#f2eee6');
  P(ctx,70,134,12,16,'#c9a385'); P(ctx,74,140,6,6,'#a9856c');    // 耳朵
  P(ctx,94,134,16,4,'#d8b89a');                      // 眉骨
  P(ctx,96,138,16,12,'#2a2f38'); P(ctx,99,140,10,8,'#a9c0cc');   // 镜片
  P(ctx,99,140,10,2,'#d8e6ee');
  P(ctx,70,138,26,2,'#2a2f38');                      // 镜腿
  P(ctx,114,144,8,8,'#dcbf9f'); P(ctx,118,150,5,4,'#c9a385');    // 鼻子
  P(ctx,90,152,26,6,'#e8e4dc');                      // 八字胡
  P(ctx,86,158,30,20,'#e8e4dc'); P(ctx,100,162,16,10,'#f2eee6'); // 白胡子
  P(ctx,110,152,7,4,'#f2eee6');
  // 方向盘
  ctx.strokeStyle='#1b1c21'; ctx.lineWidth=11;
  ctx.beginPath(); ctx.arc(200,300,58,Math.PI*1.02,Math.PI*1.98); ctx.stroke();
  ctx.strokeStyle='#2a2c33'; ctx.lineWidth=7;
  ctx.beginPath(); ctx.arc(200,300,58,Math.PI*1.05,Math.PI*1.95); ctx.stroke();
  ctx.strokeStyle='#3a3d45'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(200,300,58,Math.PI*1.1,Math.PI*1.9); ctx.stroke();
  P(ctx,196,246,7,34,'#24262c'); P(ctx,196,320,7,22,'#24262c');
  P(ctx,148,296,46,7,'#24262c'); P(ctx,206,296,46,7,'#24262c');
  // 两只手：十点 / 四点
  P(ctx,146,262,24,17,'#d8b89a'); P(ctx,150,258,7,5,'#d8b89a'); P(ctx,158,256,6,5,'#d8b89a');
  P(ctx,236,282,24,17,'#d8b89a'); P(ctx,240,278,6,5,'#d8b89a'); P(ctx,248,278,6,5,'#d8b89a');
  P(ctx,138,266,14,10,'#6d5a3f'); P(ctx,250,286,14,10,'#6d5a3f');
  // 仪表盘
  P(ctx,0,330,VW+200,30,'#0f1014');
  P(ctx,70,322,90,10,'#1a2029'); P(ctx,78,324,74,6,'#27384a');
  ctx.globalAlpha=0.5; P(ctx,84,326,18,2,'#6fd8b0'); P(ctx,110,326,30,2,'#6fd8b0'); ctx.globalAlpha=1;
  ctx.restore();
  ctx.globalAlpha=1;
}
function l7DrawFollowDrive(){
  const B=L7S, t=B.st, head=clamp(B.followHead,0,1);
  ctx.fillStyle='#05070d'; ctx.fillRect(0,0,VW,VH);
  l7DriveOutside(t,head);
  // 引擎盖
  const hg=ctx.createLinearGradient(0,286,0,360);
  hg.addColorStop(0,'#7d1119'); hg.addColorStop(0.4,'#b5222f'); hg.addColorStop(1,'#8c1620');
  ctx.fillStyle=hg;
  ctx.beginPath();
  ctx.moveTo(104,288); ctx.lineTo(536,288); ctx.lineTo(620,VH); ctx.lineTo(20,VH); ctx.closePath(); ctx.fill();
  P(ctx,104,286,432,4,'#d23a44');
  // 两条赛车条纹压在车头中线上，越近越宽
  ctx.fillStyle='#e8e4dc';
  ctx.beginPath(); ctx.moveTo(303,290); ctx.lineTo(325,290); ctx.lineTo(319,360); ctx.lineTo(291,360); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(331,290); ctx.lineTo(336,290); ctx.lineTo(338,360); ctx.lineTo(331,360); ctx.closePath(); ctx.fill();
  P(ctx,104,288,432,2,'#f0a0a8');
  P(ctx,20,356,600,4,'#5a0c12');
  // 仪表台
  P(ctx,0,332,VW,28,'#0d0e12');
  P(ctx,0,332,VW,2,'#24262d');
  P(ctx,0,332,60,28,'#15171c'); P(ctx,VW-60,332,60,28,'#15171c');
  // 司机那一侧（转头才滑进来）
  l7DrawPeteWheel(head);
  // 挡风框 / A 柱 / 后视镜
  P(ctx,0,0,VW,22,'#0a0b0f');
  P(ctx,0,0,26,VH,'#0a0b0f'); P(ctx,VW-26,0,26,VH,'#0a0b0f');
  ctx.fillStyle='#0a0b0f';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(76,0); ctx.lineTo(0,250); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(VW,0); ctx.lineTo(VW-76,0); ctx.lineTo(VW,250); ctx.closePath(); ctx.fill();
  P(ctx,272,14,96,20,'#0c0d11'); P(ctx,277,17,86,14,'#202833');
  P(ctx,280,19,80,10,'#0c121a');
  ctx.globalAlpha=0.5; P(ctx,282,22,10,5,'#3a4a5a'); ctx.globalAlpha=1;
  // 车速表
  P(ctx,60,338,54,18,'#101318');
  ctx.strokeStyle='#2c3a48'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(87,348,14,Math.PI*1.1,Math.PI*1.9); ctx.stroke();
  ctx.strokeStyle='#c86a4a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(87,348); ctx.lineTo(97,341); ctx.stroke();
  // 副驾气囊盖上的铭牌
  ctx.globalAlpha=0.4; ctx.font='6px '+FONT; ctx.fillStyle='#8fb0c8'; ctx.textAlign='center';
  ctx.fillText('MUSTANG',596,352);
  ctx.textAlign='left'; ctx.globalAlpha=1;
  // 转头时把前方压暗一点，瞳孔里的注意力在驾驶位
  if(head>0.01){ ctx.globalAlpha=0.18*head; ctx.fillStyle='#05070d'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1; }
  drawVignette();
}
/* ---------- 车越开越远：街道远景 ---------- */
function l7DrawFollowZoomScene(t){
  const sky=ctx.createLinearGradient(0,0,0,190);
  sky.addColorStop(0,'#04060d'); sky.addColorStop(0.55,'#0c1220'); sky.addColorStop(1,'#241d2b');
  ctx.fillStyle=sky; ctx.fillRect(0,0,VW,VH);
  l7DriveSkyline(-t*10,0.85);
  // 街两侧的建筑（透视）
  for(let i=5;i>=0;i--){
    const p=i/6;
    const yy=168+(VH-168)*Math.pow(p,1.6);
    const sc=0.25+p*1.1;
    for(const side of [-1,1]){
      const bx=330+side*(46+300*sc);
      const bw=80*sc, bh=170*sc;
      P(ctx,Math.round(bx-bw),Math.round(yy-bh),Math.round(bw),Math.round(bh),i%2?'#0b0e15':'#0e121b');
      for(let wy=yy-bh+12*sc;wy<yy-10*sc;wy+=16*sc)
        for(let wx=bx-bw+8*sc;wx<bx-8*sc;wx+=13*sc)
          if(l7FRand(i+wx*0.1+wy*0.2)>0.6){ ctx.globalAlpha=0.35; P(ctx,Math.round(wx),Math.round(wy),Math.max(1,Math.round(2*sc)),Math.max(1,Math.round(2*sc)),'#ffd27a'); ctx.globalAlpha=1; }
    }
  }
  // 路面
  ctx.fillStyle='#111319';
  ctx.beginPath(); ctx.moveTo(306,166); ctx.lineTo(354,166); ctx.lineTo(600,VH); ctx.lineTo(40,VH); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#57523f'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(306,166); ctx.lineTo(40,VH); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(354,166); ctx.lineTo(600,VH); ctx.stroke();
  for(let i=0;i<8;i++){
    const p=(i/8+t*0.06)%1;
    const yy=166+(VH-166)*Math.pow(p,1.7);
    P(ctx,Math.round(330-1-6*p),Math.round(yy),Math.round(2+10*p),Math.round(4+22*p),'#b9b092');
  }
  // 路边的灯
  for(let i=0;i<4;i++){
    const p=i/4, yy=170+(VH-170)*Math.pow(p,1.6), sc=0.3+p*1.1;
    for(const side of [-1,1]){
      const xx=330+side*(40+330*sc);
      P(ctx,Math.round(xx),Math.round(yy-90*sc),Math.max(1,Math.round(3*sc)),Math.round(90*sc),'#0e1016');
      ctx.globalAlpha=0.5; P(ctx,Math.round(xx)-3,Math.round(yy-92*sc),Math.max(2,Math.round(8*sc)),Math.max(1,Math.round(3*sc)),'#ffdf9e'); ctx.globalAlpha=1;
    }
  }
  // 野马：越开越远、越小
  const k=clamp(t/6.2,0,1), e=l7Ease(k);
  const cy=lerp(300,176,e), sc=lerp(1,0.1,e);
  ctx.save(); ctx.translate(330,cy); ctx.scale(sc,sc);
  ctx.globalAlpha=0.4; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(0,10,52,16,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  P(ctx,-44,-26,88,44,'#a91f2b'); P(ctx,-40,-28,80,8,'#c02633');
  P(ctx,-30,-20,60,6,'#0e151e'); P(ctx,-32,10,64,10,'#7d1119');
  P(ctx,-36,18,12,5,'#ff3a2a'); P(ctx,24,18,12,5,'#ff3a2a');
  P(ctx,-14,-28,4,44,'#e8e4dc'); P(ctx,6,-28,2,44,'#e8e4dc');
  P(ctx,-1,4,8,6,'#cfd4dc');
  ctx.restore();
  // 尾灯的余晖
  ctx.globalAlpha=0.4*(1-e); ctx.fillStyle='#ff3a2a';
  ctx.beginPath(); ctx.ellipse(330,cy+14*sc,30*sc,9*sc,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  // 前景的剪影
  P(ctx,0,VH-46,VW,46,'#0b0c10');
  P(ctx,30,VH-120,8,80,'#0a0b0e'); P(ctx,22,VH-124,24,6,'#0a0b0e');
  ctx.globalAlpha=0.45; ctx.fillStyle='#000';
  ctx.beginPath(); ctx.ellipse(560,VH-18,50,8,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  ctx.globalAlpha=0.16; ctx.fillStyle='#050812'; ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  drawVignette();
}
function l7DrawFollowZoom(){ l7DrawFollowZoomScene(L7S.st); }
function l7DrawFollowEndBg(){ l7DrawFollowZoomScene(4.2); }
function l7DrawFollow(){
  const B=L7S;
  if(B.stage==='follow'){ l7DrawFollowWalk(); l7FollowHud(); return; }
  if(B.stage==='followtalk'){ l7DrawFollowTalk(); return; }
  if(B.stage==='followhop'){ l7DrawFollowHop(); l7CineUI(); return; }
  if(B.stage==='followyard'){ l7DrawFollowYard(); l7CineUI(); return; }
  if(B.stage==='followdrive'){ l7DrawFollowDrive(); l7CineUI(); return; }
  if(B.stage==='followzoom'){ l7DrawFollowZoom(); l7CineUI(); return; }
}
function l7CineDraw(){
  const B=L7S;
  if(!B.cine) return;
  if(B.stage.indexOf('follow')===0){ l7DrawFollow(); return; }
  if(B.stage==='closeup'){ l7DrawCloseup(); l7CineUI(); return; }
  // 磨刀特写：不画跳过按钮，否则左键点在第一人称画面上会把整段剧情推进掉
  if(B.stage==='grind'){ l7DrawGrind(); return; }
  if(B.stage==='lock'){ l7LockDraw(); return; }   // 密码锁也是整屏自己画，世界和跳过键都不进画
  /* 门后那间房三拍：也是整屏第一人称，跳过键留着——但这几段对白只跳一组，不整段飞走 */
  if(B.stage==='roomin'){ l7DrawRoomScene('in'); l7CineUI(); if(B.talk) l7TalkBox(); return; }
  if(B.stage==='roombreak'){ l7DrawRoomScene('break'); l7CineUI(); if(B.talk) l7TalkBox(); return; }
  if(B.stage==='roomend'){ l7DrawRoomEnd(); l7CineUI(); if(B.talk) l7TalkBox(); return; }
  if(B.stage==='phone'){ l7DrawPhone(); l7CineUI(); if(B.talk) l7TalkBox(); return; }
  if(B.stage==='balc'){ l7DrawBalc(); l7CineUI(); if(B.talk) l7TalkBox(); return; }
  if(B.stage==='sun'){ l7DrawSunset(); l7CineUI(); return; }
  if(B.stage==='photo'){ l7DrawPhoto(); l7CineUI(); return; }
  if(B.stage==='glass'){ l7DrawGlass(); l7CineUI(); return; }
  worldRender();
  drawVignette();
  drawFog();
  ctx.save();                                  // 贴墙的活人：栏杆/爬梯/窗口的老人，跟着镜头走
  ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
  l7DrawOver();
  ctx.restore();
  l7DrawDust();
  if(B.stage==='fridge') l7FridgeStink();
  if(B.sunT>0.01) l7SunsetWash();              // 傍晚的光一寸寸漫进屋子
  l7CineUI();
  if(B.talk) l7TalkBox();
  if(B.flash>0.01){
    ctx.globalAlpha=Math.min(1,B.flash); ctx.fillStyle='#fff6e0';
    ctx.fillRect(0,0,VW,VH); ctx.globalAlpha=1;
  }
  if(B.stage==='knife'){
    const a=clamp((B.st-0.5)/0.6,0,1)*clamp((L7_KNIFE_END-B.st)/0.45,0,1);
    if(a>0){
      ctx.globalAlpha=a*0.9; ctx.font='11px '+FONT; ctx.fillStyle='#d8cfb4'; ctx.textAlign='center';
      ctx.fillText('墙上挂着把柴刀，刀刃锈成暗红。',VW/2,VH-40);
      ctx.textAlign='left'; ctx.globalAlpha=1;
    }
  }
  if(B.stage==='out'){
    ctx.globalAlpha=0.85*Math.min(1,B.outT/0.8);
    ctx.font='bold 15px '+FONT; ctx.fillStyle='#ffe27a'; ctx.textAlign='center';
    ctx.fillText('下 一 步 · 磨 那 把 柴 刀',VW/2,74);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}

/* ==================== HUD / 氛围 ==================== */
function l7Hud(){
  const B=L7S;
  if(B.cine||B.followFin) return;
  if(B.fight){
    ctx.globalAlpha=0.46; ctx.font='8px '+FONT; ctx.fillStyle='#cfe0f2';
    ctx.fillText('街对面 · 杀回皮特家 · 19:20',44,24);
    ctx.globalAlpha=0.85; ctx.font='bold 9px '+FONT; ctx.fillStyle='#e8dcc0';
    ctx.fillText('砍倒 '+B.fightKills+' 只'+(B.fightRetry?' · 重来 '+B.fightRetry+' 次':''),44,40);
    ctx.globalAlpha=1;
    /* 盾 / 鞋 两个小图标：亮着就是身上正带着 */
    if(ART.sugar){ ctx.globalAlpha=player.shield?0.95:0.25; ctx.drawImage(ART.sugar,VW-40,16); ctx.globalAlpha=1; }
    if(ART.shoe){ ctx.globalAlpha=player.shoeT>0?0.95:0.25; ctx.drawImage(ART.shoe,VW-40,40); ctx.globalAlpha=1; }
    if(player.shoeT>0){
      ctx.globalAlpha=0.7; ctx.fillStyle='#57d6c9';
      ctx.fillRect(VW-40,58,Math.round(24*clamp(player.shoeT/8,0,1)),2); ctx.globalAlpha=1;
    }
    if(!B.talk){
      ctx.font='bold 11px '+FONT; ctx.textAlign='center';
      ctx.globalAlpha=B.nearPete?0.95:0.5+0.2*Math.sin(GAME.time*3.2);
      ctx.fillStyle=B.nearPete?'#ffe27a':'#cfc8b4';
      ctx.fillText(B.nearPete?'按 E · 冲进皮特家'
        :'左键挥砍 · 按住右键蓄力松开扇形砍 · 往北回皮特家',VW/2,VH-20);
      ctx.textAlign='left'; ctx.globalAlpha=1;
    }
    return;
  }
  if(B.zone==='tb'){
    ctx.globalAlpha=0.46; ctx.font='8px '+FONT; ctx.fillStyle='#cfe0f2';
    ctx.fillText(B.tb2?'街对面 · 二楼 · 19:08':'街对面 · 一楼 · 19:04',44,24);
    ctx.globalAlpha=1;
    if(!B.talk&&B.free){
      ctx.font='bold 11px '+FONT; ctx.textAlign='center';
      ctx.globalAlpha=B.nearProp?0.95:0.42+0.22*Math.sin(GAME.time*3.2);
      ctx.fillStyle=B.nearProp?'#ffe27a':'#cfc8b4';
      ctx.fillText(B.nearProp?B.nearProp.hint
        :(B.tb2?'梯口在南墙根 · 下楼 «':(B.tbUp2?'哪里来的味道？ · 厨房那头':'往北走是梯脚 · 上楼 »')),VW/2,VH-20);
      ctx.textAlign='left';
    }
    ctx.globalAlpha=1;
    return;
  }
  if(B.night){
    ctx.globalAlpha=0.46; ctx.font='8px '+FONT; ctx.fillStyle='#cfe0f2';
    ctx.fillText('夜 · C 城东侧 · 18:56',44,24);
    ctx.globalAlpha=1;
    /* 头顶那道“危险”条：只有被扫到的时候才亮，别一直在 */
    if(B.snHeat>0.02){
      const w=110, x=(VW-w)/2, y=26;
      ctx.globalAlpha=0.5; ctx.fillStyle='#141519'; ctx.fillRect(x-2,y-2,w+4,7);
      ctx.globalAlpha=0.9; ctx.fillStyle='#1c1e24'; ctx.fillRect(x,y,w,3);
      ctx.fillStyle=B.snHeat>0.7?'#ff6a4a':'#ffc25a';
      ctx.fillRect(x,y,Math.round(w*clamp(B.snHeat,0,1)),3);
      ctx.globalAlpha=1;
    }
    if(!B.talk){
      ctx.font='bold 11px '+FONT; ctx.textAlign='center';
      ctx.globalAlpha=B.nearTb?0.95:0.42+0.2*Math.sin(GAME.time*3.2);
      ctx.fillStyle=B.nearTb?'#ffe27a':'#cfc8b4';
      ctx.fillText(B.nearTb?'按 E · 皮特在翻口袋':'按住 Shift 静步 · 绕开地上那道光　往南 »',VW/2,VH-20);
      ctx.textAlign='left'; ctx.globalAlpha=1;
    }
    ctx.globalAlpha=1;
    return;
  }
  if(B.zone==='house'){
    const up=l7On2F();                       // 两层楼都能走了，标牌和提示得跟着人所在的那层
    ctx.globalAlpha=0.42; ctx.font='8px '+FONT; ctx.fillStyle='#e8dcc0';
    ctx.fillText('皮特家 · '+(up?'二楼':'一楼')+' · '+(B.roomFin?'19:31':B.roomFree?'19:29':B.ret?'19:26':'06:52'),44,24);
    ctx.globalAlpha=1;
    /* 门开了以后这一小段只干一件事：去东边卧室把枪拿回来 */
    if(B.roomFree){
      if(!B.talk&&GAME.state==='PLAY'){
        ctx.font='bold 11px '+FONT; ctx.textAlign='center';
        ctx.globalAlpha=B.nearPistol?0.95:0.42+0.22*Math.sin(GAME.time*3.2);
        ctx.fillStyle=B.nearPistol?'#ffe27a':'#cfc8b4';
        ctx.fillText(B.nearPistol?'按 E · 拿起手枪'
          :B.pistol?'枪在手上 · 回那间锁着的房间 »'
          :'皮特的卧室在走廊东头 · 枪压在柜面上 »',VW/2,VH-20);
        ctx.textAlign='left';
      }
      ctx.globalAlpha=1;
      return;
    }
    if(!B.talk){                            // 正说着话就别再催他按 E
      ctx.font='bold 11px '+FONT; ctx.textAlign='center';
      const near=B.ret?(B.nearLock&&B.retPh==='lock')||B.nearProp
                       :B.nearLock||B.nearKnife||B.nearProp;
      ctx.globalAlpha=near?0.95:0.42+0.22*Math.sin(GAME.time*3.2);
      ctx.fillStyle=near?'#ffe27a':'#cfc8b4';
      ctx.fillText(B.ret
                  ?(B.nearLock&&B.retPh==='lock'?'按 E · 看看那把锁'
                   :B.nearProp?B.nearProp.hint
                   :B.retPh==='lock'?'那扇锁着的门 · 走廊西头 »':'上楼看看 · 楼梯在东边 »')
                  :B.nearLock?'按 E · 拧一下那把锁'
                  :B.nearKnife?'按 E · 取下那把柴刀'
                  :B.nearProp?B.nearProp.hint
                  :(up?'那把柴刀在一楼东墙 · 下楼 »':'柴刀挂在东墙上　往右走 »'),VW/2,VH-20);
      ctx.textAlign='left';
    }
    ctx.globalAlpha=1;
    return;
  }
  ctx.globalAlpha=0.42; ctx.font='8px '+FONT; ctx.fillStyle='#e8dcc0';
  ctx.fillText('C 城 · 东段 · 06:40',44,24);
  ctx.globalAlpha=1;
  /* 潜行读数：按住 Shift 它们一个个忘掉他；一放开，最近的那几只又转过头来 */
  if(!B.talk){
    let txt,col,al;
    if(B.cap){ txt='被咬住了'; col='#ff8a72'; al=0.95; }
    else if(player.sneak){
      col='#8fc8d8'; al=0.85;
      txt=B.chase>0?('静步 · 还有 '+B.chase+' 只认得你'):'静步 · 它们丢你了';
    }else{ txt='Shift · 放轻脚步'; col='#ffe27a'; al=0.5+0.22*Math.sin(GAME.time*3.4); }
    ctx.font='bold 9px '+FONT; ctx.textAlign='left';
    ctx.globalAlpha=al; ctx.fillStyle=col; ctx.fillText(txt,44,40);
    /* 两处路口的格子：亮了就是已经记下来，被咬就回到那儿 */
    for(let i=1;i<L7_CHK.length;i++){
      const on=B.chk>=i;
      ctx.globalAlpha=on?0.8:0.3; ctx.fillStyle=on?'#8fc8d8':'#cfc8b4';
      ctx.fillRect(44+(i-1)*9,46,6,3);
    }
    ctx.globalAlpha=1;
  }
  if(player.x<L7_CX-30){
    const a=0.4+0.25*Math.sin(GAME.time*3);
    ctx.globalAlpha=a; ctx.fillStyle='#ffe27a'; ctx.font='bold 12px '+FONT;
    ctx.textAlign='right'; ctx.fillText('往东 »',VW-24,VH-22);
    ctx.textAlign='left'; ctx.globalAlpha=1;
  }
}
function l7Overlay(){
  const B=L7S;
  if(B.cine) return;
  /* 结局那一帧：世界那一层还是屋里，结算面板底下得换成车开远的长街 */
  if(B.followFin){ l7DrawFollowEndBg(); return; }
  for(const p of B.parts){
    const k=1-p.t/p.life;
    ctx.globalAlpha=k*(p.a||0.24);
    ctx.fillStyle=p.col;
    ctx.fillRect(Math.round(p.x),Math.round(p.y),p.size,p.size);
  }
  ctx.globalAlpha=1;
  /* 街中段那两处路口：沥青上留一道朝东的粉笔记号，走过就变成冷的亮色——
     被咬回到这儿时，他得一眼认出「就是这儿」 */
  if(B.zone==='street'&&!B.night&&!B.fight){
    ctx.save(); ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
    for(let i=1;i<L7_CHK.length;i++){
      const c=L7_CHK[i], on=B.chk>=i;
      if(c.x<cam.x-40||c.x>cam.x+VW+40||c.y<cam.y-40||c.y>cam.y+VH+40) continue;
      ctx.globalAlpha=on?0.62:(0.26+0.08*Math.sin(B.t*2.2+i));
      ctx.fillStyle=on?'#8fc8d8':'#d8d0b4';
      for(let k=0;k<2;k++){                       // 两个「>」叠着，往东指
        const ox=c.x-4+k*7, oy=c.y+20;
        for(let j=0;j<4;j++){ ctx.fillRect(ox+j,oy-3+j,1,1); ctx.fillRect(ox+j,oy+3-j,1,1); }
      }
    }
    ctx.restore(); ctx.globalAlpha=1;
  }
  // 屋里/夜里的街/对面那屋这一截是 PLAY 状态：贴墙的活人、刀、按 E 的浮标都补在这一层（worldRender 已经 restore 过）
  // 结算那帧也走这里——面板压在旋梯上，得靠 l7TbOver 把钉在二楼口的维特画出来
  if(B.fight){
    ctx.save(); ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
    l7DrawOver();                // 手里那把砍刀
    l7FightDraw();               // 道具 / 蓄力 / 弧光 / 警示
    ctx.restore();
    if(B.talk) l7TalkBox();
  }
  if(B.zone==='house'||B.zone==='tb'||B.night){
    ctx.save(); ctx.translate(-Math.round(cam.x),-Math.round(cam.y));
    l7DrawOver();
    ctx.restore();
    if(B.talk) l7TalkBox();       // 站着不动也能插一段话：过场之外没人画那个对话框
  }
}
function l7ExtraLight(dg){
  const hole=(x,y,r,a)=>{
    const sx=x-cam.x, sy=y-cam.y;
    if(sx<-r||sx>VW+r||sy<-r||sy>VH+r) return;
    const g=dg.createRadialGradient(sx,sy,r*0.16,sx,sy,r);
    g.addColorStop(0,'rgba(0,0,0,'+a+')'); g.addColorStop(1,'rgba(0,0,0,0)');
    dg.fillStyle=g; dg.fillRect(sx-r,sy-r,r*2,r*2);
  };
  if(L7S.zone==='house'){
    hole((L7_WININ.tx+1)*32,(L7_2F.y0+2)*32,190,0.8);
    hole((L7_TABLE.tx+1)*32+22,(L7_TABLE.ty)*32,210,0.85);
    hole(30*32,31*32,150,0.6);
    hole(L7_MACH.tx*32,L7_MACH.ty*32,90,0.5);
    if(L7S.roomOpen){                                  // 门开了才亮：椅子边那盏小灯是屋里唯一的光
      hole(L7_ROOM_LAMP.x,L7_ROOM_LAMP.y,168,0.92);
      hole(L7_ROOM_LAMP.x+8,L7_ROOM_LAMP.y+44,108,0.42);
    }
    return;
  }
  /* 对面这屋只有一盏落地灯是活的：灯下一团暖黄，门开多少就漏多少冷蓝，
     车库那边从门缝底下渗出一点——剩下的黑暗靠维特自己那点光撑着 */
  if(L7S.zone==='tb'){
    const lp=L7S.tb2?L7_TB2LAMP:L7_TBLAMP;
    hole(lp.x+10,lp.y+14,176,0.9);
    hole(lp.x+10,lp.y+58,110,0.4);
    hole(player.x,player.y-20,132,0.5);
    const k=clamp(L7S.tbIn||0,0,1);
    if(k>0.02){
      hole(L7_TBDOOR.x+24,L7_TBDOOR.y+22,120,0.62*k);              // 门洞外面那截夜街
      hole(L7_TBDOOR.x+24,L7_TBDOOR.y-46,104,0.42*k);               // 漏进门里的那一小条地砖
      if(L7S.tb2) hole(L7_TB2HOLE.x+64,L7_TB2HOLE.y+28,84,0.3*k);   // 顺着旋梯爬上来的那点光
    }
    const gg=clamp(L7S.tbGar||0,0,1);
    if(gg>0.02){
      hole(L7_TBGAR.x+32,L7_TBGAR.y+8,132,0.5*gg);
      hole(L7_TBGAR.x+32,L7_TBGAR.y+96,96,0.3*gg);   // 车库那盏：北墙门一开，光落在厨房的石板上
    }
    return;
  }
  hole(L7_BALC.x,L7_BALC.y-24,150,0.5);
  hole(L7_WIN.x,L7_WIN.y-14,120,0.55);
  for(const l of [[6,32],[19,32],[29,32],[49,32],[63,32],[76,32],[88,32]]) hole(l[0]*32+8,l[1]*32-60,86,0.32);
  /* 夜里这一截：路灯全亮，门口那盏给个亮圈，对面那家的门也亮着 —— 黑暗压到 0.62，
     不 punch 出这几孔就看不见地上的扇形了 */
  if(L7S.night){
    hole(player.x,player.y-20,118,0.62);
    for(const l of [[6,32],[19,32],[29,32],[49,32],[63,32],[76,32],[88,32]]) hole(l[0]*32+8,l[1]*32-56,124,0.92);
    for(const z of L7S.zoms) hole(z.x,z.y-16,52,0.55);
    hole(L7_TB_LAMP.x,L7_TB_LAMP.y,116,0.9);                 // 门廊那盏灯
    hole(L7_FRONT.x,L7_FRONT.y-18,96,0.7);
    if(L7S.tbOpen>0.02){                                      // 门一开，屋里那盏比路灯亮
      const k=clamp(L7S.tbOpen,0,1);
      hole(L7_TBH.x+24,L7_TBH.y+20,132,0.95*k);
      hole(L7_TBH.x+24,L7_TBH.y-64,150,0.55*k);
    }
  }
}
function l7PlayerExtra(p){
  const B=L7S;
  if(!p.carrying||!ART.l5||!ART.l5.cooler) return;
  // 放下那一下：箱子从胸口压到地砖上，两只手最后才撒开
  if(B.zone==='house'&&B.stage==='set'){
    const k=l7Ease(clamp(B.setT/L7_SET_DROP,0,1));
    const cx=Math.round(lerp(p.x-24,L7_CASE.x-14,k));
    const cy=Math.round(lerp(p.y-33,L7_CASE.y-22,k)+Math.sin(k*Math.PI)*2);
    ctx.drawImage(ART.l5.cooler,cx,cy);
    l7Arm(p.x-12,p.y-27,cx+4,cy+9);
    l7Arm(p.x+8,p.y-27,cx+23,cy+9);
    return;
  }
  let ox=0, oy=0;
  if(p.dir===2) ox=-10; else if(p.dir===3) ox=10; else if(p.dir===1) oy=-5;
  P(ctx,p.x-14+ox,p.y-26+oy,7,10,'#3b3a40');
  P(ctx,p.x+7+ox,p.y-26+oy,7,10,'#3b3a40');
  ctx.drawImage(ART.l5.cooler,p.x-14+ox,p.y-33+oy);
  P(ctx,p.x-15+ox,p.y-16+oy,4,3,'#d8a88a');
  P(ctx,p.x+11+ox,p.y-16+oy,4,3,'#d8a88a');
}
function l7ResultStats(win){
  const B=L7S;
  // 结算面板只有六行的位置（第七行起就压到按钮了）
  return [
    '一路走到皮特家　'+fmtTime(Math.round(GAME.elapsed))+' · 约 '+Math.round(B.walked/32)+' 米',
    '被丧尸挤开　×'+(B.pushes|0)+' 次 · 最近 '+
      (B.minD<9999?Math.round(B.minD/16)+' 分米':'没被追上过'),
    '吃掉的菜　'+B.bites+' / 5',
    '磨好的刀刃　'+L7G.win+' / '+L7_GRIND.length+(L7G.fail?' · 废掉 '+L7G.fail+' 段':''),
    win?(B.grindWin?'柴刀　磨出了一线白光':'柴刀　还挂在墙上'):'柴刀还在墙上挂着，锈得发暗',
    win?(B.roomFin?'砍倒 '+B.fightKills+' 只丧尸 · 门后是皮特和他的爱人'
                  :'砍倒 '+B.fightKills+' 只丧尸 · 推开了那扇锁着的门'):'被堵在街上，没能冲回去',
  ];
}

/* ==================== 主菜单里的维特（抱着血清箱站在皮特家门口） ==================== */
function l7MenuChar(sx,sy,pose,bob){
  const d=['down','up','left','right'][pose.dir]||'down';
  const spr=ART.player[d][pose.walking?bob:4];
  const sway=Math.sin(menuT*1.6)*0.8;
  if(spr) ctx.drawImage(spr,Math.round(sx-16),Math.round(sy-48+sway));
  if(!ART.l5||!ART.l5.cooler) return;
  const ox=pose.dir===2?-10:pose.dir===3?10:0;
  const oy=pose.dir===1?-5:0;
  P(ctx,sx-14+ox,sy-26+oy+sway,7,10,'#3b3a40');
  P(ctx,sx+7+ox,sy-26+oy+sway,7,10,'#3b3a40');
  ctx.drawImage(ART.l5.cooler,Math.round(sx-14+ox),Math.round(sy-33+oy+sway));
  P(ctx,sx-15+ox,sy-16+oy+sway,4,3,'#d8a88a');
  P(ctx,sx+11+ox,sy-16+oy+sway,4,3,'#d8a88a');
}

/* ==================== 关卡表 ==================== */
function makePeteLevel(){
  return {
    id:'pete', name:'皮特家',
    hint:'日出后的东段。丧尸从四面八方冒出来，把你堵在皮特家门口——二楼阳台上的老人朝你喊话。',
    time:999999, objective:'story',
    rain:[0,1,1],
    solid:L7SOLID,
    noDyson:true, noCrosshair:true, hideItemsHud:true, hideTimer:true,
    buildArt:l7BuildArt,
    buildMap:l7BuildMap,
    tileDraw:l7TileDraw, tileCol:l7TileCol,
    decal:l7Decal,
    underWorld:l7UnderWorld,
    extraLight:l7ExtraLight,
    lightRadius:()=>L7S.ret?210:L7S.fight?250:L7S.zone==='tb'?190:L7S.zone==='house'?(L7S.stage==='mach'?170:300):(L7S.night?168:340),
    darkAlpha:()=>L7S.ret?0.40:L7S.fight?0.42:L7S.zone==='tb'?0.50:L7S.zone==='house'?(L7S.stage==='mach'?0.34:0.06):(L7S.night?0.62:0.10),
    camBiasY:-40,
    overlay:l7Overlay,
    hud:l7Hud,
    items:[],
    props:l7Props,
    reset:l7Reset,
    events:[
      {t:1.0,run:()=>{ thinkSay('血清得赶在天亮透之前送到中央大厦。',3.6); }},
      {t:4.2,run:()=>{ thinkSay('（按住 Shift 放轻脚步）别让它们发现我。',3.8); }},
      {t:9.0,run:()=>{ thinkSay('前面那栋房子的阳台上……有人在？',3.2); }},
    ],
    update:l7Update,
    entities:l7Entities,
    drawEntity:l7DrawEntity,
    drawProp:l7DrawProp,
    drawStruct:l7DrawStruct,
    drawPlayerExtra:l7PlayerExtra,
    dangerDist:l7Nearest,
    goalDone:()=>false,
    cineUpdate:l7CineUpdate,
    cineDraw:l7CineDraw,
    cineAdvance:l7CineAdvance,
    cineSkip:l7CineSkip,
    talkAdvance:l7TalkInput,
    winMsg:'到了皮特家',
    startMsg:'往东走',
    resultStats:l7ResultStats,
    resultTitleWin:'门 开 了',
    resultTitleFail:'爬 进 了 二 楼',
    menu:{cx:43*32,cy:30*32+14,patrol:[
      {x:41*32,y:34*32+16,p:2.2},{x:44*32+16,y:35*32,p:2.9},
    ]},
    menuChar:l7MenuChar,
    dysonSpawn:()=>({x:500,y:200}),
    dysonSpeed:()=>0,
    introQuick:true,
    hintText:'按住 Shift 放轻脚步 · 它们就会丢了你 · 扎进人堆就是一口，退回上一个路口',
    hintExit:{x:-9999,y:-9999},
    introDoor:{x:-9999,y:-9999},
    tutTitle:'东 段 · 爬 梯',
    tut:[
      '目标：抱着血清箱，往街道东头走',
      '这一关没有戴森，也没有血条——但贴进人堆就是一口',
      '按住 Shift 放轻脚步：它们就认不出你；撒开腿跑会被追上',
      '街上两处路口走过就记住，被抓了从这儿重走，剧情不重播',
      '它们越挤越多时，别回头：前面是那扇门，北边是那条后巷',
      '进了屋皮特会让你磨那把柴刀：按住鼠标左键，压在亮着的那截刀上来回磨',
      'WASD 移动 · 空格 / 点击推进对话 · Esc 暂停 · 右上「跳过本段」只跳当前这一组剧情',
    ],
    story:{
      failTitle:'', fail:'', timeoutTitle:'', timeout:'', eatenTitle:'', eaten:'',
      win:'锁开了。门缝里是铁链拖过地面的声音，还有一个女人压着嗓子的哭声。维特握紧了柴刀。',
    },
  };
}


