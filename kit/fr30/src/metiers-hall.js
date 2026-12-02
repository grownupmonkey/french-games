/* ===== Le salon des métiers: the fair hall (walk), the four booths (questions), the stamp card ===== */
const G={done:{},first:0,tries:0,plan:{},pick:null,reflect:{}};
const ORDER=['hopital','ecole','gym','glacier'];
const ZN={hopital:[8,132],ecole:[138,236],gym:[242,334],glacier:[340,468]};
const STAND={hopital:[70,104],ecole:[187,104],gym:[288,104],glacier:[404,104]};
let me={x:240,y:236,dir:3,anim:'idle',tx:null,ty:null,onArrive:null},keys={},hover=null,HALLBG=null,HALLL=null,UNIC={};
const hitR=(x,y,r)=>x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3];
const uniFrame=id=>UNIC[id]||(UNIC[id]=dressedFrame(look,UNI[id]));
function newGame(){G.done={};G.first=0;G.tries=0;G.plan={};G.pick=null;G.reflect={};UNIC={};}
const left=()=>ORDER.filter(k=>!G.done[k]);
function fadeTo(cb,ms=600){const f=el(`<div class="fade"></div>`);requestAnimationFrame(()=>f.style.opacity=1);setTimeout(()=>{cb();f.style.opacity=0;setTimeout(()=>f.remove(),ms);},ms);}
function hintChip(t,top){closePanel('hint');el(`<div class="hint ${top?'top':''}">${t}</div>`,'hint');setTimeout(()=>closePanel('hint'),4200);}
/* draw a pack image so its bottom centre sits at (cx,by); k = scale */
function P(g,key,cx,by,k){const i=IM['m_'+key];if(!i||!i.width)return;k=k||1;g.drawImage(i,Math.round(cx-i.width*k/2),Math.round(by-i.height*k),i.width*k,i.height*k);}
const lite=(c,f)=>shade(c,f);

/* ---------- the hall ---------- */
function buildHallBG(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#efe6d2';g.fillRect(0,0,W,66);g.fillStyle='#d8ccb0';g.fillRect(0,60,W,6);g.fillStyle='#fffaf0';g.fillRect(0,58,W,2);
  for(let x=0;x<W;x+=12){g.fillStyle='rgba(120,90,60,.06)';g.fillRect(x,0,1,58);}
  for(let y=66,r=0;y<H;y+=16,r++)for(let x=0,k=0;x<W;x+=16,k++){g.fillStyle=((r+k)%2)?'#dfe3ea':'#eef1f6';g.fillRect(x,y,16,16);g.fillStyle='rgba(90,100,130,.10)';g.fillRect(x,y,16,1);g.fillRect(x,y,1,16);}
  g.fillStyle='rgba(60,70,100,.18)';g.fillRect(0,66,W,28);
  /* carpet runner */
  g.fillStyle='#7a2f3e';g.fillRect(196,150,88,120);g.fillStyle='#a8465a';g.fillRect(199,150,82,120);g.fillStyle='#e8c070';g.fillRect(199,150,82,2);for(let y=156;y<H;y+=10){g.fillStyle='#8e3a4c';g.fillRect(205,y,70,2);}
  /* the four stands: back panel, awning, floor mat, then the pack's pieces */
  for(const id of ORDER){const[x0,x1]=ZN[id],b=BOOTH[id],w=x1-x0;
    g.fillStyle=lite(b.col,.55);g.fillRect(x0+2,22,w-4,66);g.fillStyle=lite(b.col,.35);g.fillRect(x0+2,22,w-4,3);
    g.fillStyle='rgba(40,25,12,.22)';g.fillRect(x0+2,86,w-4,4);
    for(let x=x0+2,i=0;x<x1-2;x+=11,i++){g.fillStyle=i%2?'#fffaf0':b.col;g.fillRect(x,6,Math.min(11,x1-2-x),16);g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x,19,Math.min(11,x1-2-x),3);}
    g.fillStyle=lite(b.col,-.25);g.fillRect(x0+2,3,w-4,3);
    g.fillStyle=b.col;g.fillRect(x0+4,88,w-8,6);g.fillStyle=lite(b.col,.3);g.fillRect(x0+4,88,w-8,1);}
  return g.canvas;
}
/* the hall's props are drawn live (not baked) so placement mode (?place) can move them. wall: 1 = hangs on the wall, 2 = on a bracket */
const HALLP={
  hopital:[['h_cabinet',22,86],['h_bed',58,87],['h_skel',88,86],['h_plant_s',112,86],['h_monitor',58,44,2]],
  ecole:[['c_board_easel',24,86],['c_globe',49,85],['c_shelf',76,86]],
  gym:[['g_mirror',26,60,1],['g_bench',15,87],['g_multi',49,87],['g_ball_blue',78,87],['g_ball_red',88,88]],
  glacier:[['i_menu_pink',26,52,1],['i_freezer_a',46,86],['i_cone_red',62,56,1],['i_cone_van',80,56,1],['i_sign',117,85]]};
