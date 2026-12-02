/* ===== Photos d'enfance: attic, boxes, choices, developing Polaroids, album, « Aujourd'hui, je suis… », reflection, bilan ===== */
function fadeTo(cb,ms=600){const f=el(`<div class="fade"></div>`);requestAnimationFrame(()=>f.style.opacity=1);setTimeout(()=>{cb();f.style.opacity=0;setTimeout(()=>f.remove(),ms);},ms);}
let G=null,KID=null;
function newGame(){G={picks:{},t0:Date.now()};KID=null;FAM=null;POLC={};}
const kid=()=>KID||(KID=composeKid(look));
const memOf=bid=>{const p=G.picks[bid];if(!p)return null;const H=HABITS[p.h];return{h:p.h,H,m:H.mem[p.m],scene:H.mem[p.m][1]};};
const doneN=()=>BOXES.filter(b=>G.picks[b.id]).length;

/* ---- a Polaroid: the photo with a white frame (1x) ---- */
let POLC={};
function polaroid(scene,t,dev=1){const ph=paintScene(scene,kid(),t);const c=document.createElement('canvas');c.width=PW+8;c.height=PH+20;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#fbf7ec';g.fillRect(0,0,c.width,c.height);g.fillStyle='#ffffff';g.fillRect(0,0,c.width,1);g.fillStyle='#d8d0b8';g.fillRect(0,c.height-1,c.width,1);g.fillRect(c.width-1,0,1,c.height);
  g.fillStyle='#8a7a60';g.fillRect(3,3,PW+2,PH+2);g.drawImage(ph,4,4);
  if(dev<1){/* instant film develops: dark blue-brown that clears */const k=Math.max(0,Math.min(1,dev));g.fillStyle=`rgba(44,52,58,${(1-k)*.97})`;g.fillRect(4,4,PW,PH);g.fillStyle=`rgba(120,90,60,${Math.max(0,.5-k)*.6})`;g.fillRect(4,4,PW,PH);}
  g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(4,4);g.lineTo(34,4);g.lineTo(4,30);g.fill();return c;}
function drawPol(c,cx,cy,s,rot){ctx.save();ctx.imageSmoothingEnabled=false;ctx.translate(Math.round(cx),Math.round(cy));if(rot)ctx.rotate(rot);
  ctx.fillStyle='rgba(20,10,4,.35)';ctx.fillRect(-c.width*s/2+3*s,-c.height*s/2+4*s,c.width*s,c.height*s);ctx.drawImage(c,-c.width*s/2,-c.height*s/2,c.width*s,c.height*s);ctx.restore();}

/* ---- the attic (480x270, built once) ---- */
let ATTIC=null;
function buildAttic(){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  R_(g,0,0,W,H,'#6e4f35');for(let x=0;x<W;x+=12){R_(g,x,0,1,170,'#5a3f2a');R_(g,x+1,0,1,170,'#7e5c40');}
  for(let y=14;y<170;y+=22){R_(g,0,y,W,1,'#583c28');}
  R_(g,0,0,W,10,'#4a3220');for(const x of[60,180,300,420]){g.fillStyle='#43301f';g.beginPath();g.moveTo(x-8,0);g.lineTo(x+8,0);g.lineTo(x+60,60);g.lineTo(x+46,60);g.closePath();g.fill();}
  g.fillStyle='#3a2616';g.beginPath();g.arc(240,52,28,0,7);g.fill();g.fillStyle='#bfe4f4';g.beginPath();g.arc(240,52,23,0,7);g.fill();g.fillStyle='#e6f6fc';g.beginPath();g.arc(236,46,13,0,7);g.fill();
  R_(g,239,29,3,46,'#3a2616');R_(g,217,51,46,3,'#3a2616');
  const beam=g.createLinearGradient(240,60,300,230);beam.addColorStop(0,'rgba(255,244,200,.30)');beam.addColorStop(1,'rgba(255,244,200,0)');g.fillStyle=beam;g.beginPath();g.moveTo(222,70);g.lineTo(260,70);g.lineTo(360,236);g.lineTo(250,236);g.closePath();g.fill();
  R_(g,0,170,W,100,'#a77a4c');for(let y=170;y<H;y+=14)R_(g,0,y,W,1,'#8a6238');for(let y=170,r=0;y<H;y+=14,r++)for(let x=(r%2)*20;x<W;x+=40)R_(g,x,y,1,14,'#8a6238');
  R_(g,0,168,W,3,'#4a3220');DITH(g,0,171,W,6,'rgba(0,0,0,.08)');
  R_(g,120,214,240,40,'#b8483c');R_(g,122,216,236,36,'#d05a4a');for(let x=126;x<356;x+=8)R_(g,x,220,4,26,'#e8806a');
  /* the clothesline for the memories */
  g.strokeStyle='#e8dcc0';g.lineWidth=1;g.beginPath();g.moveTo(0,30);g.quadraticCurveTo(120,44,214,34);g.moveTo(266,34);g.quadraticCurveTo(360,44,480,30);g.stroke();
  return c;}
