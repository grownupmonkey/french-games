/* ===== Mon style: title, avatar, intro, the event (consequences), result, reflection, bilan, start ===== */
const BY={entrevue:'ines',randonnee:'theo',soiree:'ines',soccer:'theo',mariage:'ines'};
const LAB={
 entrevue:{haut:'Un haut habillé',bas:'Un bas habillé',souliers:'Des souliers habillés',froid:'Un manteau assez chaud'},
 randonnee:{pluie:'Un manteau imperméable',pieds:'Des chaussures imperméables',bas:'Un bas pratique',rouge:'Pas de rouge pour Théo'},
 soiree:{tenue:'Une tenue décontractée',souliers:'Des chaussures décontractées',vert:'Quelque chose de vert'},
 soccer:{haut:'Un haut de sport',bas:'Un bas de sport',pieds:'Des chaussures de sport',soleil:'Un chapeau contre le soleil',manteau:'Pas de manteau trop chaud'},
 mariage:{haut:'Un haut habillé',bas:'Un bas habillé',manteau:'Un manteau assez chaud',pieds:'Des chaussures pour la neige',chaud:'Une tuque ou un foulard'}};
function pickEvent(){const prev=LS.get(SAVE+'.last',null);const pool=EVENTS.filter(e=>e.id!==prev);return rnd(pool.length?pool:EVENTS);}
function newGame(ev){G.ev=ev||pickEvent();LS.set(SAVE+'.last',G.ev.id);G.size=rnd(SIZES);G.pick={};G.attempts=0;G.failTotal=0;G.last=null;G.station=null;G.reflect={};}

/* ---------- title ---------- */
function ensureBG(){if(!STOREBG){STOREBG=buildStoreBG();STOREL=lightLayer('rgb(252,240,232)',[[70,46,90,'255,226,200',.30],[187,40,70,'255,224,180',.34],[288,40,70,'255,226,210',.28],[404,44,86,'255,230,190',.30]]);}}
function startTitle(){
  mode='title';clearUI();ensureBG();
  onFrame=()=>{ctx.drawImage(STOREBG,0,0);PROPS.map(p=>({y:p.base,f:()=>p.draw()})).sort((a,b)=>a.y-b.y).forEach(o=>o.f());
    shadow(300,206,6,2,.3);spr(AV.me||(AV.me=compose(look)),'walk',3,Math.floor(T*8),300,206);applyLight(STOREL,.5,'40,20,20');ctx.fillStyle='rgba(30,12,30,.45)';ctx.fillRect(0,0,W,H);};
  const have=!!savedLook()&&!!look.name,best=LS.get(SAVE+'.best',0);
  el(`<div class="title"><div class="tlogo">Mon style</div><div class="tsub">La colocation · jeu 3</div><p class="tp">Un événement approche. Lis bien les étiquettes et choisis la bonne tenue !</p>
    <div class="tbtns">${have?`<button class="btn" id="tGo">Jouer avec ${esc(look.name)}</button><button class="btn sec" id="tAv">Changer d’avatar</button>`:`<button class="btn" id="tAv">Créer mon avatar</button>`}</div>
    ${best?`<div class="tbest">Meilleur score : ${best} / 100</div>`:''}<div class="tkeys">Souris ou flèches · E pour regarder un rayon</div></div>`);
  if(have)$('#tGo').onclick=()=>{actx();sfx('ok');buildAv();startIntro();};$('#tAv').onclick=()=>{actx();sfx('ok');startCreator();};
}

/* ---------- avatar creator (same parts as Ma semaine and Le marché; the avatar is shared between the 30-3Y games) ---------- */
let crDir=3;
function startCreator(){mode='creator';clearUI();ensureBG();onFrame=()=>{ctx.drawImage(STOREBG,0,0);ctx.fillStyle='rgba(30,12,30,.7)';ctx.fillRect(0,0,W,H);};buildCreator();}
function prevCanvas(l,dir){const c=document.createElement('canvas');c.width=16;c.height=32;c.className='pv';const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(compose(l),dir*6*16,0,16,32,0,0,16,32);return c;}
function buildCreator(){closePanel('creator');
  const cl=()=>JSON.parse(JSON.stringify(look)),R=n=>Array.from({length:n},(_,k)=>k+1);
  el(`<div class="creator" id="creator"><h2>Mon avatar</h2><div class="cr-main"><div class="cr-big" id="crBig"></div><div class="cr-opts" id="crOpts"></div></div></div>`);
  const big=prevCanvas(look,crDir);big.className='pvbig';$('#crBig').appendChild(big);
  const dirs=document.createElement('div');dirs.className='cr-dir';[['Face',3],['Dos',1],['Gauche',2],['Droite',0]].forEach(([t,v])=>{const b=document.createElement('button');b.textContent=t;b.className=crDir===v?'sel':'';b.onclick=()=>{crDir=v;buildCreator();};dirs.appendChild(b);});$('#crBig').appendChild(dirs);
  const o=$('#crOpts');
  const grp=(title,ids,cur,set,mkf)=>{const d=document.createElement('div');d.className='grp';d.innerHTML=`<h3>${title}</h3>`;const rw=document.createElement('div');rw.className='opts';
    ids.forEach(i=>{const b=document.createElement('button');b.className='opt'+(i===cur?' sel':'');b.appendChild(prevCanvas(mkf(i),crDir));b.onclick=()=>{set(i);buildCreator();};rw.appendChild(b);});d.appendChild(rw);o.appendChild(d);};
  grp('Peau',R(9),look.body,v=>look.body=v,i=>Object.assign(cl(),{body:i}));
  grp('Yeux',R(7),look.eyes,v=>look.eyes=v,i=>Object.assign(cl(),{eyes:i}));
  grp('Coiffure',R(6),look.hair[0],v=>look.hair[0]=v,i=>Object.assign(cl(),{hair:[i,look.hair[1]]}));
  grp('Couleur',R(3),look.hair[1],v=>look.hair[1]=v,i=>Object.assign(cl(),{hair:[look.hair[0],i]}));
  const nm=document.createElement('div');nm.className='namerow';nm.innerHTML=`<h3>Prénom</h3><input type="text" id="nm" maxlength="14" value="${esc(look.name||'')}" placeholder="Ton prénom"><span class="acc">Accord :</span><span class="tog"><button data-g="m" class="${look.g==='m'?'sel':''}">prêt</button><button data-g="f" class="${look.g==='f'?'sel':''}">prête</button></span><button class="btn" id="crOk">Entrer dans la boutique ▶</button>`;o.appendChild(nm);
  $('#nm').oninput=ev=>look.name=ev.target.value;$$('.tog button').forEach(b=>b.onclick=()=>{look.g=b.dataset.g;buildCreator();});
  $('#crOk').onclick=()=>{look.name=($('#nm').value||'').trim()||'Alex';LS.set('jeuxFr30.look',look);buildAv();startIntro();};
}

