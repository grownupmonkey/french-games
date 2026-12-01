/* ===== Mon style: data. Garments (read the label!), shop stations, events with their rules ===== */
const SAVE='jeuxFr30.style',GAME_ID='mon-style',PL_VER='2';
const SIZES=['S','M','L'];
const SLOTS={haut:'un haut',manteau:'un manteau',bas:'un bas',souliers:'des chaussures',accessoire:'un accessoire'};
const SLOT_N={haut:'Haut',manteau:'Manteau',bas:'Bas',souliers:'Chaussures',accessoire:'Accessoire'};
/* form: 1 sport, 2 décontracté, 3 habillé · warm: 0 léger … 3 très chaud · rain: imperméable */
const CARE={machine:'Lavable à la machine, eau froide',main:'Laver à la main seulement',sec:'Nettoyage à sec seulement',rep:'Lavable ; repasser à basse température',essuyer:'Essuyer avec un chiffon humide'};
const G_LIST=[
 /* ---- rayon Hauts ---- */
 {id:'tshirtb',slot:'haut',st:'hauts',n:'T-shirt blanc',brand:'Plateau',t:'tshirt',col:'blanc',mat:'100 % coton',care:'machine',form:2,warm:0,tags:['décontracté','manches courtes','léger'],price:14.99},
 {id:'tshirts',slot:'haut',st:'hauts',n:'T-shirt de sport',brand:'Vélocité',t:'tshirt',col:'jaune',o:{sport:'#3a6fb0'},mat:'100 % polyester',care:'machine',form:1,warm:0,tags:['sport','séchage rapide','manches courtes'],price:24.99},
 {id:'chemisebl',slot:'haut',st:'hauts',n:'Chemise bleue',brand:'Rive-Gauche',t:'shirt',col:'bleu',mat:'100 % coton',care:'rep',form:3,warm:0,tags:['habillé','manches longues'],price:44.99},
 {id:'chemisew',slot:'haut',st:'hauts',n:'Chemise blanche',brand:'Rive-Gauche',t:'shirt',col:'blanc',o:{pocket:1},mat:'coton et polyester',care:'rep',form:3,warm:0,tags:['habillé','manches longues','poche'],price:39.99},
 {id:'pullgris',slot:'haut',st:'hauts',n:'Chandail de laine',brand:'Nordik',t:'sweater',col:'gris',o:{knit:1},mat:'80 % laine',care:'main',form:2,warm:2,tags:['décontracté','chaud','laine'],price:59.99},
 {id:'hoodier',slot:'haut',st:'hauts',n:'Chandail à capuchon',brand:'Plateau',t:'hoodie',col:'rouge',mat:'coton molletonné',care:'machine',form:2,warm:1,tags:['décontracté','molletonné','capuchon'],price:39.99},
 {id:'polov',slot:'haut',st:'hauts',n:'Polo vert',brand:'Montcalm',t:'polo',col:'vert',mat:'coton piqué',care:'machine',form:2,warm:0,tags:['décontracté','manches courtes','col'],price:27.99},
 {id:'camisole',slot:'haut',st:'hauts',n:'Camisole rose',brand:'Soleil',t:'tank',col:'rose',mat:'coton léger',care:'machine',form:2,warm:0,tags:['sans manches','léger','été'],price:12.99},
 /* ---- rayon Manteaux ---- */
 {id:'impj',slot:'manteau',st:'manteaux',n:'Imperméable',brand:'Averse',t:'raincoat',col:'jaune',mat:'polyester ciré',care:'essuyer',form:2,warm:1,rain:1,tags:['imperméable','capuchon','léger'],price:69.99},
 {id:'impm',slot:'manteau',st:'manteaux',n:'Imperméable',brand:'Averse',t:'raincoat',col:'marine',mat:'nylon enduit',care:'essuyer',form:2,warm:1,rain:1,tags:['imperméable','capuchon','léger'],price:79.99},
 {id:'parka',slot:'manteau',st:'manteaux',n:'Manteau d’hiver',brand:'Nordik',t:'parka',col:'noir',mat:'duvet, extérieur en nylon',care:'sec',form:2,warm:3,tags:['très chaud','doublé','capuchon à fourrure'],price:189.99},
 {id:'laine',slot:'manteau',st:'manteaux',n:'Manteau de laine',brand:'Montcalm',t:'wool',col:'gris',mat:'70 % laine',care:'sec',form:3,warm:2,tags:['habillé','chaud','laine'],price:149.99},
 {id:'veston',slot:'manteau',st:'manteaux',n:'Veston',brand:'Rive-Gauche',t:'blazer',col:'marine',mat:'laine légère',care:'sec',form:3,warm:1,tags:['habillé','léger','doublé'],price:119.99},
 {id:'coupev',slot:'manteau',st:'manteaux',n:'Coupe-vent',brand:'Vélocité',t:'windbreaker',col:'vert',mat:'100 % polyester',care:'machine',form:1,warm:1,tags:['sport','résiste au vent','léger'],price:54.99},
 /* ---- rayon Bas ---- */
 {id:'jeans',slot:'bas',st:'bas',n:'Jeans',brand:'Plateau',t:'jeans',col:'bleu',mat:'100 % denim',care:'machine',form:2,warm:1,tags:['décontracté','poches'],price:64.99},
 {id:'pantn',slot:'bas',st:'bas',n:'Pantalon habillé',brand:'Rive-Gauche',t:'dress',col:'noir',mat:'laine et polyester',care:'sec',form:3,warm:1,tags:['habillé','plis','ceinture'],price:84.99},
 {id:'jogg',slot:'bas',st:'bas',n:'Pantalon de jogging',brand:'Vélocité',t:'jogger',col:'gris',o:{stripe:'#f4efe2'},mat:'coton molletonné',care:'machine',form:1,warm:1,tags:['sport','confortable','taille élastique'],price:39.99},
 {id:'shortb',slot:'bas',st:'bas',n:'Short de sport',brand:'Vélocité',t:'shorts',col:'bleu',o:{stripe:'#f4efe2'},mat:'100 % polyester',care:'machine',form:1,warm:0,tags:['sport','séchage rapide','léger'],price:29.99},
 {id:'jupe',slot:'bas',st:'bas',n:'Jupe',brand:'Soleil',t:'skirt',col:'rouge',mat:'coton',care:'machine',form:2,warm:0,tags:['décontracté','léger'],price:42.99},
 {id:'cargov',slot:'bas',st:'bas',n:'Pantalon cargo',brand:'Montcalm',t:'cargo',col:'vert',mat:'coton',care:'machine',form:2,warm:1,tags:['décontracté','poches','résistant'],price:59.99},
 {id:'leggingn',slot:'bas',st:'bas',n:'Legging',brand:'Vélocité',t:'legging',col:'noir',o:{stripe:'#e88fa8'},mat:'polyester et élasthanne',care:'machine',form:1,warm:1,tags:['sport','extensible'],price:34.99},
 {id:'shortk',slot:'bas',st:'bas',n:'Short en coton',brand:'Soleil',t:'shorts',col:'beige',mat:'100 % coton',care:'machine',form:2,warm:0,tags:['décontracté','léger','été'],price:32.99},
 /* ---- rayon Chaussures et accessoires ---- */
 {id:'baskets',slot:'souliers',st:'pieds',n:'Baskets',brand:'Vélocité',t:'sneaker',col:'blanc',o:{stripe:'#3a6fb0'},mat:'toile et caoutchouc',care:'essuyer',form:1,warm:1,tags:['sport','confortable'],price:79.99},
 {id:'bottes',slot:'souliers',st:'pieds',n:'Bottes d’hiver',brand:'Nordik',t:'boot',col:'brun',o:{fur:1},mat:'cuir doublé',care:'essuyer',form:2,warm:3,rain:1,tags:['imperméable','doublées','chaudes'],price:129.99},
 {id:'soulierh',slot:'souliers',st:'pieds',n:'Souliers habillés',brand:'Rive-Gauche',t:'dressshoe',col:'noir',mat:'cuir verni',care:'essuyer',form:3,warm:1,tags:['habillé','cuir'],price:99.99},
 {id:'sandales',slot:'souliers',st:'pieds',n:'Sandales',brand:'Soleil',t:'sandal',col:'brun',mat:'cuir',care:'essuyer',form:2,warm:0,tags:['ouvertes','été'],price:44.99},
 {id:'tuque',slot:'accessoire',st:'pieds',n:'Tuque',brand:'Nordik',t:'beanie',col:'rouge',mat:'100 % laine',care:'main',form:2,warm:2,tags:['chaude','laine'],price:19.99},
 {id:'chapeau',slot:'accessoire',st:'pieds',n:'Chapeau de soleil',brand:'Soleil',t:'sunhat',col:'jaune',mat:'paille',care:'essuyer',form:2,warm:0,sun:1,tags:['protège du soleil','léger'],price:24.99},
 {id:'foulard',slot:'accessoire',st:'pieds',n:'Foulard',brand:'Nordik',t:'scarf',col:'gris',mat:'laine mérinos',care:'main',form:2,warm:2,tags:['chaud','laine'],price:29.99},
 {id:'cravate',slot:'accessoire',st:'pieds',n:'Cravate',brand:'Rive-Gauche',t:'tie',col:'marine',mat:'100 % soie',care:'sec',form:3,warm:0,tags:['habillé','soie'],price:34.99}
];
const GARM={};G_LIST.forEach(g=>GARM[g.id]=g);
const STATIONS={
 hauts:{name:'Hauts',order:['tshirtb','tshirts','chemisebl','chemisew','pullgris','hoodier','polov','camisole'],cols:4,hang:true},
 manteaux:{name:'Manteaux',order:['impj','impm','parka','laine','veston','coupev'],cols:3,hang:true},
 bas:{name:'Pantalons, shorts et jupes',order:['jeans','pantn','jogg','shortb','jupe','cargov','leggingn','shortk'],cols:4,hang:true},
 pieds:{name:'Chaussures et accessoires',order:['baskets','bottes','soulierh','sandales','tuque','chapeau','foulard','cravate'],cols:4,hang:false}
};
const COLN={blanc:'blanc',noir:'noir',gris:'gris',bleu:'bleu',marine:'bleu marine',rouge:'rouge',jaune:'jaune',vert:'vert',rose:'rose',brun:'brun',beige:'beige',orange:'orange'};

