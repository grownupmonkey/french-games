/* ===== La nouvelle coloc: art. Rooms are 240x135 (drawn at 2x on the stage); posts and week scenes are 96x72 photos (painter from photos-art.js).
   Scenes receive (g, A, t, V): A = the applicant's avatar sheet, V = this game's variants. ===== */
const RW=240,RH=135;
const I_=()=>AV.ines||(AV.ines=compose(INES)),M_=()=>AV.me||(AV.me=compose(look));
/* adult on a 2x room canvas: same helper as photos (AD) */
function roomBase(g,wall='#e8d6c0',wall2='#dcc8ae',floor='#b98a5e',floor2='#a47650'){R_(g,0,0,RW,62,wall);for(let x=0;x<RW;x+=12)R_(g,x,0,1,62,wall2);
  const sh=g.createLinearGradient(0,0,0,62);sh.addColorStop(0,'rgba(255,255,255,.12)');sh.addColorStop(1,'rgba(0,0,0,.06)');g.fillStyle=sh;g.fillRect(0,0,RW,62);
  R_(g,0,0,RW,6,shade(wall,-.3));R_(g,0,58,RW,4,'#8a6a4a');R_(g,0,58,RW,1,'#a8865e');R_(g,0,62,RW,RH-62,floor);
  for(let y=68,r=0;y<RH;y+=7,r++){R_(g,0,y,RW,1,floor2);for(let x=(r%2)*18;x<RW;x+=36)R_(g,x,y-6,1,6,floor2);}DITH(g,0,62,RW,3,'rgba(0,0,0,.14)');}
let ZONES={};
const IP=(g,k,cx,by,sh=1,z)=>{const i=IM[k];if(!i||!i.width)return;if(sh)SH(g,cx,by,i.width*.42,2);const x=Math.round(cx-i.width/2),y=Math.round(by-i.height);g.drawImage(i,x,y);if(z)ZONES[z]={x,y,w:i.width,h:i.height};};
const CZ=(g,c,x,y,z,sh)=>{if(sh)SH(g,x+c.width/2,y+c.height,c.width*.42,2);g.drawImage(c,x,y);if(z)ZONES[z]={x,y,w:c.width,h:c.height};};
/* the flat: living room, Inès and you; a visitor sits on the sofa during interviews */
let FLATC=null;
function flatBG(){if(FLATC)return FLATC;const c=document.createElement('canvas');c.width=RW;c.height=RH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;roomBase(g);
  IP(g,'p_window_curtain',40,52,0);IP(g,'p_window_curtain',96,52,0);IP(g,'p_rug_red',70,124,0);IP(g,'p_bookshelf',12+4,92);IP(g,'p_plant_big',122,98);IP(g,'p_sofa_grey',70,90);
  IP(g,'k_cabinet',200,58,0);IP(g,'k_fridge',226,92);IP(g,'k_stove',176,92);IP(g,'k_counter',152,92,0);IP(g,'p_table_big',190,128);IP(g,'k_paint1',150,40,0);IP(g,'k_paint2',166,36,0);
  return FLATC=c;}
function drawFlat(visitor,t){const c=document.createElement('canvas');c.width=RW;c.height=RH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(flatBG(),0,0);
  AD(g,I_(),'idle',3,t*3,34,124);AD(g,M_(),'idle',3,t*3+2,56,126);if(visitor)AD(g,visitor,'idle',2,t*3+1,96,124);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(c,0,0,RW*2,RH*2);ctx.restore();}

