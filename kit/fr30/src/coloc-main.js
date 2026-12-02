/* ===== La nouvelle coloc: engine. Time is the currency; nothing here names an applicant (all content is in POOL). ===== */
function fadeTo(cb,ms=500){const f=el(`<div class="fade"></div>`);requestAnimationFrame(()=>f.style.opacity=1);setTimeout(()=>{cb();f.style.opacity=0;setTimeout(()=>f.remove(),ms);},ms);}
let G=null;const SHEETS={};
const sheet=a=>SHEETS[a.id]||(SHEETS[a.id]=compose(a.look));
const APP=id=>POOL.find(a=>a.id===id);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
function newGame(){const apps=shuffle(POOL).slice(0,4).map(a=>a.id),V={};
  apps.forEach(id=>{const a=APP(id),v={};for(const k in (a.vary||{}))v[k]=a.vary[k][(Math.random()*a.vary[k].length)|0];V[id]=v;});
  G={t:WINDOWS[0][0]*1440+WINDOWS[0][1]*60,apps,V,known:{},noted:{},done:{},meet:{},sel:apps[0],wish:null,ines:0,q:{ok:0,bad:0},typ:{n:0,tries:0},log:[],choice:null,mail:null,t0:Date.now()};
  apps.forEach(id=>{G.known[id]=[];G.noted[id]=[];G.done[id]={};});}

/* ---------- time ---------- */
const hh=m=>{const h=Math.floor(m/60)%24,mi=m%60;return h+' h'+(mi?' '+String(mi).padStart(2,'0'):'');};
const dayOf=m=>Math.floor(m/1440);
const fmt=m=>DAYS[dayOf(m)]+' '+hh(m);
const winOf=m=>WINDOWS.find(([d,a,b])=>m>=d*1440+a*60&&m<d*1440+b*60)||null;
const winEnd=w=>w[0]*1440+w[2]*60;
function fits(cost){const w=winOf(G.t);return !!w&&G.t+cost<=winEnd(w)&&G.t+cost<=DEADLINE;}
function nextWin(){return WINDOWS.find(([d,a])=>d*1440+a*60>G.t)||null;}
function timeLeft(){let s=0;for(const w of WINDOWS){const a=w[0]*1440+w[1]*60,b=winEnd(w);if(b>G.t)s+=b-Math.max(a,G.t);}return s;}
const TOTAL=WINDOWS.reduce((s,w)=>s+(w[2]-w[1])*60,0);
function spend(cost){G.t+=cost;if(!winOf(G.t)){const n=nextWin();if(!n)G.t=DEADLINE;}}
const costTx=c=>c>=60?(c/60|0)+' h'+(c%60?' '+c%60:''):c+' min';

/* ---------- facts ---------- */
function holds(a,f){const F=a.facts[f];return F&&(!F.if||F.if(G.V[a.id]));}
function addFacts(id,list){const a=APP(id),add=[];(list||[]).forEach(f=>{if(holds(a,f)&&!G.known[id].includes(f)){G.known[id].push(f);add.push(a.facts[f].t);}});
  if(add.length)toast('Carnet · '+a.name+' : '+add.join(' '));return add;}
function toast(t){const d=el(`<div class="toast">${esc(t)}</div>`);setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),500);},3800);}

