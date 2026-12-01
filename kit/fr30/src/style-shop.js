/* ===== Mon style: the boutique (walk around), the racks (browse), labels, my bag, the fitting room ===== */
const G={ev:null,size:'M',pick:{},attempts:0,failTotal:0,last:null,station:null,reflect:{}};
const pickedSlots=()=>Object.keys(G.pick);
const missingSlots=()=>G.ev.need.filter(s=>!G.pick[s]);
const outfitObj=()=>{const o={};for(const s in G.pick)o[s]=GARM[G.pick[s].id];return o;};
function pickSet(slot,id,size){G.pick[slot]={id,size};sfx('pick');refreshHud();if(mode==='shelf')refreshShelfBadges();}
function pickClear(slot){delete G.pick[slot];sfx('drop');refreshHud();if(mode==='shelf')refreshShelfBadges();}
const sizeNote=(sz)=>{const d=SIZES.indexOf(sz)-SIZES.indexOf(G.size);return d===0?'':d>0?'C’est trop grand.':'C’est trop petit.';};

/* ---------- the boutique ---------- */
const WALL_B=64,BASE=84;
const ZONES={hauts:[8,132],manteaux:[138,236],bas:[242,334],pieds:[340,468]};
const cI=(g,k,x,y)=>{const i=IM['c_'+k]||IM['g_'+k];if(i&&i.width)g.drawImage(i,Math.round(x),Math.round(y));};
const cH=k=>{const i=IM['c_'+k]||IM['g_'+k];return i?i.height:0;};
function wShadow(g,cx,cy,rx,ry){g.save();g.fillStyle='rgba(60,30,20,.26)';g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.fill();g.restore();}
function row(g,items){items.forEach(([k,x,dy])=>cI(g,k,x,BASE-cH(k)+1+(dy||0)));}
let STOREBG=null,STOREL=null;
function buildStoreBG(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  /* wall: pearl plaster, blush wainscot, gold rail */
  g.fillStyle='#f3e6df';g.fillRect(0,0,W,WALL_B);
  for(let x=0;x<W;x+=16){g.fillStyle='rgba(180,110,110,.07)';g.fillRect(x,0,8,WALL_B);}
  g.fillStyle='#d9a2a6';g.fillRect(0,44,W,20);g.fillStyle='#e8bcc0';g.fillRect(0,46,W,1);g.fillStyle='#b9858b';g.fillRect(0,62,W,2);
  for(let x=8;x<W;x+=24){g.fillStyle='rgba(120,60,70,.16)';g.fillRect(x,48,1,13);}
  g.fillStyle='#e6c26a';g.fillRect(0,42,W,2);g.fillStyle='#b8923a';g.fillRect(0,44,W,1);g.fillStyle='#8a6a2a';g.fillRect(0,64,W,2);
  const tg=g.createLinearGradient(0,0,0,12);tg.addColorStop(0,'rgba(70,30,30,.28)');tg.addColorStop(1,'rgba(70,30,30,0)');g.fillStyle=tg;g.fillRect(0,0,W,12);
  /* floor: warm wood planks */
  for(let y=66,r=0;y<H;y+=12,r++){g.fillStyle=(r%2)?'#d6b087':'#dcb890';g.fillRect(0,y,W,12);g.fillStyle='rgba(90,50,20,.18)';g.fillRect(0,y,W,1);
    for(let x=((r*37)%64)-20;x<W;x+=64){g.fillStyle='rgba(90,50,20,.18)';g.fillRect(x,y,1,12);}
    for(let x=((r*23)%40);x<W;x+=40){g.fillStyle='rgba(255,240,210,.10)';g.fillRect(x,y+4,10,1);}}
  const fg=g.createLinearGradient(0,66,0,100);fg.addColorStop(0,'rgba(70,40,20,.24)');fg.addColorStop(1,'rgba(70,40,20,0)');g.fillStyle=fg;g.fillRect(0,66,W,34);
  /* rug in the middle, doormat */
  g.fillStyle='#2d3a5a';g.fillRect(150,120,180,100);g.fillStyle='#46598a';g.fillRect(153,123,174,94);g.fillStyle='#e8c070';g.fillRect(160,130,160,80);g.fillStyle='#46598a';g.fillRect(162,132,156,76);
  for(let x=166;x<316;x+=10){g.fillStyle='#e8c070';g.fillRect(x,136,4,4);g.fillRect(x,200,4,4);}
  g.fillStyle='#7a4a3a';g.fillRect(70,252,64,14);g.fillStyle='#a8644a';g.fillRect(71,253,62,12);g.fillStyle='#f0d8b0';for(let x=74;x<130;x+=6)g.fillRect(x,257,3,3);
  /* wall decor: mirrors and the like */
  cI(g,'mirror_gold',172,28);cI(g,'mirror_silver',398,28);
  /* the four racks */
  wShadow(g,70,BASE+1,60,3);wShadow(g,187,BASE+1,52,3);wShadow(g,288,BASE+1,48,3);wShadow(g,404,BASE+1,66,3);
  row(g,[['rack_color',10],['rack_blue',32],['rack_white',56],['rack_red',86],['stand_a',110],['stand_b',122]]);
  row(g,[['coat_a',140],['coat_b',168],['coat_c',186],['coat_d',209]]);
  row(g,[['rack_dark',246],['rack_color',274],['rack_red',296],['stand_c',320]]);
  row(g,[['shelf_hats',346],['table',430],['shoe_a',434,-9],['shoe_b',444,-9],['bust_a',456],['bust_b',456,0]]);
  return c;
}
/* things that stand in front of the wall and must be depth-sorted with people */
function wS(cx,cy,rx,ry){shadow(cx,cy,rx,ry,.24);}
/* the fitting booth is painted here (the pack's cubicle piece is built from loose parts that do not line up) */
let CABN=null;
function cabineArt(){return CABN||(CABN=mk(44,78,A=>{
  const wall='#e6cfc4',wood='#a8743a',cur='#8f9cc4';
  A.rect(4,7,39,72,wall);for(let x=12;x<=34;x+=11)A.fill(x,9,x,70,shade(wall,-.14));
  A.rect(8,56,35,59,'#b98450');A.fill(9,60,10,68,'#8a5a2a');A.fill(33,60,34,68,'#8a5a2a');A.fill(9,59,34,59,shade('#b98450',-.3));
  A.fill(29,13,34,14,'#c9c2b4');A.rect(28,15,35,30,'#f2eee4');A.fill(28,28,35,30,shade('#f2eee4',-.18));
  A.rect(0,3,3,76,wood);A.rect(40,3,43,76,wood);
  A.rect(0,0,43,7,'#8a5a2a');A.fill(2,2,41,2,'#c08a4e');
  A.fill(2,27,41,27,'#c9c2b4');
  for(const[x0,x1]of[[4,15],[28,39]]){
    A.rect(x0,28,x1,72,cur);
    for(let x=x0;x<=x1;x++){const k=(x-x0)%3;A.fill(x,29,x,72,k===0?shade(cur,-.2):k===1?shade(cur,.14):cur);}
    for(let x=x0+1;x<=x1;x+=3)A.fill(x,26,x,28,'#e8c070');
    A.fill(x0,72,x1,73,shade(cur,-.35));}
  A.rect(0,73,43,77,'#7a4a22');A.fill(0,73,43,73,'#a8743a');
}));}
const PROPS=[
  {k:'table1',ax:234,ay:179,base:176,draw(){wS(236,178,14,3);drawIm('c_table',222,160);}},
  {k:'table2',ax:258,ay:179,base:176,draw(){wS(260,178,14,3);drawIm('c_table',246,160);}},
  {k:'pile1',ax:234,ay:169,dx:0,dy:7,base:177,draw(){drawIm('c_fold_a',220,148);}},
  {k:'pile2',ax:258,ay:169,dx:0,dy:4,base:177,draw(){drawIm('c_fold_b',244,155);}},
  {k:'buste',ax:276,ay:179,dx:2,dy:4,base:176,draw(){wS(276,179,7,2);drawIm('c_stand_a',270,140);}},
  {k:'plantL',ax:133,ay:96,dx:1,dy:-9,base:100,draw(){wS(136,101,6,2);drawIm('g_plant2',131,86);}},
  {k:'plantR',ax:234,ay:96,dx:5,dy:-10,base:100,draw(){wS(237,101,6,2);drawIm('g_plant1',232,86);}},
  {k:'cabine',ax:440,ay:200,base:216,draw(){wS(440,217,26,3);ctx.drawImage(cabineArt(),418,138);drawIm('c_mirror_oval',402,188);}}
];
const HOT={
  hauts:{r:[8,38,132,88],stand:[70,100],tag:'Hauts'},
  manteaux:{r:[138,44,236,88],stand:[187,100],tag:'Manteaux'},
  bas:{r:[242,20,334,90],stand:[288,100],tag:'Bas'},
  pieds:{r:[340,22,468,90],stand:[404,100],tag:'Chaussures et accessoires'},
  cabine:{r:[400,128,462,218],stand:[410,226],tag:'Cabine d’essayage'}
};
const BLOCK=[[216,138,290,180],[418,160,462,216],[166,205,196,236]];
const hitR=(x,y,r)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
const blocked=(x,y)=>BLOCK.some(b=>hitR(x,y,b));
const WALK={x0:14,x1:466,y0:96,y1:258};