const BOXX=[64,176,304,416],BOXY=196;
function boxArt(b,open){return pp('box_'+b.id+(open?1:0),64,46,A=>{A.rect(2,12,61,45,'#c4985a','round');A.rect(2,12,61,16,'#d8aa6a');A.fill(26,28,38,32,'#9a7440');
  if(!open){A.rect(0,6,63,13,'#d8aa6a');A.rect(6,0,18,7,b.col);A.rect(40,0,56,7,b.col);}else{A.rect(0,8,10,14,'#d8aa6a');A.rect(53,8,63,14,'#d8aa6a');A.fill(4,12,59,15,'#4a3220');}});}
const SLOTX=[60,162,318,420];
function drawAttic(withMe=true){ctx.drawImage(ATTIC||(ATTIC=buildAttic()),0,0);
  BOXES.forEach((b,i)=>{shadow(BOXX[i],BOXY+1,30,4,.3);const open=!!G.picks[b.id];ctx.drawImage(boxArt(b,open),BOXX[i]-32,BOXY-46);
    const mm=memOf(b.id);if(mm){const pc=POLC[b.id+'@']||(POLC[b.id+'@']=polaroid(mm.scene,.4));drawPol(pc,SLOTX[i],34+pc.height/2,1,0);R_(ctx,SLOTX[i]-3,30,6,5,'#c8a060');}});
  if(withMe){shadow(240,236,7,2,.3);spr(AV.me||(AV.me=compose(look)),'idle',3,Math.floor(T*4),240,236,1);}
  applyLight(lightLayer('rgb(255,246,232)',[[240,120,170,'255,236,190',.26]]),.5,'20,12,8');}

/* ---------- title and avatar ---------- */
function startTitle(){mode='title';clearUI();newGame();
  onFrame=()=>{drawAttic(false);ctx.fillStyle='rgba(30,16,10,.45)';ctx.fillRect(0,0,W,H);};
  const have=!!savedLook()&&!!look.name;
  el(`<div class="title"><div class="tlogo">Photos d’enfance</div><div class="tsub">La colocation · jeu 5</div><p class="tp">Quand tu étais petit·e, comment étais-tu ? Ouvre les boîtes du grenier, choisis tes souvenirs et découvre qui tu es aujourd’hui.</p>
    <div class="tbtns">${have?`<button class="btn" id="tGo">Jouer avec ${esc(look.name)}</button><button class="btn sec" id="tAv">Changer d’avatar</button>`:`<button class="btn" id="tAv">Créer mon avatar</button>`}${seenList().length?`<button class="btn sec" id="tCol">Mes souvenirs ${seenList().length} / 36</button>`:''}</div><div class="tkeys">Pas de mauvaises réponses : c’est ton histoire !</div></div>`);
  if(have)$('#tGo').onclick=()=>{actx();sfx('ok');buildAv();newGame();fadeTo(startIntro,400);};$('#tAv').onclick=()=>{actx();sfx('ok');startCreator();};if($('#tCol'))$('#tCol').onclick=()=>{actx();sfx('ok');startCollection();};}