/* ---------- the sentence checker ---------- */
const deacc=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
function norm(s){return s.replace(/[’`´]/g,"'").replace(/\s+/g,' ').replace(/\s+([?!.,;:])/g,'$1').replace(/(\d+)\s*h\s*(00)?\b/gi,'$1 h').trim().toLowerCase();}
const strip=s=>s.replace(/[.!?]+$/,'').trim();
const toks=s=>strip(s).replace(/'/g,"' ").split(' ').filter(Boolean);
function check(input,task){const raw=norm(input),hasQ=/\?\s*$/.test(raw),s=strip(raw);if(!s)return{ok:false,msg:'Écris une phrase complète.'};
  const models=task.models.map(m=>norm(m)),ms=models.map(strip);
  if(ms.includes(s)){if(task.q&&!hasQ)return{ok:false,msg:'C’est une question : ajoute un point d’interrogation (?).'};return{ok:true};}
  const i=ms.map(deacc).indexOf(deacc(s));if(i>=0){if(task.q&&!hasQ)return{ok:false,msg:'C’est une question : ajoute un point d’interrogation (?).'};return{ok:true,accent:task.models[i]};}
  const T=toks(deacc(s));
  if(task.third&&/^(je|j')$/.test(T[0]))return{ok:false,msg:'Écris à la 3e personne : '+task.pron+' (ou '+task.name+'), pas « je ».'};
  if(task.third&&((task.pron==='elle'&&T[0]==='il')||(task.pron==='il'&&T[0]==='elle')))return{ok:false,msg:task.name+' : c’est « '+task.pron+' ».'};
  for(const[re,msg]of(task.hints||[]))if(new RegExp(re,'i').test(deacc(s)))return{ok:false,msg};
  /* closest model, first difference */
  let best=null;for(const m of ms){const M=toks(deacc(m));let k=0;while(k<M.length&&k<T.length&&M[k]===T[k])k++;const sc=k-Math.abs(M.length-T.length)*.5;if(!best||sc>best.sc)best={sc,M,k};}
  const M=best.M,k=best.k;
  if(k>=M.length&&T.length>M.length)return{ok:false,msg:'Il y a un ou des mots en trop à la fin.'};
  if(k>=T.length)return{ok:false,msg:'Il manque la fin de la phrase.'};
  const w=M[k];if((task.verbs||[]).map(deacc).includes(w))return{ok:false,msg:`Vérifie le verbe (le mot n° ${k+1}).`};
  if(T.length<M.length&&T[k]===M[k+1])return{ok:false,msg:`Il manque un mot après « ${T[k-1]||'…'} ».`};
  return{ok:false,msg:`Presque ! Vérifie le mot n° ${k+1} (« ${T[k]} »).`};}
/* a typed-sentence panel; cb(true) when accepted */
function typeBox({title,prompt,task,place,onDone}){let tries=0;closePanel('tbox');
  el(`<div class="overlay" id="tbox"><div class="checkcard tcard"><h2>${title}</h2><p class="tprompt">${prompt}</p><input id="tIn" autocomplete="off" spellcheck="false" placeholder="${esc(place||'Écris une phrase complète.')}"><div class="tfb" id="tFb"></div>
    <div class="cbtns"><button class="btn" id="tOk">Vérifier</button></div></div></div>`);
  const inp=$('#tIn');inp.focus();const go=()=>{const r=check(inp.value,task);tries++;G.typ.tries++;
    if(r.ok){G.typ.n++;sfx('ok');$('#tFb').className='tfb ok';$('#tFb').innerHTML='✓ Bravo !'+(r.accent?` <small>Attention aux accents : « ${esc(r.accent)} »</small>`:'');$('#tOk').textContent='Continuer →';$('#tOk').onclick=()=>{closePanel('tbox');onDone(tries);};inp.disabled=true;return;}
    sfx('no');$('#tFb').className='tfb';if(tries>=3){G.typ.n++;$('#tFb').innerHTML=esc(r.msg)+`<br><b>Une bonne réponse :</b> ${esc(task.models[0])}`;$('#tOk').textContent='Continuer →';$('#tOk').onclick=()=>{closePanel('tbox');onDone(tries);};inp.disabled=true;}
    else $('#tFb').textContent=r.msg+' (essai '+tries+' / 3)';};
  $('#tOk').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'&&!inp.disabled)go();};}
function noteTask(a,n,said){const pron=a.g==='f'?'elle':'il';const cap=s=>s[0].toUpperCase()+s.slice(1);
  const models=[];n.m.forEach(m=>{models.push(m.replace('{S}',cap(pron)));models.push(m.replace('{S}',a.name));});
  return{title:'Mon carnet',prompt:`${esc(a.name)} a dit : « ${esc(said)} »<br>Écris le fait important dans ton carnet, <b>à la 3e personne</b> (${pron} / ${esc(a.name)}).`,task:{models,verbs:n.v||[],third:true,pron,name:a.name},place:cap(pron)+' …'};}

/* ---------- title, avatar, intro ---------- */
function startTitle(){mode='title';clearUI();if(!G)newGame();onFrame=()=>{drawFlat(null,T);ctx.fillStyle='rgba(20,12,30,.5)';ctx.fillRect(0,0,W,H);};
  const have=!!savedLook()&&!!look.name,best=LS.get(SAVE+'.best',0);
  el(`<div class="title"><div class="tlogo">La nouvelle coloc</div><div class="tsub">La colocation · jeu 6</div><p class="tp">Théo déménage. Tu as jusqu’à dimanche 20 h pour trouver une nouvelle coloc. Tu n’auras pas le temps de tout savoir… choisis bien !</p>
    <div class="tbtns">${have?`<button class="btn" id="tGo">Jouer avec ${esc(look.name)}</button><button class="btn sec" id="tAv">Changer d’avatar</button>`:`<button class="btn" id="tAv">Créer mon avatar</button>`}</div>${best?`<div class="tbest">Meilleur score : ${best} / 100</div>`:''}<div class="tkeys">Environ 80 minutes · le temps passe à chaque action</div></div>`);
  if(have)$('#tGo').onclick=()=>{actx();sfx('ok');buildAv();newGame();fadeTo(startIntro);};$('#tAv').onclick=()=>{actx();sfx('ok');startCreator();};}
function startCreator(){mode='creator';clearUI();onFrame=()=>{drawFlat(null,T);ctx.fillStyle='rgba(20,12,30,.7)';ctx.fillRect(0,0,W,H);};buildCreator();}
function prevCanvas(l){const c=document.createElement('canvas');c.width=16;c.height=32;c.className='pv';const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(compose(l),3*6*16,0,16,32,0,0,16,32);return c;}
function buildCreator(){closePanel('creator');const cl=()=>JSON.parse(JSON.stringify(look)),Rg=n=>Array.from({length:n},(_,k)=>k+1);
  el(`<div class="creator" id="creator"><h2>Mon avatar</h2><div class="cr-main"><div class="cr-big" id="crBig"></div><div class="cr-opts" id="crOpts"></div></div></div>`);
  const big=prevCanvas(look);big.className='pvbig';$('#crBig').appendChild(big);const o=$('#crOpts');
  const grp=(title,ids,cur,set,mkf)=>{const d=document.createElement('div');d.className='grp';d.innerHTML=`<h3>${title}</h3>`;const rw=document.createElement('div');rw.className='opts';
    ids.forEach(i=>{const b=document.createElement('button');b.className='opt'+(i===cur?' sel':'');b.appendChild(prevCanvas(mkf(i)));b.onclick=()=>{set(i);buildCreator();};rw.appendChild(b);});d.appendChild(rw);o.appendChild(d);};
  grp('Peau',Rg(9),look.body,v=>look.body=v,i=>Object.assign(cl(),{body:i}));grp('Yeux',Rg(7),look.eyes,v=>look.eyes=v,i=>Object.assign(cl(),{eyes:i}));
  grp('Coiffure',Rg(6),look.hair[0],v=>look.hair[0]=v,i=>Object.assign(cl(),{hair:[i,look.hair[1]]}));grp('Couleur',Rg(3),look.hair[1],v=>look.hair[1]=v,i=>Object.assign(cl(),{hair:[look.hair[0],i]}));
  const nm=document.createElement('div');nm.className='namerow';nm.innerHTML=`<h3>Prénom</h3><input type="text" id="nm" maxlength="14" value="${esc(look.name||'')}" placeholder="Ton prénom"><span class="acc">Accord :</span><span class="tog"><button data-g="m" class="${look.g!=='f'?'sel':''}">prêt</button><button data-g="f" class="${look.g==='f'?'sel':''}">prête</button></span><button class="btn" id="crOk">À l’appart ▶</button>`;o.appendChild(nm);
  $('#nm').oninput=ev=>look.name=ev.target.value;$$('.tog button').forEach(b=>b.onclick=()=>{look.g=b.dataset.g;buildCreator();});
  $('#crOk').onclick=()=>{look.name=($('#nm').value||'').trim()||'Alex';LS.set('jeuxFr30.look',look);buildAv();newGame();fadeTo(startIntro);};}
function startIntro(){mode='intro';clearUI();const theo=AV.theo||(AV.theo=compose(THEO));
  onFrame=()=>{drawFlat(theo,T);};
  const needs=NEEDS.map(n=>`<li>${esc(n.t)}</li>`).join(''),wishes=WISHES.map(w=>`<button class="chip" data-w="${w.id}">${esc(w.t)}</button>`).join('');
  el(`<div class="overlay side" id="intro"><div class="checkcard"><h2>Théo déménage !</h2><p class="small">« J’ai eu le stage à Québec ! Je pars à la fin du mois. » Inès et toi, vous avez <b>jusqu’à dimanche 20 h</b> pour donner un nom à Mme Tremblay, la propriétaire.</p>
    <p><b>Inès a besoin de :</b></p><ul class="needs">${needs}</ul><p><b>Et toi, tu aimerais…</b></p><div class="chips" id="wch">${wishes}</div><div class="cbtns"><button class="btn" id="inGo" disabled>C’est parti →</button></div></div></div>`);
  $$('#wch .chip').forEach(b=>b.onclick=()=>{$$('#wch .chip').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');G.wish=b.dataset.w;$('#inGo').disabled=false;sfx('pick');});
  $('#inGo').onclick=()=>{sfx('ok');closePanel('intro');startHub();};}

/* ---------- the hub: the flat + the case file ---------- */
function topbar(){const tl=timeLeft(),pct=Math.round(100*tl/TOTAL),w=winOf(G.t),n=nextWin();
  return`<div class="topbar"><div class="clk2"><b>${esc(fmt(G.t))}</b><span>${w?'jusqu’à '+hh(winEnd(w)):'nuit'}</span></div><div class="tbar"><i style="width:${pct}%"></i><span>${costTx(tl)} avant dimanche 20 h</span></div>
    <button class="btn sec sm" id="tbNote">Carnet</button><button class="btn sec sm" id="tbInes">Parler à Inès <small>30 min</small></button>${n?`<button class="btn sec sm" id="tbSleep">Dormir → ${DAYS[n[0]]} ${n[1]} h</button>`:''}<button class="btn sm" id="tbDec">Décider</button></div>`;}
function wireTop(){$('#tbNote').onclick=()=>{sfx('pick');showNotebook();};$('#tbDec').onclick=()=>{sfx('ok');startDecide();};
  const ib=$('#tbInes');ib.disabled=!fits(30);ib.onclick=()=>{spend(30);const t=INES_TALK[G.ines%INES_TALK.length];G.ines++;sfx('pick');info('Inès',`<p class="memo">« ${esc(t)} »</p>`);};
  const sb=$('#tbSleep');if(sb)sb.onclick=()=>{const n=nextWin();G.t=n[0]*1440+n[1]*60;sfx('chime');startHub();};}
function info(title,html,after){el(`<div class="overlay" id="infop"><div class="checkcard">${title?`<h2>${title}</h2>`:''}${html}<div class="cbtns"><button class="btn" id="ifOk">OK</button></div></div></div>`);$('#ifOk').onclick=()=>{closePanel('infop');(after||startHub)();};}
function portrait(a,s=3){const c=document.createElement('canvas');c.width=16;c.height=24;c.className='port';c.style.width=16*s+'px';c.style.height=24*s+'px';const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(sheet(a),3*6*16,4,16,24,0,0,16,24);return c;}
function startHub(){mode='hub';clearUI();if(G.t>=DEADLINE||(!winOf(G.t)&&!nextWin())){return startDecide(true);}if(!winOf(G.t)){const n=nextWin();G.t=n[0]*1440+n[1]*60;}
  onFrame=()=>drawFlat(null,T);
  const a=APP(G.sel),V=G.V[a.id],D=G.done[a.id],m=G.meet[a.id];
  const tabs=G.apps.map(id=>{const b=APP(id);return`<button class="atab${id===G.sel?' sel':''}" data-a="${id}" style="--c:${b.col}"><span class="pslot" data-p="${id}"></span>${esc(b.name)}<i>${G.known[id].length}</i></button>`;}).join('');
  const act=(id,label,cost,ok,why,doneLbl)=>`<button class="act${D[id]&&doneLbl?' done':''}" data-act="${id}" ${ok?'':'disabled'}><span>${label}</span><b>${costTx(cost)}</b>${!ok&&why?`<em>${why}</em>`:''}${D[id]&&doneLbl?`<em class="dn">${doneLbl}</em>`:''}</button>`;
  const late=c=>fits(c)?'':'Pas assez de temps maintenant';
  const hour=(G.t%1440)/60;
  let meetBtn='';if(m&&!m.done){const inSlot=G.t>=m.start&&G.t<m.end,before=G.t<m.start,sameWin=winOf(m.start)===winOf(G.t);
    meetBtn=inSlot?`<button class="act go" data-act="meet"><span>${m.type==='vis'?'Visiter sa chambre':'Entrevue à l’appart'} — maintenant !</span><b>${m.type==='vis'?'2 h 30':'1 h max'}</b></button>`
      :before?(sameWin?`<button class="act" data-act="wait"><span>Attendre le rendez-vous (${esc(fmt(m.start))})</span><b>${costTx(m.start-G.t)}</b></button>`:`<div class="mnote">Rendez-vous : ${esc(fmt(m.start))}</div>`)
      :`<div class="mnote miss">Tu as manqué le rendez-vous de ${esc(fmt(m.start))}.</div>`;}
  const canText=(!m||m.done||G.t>=m.end)&&(D.meets||0)<MAX_MEETS;
  el(`<div id="hubui">${topbar()}<div class="dossier"><div class="atabs">${tabs}</div><div class="apage"><div class="ahead"><span class="pslot big" data-p="${a.id}"></span><div><h2>${esc(a.name)}, ${a.age} ans</h2><p>${esc(a.job)}</p></div></div>
    <div class="acts">${act('msg','Lire son message',10,fits(10),late(10),'lu')}
    ${act('text','Lui écrire un texto (rendez-vous)',10,fits(10)&&canText,canText?late(10):((D.meets||0)>=MAX_MEETS?'Pas d’autre rendez-vous possible cette semaine':'Un rendez-vous est déjà prévu'))}
    ${meetBtn}
    ${act('posts','Regarder ses réseaux sociaux',45,fits(45),late(45),'vu')}
    ${act('ref','Appeler '+a.ref.who,60,fits(60)&&hour>=9&&hour<16,(hour<9||hour>=16)?'On répond de 9 h à 17 h':late(60),'appelé')}
    ${act('gossip','Parler à '+a.gossip.who,60,fits(60),late(60),'fait')}</div></div></div></div>`);
  $$('.pslot').forEach(s=>s.appendChild(portrait(APP(s.dataset.p),s.classList.contains('big')?4:2)));
  $$('.atab').forEach(b=>b.onclick=()=>{G.sel=b.dataset.a;sfx('pick');startHub();});
  $$('.act').forEach(b=>b.onclick=()=>doAct(a,b.dataset.act));wireTop();}
function doAct(a,k){const V=G.V[a.id],D=G.done[a.id];sfx('pick');
  if(k==='msg'){spend(10);D.msg=1;info('Le message de '+esc(a.name),`<div class="sms in"><b>${esc(a.name)}</b><p>${esc(a.msg(V))}</p></div>`);}
  else if(k==='posts'){spend(45);D.posts=1;const P=a.posts(V);addFacts(a.id,P.flatMap(p=>p.f||[]));
    el(`<div class="overlay" id="infop"><div class="checkcard wide"><h2>@${esc(a.name.toLowerCase())}</h2><div class="posts">${P.map((p,i)=>`<div class="post"><canvas data-i="${i}"></canvas><p>${esc(p.cap)}</p></div>`).join('')}</div><div class="cbtns"><button class="btn" id="ifOk">OK</button></div></div></div>`);
    $$('.post canvas').forEach(c=>{const f=framed(cScene(P[+c.dataset.i].scene,sheet(a),.5,V));c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(f,0,0);});$('#ifOk').onclick=()=>{closePanel('infop');startHub();};}
  else if(k==='ref'){spend(60);D.ref=1;addFacts(a.id,a.ref.f(V));info('📞 '+esc(a.ref.who),`<p class="memo">« ${esc(a.ref.a(V))} »</p>`);}
  else if(k==='gossip'){spend(60);D.gossip=1;addFacts(a.id,a.gossip.f(V));info(esc(a.gossip.who),`<p class="memo">« ${esc(a.gossip.a(V))} »</p>`);}
  else if(k==='text')textFlow(a);
  else if(k==='wait'){G.t=G.meet[a.id].start;startHub();}
  else if(k==='meet'){const m=G.meet[a.id];m.done=true;if(m.type==='vis')startVisit(a);else startInterview(a);}}

/* ---------- texting for a meeting ---------- */
function slots(a,dur){const out=[];for(const[d,f,t]of a.avail){const w=WINDOWS.find(x=>x[0]===d);if(!w)continue;const s=Math.max(f,w[1]),e=Math.min(t,w[2]);
    for(let h=Math.ceil(s);h+Math.ceil(dur/60)<=e;h++){const st=d*1440+h*60;if(st>=G.t+10)out.push(st);}}return out.slice(0,8);}
function textFlow(a){const opt=t=>{const L=slots(a,t==='vis'?150:60);return L.length?L.map(s=>`<button class="chip slot" data-t="${t}" data-s="${s}">${esc(fmt(s))}</button>`).join(''):'<i>Pas de moment libre.</i>';};
  el(`<div class="overlay" id="infop"><div class="checkcard"><h2>Texto à ${esc(a.name)}</h2><p class="small">Ses disponibilités sont dans son message. Choisis un rendez-vous :</p>
    <p><b>Entrevue à l’appart (1 h)</b></p><div class="chips">${opt('int')}</div><p><b>Visiter sa chambre (2 h 30, avec le trajet)</b></p><div class="chips">${opt('vis')}</div><div class="cbtns"><button class="btn sec" id="ifX">Annuler</button></div></div></div>`);
  $('#ifX').onclick=()=>{closePanel('infop');startHub();};
  $$('.slot').forEach(b=>b.onclick=()=>{const t=b.dataset.t,s=+b.dataset.s,day=DAYS[dayOf(s)],h=(s%1440)/60;closePanel('infop');
    const models=t==='vis'?[`Est-ce que je peux visiter ta chambre ${day} à ${h} h ?`,`Est-ce que je pourrais visiter ta chambre ${day} à ${h} h ?`,`Je peux visiter ta chambre ${day} à ${h} h ?`,`Puis-je visiter ta chambre ${day} à ${h} h ?`,`Est-ce que je peux venir visiter ta chambre ${day} à ${h} h ?`]
      :[`Est-ce que tu peux venir ${day} à ${h} h ?`,`Peux-tu venir ${day} à ${h} h ?`,`Tu peux venir ${day} à ${h} h ?`,`Est-ce que tu pourrais venir ${day} à ${h} h ?`,`Pourrais-tu venir ${day} à ${h} h ?`,`Est-ce que tu veux venir ${day} à ${h} h ?`,`Veux-tu venir ${day} à ${h} h ?`,`Est-ce que tu peux venir à l'appart ${day} à ${h} h ?`];
    const hints=[['\\btu peut\\b','Avec « tu », le verbe pouvoir fait « tu peux ».'],['\\bje peut\\b','Avec « je », le verbe pouvoir fait « je peux ».'],['\\bpeut-tu\\b','Inversion : « peux-tu ».'],['\\bvenire?s?\\b(?!.*\\bvenir\\b)','']].filter(x=>x[1]);
    if(!new RegExp('\\b'+deacc(day)+'\\b').test('x'))hints.push(['^(?!.*\\b'+deacc(day)+'\\b)','N’oublie pas le jour : '+day+'.']);hints.push(['^(?!.*\\b'+h+' h)','N’oublie pas l’heure : à '+h+' h.']);
    typeBox({title:'Texto à '+esc(a.name),prompt:t==='vis'?`Demande à ${esc(a.name)} si tu peux <b>visiter sa chambre ${day} à ${h} h</b>.`:`Demande à ${esc(a.name)} de <b>venir à l’appart ${day} à ${h} h</b>.`,
      task:{models,q:true,verbs:['peux','pourrais','veux','venir','visiter'],hints},place:'Est-ce que…',onDone:()=>{spend(10);G.meet[a.id]={type:t,start:s,end:s+(t==='vis'?150:60),done:false};G.done[a.id].meets=(G.done[a.id].meets||0)+1;
        info('',`<div class="sms out"><b>Moi</b><p>${esc(models[0])}</p></div><div class="sms in"><b>${esc(a.name)}</b><p>Oui, parfait ! À ${esc(fmt(s))} !</p></div>`);}});});}

