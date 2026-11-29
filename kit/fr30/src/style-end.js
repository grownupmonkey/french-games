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

/* ---------- the event: backdrops ---------- */
const BD={};
function tint(src,col,a){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);return c;}
function bdBase(fn){const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;fn(g);return c;}
const vg=(g,x,y,w,h,c1,c2)=>{const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fillRect(x,y,w,h);};
const pine=(g,x,y,h,c,c2)=>{for(let k=0;k<4;k++){const w=h*.55-k*h*.1,yy=y-h+k*h*.22;g.fillStyle=k%2?c2:c;g.beginPath();g.moveTo(x,yy);g.lineTo(x-w/2,yy+h*.34);g.lineTo(x+w/2,yy+h*.34);g.fill();}g.fillStyle='#5a3a20';g.fillRect(x-1,y-4,3,6);};
BD.entrevue=()=>bdBase(g=>{g.fillStyle='#dfe6d6';g.fillRect(0,0,W,150);g.fillStyle='#bcc9b0';g.fillRect(0,92,W,58);g.fillStyle='#fffaf0';g.fillRect(0,90,W,2);
  vg(g,0,150,W,120,'#6e7b98','#56627e');for(let x=0;x<W;x+=24){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(x,150,12,120);}
  g.fillStyle='#8a6a3a';g.fillRect(60,34,92,62);g.fillStyle='#cfe3f2';g.fillRect(64,38,84,54);vg(g,64,38,84,54,'#bcd6ea','#e8f2f8');g.fillStyle='#8a6a3a';g.fillRect(104,38,3,54);g.fillRect(64,63,84,3);
  g.fillStyle='#fff';g.fillRect(190,40,30,22);g.fillStyle='#8a6a3a';g.fillRect(189,39,32,2);g.fillRect(189,62,32,2);g.fillRect(189,39,2,25);g.fillRect(219,39,2,25);g.fillStyle='#c9b27a';g.fillRect(194,46,22,2);g.fillRect(194,52,16,2);
  /* desk */g.fillStyle='#5a3a20';g.fillRect(270,168,150,8);g.fillStyle='#8a5a30';g.fillRect(270,160,150,10);g.fillStyle='#b07a40';g.fillRect(270,160,150,2);g.fillStyle='#5a3a20';g.fillRect(278,176,6,34);g.fillRect(406,176,6,34);});
BD.randonnee=()=>bdBase(g=>{vg(g,0,0,W,130,'#8d9db0','#c3ced8');g.fillStyle='#7c8d86';g.beginPath();g.moveTo(0,130);g.lineTo(90,70);g.lineTo(190,120);g.lineTo(280,60);g.lineTo(400,125);g.lineTo(480,90);g.lineTo(480,140);g.lineTo(0,140);g.fill();
  vg(g,0,130,W,140,'#5f8a56','#3f6a3a');for(const[x,y,h]of[[20,150,70],[70,142,60],[120,150,76],[380,146,66],[430,152,80],[460,142,56],[330,140,52]])pine(g,x,y,h,'#2f5f40','#3a7048');
  g.fillStyle='#8a6a4a';g.beginPath();g.moveTo(190,160);g.lineTo(290,160);g.lineTo(380,270);g.lineTo(60,270);g.fill();g.fillStyle='#a28060';g.beginPath();g.moveTo(205,160);g.lineTo(275,160);g.lineTo(330,270);g.lineTo(120,270);g.fill();
  for(const[x,y]of[[140,230],[300,250],[250,200],[190,215]]){g.fillStyle='#7a5a3a';g.fillRect(x,y,6,2);}
  for(const pine2 of[[40,190,90],[430,200,96]])pine(g,pine2[0],pine2[1],pine2[2],'#264f36','#2f6040');});
BD.soiree=()=>bdBase(g=>{g.fillStyle='#2f5d62';g.fillRect(0,0,W,150);for(let x=0;x<W;x+=20){g.fillStyle='rgba(255,255,255,.05)';g.fillRect(x,0,10,150);}g.fillStyle='#244a4e';g.fillRect(0,108,W,42);g.fillStyle='#e6c26a';g.fillRect(0,106,W,2);
  vg(g,0,150,W,120,'#a97a52','#8a5e3a');for(let y=150,r=0;y<H;y+=12,r++){g.fillStyle='rgba(60,30,10,.18)';g.fillRect(0,y,W,1);for(let x=(r*29)%50;x<W;x+=50){g.fillRect(x,y,1,12);}}
  g.fillStyle='#b0463c';g.fillRect(250,118,150,44);g.fillStyle='#c9564a';g.fillRect(250,118,150,8);g.fillStyle='#8a2f28';g.fillRect(250,150,150,12);g.fillStyle='#b0463c';g.fillRect(244,126,10,36);g.fillRect(396,126,10,36);
  g.fillStyle='#fbe9d0';g.fillRect(100,50,40,28);g.fillStyle='#8a6a3a';g.fillRect(99,49,42,2);g.fillRect(99,77,42,2);g.fillRect(99,49,2,30);g.fillRect(139,49,2,30);g.fillStyle='#4a9a58';g.fillRect(110,58,10,12);g.fillStyle='#e88b9c';g.fillRect(124,60,10,10);
  g.fillStyle='#5a3a20';g.fillRect(150,210,70,6);g.fillStyle='#7a5030';g.fillRect(150,206,70,6);});