let crDir=3;
function startCreator(){mode='creator';clearUI();onFrame=()=>{drawAttic(false);ctx.fillStyle='rgba(30,12,10,.7)';ctx.fillRect(0,0,W,H);};buildCreator();}
function prevCanvas(l,dir){const c=document.createElement('canvas');c.width=16;c.height=32;c.className='pv';const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(compose(l),dir*6*16,0,16,32,0,0,16,32);return c;}
function kidPrev(l){const c=document.createElement('canvas');c.width=16;c.height=32;c.className='pv';const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(composeKid(l),3*16,0,16,32,0,0,16,32);return c;}
function buildCreator(){closePanel('creator');
  const cl=()=>JSON.parse(JSON.stringify(look)),Rg=n=>Array.from({length:n},(_,k)=>k+1);
  el(`<div class="creator" id="creator"><h2>Mon avatar <small class="kidnote">· et toi, quand tu étais petit·e</small></h2><div class="cr-main"><div class="cr-big" id="crBig"></div><div class="cr-opts" id="crOpts"></div></div></div>`);
  const big=prevCanvas(look,crDir);big.className='pvbig';$('#crBig').appendChild(big);const kb=kidPrev(look);kb.className='pvkid';$('#crBig').appendChild(kb);
  const o=$('#crOpts');
  const grp=(title,ids,cur,set,mkf)=>{const d=document.createElement('div');d.className='grp';d.innerHTML=`<h3>${title}</h3>`;const rw=document.createElement('div');rw.className='opts';
    ids.forEach(i=>{const b=document.createElement('button');b.className='opt'+(i===cur?' sel':'');b.appendChild(prevCanvas(mkf(i),crDir));b.onclick=()=>{set(i);buildCreator();};rw.appendChild(b);});d.appendChild(rw);o.appendChild(d);};
  grp('Peau',Rg(9),look.body,v=>look.body=v,i=>Object.assign(cl(),{body:i}));
  grp('Yeux',Rg(7),look.eyes,v=>look.eyes=v,i=>Object.assign(cl(),{eyes:i}));
  grp('Coiffure',Rg(6),look.hair[0],v=>look.hair[0]=v,i=>Object.assign(cl(),{hair:[i,look.hair[1]]}));
  grp('Couleur',Rg(3),look.hair[1],v=>look.hair[1]=v,i=>Object.assign(cl(),{hair:[look.hair[0],i]}));
  const nm=document.createElement('div');nm.className='namerow';nm.innerHTML=`<h3>Prénom</h3><input type="text" id="nm" maxlength="14" value="${esc(look.name||'')}" placeholder="Ton prénom"><span class="acc">Accord :</span><span class="tog"><button data-g="m" class="${look.g!=='f'?'sel':''}">petit</button><button data-g="f" class="${look.g==='f'?'sel':''}">petite</button></span><button class="btn" id="crOk">Au grenier ▶</button>`;o.appendChild(nm);
  $('#nm').oninput=ev=>look.name=ev.target.value;$$('.tog button').forEach(b=>b.onclick=()=>{look.g=b.dataset.g;buildCreator();});
  $('#crOk').onclick=()=>{look.name=($('#nm').value||'').trim()||'Alex';LS.set('jeuxFr30.look',look);buildAv();newGame();fadeTo(startIntro,400);};}

/* ---------- intro: a text from the roommates ---------- */
function startIntro(){mode='intro';clearUI();onFrame=()=>drawAttic(true);
  el(`<div class="overlay side" id="intro"><div class="checkcard phone"><div class="sms"><b>Inès 🏠</b><p>Salut ${esc(look.name)} ! Ce soir, c’est notre soirée « photos d’enfance » à l’appart. Apporte quatre photos de quand tu étais ${ag('{petit|petite}')} !</p></div>
    <p class="small">Tu es chez tes parents, dans le grenier. Il y a quatre vieilles boîtes. Ouvre-les et choisis tes souvenirs.</p><div class="cbtns"><button class="btn" id="inGo">Ouvrir les boîtes →</button></div></div></div>`);
  sfx('beep');$('#inGo').onclick=()=>{sfx('ok');closePanel('intro');startAttic();};}

