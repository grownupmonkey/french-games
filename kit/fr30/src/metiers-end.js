/* ===== Le salon des métiers: title, avatar, the choice, the result, reflection, bilan, start ===== */
function ensureHall(){if(!HALLBG){HALLBG=buildHallBG();HALLL=lightLayer('rgb(250,244,234)',[[70,46,90,'255,236,200',.28],[187,46,70,'255,230,190',.28],[288,46,70,'255,230,200',.26],[404,46,86,'255,226,200',.28]]);}}
/* ---------- title ---------- */
function startTitle(){
  mode='title';clearUI();ensureHall();
  onFrame=()=>{ctx.drawImage(HALLBG,0,0);drawHallProps(ctx);shadow(300,206,6,2,.3);spr(AV.me||(AV.me=compose(look)),'walk',3,Math.floor(T*8),300,206);applyLight(HALLL,.5,'40,20,20');ctx.fillStyle='rgba(30,12,30,.45)';ctx.fillRect(0,0,W,H);};
  const have=!!savedLook()&&!!look.name,best=LS.get(SAVE+'.best',0);
  el(`<div class="title"><div class="tlogo">Le salon des métiers</div><div class="tsub">La colocation · jeu 4</div><p class="tp">Visite quatre stands, parle de ton avenir et reçois un tampon à chaque stand !</p>
    <div class="tbtns">${have?`<button class="btn" id="tGo">Jouer avec ${esc(look.name)}</button><button class="btn sec" id="tAv">Changer d’avatar</button>`:`<button class="btn" id="tAv">Créer mon avatar</button>`}</div>
    ${best?`<div class="tbest">Meilleur score : ${best} / 100</div>`:''}<div class="tkeys">Souris ou flèches · E pour entrer dans un stand</div></div>`);
  if(have)$('#tGo').onclick=()=>{actx();sfx('ok');buildAv();newGame();startHall(true);};$('#tAv').onclick=()=>{actx();sfx('ok');startCreator();};
}

/* ---------- avatar creator (same parts as Ma semaine and Le marché; the avatar is shared between the 30-3Y games) ---------- */
let crDir=3;
function startCreator(){mode='creator';clearUI();ensureHall();onFrame=()=>{ctx.drawImage(HALLBG,0,0);ctx.fillStyle='rgba(30,12,30,.7)';ctx.fillRect(0,0,W,H);};buildCreator();}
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
  $('#crOk').onclick=()=>{look.name=($('#nm').value||'').trim()||'Alex';LS.set('jeuxFr30.look',look);buildAv();startHall(true);};
}


/* ---------- the choice: which stand do I want for my internship? ---------- */
function startFinale(){
  mode='finale';clearUI();closePanel('hud');ensureHall();onFrame=()=>{ctx.drawImage(HALLBG,0,0);ctx.fillStyle='rgba(30,12,30,.6)';ctx.fillRect(0,0,W,H);};
  const cards=ORDER.map(id=>{const b=BOOTH[id];return`<button class="pickc" data-id="${id}" style="border-color:${b.col}"><div class="pickt" style="background:${b.col}">${b.nom}</div><div class="picku"><canvas width="16" height="32" data-u="${id}"></canvas></div><div class="pickj">${esc(b.job())}</div></button>`;}).join('');
  el(`<div class="overlay" id="finp"><div class="checkcard wide"><h2>Quel stand te plaît le plus ?</h2><p class="small">Tu as tous les tampons. Choisis ton stage de rêve !</p><div class="picks">${cards}</div></div></div>`);
  $$('canvas[data-u]').forEach(c=>{const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(uniFrame(c.dataset.u),0,0);});
  $$('.pickc').forEach(b=>b.onclick=()=>{G.pick=b.dataset.id;sfx('chime');closePanel('finp');fadeTo(startResult,500);});
}
function startResult(){
  mode='result';clearUI();const id=G.pick,b=BOOTH[id];const rec=compose(b.rec);const t0=T;
  onFrame=()=>{ctx.drawImage(roomBG(id),0,0);const rx=190,ry=222,mx=80,my=222;
    shadow(rx,ry+1,14,3.4,.3);spr(rec,'idle',3,Math.floor(T*3),rx,ry-4,3);shadow(mx,my+1,14,3.4,.3);
    const bob=Math.abs(Math.sin(T*4))*2;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(uniFrame(id),0,0,16,32,mx-24,Math.round(my-96-bob),48,96);ctx.restore();
    if(((T-t0)%3)<1.2)bubble('heart',rx,ry-102,2);applyLight(lightLayer('rgb(252,246,238)',[[170,110,110,'255,238,200',.25],[372,110,110,'255,236,200',.22]]),.4,'30,20,20');};
  const plan=(G.plan[id]||[]).map(s=>`<li>${esc(s)}</li>`).join('');
  el(`<div class="overlay side" id="resp"><div class="checkcard"><h2>Dans dix ans, tu seras ${esc(b.job())} !</h2><p class="small">Voici ton plan, avec tes phrases :</p><ul class="plan">${plan}</ul><div class="cbtns"><button class="btn" id="rsGo">Continuer →</button></div></div></div>`);
  sfx('chime');$('#rsGo').onclick=()=>{closePanel('resp');fadeTo(startReflect,500);};
}