BD.soccer=()=>bdBase(g=>{vg(g,0,0,W,110,'#79c6ee','#cfeefa');g.fillStyle='#6fae5a';g.beginPath();g.moveTo(0,104);g.lineTo(120,92);g.lineTo(280,100);g.lineTo(480,90);g.lineTo(480,112);g.lineTo(0,112);g.fill();
  for(let i=0;i<9;i++){g.fillStyle=i%2?'#58a043':'#4f9a3c';g.fillRect(0,110+i*18,W,18);}g.fillStyle='rgba(255,255,255,.7)';g.fillRect(0,140,W,2);g.fillRect(238,110,2,160);g.beginPath();g.ellipse(239,200,50,16,0,0,7);g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=2;g.stroke();
  g.fillStyle='#f4f4f4';g.fillRect(40,70,3,42);g.fillRect(110,70,3,42);g.fillRect(40,70,73,3);g.fillStyle='rgba(255,255,255,.35)';for(let x=44;x<110;x+=6)g.fillRect(x,73,1,38);
  g.fillStyle='#fff';g.beginPath();g.arc(340,232,6,0,7);g.fill();g.fillStyle='#2a1c10';g.fillRect(338,230,3,3);g.fillStyle='rgba(30,60,20,.25)';g.beginPath();g.ellipse(340,239,7,2,0,0,7);g.fill();});
BD.mariage=()=>bdBase(g=>{vg(g,0,0,W,178,'#aebbd8','#e6ecf6');g.fillStyle='#c8cfdc';g.fillRect(150,40,180,140);g.fillStyle='#b0b8c8';for(let y=44;y<180;y+=10)g.fillRect(150,y,180,1);g.fillStyle='#98a2b6';g.fillRect(150,40,180,6);g.fillStyle='#b8c0d0';g.beginPath();g.moveTo(135,42);g.lineTo(240,0);g.lineTo(345,42);g.fill();
  g.fillStyle='#e8c070';g.beginPath();g.arc(240,70,12,0,7);g.fill();g.fillStyle='#6a4a30';g.fillRect(238,58,4,24);g.fillRect(228,68,24,4);
  g.fillStyle='#3a2a20';g.beginPath();g.moveTo(215,180);g.lineTo(215,120);g.arc(240,120,25,Math.PI,0);g.lineTo(265,180);g.fill();g.fillStyle='#ffd88a';g.beginPath();g.moveTo(220,180);g.lineTo(220,122);g.arc(240,122,20,Math.PI,0);g.lineTo(260,180);g.fill();
  g.fillStyle='#d6dcea';for(const x of[170,300]){g.fillRect(x,100,20,40);g.fillStyle='#ffd88a';g.fillRect(x+3,104,14,32);g.fillStyle='#d6dcea';}
  vg(g,0,176,W,100,'#f4f7fc','#dfe6f2');g.fillStyle='#e6ebf5';g.fillRect(190,176,100,14);g.fillStyle='#cfd7e6';g.fillRect(190,188,100,2);g.fillRect(196,176,88,2);
  for(let i=0;i<14;i++){g.fillStyle='rgba(120,140,170,.18)';g.fillRect((i*37)%W,200+(i*23)%60,18,2);}});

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
  if(E.id==='entrevue'){shadow(ox,oy+1,8,2,.2);spr(oc,'idle',3,Math.floor(T*4),ox,oy,3);ctx.fillStyle='#5a3a20';ctx.fillRect(270,168,150,8);ctx.fillStyle='#8a5a30';ctx.fillRect(270,160,150,10);ctx.fillStyle='#b07a40';ctx.fillRect(270,160,150,2);}
  else{shadow(ox,oy+1,9,2.4,.28);spr(oc,'idle',od,Math.floor(T*4),ox,oy,3);}
  /* me: walks in, then stands at x=200 */
  const wx=Math.min(1,t/1.5),mx=-40+(200+40)*(1-Math.pow(1-wx,2)),my=222,walking=wx<1;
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
