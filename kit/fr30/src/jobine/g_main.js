/* ============ 5 · THE PHONE (Jobine, a job app) ============ */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => sleep(ms);
const spoken = t => t.replace(/ \/ /g, ' ou ').toLowerCase();
const APP = { tab: 'ofertas', open: { ofertas: true, audios: false, llamada: false, perfil: false }, detail: null, quiz: null, onTapJob: null, applicants: [], call: null, profile: '', profileJob: null };
const PHONE_T0 = Date.now();
function phoneClock() { const m = 10 * 60 + 24 + Math.floor((Date.now() - PHONE_T0) / 20000); $id('pclock').textContent = `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; }
function setTab(t, force) {
  if (!APP.open[t] && !force) { try { SFX.play('soft'); } catch (e) {} return; }
  APP.open[t] = true; APP.tab = t; if (t !== 'ofertas') APP.detail = null;
  document.querySelectorAll('#ptabs button').forEach(b => { b.classList.toggle('on', b.dataset.tab === t); b.classList.toggle('locked', !APP.open[b.dataset.tab]); });
  renderPhone();
}
function renderPhone() {
  const el = $id('pscreen'); if (!el) return;
  const t = APP.tab;
  el.innerHTML = t === 'ofertas' ? (APP.detail ? detailHTML(APP.detail) : ofertasHTML()) : t === 'audios' ? audiosHTML() : t === 'llamada' ? callHTML() : perfilHTML();
  el.scrollTop = 0; wirePhone();
}
const appHead = (title, sub) => `<div class="ahead"><span class="alogo">jobine</span><span class="atitle">${title}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
function ofertasHTML() {
  return appHead('Offres', 'Montréal · Été') + `<div class="jlist">${JOBS.map(j => `<article class="jcard${APP.quiz && APP.quiz.done.has(j.id) ? ' got' : ''}" data-job="${j.id}" tabindex="0">
    <div class="jtop">${iconSVG(j.id, 34)}<div><b>${esc(j.title)}</b><small>${esc(j.company)} · ${esc(j.place)}</small></div></div>
    <ul class="jreq">${j.req.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    <div class="jmeta"><span>${esc(j.hours)}</span><button class="jmore" type="button" data-more="${j.id}" aria-label="Voir l’offre">Voir ›</button></div></article>`).join('')}</div>`;
}
function detailHTML(id) {
  const j = JOB(id), canApply = !!APP.onApply;
  return `<div class="jdetail"><div class="jband" style="background:${j.color}"><button class="pback" type="button" data-back="1">‹ Offres</button>${iconSVG(j.id, 52)}<h4>${esc(j.title)}</h4><p>${esc(j.company)}</p></div>
    <div class="jbody"><p class="lbl">L’offre</p><p>${esc(j.desc)}</p><p class="lbl">Exigences</p><ul>${j.req.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
    <p class="lbl">Où</p><p>${esc(j.place)}</p><p class="lbl">Horaire</p><p>${esc(j.hours)}</p><p class="lbl">Salaire</p><p>${esc(j.pay)}</p>
    ${canApply ? `<button class="apply" type="button" data-apply="${j.id}">Postuler pour cet emploi</button>` : ''}</div></div>`;
}
function audiosHTML() {
  const list = APP.applicants;
  return appHead('Messages vocaux', 'Candidats') + (list.length ? `<div class="alist">${list.map(a => `<div class="anote${APP.playing === a.id ? ' playing' : ''}" data-a="${a.id}"><div class="aav">${bustSVG(appStyle(a))}</div><div class="amid"><b>${esc(a.name)}</b><div class="wave">${Array.from({ length: 22 }, (_, i) => `<i style="height:${6 + Math.abs(Math.sin(i * 1.7 + a.name.length)) * 16}px"></i>`).join('')}</div></div><button class="aplay2" type="button" data-play="${a.id}" aria-label="Écouter ${esc(a.name)}">▶</button></div>`).join('')}</div>` : '<p class="pempty">Tu n’as pas encore de messages.</p>');
}
function callHTML() {
  const c = APP.call; if (!c) return appHead('Appel') + '<p class="pempty">Aucun appel.</p>';
  const j = JOB(c.job);
  return `<div class="call${c.state === 'ringing' ? ' ringing' : ''}${c.state === 'ended' ? ' ended' : ''}"><div class="cface${APP.bossTalking ? ' talking' : ''}">${bustSVG(j.boss)}</div>
    <div class="ctop"><b>${esc(j.boss.name)}</b><small>${esc(j.company)}</small><span class="ctime" id="ctime">${c.state === 'ringing' ? 'Appel entrant…' : c.state === 'ended' ? 'Appel terminé' : '● 00:00'}</span></div>
    <div class="cself"><svg viewBox="0 0 60 80"><circle cx="30" cy="28" r="15" fill="#B9B2D6"/><path d="M4 80 q4 -32 26 -32 q22 0 26 32z" fill="#B9B2D6"/></svg><span>Toi</span></div>
    ${c.caption ? `<div class="ccap"><b>Toi :</b> ${esc(c.caption)}</div>` : ''}
    <div class="cbtns"><span class="cb1">🎤</span><span class="cb1">📷</span><span class="cb1 hang">✆</span></div></div>`;
}
function perfilHTML() {
  const j = APP.profileJob ? JOB(APP.profileJob) : null, t = APP.profile, ck = APP.profileCheck || {};
  const item = (k, label) => `<li class="${ck[k] ? 'ok' : ''}">${ck[k] ? '✓' : '○'} ${label}</li>`;
  return `<div class="pf"><div class="pfband"><div class="pfav"><svg viewBox="0 0 60 80"><circle cx="30" cy="28" r="15" fill="#fff"/><path d="M4 80 q4 -32 26 -32 q22 0 26 32z" fill="#fff"/></svg></div><b>Ton profil</b>${j ? `<small>Je cherche : ${esc(j.title)}</small>` : ''}</div>
    <div class="pfbody"><p class="lbl">À propos de moi</p><p class="pftext${t ? '' : ' empty'}">${t ? esc(t) : 'Écris ton profil plus bas…'}</p>
    <p class="lbl">Complète ton profil</p><ul class="pfck">${item('perf', 'Expérience (j’ai…)')}${item('pret', 'L’été dernier')}${item('fut', 'Cet été (-rai, -ras…)')}${item('se', 'Je sais…')}${item('con', 'Je connais…')}${item('len', `Environ 50 mots (${words(t).length})`)}</ul></div></div>`;
}
function wirePhone() {
  const el = $id('pscreen');
  el.querySelectorAll('.jcard').forEach(c => c.addEventListener('click', e => {
    if (e.target.closest('[data-more]')) { APP.detail = e.target.closest('[data-more]').dataset.more; renderPhone(); return; }
    if (APP.onTapJob) APP.onTapJob(c.dataset.job, c); else { APP.detail = c.dataset.job; renderPhone(); }
  }));
  el.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { APP.detail = null; renderPhone(); }));
  el.querySelectorAll('[data-apply]').forEach(b => b.addEventListener('click', () => APP.onApply && APP.onApply(b.dataset.apply)));
  el.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => playApplicant(b.dataset.play)));
}
function banner(title, text, ms = 6000) {
  const b = $id('pbanner'); b.innerHTML = `<span class="alogo">jobine</span><div><b>${esc(title)}</b><p>${esc(text)}</p></div>`; b.hidden = false; b.classList.remove('out'); void b.offsetWidth; b.classList.add('in');
  try { SFX.play('star'); } catch (e) {}
  clearTimeout(banner.t); if (ms) banner.t = setTimeout(() => { b.classList.add('out'); setTimeout(() => { b.hidden = true; }, 400); }, ms);
}
/* the talking hook from g_head: animate the interviewer's mouth and the voice message being played */
function onSpeak(who, on) {
  if (who.boss) { APP.bossTalking = on; const f = document.querySelector('#pscreen .cface'); if (f) f.classList.toggle('talking', on); }
  if (who.applicant) { APP.playing = on ? who.applicant : null; document.querySelectorAll(`[data-a="${who.applicant}"]`).forEach(n => n.classList.toggle('playing', on)); }
}
const applicantVoice = a => ({ name: `${a.name} (message)`, pitch: a.pitch, rate: a.rate, applicant: a.id });
function playApplicant(id) { const a = APPLICANTS.find(x => x.id === id); if (!a) return; session && session.stats.replays++; if (APP.open.audios && APP.tab !== 'audios') setTab('audios'); talk(a.note, applicantVoice(a), { replay: true }); }

