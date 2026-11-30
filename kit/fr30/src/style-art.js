/* ===== Mon style: garment icons (16x20, shown on shelves and labels) and worn overlays (16x32 front frame of the avatar).
   Uses mk()/shade() from marche-art.js. Light from the top left, three tones, dark outline. ===== */
const GC={ /* garment colours: name -> hex */
  blanc:'#f2eee4',noir:'#3a3a48',gris:'#8d93a3',bleu:'#4f86c6',marine:'#2d4274',rouge:'#d4443c',jaune:'#f2c23c',vert:'#4a9a58',rose:'#e88fa8',brun:'#8a5a34',beige:'#d8c49a',orange:'#e8873a'};
const DENIM='#4d77ad';

/* ---------- icons ---------- */
function hanger(A,cx){A.fill(cx,0,cx+1,3,'#c9c2b4');A.fill(cx-4,4,cx+5,4,'#b9b2a4');}
const IC={
  tshirt:(A,c,o)=>{hanger(A,7);A.shape((x,y)=>(x>=4&&x<=11&&y>=5&&y<=17)||(x>=1&&x<=14&&y>=5&&y<=9&&(y-5)<=(x<=4?5-x+1:x>=11?x-11+1:9)),c,'flat');
    A.fill(6,5,9,6,shade(c,-.35));A.fill(7,5,8,5,'#d9a98a');
    if(o.stripe)for(let y=9;y<17;y+=3)A.fill(4,y,11,y,o.stripe);
    if(o.logo){A.fill(6,10,9,13,o.logo);A.fill(7,11,8,12,shade(o.logo,.35));}
    if(o.sport){A.fill(4,6,4,16,o.sport);A.fill(11,6,11,16,o.sport);}},
  tank:(A,c,o)=>{hanger(A,7);A.shape((x,y)=>(x>=4&&x<=11&&y>=7&&y<=17)||(x>=4&&x<=5&&y>=4&&y<=7)||(x>=10&&x<=11&&y>=4&&y<=7),c,'flat');A.fill(6,7,9,8,shade(c,-.35));},
  polo:(A,c,o)=>{IC.tshirt(A,c,{});A.fill(6,5,9,7,'#f6f0e0');A.put(7,8,shade(c,-.3));A.put(8,8,shade(c,-.3));A.put(7,10,'#f6f0e0');A.put(8,10,'#f6f0e0');A.fill(7,7,8,7,shade(c,-.2));},
  shirt:(A,c,o)=>{hanger(A,7);A.shape((x,y)=>(x>=4&&x<=11&&y>=5&&y<=18)||(x>=1&&x<=4&&y>=5&&y<=15&&(x>=4||y>=5+(4-x))),c,'flat');A.shape((x,y)=>(x>=11&&x<=14&&y>=5&&y<=15&&(x<=11||y>=5+(x-11))),c,'flat');
    A.fill(5,5,10,5,'#fff');A.put(5,6,'#fff');A.put(10,6,'#fff');A.put(6,6,'#e9e5da');A.put(9,6,'#e9e5da');
    A.fill(7,7,8,18,shade(c,.18));for(let y=8;y<18;y+=3){A.put(7,y,'#f6f0e0');}
    A.fill(1,14,3,15,shade(c,-.25));A.fill(12,14,14,15,shade(c,-.25));
    if(o.pocket)A.fill(9,10,10,11,shade(c,-.22));},
  sweater:(A,c,o)=>{hanger(A,7);A.shape((x,y)=>(x>=3&&x<=12&&y>=5&&y<=18)||(x>=0&&x<=3&&y>=6&&y<=16)||(x>=12&&x<=15&&y>=6&&y<=16),c,'flat');
    A.fill(5,5,10,6,shade(c,-.4));A.fill(6,6,9,7,'#d9a98a');
    A.fill(3,17,12,18,shade(c,-.25));A.fill(0,15,3,16,shade(c,-.25));A.fill(12,15,15,16,shade(c,-.25));
    for(let x=3;x<=12;x+=2)A.put(x,17,shade(c,-.45));
    if(o.knit)for(let y=8;y<16;y+=2)for(let x=5+(y%4?1:0);x<=10;x+=2)A.put(x,y,shade(c,.28));},
  hoodie:(A,c,o)=>{IC.sweater(A,c,{});A.shape((x,y)=>x>=4&&x<=11&&y>=3&&y<=6,shade(c,-.18),'flat');A.fill(6,5,9,7,'#2a1c10');A.put(6,8,'#f4efe2');A.put(9,8,'#f4efe2');A.put(6,9,'#f4efe2');A.put(9,9,'#f4efe2');
    A.fill(5,12,10,15,shade(c,-.22));A.fill(5,12,10,12,shade(c,-.4));},
  /* coats */
  raincoat:(A,c,o)=>{hanger(A,7);A.shape((x,y)=>(x>=3&&x<=12&&y>=5&&y<=19)||(x>=0&&x<=3&&y>=6&&y<=16)||(x>=12&&x<=15&&y>=6&&y<=16),c,'flat');
    A.shape((x,y)=>x>=4&&x<=11&&y>=3&&y<=6,shade(c,-.15),'flat');A.fill(6,5,9,7,shade(c,-.5));
    A.fill(7,8,8,19,shade(c,-.3));for(let y=9;y<19;y+=3)A.put(7,y,'#e8e8f0');
    A.fill(4,13,6,15,shade(c,-.2));A.fill(9,13,11,15,shade(c,-.2));A.fill(0,15,3,16,shade(c,-.25));A.fill(12,15,15,16,shade(c,-.25));
    A.fill(3,18,12,19,shade(c,-.22));for(let k=0;k<4;k++)A.put(1+k*4,12+k%2,'#cfe6f6');},
  parka:(A,c,o)=>{hanger(A,7);A.shape((x,y)=>(x>=2&&x<=13&&y>=5&&y<=19)||(x>=0&&x<=2&&y>=6&&y<=17)||(x>=13&&x<=15&&y>=6&&y<=17),c,'round');
    A.shape((x,y)=>x>=3&&x<=12&&y>=3&&y<=6,'#f0ebe0','round');A.fill(6,6,9,8,shade(c,-.5));
    A.fill(7,8,8,19,shade(c,-.3));for(let y=11;y<=17;y+=3)A.fill(2,y,13,y,shade(c,-.18));
    A.fill(0,16,2,17,shade(c,-.25));A.fill(13,16,15,17,shade(c,-.25));},
  wool:(A,c,o)=>{hanger(A,7);A.shape((x,y)=>(x>=3&&x<=12&&y>=5&&y<=19)||(x>=0&&x<=3&&y>=6&&y<=17)||(x>=12&&x<=15&&y>=6&&y<=17),c,'flat');
    A.shape((x,y)=>(x>=5&&x<=7&&y>=5&&y<=11&&(x-5)<=(y-4))||(x>=8&&x<=10&&y>=5&&y<=11&&(10-x)<=(y-4)),shade(c,.22),'flat');A.fill(7,5,8,6,'#d9a98a');
    A.fill(7,8,8,19,shade(c,-.28));A.put(6,12,'#2a1c10');A.put(9,12,'#2a1c10');A.put(6,15,'#2a1c10');A.put(9,15,'#2a1c10');
    A.fill(0,16,3,17,shade(c,-.25));A.fill(12,16,15,17,shade(c,-.25));},
  blazer:(A,c,o)=>{hanger(A,7);A.shape((x,y)=>(x>=3&&x<=12&&y>=5&&y<=17)||(x>=0&&x<=3&&y>=6&&y<=16)||(x>=12&&x<=15&&y>=6&&y<=16),c,'flat');
    A.shape((x,y)=>(x>=5&&x<=7&&y>=5&&y<=12&&(x-5)<=(y-4)),shade(c,.25),'flat');A.shape((x,y)=>(x>=8&&x<=10&&y>=5&&y<=12&&(10-x)<=(y-4)),shade(c,.25),'flat');
    A.fill(7,5,8,12,'#f1ece0');A.fill(7,13,8,13,shade(c,-.3));A.put(7,13,'#d8b04a');A.fill(4,13,6,13,shade(c,-.3));A.fill(0,15,3,16,shade(c,-.25));A.fill(12,15,15,16,shade(c,-.25));},
  windbreaker:(A,c,o)=>{hanger(A,7);A.shape((x,y)=>(x>=3&&x<=12&&y>=5&&y<=16)||(x>=0&&x<=3&&y>=6&&y<=15)||(x>=12&&x<=15&&y>=6&&y<=15),c,'flat');
    A.fill(5,5,10,6,shade(c,-.35));A.fill(7,7,8,16,'#e8e8f0');A.fill(3,15,12,16,shade(c,-.22));A.fill(3,10,4,10,'#f4efe2');A.fill(11,10,12,10,'#f4efe2');},
  /* bottoms */
  jeans:(A,c,o)=>{A.fill(7,0,8,0,'#c9c2b4');A.fill(3,1,12,2,'#b9b2a4');
    A.shape((x,y)=>(x>=3&&x<=12&&y>=3&&y<=8)||(x>=3&&x<=7&&y>=9&&y<=19)||(x>=8&&x<=12&&y>=9&&y<=19),c,'flat');A.fill(3,3,12,4,shade(c,-.3));A.put(7,3,'#d8b04a');A.put(8,3,'#d8b04a');
    A.fill(7,5,7,19,shade(c,-.32));A.fill(8,5,8,9,shade(c,-.32));A.fill(5,6,5,8,shade(c,.3));A.fill(10,6,10,8,shade(c,.3));A.fill(3,18,7,19,shade(c,.2));A.fill(8,18,12,19,shade(c,.2));},
  dress:(A,c,o)=>{A.fill(7,0,8,0,'#c9c2b4');A.fill(3,1,12,2,'#b9b2a4');
    A.shape((x,y)=>(x>=3&&x<=12&&y>=3&&y<=8)||(x>=3&&x<=7&&y>=9&&y<=19)||(x>=8&&x<=12&&y>=9&&y<=19),c,'flat');A.fill(3,3,12,3,'#1f1f28');A.put(7,3,'#d8b04a');A.put(8,3,'#d8b04a');
    A.fill(7,5,7,19,shade(c,-.35));A.fill(8,9,8,19,shade(c,-.35));A.fill(5,5,5,18,shade(c,.18));A.fill(10,5,10,18,shade(c,.18));},
  jogger:(A,c,o)=>{A.fill(7,0,8,0,'#c9c2b4');A.fill(3,1,12,2,'#b9b2a4');
    A.shape((x,y)=>(x>=3&&x<=12&&y>=3&&y<=8)||(x>=3&&x<=7&&y>=9&&y<=19)||(x>=8&&x<=12&&y>=9&&y<=19),c,'flat');A.fill(3,3,12,4,shade(c,-.3));A.put(7,5,'#f4efe2');A.put(8,5,'#f4efe2');
    A.fill(7,5,7,19,shade(c,-.3));A.fill(8,9,8,19,shade(c,-.3));A.fill(3,17,7,19,shade(c,-.35));A.fill(8,17,12,19,shade(c,-.35));if(o.stripe){A.fill(4,6,4,16,o.stripe);A.fill(11,6,11,16,o.stripe);}},
  shorts:(A,c,o)=>{A.fill(7,0,8,0,'#c9c2b4');A.fill(3,1,12,2,'#b9b2a4');
    A.shape((x,y)=>(x>=3&&x<=12&&y>=3&&y<=8)||(x>=3&&x<=7&&y>=9&&y<=13)||(x>=8&&x<=12&&y>=9&&y<=13),c,'flat');A.fill(3,3,12,4,shade(c,-.3));A.put(7,5,'#f4efe2');A.put(8,5,'#f4efe2');
    A.fill(7,5,7,13,shade(c,-.3));A.fill(8,9,8,13,shade(c,-.3));if(o.stripe){A.fill(3,6,3,12,o.stripe);A.fill(12,6,12,12,o.stripe);}},
  skirt:(A,c,o)=>{A.fill(7,0,8,0,'#c9c2b4');A.fill(3,1,12,2,'#b9b2a4');
    A.shape((x,y)=>y>=3&&y<=16&&x>=3-Math.floor((y-3)/3)&&x<=12+Math.floor((y-3)/3),c,'flat');A.fill(3,3,12,4,shade(c,-.3));
    for(let x=4;x<=12;x+=2)A.fill(x,8,x,15,shade(c,-.2));},
  cargo:(A,c,o)=>{IC.jeans(A,c,{});A.fill(3,10,5,13,shade(c,-.2));A.fill(10,10,12,13,shade(c,-.2));A.fill(3,10,5,10,shade(c,-.45));A.fill(10,10,12,10,shade(c,-.45));A.fill(4,14,6,14,shade(c,.2));},
  legging:(A,c,o)=>{A.fill(7,0,8,0,'#c9c2b4');A.fill(3,1,12,2,'#b9b2a4');
    A.shape((x,y)=>(x>=4&&x<=11&&y>=3&&y<=8)||(x>=4&&x<=7&&y>=9&&y<=19)||(x>=8&&x<=11&&y>=9&&y<=19),c,'flat');A.fill(4,3,11,4,shade(c,-.3));
    A.fill(7,5,7,19,shade(c,-.4));A.fill(8,9,8,19,shade(c,-.4));if(o.stripe){A.fill(4,10,4,18,o.stripe);A.fill(11,10,11,18,o.stripe);}},
  /* shoes (side view, sitting on the shelf) */
  sneaker:(A,c,o)=>{A.shape((x,y)=>x>=1&&x<=14&&y>=9&&y<=16&&(y>=13||x<=11),c,'flat');A.fill(1,15,14,16,'#f4f1ea');A.fill(1,16,14,16,'#cfc9bb');A.shape((x,y)=>x>=9&&x<=14&&y>=12&&y<=14,shade(c,.15),'round');
    for(let x=3;x<=8;x+=2){A.put(x,11,'#f4f1ea');A.put(x+1,12,'#f4f1ea');}A.fill(2,10,4,11,shade(c,-.25));if(o.stripe)A.fill(5,13,11,13,o.stripe);},
  boot:(A,c,o)=>{A.shape((x,y)=>(x>=3&&x<=9&&y>=3&&y<=15)||(x>=2&&x<=14&&y>=11&&y<=16),c,'flat');A.fill(3,3,9,4,shade(c,-.3));if(o.fur)A.fill(2,2,10,3,'#f0ebe0');A.fill(2,15,14,16,'#3a3a44');A.fill(2,16,14,16,'#24242c');
    for(let y=6;y<=12;y+=2)A.put(8,y,'#e8e0cc');A.fill(10,12,14,14,shade(c,.15));},
  dressshoe:(A,c,o)=>{A.shape((x,y)=>(x>=1&&x<=14&&y>=10&&y<=16)&&(y>=13||x<=10),c,'round');A.fill(1,15,14,16,'#1d1d24');A.fill(4,11,6,11,'#8a8aa0');A.fill(9,13,12,13,'#8a8aa0');A.put(3,12,'#6f6f86');},
  sandal:(A,c,o)=>{A.fill(1,14,14,16,shade(c,-.25));A.fill(1,14,14,14,shade(c,.2));A.shape((x,y)=>x>=4&&x<=6&&y>=10&&y<=14,c,'flat');A.shape((x,y)=>x>=9&&x<=12&&y>=11&&y<=14,c,'flat');A.fill(7,12,8,13,c);},
  /* accessories */
  beanie:(A,c,o)=>{A.shape((x,y)=>((x-8)/6)**2+((y-11)/5)**2<=1&&y<=13,c,'round');A.fill(2,12,13,14,shade(c,-.18));for(let x=3;x<=12;x+=2)A.fill(x,12,x,14,shade(c,-.4));A.ell(8,5,2,2,'#f4efe2','round');},
  sunhat:(A,c,o)=>{A.ell(8,9,4,4,c,'round');A.ell(8,13,7,2.2,shade(c,.08),'round');A.fill(5,11,10,12,shade(c,-.35));},
  scarf:(A,c,o)=>{A.shape((x,y)=>(y>=5&&y<=9&&x>=1&&x<=14&&y<=8+Math.round(Math.sin(x*.7)*1.2)),c,'flat');A.shape((x,y)=>(x>=3&&x<=6&&y>=9&&y<=18)||(x>=7&&x<=10&&y>=9&&y<=15),c,'flat');for(let y=10;y<=18;y+=3){A.fill(3,y,6,y,shade(c,-.28));}for(let x=2;x<=13;x+=3)A.fill(x,6,x,7,shade(c,.3));for(const x of[3,4,5,6])A.put(x,19,shade(c,-.5));for(const x of[7,8,9,10])A.put(x,16,shade(c,-.5));},
  tie:(A,c,o)=>{A.fill(4,2,11,3,'#f4f0e6');A.shape((x,y)=>(x>=5&&x<=10&&y>=4&&y<=7),c,'round');A.shape((x,y)=>y>=8&&y<=18&&x>=6-Math.floor((y-8)/5)&&x<=9+Math.floor((y-8)/5),c,'flat');A.fill(6,5,9,5,shade(c,-.25));A.fill(7,9,7,16,shade(c,.3));A.fill(5,17,10,18,shade(c,-.2));}
};
const GICON=g=>mk(16,20,A=>IC[g.t](A,GC[g.col]||g.col,g.o||{}));

