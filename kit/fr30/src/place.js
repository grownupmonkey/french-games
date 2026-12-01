/* ===== Placement mode (teacher tool). Open the game with ?place on the end of the address, then press P. =====
   Drag a point (ring) to move a sprite or prop, arrow keys nudge by 1 px (Shift = 5 px).
   "Copier" gives a list of the new coordinates. Moves are kept in this browser only until they are copied into the code. */
const PL_URL=/[?&]place\b/.test(location.search);
const PLKEY='jeuxFr30.place.'+GAME_ID+(typeof PL_VER!=='undefined'?'.'+PL_VER:'');/* PL_VER: bump when positions are baked into the code, so old saved moves stop stacking on top */
let PLO={};try{PLO=JSON.parse(localStorage.getItem(PLKEY)||'{}');}catch(e){}
const PLREG={};let PLACTIVE=false,PLSEL=null,PLDRAG=null,PLHOVER=null;
/* place(name,x,y,h): the (possibly moved) position of something. h = how tall it is, for grabbing. */
function place(name,x,y,h){const o=PLO[name],r=o?[x+o[0],y+o[1]]:[x,y];PLREG[name]={x:r[0],y:r[1],dx:x,dy:y,h:h||30,t:T};return r;}
const plSeen=()=>Object.keys(PLREG).filter(n=>PLREG[n].t>=T-.3);
function plSave(){try{localStorage.setItem(PLKEY,JSON.stringify(PLO));}catch(e){}}
function plPos(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
function plPick(x,y){let best=null,bd=1e9;for(const n of plSeen()){const p=PLREG[n];if(Math.abs(x-p.x)<=14&&y>=p.y-p.h&&y<=p.y+8){const d=Math.hypot(x-p.x,(y-p.y)+p.h/3);if(d<bd){bd=d;best=n;}}}return best;}
function plDraw(){
  ctx.save();ctx.imageSmoothingEnabled=false;
  for(const n of plSeen()){const p=PLREG[n],sel=n===PLSEL,mv=!!PLO[n]&&(PLO[n][0]||PLO[n][1]);
    ctx.strokeStyle=sel?'#ffffff':mv?'#ffd24a':'#ff4fa3';ctx.lineWidth=1;ctx.strokeRect(Math.round(p.x)-6.5,Math.round(p.y-p.h)+.5,13,p.h+8);
    ctx.fillStyle=sel?'#ffffff':'#ff4fa3';ctx.fillRect(Math.round(p.x)-3,Math.round(p.y)-1,7,3);ctx.fillRect(Math.round(p.x),Math.round(p.y)-4,1,9);}
  ctx.restore();}
let plPanel=null;
function plRefresh(){if(!plPanel)return;const seen=plSeen();
  const mv=Object.keys(PLO).filter(n=>PLO[n][0]||PLO[n][1]);
  plPanel.querySelector('#plList').innerHTML=seen.map(n=>{const p=PLREG[n];return`<div class="plr${n===PLSEL?' sel':''}${PLO[n]&&(PLO[n][0]||PLO[n][1])?' mv':''}" data-n="${n}"><b>${n}</b><span>${Math.round(p.x)}, ${Math.round(p.y)}</span></div>`;}).join('')||'<i>Rien à placer ici.</i>';
  plPanel.querySelector('#plCount').textContent=mv.length?mv.length+' déplacé'+(mv.length>1?'s':''):'rien déplacé';}
function plText(){const lines=[];for(const n of Object.keys(PLO)){const o=PLO[n];if(!(o[0]||o[1]))continue;const p=PLREG[n];const nx=p?Math.round(p.x):'?',ny=p?Math.round(p.y):'?';lines.push(n+' = '+nx+', '+ny+(p?'   (avant: '+Math.round(p.dx)+', '+Math.round(p.dy)+')':'   (décalage '+o[0]+', '+o[1]+')'));}
  return lines.length?'Placement — '+GAME_ID+'\n'+lines.join('\n'):'Aucun changement.';}
function plToggle(on){PLACTIVE=on;if(on&&!plPanel){
  const st=document.createElement('style');st.textContent='#plPanel{position:fixed;right:10px;top:10px;z-index:99999;width:280px;max-height:80vh;overflow:auto;background:rgba(20,28,48,.94);color:#fbf3e4;border:2px solid #ff4fa3;border-radius:10px;padding:10px;font:13px system-ui,sans-serif}#plPanel h4{margin:0 0 4px;font-size:14px;color:#ff9ccb}#plPanel p{margin:2px 0 6px;opacity:.85}#plPanel .plr{display:flex;justify-content:space-between;gap:6px;padding:3px 6px;border-radius:6px;cursor:pointer}#plPanel .plr.sel{background:#ff4fa3;color:#1f2a44}#plPanel .plr.mv b{color:#ffd24a}#plPanel .plr.sel.mv b{color:#1f2a44}#plPanel button{margin:6px 6px 0 0;padding:5px 10px;border-radius:999px;border:0;background:#f2c14e;color:#1f2a44;font-weight:700;cursor:pointer}#plPanel button.alt{background:transparent;color:#fbf3e4;border:1px solid #fbf3e4}';
  document.head.appendChild(st);
  plPanel=document.createElement('div');plPanel.id='plPanel';
  plPanel.innerHTML='<h4>Mode placement <span id="plCount" style="font-weight:400;opacity:.8"></span></h4><p>Glisse un point rose. Flèches = 1 px (Maj = 5). P pour fermer.</p><div id="plList"></div><button id="plCopy">Copier</button><button id="plReset" class="alt">Réinitialiser</button><button id="plSide" class="alt">Côté ⇄</button><button id="plClose" class="alt">Fermer</button>';
  document.body.appendChild(plPanel);
  plPanel.addEventListener('click',e=>{const r=e.target.closest('.plr');if(r){PLSEL=r.dataset.n;plRefresh();}});
  plPanel.querySelector('#plCopy').onclick=()=>{const t=plText();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{plPanel.querySelector('#plCopy').textContent='Copié ✓';},()=>{prompt('Copie ce texte :',t);});setTimeout(()=>{const b=plPanel.querySelector('#plCopy');if(b)b.textContent='Copier';},1500);};
  plPanel.querySelector('#plReset').onclick=()=>{PLO={};plSave();plRefresh();};
  plPanel.querySelector('#plSide').onclick=()=>{const l=plPanel.style.left==='10px';plPanel.style.left=l?'auto':'10px';plPanel.style.right=l?'10px':'auto';};
  plPanel.querySelector('#plClose').onclick=()=>plToggle(false);
  setInterval(()=>{if(PLACTIVE)plRefresh();},400);}
  if(plPanel)plPanel.style.display=on?'':'none';if(on)plRefresh();}