let me={x:92,y:236,dir:3,anim:'idle',tx:null,ty:null,onArrive:null,path:null},hover=null,keys={};
function startStore(first){
  mode='store';G.station=null;clearUI(['hud']);
  if(!STOREBG){STOREBG=buildStoreBG();STOREL=lightLayer('rgb(252,240,232)',[[70,46,90,'255,226,200',.30],[187,40,70,'255,224,180',.34],[288,40,70,'255,226,210',.28],[404,44,86,'255,230,190',.30],[240,150,150,'255,232,210',.22]]);}
  me.tx=me.ty=null;me.path=null;if(first){me.x=92;me.y=236;me.dir=1;}
  buildHud();signs();
  if(first)setTimeout(()=>{if(mode==='store')hintChip('Clique sur un rayon pour regarder les vêtements.');},400);
  onFrame=frameStore;
}
function signs(){const S={hauts:['Hauts','#c9566d'],manteaux:['Manteaux','#4b7aa8'],bas:['Bas','#2a3a66'],pieds:['Chaussures et accessoires','#b3801f']};
  for(const k in S){const z=ZONES[k],cx=(z[0]+z[1])/2;el(`<div class="wsign" style="left:${cx*3}px;top:${5*3}px;background:${S[k][1]}">${S[k][0]}</div>`,'sign-'+k);}
  const cx=(404+462)/2;el(`<div class="wsign small" style="left:${cx*3}px;top:${112*3}px;background:#2a1c10">Cabine</div>`,'sign-cabine');}