/* ---------- applicants' rooms (visit: clickable clues, coordinates in room pixels) ---------- */
const PTC={
  tubaCase:()=>pp('tubacase',26,28,A=>{A.ell(13,17,12,10,'#2a2a34');A.rect(8,0,18,10,'#2a2a34');A.fill(11,12,14,14,'#c8a040');}),
  calendar:()=>pp('cal',20,18,A=>{A.rect(0,0,19,17,'#fbf7ec');A.rect(0,0,19,4,'#d8382f');for(let y=7;y<16;y+=3)for(let x=2;x<18;x+=3)A.put(x,y,'#8a8a9a');A.fill(13,7,15,8,'#3aa65a');}),
  cereal:()=>pp('cereal',24,20,A=>{for(let i=0;i<4;i++){A.rect(i*6,4-i%2*2,i*6+5,19,['#e8b04a','#d8382f','#3d85c6','#5aa469'][i]);A.fill(i*6+1,8,i*6+4,9,'#fbf7ec');}}),
  labels:()=>pp('labels',30,40,A=>{A.rect(0,0,29,39,'#e8eef4');A.rect(0,0,29,14,'#f4f8fc');for(let i=0;i<5;i++){A.rect(3+(i%3)*9,18+((i/3)|0)*10,9+(i%3)*9,25+((i/3)|0)*10,['#f2c14e','#5aa469','#e07a5f','#8ab0d8','#c86ad8'][i]);A.fill(4+(i%3)*9,20+((i/3)|0)*10,8+(i%3)*9,20+((i/3)|0)*10,'#fbf7ec');}}),
  tuba:()=>pp('tuba',14,18,A=>{A.ell(9,5,5,4,'#d8b040');A.rect(5,6,9,15,'#d8b040');A.ell(6,14,4,3,'#c8a030');A.fill(8,2,11,4,'#f8e08a');}),
  flute:()=>pp('flute',16,3,A=>{A.rect(0,0,15,2,'#d8d8e4');A.put(4,1,'#5a5a6a');A.put(7,1,'#5a5a6a');A.put(10,1,'#5a5a6a');}),
  suitcase:()=>pp('suit',16,14,A=>{A.rect(0,3,15,13,'#c84a3a','round');A.rect(5,0,10,3,'#5a3a2a');A.fill(2,6,13,6,'#e8c070');}),
  money:()=>pp('money',14,8,A=>{A.rect(0,0,13,7,'#7ac07a');A.ell(7,4,2,2,'#5aa05a');}),
  bowl:()=>pp('cbowl',10,5,A=>{A.ell(5,2,5,2.4,'#f4f4f8');A.fill(2,1,7,1,'#e8b04a');}),
  bubbleZ:()=>pp('zz',8,8,A=>{A.rect(0,0,7,7,'#fbf7ec');A.fill(2,2,5,2,'#3a3a48');A.fill(4,3,4,3,'#3a3a48');A.fill(3,4,3,4,'#3a3a48');A.fill(2,5,5,5,'#3a3a48');})
};

Object.assign(PTC,{
  clock:()=>pp('clock',9,9,A=>{A.ell(4,5,4,3.6,'#d8382f');A.ell(4,5,2.6,2.4,'#fbf7ec','none');A.put(4,4,'#2a2a34');A.put(5,5,'#2a2a34');A.put(1,0,'#c8c8d0');A.put(7,0,'#c8c8d0');}),
  flour:()=>pp('flour',14,16,A=>{A.rect(0,2,13,15,'#f0e8d8','round');A.rect(2,0,11,2,'#e0d4bc');A.fill(3,7,10,10,'#c8a060');A.fill(5,8,8,9,'#fbf7ec');}),
  bike:()=>pp('bike',30,18,A=>{A.ell(6,12,5.5,5.5,'#2a2a34');A.ell(6,12,4,4,'#c8ccd4','none');A.ell(23,12,5.5,5.5,'#2a2a34');A.ell(23,12,4,4,'#c8ccd4','none');A.rect(7,7,22,8,'#3d85c6');A.rect(13,2,14,8,'#3d85c6');A.rect(10,1,16,2,'#2a2a34');A.rect(21,3,22,8,'#3d85c6');A.rect(20,2,25,3,'#2a2a34');}),
  jar:()=>pp('ljar',9,11,A=>{A.rect(0,2,8,10,'#e8e0c8','round');A.rect(1,0,7,2,'#a87a4a');A.fill(2,5,6,7,'#fbf7ec');}),
  shelfPlank:()=>pp('plank',40,4,A=>{A.rect(0,0,39,2,'#a87a4a');A.fill(4,3,5,3,'#6a4428');A.fill(34,3,35,3,'#6a4428');}),
  tripod:()=>pp('tripod',12,26,A=>{A.rect(2,0,9,6,'#2a2a34');A.ell(5,3,1.6,1.6,'#6ab0dc');A.rect(5,6,6,16,'#5a5a6a');for(let i=0;i<8;i++){A.put(5-i*.7,17+i,'#5a5a6a');A.put(6+i*.7,17+i,'#5a5a6a');}}),
  letter:()=>pp('letter',12,9,A=>{A.rect(0,0,11,8,'#fbf7ec');A.fill(2,2,9,2,'#d8382f');A.fill(2,4,8,4,'#8a8a9a');A.fill(2,6,6,6,'#8a8a9a');}),
  cushion:()=>pp('cushion',12,7,A=>{A.ell(6,3.5,6,3,'#e8b04a');A.fill(3,2,4,4,'#c88a36');A.fill(7,2,8,4,'#c88a36');}),
  hat:()=>pp('hat',14,13,A=>{A.rect(3,0,10,9,'#2a2a34');A.rect(0,9,13,12,'#2a2a34');A.fill(3,7,10,8,'#d8382f');}),
  cage:()=>pp('cage',20,26,A=>{A.ell(10,4,9,4,'#c8a040');for(let x=1;x<20;x+=3)A.rect(x,4,x,20,'#c8a040');A.rect(0,20,19,22,'#c8a040');A.rect(8,22,11,25,'#6a4428');}),
  dove:()=>pp('dove',10,7,A=>{A.ell(4,4,4,2.6,'#fbfbff');A.ell(7,2,2,1.8,'#fbfbff');A.put(9,2,'#f2a02e');A.put(7,1,'#1a1a1a');A.fill(1,2,3,3,'#e8eef8');}),
  cans:()=>pp('cans',22,18,A=>{for(let i=0;i<6;i++){const x=(i%3)*7,y=i<3?9:0;A.rect(x+(i<3?0:3),y,x+(i<3?6:9),y+8,'#d8382f','round');A.fill(x+(i<3?1:4),y+3,x+(i<3?5:8),y+4,'#fbf7ec');}}),
  micro:()=>pp('micro',22,14,A=>{A.rect(0,0,21,13,'#e8e8f0');A.rect(2,2,14,11,'#3a4048');A.fill(4,4,12,9,'#5a6a7a');A.fill(16,3,19,4,'#3aa65a');A.fill(16,7,19,7,'#8a8a9a');A.fill(16,9,19,9,'#8a8a9a');}),
  pot:()=>pp('spot',14,10,A=>{A.rect(1,2,12,9,'#8a8f9a','round');A.rect(0,2,13,3,'#a8adb8');A.fill(3,0,10,1,'#d8382f');}),
  croissant:()=>pp('croiss',10,6,A=>{A.ell(5,3.5,5,2.6,'#e0a04a');A.fill(3,2,3,4,'#b8782a');A.fill(6,2,6,4,'#b8782a');}),
  lights:()=>pp('lights',16,20,A=>{A.rect(0,0,15,10,'#fbf7ec');A.fill(2,2,13,8,'#fffbe0');A.rect(7,10,8,19,'#5a5a6a');}),
  greens:()=>pp('greens',40,30,A=>{A.rect(0,0,39,29,'#3aa65a');A.fill(2,2,37,27,'#48b868');})
});
const TREMB=()=>SHEETS._tr||(SHEETS._tr=compose({body:1,eyes:1,hair:[6,3],outfit:[4,3]}));