/* ---------- the attic hub ---------- */
function startAttic(){mode='attic';clearUI();onFrame=()=>drawAttic(true);
  const hs=BOXES.map((b,i)=>`<button class="boxhs${G.picks[b.id]?' done':''}" data-b="${b.id}" style="left:${(BOXX[i]-40)*3}px;top:${(BOXY-60)*3}px"><span style="background:${b.col}">${esc(b.nom)}</span></button>`).join('');
  el(`<div id="hubui">${hs}<div class="hubtip">${doneN()<4?`Souvenirs : <b>${doneN()} / 4</b> · Clique sur une boîte.`:'Tu as tes quatre photos !'}</div>${doneN()===4?'<button class="btn hubgo" id="toAlbum">Voir mon album →</button>':''}</div>`);
  $$('.boxhs').forEach(b=>b.onclick=()=>{sfx('pick');openBox(b.dataset.b);});
  if(doneN()===4)$('#toAlbum').onclick=()=>{sfx('ok');fadeTo(startAlbum,500);};}

/* ---------- a box: pick a habit, then a memory ---------- */
function iconCv(k){const c=document.createElement('canvas');c.className='hic';const im={pan:IM.r_an_pan,book:PT.book(),cat:IM.r_an_cat,globe:IM.r_globe,easel:IM.r_easel_paint,guitar:IM.r_guitar,bat:IM.r_bat,skate:PT.hstick(),console:IM.r_console,tent:PT.tent(),rod:IM.r_rod,hay:PT.chicken()}[k];
  const src=k==='pan'?[0,0,32,32]:k==='cat'?[0,0,48,16]:[0,0,im.width,im.height];c.width=Math.max(src[2],20);c.height=Math.max(src[3],20);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(im,src[0],src[1],src[2],src[3],Math.round((c.width-src[2])/2),Math.round((c.height-src[3])/2),src[2],src[3]);return c;}
function openBox(bid){const b=BOXES.find(x=>x.id===bid);mode='box';clearUI();onFrame=()=>{drawAttic(false);ctx.fillStyle='rgba(20,10,6,.55)';ctx.fillRect(0,0,W,H);};
  const cards=b.habits.map(h=>`<button class="habit" data-h="${h}"><div class="hicw" data-i="${HABITS[h].icon}"></div><div class="htx">… ${esc(ag(HABITS[h].fr))}.</div></button>`).join('');
  el(`<div class="overlay" id="boxp"><div class="checkcard wide"><h2><span class="btag" style="background:${b.col}">${esc(b.nom)}</span> Quand j’étais ${ag('{petit|petite}')}…</h2><p class="small">Choisis ce qui est vrai pour ton personnage. Il n’y a pas de mauvaise réponse !</p><div class="habits">${cards}</div>
    <div class="cbtns"><button class="btn sec" id="bxBack">← Le grenier</button></div></div></div>`);
  $$('.hicw').forEach(d=>d.appendChild(iconCv(d.dataset.i)));
  $$('.habit').forEach(x=>x.onclick=()=>{sfx('ok');pickMemory(bid,x.dataset.h);});$('#bxBack').onclick=()=>startAttic();}
function pickMemory(bid,h){const H=HABITS[h];closePanel('boxp');
  const cards=H.mem.map((m,i)=>`<button class="pback" data-m="${i}" style="--r:${(i-1)*2.5}deg"><div class="pbimg"><span>?</span></div><div class="pbt">${esc(m[0])}</div></button>`).join('');
  el(`<div class="overlay" id="memp"><div class="checkcard wide"><h2>Quand j’étais ${ag('{petit|petite}')}, ${esc(ag(H.fr))}.</h2><p class="small">Dans la boîte, il y a trois photos. Quel souvenir veux-tu raconter ?</p><div class="pbacks">${cards}</div>
    <div class="cbtns"><button class="btn sec" id="mpBack">← Autre choix</button></div></div></div>`);
  $$('.pback').forEach(x=>x.onclick=()=>{sfx('pick');closePanel('memp');develop(bid,h,+x.dataset.m);});$('#mpBack').onclick=()=>openBox(bid);}