function hintChip(t,top){closePanel('hint');el(`<div class="hint ${top?'top':''}">${t}</div>`,'hint');setTimeout(()=>closePanel('hint'),4200);}
function frameStore(dt){
  let vx=0,vy=0;if(keys.ArrowLeft||keys.a)vx-=1;if(keys.ArrowRight||keys.d)vx+=1;if(keys.ArrowUp||keys.w)vy-=1;if(keys.ArrowDown||keys.s)vy+=1;
  if(vx||vy){me.tx=null;me.path=null;moveMe(vx,vy,dt);}
  else if(me.tx!=null){const dx=me.tx-me.x,dy=me.ty-me.y,d=Math.hypot(dx,dy);
    if(d<2){if(me.path&&me.path.length){const w=me.path.shift();me.tx=w[0];me.ty=w[1];}else{me.tx=null;me.anim='idle';const f=me.onArrive;me.onArrive=null;if(f)f();}}else moveMe(dx/d,dy/d,dt);}
  else me.anim='idle';
  drawStore();
}
function moveMe(vx,vy,dt){const sp=70,n=Math.hypot(vx,vy)||1;let nx=me.x+vx/n*sp*dt,ny=me.y+vy/n*sp*dt;
  nx=Math.max(WALK.x0,Math.min(WALK.x1,nx));ny=Math.max(WALK.y0,Math.min(WALK.y1,ny));
  if(!blocked(nx,me.y))me.x=nx;else if(me.tx!=null)me.tx=null;if(!blocked(me.x,ny))me.y=ny;else if(me.tx!=null)me.tx=null;
  me.anim='walk';me.dir=Math.abs(vx)>Math.abs(vy)?(vx>0?0:2):(vy>0?3:1);}