function hallProp(g,name,k,cx,by,wall){const i=IM['m_'+k];if(!i||!i.width)return;const[px,py]=place(name,cx,by,i.height);
  if(!wall){g.fillStyle='rgba(40,25,12,.2)';g.beginPath();g.ellipse(px,py+1,i.width*.42,2,0,0,7);g.fill();}else if(wall===2){g.fillStyle='#5a5f70';g.fillRect(Math.round(px)-1,Math.round(py),2,3);}
  g.drawImage(i,Math.round(px-i.width/2),Math.round(py-i.height));}
function drawHallProps(g){
  for(const id of ORDER)for(const[k,cx,by,wall]of HALLP[id])hallProp(g,'salon.'+id+'.'+k,k,ZN[id][0]+cx,by,wall);
  hallProp(g,'salon.plante.gauche','h_plant_big',168,218);hallProp(g,'salon.plante.droite','h_plant_big',312,218);}
function startHall(first){
  mode='hall';clearUI();if(!HALLBG){HALLBG=buildHallBG();HALLL=lightLayer('rgb(250,244,234)',[[70,46,90,'255,236,200',.28],[187,46,70,'255,230,190',.28],[288,46,70,'255,230,200',.26],[404,46,86,'255,226,200',.28]]);}
  onFrame=frameHall;signs();buildHallHud();
  if(first){me.x=240;me.y=250;me.dir=1;hintChip('Visite les quatre stands. Clique sur un stand.',true);}
}
function signs(){for(const id of ORDER){const[x0,x1]=ZN[id],b=BOOTH[id];el(`<div class="wsign" id="sign-${id}" style="left:${(x0+x1)/2*3}px;top:${(6+8)*3}px;background:${b.col}">${G.done[id]?'✓ ':''}${b.nom}</div>`);}}
function buildHallHud(){closePanel('hud');el(`<div id="hud"><button class="btn" id="bCard">Ma carte du salon <span class="pill on" id="cardN">${Object.keys(G.done).length}/4</span></button></div>`);$('#bCard').onclick=()=>openCard();}
function frameHall(dt){
  let vx=0,vy=0;if(keys.ArrowLeft||keys.a)vx-=1;if(keys.ArrowRight||keys.d)vx+=1;if(keys.ArrowUp||keys.w)vy-=1;if(keys.ArrowDown||keys.s)vy+=1;
  if(vx||vy){me.tx=null;moveMe(vx,vy,dt);}
  else if(me.tx!=null){const dx=me.tx-me.x,dy=me.ty-me.y,d=Math.hypot(dx,dy);if(d<2){me.tx=null;me.anim='idle';const f=me.onArrive;me.onArrive=null;if(f)f();}else moveMe(dx/d,dy/d,dt);}else me.anim='idle';
  ctx.drawImage(HALLBG,0,0);drawHallProps(ctx);
  for(let x=10;x<W;x+=22){const y=2+Math.round(Math.sin(x*.07)*1.5+1.5);ctx.fillStyle='#4a3a2a';ctx.fillRect(x,y,1,2);}
  if(hover&&ZN[hover]){const z=ZN[hover];ctx.save();ctx.strokeStyle='rgba(255,236,160,'+(.65+.25*Math.sin(T*6))+')';ctx.lineWidth=1;ctx.strokeRect(z[0]+.5,22.5,z[1]-z[0]-1,70);ctx.restore();}
  for(const id of ORDER)if(G.done[id]){const cx=(ZN[id][0]+ZN[id][1])/2;ctx.fillStyle='#3aa65a';ctx.fillRect(cx-5,92,11,9);ctx.fillStyle='#fff';ctx.fillRect(cx-3,96,2,2);ctx.fillRect(cx-1,98,2,2);ctx.fillRect(cx+1,95,2,2);ctx.fillRect(cx+3,93,1,2);}
  shadow(me.x,me.y+1,6,2,.32);spr(AV.me,me.anim,me.dir,Math.floor(T*8),me.x,me.y);
  applyLight(HALLL,.34,'40,20,20');
}
function moveMe(vx,vy,dt){const sp=70,n=Math.hypot(vx,vy)||1;me.x=Math.max(14,Math.min(466,me.x+vx/n*sp*dt));me.y=Math.max(100,Math.min(258,me.y+vy/n*sp*dt));me.anim='walk';me.dir=Math.abs(vx)>Math.abs(vy)?(vx>0?0:2):(vy>0?3:1);}
function stageXY(e){const r=stage.getBoundingClientRect(),k=stage._k||1;return[(e.clientX-r.left)/k/3,(e.clientY-r.top)/k/3];}
function standAt(x,y){if(y>96)return null;for(const k of ORDER)if(x>=ZN[k][0]&&x<=ZN[k][1])return k;return null;}
cv.addEventListener('mousemove',e=>{if(mode!=='hall')return;const[x,y]=stageXY(e);hover=standAt(x,y);cv.style.cursor=hover?'pointer':'default';});
cv.addEventListener('click',e=>{actx();if(mode!=='hall')return;const[x,y]=stageXY(e),s=standAt(x,y);
  if(s){me.tx=STAND[s][0];me.ty=STAND[s][1]+4;me.onArrive=()=>{me.dir=1;enterBooth(s);};}
  else if(y>=100){me.tx=Math.max(14,Math.min(466,x));me.ty=Math.min(258,y);me.onArrive=null;}});