/* ---------- intro: a roommate hands you the event card ---------- */
function startIntro(ev){
  newGame(ev);mode='intro';clearUI();ensureBG();onFrame=()=>{ctx.drawImage(STOREBG,0,0);ctx.fillStyle='rgba(30,12,30,.6)';ctx.fillRect(0,0,W,H);};
  const E=G.ev,by=BY[E.id]==='theo'?'Théo':'Inès';
  el(`<div class="intro"><div class="ines"><canvas id="inCv" width="16" height="32"></canvas></div><div class="ibox"><b>${by}</b><p>Salut ${esc(look.name||'')} ! ${esc(E.say)}</p><p>Voici ta carte : <em>${esc(E.titre)}</em>, ${esc(E.quand)}.</p><p class="small">Lis bien la carte et les étiquettes : la température, le code vestimentaire, la matière, la taille.</p><button class="btn" id="inGo">Aller à la boutique →</button></div></div>`);
  const g=$('#inCv').getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(BY[E.id]==='theo'?AV.theo:AV.ines,3*6*16,0,16,32,0,0,16,32);
  $('#inGo').onclick=()=>{sfx('ok');fadeTo(()=>{clearUI();startStore(true);setTimeout(openEvent,500);});};
}

/* ---------- the event: backdrops (pixel scenes: stepped skies, outlined three-tone props, light from the top left) ---------- */
const BD={};
function tint(src,col,a){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c;}
function bdBase(fn){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;fn(g);return c;}
/* stepped gradient: hard bands with a checker dither on each seam */
function sband(g,x,y,w,h,cols){const n=cols.length,bh=h/n;cols.forEach((c,i)=>{g.fillStyle=c;g.fillRect(x,Math.round(y+i*bh),w,Math.ceil(bh)+1);});
  for(let i=1;i<n;i++){const yy=Math.round(y+i*bh);for(let xx=x;xx<x+w;xx++){g.fillStyle=((xx+yy)&1)?cols[i-1]:cols[i];g.fillRect(xx,yy,1,1);g.fillStyle=((xx+yy)&1)?cols[i]:cols[i-1];g.fillRect(xx,yy-1,1,1);}}}
/* a ridge/hill: per-column fill so edges stay crisp (no antialiasing) */
function ridge(g,pts,col,hl,bot){bot=bot||H;for(let x=pts[0][0];x<=pts[pts.length-1][0];x++){let y=pts[0][1];for(let i=1;i<pts.length;i++){if(x<=pts[i][0]){const[x0,y0]=pts[i-1],[x1,y1]=pts[i];y=y0+(y1-y0)*(x-x0)/(x1-x0);break;}}y=Math.round(y);g.fillStyle=col;g.fillRect(x,y,1,bot-y);if(hl){g.fillStyle=hl;g.fillRect(x,y,1,1);}}}
const put=(g,s,x,y)=>g.drawImage(s,Math.round(x),Math.round(y));
const gsh=(g,cx,cy,rx,ry,a)=>{g.fillStyle=`rgba(30,18,10,${a||.24})`;g.beginPath();g.ellipse(Math.round(cx),Math.round(cy),rx,ry,0,0,7);g.fill();};
const planks=(g,y0,c1,c2,seam,rowH)=>{for(let y=y0,r=0;y<H;y+=rowH,r++){g.fillStyle=r%2?c2:c1;g.fillRect(0,y,W,rowH);g.fillStyle=seam;g.fillRect(0,y,W,1);for(let x=(r*37)%61;x<W;x+=61)g.fillRect(x,y,1,rowH);}};
const tri=(A,cx,y0,y1,hw0,grow,col,mode)=>A.shape((x,y)=>y>=y0&&y<=y1&&Math.abs(x-cx)<=hw0+(y-y0)*grow,col,mode||'flat');
const PINE=(c1,c2,snow,s)=>mk(26,40,A=>{A.rect(11,34,14,39,'#6a4428');for(let k=0;k<4;k++){tri(A,12.5,3+k*8,15+k*8,1.2+k*.8,.5,k%2?c2:c1);if(snow)A.fill(11-k,3+k*8,14+k,4+k*8,'#f2f6fb');}});
const BUSH=(c)=>mk(20,12,A=>{A.ell(10,7,9,5,c,'round');A.put(6,4,shade(c,.4));A.put(14,5,shade(c,.3));});
const CLOUD=(c)=>mk(46,16,A=>{A.ell(12,10,10,5,c,'round');A.ell(24,7,12,6,c,'round');A.ell(35,10,10,5,c,'round');});