function drawStore(){
  ctx.drawImage(STOREBG,0,0);
  for(let x=10;x<W;x+=22){const y=4+Math.round(Math.sin(x*.07)*2+2);ctx.fillStyle='#4a3a2a';ctx.fillRect(x,y,1,2);ctx.fillStyle=(Math.floor(T*1.4+x*.03)%2)?'#ffe9a8':'#ffd77a';ctx.fillRect(x-1,y+2,3,3);}
  if(hover&&HOT[hover]){const r=HOT[hover].r;ctx.save();ctx.strokeStyle='rgba(255,236,160,'+(.65+.25*Math.sin(T*6))+')';ctx.lineWidth=1;ctx.strokeRect(r[0]+.5,r[1]+.5,r[2]-r[0],r[3]-r[1]);ctx.fillStyle='rgba(255,236,160,.10)';ctx.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);ctx.restore();}
  const list=PROPS.map(p=>({y:p.base+(p.dy||0),f:()=>{const[px,py]=place('boutique.'+p.k,p.ax+(p.dx||0),p.ay+(p.dy||0),34);ctx.save();ctx.translate(px-p.ax,py-p.ay);p.draw();ctx.restore();}}));
  list.push({y:me.y,f:()=>{shadow(me.x,me.y+1,6,2,.32);spr(AV.me,me.anim,me.dir,Math.floor(T*8),me.x,me.y);}});
  list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  applyLight(STOREL,.34,'40,20,20');
}
function stageXY(e){const r=stage.getBoundingClientRect(),k=stage._k||1;return[(e.clientX-r.left)/k/3,(e.clientY-r.top)/k/3];}
function hotAt(x,y){for(const k in HOT)if(hitR(x,y,HOT[k].r))return k;return null;}
function enter(h){if(h==='cabine')openFit();else openShelf(h);}
cv.addEventListener('mousemove',e=>{if(mode!=='store'&&mode!=='shelf')return;const[x,y]=stageXY(e);
  if(mode==='store'){hover=hotAt(x,y);cv.style.cursor=hover?'pointer':'default';}
  else shelfMove(x,y);});
cv.addEventListener('click',e=>{actx();const[x,y]=stageXY(e);
  if(mode==='store'){const h=hotAt(x,y);
    if(h){walkTo(HOT[h].stand[0],HOT[h].stand[1],()=>{me.dir=1;enter(h);});}
    else if(y>=WALK.y0-6&&!blocked(x,y)){me.tx=Math.max(WALK.x0,Math.min(WALK.x1,x));me.ty=Math.max(WALK.y0,Math.min(WALK.y1,y));me.onArrive=null;me.path=null;}}
  else if(mode==='shelf')shelfClick(x,y);});
addEventListener('keydown',e=>{keys[e.key]=true;if(mode==='store'&&(e.key==='e'||e.key==='Enter'||e.key===' ')){const h=nearHot();if(h){e.preventDefault();enter(h);}}
  if(e.key==='Escape'){if($('#label'))closePanel('label');else if($('#fitp'))closePanel('fitp');else if($('#bagp'))closePanel('bagp');else if($('#evp'))closePanel('evp');else if(mode==='shelf')leaveShelf();}});
addEventListener('keyup',e=>{keys[e.key]=false;});
function nearHot(){for(const k in HOT){const s=HOT[k].stand;if(Math.hypot(me.x-s[0],me.y-s[1])<18)return k;}return null;}
function walkTo(x,y,cb){const L=112;me.path=[];if(me.y>L+6&&y<=L+6){me.path.push([me.x,L]);me.path.push([x,L]);}
  if(y>=200&&x>=400&&me.y<L+6){me.path.push([me.x,L+2]);}
  me.path.push([x,y]);const w=me.path.shift();me.tx=w[0];me.ty=w[1];me.onArrive=cb;}

/* ---------- HUD ---------- */
function buildHud(top){closePanel('hud');
  el(`<div id="hud" class="${top?'top':''}"><button class="btn" id="bEv">Mon événement</button><button class="btn" id="bBag">Mon sac <span class="pill" id="bagN">0</span></button><button class="btn sec" id="bFit">Cabine</button></div>`);
  $('#bEv').onclick=()=>toggleEvent();$('#bBag').onclick=()=>openBag();$('#bFit').onclick=()=>openFit();refreshHud();}
function refreshHud(){const n=$('#bagN');if(n){n.textContent=pickedSlots().length;n.classList.toggle('on',pickedSlots().length>0);}}