addEventListener('keydown',e=>{keys[e.key]=true;if(mode==='hall'&&(e.key==='e'||e.key==='Enter'||e.key===' ')){const s=nearStand();if(s){e.preventDefault();enterBooth(s);}}});
addEventListener('keyup',e=>{keys[e.key]=false;});
function nearStand(){for(const k of ORDER){const s=STAND[k];if(Math.hypot(me.x-s[0],me.y-s[1])<22)return k;}return null;}
function enterBooth(id){if(mode!=='hall')return;if(G.done[id]){hintChip('Tu as déjà ton tampon ici. Essaie un autre stand !',true);return;}sfx('ok');fadeTo(()=>startBooth(id),450);}
function openCard(){closePanel('cardp');
  const rows=ORDER.map(id=>{const b=BOOTH[id],d=G.done[id];return`<div class="crd ${d?'ok':''}" style="border-color:${b.col}"><div class="crdt" style="background:${b.col}">${b.nom}</div><div class="crds">${d?'<span class="stamp">TAMPON ✓</span>':'<span class="nostamp">à visiter</span>'}</div></div>`;}).join('');
  const c=el(`<div class="overlay" id="cardp"><div class="checkcard"><h2>Ma carte du salon</h2><div class="crds4">${rows}</div><p class="small">${left().length?'Il reste '+left().length+' stand'+(left().length>1?'s':'')+' à visiter.':'Tu as tous les tampons !'}</p><div class="cbtns"><button class="btn" id="cardX">OK</button></div></div></div>`);
  $('#cardX').onclick=()=>closePanel('cardp');}

