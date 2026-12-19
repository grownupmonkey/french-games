/* ============ 3 · TEXT ANALYSIS (French): futur simple, passé composé, savoir / connaître ============ */
const ELIDE = s => s.replace(/[’']/g, ' ');           // j'ai -> j ai, n'ai -> n ai
const toks = raw => words(ELIDE(raw));

/* ---- futur simple ---- */
const FUT_ER = 'travailler aider garder gagner économiser voyager visiter jouer nager étudier commencer continuer passer rester rentrer retourner cuisiner préparer parler chercher trouver donner utiliser rencontrer profiter partager marcher danser chanter regarder écouter manger inviter organiser dépenser épargner améliorer pratiquer enseigner montrer expliquer occuper amuser reposer baigner camper aimer adorer habiter louer porter apporter laver ranger acheter lever promener appeler jeter essayer payer nettoyer employer envoyer surveiller accueillir_ servir_ conduire_ arriver entrer tomber monter descendre demander penser répondre_ terminer décider emprunter sauver vendre_ cuisiner'.split(' ').filter(v => !/_$/.test(v));
const FUT_IR = 'finir choisir réussir partir sortir dormir servir offrir ouvrir découvrir courir_ grandir remplir'.split(' ').filter(v => !/_$/.test(v));
const FUT_RE = 'apprendre prendre comprendre vendre attendre répondre lire écrire mettre boire suivre vivre conduire dire rire sourire perdre entendre descendre construire'.split(' ');
const FUT_IRR = { être: 'ser', avoir: 'aur', aller: 'ir', faire: 'fer', pouvoir: 'pourr', vouloir: 'voudr', venir: 'viendr', revenir: 'reviendr', devenir: 'deviendr', voir: 'verr', devoir: 'devr', savoir: 'saur', envoyer: 'enverr', courir: 'courr', recevoir: 'recevr', tenir: 'tiendr', obtenir: 'obtiendr', falloir: 'faudr', acheter: 'achèter', lever: 'lèver', promener: 'promèner', appeler: 'appeller', jeter: 'jetter', nettoyer: 'nettoier', employer: 'emploier', accueillir: 'accueiller', mourir: 'mourr' };
const FUT_END = ['ai', 'as', 'a', 'ons', 'ez', 'ont'];
const FUT = new Map(), FUT_SLIP = new Map();
(function buildFuture() {
  const add = (m, f, v) => { const k = keyOf(f); if (!m.has(k)) m.set(k, Object.assign({ form: f }, v)); };
  const stems = [];
  FUT_ER.forEach(inf => { if (!FUT_IRR[inf]) stems.push([inf, inf]); });
  FUT_IR.forEach(inf => stems.push([inf, inf]));
  FUT_RE.forEach(inf => stems.push([inf, inf.slice(0, -1)]));
  Object.entries(FUT_IRR).forEach(([inf, st]) => stems.push([inf, st]));
  ['payer', 'essayer'].forEach(inf => stems.push([inf, inf.replace('yer', 'ier')]));
  stems.forEach(([inf, st]) => FUT_END.forEach(e => add(FUT, st + e, { inf })));
  /* common slips: the infinitive of an irregular verb + ending, or -re verbs keeping their e */
  const slip = (bad, inf, good) => FUT_END.forEach(e => { if (!FUT.has(keyOf(bad + e))) add(FUT_SLIP, bad + e, { inf, fix: good + e }); });
  [['aller', 'ir'], ['faire', 'fer'], ['fair', 'fer'], ['être', 'ser'], ['etre', 'ser'], ['avoir', 'aur'], ['pouvoir', 'pourr'], ['pouvr', 'pourr'], ['vouloir', 'voudr'], ['venir', 'viendr'], ['venr', 'viendr'], ['voir', 'verr'], ['devoir', 'devr'], ['savoir', 'saur'], ['envoyer', 'enverr']]
    .forEach(([bad, st]) => slip(bad, bad, st));
  FUT_RE.forEach(inf => slip(inf, inf, inf.slice(0, -1)));
})();
const ALLER_INF = /(?:^| )(vais|vas|va|allons|allez|vont) ([a-z]+(?:er|ir|re|oir))(?= |$)/g;
const NOT_FUT = new Set(['vrai', 'sera_', 'ira_', 'opera', 'extra', 'patrons', 'citrons', 'environs', 'marrons', 'front', 'bras', 'gras', 'draps', 'aura_']);
function analyzeFuture(raw) {
  const r = { fut: [], slips: [], irA: [] };
  toks(raw).forEach(w => {
    const k = keyOf(w);
    if (NOT_FUT.has(k)) return;
    if (FUT_SLIP.has(k) && !FUT.has(k)) { const s = FUT_SLIP.get(k); r.slips.push({ wrote: w, fix: s.fix, note: 'Futur simple: irregular stem' }); r.fut.push({ w, inf: s.inf }); return; }
    const f = FUT.get(k); if (f) r.fut.push({ w, inf: f.inf });
  });
  let m; ALLER_INF.lastIndex = 0; const n = norm(ELIDE(raw)); while ((m = ALLER_INF.exec(n))) r.irA.push(m[0].trim());
  r.verbs = [...new Set(r.fut.map(f => f.inf))];
  return r;
}

/* ---- passé composé: avoir / être + participle ---- */
const AUX_AVOIR = { ai: 'je', as: 'tu', a: 'il', avons: 'nous', avez: 'vous', ont: 'ils' };
const AUX_ETRE = { suis: 'je', es: 'tu', est: 'il', sommes: 'nous', etes: 'vous', sont: 'ils' };
const IRR_PART = new Set('fait ete eu pris appris compris mis vu lu bu dit ecrit ouvert offert decouvert venu devenu revenu ne mort su pu voulu du recu connu couru vecu suivi conduit construit tenu obtenu plu ri souri peint'.split(' '));
const PART_SLIP = { faise: 'fait', faite_: 'fait', fairé: 'fait', faisi: 'fait', prendu: 'pris', apprendu: 'appris', comprendu: 'compris', mettu: 'mis', mettre_: 'mis', voyé: 'vu', voi: 'vu', lisé: 'lu', lit_: 'lu', buvé: 'bu', boivé: 'bu', disé: 'dit', écrivé: 'écrit', ecrive: 'écrit', ouvri: 'ouvert', ouvré: 'ouvert', offri: 'offert', venit: 'venu', veni: 'venu', avé: 'eu', avu: 'eu', êtré: 'été', savé: 'su', pouvé: 'pu', voulé: 'voulu', recevé: 'reçu', connaissé: 'connu', courri: 'couru', vivé: 'vécu', suivé: 'suivi', conduisé: 'conduit' };
const ETRE_VERBS = new Set('alle venu revenu devenu arrive parti sorti entre rentre retourne reste tombe monte descendu ne mort passe_'.split(' '));
const ADV_MID = new Set(['jamais', 'deja', 'souvent', 'beaucoup', 'toujours', 'bien', 'aussi', 'pas', 'rien', 'vraiment', 'enfin', 'surtout', 'meme', 'un', 'peu', 'tellement', 'trop', 'mal', 'encore']);
const NOT_PART = new Set(['une', 'des', 'les', 'mes', 'tes', 'ses', 'ces', 'douze', 'onze', 'treize', 'quatorze', 'quinze', 'seize', 'envie', 'hate', 'chance', 'confiance', 'plus', 'cafe', 'the', 'idee', 'equipe', 'pres', 'tres', 'apres', 'parce', 'assez', 'chez', 'nez', 'cote', 'beaute', 'societe', 'universite', 'liberte', 'musee', 'lycee', 'clef', 'pied', 'premier', 'dernier', 'ami', 'parmi', 'midi', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'aussi', 'ici', 'merci', 'voici', 'ceci', 'souci', 'tissu', 'menu', 'jus', 'vendu_']);
const baseP = p => { p = p.replace(/s$/, ''); if (/ee$/.test(p)) p = p.slice(0, -1); return p; };
const isPartK = k => IRR_PART.has(k) || PART_SLIP[k] || (/^[a-z]+(e|es|ee|ees|i|is|ie|ies|u|us|ue|ues)$/.test(k) && k.length > 2 && !NOT_PART.has(k));
function analyzePC(raw) {
  const T = toks(raw), K = T.map(keyOf), r = { forms: [], slips: [], parts: new Set() };
  K.forEach((k, i) => {
    const av = AUX_AVOIR[k] !== undefined, et = AUX_ETRE[k] !== undefined;
    if (!av && !et) return;
    if (k === 'a' && (K[i - 1] === undefined || /^(et|ou|de|la|le)$/.test(K[i - 1]))) return;   // "à" typed without its accent, mostly
    let j = i + 1; while (K[j] && ADV_MID.has(K[j]) && j < i + 4) j++;
    const nx = K[j], w = T[j]; if (!nx) return;
    const slipKey = Object.keys(PART_SLIP).find(s => keyOf(s.replace(/_$/, '')) === nx && !/_$/.test(s));
    const pk = slipKey ? keyOf(PART_SLIP[slipKey]) : nx;
    if (!isPartK(nx) && !slipKey) return;
    const bp = baseP(pk);
    if (et && !ETRE_VERBS.has(bp) && !ETRE_VERBS.has(bp.replace(/e$/, ''))) {
      /* être + a participle that takes avoir (je suis travaillé): a classic slip; "je suis content" is not a participle here */
      if (/(e|ee|es)$/.test(nx) && /^(travaill|aid|gard|gagn|jou|nag|cuisin|prepar|parl|visit|aim|ador|mang|achet|regard|ecout|vend|fini|choisi)/.test(nx)) {
        const aux = { suis: 'ai', es: 'as', est: 'a', sommes: 'avons', etes: 'avez', sont: 'ont' }[k];
        r.slips.push({ wrote: `${T[i]} ${w}`, fix: `${aux} ${w.replace(/ée?s?$/, 'é')}`, note: 'Most verbs take avoir in the passé composé: j’ai travaillé.' });
        r.forms.push({ text: `${T[i]} ${w}` }); r.parts.add(pk);
      }
      return;
    }
    if (av && (ETRE_VERBS.has(bp) || ETRE_VERBS.has(bp.replace(/e$/, '')))) {
      const aux = { ai: 'suis', as: 'es', a: 'est', avons: 'sommes', avez: 'êtes', ont: 'sont' }[k];
      r.slips.push({ wrote: `${T[i]} ${w}`, fix: `${aux} ${w}`, note: 'Verbs of movement (aller, venir, partir, arriver, rester…) take être: je suis allé(e).' });
    }
    if (slipKey) r.slips.push({ wrote: w, fix: PART_SLIP[slipKey], note: 'Irregular participle' });
    else if (av && w === stripMarks(w) && /^[a-z]{3,}e$/.test(nx) && !IRR_PART.has(nx) && !NOT_PART.has(nx) && !/(ie|ue)$/.test(nx)) {
      r.slips.push({ wrote: w, fix: w.replace(/e$/, 'é'), note: 'The participle of an -er verb ends in -é: j’ai travaillé.', acc: true });
    }
    r.forms.push({ text: `${T[i]} ${w}` }); r.parts.add(pk);
  });
  r.count = r.forms.length; r.distinct = r.parts.size;
  return r;
}

/* ---- savoir vs connaître (je sais nager / je connais Montréal) ---- */
const SAVOIR = { sais: 'je', sait: 'il', savons: 'nous', savez: 'vous', savent: 'ils' };
const CONNAITRE = { connais: 'je', connait: 'il', connaissons: 'nous', connaissez: 'vous', connaissent: 'ils' };
const SC_SLIP = { sai: 'sais', conais: 'connais', connai: 'connais', conait: 'connaît', conaissez: 'connaissez' };
const ADV_SC = new Set(['tres', 'bien', 'aussi', 'vraiment', 'deja', 'assez', 'beaucoup', 'pas', 'un', 'peu', 'mieux', 'meme', 'encore', 'super']);
const SAV_NEXT = /^(que|qu|ou|comment|quand|si|pourquoi|combien|quel|quelle|quels|quelles|lire|ecrire|faire|dire)$/;
const DET = /^(le|la|les|l|un|une|des|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leur|leurs|ce|cet|cette|ces|montreal|quebec|lethbridge|calgary|edmonton|toronto|paris|bien_)$/;
const NOT_INF = /^(hier|mer|hiver|cher|fer|ver|air|soir|noir|espoir|devoir_|plaisir|desir|loisir|avenir|sourire_|metre|lettre|centre|theatre|livre|pere|mere|frere|notre|votre|autre|quatre|chiffre|membre|ordre|nombre|libre|propre|tendre_|premier|dernier|quartier|metier|chantier|papier|janvier|fevrier|panier|escalier|cahier|derrière|derriere|entre|contre)$/;
const isInf = k => /^[a-z]+(er|ir|re|oir)$/.test(k) && !NOT_INF.test(k);
function analyzeSC(raw) {
  const T = toks(raw), K = T.map(keyOf), r = { saber: [], conocer: [], slips: [] };
  K.forEach((k0, i) => {
    let k = k0;
    if (SC_SLIP[k] && /^(je|j|tu|on|il|elle)$/.test(K[i - 1] || '')) { r.slips.push({ wrote: T[i], fix: SC_SLIP[k], note: SC_SLIP[k].startsWith('s') ? 'savoir: je sais' : 'connaître: je connais (two n’s)' }); k = keyOf(SC_SLIP[k]); }
    if (SAVOIR[k] === undefined && CONNAITRE[k] === undefined) return;
    if (/^(sait|connait)$/.test(k) && /^(je|j)$/.test(K[i - 1] || '')) r.slips.push({ wrote: `${T[i - 1]} ${T[i]}`, fix: k === 'sait' ? 'je sais' : 'je connais', note: 'With je, the verb ends in -s: je sais, je connais.' });
    let j = i + 1; while (K[j] && ADV_SC.has(K[j]) && j < i + 4) { if (K[j] === 'un' && K[j + 1] !== 'peu') break; j++; }
    const nx = K[j] || '', shown = T.slice(i, j + 1).join(' ');
    if (SAVOIR[k] !== undefined) {
      if (isInf(nx) || SAV_NEXT.test(nx)) { r.saber.push(shown); return; }
      if (DET.test(nx) || /^[A-ZÉ]/.test(T[j] || '')) {
        const fix = { sais: 'connais', sait: 'connaît', savons: 'connaissons', savez: 'connaissez', savent: 'connaissent' }[k];
        r.slips.push({ wrote: shown, fix: shown.replace(T[i], fix), note: 'Places, people and things you are familiar with: connaître (je connais Montréal, je connais la directrice).', mix: true });
      }
    } else {
      if (isInf(nx)) { const fix = { connais: 'sais', connait: 'sait', connaissons: 'savons', connaissez: 'savez', connaissent: 'savent' }[k]; r.slips.push({ wrote: shown, fix: shown.replace(T[i], fix), note: 'Knowing how to do something: savoir + infinitive (je sais nager).', mix: true }); return; }
      if (/^(que|qu|comment|ou|pourquoi)$/.test(nx)) { r.slips.push({ wrote: shown, fix: shown.replace(T[i], 'sais'), note: 'Knowing a fact: je sais que…, je sais comment…', mix: true }); return; }
      if (nx) r.conocer.push(shown);
    }
  });
  return r;
}