/* ---------- the event card ---------- */
function weatherIcon(k){return mk(16,16,A=>{
  if(k==='sun'){A.ell(8,8,3.4,3.4,'#f6c23c','round');for(const[dx,dy]of[[0,-6],[0,6],[-6,0],[6,0],[-4,-4],[4,-4],[-4,4],[4,4]])A.put(8+dx,8+dy,'#f6c23c');}
  else if(k==='cloud'){A.ell(6,9,3.5,3,'#cfd6e4','round');A.ell(10,8,3.5,3.4,'#dfe5f0','round');A.rect(4,10,12,11,'#cfd6e4');}
  else if(k==='rain'){A.ell(6,6,3.5,3,'#9aa6bf','round');A.ell(10,5,3.5,3.4,'#aab5cd','round');A.rect(4,7,12,8,'#9aa6bf');[[5,11],[8,12],[11,11],[6,14],[10,14]].forEach(([x,y])=>{A.put(x,y,'#4f86c6');A.put(x,y+1,'#4f86c6');});}
  else if(k==='snow'){A.ell(6,6,3.5,3,'#cfd6e4','round');A.ell(10,5,3.5,3.4,'#dfe5f0','round');A.rect(4,7,12,8,'#cfd6e4');[[5,11],[8,13],[11,11],[6,14],[10,14]].forEach(([x,y])=>{A.put(x,y,'#fff');});}
  else{A.ell(8,8,5,5,'#f2e6a8','round');A.ell(10,7,4,4,'#2d3a5a','none');}});}
function toggleEvent(){if($('#evp')){closePanel('evp');return;}openEvent();}
function openEvent(){closePanel('evp');const E=G.ev;
  const facts=E.facts.map(f=>`<div class="lrow"><span class="ltxt">${esc(f)}</span></div>`).join('');
  const need=E.need.map(s=>`<span class="needchip ${G.pick[s]?'got':''}">${SLOT_N[s]}</span>`).join('');
  el(`<div class="listp" id="evp"><div class="paper"><div class="ptop"><b>${esc(E.titre)}</b><span>${esc(E.quand)}</span></div><div class="pdish evrow"><canvas id="evWx" width="16" height="16"></canvas> ${E.temp<0?'−'+Math.abs(E.temp):E.temp} °C</div>${facts}<div class="lrow"><span class="ltxt"><b>Ta taille : ${G.size}</b></span></div><div class="pnote">Il te faut : ${need}</div><button class="btn sm" id="evX">Fermer</button></div></div>`);
  const g=$('#evWx').getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(weatherIcon(WEATHER_ICON[E.meteo]),0,0);$('#evX').onclick=()=>closePanel('evp');}

/* ---------- racks: browse the garments ---------- */
const SHELF_STYLE={
  hauts:{wall:'#f6dfe0',wall2:'#ecc6ca',board:'#b9803f',boardL:'#d9a45e',boardD:'#7e4e24',up:'#8a4a5a',beam:'#8a4a5a',beamL:'#c9566d'},
  manteaux:{wall:'#dfe8f2',wall2:'#c8d8e8',board:'#b9803f',boardL:'#d9a45e',boardD:'#7e4e24',up:'#4b6c92',beam:'#4b6c92',beamL:'#4b7aa8'},
  bas:{wall:'#efe9d8',wall2:'#ddd2b6',board:'#b9803f',boardL:'#d9a45e',boardD:'#7e4e24',up:'#2a3a66',beam:'#2a3a66',beamL:'#46598a'},
  pieds:{wall:'#f2e7cd',wall2:'#e2d1ac',board:'#a8743a',boardL:'#c9965a',boardD:'#6e4220',up:'#6e4220',beam:'#7e4e24',beamL:'#b3801f'}
};
let SH=null,shHover=-1;
function shelfLayout(st){const S=STATIONS[st],n=S.order.length,cols=S.cols,rows=Math.ceil(n/cols),sc=3,sw=Math.floor((W-60)/cols);
  const bases=[138,232],items=[];
  S.order.forEach((id,i)=>{const r=Math.floor(i/cols),c=i%cols,cnt=Math.min(cols,n-r*cols),off=(cols-cnt)*sw/2,cx=30+off+sw*(c+.5);
    items.push({id,cx,base:bases[r],sc,r,c,w:16*sc,h:20*sc,sw});});
  return{items,sc,bases,rows,sw};}