/* ============ 6 · PANELS ============ */
const MISSIONS = [['ofertas', 'Les offres'], ['candidatos', 'Les candidats'], ['entrevista', 'L’entrevue'], ['perfil', 'Ton profil']];
function renderMissions(cur) { $id('missionList').innerHTML = MISSIONS.map(([id, t]) => { const m = session.missions.find(x => x.id === id); return `<li class="${m ? 'done' : id === cur ? 'cur' : ''}"><span>${esc(t)}</span><span class="stars">${m ? starStr(m.stars) : ''}</span></li>`; }).join(''); }
function finishMission(id, stars) { stars = Math.max(1, Math.min(3, stars)); session.missions.push({ id, title: MISSIONS.find(m => m[0] === id)[1], stars }); renderMissions(); try { SFX.play('mission'); } catch (e) {} }
const SOL = {};
function renderSolicitud() {
  const el = $id('solicitud'); if (!SOL.job) { el.innerHTML = '<p class="keyhelp">After you choose a job, your application appears here.</p>'; return; }
  const j = JOB(SOL.job), row = (k, label) => `<div class="orow ${SOL[k] ? 'ok' : ''}"><span>${label}</span><b>${SOL[k] ? '✓' : '—'}</b></div>`;
  el.innerHTML = `<p class="otitle">${iconSVG(j.id, 22)} ${esc(j.title)} · ${esc(j.company)}</p>${row('q1', 'Expérience (passé composé)')}${row('q2', 'Je sais… / Je connais…')}${row('q3', 'L’été dernier (passé composé)')}${row('q4', 'Cet été (futur simple)')}${row('perfil', 'Profil')}`;
}
const VOCAB = ['une offre d’emploi', 'un poste', 'les exigences', 'l’horaire', 'le salaire', 'un quart de travail', 'les pourboires', 'l’expérience', 'un brevet', 'une entrevue', 'postuler', 'embaucher', 'le patron, la patronne', 'économiser', 'une jobine'];
function renderVocab() { $id('vocabList').innerHTML = VOCAB.map(w => `<li class="wb"><button type="button" class="aplay small" data-w="${esc(w)}">▶</button><span>${esc(w)}</span></li>`).join(''); $id('vocabList').querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => talk([b.dataset.w], CAST.app, { replay: true }))); }
const found = new Set();
function renderGems() { $id('gemCount').textContent = `${found.size}/6`; $id('gemList').innerHTML = GEMS.map(g => `<li class="${found.has(g.id) ? 'on' : ''}">${found.has(g.id) ? '✦' : '·'} ${found.has(g.id) ? esc(g.t) : '???'}</li>`).join(''); document.querySelectorAll('.scene .gem').forEach(n => n.classList.toggle('found', found.has(n.dataset.gem))); }
function openGem(id) { const g = GEMS.find(x => x.id === id); if (!g) return; found.add(id); renderGems(); $id('gemEs').textContent = g.es; $id('gemEn').textContent = g.en; $id('gemCard').hidden = false; talk([g.es], CAST.ines); try { SFX.play('star'); } catch (e) {} }