/* ---------- events ----------  rule.ok(o, ctx) with o = {haut,manteau,bas,souliers,accessoire} garments (or undefined) */
const anyColor=(o,c)=>Object.values(o).some(g=>g&&g.col===c);
const EVENTS=[
 {id:'entrevue',titre:'Entrevue d’emploi',lieu:'à la bibliothèque municipale',quand:'jeudi, 9 h',meteo:'nuageux',temp:8,code:'habillé',
  who:'la gérante',need:['haut','bas','souliers','manteau'],
  facts:['Entrevue pour un emploi d’été, jeudi à 9 h.','Dehors : 8 °C, ciel nuageux.','Code vestimentaire : habillé.'],
  say:'Pour l’entrevue, je veux faire bonne impression. Aide-moi à choisir !',
  rules:[
   {id:'haut',ok:o=>o.haut.form===3,fail:'Ton haut n’était pas assez habillé. La gérante a froncé les sourcils.',fx:'frown'},
   {id:'bas',ok:o=>o.bas.form===3,fail:'Ton bas n’était pas assez habillé pour une entrevue.',fx:'frown'},
   {id:'souliers',ok:o=>o.souliers.form===3,fail:'Les baskets, les sandales et les bottes ne vont pas à une entrevue.',fx:'frown'},
   {id:'froid',ok:o=>o.manteau.warm>=2,fail:'À 8 °C, ton manteau était trop léger : tu as tremblé de froid en attendant dehors.',fx:'cold'}]},
 {id:'randonnee',titre:'Randonnée sous la pluie',lieu:'au mont Royal',quand:'samedi, 10 h',meteo:'pluie',temp:10,code:'pratique',
  who:'Théo',need:['haut','bas','souliers','manteau'],
  facts:['Randonnée avec Théo, samedi à 10 h.','Dehors : 10 °C, il pleut.','Théo n’aime pas le rouge.'],
  say:'On marche trois heures, même sous la pluie ! Tu viens ?',
  rules:[
   {id:'pluie',ok:o=>!!o.manteau.rain,fail:'Ton manteau n’était pas imperméable : tu es rentré·e trempé·e.',fx:'wet'},
   {id:'pieds',ok:o=>!!o.souliers.rain,fail:'Tes chaussures ont pris l’eau. Tes pieds étaient mouillés toute la journée.',fx:'wet'},
   {id:'bas',ok:o=>o.bas.t!=='skirt'&&o.bas.t!=='dress',fail:'Ce bas n’était pas pratique pour marcher en forêt.',fx:'frown'},
   {id:'rouge',ok:o=>!anyColor(o,'rouge'),fail:'Théo n’aime pas le rouge : il a fait une grimace en te voyant.',fx:'pref'}]},
 {id:'soiree',titre:'Soirée chez des amis',lieu:'chez les amis d’Inès',quand:'vendredi, 19 h',meteo:'clair',temp:16,code:'décontracté',
  who:'Inès',need:['haut','bas','souliers'],
  facts:['Soirée chez les amis d’Inès, vendredi à 19 h.','Dehors : 16 °C, ciel clair.','Code : décontracté (ni sport, ni habillé).','Inès : « Mets quelque chose de vert ! »'],
  say:'Ce sera une soirée simple. Ni sport, ni cravate !',
  rules:[
   {id:'tenue',ok:o=>o.haut.form===2&&o.bas.form===2,fail:'Ta tenue ne convenait pas : trop sportive ou trop chic. Tout le monde a souri.',fx:'frown'},
   {id:'souliers',ok:o=>o.souliers.form===2,fail:'Tes chaussures n’allaient pas avec une soirée décontractée.',fx:'frown'},
   {id:'vert',ok:o=>anyColor(o,'vert'),fail:'Inès t’avait demandé quelque chose de vert : elle a été déçue.',fx:'pref'}]},
 {id:'soccer',titre:'Tournoi de soccer',lieu:'au parc Lafontaine',quand:'samedi, 14 h',meteo:'soleil',temp:24,code:'sport',
  who:'l’entraîneur',need:['haut','bas','souliers','accessoire'],
  facts:['Tournoi de soccer, samedi à 14 h.','Dehors : 24 °C, grand soleil.','Code : tenue de sport.'],
  say:'Il fera chaud et il y aura beaucoup de soleil. Prépare-toi bien !',
  rules:[
   {id:'haut',ok:o=>o.haut.form===1,fail:'Ton haut n’était pas fait pour le sport : tu as eu trop chaud.',fx:'hot'},
   {id:'bas',ok:o=>o.bas.form===1,fail:'Ton bas n’était pas confortable pour courir.',fx:'hot'},
   {id:'pieds',ok:o=>o.souliers.form===1,fail:'Tes chaussures n’étaient pas des chaussures de sport : tu as glissé sur l’herbe.',fx:'frown'},
   {id:'soleil',ok:o=>!!(o.accessoire&&o.accessoire.sun),fail:'Sans chapeau, tu as attrapé un coup de soleil.',fx:'hot'},
   {id:'manteau',ok:o=>!o.manteau||o.manteau.warm<=1,fail:'Avec ce manteau, tu avais beaucoup trop chaud.',fx:'hot'}]},
 {id:'mariage',titre:'Mariage en hiver',lieu:'à l’église Saint-Jean',quand:'samedi, 15 h',meteo:'neige',temp:-6,code:'habillé',
  who:'ta cousine',need:['haut','bas','souliers','manteau','accessoire'],
  facts:['Mariage de ta cousine, samedi à 15 h.','Dehors : −6 °C, il neige.','Code vestimentaire : habillé.'],
  say:'C’est mon grand jour ! Sois élégant·e, mais n’attrape pas froid.',
  rules:[
   {id:'haut',ok:o=>o.haut.form===3,fail:'Ton haut n’était pas assez habillé pour un mariage.',fx:'frown'},
   {id:'bas',ok:o=>o.bas.form===3,fail:'Ton bas n’était pas assez habillé pour un mariage.',fx:'frown'},
   {id:'manteau',ok:o=>o.manteau.warm>=2,fail:'À −6 °C, ton manteau n’était pas assez chaud : tu as grelotté.',fx:'cold'},
   {id:'pieds',ok:o=>o.souliers.warm>=3,fail:'Tes chaussures n’étaient pas faites pour la neige : tes pieds étaient gelés.',fx:'cold'},
   {id:'chaud',ok:o=>!!(o.accessoire&&o.accessoire.warm>=2),fail:'Sans tuque ni foulard, tu avais très froid au cou et à la tête.',fx:'cold'}]}
];
const EV={};EVENTS.forEach(e=>EV[e.id]=e);
const WEATHER_ICON={nuageux:'cloud',pluie:'rain',clair:'moon',soleil:'sun',neige:'snow'};