/* ---------- interview: build questions from tiles ---------- */
const OPEN=['Est-ce que','Où','Pourquoi','Comment','À quelle heure','Qu’est-ce que','Que'];
const VERBS=[...new Map(QB.map(q=>[q.v[0],q.v])).values()];
const COMPS=[...new Set(QB.map(q=>q.c))];
function parseQ(tl){const s=tl.map(x=>x.t),L=s.length;const vN=VERBS.find(v=>s.includes(v[0])),vI=VERBS.find(v=>s.includes(v[1])),c=s.find(x=>COMPS.includes(x));
  const qw=s.find(x=>OPEN.includes(x)&&x!=='Est-ce que'),esk=s.includes('Est-ce que');
  if(!c||(!vN&&!vI))return{err:'Pardon ? Il faut un verbe et la fin de la question.'};
  let shape=null;
  if(qw&&qw!=='Que'&&qw!=='Qu’est-ce que'&&esk&&vN&&s.join('|')===[qw,'Est-ce que',vN[0],c].join('|'))shape={qw,v:vN};
  else if(qw==='Qu’est-ce que'&&vN&&s.join('|')===[qw,vN[0],c].join('|'))shape={qw,v:vN};
  else if(qw&&vI&&!esk&&s.join('|')===[qw,vI[1],c].join('|'))shape={qw:qw==='Que'?'Qu’est-ce que':qw,v:vI,inv:1,que:qw==='Que'};
  else if(!qw&&esk&&vN&&s.join('|')===['Est-ce que',vN[0],c].join('|'))shape={qw:null,v:vN};
  else if(!qw&&!esk&&vI&&s.join('|')===[vI[1],c].join('|'))shape={qw:null,v:vI};
  else if(!qw&&!esk&&vN&&s.join('|')===[vN[0],c].join('|'))shape={qw:null,v:vN};
  if(!shape){if(qw&&vN&&!esk&&qw!=='Qu’est-ce que')return{err:'Pardon ? Avec « '+qw+' », ajoute « est-ce que » ou fais l’inversion.'};
    if(esk&&vI)return{err:'Pardon ? Après « est-ce que », pas d’inversion.'};if(qw==='Que'&&vN)return{err:'Pardon ? « Que » demande l’inversion (que fais-tu…).'};
    if(qw==='Qu’est-ce que'&&vI)return{err:'Pardon ? Après « qu’est-ce que », pas d’inversion.'};return{err:'Pardon ? Vérifie l’ordre des mots.'};}
  if(shape.que&&shape.v)shape.qw='Qu’est-ce que';
  const q=QB.find(q=>q.c===c&&q.v[0]===shape.v[0]&&((q.qw||null)===shape.qw||(!q.qw&&!shape.qw&&q.yn)));
  if(!q)return{unk:1};return{q};}