/* drag-or-click helper: items move into zones; returns nothing, calls onDrop(itemId, zoneEl|null) */
function dragify(root, itemSel, zoneSel, onDrop, onPick) {
  root.querySelectorAll(itemSel).forEach(el => { el.addEventListener('click', e => { if (e.detail === 0 && !e.target.closest('button.aplay')) onPick(el.dataset.id); }); if (el.tagName !== 'BUTTON') el.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); onPick(el.dataset.id); } }); });
  root.querySelectorAll(itemSel).forEach(el => el.addEventListener('pointerdown', e => {
    if (e.button > 0 || e.target.closest('[data-noDrag],button.aplay,button.cplay')) return;
    e.preventDefault(); const x0 = e.clientX, y0 = e.clientY, r0 = el.getBoundingClientRect(); let ghost = null, over = null, lastY = y0, raf = 0;
    const edge = () => { const v = window.innerHeight, d = lastY < 70 ? -14 : lastY > v - 70 ? 14 : 0; if (d) window.scrollBy(0, d); if (ghost) raf = requestAnimationFrame(edge); };
    const zoneAt = (x, y) => { const t = document.elementFromPoint(x, y); return t && t.closest(zoneSel); };
    const mv = ev => {
      lastY = ev.clientY;
      if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!ghost) { ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r0.width + 'px'; document.body.appendChild(ghost); el.classList.add('dragging'); raf = requestAnimationFrame(edge); }
      ghost.style.left = (ev.clientX - (x0 - r0.left)) + 'px'; ghost.style.top = (ev.clientY - (y0 - r0.top)) + 'px';
      const z = zoneAt(ev.clientX, ev.clientY); if (z !== over) { over && over.classList.remove('over'); over = z; over && over.classList.add('over'); }
    };
    const up = ev => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (!ghost) { onPick(el.dataset.id); return; }
      cancelAnimationFrame(raf); ghost.remove(); ghost = null; el.classList.remove('dragging'); over && over.classList.remove('over');
      onDrop(el.dataset.id, zoneAt(ev.clientX, ev.clientY));
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }));
}

/* ============ 7 · THE DAY ============ */
async function startGame() {
  session = newSession(); found.clear(); Object.keys(SOL).forEach(k => delete SOL[k]); clearFb(); ia(''); hideGo();
  $id('summary').hidden = true; $id('summary').innerHTML = '';
  Object.assign(APP, { open: { ofertas: true, audios: false, llamada: false, perfil: false }, detail: null, quiz: null, onTapJob: null, onApply: null, applicants: [], call: null, profile: '', profileJob: null, profileCheck: {} });
  setTab('ofertas'); renderMissions('ofertas'); renderGems(); renderSolicitud();
  await talk(['Salut ! C’est Inès, ta coloc.', 'On est sur notre balcon, sur le Plateau. Tu vois la croix du mont Royal, là-bas ?', 'Cet été, tu restes à Montréal, et il te faut un emploi d’été.', 'Regarde ton cell : c’est Jobine, une appli pour trouver une jobine. On va voir les offres !'], CAST.ines);
  await missionOfertas();
  await missionCandidatos();
  await missionEntrevista();
  await missionPerfil();
  endSession();
}

/* ---- 1 · read the postings: the app asks, you tap the posting ---- */
async function missionOfertas() {
  renderMissions('ofertas'); clearFb(); ia('');
  setTask('Read the six job postings on the phone. The app will ask five questions out loud: <b>tap the posting</b> that answers each one. Press ⟲ Répéter to hear a question again.', 'Les offres');
  setHelp(lvl => ['Each posting lists its exigences (requirements) and its horaire (hours). The answer is always in the posting.', '“Il faut savoir…” = you need to know how to…; “avoir travaillé avec…” = to have worked with…'][Math.min(lvl, 1)]);
  const jobs = shuffle(JOBS).slice(0, 5), qs = jobs.map(j => ({ job: j.id, q: pick(j.q) }));
  APP.quiz = { done: new Set() }; setTab('ofertas'); let misses = 0;
  await talk(['Bonjour, ici Jobine. Je vais te poser des questions sur les offres. Touche la bonne offre.'], CAST.app);
  for (const [n, q] of qs.entries()) {
    window.__quiz = q;
    setTask(`Read the postings on the phone and <b>tap the one that answers the question</b>. <span class="cnt">${n + 1}/5</span>`, 'Les offres');
    const asked = talk([q.q], CAST.app);
    await new Promise(resolve => {
      APP.onTapJob = async (id, card) => {
        if (id === q.job) {
          APP.onTapJob = null; APP.quiz.done.add(id); card.classList.add('got', 'pulse'); fb('ok', 'Oui !', `${JOB(id).title} · ${JOB(id).company}`); await asked; await wait(500); resolve();
        } else {
          misses++; card.classList.remove('nope'); void card.offsetWidth; card.classList.add('nope'); try { SFX.play('wrong'); } catch (e) {}
          fb('warn', 'Non…', 'Not that one. Listen again and read the exigences.'); talk([q.q], CAST.app, { replay: true });
        }
      };
    });
  }
  APP.onTapJob = null; window.__quiz = null; session.stats.misses += misses; session.details.ofertas = misses;
  finishMission('ofertas', misses <= 1 ? 3 : misses <= 3 ? 2 : 1);
  await talk([misses <= 1 ? 'Très bien ! Tu as lu les offres avec beaucoup d’attention.' : 'Bien ! Maintenant, tu connais toutes les offres.'], CAST.app);
}