function openShelf(st){
  sfx('ok');G.station=st;mode='shelf';SH=shelfLayout(st);shHover=-1;closePanel('label');closePanel('bagp');closePanel('evp');closePanel('fitp');
  $$('#ui .wsign').forEach(e=>e.remove());closePanel('hint');
  const S=STATIONS[st];
  el(`<div class="shelfsign" id="shsign">${S.name}</div>`);
  el(`<button class="btn back" id="shBack">← Retour à la boutique</button>`);$('#shBack').onclick=leaveShelf;
  const tags=SH.items.map((it,i)=>{const p=GARM[it.id];return `<div class="ptag" data-i="${i}" style="left:${it.cx*3}px;top:${(it.base+11)*3}px;width:${(it.sw-4)*3}px"><span class="pn">${esc(p.n)}</span><span class="ps">${esc(p.brand)}</span><b>${money(p.price)}</b></div>`;}).join('');
  el(`<div id="ptags">${tags}</div>`);
  $$('#ptags .ptag').forEach(t=>{t.onclick=()=>openLabel(SH.items[+t.dataset.i].id);t.onmouseenter=()=>shHover=+t.dataset.i;t.onmouseleave=()=>shHover=-1;});
  refreshShelfBadges();buildHud(true);
  onFrame=frameShelf;hintChip('Clique sur un vêtement pour lire l’étiquette.',true);
}
function leaveShelf(){sfx('drop');closePanel('label');['shsign','shBack','ptags','badges'].forEach(closePanel);const st=G.station;startStore(false);me.x=HOT[st]?HOT[st].stand[0]:me.x;me.y=HOT[st]?HOT[st].stand[1]+4:me.y;G.station=null;}
function refreshShelfBadges(){closePanel('badges');if(!SH)return;const b=SH.items.map((it,i)=>{const pk=G.pick[GARM[it.id].slot];if(!pk||pk.id!==it.id)return'';return `<div class="badge ok" style="left:${(it.cx+it.w/2-4)*3}px;top:${(it.base-it.h-(shHover===i?it.sc:0)+2)*3}px">${pk.size}</div>`;}).join('');el(`<div id="badges">${b}</div>`);}
function shelfItemAt(x,y){if(!SH)return-1;for(let i=0;i<SH.items.length;i++){const it=SH.items[i];if(x>=it.cx-it.w/2-2&&x<=it.cx+it.w/2+2&&y>=it.base-it.h-4&&y<=it.base+20)return i;}return-1;}
function shelfMove(x,y){const i=shelfItemAt(x,y);if(i!==shHover){shHover=i;refreshShelfBadges();}cv.style.cursor=i>=0?'pointer':'default';}
function shelfClick(x,y){const i=shelfItemAt(x,y);if(i>=0)openLabel(SH.items[i].id);}
function frameShelf(dt){drawShelf();}
function drawShelf(){
  const st=G.station,S=SHELF_STYLE[st],lay=SH,c=ctx,hang=STATIONS[st].hang;
  c.fillStyle=S.wall;c.fillRect(0,0,W,H);
  if(st==='hauts'){for(let x=0;x<W;x+=16){c.fillStyle=S.wall2;c.fillRect(x,0,8,H);}}
  else if(st==='manteaux'){for(let y=0;y<H;y+=8)for(let x=((y/8)%2?0:12);x<W;x+=24){c.fillStyle=S.wall2;c.fillRect(x,y,22,1);c.fillRect(x,y,1,8);}}
  else if(st==='bas'){for(let x=0;x<W;x+=20){c.fillStyle=S.wall2;c.fillRect(x,0,1,H);}for(let y=0;y<H;y+=20){c.fillStyle=S.wall2;c.fillRect(0,y,W,1);}}
  else{for(let y=6;y<H;y+=8)for(let x=6;x<W;x+=8){c.fillStyle=S.wall2;c.fillRect(x,y,2,2);}}
  /* top beam */
  c.fillStyle=S.beam;c.fillRect(0,0,W,26);c.fillStyle=S.beamL;c.fillRect(0,0,W,3);c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,26,W,3);
  c.fillStyle=S.up;c.fillRect(0,26,8,H-26);c.fillRect(W-8,26,8,H-26);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(0,26,2,H-26);c.fillRect(W-8,26,2,H-26);
  /* decor beside the sign */
  const dec={hauts:['c_stand_a',14,'c_stand_b',446],manteaux:['c_mirror_oval',12,'c_mirror_oval2',446],bas:['c_rack_color',10,'c_rack_red',444],pieds:['c_shoe_a',12,'c_shoe_b',444]}[st];
  if(dec)for(let k=0;k<dec.length;k+=2){const i=IM[dec[k]];if(i&&i.width)c.drawImage(i,dec[k+1],Math.max(1,24-i.height*2+2),i.width*2,i.height*2);}
  /* rails or boards */
  lay.bases.slice(0,lay.rows).forEach(b=>{
    if(hang){const ry=b-60-2;c.fillStyle='rgba(60,30,30,.18)';c.fillRect(14,ry+4,W-28,2);
      c.fillStyle='#e6c26a';c.fillRect(10,ry,W-20,3);c.fillStyle='#fff2b8';c.fillRect(10,ry,W-20,1);c.fillStyle='#8a6a2a';c.fillRect(10,ry+2,W-20,1);
      c.fillStyle='#8a6a2a';c.fillRect(10,ry-1,3,6);c.fillRect(W-13,ry-1,3,6);
      c.fillStyle='rgba(40,25,12,.16)';c.fillRect(8,b+10,W-16,5);c.fillStyle=S.boardL;c.fillRect(8,b+6,W-16,2);c.fillStyle=S.board;c.fillRect(8,b+8,W-16,3);c.fillStyle=S.boardD;c.fillRect(8,b+11,W-16,1);}
    else{c.fillStyle='rgba(40,25,12,.14)';c.fillRect(8,b+10,W-16,5);c.fillStyle=S.boardL;c.fillRect(8,b-1,W-16,3);c.fillStyle=S.board;c.fillRect(8,b+2,W-16,6);c.fillStyle=S.boardD;c.fillRect(8,b+8,W-16,2);
      for(let x=14;x<W-14;x+=38){c.fillStyle='rgba(0,0,0,.10)';c.fillRect(x,b+3,1,4);}}});
  /* garments: hang from the rail (soft shadow on the wall), lift a little when hovered */
  lay.items.forEach((it,i)=>{const hov=i===shHover,lift=hov?it.sc:0;
    const topY=it.base-it.h-lift+(hang?4:1),x=it.cx-it.w/2;
    if(hang){ctx.save();ctx.globalAlpha=.16;ctx.fillStyle='#3a1c1c';ctx.drawImage(SPR_SH(it.id),Math.round(x+5),Math.round(topY+4),it.w,it.h);ctx.restore();}
    else shadow(it.cx,it.base,it.w*.42,it.sc*1.4,hov?.2:.3);
    drawCv(GSPR(it.id),x,topY,it.sc);
    if(hov){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.2;ctx.drawImage(GSPR(it.id),Math.round(x),Math.round(topY),it.w,it.h);ctx.restore();}});
  const warm=true;
  applyLight(lightLayer('rgb(252,240,230)',[[W/2,40,240,'255,230,200',.34],[W/2,200,220,'255,226,190',.2]]),.32,'40,20,24');
}
const SHD={};function SPR_SH(id){if(SHD[id])return SHD[id];const s=GSPR(id),c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);return SHD[id]=c;}