/* ---------- a booth: the room, the recruiter, three questions ---------- */
const ROOMS={};
function P2(g,key,cx,by){P(g,key,cx,by,2);}
function roomBG(id){if(ROOMS[id])return ROOMS[id];
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const b=BOOTH[id];
  const wall=(wc,tc,fl1,fl2,fy)=>{g.fillStyle=wc;g.fillRect(0,0,W,fy);g.fillStyle=tc;g.fillRect(0,fy-30,W,30);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,fy-31,W,2);g.fillStyle='rgba(40,25,12,.22)';g.fillRect(0,fy-4,W,4);
    for(let y=fy,r=0;y<H;y+=16,r++)for(let x=0,k=0;x<W;x+=16,k++){g.fillStyle=((r+k)%2)?fl1:fl2;g.fillRect(x,y,16,16);g.fillStyle='rgba(0,0,0,.06)';g.fillRect(x,y,16,1);g.fillRect(x,y,1,16);}};
  const sh=(cx,by,rx)=>{g.fillStyle='rgba(30,18,10,.24)';g.beginPath();g.ellipse(cx,by,rx,4,0,0,7);g.fill();};
  const WALLK=/^(h_monitor|c_blackboard|g_mirror|i_menu_|i_fridge_top)/;
  const put=(k,cx,by)=>{const i=IM['m_'+k];if(i&&i.width&&!WALLK.test(k))sh(cx,by+1,i.width*.8);P2(g,k,cx,by);};
  if(id==='hopital')wall('#dff0ec','#9fd2c8','#eef4f4','#e2ecee',124);
  else if(id==='ecole')wall('#f0e6cc','#b9895a','#d9b98a','#cfae7e',126);
  else if(id==='gym')wall('#e6e9f2','#59607a','#5a6078','#51576f',126);
  else wall('#fdeef0','#f0b4c6','#fbf3ea','#f2e4dc',126);
  ROOMS[id]=c;return c;}
/* the booth rooms' props are live too, so ?place can move them. wall = no floor shadow */
const ROOMP={
  hopital:[['h_monitor',165,62,1],['h_cabinet',92,150],['h_bed',165,152],['h_medshelf',255,148],['h_skel',330,150],['h_plant_big',432,152]],
  ecole:[['c_blackboard',130,92,1],['c_board_easel',250,152],['c_globe',345,110],['c_teacher_desk',350,150],['c_shelf',440,152],['c_sdesk_a',50,156],['c_sdesk_b',108,160]],
  gym:[['g_mirror',140,100,1],['g_mirror',250,100,1],['g_bench',60,152],['g_multi',330,152],['g_treadmill',410,152],['g_rack_db',250,150],['g_mat_red',181,232,3]],
  glacier:[['i_menu_pink',140,92,1],['i_menu_gold',330,92,1],['i_fridge_top',235,112,1],['i_freezer_a',250,152],['i_mach_a',110,152],['i_table',430,160],['i_chair_a',398,162],['i_chair_b',462,162]]};
function drawRoomProps(id){
  ROOMP[id].forEach(([k,cx,by,flag],n)=>{const i=IM['m_'+k];if(!i||!i.width)return;
    const sx=flag===3?1.4:2,sy=flag===3?1:2,w=i.width*sx,h=i.height*sy,[px,py]=place('salle.'+id+'.'+k+(ROOMP[id].findIndex(r=>r[0]===k)<n?'.'+(n+1):''),cx,by,h);
    if(!flag){ctx.fillStyle='rgba(30,18,10,.24)';ctx.beginPath();ctx.ellipse(px,py+1,i.width*1.6,4,0,0,7);ctx.fill();}
    ctx.imageSmoothingEnabled=false;ctx.drawImage(i,Math.round(px-w/2),Math.round(py-h),w,h);});}
