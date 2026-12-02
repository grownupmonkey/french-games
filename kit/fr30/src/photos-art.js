/* ===== Photos d'enfance: memory photos. Each photo is a 96x72 pixel scene (shown at 2x on the 480x270 stage, 6x on screen).
   Light from the top left; people and props get a soft contact shadow; painted props use mk() (outline + three tones).
   Props from the pack are the artist-cut singles (group r, tools/cut_photos.py). ===== */
const PW=96,PH=72;
const KMAP=(()=>{try{return JSON.parse(ASSETS.q.map);}catch(e){return{body:{},eyes:{},hair:{}};}})();
const FRM=(()=>{try{return JSON.parse(ASSETS.r.frames);}catch(e){return{};}})();
/* the student's avatar as a child (kid parts nearest to the avatar's skin, eyes, hair colour). Layers are drawn at (0,0), never resized. */
function composeKid(l,over){l=Object.assign({},l,over||{});const c=document.createElement('canvas');c.width=384;c.height=128;const g=c.getContext('2d');
  const out=l.kout||Math.min(5,(l.outfit&&l.outfit[0])||1);
  for(const k of['body_'+(l.kbody||KMAP.body[l.body]||'3'),'eyes_'+(KMAP.eyes[l.eyes]||'2'),'outfit_'+out,'hair_'+(l.khair||((l.hair&&l.hair[0])||2))+'_'+(l.kcol||KMAP.hair[(l.hair&&l.hair[1])||1]||'2')]){const im=IM['q_'+k];if(im&&im.width)g.drawImage(im,0,0);}return c;}
/* other children in the photos (friends, sister, teammates) */
const KIDS2=[{kbody:'2',eyes:3,khair:5,kcol:'4',kout:2},{kbody:'4',eyes:5,khair:3,kcol:'1',kout:4},{kbody:'1',eyes:1,khair:6,kcol:'3',kout:3},{kbody:'3',eyes:2,khair:1,kcol:'5',kout:5}];
/* the family looks like the student: same skin, different hair and clothes */
let FAM=null;
function family(){if(FAM)return FAM;const b=look.body,e=look.eyes;
  FAM={dad:compose({body:b,eyes:e,hair:[1,3],outfit:[2,1]}),mom:compose({body:b,eyes:e,hair:[5,1],outfit:[4,2]}),gpa:compose({body:b,eyes:e,hair:[3,2],outfit:[5,3]}),gma:compose({body:b,eyes:e,hair:[6,2],outfit:[3,3]}),
    uncle:compose({body:b,eyes:e,hair:[2,1],outfit:[1,2]}),aunt:compose({body:b,eyes:e,hair:[4,2],outfit:[4,3]}),bro:compose({body:b,eyes:e,hair:[2,3],outfit:[3,1]}),
    teach:compose({body:6,eyes:4,hair:[5,3],outfit:[4,1]}),teachm:compose({body:2,eyes:6,hair:[1,2],outfit:[2,2]}),libr:compose({body:8,eyes:3,hair:[6,1],outfit:[3,2]}),neigh:compose({body:4,eyes:2,hair:[4,1],outfit:[1,3]}),
    k1:composeKid(look,KIDS2[0]),k2:composeKid(look,KIDS2[1]),k3:composeKid(look,KIDS2[2]),sis:composeKid(look,{kbody:KMAP.body[look.body]||'3',khair:4,kout:3})};return FAM;}

/* ---- drawing helpers on a photo context g ---- */
const R_=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
const DITH=(g,x,y,w,h,c,o=0)=>{g.fillStyle=c;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if((i+j+o)%2===0)g.fillRect(x+i,y+j,1,1);};
const SH=(g,cx,cy,rx,ry=1.6,a=.26)=>{g.fillStyle=`rgba(30,18,10,${a})`;g.beginPath();g.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,7);g.fill();};
/* pack prop, bottom-centre at (cx,by); shadow unless sh===0 */
function P(g,k,cx,by,sh,flip){const i=IM['r_'+k];if(!i||!i.width)return;if(sh!==0)SH(g,cx,by,i.width*.42,1.8);const x=Math.round(cx-i.width/2),y=Math.round(by-i.height);
  if(flip){g.save();g.translate(x+i.width,y);g.scale(-1,1);g.drawImage(i,0,0);g.restore();}else g.drawImage(i,x,y);}
/* animated pack sheet frame */
function AF(g,k,fi,cx,by,flip){const i=IM['r_an_'+k],f=FRM[k];if(!i||!i.width||!f)return;const n=Math.floor(i.width/f[0]),c=((fi%n)+n)%n,x=Math.round(cx-f[0]/2),y=Math.round(by-f[1]);
  g.save();if(flip){g.translate(x+f[0],y);g.scale(-1,1);g.drawImage(i,c*f[0],0,f[0],f[1],0,0,f[0],f[1]);}else g.drawImage(i,c*f[0],0,f[0],f[1],x,y,f[0],f[1]);g.restore();}
/* kid frame: feet at (cx,by). anim idle (dir only) / walk / act ; dir 0 right, 1 away, 2 left, 3 front */
function KD(g,sheet,anim,dir,fr,cx,by,o={}){const col=anim==='idle'?dir:dir*6+(((fr|0)%6)+6)%6,row=anim==='idle'?0:anim==='walk'?1:2;
  if(o.sh!==0)SH(g,cx,by,5,1.4);g.save();if(o.a!=null)g.globalAlpha=o.a;
  if(o.rot){g.translate(Math.round(cx),Math.round(by));g.rotate(o.rot);g.drawImage(sheet,col*16,row*32,16,32,-8,-31,16,32);}
  else g.drawImage(sheet,col*16,row*32,16,32-(o.cut||0),Math.round(cx-8),Math.round(by-31),16,32-(o.cut||0));g.restore();}
/* adult frame (same sheet layout as the avatar): idle 6 frames per direction, walk, sit */
function AD(g,sheet,anim,dir,fr,cx,by,o={}){const col=anim==='sit'?(dir*3)%12:dir*6+(((fr|0)%6)+6)%6,row={idle:0,walk:1,sit:2}[anim]||0;
  if(o.sh!==0)SH(g,cx,by,6,1.6);g.save();if(o.a!=null)g.globalAlpha=o.a;
  if(o.rot){g.translate(Math.round(cx),Math.round(by));g.rotate(o.rot);g.drawImage(sheet,col*16,row*32,16,32,-8,-30,16,32);}
  else g.drawImage(sheet,col*16,row*32,16,32-(o.cut||0),Math.round(cx-8),Math.round(by-30),16,32-(o.cut||0));g.restore();}