/* ---- 2 · match the applicants to the jobs, then sé / conozco ---- */
async function missionCandidatos() {
  renderMissions('candidatos'); clearFb(); ia('');
  APP.applicants = shuffle(APPLICANTS).slice(0, 4);
  banner('4 nouveaux messages vocaux', 'Des candidats pour les offres d’été');
  setTab('audios', true);
  await talk(['Regarde ! Tu as quatre nouveaux messages vocaux. Ce sont des gens qui cherchent un emploi.', 'Écoute chaque personne et décide : quel emploi est parfait pour elle ? Attention : il y a six offres et seulement quatre candidats.'], CAST.app);
  const checks = await matchBoard();
  const errors = await scSort();
  session.details.match = checks; session.details.sc = errors;
  finishMission('candidatos', checks === 1 && errors <= 1 ? 3 : checks <= 2 && errors <= 3 ? 2 : 1);
}
function matchBoard() {
  const apps = APP.applicants, place = {}, ok = new Set(), bad = new Set(); let sel = null, checks = 0;
  setTask('Listen to each applicant (▶) and <b>drag them onto the job</b> that fits them best, or click an applicant, then a job. Two jobs will stay empty. Then <b>Vérifier</b>.', 'Les candidats');
  setHelp(lvl => ['Listen for what each person has done (j’ai travaillé…), what they know how to do (je sais…) and the places they know (je connais…). Compare with the exigences.', 'Also listen for the hours they can work: le jour, le matin, l’après-midi, le soir, la fin de semaine.'][Math.min(lvl, 1)]);
  return new Promise(resolve => {
    const draw = () => {
      const placed = new Set(Object.values(place));
      ia(`<div class="mboard"><div class="mapps"><h4>Candidats</h4>${apps.filter(a => !Object.values(place).includes(a.id)).map(a => appCard(a)).join('') || '<p class="keyhelp">All placed. Press Vérifier.</p>'}</div>
        <div class="mjobs">${JOBS.map(j => { const a = apps.find(x => place[j.id] === x.id); return `<div class="mjob${a && ok.has(j.id) ? ' good' : ''}${a && bad.has(j.id) ? ' bad' : ''}" data-job="${j.id}">
          <div class="mjt">${iconSVG(j.id, 28)}<div><b>${esc(j.title)}</b><small>${esc(j.company)}</small></div></div><ul>${j.req.map(r => `<li>${esc(r)}</li>`).join('')}</ul><small class="mh">${esc(j.hours)}</small>
          <div class="mslot">${a ? appCard(a, ok.has(j.id)) : '<span class="ph">Glisse ici</span>'}</div></div>`; }).join('')}</div></div>
        <div class="row"><button class="btn primary" type="button" id="checkMatch"${Object.keys(place).length < apps.length ? ' disabled' : ''}>Vérifier</button></div>`);
      const root = $id('ia');
      root.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); playApplicant(b.dataset.play); }));
      root.querySelectorAll('.mjob').forEach(z => z.addEventListener('click', e => { if (sel && !e.target.closest('[data-play]')) drop(sel, z); }));
      dragify(root, '.acard:not(.locked)', '.mjob, .mapps', drop, id => { sel = sel === id ? null : id; root.querySelectorAll('.acard').forEach(c => c.classList.toggle('sel', c.dataset.id === sel)); });
      const cb = $id('checkMatch'); if (cb) cb.addEventListener('click', check);
    };
    const drop = (id, zone) => {
      const from = Object.keys(place).find(k => place[k] === id); if (from && ok.has(from)) return;
      if (!zone || zone.classList.contains('mapps')) { if (from) { delete place[from]; bad.delete(from); } sel = null; draw(); return; }
      const jid = zone.dataset.job; if (ok.has(jid)) return;
      const prev = place[jid]; if (from) delete place[from]; if (prev && from) place[from] = prev;
      place[jid] = id; bad.delete(jid); if (from) bad.delete(from); sel = null; try { SFX.play('soft'); } catch (e) {} draw();
    };
    const check = async () => {
      checks++; bad.clear(); let right = 0;
      Object.entries(place).forEach(([jid, aid]) => { if (APPLICANTS.find(a => a.id === aid).job === jid) { ok.add(jid); right++; } else bad.add(jid); });
      if (right === apps.length) { draw(); $id('checkMatch').disabled = true; fb('ok', 'Parfait !', checks === 1 ? 'Every applicant matched on the first try.' : `All matched after ${checks} tries.`); await wait(900); resolve(checks); return; }
      try { SFX.play('wrong'); } catch (e) {}
      if (checks >= 3) { apps.forEach(a => { Object.keys(place).forEach(k => { if (place[k] === a.id) delete place[k]; }); place[a.job] = a.id; ok.add(a.job); }); bad.clear(); draw(); $id('checkMatch').disabled = true; fb('info', 'Les réponses', 'Here are the right matches. Listen to the messages again if you like.'); await goButton('Suivant →'); hideGo(); resolve(checks); return; }
      fb('warn', `${right}/${apps.length}`, 'The glowing ones are on the wrong job. Green ones are locked in. Listen again and move the others.'); draw();
    };
    window.__match = { place, drop: (aid, jid) => drop(aid, jid ? document.querySelector(`.mjob[data-job="${jid}"]`) : null), apps };
    draw();
  });
}
const appCard = (a, locked) => `<div class="acard${locked ? ' locked' : ''}" data-id="${a.id}" data-a="${a.id}" tabindex="0"><span class="aav">${bustSVG(appStyle(a))}</span><b>${esc(a.name)}</b><button class="aplay small" type="button" data-play="${a.id}" aria-label="Écouter">▶</button></div>`;
function scSort() {
  const items = shuffle([...shuffle(SC_ITEMS.filter(i => i[1] === 's')).slice(0, 4), ...shuffle(SC_ITEMS.filter(i => i[1] === 'c')).slice(0, 4)]).map(([t, k], i) => ({ id: 'i' + i, t, k }));
  const place = {}; let sel = null, errors = 0;
  clearFb();
  setTask('What did the applicants say? Sort each phrase: does it go with <b>Je sais…</b> or <b>Je connais…</b>? Click a phrase, then a box (or drag it). Then <b>Vérifier</b>.', 'Savoir ou connaître ?');
  setHelp(lvl => ['Savoir: knowing how to do something (je sais nager) or knowing a fact (je sais où…, je sais que…).', 'Connaître: being familiar with a place, a thing or a person (je connais Montréal, je connais Marie). It is followed by a noun, never a verb.'][Math.min(lvl, 1)]);
  return new Promise(resolve => {
    const draw = () => {
      const pool = items.filter(o => !place[o.id]);
      ia(`<div class="sortpool">${pool.map(o => `<button type="button" class="wchip${sel === o.id ? ' sel' : ''}" data-id="${o.id}">… ${esc(o.t)}</button>`).join('') || '<span class="keyhelp">All placed. Check your boxes.</span>'}</div>
        <div class="buckets two">${[['s', 'Je sais…'], ['c', 'Je connais…']].map(([k, t]) => `<div class="bucket" data-cat="${k}"><h4>${t}</h4>${items.filter(o => place[o.id] === k).map(o => `<button type="button" class="wchip in" data-id="${o.id}">${esc(o.t)}</button>`).join('')}</div>`).join('')}</div>
        <div class="row"><button class="btn primary" type="button" id="checkSort"${pool.length ? ' disabled' : ''}>Vérifier</button></div>`);
      const root = $id('ia');
      root.querySelectorAll('.bucket .wchip').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); delete place[b.dataset.id]; draw(); }));
      root.querySelectorAll('.bucket').forEach(bk => bk.addEventListener('click', () => { if (!sel) return; place[sel] = bk.dataset.cat; sel = items.find(o => !place[o.id])?.id || null; try { SFX.play('soft'); } catch (e) {} draw(); }));
      dragify(root, '.sortpool .wchip', '.bucket', (id, z) => { if (z) { place[id] = z.dataset.cat; try { SFX.play('soft'); } catch (e) {} } sel = null; draw(); }, id => { sel = id; draw(); });
      const cb = $id('checkSort'); if (cb) cb.addEventListener('click', async () => {
        const wrong = items.filter(o => place[o.id] !== o.k);
        if (!wrong.length) { fb('ok', 'Parfait !', errors ? `All sorted (${errors} moved back).` : 'All sorted, first try!'); ia(''); await talk(items.map(o => `${o.k === 's' ? 'Je sais' : 'Je connais'} ${o.t}.`).slice(0, 4), CAST.app); resolve(errors); return; }
        errors += wrong.length; try { SFX.play('wrong'); } catch (e) {}
        root.querySelectorAll('.bucket .wchip').forEach(b => { if (wrong.some(o => o.id === b.dataset.id)) b.classList.add('bad'); });
        fb('warn', `${items.length - wrong.length}/${items.length}`, 'The glowing phrases are in the wrong box. They will go back so you can try again.');
        await wait(1300); wrong.forEach(o => delete place[o.id]); draw();
      });
    };
    window.__sc = { items, place };
    draw();
  });
}