BD.entrevue=()=>bdBase(g=>{
  g.fillStyle='#ecdcbe';g.fillRect(0,0,W,106);for(let y=0;y<106;y+=2)for(let x=(y/2)%2*2;x<W;x+=4){g.fillStyle='#e6d4b4';g.fillRect(x,y,1,1);}
  g.fillStyle='#6f918c';g.fillRect(0,106,W,30);g.fillStyle='#f4ead2';g.fillRect(0,104,W,3);g.fillStyle='#d8c8a8';g.fillRect(0,107,W,1);
  for(let x=10;x<W;x+=44){g.fillStyle='#5a7c78';g.fillRect(x,114,34,16);g.fillStyle='#82a6a0';g.fillRect(x,114,34,1);g.fillRect(x,114,1,16);}
  g.fillStyle='#5a3a20';g.fillRect(0,136,W,5);g.fillStyle='#7a5030';g.fillRect(0,136,W,1);
  planks(g,141,'#b88850','#ae7d46','#7a5030',11);
  /* rug */put(g,mk(190,56,A=>{A.rect(0,0,189,55,'#4f6f8e');A.rect(6,6,183,49,'#5f84a4');A.rect(12,12,177,43,'#4f6f8e');for(let x=14;x<176;x+=8)A.put(x,27,'#8fb0c8');}),150,206);
  /* window + curtains */gsh(g,106,138,52,3,.18);
  put(g,mk(98,72,A=>{A.rect(0,0,97,71,'#8a5a30');A.fill(4,4,93,22,'#8fbde0');A.fill(4,23,93,40,'#a9d0ea');A.fill(4,41,93,63,'#c9e4f2');A.fill(12,12,28,14,'#ffffff');A.fill(16,10,24,11,'#ffffff');A.fill(62,30,80,32,'#ffffff');A.fill(47,4,50,63,'#6a4222');A.fill(4,33,93,35,'#6a4222');A.fill(4,4,93,4,'#c9e6f6');A.rect(-1,64,97,71,'#a8754a');}),57,36);
  put(g,mk(14,70,A=>{A.rect(0,0,13,69,'#b9503f');for(const x of[3,7,11])A.fill(x,2,x,66,shade('#b9503f',-.22));A.fill(1,2,1,66,shade('#b9503f',.25));}),40,34);
  put(g,mk(14,70,A=>{A.rect(0,0,13,69,'#b9503f');for(const x of[3,7,11])A.fill(x,2,x,66,shade('#b9503f',-.22));A.fill(1,2,1,66,shade('#b9503f',.25));}),145,34);
  /* certificate + clock on the wall (clear of the title banner) */
  put(g,mk(34,26,A=>{A.rect(0,0,33,25,'#8a5a30');A.fill(3,3,30,22,'#fffaf0');A.fill(6,7,27,8,'#c9b27a');A.fill(6,12,22,13,'#c9b27a');A.fill(6,17,18,18,'#c9b27a');A.ell(26,18,3,3,'#b0463c','round');}),322,38);
  put(g,mk(20,20,A=>{A.ell(10,10,9,9,'#8a5a30');A.ell(10,10,7,7,'#fffaf0','none');A.fill(10,5,10,10,'#2a1c10');A.fill(10,10,14,10,'#2a1c10');}),372,40);
  /* bookshelf */gsh(g,430,166,28,3,.22);
  put(g,mk(54,100,A=>{A.rect(0,0,53,99,'#8a5a30');for(const y of[4,32,60,88]){A.rect(3,y,50,y+4,'#a8754a');}
    const cols=['#b0463c','#4f8a6a','#d6a640','#4a6a9a','#8a4a7a','#e8dcc0'];for(const[y0,y1]of[[6,31],[34,59],[62,87]]){let x=4;let i=y0;while(x<48){const w=3+((x*7+y0)%3);const h=y1-y0-((x*5)%6);A.fill(x,y1-h,x+w-1,y1,cols[(x+y0)%6]);A.fill(x,y1-h,x,y1,shade(cols[(x+y0)%6],.3));x+=w+1;}}}),404,64);
  /* plant */gsh(g,176,142,13,3,.22);
  put(g,mk(24,38,A=>{A.rect(5,26,18,37,'#b86a4a');A.fill(5,26,18,28,'#d98a68');for(const[x,y,w]of[[12,6,4],[7,12,4],[17,12,4],[10,18,4],[15,19,4],[12,2,3]])A.ell(x,y,w,5,'#3a8f4a','round');}),164,106);
  /* desk */gsh(g,344,212,76,5,.28);
  put(g,mk(152,56,A=>{A.rect(0,0,151,9,'#b88048');A.fill(2,1,149,1,'#d4a068');A.rect(4,9,147,23,'#8a5a30');A.fill(60,12,90,20,'#6a4222');A.fill(73,15,77,16,'#d6a640');A.rect(8,23,14,55,'#6a4222');A.rect(137,23,143,55,'#6a4222');}),268,160);
  put(g,mk(28,18,A=>{A.rect(0,0,27,13,'#aab2c0');A.ell(13,6,3,3,'#e6eaf0','round');A.rect(-1,13,27,16,'#7e8696');}),300,144);
  put(g,mk(10,10,A=>{A.rect(1,1,8,9,'#e8dcc0');A.fill(9,3,9,7,'#e8dcc0');A.fill(2,2,7,3,'#6a3a1a');}),372,152);
  put(g,mk(26,5,A=>{A.rect(0,0,25,4,'#fffaf0');A.fill(3,2,18,2,'#c9b27a');}),396,156);
});
BD.randonnee=()=>bdBase(g=>{
  sband(g,0,0,W,128,['#8393a8','#95a5b8','#a8b6c6','#bcc8d4','#cdd6de']);
  for(const[x,y,c]of[[30,18,'#aab6c6'],[150,34,'#9aa8ba'],[300,14,'#b4c0ce'],[400,40,'#9ca9bb']])put(g,CLOUD(c),x,y);
  ridge(g,[[0,96],[60,66],[110,92],[200,50],[290,100],[360,70],[480,96]],'#6d7e92','#8696aa',140);
  for(const[x,y]of[[200,50],[360,70],[60,66]]){g.fillStyle='#e8eef4';g.fillRect(x-6,y+1,12,2);g.fillRect(x-3,y-1,6,2);}
  ridge(g,[[0,118],[80,96],[170,122],[260,102],[360,124],[480,100]],'#587a70','#78998c',150);
  ridge(g,[[0,132],[120,126],[240,134],[380,126],[480,132]],'#4a7a48','#6a9a60',270);
  for(let y=134,i=0;y<H;y+=10,i++){g.fillStyle=i%2?'#437042':'#4a7a48';g.fillRect(0,y,W,10);}
  /* trail: crisp trapezoid */
  for(let y=150;y<H;y++){const t=(y-150)/120,x0=Math.round(200-t*140),x1=Math.round(282+t*100);g.fillStyle='#7a5a3a';g.fillRect(x0-1,y,x1-x0+3,1);g.fillStyle='#a58462';g.fillRect(x0+1,y,x1-x0-1,1);if((y&3)===0){g.fillStyle='#8f6e4c';g.fillRect(x0+6+(y*7)%50,y,5,1);}}
  for(const[x,y,w]of[[170,250,3],[290,236,2],[240,206,2],[216,224,3],[330,262,3]])put(g,mk(w*3,w*2+2,A=>{A.ell(w*1.5,w+1,w*1.4,w,'#8a8a90','round');}),x,y);
  const P1=PINE('#2f5f40','#3b7249',false);
  for(const[x,y]of[[14,128],[70,120],[116,132],[392,124],[434,130],[330,118],[284,116]])put(g,P1,x,y);
  gsh(g,52,196,16,3);gsh(g,448,204,16,3);
  put(g,PINE('#264f36','#2f6040',false),40,160);put(g,PINE('#264f36','#2f6040',false),436,168);
  for(const[x,y]of[[120,236],[372,240],[96,214]])put(g,BUSH('#3f8040'),x,y);
  /* signpost */put(g,mk(30,40,A=>{A.rect(13,6,16,39,'#6a4428');A.rect(2,6,26,14,'#a8754a');A.fill(5,10,22,10,'#6a4428');}),392,172);
  gsh(g,407,212,10,2);
});
BD.soiree=()=>bdBase(g=>{
  g.fillStyle='#36666c';g.fillRect(0,0,W,112);for(let y=2;y<112;y+=8)for(let x=(y/8)%2*8+2;x<W;x+=16){g.fillStyle='#3e7278';g.fillRect(x,y,2,2);g.fillRect(x-1,y+1,4,0);}
  g.fillStyle='#6a4a30';g.fillRect(0,112,W,26);g.fillStyle='#e6c26a';g.fillRect(0,110,W,3);g.fillStyle='#b8923e';g.fillRect(0,113,W,1);
  for(let x=8;x<W;x+=40){g.fillStyle='#5a3c26';g.fillRect(x,118,28,14);g.fillStyle='#7a5a3c';g.fillRect(x,118,28,1);}
  g.fillStyle='#4a2f1c';g.fillRect(0,138,W,5);
  planks(g,143,'#a97a52','#9c6f48','#6a4428',12);
  put(g,mk(200,56,A=>{A.rect(0,0,199,55,'#8a2f40');A.rect(6,6,193,49,'#a93d52');A.rect(12,12,187,43,'#8a2f40');for(let x=14;x<186;x+=8)A.put(x,27,'#e6c26a');}),120,206);
  /* night window */put(g,mk(60,46,A=>{A.rect(0,0,59,45,'#6a4428');A.fill(4,4,55,41,'#1f2c52');A.fill(4,4,55,12,'#18244a');A.fill(28,4,31,41,'#6a4428');A.fill(4,22,55,24,'#6a4428');for(const[x,y]of[[10,9],[40,14],[18,30],[46,34],[34,8]])A.put(x,y,'#fff4c8');A.ell(46,12,4,4,'#fff0b0','round');}),60,44);
  /* picture */put(g,mk(42,32,A=>{A.rect(0,0,41,31,'#e6c26a');A.fill(4,4,37,27,'#fbe9d0');A.ell(14,18,6,6,'#4a9a58','round');A.ell(26,16,5,5,'#e88b9c','round');A.fill(8,24,32,26,'#7a5030');}),330,40);
  /* string lights */for(let x=0;x<=W;x+=2){const y=22+Math.round(Math.sin(x/W*Math.PI*3)*7+Math.abs(Math.sin(x/76))*5);g.fillStyle='#4a3a2a';g.fillRect(x,y,2,1);}
  for(let x=14,i=0;x<W;x+=26,i++){const y=24+Math.round(Math.sin(x/W*Math.PI*3)*7+Math.abs(Math.sin(x/76))*5);const c=['#ffd88a','#ff9eb0','#9ee6d4','#ffe9a0'][i%4];g.fillStyle='rgba(255,220,150,.22)';g.fillRect(x-4,y-2,9,9);g.fillStyle=c;g.fillRect(x-1,y+2,3,4);g.fillStyle='#fff';g.fillRect(x-1,y+2,1,1);}
  /* balloons */for(const[x,y,c]of[[24,92,'#d6465a'],[40,84,'#e6b43a'],[32,100,'#4a9ad6'],[440,88,'#d6465a'],[456,98,'#e6b43a'],[448,78,'#6ac48a']]){g.fillStyle='#e8dcc0';g.fillRect(x+7,y+14,1,Math.min(60,142-y-14));put(g,mk(16,18,A=>{A.ell(8,8,7,8,c,'round');A.put(5,4,'#ffffff');A.put(6,4,'#ffffff');A.fill(7,16,9,17,shade(c,-.3));}),x,y);}
  /* table with cake */gsh(g,325,170,86,5,.3);
  put(g,mk(160,50,A=>{A.rect(0,0,159,12,'#d6465a');A.fill(2,1,157,1,'#f08a98');A.rect(4,12,155,24,'#a93d52');for(let x=8;x<155;x+=10)A.fill(x,24,x+4,28,'#a93d52');A.rect(10,26,16,49,'#6a4222');A.rect(143,26,149,49,'#6a4222');}),245,118);
  put(g,mk(30,30,A=>{A.rect(2,18,27,25,'#f4e8cc');A.fill(2,18,27,19,'#ffffff');A.rect(5,10,24,17,'#e8a0b0');A.fill(5,10,24,11,'#fff0f4');A.fill(10,3,10,9,'#fff0a0');A.fill(15,3,15,9,'#fff0a0');A.fill(20,3,20,9,'#fff0a0');A.put(10,2,'#ffb030');A.put(15,2,'#ffb030');A.put(20,2,'#ffb030');}),276,92);
  put(g,mk(14,22,A=>{A.rect(4,1,9,5,'#4a9a58');A.rect(1,6,12,21,'#4a9a58');A.fill(3,10,10,16,'#f4e8cc');}),316,100);
  put(g,mk(10,12,A=>{A.rect(1,1,8,10,'#e8dcc0');A.fill(2,3,7,4,'#d6465a');}),352,106);put(g,mk(10,12,A=>{A.rect(1,1,8,10,'#e8dcc0');A.fill(2,3,7,4,'#4a9ad6');}),368,106);
  gsh(g,48,232,26,4,.24);put(g,mk(60,20,A=>{A.rect(0,0,59,13,'#7a5030');A.fill(2,1,57,2,'#a8754a');A.rect(5,13,10,19,'#4a2f1c');A.rect(49,13,54,19,'#4a2f1c');}),18,216);
});
BD.soccer=()=>bdBase(g=>{
  sband(g,0,0,W,106,['#6ab8e8','#82c8f0','#9cd6f4','#b8e4f8','#d2f0fa']);
  for(const[x,y]of[[60,24],[250,14],[400,32]])put(g,CLOUD('#f2f8fc'),x,y);
  ridge(g,[[0,98],[100,92],[220,98],[340,90],[480,96]],'#4a8a52','#6aa86a',112);
  const T1=PINE('#3b7a48','#4a8f58',false);for(let x=6;x<W;x+=34)put(g,T1,x,70+((x*7)%12));
  for(let i=0;i<10;i++){g.fillStyle=i%2?'#58a043':'#4f9a3c';g.fillRect(0,110+i*17,W,17);}
  /* touchline + halfway + centre circle (pixel plotted) */
  g.fillStyle='#f4fff0';g.fillRect(0,138,W,2);g.fillRect(239,112,2,158);
  for(let a=0;a<360;a+=2){const x=Math.round(240+Math.cos(a*Math.PI/180)*52),y=Math.round(205+Math.sin(a*Math.PI/180)*17);g.fillRect(x,y,2,2);}
  /* goal with net */gsh(g,76,114,42,3,.24);
  put(g,mk(86,50,A=>{A.rect(0,0,85,3,'#f4f4f4');A.rect(0,0,3,49,'#f4f4f4');A.rect(82,0,85,49,'#f4f4f4');A.fill(4,4,81,48,'#4f8f58');for(let y=4;y<48;y+=4)A.fill(4,y,81,y,'#c4d2d6');for(let x=4;x<82;x+=4)A.fill(x,4,x,48,'#c4d2d6');}),34,64);
  /* cones, ball, bench, bottle */
  for(const[x,y]of[[330,196],[366,214],[402,196]]){gsh(g,x+5,y+12,6,2,.26);put(g,mk(11,13,A=>{tri(A,5,0,11,.5,.45,'#f08a2a');A.fill(2,6,8,7,'#ffffff');A.rect(0,11,10,12,'#d6701a');}),x,y);}
  gsh(g,342,246,9,2,.3);put(g,mk(14,14,A=>{A.ell(7,7,6,6,'#ffffff','round');A.fill(5,5,8,8,'#2a1c10');A.put(7,1,'#2a1c10');A.put(1,7,'#2a1c10');A.put(12,7,'#2a1c10');A.put(7,12,'#2a1c10');}),335,232);
  gsh(g,424,128,28,3,.22);put(g,mk(60,26,A=>{A.rect(0,4,59,9,'#a8754a');A.rect(2,14,57,17,'#8a5a30');A.rect(4,9,8,24,'#4a4a52');A.rect(50,9,54,24,'#4a4a52');}),394,100);
  put(g,mk(7,14,A=>{A.rect(1,3,5,13,'#4a9ad6');A.fill(2,0,4,2,'#e6e6ea');A.fill(2,6,4,8,'#ffffff');}),440,96);
});
BD.mariage=()=>bdBase(g=>{
  sband(g,0,0,W,150,['#7e8cbc','#8e9cc8','#a2aed2','#b8c2dc','#cdd5e8','#dde3f0']);
  for(const[x,y]of[[20,22],[120,48],[410,20],[330,56],[70,80],[450,70]]){g.fillStyle='#fff';g.fillRect(x,y,2,2);}
  ridge(g,[[0,138],[90,122],[190,140],[300,126],[400,142],[480,124]],'#aab4cc','#e6ecf6',160);
  sband(g,0,152,W,118,['#f0f4fa','#e8eef8','#e0e8f4','#d8e0ee']);
  const SP=PINE('#2f5a4a','#3a6e58',true);for(const[x,y]of[[8,124],[48,116],[100,128],[372,122],[420,128],[454,116]])put(g,SP,x,y+22);
  /* church */gsh(g,240,178,104,5,.2);
  put(g,mk(190,60,A=>{tri(A,95,0,59,2,1.55,'#6a5a52');}),145,22);
  put(g,mk(180,102,A=>{A.rect(0,0,179,101,'#c6cddc');for(let y=6;y<100;y+=8)A.fill(1,y,178,y,'#aeb7ca');A.rect(0,0,179,5,'#98a3ba');A.fill(0,96,179,101,'#8a95ac');}),150,76);
  put(g,mk(26,26,A=>{A.ell(13,13,12,12,'#6a4a30');A.ell(13,13,9,9,'#e8c070','none');A.fill(12,5,14,21,'#6a4a30');A.fill(5,12,21,14,'#6a4a30');}),227,86);
  /* door (warm light inside) */put(g,mk(50,66,A=>{A.shape((x,y)=>y>=22||((x-25)**2+(y-23)**2<=625),'#3a2a20','flat');A.shape((x,y)=>x>=5&&x<=44&&(y>=24||((x-25)**2+(y-24)**2<=400)),'#ffd88a','none');A.fill(24,10,25,65,'#a8782e');A.fill(10,36,14,40,'#e8a840');}),215,112);
  for(const x of[168,282])put(g,mk(30,40,A=>{A.rect(0,0,29,39,'#e6ecf6');A.fill(4,4,25,35,'#ffd88a');A.fill(14,4,15,35,'#b8923e');A.fill(4,18,25,19,'#b8923e');A.rect(-1,36,29,39,'#f2f6fb');}),x,102);
  put(g,mk(112,10,A=>{A.rect(0,0,111,9,'#f2f6fb');A.fill(0,6,111,9,'#c9d2e4');}),204,176);
  /* lamp posts + path */for(const x of[140,330]){gsh(g,x+5,214,8,2,.22);put(g,mk(12,60,A=>{A.rect(5,10,7,59,'#4a4a5a');A.rect(1,0,10,10,'#ffd88a');A.rect(0,-1,11,2,'#4a4a5a');}),x,156);g.fillStyle='rgba(255,216,140,.16)';g.beginPath();g.arc(x+5,164,14,0,7);g.fill();}
  for(let y=180;y<H;y++){const t=(y-180)/90;g.fillStyle='#c4cfe2';g.fillRect(Math.round(210-t*70),y,Math.round(60+t*140),1);}
  for(const[x,y]of[[60,230],[420,222],[300,250],[120,256]])put(g,mk(30,10,A=>{A.ell(15,5,14,4,'#ffffff','round');}),x,y);
});