Object.assign(PTC,{
  brush:n=>pp('brush'+n,10,12,A=>{A.rect(1,5,8,11,'#8ab0d8','round');for(let i=0;i<n;i++){A.rect(2+i*4,0,3+i*4,5,['#e0584f','#3aa65a'][i]);}}),
  blackout:()=>pp('blackout',30,28,A=>{A.rect(0,0,29,1,'#6a4428');A.rect(1,2,13,27,'#2a2a3a');A.rect(16,2,28,27,'#2a2a3a');A.fill(4,3,4,26,'#3a3a4a');A.fill(20,3,20,26,'#3a3a4a');}),
  mealbox:()=>pp('mealbox',22,12,A=>{for(let i=0;i<3;i++){A.rect(i*7,i%2*3,i*7+6,i%2*3+8,'#e8eef4');A.fill(i*7+1,i%2*3+2,i*7+5,i%2*3+6,['#f2c14e','#5aa469','#e07a5f'][i]);}}),
  bib:()=>pp('bib',14,11,A=>{A.rect(0,0,13,10,'#fbf7ec');A.fill(2,3,11,6,'#3a3a48');A.put(1,1,'#c8c8d0');A.put(12,1,'#c8c8d0');}),
  uniform:()=>pp('uniform',16,22,A=>{A.rect(6,0,9,2,'#8a8a96');A.rect(1,3,14,21,'#7ac8c0','round');A.fill(7,4,8,20,'#5aa8a0');A.fill(3,8,5,10,'#fbf7ec');}),
  shoes:()=>pp('shoes',14,5,A=>{A.rect(0,1,5,4,'#e0584f','round');A.rect(8,1,13,4,'#e0584f','round');A.fill(0,4,5,4,'#fbf7ec');A.fill(8,4,13,4,'#fbf7ec');}),
  terra:s=>pp('terra'+s,30,20,A=>{A.rect(0,2,29,19,'#bfe0e8');A.fill(1,15,28,18,'#c8a060');A.rect(0,0,29,2,'#5a5a6a');A.fill(11,1,18,1,'#f2c14e');
    const c=s?'#e8862a':'#7ac040';for(let i=0;i<14;i++)A.put(6+i,13-Math.round(Math.sin(i*.7)*2),c);A.put(20,12,c);A.put(21,12,'#1a1a1a');}),
  speakers:()=>pp('speak',26,14,A=>{A.rect(0,0,7,13,'#2a2a34');A.ell(3,8,2.4,2.4,'#5a5a6a');A.rect(18,0,25,13,'#2a2a34');A.ell(21,8,2.4,2.4,'#5a5a6a');A.rect(11,4,14,13,'#8a8a96');}),
  headset:()=>pp('headset',12,10,A=>{A.ell(6,4,5,4,'#2a2a34','none');A.fill(2,4,9,4,'#ffffff00');A.rect(0,5,2,9,'#3d85c6');A.rect(9,5,11,9,'#3d85c6');A.fill(1,1,10,1,'#2a2a34');}),
  cups:()=>pp('cups',24,22,A=>{const R=[[0,14],[6,14],[12,14],[18,14],[3,7],[9,7],[15,7],[6,0],[12,0]];R.forEach(([x,y])=>{A.rect(x,y,x+5,y+7,'#fbf7ec');A.fill(x+1,y+2,x+4,y+3,'#e0584f');});}),
  dishes:()=>pp('dishes',20,16,A=>{for(let i=0;i<4;i++)A.ell(10,13-i*3,9-i,2,'#f4f4f8');A.ell(13,3,4,2.4,'#e8eef4');A.fill(11,2,14,2,'#7ac040');}),
  gstack:()=>pp('gstack',22,18,A=>{['#e0584f','#3d85c6','#f2c14e','#5aa469'].forEach((c,i)=>A.rect(i%2,14-i*4,20-(i%2)*2,17-i*4,c));}),
  noodle:()=>pp('noodle',8,9,A=>{A.rect(0,1,7,8,'#fbf7ec','round');A.fill(1,3,6,4,'#e0584f');A.fill(1,0,6,1,'#f2c14e');})
});
const JULIEN=()=>SHEETS._ju||(SHEETS._ju=compose({body:3,eyes:2,hair:[2,2],outfit:[1,1]}));
const ROOMS={
  amira(g,V){roomBase(g,'#e0f0ec','#d0e4e0','#c49a6a','#ae845a');CZ(g,PTC.blackout(),62,14,'curtain');CZ(g,PTC.bib(),30,22,'bib');CZ(g,PTC.uniform(),8,30,'uniform');
    IP(g,'r_desk_kid',100,70,1);CZ(g,PTC.brush(V.julien==='souvent'?2:1),94,34,'brush');IP(g,'r_plant',128,68);IP(g,'r_rug',70,128,0);CZ(g,PTC.mealbox(),36,86,'boxes',1);CZ(g,PTC.shoes(),70,100,null,1);
    if(V.julien==='souvent')CZ(g,pp('shirt',14,11,A=>{A.rect(3,0,10,10,'#3d85c6');A.rect(0,1,3,5,'#3d85c6');A.rect(10,1,13,5,'#3d85c6');A.fill(5,0,8,1,'#2a5a9a');}),118,84,null,1);IP(g,'r_bed',150,110,1);},
  leo(g,V){roomBase(g,'#d8d4e8','#c8c4dc','#9a7a5e','#866a50');IP(g,'r_arttable',44,70,1);CZ(g,V.crie?PTC.speakers():PTC.headset(),V.crie?30:38,38,'desk');IP(g,'r_console',56,52,0);
    CZ(g,PTC.terra(V.serpent),92,44,'terra');R_(g,90,64,34,2,'#6a4428');R_(g,94,66,3,8,'#6a4428');R_(g,118,66,3,8,'#6a4428');CZ(g,PTC.cups(),14,86,'cups',1);CZ(g,PTC.dishes(),112,96,'dishes',1);CZ(g,PTC.gstack(),64,96,'games',1);IP(g,'r_rug',84,132,0);},
  malik(g,V){roomBase(g,'#efe0c4','#e2d0ae','#a87a4e','#946a42');IP(g,'p_window_curtain',90,50,0);CZ(g,PTC.shelfPlank(),30,32);CZ(g,PTC.jar(),44,22,'jar');IP(g,'p_sofa_grey',56,94,1);
    DITH(g,40,74,30,12,'rgba(250,246,236,.9)');CZ(g,PTC.flour(),86,80,'flour',1);R_(g,10,84,22,2,'#8a5a32');R_(g,12,86,2,10,'#6a4428');R_(g,28,86,2,10,'#6a4428');
    if(V.alarm==='fort'){CZ(g,PTC.clock(),11,75,null);CZ(g,PTC.clock(),18,75,null);CZ(g,PTC.clock(),25,75,null);ZONES.clocks={x:10,y:74,w:24,h:11};}else{CZ(g,PTC.clock(),18,75,'clocks');}
    CZ(g,PTC.bike(),112,72,'bike',1);CZ(g,PT.book(),70,104,'book',1);IP(g,'p_rug_red',70,132,0);},
  chloe(g,V){roomBase(g,'#f6dce6','#eccad8','#c49a6a','#ae845a');IP(g,'r_rug',72,128,0);IP(g,'r_lamp',16,72,1);IP(g,'r_lamp',44,72,1);CZ(g,PTC.tripod(),24,48);ZONES.lamps={x:8,y:38,w:44,h:36};
    IP(g,'r_bed',120,104,1,'bed');if(V.chat)AF(g,'cat',Math.floor(T*3),120,84);else CZ(g,PTC.cushion(),114,76);
    CZ(g,PTC.bowl(),94,104,'bowl',1);IP(g,'r_balloon_r',66,62,0);IP(g,'r_balloon_b',76,58,0);ZONES.balloons={x:58,y:28,w:26,h:36};CZ(g,PTC.letter(),58,98,'letter',1);},
  hugo(g,V){roomBase(g,'#c8d0e0','#b8c2d4','#8a6a4e','#765a40');IP(g,'r_shelf_b',22,70,1,'books');R_(g,52,60,24,2,'#6a4428');R_(g,62,62,4,16,'#6a4428');CZ(g,PTC.cage(),54,34,'cage');CZ(g,V.colombe?PTC.dove():PTC.dove(),59,46);
    R_(g,96,48,34,4,'#a87a4a');R_(g,98,52,2,16,'#6a4428');R_(g,126,52,2,16,'#6a4428');CZ(g,PTC.micro(),102,34,'micro');CZ(g,PTC.cans(),104,74,'cans',1);CZ(g,PTC.hat(),74,96,'hat',1);IP(g,'r_rug',80,130,0);},
  zoe(g){roomBase(g,'#d8e4f0','#c8d6e6','#c49a6a','#ae845a');IP(g,'r_poster',48,40,0,'poster');IP(g,'r_rug',78,128,0);IP(g,'r_shelf_a',20,70,1,'shelf');IP(g,'r_desk_kid',66,70,1,'desk');
    CZ(g,PTC.calendar(),56,20,'calendar');IP(g,'r_plant',96,68);CZ(g,PTC.cereal(),34,76,'cereal',1);IP(g,'r_bed',132,104,1);CZ(g,PTC.tubaCase(),104,84,'case',1);}
};
function roomCanvas(app){ZONES={};const c=document.createElement('canvas');c.width=RW;c.height=RH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;(ROOMS[app.room.style]||ROOMS.zoe)(g,G.V[app.id]||{});return c;}