/* ---------- worn overlays on the 16x32 front frame (rows: head 9-22, torso 23-27, legs 28-30, feet 30-31) ---------- */
const OV={
  haut:(A,g,c)=>{const t=g.t,long=(t==='shirt'||t==='sweater'||t==='hoodie');
    A.shape((x,y)=>(x>=2&&x<=13&&y>=23&&y<=27),c,'flat');
    A.shape((x,y)=>((x===1||x===14)&&y>=24&&y<=(long?26:25)),c,'flat');
    if(t==='tank'){A.fill(1,24,2,26,'#f8b494');A.fill(13,24,14,26,'#f8b494');}
    if(t==='shirt'){A.fill(7,23,8,27,shade(c,.2));A.fill(5,23,10,23,'#fff');}
    if(t==='polo'){A.fill(6,23,9,23,'#f6f0e0');}
    if(t==='hoodie'){A.fill(5,23,10,23,shade(c,-.25));A.fill(6,26,9,27,shade(c,-.2));}
    if(t==='sweater'){A.fill(2,27,13,27,shade(c,-.25));A.fill(6,23,9,23,shade(c,-.4));}
    if(g.o&&g.o.stripe)for(let y=24;y<=27;y+=2)A.fill(2,y,13,y,g.o.stripe);
    if(g.o&&g.o.sport){A.fill(2,23,2,27,g.o.sport);A.fill(13,23,13,27,g.o.sport);}
    if(t==='tshirt'||t==='tank')A.fill(6,23,9,23,shade(c,-.4));},
  coat:(A,g,c)=>{const t=g.t,len=(t==='parka'||t==='wool'||t==='raincoat')?28:t==='blazer'?28:27;
    A.shape((x,y)=>(x>=2&&x<=13&&y>=23&&y<=len),c,'flat');
    A.shape((x,y)=>((x===1||x===14)&&y>=24&&y<=26),c,'flat');
    A.fill(7,23,8,len,shade(c,-.42));
    if(t==='raincoat'||t==='parka'){A.fill(4,22,11,23,shade(c,-.15));if(t==='parka')A.fill(3,22,12,22,'#f0ebe0');}
    if(t==='wool'||t==='blazer'){A.fill(5,23,6,25,shade(c,.25));A.fill(9,23,10,25,shade(c,.25));A.fill(7,23,8,24,'#f1ece0');}
    if(t==='windbreaker'){A.fill(7,23,8,len,'#e8e8f0');}
    if(t==='parka'){for(let y=25;y<=len;y+=2)A.fill(2,y,13,y,shade(c,-.18));}},
  bas:(A,g,c)=>{const t=g.t,skin='#f8b494';
    if(t==='skirt'){A.shape((x,y)=>y>=27&&y<=29&&x>=3-(y-27)&&x<=12+(y-27),c,'flat');A.fill(5,30,6,30,skin);A.fill(9,30,10,30,skin);return;}
    const end=(t==='shorts')?28:30;
    A.shape((x,y)=>y>=27&&y<=end&&((x>=3&&x<=12&&y<=28)||((x>=4&&x<=7)||(x>=8&&x<=11))&&y>=29),c,'flat');
    A.fill(7,28,8,end,shade(c,-.4));
    if(t==='shorts'){A.fill(4,29,6,30,skin);A.fill(9,29,11,30,skin);}
    if(g.o&&g.o.stripe){A.fill(3,28,3,end,g.o.stripe);A.fill(12,28,12,end,g.o.stripe);}
    if(t==='dress')A.fill(3,27,12,27,'#1f1f28');},
  souliers:(A,g,c)=>{const t=g.t;
    if(t==='boot'){A.shape((x,y)=>y>=29&&y<=31&&((x>=3&&x<=6)||(x>=9&&x<=12)),c,'flat');if(g.o&&g.o.fur){A.fill(3,29,6,29,'#f0ebe0');A.fill(9,29,12,29,'#f0ebe0');}A.fill(3,31,6,31,'#2a2a34');A.fill(9,31,12,31,'#2a2a34');return;}
    if(t==='sandal'){A.fill(3,31,6,31,shade(c,-.25));A.fill(9,31,12,31,shade(c,-.25));A.put(4,30,c);A.put(5,30,c);A.put(10,30,c);A.put(11,30,c);return;}
    A.shape((x,y)=>y>=30&&y<=31&&((x>=3&&x<=6)||(x>=9&&x<=12)),c,'flat');
    if(t==='sneaker'){A.fill(3,31,6,31,'#f4f1ea');A.fill(9,31,12,31,'#f4f1ea');}
    if(t==='dressshoe'){A.fill(3,31,6,31,'#1d1d24');A.fill(9,31,12,31,'#1d1d24');A.put(4,30,'#9a9ab0');A.put(10,30,'#9a9ab0');}},
  accessoire:(A,g,c)=>{const t=g.t;
    if(t==='beanie'){A.shape((x,y)=>y>=7&&y<=13&&x>=1&&x<=14&&(y>=9||(x>=3&&x<=12)),c,'round');A.fill(1,12,14,13,shade(c,-.2));for(let x=2;x<=13;x+=2)A.fill(x,12,x,13,shade(c,-.45));A.ell(7.5,7,2,1.6,'#f4efe2','round');}
    else if(t==='sunhat'){A.shape((x,y)=>y>=8&&y<=12&&x>=3&&x<=12,c,'round');A.shape((x,y)=>y>=12&&y<=14&&x>=0&&x<=15,shade(c,.08),'flat');A.fill(3,11,12,11,shade(c,-.4));}
    else if(t==='scarf'){A.shape((x,y)=>y>=22&&y<=23&&x>=3&&x<=12,c,'flat');A.shape((x,y)=>x>=9&&x<=11&&y>=24&&y<=28,c,'flat');A.fill(9,28,11,28,shade(c,-.3));for(let x=4;x<=11;x+=3)A.fill(x,22,x,22,shade(c,-.3));}
    else if(t==='tie'){A.shape((x,y)=>x>=7&&x<=8&&y>=23&&y<=27,c,'flat');A.fill(7,23,8,23,shade(c,-.3));}}
};
/* the dressed avatar: body, eyes, then clothes, then hair (and hats on top) -- front-facing idle frame, 16x32 */
function dressedFrame(l,out){
  const cv=document.createElement('canvas');cv.width=16;cv.height=32;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const layer=k=>{const im=IM['l_'+k];if(im&&im.width)g.drawImage(im,18*16,0,16,32,0,0,16,32);};
  layer('body_'+p2(l.body));layer('eyes_'+p2(l.eyes));
  const draw=(slot,fn)=>{const gm=out&&out[slot]&&GARM[out[slot].id];if(!gm)return false;
    const ov=mk(16,32,A=>OV[fn||slot](A,gm,GC[gm.col]||gm.col));g.drawImage(ov,0,0);return true;};
  const hasTop=draw('haut');
  if(!hasTop&&!(out&&out.manteau)){/* plain undershirt so nobody is shirtless */g.drawImage(mk(16,32,A=>OV.haut(A,{t:'tshirt'},'#cfd4dc')),0,0);}
  draw('bas');draw('souliers');draw('manteau','coat');
  if(out&&out.accessoire&&GARM[out.accessoire.id]&&GARM[out.accessoire.id].t==='scarf')draw('accessoire');
  layer('hair_'+p2(l.hair[0])+'_'+p2(l.hair[1]));
  if(out&&out.accessoire&&GARM[out.accessoire.id]&&['beanie','sunhat'].includes(GARM[out.accessoire.id].t))draw('accessoire');
  if(out&&out.accessoire&&GARM[out.accessoire.id]&&GARM[out.accessoire.id].t==='tie')draw('accessoire');
  return cv;
}
const SPRG={};const GSPR=id=>SPRG[id]||(SPRG[id]=GICON(GARM[id]));