function startInterview(a){mode='interview';clearUI();const m=G.meet[a.id],V=G.V[a.id],asked=G.done[a.id].asked||(G.done[a.id].asked={});let line=[],inv=false,log=[];
  onFrame=()=>drawFlat(sheet(a),T);
  const render=()=>{closePanel('ivp');const left=m.end-G.t;
    el(`<div id="ivp">${topbar()}<div class="dossier iv"><div class="ivhead"><span class="pslot" data-p="${a.id}"></span><div><h2>Entrevue avec ${esc(a.name)}</h2><p>Encore <b>${costTx(Math.max(0,left))}</b> · une question = 10 min</p></div><button class="btn sec sm" id="ivEnd">Au revoir</button></div>
      <div class="ivlog" id="ivLog">${log.map(x=>`<div class="ql">${esc(x.q)}</div><div class="al${x.bad?' bad':''}">${esc(x.a)}</div>`).join('')||'<p class="small">Construis une question avec les tuiles.</p>'}</div>
      <div class="qline" id="qLine">${line.map((x,i)=>`<span class="qt ${x.k}" data-i="${i}">${esc(i===0?x.t:(x.t==='Est-ce que'?'est-ce que':x.t))}</span>`).join('')}<span class="qmark">?</span></div>
      <div class="trow">${OPEN.map(t=>`<button class="tile o" data-k="o" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <div class="trow"><label class="inv"><input type="checkbox" id="invT" ${inv?'checked':''}> inversion</label>${VERBS.map(v=>`<button class="tile v" data-k="v" data-t="${esc(inv?v[1]:v[0])}">${esc(inv?v[1]:v[0])}</button>`).join('')}</div>
      <div class="trow">${COMPS.map(c=>`<button class="tile c" data-k="c" data-t="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div class="cbtns"><button class="btn sec sm" id="qClr">Effacer</button><button class="btn" id="qAsk" ${line.length?'':'disabled'}>Demander</button></div></div></div>`);
    $$('.pslot').forEach(s=>s.appendChild(portrait(a,2)));const lg=$('#ivLog');lg.scrollTop=lg.scrollHeight;
    $$('.tile').forEach(b=>b.onclick=()=>{if(line.length<5){line.push({k:b.dataset.k,t:b.dataset.t});sfx('pick');render();}});
    $$('.qt').forEach(b=>b.onclick=()=>{line.splice(+b.dataset.i,1);render();});
    $('#invT').onchange=e=>{inv=e.target.checked;render();};$('#qClr').onclick=()=>{line=[];render();};
    $('#ivEnd').onclick=()=>{sfx('ok');info('',`<p class="memo">« Merci ! À bientôt, j’espère ! »</p>`);};
    ['tbNote','tbInes','tbSleep','tbDec'].forEach(id=>{const b=$('#'+id);if(b)b.style.display='none';});
    $('#qAsk').onclick=ask;};
  const ask=()=>{const r=parseQ(line),qtxt=line.map((x,i)=>i===0?x.t:(x.t==='Est-ce que'?'est-ce que':x.t)).join(' ')+' ?';
    if(r.err||r.unk){G.q.bad++;spend(5);sfx('no');log.push({q:qtxt,a:r.err||'Euh… je ne comprends pas la question.',bad:1});line=[];return after();}
    G.q.ok++;spend(10);if(asked[r.q.id]){log.push({q:qtxt,a:'Je te l’ai déjà dit !',bad:1});line=[];return after();}
    asked[r.q.id]=1;const ans=a.ans[r.q.id]?a.ans[r.q.id](V):{a:'Hum… bonne question. Je ne sais pas.'};log.push({q:qtxt,a:ans.a});line=[];sfx('ok');
    addFacts(a.id,ans.f);
    if(ans.note&&ans.f&&ans.f.some(f=>holds(a,f))){const nt=noteTask(a,ans.note,ans.a);window.__lastNote=nt.task.models[0];render();typeBox(Object.assign(nt,{onDone:()=>{ans.f.forEach(f=>{if(!G.noted[a.id].includes(f))G.noted[a.id].push(f);});after();}}));return;}
    after();};
  const after=()=>{if(G.t>=m.end||!winOf(G.t)){render();info('',`<p class="memo">« Oh, il est déjà ${esc(hh(G.t))} ! Je dois partir. Merci ! »</p>`);return;}render();};
  render();}

/* ---------- visiting their room ---------- */
function startVisit(a){mode='visit';clearUI();spend(150);const V=G.V[a.id],rc=roomCanvas(a),seen=G.done[a.id].clues||(G.done[a.id].clues={});
  const rv=document.createElement('canvas');rv.width=RW;rv.height=RH;const rg=rv.getContext('2d');rg.imageSmoothingEnabled=false;
  onFrame=()=>{rg.drawImage(rc,0,0);AD(rg,sheet(a),'idle',3,T*3,60,126);ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(rv,0,0,RW*2,RH*2);ctx.restore();};
  const render=()=>{closePanel('visp');const found=a.room.clues.filter((c,i)=>seen[i]);
    el(`<div id="visp">${a.room.clues.map((c,i)=>{const z=ZONES[c.z]||{x:0,y:0,w:0,h:0};return`<button class="clue${seen[i]?' seen':''}" data-i="${i}" style="left:${z.x*6-6}px;top:${z.y*6-6}px;width:${z.w*6+12}px;height:${z.h*6+12}px" title="${esc(c.name)}"></button>`;}).join('')}
      <div class="vpanel"><h3>La chambre de ${esc(a.name)}</h3><p class="small">Clique sur les objets. (La visite et le trajet : 2 h 30.)</p>${found.map(c=>`<p class="vclue"><b>${esc(c.name)} :</b> ${esc(c.t(V))}</p>`).join('')}<div class="cbtns"><button class="btn" id="vEnd">Merci, au revoir !</button></div></div></div>`);
    $$('.clue').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(!seen[i]){seen[i]=1;sfx('pick');addFacts(a.id,a.room.clues[i].f(V));}render();});
    $('#vEnd').onclick=()=>{sfx('ok');startHub();};};
  render();}