/* ---------- the event: the scene ---------- */
let EVS=null,DRESS=null;
function startEvent(){
  mode='event';clearUI();G.attempts++;const E=G.ev,o=outfitObj();
  const res=E.rules.map(r=>({id:r.id,lab:(LAB[E.id]||{})[r.id]||r.id,ok:!!r.ok(o),msg:r.fail,fx:r.fx}));
  const sizeBad=Object.keys(G.pick).filter(s=>G.pick[s].size!==G.size);
  if(sizeBad.length){const pk=G.pick[sizeBad[0]],g=GARM[pk.id],big=SIZES.indexOf(pk.size)>SIZES.indexOf(G.size);
    res.push({id:'taille',lab:'La bonne taille (' +G.size+')',ok:false,msg:`${g.n} : taille ${pk.size}, c’était ${big?'trop grand':'trop petit'}. Tu n’étais pas à l’aise toute la journée.`,fx:'tight'});}
  else res.push({id:'taille',lab:'La bonne taille ('+G.size+')',ok:true,msg:'',fx:'tight'});
  const failed=res.filter(r=>!r.ok);G.last={res,failed:failed.length};G.failTotal+=failed.length;
  DRESS=dressedFrame(look,G.pick);if(!BD[E.id+'_c'])BD[E.id+'_c']=BD[E.id]();
  const fxs=new Set(failed.map(r=>r.fx));
  EVS={t0:T,res,fxs,step:-1,next:T+1.6,parts:[],done:false,spr:null};
  onFrame=frameEvent;
}
const LIGHT={entrevue:['rgb(250,246,236)',[[100,70,120,'255,244,210',.5]]],randonnee:['rgb(205,214,226)',[]],soiree:['rgb(240,200,170)',[[320,100,180,'255,200,140',.25]]],soccer:['rgb(255,252,238)',[[380,20,200,'255,244,190',.4]]],mariage:['rgb(214,222,244)',[[240,140,100,'255,216,140',.4]]]};
function frameEvent(dt){
  const E=G.ev,S=EVS,t=T-S.t0;ctx.drawImage(BD[E.id+'_c'],0,0);
  const bi=BY[E.id]==='theo'?AV.theo:AV.ines;
  /* the other person */
  let ox=360,oy=206,oc=bi,od=3;
  if(E.id==='entrevue'){oc=AV.cash;ox=345;oy=168;}else if(E.id==='soccer'){oc=AV.cash;ox=360;oy=214;}
  [ox,oy]=place('ev.'+E.id+'.autre',ox,oy,90);
  if(E.id==='entrevue'){shadow(ox,oy+1,8,2,.2);spr(oc,'idle',3,Math.floor(T*4),ox,oy,3);ctx.fillStyle='#5a3a20';ctx.fillRect(270,168,150,8);ctx.fillStyle='#8a5a30';ctx.fillRect(270,160,150,10);ctx.fillStyle='#b07a40';ctx.fillRect(270,160,150,2);}
  else{shadow(ox,oy+1,9,2.4,.28);spr(oc,'idle',od,Math.floor(T*4),ox,oy,3);}
  /* me: walks in, then stands at x=200 */
  const [fx0,fy0]=place('ev.'+E.id+'.moi',200,222,90);const wx=Math.min(1,t/1.5),mx=-40+(fx0+40)*(1-Math.pow(1-wx,2)),my=fy0,walking=wx<1;
  const bob=walking?Math.abs(Math.sin(T*9))*3:0;
  let img=DRESS,col=null;
  const f=S.fxs,done=S.step>=S.res.length-1;
  /* progressive effect strength: grows as the failing rules are revealed */
  const shown=S.res.slice(0,Math.max(0,S.step+1)).filter(r=>!r.ok).map(r=>r.fx);
  const has=k=>shown.includes(k);
  let shiverX=0;
  if(has('cold')){img=tint(img,'#7fb4ff',.28);shiverX=Math.round(Math.sin(T*50));}
  if(has('wet')){img=tint(img,'#1f3558',.30);}
  if(has('hot')){img=tint(img,'#ff6a3a',.22);}
  shadow(mx,my+1,11,3,.3);
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(img,0,0,16,32,Math.round(mx-24+shiverX),Math.round(my-92-bob),48,96);ctx.restore();
  /* weather and effects */
  const w=E.meteo;
  if(w==='pluie'){ctx.strokeStyle='rgba(210,225,245,.55)';ctx.lineWidth=1;ctx.beginPath();for(let i=0;i<90;i++){const x=(i*53+T*130)%(W+40)-20,y=(i*37+T*320)%H;ctx.moveTo(x,y);ctx.lineTo(x-3,y+9);}ctx.stroke();}
  if(w==='neige'){ctx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<70;i++){const x=(i*47+Math.sin(T*1.5+i)*14+T*10)%W,y=(i*31+T*34)%H;ctx.fillRect(Math.round(x),Math.round(y),i%3?1:2,i%3?1:2);}}
  if(w==='soleil')glowAdd(400,20,170,'255,236,170',.5);
  if(has('wet')){for(let i=0;i<6;i++){const dx=((i*17+T*60)%30)-15;ctx.fillStyle='rgba(120,170,230,.9)';ctx.fillRect(Math.round(mx+dx-8),Math.round(my-70+((T*70+i*21)%70)),1,3);}}
  if(has('hot')){for(let i=0;i<3;i++){ctx.fillStyle='rgba(150,210,255,.95)';const yy=(T*40+i*14)%40;ctx.fillRect(Math.round(mx+18+i*4),Math.round(my-88+yy*.8),2,3);}}
  if(has('cold')){ctx.fillStyle='rgba(255,255,255,'+(.5+.3*Math.sin(T*4))+')';const k=(T*14)%12;ctx.fillRect(Math.round(mx+10+k),Math.round(my-72-k*.6),3,2);ctx.fillRect(Math.round(mx+14+k),Math.round(my-76-k*.7),2,2);}
  /* reveal one rule at a time */
  if(!done&&T>=S.next){S.step++;const r=S.res[S.step];S.next=T+1.15;if(r.ok){sfx('chime');}else{sfx('no');}S.flash={ok:r.ok,until:T+1.0,fx:r.fx};}
  if(S.flash&&T<S.flash.until){const r=S.res[S.step];
    bubble(r.ok?'check':'excl',mx,my-100,2);
    if(!r.ok&&(r.fx==='frown'||r.fx==='pref'||r.fx==='tight'))bubble('excl',ox,oy-(E.id==='entrevue'?30:36),2);
    else if(r.ok&&S.step===S.res.length-1)bubble('heart',ox,oy-36,2);}
  if(done){const okAll=S.res.every(r=>r.ok);const oy2=oy-(E.id==='entrevue'?30:36);
    if(okAll)bubble('heart',ox,oy2,2);else if(S.res.some(r=>!r.ok&&['frown','pref','tight'].includes(r.fx)))bubble('excl',ox,oy2,2);
    bubble(okAll?'check':'excl',mx,my-100,2);}
  if(done&&!S.done){S.done=true;const ok=S.res.every(r=>r.ok);sfx(ok?'chime':'no');
    el(`<div class="evcap"><div class="evcapt">${esc(E.titre)}</div><div class="evcaps">${S.res.every(r=>r.ok)?'Quelle belle journée !':'Ça ne s’est pas passé comme prévu…'}</div></div>`,'evcap');
    setTimeout(()=>{const nb=el(`<button class="btn evnext">Voir le résultat →</button>`,'evNext');nb.onclick=()=>{closePanel('evcap');closePanel('evNext');showResult();};},900);}
  const L=LIGHT[E.id];applyLight(lightLayer(L[0],L[1]),.38,'20,14,30');
}