/* ---------- label card ---------- */
function openLabel(id){sfx('pick');closePanel('label');const p=GARM[id],cur=G.pick[p.slot];let size=cur&&cur.id===id?cur.size:null;
  const chips=p.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('');
  const hx=GC[p.col]||p.col;
  const e=el(`<div class="overlay" id="label"><div class="labelcard"><div class="lhead" style="background:${hx};color:${p.col==='blanc'||p.col==='jaune'||p.col==='beige'?'#2a1c10':'#fff'}"><span>${esc(p.brand)}</span></div>
    <div class="lbody"><div class="lart"><canvas id="lbcv" width="16" height="20"></canvas><div class="lshadow"></div></div>
    <div class="ltext"><h2>${esc(p.n)}</h2><div class="lsize">Couleur : ${esc(COLN[p.col])}</div><div class="tags">${chips}</div>
      <div class="lblock"><b>Matière</b> ${esc(p.mat)}</div><div class="lblock"><b>Entretien</b> ${esc(CARE[p.care])}</div>
      <div class="lblock"><b>Tailles</b> S · M · L</div>
      <div class="lprice"><b>${money(p.price)}</b><span id="lcur">${cur&&cur.id!==id?'Dans ton sac : '+esc(GARM[cur.id].n)+' ('+cur.size+')':''}</span></div></div></div>
    <div class="lfoot"><div class="sizes" id="sizes"><span class="lcap">Ma taille :</span>${SIZES.map(s=>`<button class="szb" data-s="${s}">${s}</button>`).join('')}</div><button class="btn sm" id="lTake" disabled>Choisir une taille</button><button class="btn sm sec" id="lClose">Fermer</button></div></div></div>`);
  const g=$('#lbcv').getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(GSPR(id),0,0);
  const upd=()=>{$$('#sizes .szb').forEach(b=>b.classList.toggle('sel',b.dataset.s===size));const t=$('#lTake'),has=cur&&cur.id===id;
    t.disabled=!size;t.textContent=!size?'Choisir une taille':has&&cur.size===size?'Retirer de mon sac':has?'Changer la taille':cur?'Remplacer dans mon sac':'Mettre dans mon sac';};
  $$('#sizes .szb').forEach(b=>b.onclick=()=>{size=b.dataset.s;sfx('pick');upd();});upd();
  $('#lTake').onclick=()=>{const has=G.pick[p.slot]&&G.pick[p.slot].id===id;
    if(has&&G.pick[p.slot].size===size)pickClear(p.slot);else pickSet(p.slot,id,size);closePanel('label');if(mode==='shelf')refreshShelfBadges();};
  $('#lClose').onclick=()=>{closePanel('label');if(mode==='shelf')refreshShelfBadges();};
  e.onclick=ev=>{if(ev.target===e){closePanel('label');if(mode==='shelf')refreshShelfBadges();}};
}