/* ---------- notebook ---------- */
function showNotebook(back){el(`<div class="overlay" id="infop"><div class="checkcard wide nb"><h2>Mon carnet</h2><div class="nbcols">${G.apps.map(id=>{const a=APP(id);return`<div class="nbc"><h3 style="color:${a.col}">${esc(a.name)}</h3>${G.known[id].map(f=>`<p>${G.noted[id].includes(f)?'✎ ':'• '}${esc(a.facts[f].t)}</p>`).join('')||'<p class="small">Rien pour l’instant.</p>'}</div>`;}).join('')}</div>
  <p class="small">Inès : ${NEEDS.map(n=>esc(n.t)).join(' · ')}<br>Ton souhait : ${esc((WISHES.find(w=>w.id===G.wish)||{}).t||'—')}</p><div class="cbtns"><button class="btn" id="ifOk">Fermer</button></div></div></div>`);$('#ifOk').onclick=()=>closePanel('infop');}

/* ---------- decision, the email ---------- */
function startDecide(forced){mode='decide';clearUI();onFrame=()=>drawFlat(null,T);
  const cards=G.apps.map(id=>{const a=APP(id);return`<button class="pickc dc" data-a="${id}" style="border-color:${a.col}"><div class="pickt" style="background:${a.col}">${esc(a.name)}</div><div class="picku"><span class="pslot" data-p="${id}"></span></div><div class="pickj">${G.known[id].length} faits</div></button>`;}).join('');
  el(`<div class="overlay" id="decp"><div class="checkcard wide"><h2>${forced?'Dimanche, 20 h : c’est l’heure !':'Qui sera ta nouvelle coloc ?'}</h2><p class="small">Mme Tremblay attend ton courriel. Regarde ton carnet avant de choisir.</p><div class="picks">${cards}</div>
    <div class="cbtns"><button class="btn sec" id="dNote">Carnet</button>${forced?'':'<button class="btn sec" id="dBack">← Continuer l’enquête</button>'}</div></div></div>`);
  $$('.pslot').forEach(s=>s.appendChild(portrait(APP(s.dataset.p),3)));$('#dNote').onclick=()=>showNotebook();if($('#dBack'))$('#dBack').onclick=()=>startHub();
  $$('.dc').forEach(b=>b.onclick=()=>{sfx('ok');G.choice=b.dataset.a;closePanel('decp');writeMail();});}
