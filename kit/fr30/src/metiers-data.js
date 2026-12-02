/* ===== Le salon des métiers: data (booths, questions, uniforms) ===== */
const SAVE='jeuxFr30.metiers',GAME_ID='les-metiers',PL_VER='2';
/* uniforms: painted onto the shared avatar with style-art's dressedFrame (same overlays as Mon style) */
const GARM={
  u_h:{t:'tshirt',col:'#3fa7a0'},u_hb:{t:'jogger',col:'#3fa7a0'},u_hs:{t:'sneaker',col:'#f2f2f2'},
  u_c:{t:'sweater',col:'#c9964a',o:{knit:1}},u_cb:{t:'jeans',col:'#3a4a7a'},u_cs:{t:'dressshoe',col:'#6a4428'},u_ct:{t:'tie',col:'#b0463c'},
  u_g:{t:'tank',col:'#d6465a'},u_gb:{t:'shorts',col:'#2f3a55'},u_gs:{t:'sneaker',col:'#f2f2f2'},
  u_i:{t:'tshirt',col:'#f0a0b8'},u_ib:{t:'jeans',col:'#8aa8d0'},u_is:{t:'sneaker',col:'#fff4e0'},u_ia:{t:'beanie',col:'#fff4e0'}
};
const UNI={hopital:{haut:{id:'u_h'},bas:{id:'u_hb'},souliers:{id:'u_hs'}},
  ecole:{haut:{id:'u_c'},bas:{id:'u_cb'},souliers:{id:'u_cs'},accessoire:{id:'u_ct'}},
  gym:{haut:{id:'u_g'},bas:{id:'u_gb'},souliers:{id:'u_gs'}},
  glacier:{haut:{id:'u_i'},bas:{id:'u_ib'},souliers:{id:'u_is'},accessoire:{id:'u_ia'}}};