function develop(bid,h,mi){mode='develop';clearUI();const H=HABITS[h],m=H.mem[mi],t0=T;let chimed=false;
  onFrame=()=>{drawAttic(false);ctx.fillStyle='rgba(20,10,6,.6)';ctx.fillRect(0,0,W,H);const dev=Math.min(1,(T-t0)/2.6);
    const pc=polaroid(m[1],T,dev);drawPol(pc,118,128,2,0);R_(ctx,104,20,28,8,'rgba(240,214,140,.85)');
    if(dev>=1&&!chimed){chimed=true;markSeen(h,mi);sfx('chime');const b=$('#dvOk');if(b)b.disabled=false;}};
  el(`<div class="overlay side" id="memo"><div class="checkcard memocard"><h2>${esc(m[0])}</h2><p class="memo">${esc(ag(m[2]))}</p>
    <div class="cbtns"><button class="btn sec" id="dvOther">← Un autre souvenir</button><button class="btn" id="dvOk" disabled>Dans l’album →</button></div></div></div>`);
  $('#dvOther').onclick=()=>{sfx('pick');pickMemory(bid,h);};
  $('#dvOk').onclick=()=>{G.picks[bid]={h,m:mi};delete POLC[bid+'@'];LS.set(SAVE+'.picks',G.picks);sfx('ok');startAttic();};}

/* ---------- the album ---------- */
const ALX=[128,352],ALY=[78,190];
function startAlbum(){mode='album';clearUI();
  onFrame=()=>{R_(ctx,0,0,W,H,'#5a3a2a');R_(ctx,14,8,452,254,'#2e3a4a');R_(ctx,236,8,8,254,'#1e2836');R_(ctx,18,12,444,246,'#34424f');
    BOXES.forEach((b,i)=>{const mm=memOf(b.id);if(!mm)return;const pc=polaroid(mm.scene,T);const x=ALX[i%2],y=ALY[(i/2)|0];drawPol(pc,x,y,1,0);R_(ctx,x-46,y-54,10,4,'rgba(240,220,160,.8)');R_(ctx,x+36,y-54,10,4,'rgba(240,220,160,.8)');});};
  const labels=BOXES.map((b,i)=>{const mm=memOf(b.id);return`<button class="alcap" data-b="${b.id}" style="left:${(ALX[i%2]-56)*3}px;top:${(ALY[(i/2)|0]+44)*3}px">${esc(mm.m[0])} <i>↻</i></button>`;}).join('');
  el(`<div id="alui"><div class="altitle">L’album de ${esc(look.name||'Alex')}</div>${labels}<button class="btn hubgo" id="alGo">Ce soir, à l’appart →</button></div>`);
  $$('.alcap').forEach(x=>x.onclick=()=>{const mm=memOf(x.dataset.b);sfx('pick');el(`<div class="overlay" id="reread"><div class="checkcard"><h2>${esc(mm.m[0])}</h2><p class="memo">${esc(ag(mm.m[2]))}</p><div class="cbtns"><button class="btn" id="rrOk">Fermer</button></div></div></div>`);$('#rrOk').onclick=()=>closePanel('reread');});
  $('#alGo').onclick=()=>{sfx('ok');fadeTo(startToday,600);};}

/* ---------- tonight at the flat: « Aujourd'hui, je suis… » ---------- */
let FLAT=null;
function buildFlat(){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  R_(g,0,0,W,170,'#e8d6c0');for(let x=0;x<W;x+=16)R_(g,x,0,1,170,'#dcc8ae');R_(g,0,166,W,4,'#9a6a44');R_(g,0,170,W,100,'#b98a5e');for(let y=176;y<H;y+=10)R_(g,0,y,W,1,'#a87a4e');
  for(let y=172,r=0;y<H;y+=10,r++)for(let x=(r%2)*30;x<W;x+=60)R_(g,x,y-4,1,10,'#a87a4e');
  g.fillStyle='#24305a';g.fillRect(360,30,80,70);R_(g,358,28,84,74,'#7a5a3a');R_(g,362,32,76,66,'#2a3866');R_(g,399,32,2,66,'#7a5a3a');R_(g,362,64,76,2,'#7a5a3a');for(const[x,y]of[[372,40],[420,46],[386,78]])R_(g,x,y,1,1,'#fff6d0');
  R_(g,100,190,280,34,'#c85a4a');R_(g,104,194,272,26,'#d86a58');
    return c;}