/* ---------- my bag ---------- */
function openBag(){closePanel('bagp');closePanel('label');closePanel('fitp');
  const rows=Object.keys(SLOT_N).map(s=>{const pk=G.pick[s];return pk?`<div class="crow" data-s="${s}"><canvas class="cart-ic" width="16" height="20" data-id="${pk.id}"></canvas><div class="cname"><b>${esc(GARM[pk.id].n)}</b><small>${SLOT_N[s]} · ${esc(COLN[GARM[pk.id].col])} · taille ${pk.size}</small></div><button class="btn sm sec" data-rm="${s}">Retirer</button></div>`:`<div class="crow empty" data-s="${s}"><div class="slotempty">${SLOT_N[s]}</div><div class="cname"><small>${G.ev.need.includes(s)?'à choisir':'facultatif'}</small></div></div>`;}).join('');
  el(`<div class="overlay" id="bagp"><div class="cartcard"><h2>Mon sac</h2><div class="crows">${rows}</div><div class="cbtns"><button class="btn sm sec" id="bgBack">Continuer à magasiner</button><button class="btn" id="bgFit">Essayer dans la cabine</button></div></div></div>`);
  $$('#bagp .cart-ic').forEach(c=>{const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(GSPR(c.dataset.id),0,0);});
  $$('#bagp [data-rm]').forEach(b=>b.onclick=()=>{pickClear(b.dataset.rm);openBag();});
  $('#bgBack').onclick=()=>closePanel('bagp');$('#bgFit').onclick=()=>openFit();
}

/* ---------- the fitting room ---------- */
function openFit(){closePanel('bagp');closePanel('label');closePanel('fitp');sfx('ok');
  const miss=missingSlots(),E=G.ev;
  const rows=Object.keys(SLOT_N).map(s=>{const pk=G.pick[s];if(!pk)return `<div class="frow none"><b>${SLOT_N[s]}</b><span>${E.need.includes(s)?'— à choisir':'— facultatif'}</span></div>`;
    const note=sizeNote(pk.size);return `<div class="frow"><b>${SLOT_N[s]}</b><span>${esc(GARM[pk.id].n)} (${pk.size})</span>${note?`<em>${note}</em>`:''}</div>`;}).join('');
  el(`<div class="overlay" id="fitp"><div class="fitcard"><div class="mirror"><div class="mglass"><canvas id="fitCv" width="16" height="32"></canvas></div><div class="mfoot">Ta taille : <b>${G.size}</b></div></div>
    <div class="fitside"><h2>Cabine d’essayage</h2><div class="fitev"><b>${esc(E.titre)}</b> · ${E.temp<0?'−'+Math.abs(E.temp):E.temp} °C · ${esc(E.code==='pratique'?'tenue pratique':'code : '+E.code)}</div>${rows}
    <div class="fitmiss">${miss.length?'Il te faut encore : '+miss.map(s=>SLOTS[s]).join(', ')+'.':'Tu as tout ce qu’il faut. Tu te trouves bien ?'}</div>
    <div class="cbtns"><button class="btn sm sec" id="fBack">Retourner à la boutique</button><button class="btn" id="fGo" ${miss.length?'disabled':''}>Aller à l’événement →</button></div></div></div></div>`);
  const cvx=$('#fitCv'),g=cvx.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(dressedFrame(look,G.pick),0,0);
  $('#fBack').onclick=()=>closePanel('fitp');$('#fGo').onclick=()=>{closePanel('fitp');fadeTo(startEvent,500);};
}
function fadeTo(cb,ms=600){const f=el(`<div class="fade"></div>`);requestAnimationFrame(()=>f.style.opacity=1);setTimeout(()=>{cb();f.style.opacity=0;setTimeout(()=>f.remove(),ms);},ms);}