/* what the recruiter's face says when the student's sentence lands in the wrong time */
const REACT={hier:'Hier ?',maint:'Maintenant ?',demain:'Demain ?',reve:'Un rêve ?',avant:'Avant ?',toi:'Moi ?'};
const SLOTS=[['hier','HIER'],['maint','MAINTENANT'],['demain','DEMAIN'],['reve','UN RÊVE']];
const F=(f,m)=>look.g==='f'?f:m;           /* feminine / masculine ending for the student's job */
/* each booth: 3 questions. o = options [text, ok, reaction]. Text may be a function (agreement). */
const BOOTHS=[
 {id:'hopital',nom:'L’hôpital',job:()=>F('infirmière','infirmier'),col:'#3fa7a0',rec:{body:2,eyes:6,hair:[2,1],outfit:[2,1],name:'Dr Lavoie'},
  hi:'Bonjour ! Bienvenue à l’hôpital.',
  q:[
   {when:'demain',q:'<b>Demain</b>, ton stage commence à 8 h. Que feras-tu d’abord ?',
    o:[['Je laverai mes mains et je mettrai ma blouse.',1],['J’ai lavé mes mains et j’ai mis ma blouse.',0,'hier'],['Il lavera ses mains et il mettra sa blouse.',0,'toi']]},
   {when:'demain',q:'<b>Dans cinq ans</b>, où seras-tu ?',
    o:[()=>['Je serai '+F('infirmière','infirmier')+' dans cet hôpital.',1],()=>['J’étais '+F('infirmière','infirmier')+' dans cet hôpital.',0,'avant'],()=>['Tu seras '+F('infirmière','infirmier')+' dans cet hôpital.',0,'toi']]},
   {when:'reve',q:'<b>Si</b> tu travaillais ici, que ferais-tu pour les patients ?',
    o:[['J’écouterais les patients et je les aiderais.',1],['J’écoutais les patients et je les aidais.',0,'avant'],['J’écouterai les patients et je les aiderai.',0,'demain']]}]},
 {id:'ecole',nom:'L’école',job:()=>F('enseignante','enseignant'),col:'#c9964a',rec:{body:4,eyes:2,hair:[3,3],outfit:[3,1],name:'Mme Roy'},
  hi:'Salut ! Entre dans ma classe.',
  q:[
   {when:'demain',q:'<b>Demain</b>, tu enseignes ta première classe. Que feras-tu ?',
    o:[['Je dirai bonjour et j’écrirai la date au tableau.',1],['J’ai dit bonjour et j’ai écrit la date au tableau.',0,'hier'],['Nous dirons bonjour et nous écrirons la date.',0,'toi']]},
   {when:'demain',q:'<b>Dans cinq ans</b>, que feras-tu ?',
    o:[['J’aurai ma propre classe et je ferai des projets.',1],['J’avais ma propre classe et je faisais des projets.',0,'avant'],['Tu auras ta propre classe et tu feras des projets.',0,'toi']]},
   {when:'reve',q:()=>'<b>Si</b> tu étais '+F('enseignante','enseignant')+', que ferais-tu pour aider les élèves ?',
    o:[['Je donnerais des exemples et je répéterais.',1],['Je donnais des exemples et je répétais.',0,'avant'],['Je donnerai des exemples et je répéterai.',0,'demain']]}]},
 {id:'gym',nom:'Le gym',job:()=>F('entraîneuse','entraîneur'),col:'#d6465a',rec:{body:6,eyes:3,hair:[6,2],outfit:[5,1],name:'Coach Léo'},
  hi:'Allez ! Bienvenue au gym !',
  q:[
   {when:'demain',q:'<b>Demain</b>, ton équipe s’entraîne. Que feras-tu ?',
    o:[['J’apporterai les ballons et je montrerai l’exercice.',1],['J’ai apporté les ballons et j’ai montré l’exercice.',0,'hier'],['Ils apporteront les ballons et ils montreront l’exercice.',0,'toi']]},
   {when:'demain',q:'<b>Dans cinq ans</b>, où iras-tu ?',
    o:[()=>['J’irai à l’université et je serai '+F('entraîneuse','entraîneur')+'.',1],()=>['J’allais à l’université et j’étais '+F('entraîneuse','entraîneur')+'.',0,'avant'],()=>['Tu iras à l’université et tu seras '+F('entraîneuse','entraîneur')+'.',0,'toi']]},
   {when:'reve',q:'<b>Si</b> tu avais ta propre équipe, que ferais-tu ?',
    o:[['Je choisirais un bon plan et nous gagnerions ensemble.',1],['Je choisissais un bon plan et nous gagnions.',0,'avant'],['Je choisirai un bon plan et nous gagnerons.',0,'demain']]}]},
 {id:'glacier',nom:'Le glacier',job:()=>F('vendeuse de glaces','vendeur de glaces'),col:'#e07a9c',rec:{body:8,eyes:4,hair:[1,2],outfit:[1,1],name:'Mme Lemieux'},
  hi:'Bonjour ! Tu veux travailler ici ?',
  q:[
   {when:'demain',q:'<b>Demain</b>, tu ouvres le comptoir à 11 h. Que feras-tu ?',
    o:[['Je préparerai les cornets et je nettoierai le comptoir.',1],['J’ai préparé les cornets et j’ai nettoyé le comptoir.',0,'hier'],['Elle préparera les cornets et elle nettoiera le comptoir.',0,'toi']]},
   {when:'demain',q:'<b>Dans cinq ans</b>, que seras-tu ?',
    o:[['Je serai propriétaire de ma glacerie et j’aurai dix employés.',1],['J’étais propriétaire de ma glacerie et j’avais dix employés.',0,'avant'],['Vous serez propriétaire de ma glacerie.',0,'toi']]},
   {when:'reve',q:'<b>Si</b> tu avais ta glacerie, quelles saveurs vendrais-tu ?',
    o:[['Je vendrais de la vanille et du chocolat.',1],['Je vendais de la vanille et du chocolat.',0,'avant'],['Je vendrai de la vanille et du chocolat.',0,'demain']]}]}
];
const BOOTH={};BOOTHS.forEach(b=>BOOTH[b.id]=b);
const qText=o=>typeof o==='function'?o():o;