function traitsLine(){const t=BOXES.map(b=>ag(HABITS[G.picks[b.id].h].trait));return t.slice(0,-1).join(', ')+' et '+t[t.length-1];}
function startToday(){mode='today';clearUI();const ff=FLAT||(FLAT=buildFlat());
  onFrame=()=>{ctx.drawImage(ff,0,0);BOXES.forEach((b,i)=>{const mm=memOf(b.id);const pc=POLC['fl'+i]||(POLC['fl'+i]=polaroid(mm.scene,.4));drawPol(pc,62+(i%2)*112,52+((i/2)|0)*84,1,0);R_(ctx,59+(i%2)*112,4+((i/2)|0)*84,6,4,'#c8a060');});
    shadow(70,250,7,2,.3);spr(AV.ines||(AV.ines=compose(INES)),'idle',0,Math.floor(T*4),70,250,1);shadow(116,252,7,2,.3);spr(AV.me,'idle',3,Math.floor(T*4),116,252,1);shadow(162,250,7,2,.3);spr(AV.theo||(AV.theo=compose(THEO)),'idle',2,Math.floor(T*4),162,250,1);
    if((T%3)<1.2)bubble('heart',70,214,1);applyLight(lightLayer('rgb(255,236,214)',[[100,150,140,'255,220,160',.3]]),.5,'20,10,10');};
  const lines=BOXES.map(b=>{const H=HABITS[G.picks[b.id].h];return`<li><span class="past">Quand j’étais ${ag('{petit|petite}')}, ${esc(ag(H.fr))}.</span> <span class="now">${esc(ag(H.today))}</span></li>`;}).join('');
  el(`<div class="overlay side" id="todp"><div class="checkcard"><p class="small">Inès regarde tes photos et sourit : « Alors, qui es-tu aujourd’hui ? »</p><h2 class="today">Aujourd’hui, je suis ${esc(traitsLine())}.</h2><ul class="todl">${lines}</ul><div class="cbtns"><button class="btn" id="tdGo">Continuer →</button></div></div></div>`);
  sfx('chime');$('#tdGo').onclick=()=>{fadeTo(startReflect,500);};}

/* ---------- reflection (English is fine here) ---------- */
function startReflect(){mode='reflect';clearUI();onFrame=()=>{ctx.drawImage(FLAT||(FLAT=buildFlat()),0,0);ctx.fillStyle='rgba(30,14,10,.78)';ctx.fillRect(0,0,W,H);};
  const hard=['Understanding the stories','Imparfait (je jouais) vs passé composé (j’ai joué)','New words','Long sentences','Nothing, it was easy!'];
  const words=['le grenier','une patinoire','une guimauve','un raton laveur','la bibliothèque','les aurores boréales','un coup de circuit','un canot'];
  const chips=a=>a.map(x=>`<button class="chip" data-v="${esc(x)}">${esc(x)}</button>`).join('');
  el(`<div class="reflect"><h2>Réflexion <small>· you can answer in English</small></h2>
    <div class="q"><b>1. What was the hardest part of reading the memories?</b><div class="chips" data-q="hard">${chips(hard)}</div></div>
    <div class="q"><b>2. Which words do you want to remember?</b><div class="chips" data-q="words">${chips(words)}</div></div>
    <div class="q"><b>3. Your own childhood: Quand j’étais petit·e, je… (French or English)</b><textarea id="rText" rows="3" placeholder="Quand j’étais petit·e, je…"></textarea></div>
    <div class="cbtns"><button class="btn" id="rDone">Voir mon bilan →</button></div></div>`);
  $$('.chips').forEach(ch=>ch.querySelectorAll('.chip').forEach(b=>b.onclick=()=>b.classList.toggle('sel')));
  $('#rDone').onclick=()=>{G.reflect={hard:$$('.chips[data-q=hard] .sel').map(b=>b.dataset.v),words:$$('.chips[data-q=words] .sel').map(b=>b.dataset.v),text:$('#rText').value.trim()};LS.set(SAVE+'.reflect',G.reflect);fadeTo(startBilan,500);};}