const INF=/\b\w{2,}(er|ir)\b/;const NOTVERB=['hier','premier','dernier','cher','super','fier','hiver','mer','plaisir','avenir','soir','loisir','souvenir','sourire','noir','espoir','miroir','dernier','entier','papier','cahier','quartier','janvier','février'];
function mailTask(a,step){const pron=a.g==='f'?'elle':'il',P=pron[0].toUpperCase()+pron.slice(1);
  if(step===1)return{title:'Courriel à Mme Tremblay (1/2)',prompt:`Écris pourquoi tu choisis ${esc(a.name)} :<br><b>Je choisis ${esc(a.name)} parce qu’${pron} …</b>`,place:`Je choisis ${a.name} parce qu’${pron}…`,custom:s=>{
      const n=deacc(norm(s));if(!n.startsWith(deacc(`je choisis ${a.name.toLowerCase()}`)))return`Commence par « Je choisis ${a.name} ».`;
      if(/parce que (il|elle)\b/.test(n))return`« que » + ${pron} = « qu’${pron} ».`;
      const m=n.match(new RegExp(`parce qu'(${pron==='elle'?'elle':'il'})\\s+(.+)$`));if(!m){if(/parce qu'(il|elle)/.test(n))return`${a.name} : c’est « ${pron} ».`;return`Écris « parce qu’${pron} » + une raison.`;}
      const rest=strip(m[2]).split(' ');if(rest.length<2)return'Ta raison est trop courte : écris au moins deux mots après « '+pron+' ».';
      let v=rest[0];if(v==='ne'||v==="n'")v=rest[1]||'';if(/^(se|s')$/.test(v))v=rest[1]||'';
      if(INF.test(v)&&!NOTVERB.includes(v))return`Conjugue le verbe après « ${pron} » (pas l’infinitif « ${v} »).`;return null;}};
  return{title:'Courriel à Mme Tremblay (2/2)',prompt:`Ajoute une phrase au <b>conditionnel</b> sur ${esc(a.name)}.<br><i>Exemple : ${P} serait une bonne coloc. / ${P} aiderait…</i>`,place:P+' serait…',custom:s=>{
      const n=deacc(norm(s));if(!new RegExp(`^(${pron}|${deacc(a.name.toLowerCase())}|avec ${pron==='elle'?'elle':'lui'}|on|nous)\\b`).test(n))return`Commence par « ${P} » (ou « ${a.name} »).`;
      if(!/\b\w+(rais|rait|rions|riez|raient)\b/.test(n))return'Utilise le conditionnel : serait, aurait, aiderait, ferait…';
      if(/\b(il|elle) \w+rais\b/.test(n))return`Avec « ${pron} », le conditionnel finit par -rait.`;if(strip(n).split(' ').length<3)return'Écris une phrase un peu plus longue.';return null;}};}
function customBox(t,onDone){let tries=0;closePanel('tbox');
  el(`<div class="overlay" id="tbox"><div class="checkcard tcard"><h2>${t.title}</h2><p class="tprompt">${t.prompt}</p><input id="tIn" autocomplete="off" spellcheck="false" placeholder="${esc(t.place)}"><div class="tfb" id="tFb"></div><div class="cbtns"><button class="btn" id="tOk">Vérifier</button></div></div></div>`);
  const inp=$('#tIn');inp.focus();const go=()=>{const err=t.custom(inp.value);tries++;G.typ.tries++;
    if(!err){G.typ.n++;sfx('ok');$('#tFb').className='tfb ok';$('#tFb').textContent='✓ Très bien !';$('#tOk').textContent='Continuer →';$('#tOk').onclick=()=>{closePanel('tbox');onDone(inp.value.trim());};inp.disabled=true;return;}
    sfx('no');$('#tFb').className='tfb';$('#tFb').textContent=err+(tries>=4?'':' (essai '+tries+')');if(tries>=4){G.typ.n++;$('#tOk').textContent='Envoyer quand même →';$('#tOk').onclick=()=>{closePanel('tbox');onDone(inp.value.trim());};}};
  $('#tOk').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'&&!inp.disabled)go();};}
function writeMail(){const a=APP(G.choice);customBox(mailTask(a,1),s1=>customBox(mailTask(a,2),s2=>{G.mail=[s1,s2];fadeTo(startWeek,600);}));}

/* ---------- « La première semaine » ---------- */
const WDAYS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
function weekOf(a){const V=G.V[a.id];return Object.keys(a.facts).filter(f=>holds(a,f)&&a.facts[f].wk).map(f=>({f,...a.facts[f].wk,known:G.known[a.id].includes(f)})).sort((x,y)=>x.d-y.d).slice(0,8);}
function startWeek(){mode='week';clearUI();const a=APP(G.choice),W=weekOf(a),A=sheet(a),V=G.V[a.id];let i=0;
  const show=()=>{closePanel('wkp');const w=W[i];onFrame=()=>{R_(ctx,0,0,W_,H,'#2e3a4a');const ph=framed(cScene(w.scene,A,T,V));ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(ph,20,30,ph.width*2,ph.height*2);ctx.restore();};
    el(`<div class="overlay side" id="wkp"><div class="checkcard memocard"><h2>La première semaine · ${i+1}/${W.length}</h2><p class="memo">${esc(w.known?w.k:w.u)}</p><p class="small">${w.known?'✓ Tu le savais.':'✗ Tu ne le savais pas.'}</p>
      <div class="cbtns"><button class="btn" id="wkN">${i<W.length-1?'Le jour suivant →':'Le verdict d’Inès →'}</button></div></div></div>`);sfx(w.mood>0?'ok':w.mood<0?'no':'pick');
    $('#wkN').onclick=()=>{i++;if(i<W.length)show();else fadeTo(startVerdict,500);};};
  if(!W.length)return startVerdict();show();}
const W_=480;
function fitOf(id){const a=APP(id);let needs=0,wish=0,mood=0;const fails=[];
  Object.keys(a.facts).forEach(f=>{if(!holds(a,f))return;const F=a.facts[f];if(F.kind==='bad'&&F.crit)F.crit.forEach(c=>{if(!fails.includes(c))fails.push(c);});if(F.wish&&G.wish&&F.wish[G.wish])wish+=F.wish[G.wish];if(F.wk)mood+=F.wk.mood||0;});
  /* the week's mood: a bad surprise you saw coming counts half */
  const wk=Object.keys(a.facts).filter(f=>holds(a,f)&&a.facts[f].wk).map(f=>{const m=a.facts[f].wk.mood||0,k=G.known[id].includes(f);return k&&m<0?Math.ceil(m/2):m;});
  needs=NEEDS.length-fails.length;return{needs,fails,wish,mood:wk.reduce((x,y)=>x+y,0)};}
function startVerdict(){mode='verdict';clearUI();const a=APP(G.choice),fit=fitOf(a.id),known=G.known[a.id],all=Object.keys(a.facts).filter(f=>holds(a,f));
  onFrame=()=>drawFlat(sheet(a),T);
  const missed=all.filter(f=>!known.includes(f));const great=fit.fails.length===0&&fit.wish>=0&&fit.mood>=0,bad=fit.fails.includes('chat')||fit.fails.length>=2||fit.mood<=-4;G.verdict=great?'great':bad?'bad':'mixed';
  const verdict=great?`« ${a.name}, c’est la coloc parfaite ! Merci, tu as bien choisi. »`:bad?`« Hum… ${a.name} est sympa, mais on va avoir des problèmes. La prochaine fois, on pose plus de questions ! »`:`« ${a.name} n’est pas parfait${a.g==='f'?'e':''}, mais personne n’est parfait. On va s’arranger ! »`;
  el(`<div class="overlay side" id="vdp"><div class="checkcard"><h2>Le verdict d’Inès</h2><p class="memo">${esc(verdict)}</p>
    <div class="kcols"><div><h3>Ce qu’on savait</h3>${known.map(f=>`<p>✓ ${esc(a.facts[f].t)}</p>`).join('')||'<p>—</p>'}</div><div><h3>Ce qu’on ne savait pas</h3>${missed.map(f=>`<p>? ${esc(a.facts[f].t)}</p>`).join('')||'<p>Rien !</p>'}</div></div>
    <div class="cbtns"><button class="btn" id="vdGo">Continuer →</button></div></div></div>`);
  G.verdictText=verdict;$('#vdGo').onclick=()=>fadeTo(startReflect,500);}

/* ---------- reflection and bilan ---------- */
function startReflect(){mode='reflect';clearUI();onFrame=()=>{drawFlat(null,T);ctx.fillStyle='rgba(20,12,30,.78)';ctx.fillRect(0,0,W,H);};
  const hard=['Building questions','Writing sentences in the 3rd person','Managing my time','Understanding the answers','Choosing who to believe'];
  const chips=a=>a.map(x=>`<button class="chip" data-v="${esc(x)}">${esc(x)}</button>`).join('');
  el(`<div class="reflect"><h2>Réflexion <small>· you can answer in English</small></h2><div class="q"><b>1. What was the hardest part?</b><div class="chips" data-q="hard">${chips(hard)}</div></div>
    <div class="q"><b>2. What would you do differently with your time next game?</b><textarea id="rT1" rows="2"></textarea></div><div class="q"><b>3. Write one question you would ask a future roommate (in French).</b><textarea id="rT2" rows="2" placeholder="Est-ce que…"></textarea></div>
    <div class="cbtns"><button class="btn" id="rDone">Voir mon bilan →</button></div></div>`);
  $$('.chips .chip').forEach(b=>b.onclick=()=>b.classList.toggle('sel'));
  $('#rDone').onclick=()=>{G.reflect={hard:$$('.chips .sel').map(b=>b.dataset.v),t1:$('#rT1').value.trim(),t2:$('#rT2').value.trim()};LS.set(SAVE+'.reflect',G.reflect);fadeTo(startBilan,500);};}
function scores(){const qs=G.q.ok+G.q.bad,lang=Math.round(100*(.5*(qs?G.q.ok/qs:1)+.5*(G.typ.n?Math.min(1,G.typ.n/G.typ.tries):1)));
  let imp=0,got=0;G.apps.forEach(id=>{const a=APP(id);Object.keys(a.facts).forEach(f=>{if(!holds(a,f))return;const F=a.facts[f];if(F.crit||F.wish){imp++;if(G.known[id].includes(f))got++;}});});
  const enq=Math.round(100*Math.min(1,got/Math.max(1,imp*.5)));const fit=fitOf(G.choice),col=Math.round(100*Math.max(0,(fit.needs/NEEDS.length)*.8+(fit.wish>0?.2:fit.wish===0?.1:0)));
  return{lang,enq,col,total:Math.round(.4*lang+.3*enq+.3*col)};}
function startBilan(){mode='bilan';clearUI();onFrame=()=>{drawFlat(sheet(APP(G.choice)),T);ctx.fillStyle='rgba(20,12,30,.72)';ctx.fillRect(0,0,W,H);};
  const S=scores(),stars=S.total>=85?3:S.total>=65?2:1,best=Math.max(LS.get(SAVE+'.best',0),S.total);LS.set(SAVE+'.best',best);
  try{if(window.GVJetons&&!startBilan.paid){startBilan.paid=1;GVJetons.award(GAME_ID,S.total/100);}}catch(e){}
  const a=APP(G.choice);
  el(`<div class="bilan"><h2>Bilan · La nouvelle coloc</h2><div class="stars">${'★'.repeat(stars)}<i>${'★'.repeat(3-stars)}</i></div><div class="bscore">${S.total} <small>/ 100</small></div>
    <div class="bstats"><div><b>${S.lang}</b><span>Langue (questions et phrases)</span></div><div><b>${S.enq}</b><span>Enquête (faits importants)</span></div><div><b>${S.col}</b><span>La coloc (${esc(a.name)})</span></div></div>
    <p class="small">${G.q.ok} questions bien construites, ${G.q.bad} « Pardon ? » · ${G.typ.n} phrases écrites</p>
    <div class="cbtns"><button class="btn sec" id="bPic">Télécharger ma fiche de coloc</button><button class="btn" id="bAgain">Nouvelle partie (autres surprises !)</button></div><a class="bhome" href="../index.html">← Retour aux jeux</a></div>`);
  $('#bPic').onclick=()=>downloadFiche(S);$('#bAgain').onclick=()=>{startBilan.paid=0;newGame();fadeTo(startIntro);};}
function wrapText(g,t,x,y,w,lh){const words=t.split(' ');let line='';for(const wd of words){const test=line?line+' '+wd:wd;if(g.measureText(test).width>w&&line){g.fillText(line,x,y);y+=lh;line=wd;}else line=test;}if(line){g.fillText(line,x,y);y+=lh;}return y;}
function downloadFiche(S){const a=APP(G.choice),c=document.createElement('canvas');c.width=900;c.height=1240;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#fbf3e4';g.fillRect(0,0,900,1240);g.fillStyle=a.col;g.fillRect(0,0,900,96);g.fillStyle='#fff';g.font='700 46px Pix, monospace';g.textAlign='center';g.fillText('FICHE DE COLOC',450,64);
  g.fillStyle='#efe6d2';g.fillRect(40,130,220,300);g.drawImage(sheet(a),3*6*16,0,16,32,78,136,144,288);
  g.textAlign='left';g.fillStyle='#2a1c10';g.font='700 44px Pix, monospace';g.fillText(a.name+', '+a.age+' ans',290,180);g.font='28px Pix, monospace';g.fillStyle='#6a4a28';g.fillText(a.job,290,222);
  g.fillStyle='#2a1c10';g.font='24px Pix, monospace';let y=wrapText(g,'Choisi'+(a.g==='f'?'e':'')+' par '+(look.name||'toi')+' et Inès. Ton souhait : '+((WISHES.find(w=>w.id===G.wish)||{}).t||'—')+'.',290,270,570,32);
  g.font='italic 24px Pix, monospace';y=wrapText(g,(G.mail||[]).join(' '),290,y+10,570,32);
  g.font='700 30px Pix, monospace';g.fillStyle='#2a7a44';g.fillText('Ce qu’on savait',40,480);g.fillStyle='#a8452e';g.fillText('Les surprises',470,480);
  g.font='22px Pix, monospace';g.fillStyle='#2a1c10';const known=G.known[a.id],all=Object.keys(a.facts).filter(f=>holds(a,f)),miss=all.filter(f=>!known.includes(f)&&a.facts[f].wk);
  let y1=520;known.slice(0,8).forEach(f=>{y1=wrapText(g,'✓ '+a.facts[f].t,40,y1,400,28)+6;});let y2=520;miss.slice(0,8).forEach(f=>{y2=wrapText(g,'! '+a.facts[f].t,470,y2,400,28)+6;});
  const yy=Math.max(y1,y2)+30;g.fillStyle='#1f2a44';g.fillRect(40,yy,820,4);g.font='700 28px Pix, monospace';g.fillStyle='#2a1c10';g.fillText('Le verdict d’Inès :',40,yy+50);
  g.font='24px Pix, monospace';const ye=wrapText(g,G.verdictText||'',40,yy+90,820,32);
  g.font='700 30px Pix, monospace';g.textAlign='center';g.fillText('Score : '+S.total+' / 100   ·   Langue '+S.lang+'   ·   Enquête '+S.enq+'   ·   Coloc '+S.col,450,Math.min(1200,ye+50));
  const out=document.createElement('canvas');out.width=900;out.height=Math.min(1240,ye+100);out.getContext('2d').drawImage(c,0,0);
  out.toBlob(bl=>{const l=document.createElement('a');l.href=URL.createObjectURL(bl);l.download='fiche-de-coloc-'+a.id+'.png';document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(l.href);l.remove();},500);});}

/* ---------- start (test hooks: #hub, #iv:<id>, #visit:<id>, #decide, #week:<id>, #bilan, #creator) ---------- */
window.__G=()=>G;window.__cscene=(id,app,V,t)=>cScene(id,sheet(APP(app)),t||.5,V).toDataURL();window.__room=(app,V)=>{G.V[app]=V;return roomCanvas(APP(app)).toDataURL();};window.__zones=()=>ZONES;window.__fiche=()=>{const S=scores();const o=URL.createObjectURL;let got=null;URL.createObjectURL=b=>{got=b;return o.call(URL,b);};downloadFiche(S);return 1;};window.__check=check;window.__parse=t=>parseQ(t.map(x=>({t:x})));
Promise.all([loadAll(),document.fonts?document.fonts.load('28px Pix'):0]).then(()=>{buildAv();newGame();requestAnimationFrame(frame);window.__ready=1;
  const[h,b]=location.hash.replace('#','').split(':');if(h)G.wish='calme';
  const A=b&&G.apps.includes(b)?b:G.apps[0];
  if(h==='hub')startHub();else if(h==='iv'){G.t=G.meet[A]?G.t:2*1440+15*60;G.meet[A]={type:'int',start:G.t,end:G.t+60,done:true};startInterview(APP(A));}
  else if(h==='visit'){G.t=2*1440+10*60;G.meet[A]={type:'vis',start:G.t,end:G.t+120,done:true};startVisit(APP(A));}
  else if(h==='decide')startDecide();else if(h==='week'){G.choice=A;startWeek();}else if(h==='bilan'){G.choice=A;startBilan();}else if(h==='creator')startCreator();else startTitle();});