/* ---------- social media posts and « première semaine » scenes (96x72) ---------- */
const CSC={
  p_concert_tuba(g,A,t){BG.stage(g);AD(g,A,'idle',3,t*3,48,52);C_(g,PTC.tuba(),50,34);FX.note(g,62,24,t);FX.note(g,34,22,t,1);C_(g,PT.audience(),0,60);},
  p_concert_flute(g,A,t){BG.stage(g);AD(g,A,'idle',3,t*3,48,52);C_(g,PTC.flute(),48,36);FX.note(g,62,24,t);C_(g,PT.audience(),0,60);},
  p_library(g,A,t){BG.library(g);P(g,'shelf_a',16,44,0);P(g,'shelf_b',48,44,0);P(g,'shelf_c',80,44,0);AD(g,A,'idle',3,t*3,48,66);C_(g,PT.stack(),43,50);},
  p_fridge(g,A,t){BG.kitchen(g);C_(g,PTC.labels(),34,24);AD(g,A,'idle',2,t*3,76,66);FX.spark(g,40,20,t);FX.spark(g,58,30,t+1);},
  w_tuba(g,A,t){BG.living(g);AD(g,A,'idle',3,t*3,40,64);C_(g,PTC.tuba(),42,46);for(let i=0;i<3;i++)FX.note(g,56+i*8,30,t,i);FX.bub(g,'excl',80,8);},
  w_flute(g,A,t){BG.bedroom(g);AD(g,A,'idle',3,t*3,48,64);C_(g,PTC.flute(),46,46);FX.note(g,60,30,t);FX.heart(g,34,30,t);},
  w_rent(g,A,t){BG.kitchen(g);C_(g,PTC.calendar(),38,14);C_(g,PTC.money(),54,52);AD(g,A,'idle',3,t*3,30,66);AD(g,I_(),'idle',3,t*3+1,72,66);FX.heart(g,72,30,t);},
  w_labels(g,A,t){BG.kitchen(g);C_(g,PTC.labels(),20,22);AD(g,M_(),'idle',2,0,70,66);FX.bub(g,'q',72,30);},
  w_suitcase(g,A,t){BG.living(g);C_(g,PTC.suitcase(),52,52);AD(g,A,'idle',3,t*3,36,66);AD(g,I_(),'idle',2,0,76,66);FX.bub(g,'excl',78,30);},
  w_cereal(g,A,t){BG.kitchenEve(g);P(g,'table',48,68);for(let i=0;i<3;i++)C_(g,PTC.bowl(),34+i*12,44);AD(g,A,'idle',3,t*3,22,66);AD(g,M_(),'idle',2,0,78,66);FX.bub(g,'dots',80,30);},
  w_quiet(g,A,t){BG.livingNight(g);AD(g,A,'idle',3,0,40,66);C_(g,PT.book(),36,50);FX.glow(g,40,46,18,'255,220,150',.35);C_(g,PTC.bubbleZ(),70,30);},
  w_quartet(g,A,t){BG.living(g);const F=family();AD(g,A,'idle',3,t*3,22,66);AD(g,F.teach,'idle',3,t*3+1,42,66);AD(g,F.neigh,'idle',3,t*3+2,62,66);AD(g,I_(),'walk',0,t*6,80,66);for(let i=0;i<3;i++)FX.note(g,30+i*20,30,t,i);}
};