/* ---------- reflection (English is fine here) ---------- */
function startReflect(){
  mode='reflect';clearUI();onFrame=()=>{ctx.drawImage(roomBG(G.pick||'hopital'),0,0);ctx.fillStyle='rgba(30,12,30,.78)';ctx.fillRect(0,0,W,H);};
  const hard=['The future (je serai, j’aiderai…)','The conditional (je ferais, j’aimerais…)','Irregular verbs (être, avoir, aller, faire)','Choosing the right person (je / tu / il)','Telling past from future'];
  const words=['infirmier·ère','enseignant·e','entraîneur·euse','vendeur·euse','un stage','propriétaire','un employé'];
  const chips=a=>a.map(x=>`<button class="chip" data-v="${esc(x)}">${esc(x)}</button>`).join('');
  el(`<div class="reflect"><h2>Réflexion <small>· you can answer in English</small></h2>
    <div class="q"><b>1. What was the hardest part of talking about the future?</b><div class="chips" data-q="hard">${chips(hard)}</div></div>
    <div class="q"><b>2. Which job words do you want to remember?</b><div class="chips" data-q="words">${chips(words)}</div></div>
    <div class="q"><b>3. In ten years, I will… (English or French)</b><textarea id="rText" rows="3" placeholder="Write one sentence."></textarea></div>
    <div class="cbtns"><button class="btn" id="rDone">Voir mon bilan →</button></div></div>`);
  $$('.chips').forEach(ch=>ch.querySelectorAll('.chip').forEach(b=>b.onclick=()=>b.classList.toggle('sel')));
  $('#rDone').onclick=()=>{G.reflect={hard:$$('.chips[data-q=hard] .sel').map(b=>b.dataset.v),words:$$('.chips[data-q=words] .sel').map(b=>b.dataset.v),text:$('#rText').value.trim()};LS.set(SAVE+'.reflect',G.reflect);fadeTo(startBilan,500);};
}