/* ---------- result ---------- */
function showResult(){
  mode='result';closePanel('hud');const R=G.last,ok=R.failed===0;
  const rows=R.res.map(r=>`<div class="vrow ${r.ok?'ok':'ko'}"><span class="vmark">${r.ok?'✓':'✗'}</span><div><b>${esc(r.lab)}</b>${r.ok?'':`<small>${esc(r.msg)}</small>`}</div></div>`).join('');
  el(`<div class="overlay" id="rescard"><div class="checkcard"><h2>${ok?'Parfait ! Tu es bien habillé·e.'.replace('·e',look.g==='f'?'e':'')+'':'Hmm… relis la carte et les étiquettes.'}</h2><div class="vrows">${rows}</div>
    <div class="cbtns">${ok?'<button class="btn" id="rsGo">Continuer →</button>':'<button class="btn sec" id="rsEnd">Terminer</button><button class="btn" id="rsBack">Retourner à la boutique</button>'}</div></div></div>`);
  if(ok){sfx('chime');$('#rsGo').onclick=()=>{closePanel('rescard');fadeTo(startReflect,500);};}
  else{$('#rsBack').onclick=()=>{closePanel('rescard');startStore(false);me.x=410;me.y=226;setTimeout(openEvent,300);};$('#rsEnd').onclick=()=>{closePanel('rescard');fadeTo(startReflect,500);};}
}