Object.assign(CSC,{
  p_bread(g,A,t){BG.kitchen(g);P(g,'counter',48,48,0);[['g_bread_a',30],['g_bread_b',46],['g_bread_c',62]].forEach(([k,x])=>{const i=IM[k];if(i&&i.width)g.drawImage(i,x-i.width/2,40-i.height);});AD(g,A,'idle',3,t*3,48,68);FX.glow(g,48,36,20,'255,210,140',.3);},
  p_bike(g,A,t){skyGrad(g,['#a8c8e8','#e4eef8'],34);R_(g,0,34,PW,PH-34,'#eef4fb');DITH(g,0,36,PW,PH-36,'#dbe6f2');C_(g,PTC.bike(),30,48);AD(g,A,'idle',0,0,46,62,{cut:6});FX.snow(g,t);},
  p_dinner(g,A,t){BG.kitchenEve(g);P(g,'table',48,68);for(let i=0;i<3;i++)P(g,'plate_food',34+i*14,50,0);AD(g,A,'idle',3,t*3,20,66);const F=family();AD(g,F.uncle,'idle',2,0,80,66);FX.heart(g,46,26,t);},
  p_cat_home(g,A,t){BG.bedroom(g);P(g,'bed',48,68);AF(g,'cat',Math.floor(t*3),48,52);AD(g,A,'idle',3,t*3,74,66);FX.heart(g,46,30,t);},
  p_cat_mom(g,A,t){BG.living(g);const F=family();AD(g,F.gma,'idle',3,t*2,24,64);AF(g,'cat',Math.floor(t*3),50,66);AD(g,A,'idle',3,t*3,74,66);FX.heart(g,50,40,t);},
  p_party(g,A,t){BG.livingNight(g);const F=family();[F.k1,F.k2].forEach((k,i)=>KD(g,k,'walk',(i*2)%4,t*8,20+i*56,66));AD(g,A,'idle',3,t*6,48,66);AD(g,F.uncle,'walk',2,t*8,74,64);FX.confetti(g,t,30);FX.glow(g,48,30,30,'200,120,255',.3);},
  p_cake(g,A,t){BG.kitchen(g);P(g,'table',40,68);P(g,'cake',40,50,0);C_(g,PTC.lights(),70,22);AD(g,A,'idle',2,t*3,70,66);FX.spark(g,44,24,t);},
  p_dove(g,A,t){BG.stage(g);AD(g,A,'idle',3,t*3,40,52);C_(g,PTC.hat(),46,40);C_(g,PTC.dove(),56+Math.sin(t*3)*6,18+Math.cos(t*3)*3);C_(g,PT.audience(),0,60);},
  p_dove_plush(g,A,t){CSC.p_dove(g,A,t);},
  p_soup(g,A,t){BG.kitchenEve(g);P(g,'stove',48,48);C_(g,PTC.pot(),41,22);AD(g,A,'idle',3,0,26,66);for(let i=0;i<3;i++)R_(g,46+i*3,14-((t*6+i)%4),1,2,'rgba(255,255,255,.6)');},
  p_micro(g,A,t){BG.stage(g);C_(g,PTC.micro(),56,30);AD(g,A,'idle',3,t*3,34,52);FX.spark(g,64,26,t);FX.spark(g,72,34,t+1);C_(g,PT.audience(),0,60);},
  w_alarm(g,A,t){BG.bedroomNight(g);for(let i=0;i<3;i++)C_(g,PTC.clock(),30+i*12,46+((t*20+i)%2));FX.lines(g,26,40,3,'#ffe25a');AD(g,I_(),'idle',3,0,74,66);FX.bub(g,'excl',76,30);FX.glow(g,44,48,18,'255,200,120',.3);},
  w_night(g,A,t){BG.livingNight(g);AD(g,A,'walk',0,t*5,30+((t*10)%40),66);AD(g,I_(),'idle',3,0,80,66,{a:.7});C_(g,PTC.bubbleZ(),82,30);},
  w_croissant(g,A,t){BG.kitchen(g);P(g,'table',48,68);for(let i=0;i<4;i++)C_(g,PTC.croissant(),32+i*9,44);AD(g,M_(),'idle',3,t*3,80,66);FX.heart(g,80,30,t);FX.spark(g,46,36,t);},
  w_couscous(g,A,t){BG.kitchenEve(g);P(g,'table',48,68);for(let i=0;i<3;i++)P(g,'plate_food',34+i*14,50,0);const F=family();AD(g,A,'idle',3,t*3,14,66);AD(g,F.neigh,'idle',3,t*3+1,82,66);AD(g,I_(),'idle',3,t*3+2,64,72,{cut:8});FX.heart(g,48,24,t);},
  w_flour(g,A,t){BG.living(g);DITH(g,0,40,PW,32,'rgba(250,246,236,.85)');C_(g,PTC.flour(),40,54);AD(g,I_(),'idle',3,0,72,66);DITH(g,66,36,12,6,'#fbf7ec');FX.bub(g,'q',74,26);},
  w_joke(g,A,t){BG.kitchen(g);AD(g,A,'idle',3,t*8,36,66);C_(g,PTC.croissant(),38,46);AD(g,M_(),'idle',2,0,72,66);FX.bub(g,'ha',30,26);FX.bub(g,'dots',74,30);},
  w_cat(g,A,t){BG.living(g);AF(g,'cat',Math.floor(t*3),44,66);AD(g,I_(),'idle',3,t*8,74,66);FX.bub(g,'excl',76,30);for(let i=0;i<4;i++)R_(g,60+((i*7+t*20)%20),40+i*3,1,1,'#8a8a96');},
  w_catvisit(g,A,t){BG.living(g);const F=family();AD(g,F.gma,'idle',3,0,40,64);AF(g,'cat',Math.floor(t*3),56,66);AD(g,A,'idle',3,t*3,22,66);AD(g,I_(),'idle',2,0,84,66);},
  w_late(g,A,t){BG.kitchen(g);C_(g,PTC.calendar(),38,14);for(let i=0;i<5;i++){R_(g,40+i*3,22,2,1,'#d8382f');}AD(g,TREMB(),'idle',2,0,74,66);FX.bub(g,'excl',76,30);AD(g,A,'idle',3,0,26,66);},
  w_party(g,A,t){CSC.p_party(g,A,t);AD(g,I_(),'idle',3,0,88,66,{a:.8});C_(g,PTC.bubbleZ(),84,30);},
  w_video(g,A,t){BG.kitchen(g);C_(g,PTC.tripod(),46,40);AD(g,A,'idle',3,t*3,26,66);AD(g,I_(),'idle',3,t*3+1,70,66);FX.spark(g,50,40,t);FX.heart(g,70,30,t);},
  w_cake(g,A,t){CSC.p_cake(g,A,t);AD(g,M_(),'idle',1,0,20,68);FX.bub(g,'dots',22,36);},
  w_studio(g,A,t){BG.living(g);C_(g,PTC.greens(),28,14);C_(g,PTC.lights(),10,30);C_(g,PTC.lights(),74,30);AD(g,A,'idle',3,t*3,48,66);},
  w_magic(g,A,t){BG.kitchen(g);P(g,'table',48,68);AD(g,A,'idle',3,t*3,30,66);AD(g,I_(),'idle',2,0,70,66);FX.spark(g,64,40,t);FX.spark(g,58,34,t+1);R_(g,62,44,2,2,'#f2c14e');FX.bub(g,'excl',72,30);},
  w_micro(g,A,t){BG.kitchen(g);R_(g,30,26,24,14,'rgba(0,0,0,.08)');FX.spark(g,40,30,t);FX.spark(g,48,34,t+1);AD(g,A,'idle',3,t*3,70,66);AD(g,M_(),'idle',2,0,20,66);FX.bub(g,'q',22,30);},
  w_dove(g,A,t){BG.livingNight(g);C_(g,PTC.cage(),24,28);C_(g,PTC.dove(),29,40);AD(g,I_(),'idle',3,0,74,66);C_(g,PTC.dove(),50+Math.sin(t*3)*6,16);FX.note(g,40,26,t);},
  w_soup(g,A,t){CSC.p_soup(g,A,t);AD(g,M_(),'idle',2,0,80,66);FX.bub(g,'dots',82,30);},
  w_landlady(g,A,t){BG.living(g);AD(g,TREMB(),'idle',3,t*2,60,66);AD(g,A,'idle',3,t*3,34,66);FX.spark(g,48,36,t);FX.heart(g,62,30,t);}
});