const PROPC={};function pp(name,w,h,build){return PROPC[name]||(PROPC[name]=mk(w,h,build));}
const C_=(g,c,x,y)=>{if(c&&c.width)g.drawImage(c,Math.round(x),Math.round(y));};
/* tiny effects */
const FX={
  burst(g,x,y,t,c1='#fff4c0',c2='#f08a2a'){const r=4+Math.round(Math.sin(t*14));g.fillStyle=c2;for(let a=0;a<8;a++){const an=a*Math.PI/4;g.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y+Math.sin(an)*r),2,2);}g.fillStyle=c1;g.fillRect(x-1,y-1,3,3);},
  spark(g,x,y,t,c='#fff8d0'){const k=Math.floor(t*4+x)%3;if(k===2)return;g.fillStyle=c;g.fillRect(x,y-1,1,3);g.fillRect(x-1,y,3,1);},
  stars(g,x,y,t){for(let i=0;i<3;i++){const a=t*4+i*2.1;FX.spark(g,Math.round(x+Math.cos(a)*7),Math.round(y+Math.sin(a)*2.5),t+i,'#ffe25a');}},
  note(g,x,y,t,i=0){const k=((t*.7+i*.33)%1),yy=Math.round(y-k*14),xx=Math.round(x+Math.sin(k*6+i)*3);g.globalAlpha=1-k;g.fillStyle='#2a1c40';g.fillRect(xx,yy,1,5);g.fillRect(xx-2,yy+4,3,2);g.fillRect(xx+1,yy,2,1);g.globalAlpha=1;},
  lines(g,x,y,len,c='#fff'){g.fillStyle=c;for(let i=0;i<3;i++)g.fillRect(Math.round(x+i),Math.round(y+i*2-2),len,1);},
  heart(g,x,y,t){const k=(t*.6)%1,yy=Math.round(y-k*8);g.globalAlpha=1-k*.8;g.fillStyle='#e0584f';[[1,0],[3,0],[0,1],[1,1],[2,1],[3,1],[4,1],[1,2],[2,2],[3,2],[2,3]].forEach(([a,b])=>g.fillRect(x+a,yy+b,1,1));g.globalAlpha=1;},
  bub(g,kind,x,y){const M={excl:['.X.','.X.','.X.','...','.X.'],dots:['.....','.....','X.X.X'],ha:['.X...X.','X.X.X.X','.......','XXXXXXX','.XXXXX.'],q:['XXX','..X','.X.','...','.X.']}[kind];const w=M[0].length+4,h=M.length+4;
    R_(g,x-1,y-1,w+2,h+2,'#2a1c10');R_(g,x,y,w,h,'#fff');R_(g,x+2,y+h,2,2,'#fff');R_(g,x+1,y+h+1,1,2,'#2a1c10');g.fillStyle=kind==='excl'?'#d8382f':'#2a1c40';M.forEach((r,j)=>[...r].forEach((ch,i)=>{if(ch==='X')g.fillRect(x+2+i,y+2+j,1,1);}));},
  confetti(g,t,n=18){const C=['#e0584f','#f2c14e','#5aa469','#3d85c6','#c86ad8'];for(let i=0;i<n;i++){const x=(i*37+Math.floor(t*10)*(i%3+1))%PW,y=(i*23+t*20*(1+i%3))%PH;g.fillStyle=C[i%5];g.fillRect(Math.round(x),Math.round(y),1+(i%2),1);}},
  rain(g,t,a=.6){g.fillStyle=`rgba(190,210,240,${a})`;for(let i=0;i<46;i++){const x=(i*29+t*40)%PW,y=(i*17+t*160)%PH;g.fillRect(Math.round(x),Math.round(y),1,3);}},
  snow(g,t){g.fillStyle='#f4f8ff';for(let i=0;i<34;i++){const x=(i*31+Math.sin(t+i)*4+PW)%PW,y=(i*19+t*14)%PH;g.fillRect(Math.round(x),Math.round(y),1,1);}},
  glow(g,x,y,r,rgb,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rgb},${a})`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);},
  night(g,a=.55,col='14,18,46'){g.fillStyle=`rgba(${col},${a})`;g.fillRect(0,0,PW,PH);},
  cone(g,x,y,x2,y2,w,a=.35){g.fillStyle=`rgba(255,240,180,${a})`;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2-w);g.lineTo(x2,y2+w);g.closePath();g.fill();}
};
const wobble=(t,s=1)=>Math.round(Math.sin(t*6)*s);

/* ---------- backgrounds (96x72) ---------- */
function wallFloor(g,wall,wall2,floor,floor2,fy=44,{board=1,trim='#b98a52'}={}){R_(g,0,0,PW,fy,wall);for(let x=0;x<PW;x+=8)R_(g,x,0,1,fy,wall2);
  const sky=g.createLinearGradient(0,0,0,fy);sky.addColorStop(0,'rgba(255,255,255,.10)');sky.addColorStop(1,'rgba(0,0,0,.06)');g.fillStyle=sky;g.fillRect(0,0,PW,fy);
  R_(g,0,fy-2,PW,2,trim);R_(g,0,fy,PW,PH-fy,floor);if(board)for(let y=fy+5;y<PH;y+=6){R_(g,0,y,PW,1,floor2);for(let x=((y/6)%2)*12;x<PW;x+=24)R_(g,x,y-5,1,5,floor2);}
  DITH(g,0,fy,PW,2,'rgba(0,0,0,.12)');}
function windowAt(g,x,y,w,h,sky='#cfeaf6',frame='#7a5a3a',night){R_(g,x-1,y-1,w+2,h+2,frame);R_(g,x,y,w,h,night?'#24305a':sky);if(!night){R_(g,x,y,w,Math.round(h/3),'#e6f6fc');}else{FX.spark(g,x+3,y+3,0,'#fff6d0');R_(g,x+w-5,y+2,3,3,'#fff2c0');}
  R_(g,x+Math.floor(w/2),y,1,h,frame);R_(g,x,y+Math.floor(h/2),w,1,frame);R_(g,x-2,y+h+1,w+4,2,shade(frame,.2));}
function skyGrad(g,stops,h){const gr=g.createLinearGradient(0,0,0,h);stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));g.fillStyle=gr;g.fillRect(0,0,PW,h);}
function hills(g,y,c1,c2){g.fillStyle=c1;g.beginPath();g.moveTo(0,y);for(let x=0;x<=PW;x+=4)g.lineTo(x,y-6-Math.sin(x*.09)*4-Math.sin(x*.21)*2);g.lineTo(PW,y);g.fill();
  g.fillStyle=c2;g.beginPath();g.moveTo(0,y);for(let x=0;x<=PW;x+=4)g.lineTo(x,y-2-Math.sin(x*.13+2)*3);g.lineTo(PW,y);g.fill();}
function pines(g,y,list,c='#2a4a40',c2='#36604f'){for(const[x,h]of list){g.fillStyle=c;g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y);g.lineTo(x,y-h);g.fill();g.fillStyle=c2;g.beginPath();g.moveTo(x,y-h);g.lineTo(x-4,y);g.lineTo(x,y);g.fill();R_(g,x,y,1,2,'#4a3020');}}
function cloud(g,x,y,s=1){R_(g,x+2*s,y,8*s,2*s,'#fff');R_(g,x,y+2*s,13*s,3*s,'#fff');R_(g,x+2*s,y+5*s,9*s,1,'#dcecf5');}
const BG={
  kitchen(g){wallFloor(g,'#f3e3c0','#e8d4ac','#c9a074','#b28a5e');windowAt(g,10,8,20,16);R_(g,8,25,24,2,'#a8825a');},
  kitchenEve(g){BG.kitchen(g);g.fillStyle='rgba(255,170,90,.12)';g.fillRect(0,0,PW,PH);},
  bedroom(g){wallFloor(g,'#cfe0f0','#bed2e6','#b38a62','#9a734e');windowAt(g,66,8,18,15,'#cfeaf6','#f4f4f4');for(let x=4;x<60;x+=10)R_(g,x,6,2,2,'#f2c14e');},
  bedroomNight(g){wallFloor(g,'#3e4a74','#36416a','#5a4636','#4a3a2c');windowAt(g,66,8,18,15,'','#c8c8d8',1);},
  library(g){wallFloor(g,'#e9dcc0','#dccdac','#8a5a3a','#764b30',44,{trim:'#5a3a22'});},
  classroom(g){wallFloor(g,'#e4ecd8','#d4e0c4','#c8b08a','#b39a72');R_(g,0,30,PW,1,'#c4d0b0');},
  artroom(g){wallFloor(g,'#f4eadc','#eadcc8','#b9c4cc','#a3aeb8',44,{trim:'#8a9aa8'});for(let i=0;i<5;i++)R_(g,6+i*18,8,10,8,['#f2c14e','#e07a5f','#5aa469','#3d85c6','#c86ad8'][i]);},
  stage(g){R_(g,0,0,PW,PH,'#2a1830');R_(g,0,40,PW,10,'#8a5a32');R_(g,0,40,PW,1,'#c49a5a');R_(g,0,50,PW,22,'#1a1020');
    for(const x0 of[0,72]){for(let x=0;x<24;x+=4){R_(g,x0+x,0,4,40,x%8?'#a8283a':'#c03448');R_(g,x0+x,0,1,40,'#d8485a');}}R_(g,0,0,PW,5,'#8a1c2c');FX.glow(g,48,30,30,'255,236,180',.28);},
  basement(g){wallFloor(g,'#8a8f9a','#7e838e','#6a5a4e','#5e5044',44,{board:0,trim:'#5a5048'});for(let y=4;y<42;y+=6)for(let x=(y/6%2)*6;x<PW;x+=12)R_(g,x,y,11,1,'#7a7f8a');R_(g,0,48,PW,20,'#5a7088');DITH(g,0,48,PW,20,'#62788f');},
  living(g){wallFloor(g,'#e8d6c0','#dcc8ae','#9a6a44','#86583a');windowAt(g,40,8,18,15);R_(g,0,52,PW,14,'#b8483c');R_(g,2,54,PW-4,10,'#c85a4a');},
  livingNight(g){wallFloor(g,'#5a4a5e','#524456','#5e4232','#503828');windowAt(g,40,8,18,15,'','#b8a8b8',1);R_(g,0,52,PW,14,'#6a2c2c');},
  museum(g){wallFloor(g,'#d8d0c4','#ccc4b8','#a8a098','#988f86',46,{board:0,trim:'#7a7268'});for(let x=0;x<PW;x+=16)R_(g,x,46,1,PH,'#988f86');for(let y=52;y<PH;y+=8)R_(g,0,y,PW,1,'#988f86');FX.glow(g,30,4,30,'255,250,220',.25);},
  yard(g){skyGrad(g,['#8fd0ee','#c9ecf8'],36);cloud(g,8,6);cloud(g,58,10,1);hills(g,36,'#7cc07a','#68b068');R_(g,0,36,PW,PH-36,'#6cc069');DITH(g,0,38,PW,PH-38,'#62b462',1);},
  school(g){skyGrad(g,['#8fd0ee','#c9ecf8'],30);R_(g,0,8,PW,26,'#c86a4e');for(let y=10;y<34;y+=4)for(let x=(y/4%2)*4;x<PW;x+=8)R_(g,x,y,7,1,'#b45a40');
    for(const x of[8,36,64])windowAt(g,x,13,16,11,'#cfeaf6','#f4f4f4');R_(g,0,34,PW,PH-34,'#6cc069');DITH(g,0,36,PW,PH-36,'#5eb45e',1);},
  diamond(g){BG.yard(g);for(let x=0;x<PW;x+=6){R_(g,x,30,1,8,'#9aa0a8');}R_(g,0,30,PW,1,'#9aa0a8');R_(g,0,34,PW,1,'#9aa0a8');
    g.fillStyle='#c99a62';g.beginPath();g.ellipse(48,64,56,18,0,0,7);g.fill();DITH(g,0,48,PW,24,'rgba(216,170,114,.6)');R_(g,44,60,8,3,'#fff');},
  rink(g){skyGrad(g,['#141a3a','#2a3462'],40);for(const[x,y]of[[8,5],[30,9],[52,4],[77,8],[88,14]])FX.spark(g,x,y,0,'#fff6d0');
    R_(g,0,14,46,30,'#a87a5a');R_(g,0,14,46,2,'#6a4a3a');windowAt(g,10,22,14,10,'#ffd88a','#4a3020');FX.glow(g,17,27,20,'255,210,120',.35);
    R_(g,0,44,PW,PH-44,'#dfeefa');DITH(g,0,46,PW,PH-46,'#cfe2f2');R_(g,0,42,PW,3,'#f6fbff');for(let x=50;x<PW;x+=8)R_(g,x,36,6,7,'#f6fbff');
    for(let x=4;x<PW;x+=9){R_(g,x,16+Math.round(Math.sin(x)*1),1,1,['#f2c14e','#e0584f','#5aa469','#3d85c6'][x%4]);}g.fillStyle='rgba(20,24,40,.35)';g.fillRect(0,0,PW,PH);},
  arena(g){R_(g,0,0,PW,PH,'#4a5468');for(let y=4;y<30;y+=5)for(let x=(y%2)*3;x<PW;x+=6)R_(g,x,y,3,3,['#6a5a7a','#7a6a5a','#5a6a7a'][(x+y)%3]);
    R_(g,0,30,PW,8,'#f6f8fa');R_(g,0,36,PW,2,'#3d85c6');R_(g,0,38,PW,PH-38,'#e6f0fa');DITH(g,0,40,PW,PH-40,'#d6e4f2');R_(g,0,52,PW,1,'#d86a6a');FX.glow(g,48,20,40,'255,255,240',.18);},
  snowNight(g){skyGrad(g,['#121838','#28305a'],36);R_(g,0,36,PW,PH-36,'#dfe8f6');DITH(g,0,38,PW,PH-38,'#cad6ea');
    R_(g,44,12,52,28,'#8a8e9a');R_(g,44,12,52,3,'#5a5e6a');R_(g,56,20,30,20,'#3a3e4a');for(let y=22;y<40;y+=4)R_(g,56,y,30,1,'#4a4e5a');R_(g,0,18,30,22,'#9a6a4a');windowAt(g,8,24,10,8,'#ffd88a','#4a3020');FX.glow(g,13,28,14,'255,210,120',.4);},
  fog(g){skyGrad(g,['#c8d4dc','#e4e8e6'],34);hills(g,32,'#9aaab0','#aab8bc');R_(g,0,34,PW,PH-34,'#6a8ca0');for(let y=36;y<PH;y+=4)DITH(g,0,y,PW,1,'#7a9cb0',y);
    g.fillStyle='rgba(240,244,244,.55)';for(let i=0;i<3;i++)g.fillRect(0,28+i*6,PW,3);},
  lake(g){skyGrad(g,['#7cc4ec','#c4e8f8'],30);cloud(g,10,5);cloud(g,60,9);pines(g,32,[[6,12],[16,16],[26,11],[70,14],[80,18],[90,12]]);R_(g,0,32,PW,PH-32,'#3d8cc4');
    for(let y=34;y<PH;y+=3)for(let x=(y*7)%11;x<PW;x+=14)R_(g,x,y,5,1,'#6ab0dc');},
  beach(g){skyGrad(g,['#7cc4ec','#d4f0fa'],26);cloud(g,40,6);R_(g,0,26,PW,14,'#3d8cc4');for(let x=0;x<PW;x+=9)R_(g,x,30+(x%3),5,1,'#6ab0dc');R_(g,0,40,PW,PH-40,'#ecd29a');DITH(g,0,42,PW,PH-42,'#e0c486');R_(g,0,40,PW,2,'#f6fbff');},
  camp(g){skyGrad(g,['#1c1a46','#3a2a66','#6a3a6e','#a84e60'],34);for(const[x,y]of[[10,5],[30,9],[52,4],[63,12],[20,15],[84,6]])FX.spark(g,x,y,0,'#fff6d0');R_(g,74,6,5,5,'#fff2c0');
    pines(g,36,[[4,20],[14,26],[86,24],[94,18],[60,16]],'#14282a','#1e3634');R_(g,0,36,PW,PH-36,'#28462e');DITH(g,0,38,PW,PH-38,'#203c28');},
  campRain(g){skyGrad(g,['#10141e','#1e2634'],36);pines(g,36,[[4,20],[14,26],[86,24],[94,18]],'#0c1416','#141e20');R_(g,0,36,PW,PH-36,'#1e3024');DITH(g,0,38,PW,PH-38,'#18281e');for(let x=6;x<PW;x+=17)R_(g,x,60+(x%5),9,1,'#4a6a8a');},
  farm(g){skyGrad(g,['#8fd0ee','#d8f2fa'],30);cloud(g,48,6);hills(g,30,'#8cc87a','#7cbc6c');R_(g,0,30,PW,PH-30,'#b8a060');DITH(g,0,32,PW,PH-32,'#a8904e');
    R_(g,58,8,34,26,'#b8382c');g.fillStyle='#8a2a22';g.beginPath();g.moveTo(56,9);g.lineTo(75,0);g.lineTo(94,9);g.fill();R_(g,68,18,14,16,'#f0e2c4');R_(g,74,18,1,16,'#b8382c');R_(g,68,25,14,1,'#b8382c');},
  field(g){skyGrad(g,['#8fd0ee','#e8f6fa'],30);cloud(g,14,6);cloud(g,66,4);hills(g,32,'#9ccc7a','#8cc06c');R_(g,0,32,PW,PH-32,'#d8b85a');for(let y=34;y<PH;y+=3)for(let x=(y*5)%7;x<PW;x+=7)R_(g,x,y,1,2,'#c4a446');},
  aurora(g,t){R_(g,0,0,PW,PH,'#0a0e24');for(let i=0;i<30;i++)R_(g,(i*41)%PW,(i*23)%40,1,1,i%4?'#c8d0f0':'#fff');
    for(let b=0;b<3;b++){for(let x=0;x<PW;x++){const y=10+b*6+Math.sin(x*.08+t*.8+b)*5,h=12+Math.sin(x*.05+t+b*2)*5;const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,b===1?'rgba(190,90,230,0)':'rgba(80,240,150,0)');gr.addColorStop(.5,b===1?'rgba(190,90,230,.35)':'rgba(80,240,150,.42)');gr.addColorStop(1,'rgba(80,240,150,0)');g.fillStyle=gr;g.fillRect(x,Math.round(y),1,Math.round(h));}}
    hills(g,52,'#0e1a1a','#122020');R_(g,0,52,PW,PH-52,'#16261e');R_(g,70,40,16,12,'#1a1e26');g.fillStyle='#14181e';g.beginPath();g.moveTo(68,41);g.lineTo(78,34);g.lineTo(88,41);g.fill();R_(g,74,44,3,3,'#ffd88a');}
};

/* ---------- painted story props ---------- */
const PT={
  crepe:()=>pp('crepe',11,4,A=>{A.ell(5,2,5,1.6,'#e8b050');A.fill(3,1,6,1,'#f4cc78');A.put(7,2,'#c88a36');}),
  pan:()=>pp('pan',13,5,A=>{A.ell(5,2,5,1.6,'#4a4f5c');A.rect(10,1,12,2,'#6a4428');A.fill(2,2,8,2,'#5a606e');}),
  jar:()=>pp('jar',6,8,A=>{A.rect(0,2,5,7,'#f4f4f0','round');A.rect(1,0,4,1,'#c8c8d0');}),
  milk:()=>pp('milk',4,6,A=>{A.rect(0,0,3,5,'#f8f8ff','round');A.fill(1,1,1,4,'#ffffff');}),
  book:()=>pp('book',9,6,A=>{A.rect(0,1,3,5,'#f8f2e0');A.rect(5,1,8,5,'#f8f2e0');A.rect(4,0,4,6,'#c84a3a');A.fill(1,2,2,2,'#9a9080');A.fill(6,2,7,2,'#9a9080');A.fill(6,4,7,4,'#9a9080');}),
  stack:()=>pp('stack',10,12,A=>{const C=['#c84a3a','#3d85c6','#5aa469','#e0a030','#8a5ab0','#c84a3a'];C.forEach((c,i)=>A.rect(i%2,11-i*2-1,8+(i%2),11-i*2,c));}),
  card:()=>pp('card',6,4,A=>{A.rect(0,0,5,3,'#f2c14e');A.fill(1,1,2,1,'#3d85c6');}),
  paper:()=>pp('paper',12,8,A=>{A.rect(0,0,11,7,'#fbf7ec');A.fill(2,2,4,4,'#e0584f');A.fill(6,3,9,5,'#3d85c6');A.fill(5,1,6,1,'#f2c14e');}),
  cathouse:()=>pp('cathouse',18,17,A=>{A.rect(1,6,16,16,'#e8a0b8','round');A.shape((x,y)=>y<=7&&Math.abs(x-8.5)<=y+2,'#c85a7a','flat');A.ell(9,12,3,3,'#5a2a3a');A.rect(13,9,15,11,'#cfeaf6');}),
  box:()=>pp('box2',20,13,A=>{A.rect(0,2,19,12,'#c49a5a','round');A.rect(0,0,19,2,'#d8aa6a');A.fill(8,4,11,11,'#a87e42');}),
  volcano:()=>pp('volcano',18,12,A=>{A.shape((x,y)=>y>=1&&Math.abs(x-8.5)<=1.4+y*.75,'#8a6a4a','flat');A.fill(7,0,10,2,'#d8382f');A.fill(6,3,7,6,'#d8382f');A.fill(11,4,11,7,'#d8382f');}),
  loupe:()=>pp('loupe',12,12,A=>{A.ell(4,4,4,4,'#c8a040','round');A.ell(4,4,2.6,2.6,'#cfeaf6','none');A.rect(7,7,11,9,'#6a4428');}),
  jarb:()=>pp('jarb',7,9,A=>{A.rect(0,2,6,8,'#d8eef8','round');A.rect(1,0,5,1,'#c8a040');A.fill(2,5,3,6,'#3d6ad8');}),
  puddle:()=>pp('puddle',28,7,A=>{A.ell(13,3,13,2.6,'#f2c43a','round');A.ell(4,4,3,1.6,'#f2c43a');A.fill(8,2,12,2,'#ffe38a');}),
  pot:()=>pp('pot',7,6,A=>{A.rect(0,1,6,5,'#e8e8f0','round');A.fill(1,0,5,0,'#f2c43a');}),
  ribbon:()=>pp('ribbon',7,11,A=>{A.ell(3,3,3,3,'#3d85c6');A.fill(2,6,2,10,'#3d85c6');A.fill(4,6,4,10,'#2a5a9a');A.put(3,3,'#f2c14e');}),
  frame:()=>pp('frame',18,14,A=>{A.rect(0,0,17,13,'#c8a040');A.fill(2,2,15,11,'#fbf7ec');[[4,'#e0584f'],[8,'#3d85c6'],[12,'#5aa469']].forEach(([x,c])=>{A.fill(x,5,x+1,9,c);A.put(x,4,'#e8b090');A.put(x+1,4,'#e8b090');});A.fill(13,9,15,10,'#8a8a9a');}),
  camera:()=>pp('camera',8,6,A=>{A.rect(0,1,7,5,'#3a3a48');A.ell(4,3,1.6,1.6,'#8ab0d8');A.fill(1,0,2,0,'#3a3a48');}),
  crayon:()=>pp('crayon',2,6,A=>{A.fill(0,0,1,5,'#e0584f');}),
  audience:()=>pp('aud',96,10,A=>{for(let i=0;i<12;i++){const x=4+i*8;A.ell(x,4,3,3,['#3a2a2a','#5a4030','#2a2a3a','#7a5a3a'][i%4]);A.rect(x-4,6,x+4,9,['#3d85c6','#c84a3a','#5aa469','#8a5ab0'][i%4]);}}),
  stick:()=>pp('stick',13,6,A=>{A.rect(0,5,11,5,'#8a5a32');A.ell(12,5,1,1,'#f8f2e8');}),
  marsh:()=>pp('marsh',4,3,A=>{A.rect(0,0,3,2,'#fff6e8','round');}),
  fire:(t)=>(PROPC._f||(PROPC._f=[0,1,2].map(i=>mk(10,12,A=>{A.ell(5,8,4,3+i%2,'#e8602a');A.ell(5,7,3,4+(i+1)%2,'#f2a02e');A.ell(5,8,1.6,2.6,'#fff0a0');}))))[Math.floor(t*7)%3],
  logs:()=>pp('logs',14,4,A=>{A.rect(0,1,13,3,'#6a4428');A.rect(3,0,10,1,'#8a5a32');}),
  tent:()=>pp('tent',32,24,A=>{A.shape((x,y)=>y>=2&&Math.abs(x-15.5)<=(y-2)*.72+.4,'#e8884a','flat');A.fill(13,10,18,23,'#2a1c28');A.rect(15,0,16,3,'#c8c8d0');}),
  tentOpen:()=>pp('tento',32,24,A=>{A.shape((x,y)=>y>=2&&Math.abs(x-15.5)<=(y-2)*.72+.4,'#5a9a6a','flat');A.shape((x,y)=>y>=9&&y<=23&&Math.abs(x-15.5)<=(y-9)*.5+2,'#1a1418','none');A.rect(15,0,16,3,'#c8c8d0');}),
  car:()=>pp('car',30,14,A=>{A.rect(0,5,29,11,'#3a5a8a','round');A.rect(5,0,22,6,'#3a5a8a');A.fill(7,1,13,5,'#ffd88a');A.fill(16,1,21,5,'#ffd88a');A.ell(6,12,2.6,2.6,'#1a1a22');A.ell(23,12,2.6,2.6,'#1a1a22');}),
  raccoon:()=>pp('racc',14,11,A=>{A.ell(6,7,5,3.4,'#8a8a96');A.ell(10,4,3.4,3,'#9a9aa6');A.fill(8,3,12,4,'#2a2a34');A.put(9,3,'#fff');A.put(11,3,'#fff');for(let i=0;i<4;i++)A.put(1+i,8-i%2,i%2?'#2a2a34':'#c8c8d0');A.fill(4,5,7,5,'#e8c890');}),
  bread:()=>pp('bread',7,4,A=>{A.rect(0,0,6,3,'#d8a050','round');}),
  dock:()=>pp('dock',44,10,A=>{A.rect(0,0,43,3,'#a87a4a');for(let x=2;x<44;x+=8)A.rect(x,3,x+1,9,'#6a4428');}),
  pike:()=>pp('pike',20,6,A=>{A.ell(9,3,9,2.4,'#7a9a5a');A.fill(3,2,14,2,'#a8c47a');A.shape((x,y)=>x>=17&&Math.abs(y-3)<=(x-16)*.9,'#6a8a4a','flat');A.put(2,2,'#1a1a1a');}),
  rodbent:()=>pp('rodb',16,14,A=>{for(let i=0;i<14;i++)A.put(i,13-Math.round(Math.sqrt(i)*3.4),'#5a3a22');}),
  canoe:()=>pp('canoe',30,8,A=>{A.shape((x,y)=>y>=1&&y<=7&&Math.abs(x-14.5)<=14-(7-y)*.2-(y<3?(3-y)*3:0),'#d8382f','flat');A.fill(3,1,26,1,'#f05a4a');}),
  castle:()=>pp('castle',30,20,A=>{A.rect(3,10,26,19,'#e0c070');for(const x of[1,9,17,24])A.rect(x,4,x+4,19,'#e8cc7c');for(const x of[1,9,17,24])A.fill(x,3,x+4,3,'#d4b464');A.fill(12,13,16,19,'#8a6a3a');A.fill(19,0,19,4,'#6a4428');A.fill(20,0,22,1,'#e0584f');}),
  boat:()=>pp('boat',18,8,A=>{A.rect(0,4,17,7,'#f4f4f4','round');A.rect(5,0,12,4,'#3d85c6');}),
  hay:()=>pp('hay',18,12,A=>{A.rect(0,0,17,11,'#e8c45a','round');for(let x=2;x<17;x+=4)A.fill(x,1,x,10,'#c8a03a');}),
  chicken:()=>pp('chick',9,9,A=>{A.ell(4,5,4,3,'#fbf7ec');A.ell(6,2,2,2,'#fbf7ec');A.put(8,2,'#f2a02e');A.put(6,0,'#d8382f');A.put(6,2,'#1a1a1a');A.fill(3,8,3,8,'#f2a02e');A.fill(5,8,5,8,'#f2a02e');}),
  egg:()=>pp('egg',3,4,A=>{A.ell(1,1.5,1.4,2,'#fbf2dc');}),
  tractor:()=>pp('tract2',36,22,A=>{A.rect(2,9,34,15,'#3a8a3a');A.rect(0,6,12,12,'#4a9a44');A.fill(1,7,4,8,'#f2e8a0');A.rect(4,2,5,6,'#5a5a5a');A.ell(27,15,6.5,6.5,'#2a2a2a');A.ell(27,15,2.6,2.6,'#e8c45a');A.ell(7,18,3.6,3.6,'#2a2a2a');A.ell(7,18,1.4,1.4,'#e8c45a');}),
  fenceBroken:()=>pp('fenceb',30,10,A=>{for(let x=0;x<30;x+=7)A.rect(x,x===14?4:0,x+2,9,'#a87a4a');A.rect(0,2,10,3,'#c49a6a');A.rect(20,2,29,3,'#c49a6a');A.rect(0,6,29,7,'#c49a6a');}),
  net:()=>pp('goal',22,14,A=>{A.rect(0,0,21,13,'#d8382f');A.fill(2,2,19,13,'#f6f8fa');for(let x=3;x<20;x+=3)A.fill(x,2,x,13,'#c8ccd4');for(let y=4;y<13;y+=3)A.fill(2,y,19,y,'#c8ccd4');}),
  hstick:()=>pp('hstick',10,12,A=>{for(let i=0;i<9;i++)A.put(1+Math.floor(i/3),i,'#c49a5a');A.fill(3,9,8,10,'#2a2a2a');}),
  puck:()=>pp('puck',4,2,A=>{A.rect(0,0,3,1,'#1a1a1a');}),
  hose:()=>pp('hose',14,8,A=>{for(let i=0;i<12;i++)A.put(i,6-Math.round(Math.sin(i*.5)*2),'#3a8a3a');A.fill(12,1,13,2,'#c8c8c8');}),
  wing:()=>pp('wing',9,11,A=>{A.ell(4,5,4,5,'#eaf4ff');A.fill(3,2,5,8,'#ffffff');A.put(2,6,'#b8d4f0');A.put(6,4,'#b8d4f0');}),
  pizza:()=>pp('pizza',16,10,A=>{A.rect(0,4,15,9,'#e0c8a0');A.shape((x,y)=>y<=4&&Math.abs(x-7.5)<=y*2+1,'#f2c14e','flat');A.put(6,2,'#d8382f');A.put(9,3,'#d8382f');}),
  board:()=>pp('board',20,12,A=>{A.rect(0,0,19,11,'#fbf7ec');for(let i=0;i<4;i++)A.fill(2,2+i*2,7,2+i*2,'#3a3a48');for(let i=0;i<5;i++)A.fill(10+i*2,3,10+i*2,7,'#d8382f');A.fill(9,6,18,6,'#d8382f');}),
  boardgame:()=>pp('bgame',22,8,A=>{A.rect(0,0,21,7,'#f4e8c8');for(let i=0;i<10;i++)A.fill(1+i*2,1,1+i*2,1,['#e0584f','#3d85c6','#5aa469','#f2c14e'][i%4]);A.fill(5,4,6,5,'#d8382f');A.fill(14,3,15,4,'#3d85c6');}),
  cookieT:()=>pp('ctray',16,5,A=>{A.rect(0,2,15,4,'#9aa0a8');for(let x=1;x<15;x+=4)A.ell(x+1,2,1.6,1.4,'#c88a46');}),
  flash:()=>pp('flash',6,3,A=>{A.rect(0,0,5,2,'#3a3a48');A.put(5,1,'#fff6c0');}),
  speaker:()=>pp('spk',8,12,A=>{A.rect(0,0,7,11,'#3a3a48');A.ell(4,7,2.6,2.6,'#5a5a6a');A.ell(4,2,1.4,1.4,'#5a5a6a');}),
  lightning(g,t){if((t%3)<.18){g.fillStyle='rgba(230,236,255,.55)';g.fillRect(0,0,PW,PH);g.fillStyle='#f6f8ff';let x=60,y=0;for(let i=0;i<8;i++){g.fillRect(x,y,1,4);x+=(i%2?-2:2);y+=4;}}},
  drawing(g){/* crayon castle, dragon and rainbow on a wall */const C=['#e0584f','#f2a02e','#f2c14e','#5aa469','#3d85c6'];g.lineWidth=1;for(let i=0;i<5;i++){g.strokeStyle=C[i];g.beginPath();g.arc(30,30,16-i,Math.PI,0);g.stroke();}
    g.fillStyle='#8a5ab0';g.fillRect(16,20,10,12);g.fillRect(15,16,3,4);g.fillRect(20,16,3,4);g.fillRect(24,16,3,4);g.fillStyle='#3a8a3a';g.fillRect(40,24,9,4);g.fillRect(47,21,4,3);g.fillRect(38,23,3,2);g.fillStyle='#f2a02e';g.fillRect(51,21,3,1);g.fillStyle='#3a8a3a';g.fillRect(42,22,2,2);g.fillRect(44,28,1,2);g.fillRect(47,28,1,2);}
};

/* ---------- the 36 scenes ---------- */
const SC={
 /* --- la maison --- */
 crepe:{bg:'kitchen',d(g,K,F,t){P(g,'fridge',88,46);P(g,'stove',72,46);P(g,'counter',47,42,0);C_(g,PT.crepe(),58,1);R_(g,58,0,11,1,'rgba(0,0,0,.15)');
   AD(g,F.dad,'idle',3,t*3,26,64);KD(g,K,'idle',3,0,48,66);C_(g,PT.pan(),52,54);FX.bub(g,'excl',50,30);AF(g,'cat',Math.floor(t*4),78,70);FX.note(g,20,30,t);FX.note(g,30,28,t,1);if((t%2)<1)FX.bub(g,'ha',30,20);FX.lines(g,60,8,3);}},
 gateau:{bg:'kitchenEve',d(g,K,F,t){P(g,'plant',88,50);AD(g,F.gma,'idle',3,t*2,62,58);P(g,'table',50,68);g.save();g.translate(50,52);g.rotate(-.12);g.drawImage(IM.r_cake,-10,-20);g.restore();
   KD(g,K,'idle',3,0,26,68);AD(g,F.mom,'idle',3,t*2,12,66);FX.heart(g,64,24,t);FX.heart(g,70,28,t+.5);FX.glow(g,50,36,16,'255,200,120',.3);}},
 biscuits:{bg:'kitchen',d(g,K,F,t){P(g,'fridge',88,46);P(g,'counter',22,42,0);C_(g,PT.jar(),12,22);C_(g,PT.jar(),20,22);C_(g,PT.cookieT(),48,24);
   AD(g,F.uncle,'idle',3,0,58,66);C_(g,PT.milk(),63,52);C_(g,PT.milk(),30,24);C_(g,PT.milk(),35,24);FX.bub(g,'excl',62,22);KD(g,K,'idle',3,0,34,66);if((t%1.6)<.8)FX.bub(g,'ha',38,32);}},
 lampe:{bg:'bedroomNight',d(g,K,F,t){P(g,'bed',36,68);KD(g,K,'idle',3,0,36,53,{cut:6,sh:0});R_(g,22,47,28,19,'#4a6ac8');DITH(g,22,47,28,19,'#5a7ad8');R_(g,22,47,28,1,'#7a9ae8');C_(g,PT.book(),32,44);
   FX.glow(g,36,46,14,'255,230,160',.5);R_(g,70,26,14,40,'#ffd88a');FX.glow(g,77,44,22,'255,210,120',.35);AD(g,F.mom,'idle',2,0,76,66);}},
 biblio:{bg:'library',d(g,K,F,t){P(g,'shelf_a',16,44,0);P(g,'shelf_b',48,44,0);P(g,'shelf_c',80,44,0);P(g,'readtable',70,64);AD(g,F.libr,'idle',3,t*2,72,48,{sh:0});
   AD(g,F.gpa,'idle',3,0,26,68);C_(g,PT.stack(),21,52);KD(g,K,'idle',3,0,46,68);C_(g,PT.card(),49,52);FX.spark(g,52,48,t);FX.spark(g,44,44,t+1);}},
 livre:{bg:'living',d(g,K,F,t){P(g,'xtree',82,54);AD(g,F.dad,'idle',3,t*2,12,66);AD(g,F.mom,'idle',3,t*2+1,26,66);AD(g,F.gma,'idle',3,t*2+2,62,66);KD(g,F.k1,'idle',3,0,74,68);
   KD(g,K,'idle',3,0,44,68);C_(g,PT.book(),40,52);if((t%1)<.5){FX.lines(g,6,30,2,'#f2c14e');FX.lines(g,68,30,2,'#f2c14e');}FX.spark(g,82,22,t);}},
 devoirs:{bg:'kitchen',d(g,K,F,t){P(g,'chair',24,62);P(g,'table',52,68);C_(g,PT.paper(),44,44);AF(g,'cat',Math.floor(t*4),54,52);for(let i=0;i<6;i++)R_(g,40+((i*13+Math.floor(t*3))%26),38+(i*5)%10,1,1,'#8a8a96');
   KD(g,K,'idle',3,0,78,68);FX.bub(g,'q',80,30);}},
 perdu:{bg:'snowNight',d(g,K,F,t){R_(g,60,30,20,10,'#5a3a4a');AF(g,'cat',Math.floor(t*3),70,40);FX.glow(g,70,36,10,'255,220,150',.25);
   AD(g,F.dad,'walk',0,t*5,24,66);C_(g,PT.flash(),29,50);FX.cone(g,34,51,66,38,7,.3);KD(g,K,'walk',0,t*6,38,68);FX.snow(g,t);FX.night(g,.25);}},
 boite:{bg:'living',d(g,K,F,t){C_(g,PT.cathouse(),10,48);AF(g,'cat',Math.floor(t*3),58,63);C_(g,PT.box(),48,55);for(let i=0;i<5;i++)R_(g,30+i*7,62+(i%2)*3,3,2,['#e0584f','#f2c14e','#3d85c6'][i%3]);
   KD(g,K,'idle',3,0,80,68);if((t%1.6)<.8)FX.bub(g,'ha',82,30);}},
 /* --- l'école --- */
 volcan:{bg:'classroom',d(g,K,F,t){P(g,'blackboard',30,36,0);P(g,'alphabet',72,30,0);P(g,'arttable',48,66);C_(g,PT.volcano(),40,40);const k=Math.abs(Math.sin(t*1.5));
   g.fillStyle='#e8402f';for(let i=0;i<10;i++){const a=-Math.PI/2+(i-4.5)*.22,r=6+k*28*(.6+(i%3)*.2);g.fillRect(Math.round(49+Math.cos(a)*r*.5),Math.round(40+Math.sin(a)*r),2,2);}R_(g,46,0,6,Math.round(k*40),'rgba(232,64,47,.85)');
   AD(g,F.teach,'idle',3,0,80,66);FX.bub(g,'excl',84,28);KD(g,K,'idle',3,0,20,68);C_(g,PT.ribbon(),24,50);}},
 dino:{bg:'museum',d(g,K,F,t){P(g,'dino',30,64);C_(g,PT.speaker(),84,14);for(let i=0;i<3;i++){g.strokeStyle=`rgba(60,40,80,${.6-i*.15})`;g.beginPath();g.arc(84,20,4+i*3+((t*6)%3),Math.PI*.7,Math.PI*1.3);g.stroke();}
   KD(g,F.k1,'idle',2,0,76,68);KD(g,K,'walk',0,t*10,62,68);FX.bub(g,'excl',56,30);}},
 loupe:{bg:'school',d(g,K,F,t){for(let i=0;i<7;i++)R_(g,20+((i*11+Math.floor(t*4))%40),64+(i%3),1,1,'#2a1a10');P(g,'beetle2',52,64);KD(g,K,'idle',3,0,34,66);
   C_(g,PT.loupe(),42,46);g.save();g.beginPath();g.arc(46,50,3,0,7);g.clip();g.drawImage(IM.r_beetle2,40,44,16,13);g.restore();C_(g,PT.jarb(),70,58);AF(g,'butterfly',Math.floor(t*6),78,40);}},
 peinture:{bg:'artroom',d(g,K,F,t){P(g,'easel_paint',16,58);P(g,'arttable',62,58);C_(g,PT.puddle(),28,62);g.save();g.translate(40,60);g.rotate(1.2);C_(g,PT.pot(),-3,-3);g.restore();
   KD(g,K,'idle',3,0,46,68);R_(g,42,66,8,2,'#f2c43a');AD(g,F.teachm,'idle',2,0,84,66);if((t%2)<1)FX.bub(g,'ha',80,26);}},
 concours:{bg:'library',d(g,K,F,t){P(g,'shelf_a',14,44,0);P(g,'shelf_c',82,44,0);C_(g,PT.frame(),40,12);C_(g,PT.ribbon(),58,14);AD(g,F.teach,'idle',3,t*2,70,66);
   KD(g,K,'idle',3,0,46,68);if((t%1)<.6){FX.lines(g,30,46,2,'#f2c14e');}FX.confetti(g,t,10);}},
 mur:{bg:'bedroom',d(g,K,F,t){PT.drawing(g);P(g,'bunk',82,60);KD(g,K,'idle',2,0,40,66);C_(g,PT.crayon(),34,50);AD(g,F.mom,'idle',2,0,64,66);C_(g,PT.camera(),56,40);if((t%2)<.15)FX.glow(g,60,42,24,'255,255,255',.9);}},
 noel:{bg:'stage',d(g,K,F,t){P(g,'xtree',78,48);P(g,'mic',44,50);KD(g,K,'idle',3,0,52,50);FX.note(g,58,30,t);FX.note(g,64,32,t,1);
   C_(g,PT.audience(),0,60);AD(g,F.gma,'idle',3,0,28,72,{cut:14,sh:0});FX.heart(g,32,52,t);}},
 batterie:{bg:'basement',d(g,K,F,t){P(g,'drums',40,62);KD(g,K,'act',3,t*8,40,54,{sh:0});FX.note(g,26,34,t);FX.note(g,54,30,t,1);FX.note(g,34,26,t,2);
   R_(g,74,10,18,36,'#6a4a3a');R_(g,76,12,14,34,'#ffd88a');FX.glow(g,83,30,18,'255,220,150',.3);AD(g,F.neigh,'idle',2,0,82,58);C_(g,IM.r_guitar,74,30);}},
 piano:{bg:'living',d(g,K,F,t){P(g,'piano',48,50);P(g,'plant',88,50);AD(g,F.gpa,'idle',1,0,42,66);KD(g,K,'idle',1,0,56,68);FX.note(g,40,18,t);FX.note(g,58,16,t,1);
   AD(g,F.mom,'idle',3,t*2,14,62);AD(g,F.dad,'idle',3,t*2+1,80,62);FX.heart(g,46,30,t);}},
 /* --- les jeux et les sports --- */
 match:{bg:'diamond',d(g,K,F,t){const j=Math.abs(Math.sin(t*6))*4;SH(g,20,64,5,1.4);KD(g,F.k1,'idle',3,0,20,64-j,{sh:0});SH(g,74,64,5,1.4);KD(g,F.k2,'idle',3,0,74,64-Math.abs(Math.sin(t*6+1))*4,{sh:0});
   KD(g,K,'walk',0,t*10,46,66);P(g,'trophy',62,52);FX.confetti(g,t);}},
 balle:{bg:'diamond',d(g,K,F,t){const k=(t*.8)%1;KD(g,K,'idle',3,0,48,64);if(k<.6){const x=90-k*70,y=10+k*55;C_(g,IM.r_ball,x,y);}else{FX.stars(g,48,36,t);}
   AF(g,'butterfly',Math.floor(t*6),24,30);AF(g,'butterfly',Math.floor(t*6)+2,70,22);FX.bub(g,'excl',56,26);}},
 circuit:{bg:'diamond',d(g,K,F,t){KD(g,K,'idle',2,0,60,64);g.save();g.translate(57,52);g.rotate(-.9);g.drawImage(IM.r_bat,-5,-20);g.restore();const k=(t*.6)%1;C_(g,IM.r_ball,60-k*58,40-Math.sin(k*Math.PI)*34);for(let i=1;i<5;i++)R_(g,60-(k-i*.03)*58,40-Math.sin((k-i*.03)*Math.PI)*34,1,1,'rgba(255,255,255,.7)');
   AD(g,F.dad,'idle',3,t*4,84,40,{sh:0});FX.bub(g,'excl',76,10);}},
 cour:{bg:'rink',d(g,K,F,t){AD(g,F.dad,'idle',0,0,14,50);C_(g,PT.hose(),20,40);for(let i=0;i<4;i++)R_(g,34+i*2,44+(i*3+Math.floor(t*8))%5,1,1,'#bfe4ff');
   const x=40+Math.sin(t*1.2)*22;KD(g,K,'walk',Math.cos(t*1.2)>0?0:2,t*6,x,66);FX.spark(g,60,12,t);}},
 but:{bg:'arena',d(g,K,F,t){C_(g,PT.net(),70,44);const k=(t*.7)%1;C_(g,PT.puck(),30+k*48,60-k*6);if(k>.85){R_(g,78,36,6,6,'#ff3a2a');FX.glow(g,81,39,12,'255,60,40',.6);}
   KD(g,K,'idle',0,0,26,64);C_(g,PT.hstick(),28,52);KD(g,F.k2,'idle',2,0,52,70);KD(g,F.k3,'idle',3,0,12,70);}},
 flocon:{bg:'arena',d(g,K,F,t){g.fillStyle='rgba(10,10,30,.45)';g.fillRect(0,0,PW,PH);FX.glow(g,48,56,22,'255,255,230',.55);C_(g,PT.wing(),39,40);KD(g,K,'idle',3,0,48,64);C_(g,PT.wing(),66,60);
   C_(g,PT.audience(),0,2);if((t%1)<.5){FX.lines(g,10,20,2,'#f2c14e');FX.lines(g,80,20,2,'#f2c14e');}FX.spark(g,54,40,t);}},
 record:{bg:'livingNight',d(g,K,F,t){P(g,'tv',48,40,0);g.fillStyle=(t%1)<.5?'#f2c14e':'#5aa469';g.fillRect(38,26,20,10);g.fillStyle='#2a1c40';g.fillRect(41,29,2,4);g.fillRect(45,29,1,4);g.fillRect(48,29,3,4);
   FX.glow(g,48,32,26,'140,200,255',.35);P(g,'beanbag',40,68);KD(g,K,'idle',3,0,40,58,{sh:0});C_(g,IM.r_console,22,50);AD(g,F.bro,'walk',0,t*6,82,62);FX.confetti(g,t,6);}},
 panne:{bg:'livingNight',d(g,K,F,t){FX.night(g,.55,'8,6,14');C_(g,PT.boardgame(),36,58);AF(g,'candle',Math.floor(t*8),30,58);AF(g,'candle',Math.floor(t*8)+1,64,58);FX.glow(g,30,48,26,'255,190,90',.55);FX.glow(g,64,48,26,'255,190,90',.55);
   AD(g,F.mom,'sit',3,0,18,62);AD(g,F.dad,'sit',2,0,78,62);KD(g,K,'idle',1,0,48,72);if((t%1.6)<.8)FX.bub(g,'ha',52,40);}},
 tournoi:{bg:'basement',d(g,K,F,t){C_(g,PT.board(),70,10);P(g,'tv',30,34,0);FX.glow(g,30,26,18,'140,200,255',.3);C_(g,PT.pizza(),40,60);KD(g,F.k1,'idle',1,0,16,66);KD(g,F.k2,'idle',1,0,60,66);KD(g,K,'idle',1,0,30,70);
   AD(g,F.dad,'idle',1,0,82,66);if((t%1)<.5)FX.bub(g,'ha',84,26);}},
 /* --- les vacances --- */
 guimauve:{bg:'camp',d(g,K,F,t){C_(g,PT.tent(),4,38);C_(g,PT.logs(),34,62);C_(g,PT.fire(t),36,52);FX.glow(g,41,56,24,'255,170,60',.5);KD(g,K,'idle',2,0,62,66);C_(g,PT.stick(),48,52);
   const k=(t*.7)%1;C_(g,PT.marsh(),48+k*30,50-Math.sin(k*Math.PI)*18);FX.burst(g,Math.round(49+k*30),Math.round(51-Math.sin(k*Math.PI)*18),t,'#fff0a0','#f2602a');AD(g,F.uncle,'idle',2,0,86,66);}},
 orage:{bg:'campRain',d(g,K,F,t){C_(g,PT.tent(),8,40);g.fillStyle='rgba(80,120,170,.45)';g.fillRect(8,60,32,4);C_(g,PT.car(),56,50);R_(g,65,52,3,3,'#2a2030');R_(g,74,53,2,2,'#2a2030');FX.glow(g,70,52,16,'255,220,150',.25);FX.rain(g,t);PT.lightning(g,t);}},
 raton:{bg:'camp',d(g,K,F,t){FX.night(g,.35);C_(g,PT.tentOpen(),6,40);KD(g,K,'idle',0,0,22,58,{cut:12,sh:0});C_(g,PT.flash(),26,50);FX.cone(g,31,51,66,52,8,.32);
   P(g,'cooler',68,66);C_(g,PT.raccoon(),61,40+wobble(t));C_(g,PT.bread(),70,44+wobble(t));FX.bub(g,'excl',14,30);}},
 poisson:{bg:'fog',d(g,K,F,t){C_(g,PT.dock(),0,50);AD(g,F.gpa,'sit',0,0,16,52);C_(g,IM.r_bucket,26,40);KD(g,K,'idle',0,0,40,52);C_(g,PT.rodbent(),42,34);g.strokeStyle='#e8e8e8';g.beginPath();g.moveTo(56,35);g.lineTo(66,50+wobble(t,2));g.stroke();
   C_(g,PT.pike(),60,48+wobble(t,2));for(let i=0;i<3;i++)R_(g,58+i*7,58,4,1,'#b8d8e8');}},
 canot:{bg:'lake',d(g,K,F,t){g.save();g.translate(40,52);g.rotate(.6+Math.sin(t*2)*.05);C_(g,PT.canoe(),-15,-4);g.restore();KD(g,K,'idle',3,0,30,56,{cut:16,sh:0});AD(g,F.aunt,'idle',3,0,54,54,{cut:18,sh:0});
   for(let i=0;i<6;i++)R_(g,24+i*7,46-((t*3+i)%2),2,2,'#e8f6ff');P(g,'lily',80,62,0);AF(g,'frog',Math.floor(t*5),80,60);}},
 chateau:{bg:'beach',d(g,K,F,t){C_(g,PT.boat(),62,22);C_(g,PT.castle(),34,40);KD(g,K,'idle',3,0,22,66);KD(g,F.sis,'idle',3,0,74,66);const k=(t*.35)%1;
   g.fillStyle='rgba(230,246,255,.85)';g.fillRect(0,40,Math.round(k*30),2);g.fillStyle='rgba(120,190,230,.6)';g.fillRect(0,42,Math.round(k*24),3);}},
 poules:{bg:'farm',d(g,K,F,t){C_(g,PT.hay(),6,42);AD(g,F.gpa,'idle',0,0,14,52,{rot:-1.3,sh:0});const x=30+((t*18)%40);KD(g,K,'walk',0,t*12,x,66);for(let i=0;i<3;i++)C_(g,PT.chicken(),x-16-i*8,58+(i%2)*3-Math.abs(Math.sin(t*10+i))*2);
   C_(g,IM.r_basket,80,52);C_(g,PT.egg(),88,64);FX.bub(g,'excl',x+2,34);if((t%1.4)<.7)FX.bub(g,'ha',18,24);}},
 tracteur:{bg:'field',d(g,K,F,t){C_(g,PT.fenceBroken(),62,48);const b=wobble(t,1);AD(g,F.gpa,'idle',3,0,34,54+b,{sh:0});KD(g,K,'idle',3,0,44,55+b,{sh:0});C_(g,PT.tractor(),14,40+b);SH(g,30,64,16,2);
   for(let i=0;i<3;i++)R_(g,10-i*3,44-i*4-(t*6+i)%3,2,2,'rgba(200,200,200,.6)');FX.stars(g,42,24,t);}},
 aurores:{bg:'aurora',d(g,K,F,t){AD(g,F.gma,'idle',3,0,34,62,{rot:-Math.PI/2,sh:0});KD(g,K,'idle',3,0,50,62,{rot:-Math.PI/2,sh:0});FX.spark(g,20,10,t);FX.spark(g,70,6,t+1);}}
};
function paintScene(id,K,t){const c=document.createElement('canvas');c.width=PW;c.height=PH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const S=SC[id];BG[S.bg](g,t||0);S.d(g,K,family(),t||0);return c;}