/* ---------- reflection (English is fine here) ---------- */
function startReflect(){
  mode='reflect';clearUI();onFrame=()=>{ctx.drawImage(BD[G.ev.id+'_c']||STOREBG,0,0);ctx.fillStyle='rgba(30,12,30,.78)';ctx.fillRect(0,0,W,H);};
  const labels=['The material (matière)','The care instructions (entretien)','The tags (imperméable, habillé, sport…)','The size','The colour'];
  const words=['imperméable','habillé','décontracté','une tuque','un foulard','un coup de soleil'];
  const chips=a=>a.map(x=>`<button class="chip" data-v="${esc(x)}">${esc(x)}</button>`).join('');
  el(`<div class="reflect"><h2>Réflexion <small>· you can answer in English</small></h2>
    <div class="q"><b>1. Which part of a label helped you the most?</b><div class="chips" data-q="label">${chips(labels)}</div></div>
    <div class="q"><b>2. Which clothing or weather words were hardest to remember?</b><div class="chips" data-q="words">${chips(words)}</div></div>
    <div class="q"><b>3. Next time I get dressed for an event in French, I will…</b><textarea id="rText" rows="3" placeholder="Write one sentence."></textarea></div>
    <div class="cbtns"><button class="btn" id="rDone">Voir mon bilan →</button></div></div>`);
  $$('.chips').forEach(ch=>ch.querySelectorAll('.chip').forEach(b=>b.onclick=()=>b.classList.toggle('sel')));
  $('#rDone').onclick=()=>{G.reflect={label:$$('.chips[data-q=label] .sel').map(b=>b.dataset.v),words:$$('.chips[data-q=words] .sel').map(b=>b.dataset.v),text:$('#rText').value.trim()};LS.set(SAVE+'.reflect',G.reflect);fadeTo(startBilan,500);};
}