if(PL_URL){
  addEventListener('keydown',e=>{
    if((e.key==='p'||e.key==='P')&&!e.ctrlKey&&!e.metaKey){plToggle(!PLACTIVE);e.stopImmediatePropagation();return;}
    if(!PLACTIVE||!PLSEL||!e.key.startsWith('Arrow'))return;
    const s=e.shiftKey?5:1,d={ArrowLeft:[-s,0],ArrowRight:[s,0],ArrowUp:[0,-s],ArrowDown:[0,s]}[e.key],o=PLO[PLSEL]||[0,0];
    PLO[PLSEL]=[o[0]+d[0],o[1]+d[1]];plSave();plRefresh();e.preventDefault();e.stopImmediatePropagation();},true);
  addEventListener('mousedown',e=>{if(!PLACTIVE||e.target.closest('#plPanel'))return;const[x,y]=plPos(e),n=plPick(x,y);if(!n)return;PLSEL=n;const p=PLREG[n];PLDRAG={n,ox:x-p.x,oy:y-p.y};plRefresh();e.preventDefault();e.stopImmediatePropagation();},true);
  addEventListener('mousemove',e=>{if(!PLACTIVE)return;const[x,y]=plPos(e);if(PLDRAG){const p=PLREG[PLDRAG.n];PLO[PLDRAG.n]=[Math.round(x-PLDRAG.ox-p.dx),Math.round(y-PLDRAG.oy-p.dy)];e.stopImmediatePropagation();}},true);
  addEventListener('mouseup',e=>{if(PLDRAG){plSave();PLDRAG=null;plRefresh();e.stopImmediatePropagation();}},true);
  addEventListener('click',e=>{if(PLACTIVE&&!e.target.closest('#plPanel')){const[x,y]=plPos(e);if(plPick(x,y)||PLDRAG){e.stopImmediatePropagation();e.preventDefault();}}},true);
}
/* with ?place the panel opens by itself (P still toggles it), so it is obvious the page is the new version */
if(PL_URL)setTimeout(()=>{try{plToggle(true);}catch(e){}},700);
window.__pl={text:plText,get O(){return PLO;}};