Object.assign(CSC,{
  p_run(g,A,t){BG.yard(g);R_(g,0,56,PW,8,'#c8b08a');AD(g,A,'walk',0,t*10,20+((t*20)%56),62);FX.spark(g,80,10,t);},
  p_lentils(g,A,t){BG.kitchen(g);P(g,'stove',48,48);C_(g,PTC.pot(),41,22);C_(g,PTC.mealbox(),66,52);AD(g,A,'idle',3,t*3,24,66);for(let i=0;i<3;i++)R_(g,46+i*3,14-((t*6+i)%4),1,2,'rgba(255,255,255,.6)');},
  p_couple(g,A,t){BG.living(g);AD(g,A,'idle',3,t*3,40,66);AD(g,JULIEN(),'idle',3,t*3+1,56,66);FX.heart(g,46,26,t);},
  w_shower(g,A,t){BG.kitchen(g);AD(g,JULIEN(),'idle',3,t*3,40,66);R_(g,34,56,13,3,'#fbf7ec');R_(g,34,59,3,5,'#fbf7ec');C_(g,PTC.pot(),60,40);AD(g,M_(),'idle',2,0,78,66);FX.bub(g,'excl',80,30);FX.bub(g,'ha',36,24);},
  w_julien(g,A,t){BG.living(g);AD(g,JULIEN(),'idle',3,t*3,56,66);AD(g,A,'idle',3,t*3+1,38,66);AD(g,I_(),'idle',3,t*3+2,78,66);FX.heart(g,48,24,t);},
  w_sleepday(g,A,t){BG.living(g);R_(g,8,20,14,40,'#5a3a2a');AD(g,A,'idle',3,0,16,62);AD(g,M_(),'idle',2,0,62,66);R_(g,68,58,12,3,'#6a6a7a');FX.bub(g,'excl',10,8);},
  w_lentils(g,A,t){CSC.p_lentils(g,A,t);AD(g,I_(),'idle',2,0,88,68);FX.heart(g,86,32,t);},
  w_run(g,A,t){BG.yard(g);R_(g,0,56,PW,8,'#c8b08a');AD(g,A,'walk',0,t*10,60,62);AD(g,M_(),'idle',0,0,30,62);FX.bub(g,'dots',26,28);},
  p_snake(g,A,t,V){BG.bedroom(g);C_(g,PTC.terra(!!V.serpent),24,36);AD(g,A,'idle',3,t*3,68,66);FX.spark(g,40,30,t);},
  p_gaming(g,A,t){BG.livingNight(g);P(g,'tv',48,40,0);g.fillStyle='#3d6ad8';g.fillRect(38,26,20,10);FX.glow(g,48,32,26,'140,200,255',.4);AD(g,A,'idle',1,0,48,66);FX.confetti(g,t,8);},
  p_noodles(g,A,t){BG.kitchenEve(g);P(g,'table',48,68);C_(g,PTC.noodle(),36,40);C_(g,PTC.noodle(),52,40);AD(g,A,'idle',3,t*3,78,66);},
  w_gamenoise(g,A,t){CSC.p_gaming(g,A,t);FX.burst(g,40,18,t);FX.lines(g,56,20,4,'#ffe25a');AD(g,I_(),'idle',2,0,86,66,{a:.85});FX.bub(g,'excl',80,30);},
  w_gamequiet(g,A,t){BG.livingNight(g);P(g,'tv',48,40,0);g.fillStyle='#3d6ad8';g.fillRect(38,26,20,10);FX.glow(g,48,32,26,'140,200,255',.3);AD(g,A,'idle',1,0,48,66);C_(g,PTC.bubbleZ(),80,30);},
  w_snake(g,A,t){BG.kitchen(g);P(g,'counter',30,46,0);for(let i=0;i<12;i++)R_(g,22+i,30-Math.round(Math.sin(i*.8+t*4)*2),1,1,'#e8862a');AD(g,I_(),'idle',2,0,62,66);FX.bub(g,'excl',64,30);AD(g,A,'idle',3,t*6,84,66);},
  w_noodles(g,A,t){CSC.p_noodles(g,A,t);AD(g,M_(),'idle',3,0,18,66);FX.bub(g,'dots',20,30);},
  w_games(g,A,t){BG.living(g);C_(g,PT.boardgame(),36,56);AD(g,A,'idle',3,t*3,24,62);AD(g,I_(),'idle',3,t*6,70,62);AD(g,M_(),'idle',1,0,48,72);FX.confetti(g,t,8);},
  w_dishes(g,A,t){BG.kitchen(g);P(g,'counter',40,46,0);C_(g,PTC.dishes(),30,18);R_(g,40,18,2,2,'#7ac040');AD(g,I_(),'idle',2,0,74,66);FX.bub(g,'q',76,30);}
});
function cScene(id,A,t,V){const c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;(CSC[id]||CSC.w_quiet)(g,A,t||0,V||{});return c;}
function framed(ph){const c=document.createElement('canvas');c.width=PW+8;c.height=PH+8;const g=c.getContext('2d');g.fillStyle='#fbf7ec';g.fillRect(0,0,c.width,c.height);g.fillStyle='#8a7a60';g.fillRect(3,3,PW+2,PH+2);g.drawImage(ph,4,4);return c;}