/* ---- 3 · the video interview, about yourself ---- */
const TU_ADDR = /(?:^| )(et toi|tu)(?= |$)/;
const lc1 = s => s[0].toLowerCase() + s.slice(1);
async function missionEntrevista() {
  renderMissions('entrevista'); clearFb(); ia('');
  await talk(['Maintenant, c’est à toi ! Choisis l’emploi que tu préfères et postule.', 'Ensuite, tu auras une entrevue par appel vidéo.'], CAST.app);
  setTask('Which job do you want? <b>Choose one</b> below, or open a posting on the phone and press <b>Postuler</b>. Any job is fine: the interview is about <b>you</b>.', 'L’entrevue');
  setHelp('Pick the job you’d really like. In the interview, you answer about yourself, so it doesn’t need to match your experience.');
  setTab('ofertas');
  const jid = await new Promise(resolve => {
    APP.onApply = id => resolve(id);
    ia(`<div class="choices jobpick">${JOBS.map(j => `<button class="choice" type="button" data-j="${j.id}">${iconSVG(j.id, 26)} ${esc(j.title)}<small>${esc(j.company)}</small></button>`).join('')}</div>`);
    $id('ia').querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => resolve(b.dataset.j)));
    window.__apply = id => resolve(id);
  });
  APP.onApply = null; APP.detail = null; ia(''); const J = JOB(jid); SOL.job = jid; APP.profileJob = jid; renderSolicitud(); try { SFX.play('correct'); } catch (e) {}
  const boss = { name: `${J.boss.name} (${J.company})`, pitch: J.boss.fem ? 1.06 : .84, rate: .95, boss: true }, E = J.boss.fem ? 'e' : '';
  APP.call = { job: jid, state: 'ringing', caption: '' }; setTab('llamada', true);
  await wait(1800); APP.call.state = 'live'; renderPhone(); const t0 = Date.now();
  const timer = setInterval(() => { const e = $id('ctime'); if (!e || APP.call.state !== 'live') return; const s = Math.floor((Date.now() - t0) / 1000); e.textContent = `● ${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }, 1000);
  await talk([`Bonjour ! Je m’appelle ${J.boss.name}, de ${J.company}. Enchanté${E} de faire votre connaissance.`, `Merci d’avoir postulé pour le poste de ${spoken(J.title)}. On commence ?`], boss);
  const skill = J.req.find(r => /^Savoir/.test(r)) || 'Savoir travailler en équipe', place = J.req.find(r => /connaître/i.test(r));
  const QS = [
    { k: 'q1', q: ['Alors, parlez-moi de vous : avez-vous déjà travaillé ? Qu’est-ce que vous avez fait ?'], follow: 'Et qu’est-ce que vous avez fait ? Par exemple, avez-vous gardé des enfants, aidé à la maison, travaillé dans un magasin ?',
      task: 'Answer about <b>your experience</b>. What have you done? Use the <b>passé composé</b>.', help: ['Passé composé: avoir + participle: j’ai travaillé, j’ai gardé, j’ai aidé, j’ai vendu, j’ai fait.', 'No experience? That’s fine: Je n’ai jamais travaillé, mais j’ai aidé mes parents à…'],
      test: (raw, r) => r.pc.count >= 1, miss: 'Use the passé composé: j’ai travaillé, j’ai gardé, j’ai aidé…' },
    { k: 'q2', q: [`Pour cet emploi, il faut ${lc1(skill)}${place ? ` et ${lc1(place)}` : ''}.`, 'Qu’est-ce que vous savez faire ? Et quels endroits connaissez-vous bien ?'],
      task: 'What do you <b>know how to do</b>, and what <b>places</b> (or people) do you know? Use <b>je sais…</b> and <b>je connais…</b>.', help: ['Je sais + infinitive: je sais nager, je sais cuisiner, je sais parler anglais. Je connais + place or person: je connais Lethbridge, je connais beaucoup de monde.', 'Connaître is never followed by a verb: je sais nager, not je connais nager.'],
      test: (raw, r) => r.sc.saber.length >= 1 && r.sc.conocer.length >= 1 && !r.sc.slips.some(s => s.mix), miss: null,
      followFn: r => !r.sc.saber.length ? 'Et qu’est-ce que vous savez faire ? Savez-vous cuisiner, nager, parler d’autres langues ?' : !r.sc.conocer.length ? 'Et quels endroits connaissez-vous ? Connaissez-vous bien votre ville ?' : 'Pardon ? Qu’est-ce que vous savez faire, et quels endroits connaissez-vous ?' },
    { k: 'q3', q: ['Très bien. Maintenant, parlez-moi de l’été dernier. Qu’est-ce que vous avez fait ?'], follow: 'Et où êtes-vous allé ? Qu’est-ce que vous avez fait d’autre ? Avez-vous travaillé, voyagé ?',
      task: 'Tell the interviewer what you did <b>last summer</b>. Use the <b>passé composé</b> (at least two verbs).', help: ['Passé composé: j’ai travaillé, j’ai visité, j’ai aidé, j’ai appris, j’ai fait. Movement verbs take être: je suis allé(e), je suis parti(e), je suis resté(e).', 'Two sentences is enough: L’été dernier, je suis allé(e) à… et j’ai travaillé…'],
      test: (raw, r) => r.pc.count >= 2, miss: 'Use two or more verbs in the passé composé: j’ai travaillé, je suis allé(e), j’ai fait…' },
    { k: 'q4', q: ['Dernière question : si on vous donne l’emploi, qu’est-ce que vous ferez avec l’argent ? Et qu’est-ce que vous ferez d’autre cet été ?'], follow: 'Et qu’est-ce que vous ferez exactement ? Vous économiserez, vous voyagerez, vous achèterez quelque chose ?',
      task: 'What <b>will</b> you do with the money, and this summer? Use the <b>futur simple</b> (at least two verbs).', help: ['Futur simple: infinitive + -ai: je travaillerai, j’économiserai, j’achèterai, je voyagerai. Irregular: je ferai, j’irai, j’aurai, je serai, je pourrai.', '“Je vais économiser” is correct French, but here use the futur simple: j’économiserai.'],
      test: (raw, r) => r.fut.fut.length >= 2, miss: null,
      followFn: r => r.fut.irA.length ? 'Ah, vous allez… Mais dites-le-moi autrement : qu’est-ce que vous ferez ? Vous économiserez, vous voyagerez ?' : 'Et qu’est-ce que vous ferez exactement ? Vous économiserez, vous voyagerez, vous achèterez quelque chose ?' },
  ];
  let issues = 0;
  for (const Q of QS) {
    clearFb(); setTask(Q.task, 'L’entrevue'); setHelp(lvl => Q.help[Math.min(lvl, Q.help.length - 1)]);
    await talk(Q.q, boss);
    composer({ placeholder: 'Écris ta réponse…' });
    let tries = 0;
    await waitSubmit(async raw => {
      youSaid(raw); session.stats.messages++; logLine('Toi', raw); APP.call.caption = raw; renderPhone();
      const n = norm(ELIDE(raw));
      if (looksEnglish(n)) { fb('warn', 'En français, s’il vous plaît', ''); await talk(['Pardon, pouvez-vous me le dire en français ?'], boss); return false; }
      tries++;
      const r = { pc: analyzePC(raw), sc: analyzeSC(raw), fut: analyzeFuture(raw) };
      const slips = [...r.pc.slips, ...r.sc.slips, ...(Q.k === 'q4' ? r.fut.slips : [])];
      slips.slice(0, 3).forEach(s => fb(s.acc ? 'warn' : 'err', `<span class="fix"><s>${esc(s.wrote)}</s> → ${esc(s.fix)}</span>`, s.note || ''));
      if (Q.k === 'q4' && r.fut.irA.length && r.fut.fut.length < 2) fb('info', 'Futur proche', `“${esc(r.fut.irA[0])}” is correct, but here use the futur simple: j’économiserai, je voyagerai…`);
      accentTips(raw);
      if (TU_ADDR.test(n)) fb('info', 'Vous', 'In an interview, use vous: et vous ? Pouvez-vous… ?');
      const met = Q.test(raw, r), short = words(raw).length < 4;
      if (met && !short) {
        fb('ok', { q1: `Passé composé ✓ ${esc(r.pc.forms.slice(0, 2).map(f => f.text).join(', '))}`, q2: `Je sais ✓ · Je connais ✓`, q3: `Passé composé ✓ ${r.pc.count}`, q4: `Futur ✓ ${esc(r.fut.fut.slice(0, 3).map(f => f.w).join(', '))}` }[Q.k], '');
        issues += (tries > 1 ? 1 : 0) + (slips.filter(s => !s.acc).length ? 1 : 0); SOL[Q.k] = true; renderSolicitud(); session.writing.push({ scene: `Entrevue (${J.title})`, text: raw });
        ia(''); await talk([pick(['Très bien !', 'C’est intéressant !', 'Parfait.', 'Excellent !', 'Ah, très bien. Ça nous sera très utile.'])], boss); return raw;
      }
      if (short) fb('warn', 'Plus de détails', 'Say a little more: one or two full sentences.');
      else if (Q.miss) fb('warn', 'Presque', Q.miss);
      else if (Q.k === 'q4') fb('warn', 'Presque', 'Use two or more verbs in the futur simple: j’économiserai, je voyagerai, je ferai…');
      else { if (!r.sc.saber.length) fb('warn', 'Je sais…', 'Say what you know how to do: je sais + infinitive.'); if (!r.sc.conocer.length) fb('warn', 'Je connais…', 'Say a place or person you know: je connais…'); }
      if (tries >= 3) { issues += 2; session.writing.push({ scene: `Entrevue (${J.title})`, text: raw }); ia(''); await talk(['D’accord, merci. Continuons.'], boss); return raw; }
      await talk([short ? 'Pouvez-vous me donner plus de détails ?' : Q.followFn ? Q.followFn(r) : Q.follow], boss);
      return false;
    });
  }
  await talk(['Excellent ! Merci beaucoup pour votre temps.', 'Maintenant, complétez votre profil dans l’appli, s’il vous plaît. Nous vous écrirons bientôt ! Au revoir.'], boss);
  clearInterval(timer); APP.call.state = 'ended'; APP.call.caption = ''; renderPhone();
  session.details.interview = { job: jid, issues };
  finishMission('entrevista', issues <= 1 ? 3 : issues <= 3 ? 2 : 1);
}

/* ---- 4 · your profile ("À propos de moi"), shown live on the phone ---- */
function profileCheck(raw) {
  const p = analyzePC(raw), f = analyzeFuture(raw), sc = analyzeSC(raw), n = norm(ELIDE(raw));
  return { perf: p.count >= 3, pret: /(?:^| )(ete|annee|semaine|mois|hiver) (dernier|derniere|passe|passee)(?= |$)/.test(n), fut: f.fut.length >= 2, se: sc.saber.length >= 1, con: sc.conocer.length >= 1, len: words(raw).length >= 45, _: { p, f, sc } };
}
async function missionPerfil() {
  renderMissions('perfil'); clearFb(); ia(''); setTab('perfil', true);
  await talk(['Dernière étape : écris la section « À propos de moi » de ton profil. Les employeurs vont la lire.'], CAST.app);
  setTask(`Write the <b>“À propos de moi”</b> for your profile (about <b>50 words</b>). It appears live on the phone.
    <ul class="checklist"><li>What you <b>have done</b>, and what you <b>did last summer</b> (<i>L’été dernier…</i>): three or more verbs in the passé composé</li><li>What you <b>will do</b> this summer: two or more in the futur simple</li><li>What you know: <b>je sais…</b> and <b>je connais…</b></li></ul>`, 'Ton profil');
  setHelp(lvl => ['Start like this: Je m’appelle… J’ai… ans. J’ai travaillé… et j’ai…', 'Reuse what you said in the interview: experience, je sais / je connais, last summer, this summer.'][Math.min(lvl, 1)]);
  composer({ multiline: true, rows: 7, placeholder: 'Je m’appelle… J’ai travaillé…' });
  const inp = $id('inp'); let deb = 0;
  inp.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(() => { APP.profile = inp.value; APP.profileCheck = profileCheck(inp.value); if (APP.tab === 'perfil') { const t = document.querySelector('#pscreen .pftext'), ck = document.querySelector('#pscreen .pfck'); if (t && ck) { t.textContent = inp.value || 'Écris ton profil plus bas…'; t.classList.toggle('empty', !inp.value); ck.outerHTML = perfilHTML().match(/<ul class="pfck">[\s\S]*?<\/ul>/)[0]; } else renderPhone(); } }, 250); });
  let tries = 0;
  await waitSubmit(async raw => {
    youSaid(raw); session.stats.messages++; logLine('Toi', raw);
    const n = norm(ELIDE(raw)); if (looksEnglish(n)) { fb('warn', 'En français, s’il te plaît', ''); return false; }
    tries++; APP.profile = raw; const c = profileCheck(raw); APP.profileCheck = c; renderPhone();
    const slips = [...c._.p.slips, ...c._.sc.slips, ...c._.f.slips], hard = slips.filter(s => !s.acc);
    slips.slice(0, 4).forEach(s => fb(s.acc ? 'warn' : 'err', `<span class="fix"><s>${esc(s.wrote)}</s> → ${esc(s.fix)}</span>`, s.note || ''));
    accentTips(raw);
    fb(c.perf ? 'ok' : 'warn', `Passé composé : ${c._.p.count}`, c.perf ? '✓' : 'Three or more: j’ai travaillé, je suis allé(e)…');
    fb(c.pret ? 'ok' : 'warn', 'L’été dernier', c.pret ? '✓' : 'Say what you did last summer: L’été dernier, j’ai…');
    fb(c.fut ? 'ok' : 'warn', `Futur simple : ${c._.f.fut.length}`, c.fut ? '✓' : 'Two or more: je travaillerai, j’économiserai…');
    fb(c.se && c.con ? 'ok' : 'warn', 'Je sais · Je connais', c.se && c.con ? '✓' : !c.se ? 'Add je sais + infinitive.' : 'Add je connais + a place or person.');
    if (!c.len) fb('warn', 'Encore un peu', `A little longer (${words(raw).length} words).`);
    const met = c.perf && c.pret && c.fut && c.se && c.con && c.len && !c._.sc.slips.some(s => s.mix);
    if (met || tries >= 3) {
      session.writing.push({ scene: 'À propos de moi', text: raw }); session.details.profile = { met, slips: hard.length }; SOL.perfil = true; renderSolicitud();
      finishMission('perfil', met ? (hard.length <= 1 ? 3 : 2) : 1); ia('');
      return raw;
    }
    return false;
  });
  const J = JOB(APP.profileJob);
  await wait(900);
  banner(J.company, `Félicitations ! Nous voulons vous embaucher comme ${J.title.toLowerCase()}. Vous commencez lundi ?`, 0);
  try { SFX.celebrate(0); } catch (e) {}
  await talk([`Regarde ton cell ! Tu as eu l’emploi de ${spoken(J.title)} chez ${J.company} ! Félicitations !`, 'Il faut fêter ça : je vais chercher des bagels chauds, et on mange sur le balcon !'], CAST.ines);
}

/* ============ 8 · END OF SESSION ============ */
function endSession() {
  stopSpeech(); hideGo();
  const mins = Math.max(1, Math.round((Date.now() - session.started) / 60000)), total = session.missions.reduce((a, m) => a + m.stars, 0), D = session.details;
  const J = SOL.job ? JOB(SOL.job) : null;
  const badges = [
    ['Secrets de Montréal', 'Found all six secrets of Montréal', found.size >= 6],
    ['Lecture attentive', 'Answered every posting question without a wrong tap', D.ofertas === 0],
    ['Bonne oreille', 'Matched all four applicants on the first check', D.match === 1],
    ['Embauché·e !', 'Interview with every answer right the first time', D.interview && D.interview.issues === 0],
  ];
  const el = $id('summary');
  el.innerHTML = `
    <div><p class="eyebrow">Fin de la journée · Montréal</p><h2>Bravo, tu as une jobine !</h2></div>
    <div class="stats">
      <div class="stat"><div class="v">${total}/12</div><div class="k">Étoiles</div></div>
      <div class="stat"><div class="v">${J ? esc(J.title.split(' / ')[0].split(' ')[0]) : '—'}</div><div class="k">Ton emploi</div></div>
      <div class="stat"><div class="v">${found.size}/6</div><div class="k">Secrets de Montréal</div></div>
      <div class="stat"><div class="v">${mins}</div><div class="k">Minutes</div></div>
    </div>
    <div class="mrows">${session.missions.map(m => `<div class="mrow"><span>${esc(m.title)}</span><span class="stars">${starStr(m.stars)}</span></div>`).join('')}</div>
    <div class="badges">${badges.map(([t, d, on]) => `<span class="badge${on ? '' : ' off'}" title="${esc(d)}">★ ${esc(t)}</span>`).join('')}</div>
    <div><h3 class="lbl">Ce que tu as écrit</h3><ol class="transcript" style="margin-top:8px">${session.writing.map(w => `<li><b>${esc(w.scene)}:</b> ${esc(w.text)}</li>`).join('')}</ol></div>
    <p class="outcomes">${session.textShown ? 'Text was turned on during this session' + (session.textReason === 'novoice' ? ' (no French voice on this computer).' : session.textReason === 'accommodation' ? ' (accommodation link).' : '.') + ' · ' : 'Played audio-only (postings and sorting phrases are always written). · '}${J ? `Job chosen: ${esc(J.title)} (${esc(J.company)}). ` : ''}French 30-3Y practice: looking for a summer job (postings, applicants, an interview in vous, a profile) · passé composé with avoir and être · futur simple · savoir vs. connaître.</p>
    <div class="row"><button class="btn primary" type="button" id="againBtn" data-again>Rejouer</button><a class="btn ghost" href="../index.html#30">← Les jeux</a></div>`;
  el.hidden = false;
  try { SFX.celebrate(0); } catch (e) {}
  try { if (window.GVJetons) GVJetons.award('le-job-dete', total / 12); } catch (e) {}
  $id('againBtn').addEventListener('click', () => { el.hidden = true; $id('pbanner').hidden = true; window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); startGame(); });
  el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  setTask('That’s the end of the day. Your summary is below.', 'Fin'); ia('');
}

/* ============ 9 · BOOT ============ */
function syncSpeed() { document.querySelectorAll('[data-speed]').forEach(b => b.classList.toggle('on', b.dataset.speed === SETTINGS.speed)); }
function wireUI() {
  $id('introFace').innerHTML = bustSVG(INES);
  $id('sceneHost').innerHTML = sceneSVG();
  document.querySelectorAll('.scene .gem').forEach(g => { g.addEventListener('click', () => openGem(g.dataset.gem)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGem(g.dataset.gem); } }); });
  document.querySelectorAll('#ptabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $id('startBtn').addEventListener('click', () => { $id('intro').hidden = true; try { SFX.play('whoosh', { force: true }); } catch (e) {} startGame(); });
  $id('testVoice').addEventListener('click', () => talk(['Salut ! Bienvenue à Montréal.'], CAST.ines, { replay: true }));
  $id('replay').addEventListener('click', replay);
  $id('helpBtn').addEventListener('click', onHelp);
  $id('gemClose').addEventListener('click', () => $id('gemCard').hidden = true);
  document.querySelectorAll('[data-speed]').forEach(b => b.addEventListener('click', () => { SETTINGS.speed = b.dataset.speed; saveSettings(); syncSpeed(); }));
  $id('slow').addEventListener('click', () => { if (!lastSpoken) return; const sp = SETTINGS.speed; SETTINGS.speed = 'lento'; session && session.stats.slow++; talk(lastSpoken.lines, lastSpoken.who, { replay: true }).then(() => { SETTINGS.speed = sp; }); });
  syncSpeed();
  $id('settingsBtn').addEventListener('click', () => { const d = $id('settingsDlg'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); });
  $id('closeSettings').addEventListener('click', () => { const d = $id('settingsDlg'); if (d.close) d.close(); else d.removeAttribute('open'); });
  $id('optText').addEventListener('change', e => setText(e.target.checked, 'student'));
  $id('voiceSel').addEventListener('change', e => { SETTINGS.voice = e.target.value; saveSettings(); loadVoices(); talk(['Voici ma voix.'], CAST.ines, { replay: true }); });
  const setMute = m => { try { SFX.setMuted(m); } catch (e) {} $id('sfxOn').checked = !m; $id('optSfx').checked = !m; };
  try { setMute(SFX.muted()); } catch (e) {}
  $id('sfxOn').addEventListener('change', e => setMute(!e.target.checked));
  $id('optSfx').addEventListener('change', e => setMute(!e.target.checked));
  document.querySelectorAll('.libtabs button').forEach(b => b.addEventListener('click', () => { document.querySelectorAll('.libtabs button').forEach(x => x.classList.toggle('on', x === b)); document.querySelectorAll('.libpane').forEach(p => p.hidden = p.id !== b.dataset.pane); }));
  document.addEventListener('keydown', e => { if (e.key === 'r' && e.altKey) replay(); });
  initVoices();
  session = newSession();
  if (ACCOMMODATION) setText(true, 'accommodation');
  renderMissions(); renderGems(); renderVocab(); renderSolicitud(); setTab('ofertas'); phoneClock(); setInterval(phoneClock, 5000);
}
wireUI();
window.__jobine = { get session() { return session; }, APP, SOL, JOBS, APPLICANTS, analyzePC, analyzeSC, analyzeFuture, profileCheck, startGame, setText, endSession, setTab, openGem };