/* ---------- bilan: no score for "right answers" here, the student finished and read four stories ---------- */
function startBilan(){mode='bilan';clearUI();onFrame=()=>{ctx.drawImage(FLAT||(FLAT=buildFlat()),0,0);ctx.fillStyle='rgba(30,14,10,.72)';ctx.fillRect(0,0,W,H);};
  try{if(window.GVJetons&&!startBilan.paid){startBilan.paid=1;GVJetons.award(GAME_ID,1);}}catch(e){}
  const words=BOXES.reduce((n,b)=>n+ag(memOf(b.id).m[2]).split(/\s+/).length,0),mins=Math.max(1,Math.round((Date.now()-G.t0)/60000));
  BOXES.forEach(b=>markSeen(G.picks[b.id].h,G.picks[b.id].m));const done=seenList();
  el(`<div class="bilan"><h2>Bilan de l’album</h2><div class="stars">★★★</div><p>Bravo ${esc(look.name||'')} ! Tu as lu ${words} mots en français et tu as raconté ton enfance à l’imparfait.</p>
    <div class="bstats"><div><b>4</b><span>souvenirs dans l’album</span></div><div><b>${done.length} / 36</b><span>souvenirs découverts (toutes tes parties)</span></div><div><b>${mins} min</b><span>de lecture</span></div></div>
    <p class="small">Rejoue pour vivre une autre enfance : il y a 36 souvenirs à découvrir !</p>
    <div class="cbtns"><button class="btn sec" id="bPic">Télécharger mon album</button><button class="btn sec" id="bCol">Mes souvenirs</button><button class="btn" id="bAgain">Une autre enfance</button></div><a class="bhome" href="../index.html">← Retour aux jeux</a></div>`);
  $('#bPic').onclick=downloadAlbum;$('#bCol').onclick=()=>{sfx('ok');startCollection(startBilan);};$('#bAgain').onclick=()=>{startBilan.paid=0;newGame();fadeTo(startAttic,400);};}