let B=null;
function startBooth(id){
  const b=BOOTH[id];B={id,b,qi:0,tries:0,t0:T,state:'greet',pins:[],bub:null,said:null,done:false,rec:compose(b.rec)};
  mode='booth';clearUI();closePanel('hud');
  onFrame=frameBooth;
  setTimeout(()=>speakAt(372,52,b.hi,2600),400);
  setTimeout(()=>showQ(),1800);
}
function speakAt(x,y,t,ms){speak(x,y,t,ms||2400);}
function frameBooth(){
  const id=B.id,b=B.b;ctx.drawImage(roomBG(id),0,0);drawRoomProps(id);
  /* recruiter (right) and me (left): both 2x on the same floor line */
  const rx=372,ry=166,mx=132,my=166;
  shadow(rx,ry+1,14,3.4,.3);spr(B.rec,'idle',3,Math.floor(T*3),rx,ry-6,3);
  shadow(mx,my+1,14,3.4,.3);
  const wearing=B.done||G.done[id];const fr=wearing?uniFrame(id):(B.me||(B.me=dressedFrame(look,{})));
  const bob=B.cheer&&T<B.cheer?Math.abs(Math.sin(T*14))*4:0;
  ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(fr,0,0,16,32,Math.round(mx-24),Math.round(my-96-bob),48,96);ctx.restore();
  if(B.bub&&T<B.bub.until){bubble(B.bub.kind,rx,ry-98,2);}
  if(B.pbub&&T<B.pbub.until)bubble(B.pbub.kind,mx,my-100,2);
  applyLight(lightLayer('rgb(252,246,238)',[[130,110,110,'255,238,200',.22],[372,110,110,'255,236,200',.22]]),.4,'30,20,20');
}
function slotOf(r){return r==='avant'?'hier':r;}
function showQ(){
  if(!B||B.done)return;const q=B.b.q[B.qi],txt=qText(q.q);
  const opts=q.o.map((o,i)=>({i,t:qText(o)})).map(x=>({i:x.i,txt:x.t[0],ok:!!x.t[1],r:x.t[2]}));
  if(!B.shuf||B.shuf.qi!==B.qi)B.shuf={qi:B.qi,ord:opts.map((_,k)=>k).sort(()=>Math.random()-.5)};
  B.cur={q,opts};closePanel('qp');
  const tl=SLOTS.map(([k,l])=>`<div class="tl" data-k="${k}"><span>${l}</span><i></i></div>`).join('');
  const cards=B.shuf.ord.map(k=>`<button class="ans" data-i="${k}">${esc(opts[k].txt)}</button>`).join('');
  el(`<div class="qpanel" id="qp"><div class="qhead"><span class="qn">${B.b.nom} · question ${B.qi+1} / 3</span><div class="tls">${tl}</div></div><div class="qtext">${txt}</div><div class="ans3">${cards}</div></div>`);
  B.pins.forEach(p=>placePin(p));
  $$('.ans').forEach(a=>a.onclick=()=>answer(+a.dataset.i,a));
}
function placePin(p){const cell=document.querySelector(`.tl[data-k="${p.slot}"] i`);if(cell){cell.className=p.ok?'pin ok':'pin ko';cell.textContent=p.ok?'✓':'✗';}}
function answer(i,btn){
  if(B.busy)return;const o=B.cur.opts[i];B.tries++;G.tries++;
  if(o.ok){B.busy=true;sfx('chime');btn.classList.add('good');$$('.ans').forEach(a=>a.disabled=true);
    if(B.qtries===undefined)B.qtries=0;if(B.qtries===0)G.first++;B.qtries=0;
    const slot=B.cur.q.when;const pin={slot,ok:true};B.pins=[pin];placePin(pin);
    (G.plan[B.id]=G.plan[B.id]||[]).push(o.txt);B.bub={kind:'check',until:T+1.4};B.cheer=T+.9;
    setTimeout(()=>{B.busy=false;B.qi++;B.pins=[];B.shuf=null;if(B.qi>=3)finishBooth();else showQ();},1300);}
  else{sfx('no');B.qtries=(B.qtries||0)+1;btn.classList.add('bad');btn.disabled=true;
    const sl=slotOf(o.r),pin={slot:sl||'maint',ok:false};if(sl)placePin(pin);
    B.bub={kind:'excl',until:T+1.6};speak(372,52,esc(REACT[o.r]||'Hmm ?'),1600,'rec');B.pbub={kind:'dots',until:T+1};}
}
function finishBooth(){
  closePanel('qp');B.done=true;G.done[B.id]=true;sfx('chime');B.cheer=T+1.4;B.bub={kind:'heart',until:T+2.4};
  const job=B.b.job();
  setTimeout(()=>{const c=el(`<div class="overlay" id="stampcard"><div class="checkcard stampc"><div class="stampbig" style="border-color:${B.b.col};color:${B.b.col}">TAMPON</div><h2>${B.b.nom}</h2><p>Un jour, tu seras <b>${esc(job)}</b>.</p><div class="cbtns"><button class="btn" id="stGo">${left().length?'Retour au salon →':'Continuer →'}</button></div></div></div>`);
    $('#stGo').onclick=()=>{closePanel('stampcard');fadeTo(()=>{if(left().length){startHall(false);me.x=STAND[B.id][0];me.y=122;me.dir=3;hintChip(left().length+' stand'+(left().length>1?'s':'')+' à visiter.',true);}else startFinale();},450);};},1600);
}