/* ---------- bilan ---------- */
const scoreNow=()=>Math.max(40,100-12*(G.last?G.last.failed:0)-6*Math.max(0,G.attempts-1));
function startBilan(){
  mode='bilan';clearUI();const score=scoreNow(),stars=score>=90?3:score>=75?2:1,best=Math.max(LS.get(SAVE+'.best',0),score);LS.set(SAVE+'.best',best);
  onFrame=()=>{ctx.drawImage(BD[G.ev.id+'_c']||STOREBG,0,0);ctx.fillStyle='rgba(30,12,30,.72)';ctx.fillRect(0,0,W,H);};
  try{if(window.GVJetons&&!startBilan.paid){startBilan.paid=1;GVJetons.award(GAME_ID,score/100);}}catch(e){}
  const ok=G.last&&G.last.failed===0;
  const msg=score>=90?'Tenue parfaite : la carte, la météo et les étiquettes, tout y est.':score>=75?'Très bonne tenue ! Quelques détails à revoir sur les étiquettes.':ok?'Tu y es arrivé·e. La prochaine fois, relis la carte avant de choisir.':'La tenue n’était pas idéale. Relis la température, le code vestimentaire et les étiquettes.';
  el(`<div class="bilan"><h2>Bilan de l’événement</h2><div class="stars">${'★'.repeat(stars)}<i>${'★'.repeat(3-stars)}</i></div><div class="bscore">${score} <small>/ 100</small></div><p>${msg}</p>
    <div class="bstats"><div><b>${G.attempts}</b><span>essai${G.attempts>1?'s':''}</span></div><div><b>${G.last?G.last.failed:0}</b><span>erreur${G.last&&G.last.failed>1?'s':''} au dernier essai</span></div><div><b>${G.size}</b><span>ta taille</span></div></div>
    <div class="cbtns"><button class="btn sec" id="bPic">Télécharger ma photo</button><button class="btn" id="bAgain">Un autre événement</button></div><a class="bhome" href="../index.html">← Retour aux jeux</a></div>`);
  $('#bPic').onclick=()=>downloadPhoto(score);$('#bAgain').onclick=()=>{startBilan.paid=0;startIntro();};
}
function downloadPhoto(score){
  const c=document.createElement('canvas');c.width=620;c.height=760;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#fbf3e4';g.fillRect(0,0,c.width,c.height);g.fillStyle='#1f2a44';g.fillRect(0,0,c.width,70);g.fillStyle='#fbf3e4';g.font='700 40px Pix, monospace';g.textAlign='center';g.fillText('MON STYLE',c.width/2,50);
  g.fillStyle='#e8d3d3';g.fillRect(30,90,560,380);g.drawImage(DRESS||dressedFrame(look,G.pick),0,0,16,32,c.width/2-120,100,240,360);
  g.fillStyle='#2a1c10';g.font='700 34px Pix, monospace';g.fillText(G.ev.titre,c.width/2,512);g.font='24px Pix, monospace';g.fillText(look.name+' · '+G.ev.quand+' · '+(G.ev.temp<0?'−'+Math.abs(G.ev.temp):G.ev.temp)+' °C',c.width/2,546);
  g.textAlign='left';g.font='26px Pix, monospace';let y=590;Object.keys(SLOT_N).forEach(s=>{const pk=G.pick[s];if(pk){g.fillText(SLOT_N[s]+' : '+GARM[pk.id].n+' ('+COLN[GARM[pk.id].col]+', '+pk.size+')',40,y);y+=34;}});
  g.font='700 30px Pix, monospace';g.textAlign='center';g.fillText('Score : '+score+' / 100',c.width/2,730);
  c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='mon-style.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);});
}