function downloadAlbum(){const c=document.createElement('canvas');c.width=920;c.height=1180;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#34424f';g.fillRect(0,0,c.width,c.height);g.fillStyle='#fbf3e4';g.font='700 46px Pix, monospace';g.textAlign='center';g.fillText('Photos d’enfance · '+look.name,c.width/2,64);
  BOXES.forEach((b,i)=>{const mm=memOf(b.id),pc=polaroid(mm.scene,.4),x=40+(i%2)*440,y=100+((i/2)|0)*480;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+10,y+12,pc.width*4,pc.height*4);g.drawImage(pc,x,y,pc.width*4,pc.height*4);
    g.fillStyle='#2a1c10';g.font='700 26px Pix, monospace';g.fillText(mm.m[0],x+pc.width*2,y+pc.height*4-22);});
  g.fillStyle='#fbf3e4';g.font='700 30px Pix, monospace';g.fillText('Aujourd’hui, je suis '+traitsLine()+'.',c.width/2,1100);
  c.toBlob(bl=>{const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='photos-denfance.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);});}


/* ---------- « Mes souvenirs »: every memory ever developed, kept between plays (36 to unlock) ---------- */
const seenList=()=>LS.get(SAVE+'.seen',[]);
function markSeen(h,m){const L=seenList(),k=h+':'+m;if(!L.includes(k)){L.push(k);LS.set(SAVE+'.seen',L);}}
let colTab='maison';
function startCollection(back){mode='collection';clearUI();if(!G)newGame();back=back||startTitle;
  onFrame=()=>{drawAttic(false);ctx.fillStyle='rgba(20,10,6,.7)';ctx.fillRect(0,0,W,H);};
  const L=seenList(),b=BOXES.find(x=>x.id===colTab);
  const tabs=BOXES.map(x=>{const n=x.habits.reduce((a,h)=>a+[0,1,2].filter(i=>L.includes(h+':'+i)).length,0);return`<button class="ctab${x.id===colTab?' sel':''}" data-b="${x.id}" style="--c:${x.col}">${esc(x.nom)} <i>${n}/9</i></button>`;}).join('');
  const rows=b.habits.map(h=>{const H=HABITS[h];return`<div class="crow"><div class="crh">… ${esc(ag(H.fr))}</div>${H.mem.map((m,i)=>L.includes(h+':'+i)?`<button class="cmem" data-h="${h}" data-m="${i}"><canvas width="${PW}" height="${PH}"></canvas><span>${esc(m[0])}</span></button>`:`<div class="cmem locked"><div class="clk">?</div><span>???</span></div>`).join('')}</div>`;}).join('');
  el(`<div class="overlay" id="colp"><div class="checkcard colcard"><h2>Mes souvenirs <small>${L.length} / 36</small></h2><div class="ctabs">${tabs}</div><div class="cgrid">${rows}</div>
    <div class="cbtns"><span class="small">Rejoue et choisis d’autres souvenirs pour remplir ta collection !</span><button class="btn" id="colBack">Retour</button></div></div></div>`);
  $$('.cmem canvas').forEach(c=>{const p=c.parentNode;c.getContext('2d').drawImage(paintScene(HABITS[p.dataset.h].mem[+p.dataset.m][1],kid(),.4),0,0);});
  $$('.ctab').forEach(x=>x.onclick=()=>{colTab=x.dataset.b;sfx('pick');startCollection(back);});
  $$('.cmem[data-h]').forEach(x=>x.onclick=()=>{sfx('pick');viewMemory(x.dataset.h,+x.dataset.m,()=>startCollection(back));});
  $('#colBack').onclick=()=>{sfx('ok');back();};}
function viewMemory(h,mi,back){mode='view';clearUI();const m=HABITS[h].mem[mi];
  onFrame=()=>{drawAttic(false);ctx.fillStyle='rgba(20,10,6,.6)';ctx.fillRect(0,0,W,H);drawPol(polaroid(m[1],T),118,128,2,0);};
  el(`<div class="overlay side" id="memo"><div class="checkcard memocard"><h2>${esc(m[0])}</h2><p class="memo">${esc(ag(m[2]))}</p><div class="cbtns"><button class="btn" id="vwBack">← Mes souvenirs</button></div></div></div>`);
  $('#vwBack').onclick=()=>{sfx('ok');back();};}

/* ---------- start (test hooks: #attic, #box:<id>, #dev:<habit>:<n>, #album, #today, #bilan, #creator, #scene) ---------- */
function fillRandom(){BOXES.forEach(b=>{if(!G.picks[b.id])G.picks[b.id]={h:b.habits[(Math.random()*3)|0],m:(Math.random()*3)|0};});}
window.__G=()=>G;window.__scene=(id,t)=>paintScene(id,kid(),t).toDataURL();
Promise.all([loadAll(),document.fonts?document.fonts.load('28px Pix'):0]).then(()=>{
  buildAv();newGame();requestAnimationFrame(frame);window.__ready=1;
  const[a,b,c]=location.hash.replace('#','').split(':');
  if(a==='attic')startAttic();else if(a==='box')openBox(b||'maison');else if(a==='dev'){const h=b||'cuisine';develop(BOXES.find(x=>x.habits.includes(h)).id,h,+(c||0));}
  else if(a==='album'){fillRandom();startAlbum();}else if(a==='today'){fillRandom();startToday();}else if(a==='bilan'){fillRandom();startBilan();}else if(a==='creator')startCreator();else if(a==='collection'){[['cuisine',0],['cuisine',2],['lecture',1],['chat',0],['baseball',1]].forEach(([h,m])=>markSeen(h,m));startCollection();}
  else if(a==='scene'){}else startTitle();
});