/* ---------- bilan ---------- */
const scoreNow=()=>Math.max(40,Math.round(100*G.first/12));
function startBilan(){
  mode='bilan';clearUI();const score=scoreNow(),stars=score>=90?3:score>=70?2:1,best=Math.max(LS.get(SAVE+'.best',0),score);LS.set(SAVE+'.best',best);
  onFrame=()=>{ctx.drawImage(roomBG(G.pick||'hopital'),0,0);ctx.fillStyle='rgba(30,12,30,.72)';ctx.fillRect(0,0,W,H);};
  try{if(window.GVJetons&&!startBilan.paid){startBilan.paid=1;GVJetons.award(GAME_ID,score/100);}}catch(e){}
  const msg=score>=90?'Excellent ! Le futur et le conditionnel n’ont plus de secrets pour toi.':score>=70?'Très bien ! Quelques formes à revoir : le futur et le conditionnel.':'Tu as réussi tous les stands. Révise le futur (je serai) et le conditionnel (je ferais).';
  const b=BOOTH[G.pick||'hopital'];
  el(`<div class="bilan"><h2>Bilan du salon</h2><div class="stars">${'★'.repeat(stars)}<i>${'★'.repeat(3-stars)}</i></div><div class="bscore">${score} <small>/ 100</small></div><p>${msg}</p>
    <div class="bstats"><div><b>${G.first} / 12</b><span>bonnes réponses du premier coup</span></div><div><b>${G.tries-12<0?0:G.tries-12}</b><span>essai${G.tries-12>1?'s':''} de plus</span></div><div><b>${esc(b.job())}</b><span>ton choix de stage</span></div></div>
    <div class="cbtns"><button class="btn sec" id="bPic">Télécharger ma carte</button><button class="btn" id="bAgain">Rejouer le salon</button></div><a class="bhome" href="../index.html">← Retour aux jeux</a></div>`);
  $('#bPic').onclick=()=>downloadCard(score);$('#bAgain').onclick=()=>{startBilan.paid=0;newGame();startHall(true);};
}
function downloadCard(score){
  const id=G.pick||'hopital',b=BOOTH[id];const c=document.createElement('canvas');c.width=620;c.height=760;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#fbf3e4';g.fillRect(0,0,c.width,c.height);g.fillStyle='#1f2a44';g.fillRect(0,0,c.width,70);g.fillStyle='#fbf3e4';g.font='700 38px Pix, monospace';g.textAlign='center';g.fillText('LE SALON DES MÉTIERS',c.width/2,50);
  g.fillStyle=b.col;g.fillRect(30,90,560,330);g.drawImage(uniFrame(id),0,0,16,32,c.width/2-100,100,200,310);
  g.fillStyle='#2a1c10';g.font='700 34px Pix, monospace';g.fillText(look.name+' · '+b.job(),c.width/2,470);
  g.textAlign='left';g.font='24px Pix, monospace';let y=520;(G.plan[id]||[]).forEach(s=>{g.fillText('• '+s.slice(0,44),40,y);y+=34;});
  g.font='700 30px Pix, monospace';g.textAlign='center';g.fillText('Score : '+score+' / 100',c.width/2,730);
  c.toBlob(bl=>{const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='salon-des-metiers.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);});
}

/* ---------- start (and hooks for testing: #hall, #booth:hopital, #finale, #bilan, #creator) ---------- */
function solveBooth(){const q=B.cur;const k=q.opts.findIndex(o=>o.ok);const btn=document.querySelector('.ans[data-i="'+k+'"]');if(btn)btn.click();}
window.__G=G;window.__solve=()=>solveBooth();window.__B=()=>B;
window.__go={hall:()=>{buildAv();newGame();startHall(true);},booth:id=>{buildAv();newGame();startHall(false);startBooth(id||'hopital');},finale:()=>{buildAv();newGame();ORDER.forEach(id=>{G.done[id]=true;G.first+=3;G.tries+=3;G.plan[id]=BOOTH[id].q.map(q=>qText(q.o.map(qText).find(o=>o[1])[0]));});startFinale();},
  result:id=>{buildAv();newGame();G.pick=id||'hopital';ORDER.forEach(k=>{G.done[k]=true;G.first+=3;G.tries+=3;G.plan[k]=BOOTH[k].q.map(q=>qText(q.o.map(qText).find(o=>o[1])[0]));});startResult();},
  bilan:()=>{buildAv();newGame();G.pick='hopital';G.first=10;G.tries=14;G.plan.hopital=['Je serai.'];startBilan();},creator:()=>{buildAv();startCreator();}};
Promise.all([loadAll(),document.fonts?document.fonts.load('28px Pix'):0]).then(()=>{
  buildAv();requestAnimationFrame(frame);
  const h=location.hash.replace('#','');const[a,b]=h.split(':');
  if(a==='hall')__go.hall();else if(a==='booth')__go.booth(b);else if(a==='finale')__go.finale();else if(a==='result')__go.result(b);else if(a==='bilan')__go.bilan();else if(a==='creator')__go.creator();
  else startTitle();
});