/* ---------- a solver used by tests: finds an outfit that satisfies every rule ---------- */
function solveOutfit(E){const by={};G_LIST.forEach(g=>(by[g.slot]=by[g.slot]||[]).push(g));
  const slots=['haut','bas','souliers','manteau','accessoire'],opts=slots.map(s=>E.need.includes(s)?by[s]:[null,...by[s]]);
  let found=null;(function rec(i,cur){if(found)return;if(i===slots.length){const o={};slots.forEach((s,k)=>{if(cur[k])o[s]=cur[k];});if(E.rules.every(r=>{try{return r.ok(o);}catch(e){return false;}}))found=o;return;}for(const g of opts[i]){cur[i]=g;rec(i+1,cur);}})(0,[]);return found;}

/* ---------- start (and hooks for testing: #store, #shelf-hauts, #fit, #event, #bilan, #creator) ---------- */
window.__G=G;window.__solve=solveOutfit;
window.__go={store:ev=>{newGame(ev&&EV[ev]);buildAv();startStore(true);},shelf:st=>{newGame();buildAv();startStore(true);openShelf(st);},fit:ev=>{newGame(ev&&EV[ev]);buildAv();const o=solveOutfit(G.ev);for(const s in o)G.pick[s]={id:o[s].id,size:G.size};startStore(true);openFit();},
  event:ev=>{newGame(ev&&EV[ev]);buildAv();const o=solveOutfit(G.ev);for(const s in o)G.pick[s]={id:o[s].id,size:G.size};startEvent();},bilan:()=>{newGame();buildAv();G.attempts=1;G.last={failed:0,res:[]};DRESS=dressedFrame(look,G.pick);BD[G.ev.id+'_c']=BD[G.ev.id]();startBilan();},creator:()=>{buildAv();startCreator();}};
Promise.all([loadAll(),document.fonts?document.fonts.load('28px Pix'):0]).then(()=>{
  buildAv();requestAnimationFrame(frame);
  const h=location.hash.replace('#','');const[a,b]=h.split(':');
  if(a==='store')__go.store(b);else if(a.startsWith('shelf-'))__go.shelf(a.slice(6));else if(a==='fit')__go.fit(b);else if(a==='event')__go.event(b);else if(a==='bilan')__go.bilan();else if(a==='creator')__go.creator();
  else startTitle();
});
