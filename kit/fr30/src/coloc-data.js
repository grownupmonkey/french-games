/* ===== La nouvelle coloc: data. The engine (coloc-main.js) never names an applicant: add one by adding an entry to POOL. =====
   Applicant entry (see Zoé for a full example):
   id, name, g ('f'|'m'), age, job, look (avatar layers), vary {key:[values]} (picked at random each game),
   avail [[day,from,to]] free times (day 0 jeu, 1 ven, 2 sam, 3 dim),
   msg V=>text (their reply to the ad), facts {id:{t, kind good|bad|neutral, crit [...], wish {cuisine|sport|calme|drole: +1/-1}, if V=>bool, wk {d,scene,k,u,mood}}},
   ans {questionId: V=>({a, f:[facts], note:{m:[models with {S}], v:[verbs]} })}, posts V=>[{scene,cap,f}], ref {who, a V=>, f V=>[]},
   gossip {who, a V=>, f V=>[]}, room {style, clues:[{z (a zone the room painter registers), name, t V=>, f V=>[]}]}.
   Text uses {S} for the subject in notebook models (il/elle or the name). */
const SAVE='jeuxFr30.coloc',GAME_ID='la-nouvelle-coloc',PL_VER='1';
const DAYS=['jeudi','vendredi','samedi','dimanche'];
/* when you are free to investigate: [day, from, to] in hours */
const WINDOWS=[[0,19,22],[1,18,22],[2,10,20],[3,10,20]];
const MAX_MEETS=2;   /* each applicant accepts at most 2 meetings that week */
const DEADLINE=3*1440+20*60;
/* what Inès needs, and the wish the student picks */
const NEEDS=[{id:'chat',t:'Pas de chat : Inès est très allergique.'},{id:'bruit',t:'Pas de bruit le matin : Inès part à 6 h.'},{id:'loyer',t:'Le loyer : 650 $, le premier du mois.'},{id:'stable',t:'Quelqu’un qui reste au moins un an.'}];
const WISHES=[{id:'cuisine',t:'quelqu’un qui cuisine'},{id:'sport',t:'quelqu’un de sportif'},{id:'calme',t:'quelqu’un de calme'},{id:'drole',t:'quelqu’un de drôle'}];
/* Inès: 30 min chats, one hint each */
const INES_TALK=[
 'Tu sais, je suis vraiment allergique aux chats. Même un poil sur un manteau, et j’éternue toute la journée !',
 'Le loyer, c’est important. Avec Théo, c’était facile : il payait toujours le premier du mois.',
 'Je pars à 6 h tous les matins. Si quelqu’un fait du bruit à 5 h… je vais devenir folle !',
 'Une bonne idée : appelle leurs anciens colocs. Mais attention, ils ne disent pas toujours tout.',
 'Les réseaux sociaux, c’est rapide. Regarde bien les photos : elles montrent parfois des choses qu’ils ne disent pas.',
 'On n’a pas le temps de tout faire. Choisis bien tes questions !'];
/* the question bank: interview tiles. qw = question word (qi = its form for the inversion), yn = yes/no question, v = verb (normal, inverted), c = the rest */
const QB=[
 {id:'habite',qw:'Où',v:['tu habites','habites-tu'],c:'maintenant'},
 {id:'travail',qw:'Qu’est-ce que',qi:'Que',v:['tu fais','fais-tu'],c:'comme travail'},
 {id:'leve',qw:'À quelle heure',v:['tu te lèves','te lèves-tu'],c:'le matin'},
 {id:'couche',qw:'À quelle heure',v:['tu te couches','te couches-tu'],c:'le soir'},
 {id:'animaux',yn:1,v:['tu as','as-tu'],c:'des animaux'},
 {id:'musique',yn:1,v:['tu fais','fais-tu'],c:'de la musique'},
 {id:'cuisine',yn:1,v:['tu cuisines','cuisines-tu'],c:'souvent'},
 {id:'amis',yn:1,v:['tu invites','invites-tu'],c:'souvent des amis'},
 {id:'loyer',yn:1,v:['tu paies','paies-tu'],c:'ton loyer à temps'},
 {id:'menage',yn:1,v:['tu fais','fais-tu'],c:'le ménage'},
 {id:'sport',yn:1,v:['tu fais','fais-tu'],c:'du sport'},
 {id:'quitte',qw:'Pourquoi',v:['tu as quitté','as-tu quitté'],c:'ton ancien appartement'},
 {id:'ancien',qw:'Comment',v:['tu trouvais','trouvais-tu'],c:'ton ancien coloc'},
 {id:'petit',qw:'Qu’est-ce que',qi:'Que',v:['tu faisais','faisais-tu'],c:'quand tu étais petit(e)'},
 {id:'weekend',qw:'Qu’est-ce que',qi:'Que',v:['tu fais','fais-tu'],c:'le week-end'},
 {id:'futur',qw:'Qu’est-ce que',qi:'Que',v:['tu feras','feras-tu'],c:'l’année prochaine'},
 {id:'coloc',qw:'Qu’est-ce que',qi:'Que',v:['tu aimerais','aimerais-tu'],c:'dans une coloc'}];

const POOL=[
/* ------------------------------------------------------------------ Zoé ------------------------------------------------------------------ */
{id:'zoe',name:'Zoé',g:'f',age:21,job:'étudiante en musique',look:{body:2,eyes:3,hair:[4,1],outfit:[3,2]},col:'#7a6ad8',
 vary:{tuba:[true,false]},
 avail:[[1,19,22],[2,10,12],[2,15,18],[3,13,17]],
 msg:V=>'Bonjour ! Je m’appelle Zoé, j’ai 21 ans et je suis étudiante en musique au conservatoire. Je suis calme : j’adore lire et je me couche tôt. L’année prochaine, je ferai un échange à l’étranger, mais je reviendrai vite ! Je suis libre vendredi soir (19 h–22 h), samedi (10 h–12 h et 15 h–18 h) et dimanche après-midi (13 h–17 h).',
 facts:{
  etud:{t:'Elle étudie la musique au conservatoire.',kind:'neutral'},
  tuba:{t:'Elle joue du tuba à la maison, tous les matins à 7 h.',kind:'bad',crit:['bruit'],wish:{calme:-1},if:V=>V.tuba,
    wk:{d:0,scene:'w_tuba',k:'Lundi, 7 h. Vous le saviez : Zoé pratique son tuba au conservatoire, pas à l’appart. Ouf !',u:'Lundi, 7 h : BOUM-BOUM-BOUM ! Zoé pratique son tuba. Les voisins tapent sur le mur. Inès, au travail, reçoit douze textos.',mood:-2}},
  flute:{t:'Elle joue de la flûte, très doucement. Le tuba, c’est à son frère Max.',kind:'good',wish:{calme:1},if:V=>!V.tuba,
    wk:{d:0,scene:'w_flute',k:'Lundi soir : Zoé joue de la flûte dans sa chambre. C’est doux et joli.',u:'Lundi soir : son frère Max arrive avec un énorme étui. Panique ! Mais il repart avec son tuba. Zoé, elle, joue de la flûte.',mood:1}},
  loyer:{t:'Elle paie toujours son loyer en avance.',kind:'good',crit:['loyer'],wk:{d:5,scene:'w_rent',k:'Le 1er du mois : le loyer est déjà payé… depuis le 25 !',u:'Le 1er du mois : surprise, Zoé a payé le loyer en avance !',mood:2}},
  range:{t:'Elle est très ordonnée : des étiquettes sur tout !',kind:'neutral',wk:{d:1,scene:'w_labels',k:'Mardi : comme prévu, il y a des étiquettes partout. Même sur ton fromage : « PAS À ZOÉ ».',u:'Mardi : il y a des étiquettes sur tout dans le frigo. Même sur ton fromage : « PAS À ZOÉ ». Hum…',mood:0}},
  lyon:{t:'Elle partira à Lyon en janvier, pour six mois.',kind:'bad',crit:['stable'],wk:{d:4,scene:'w_suitcase',k:'Vendredi : Zoé parle de Lyon. Vous le saviez déjà : elle trouvera une remplaçante pour janvier.',u:'Vendredi : Zoé annonce une grande nouvelle… En janvier, elle part à Lyon ! Il faudra chercher une autre coloc.',mood:-2}},
  cereales:{t:'Elle ne cuisine jamais : elle mange des céréales.',kind:'neutral',wish:{cuisine:-1},wk:{d:2,scene:'w_cereal',k:'Mercredi souper : des céréales. Encore. Tu le savais !',u:'Mercredi souper : tu espérais un bon repas… Zoé mange des céréales. Trois fois par jour.',mood:0}},
  calme:{t:'Elle se couche à 22 h et elle lit beaucoup.',kind:'good',crit:['bruit'],wish:{calme:1},wk:{d:6,scene:'w_quiet',k:'Dimanche soir : tout est calme. Zoé lit, Inès dort. Parfait.',u:'Dimanche soir : tout est calme. Zoé lit, Inès dort. Parfait.',mood:1}},
  nochat:{t:'Elle n’a pas d’animaux.',kind:'good',crit:['chat']},
  quatuor:{t:'Parfois, son quatuor vient répéter à la maison.',kind:'neutral',wish:{drole:1},wk:{d:3,scene:'w_quartet',k:'Jeudi : le quatuor de Zoé répète dans le salon. Inès danse avec le violoncelle.',u:'Jeudi soir : quatre musiciens arrivent avec leurs instruments. Il n’y a plus de place pour s’asseoir !',mood:0}},
  plainte:{t:'Un ancien voisin s’est plaint du bruit.',kind:'neutral'}
 },
 ans:{
  habite:V=>({a:'J’habite à côté du conservatoire, dans un petit studio. C’est pratique, mais les murs sont très minces.'}),
  travail:V=>({a:'Je suis étudiante en musique. Le soir, je travaille aussi dans une librairie, deux fois par semaine.',f:['etud']}),
  leve:V=>({a:'Je me lève à 6 h 30. Je fais mes exercices de musique à 7 h, avant mes cours.'}),
  couche:V=>({a:'Je me couche vers 22 h. Avant de dormir, je lis toujours un peu.',f:['calme'],note:{m:['{S} se couche vers 22 h.','{S} se couche à 22 h.'],v:['couche']}}),
  animaux:V=>({a:'Non, je n’ai pas d’animaux. Je n’ai pas le temps !',f:['nochat'],note:{m:['{S} n’a pas d’animaux.','{S} n’a pas d’animal.'],v:['a']}}),
  musique:V=>V.tuba?({a:'Oui, bien sûr ! Je joue du tuba. Je pratique tous les jours, une heure le matin.',f:['tuba'],note:{m:['{S} joue du tuba tous les jours.','{S} joue du tuba.','{S} pratique le tuba tous les jours.'],v:['joue','pratique']}})
                     :({a:'Je joue de la flûte. Le tuba que tu as peut-être vu sur mes photos, c’est à mon frère Max !',f:['flute'],note:{m:['{S} joue de la flûte.'],v:['joue']}}),
  cuisine:V=>({a:'Euh… pas vraiment. Je mange surtout des céréales. Mais je fais un très bon café !',f:['cereales'],note:{m:['{S} ne cuisine pas.','{S} ne cuisine jamais.','{S} ne cuisine pas souvent.'],v:['cuisine']}}),
  amis:V=>({a:'Pas souvent. Parfois, mon quatuor vient répéter, mais on est très calmes… normalement.',f:['quatuor']}),
  loyer:V=>({a:'Toujours ! L’année dernière, j’ai payé mon loyer en avance tous les mois.',f:['loyer'],note:{m:['{S} paie son loyer en avance.','{S} paie toujours son loyer en avance.','{S} paie toujours son loyer à temps.','{S} paie son loyer à temps.'],v:['paie']}}),
  menage:V=>({a:'Oui ! J’ai un horaire de ménage avec des couleurs. Je pourrais en faire un pour l’appart !',f:['range']}),
  sport:V=>({a:'Je marche beaucoup… avec mon instrument sur le dos. Ça compte ?'}),
  quitte:V=>({a:'Mon voisin s’est plaint du bruit… Mais c’était il y a longtemps !',f:['plainte']}),
  ancien:V=>({a:'Je trouvais mon ancienne coloc très gentille, mais elle était un peu désordonnée. Moi, j’aime quand tout est rangé.',f:['range']}),
  petit:V=>({a:'Quand j’étais petite, je chantais dans une chorale et je lisais tout le temps. J’étais très timide.'}),
  weekend:V=>({a:'Le samedi, je vais à la bibliothèque. Le dimanche, je joue dans un orchestre.'}),
  futur:V=>({a:'L’année prochaine, je ferai un échange à Lyon, de janvier à juin. Mais je reviendrai en été !',f:['lyon'],note:{m:['{S} partira à Lyon en janvier.','{S} ira à Lyon en janvier.','{S} fera un échange à Lyon.','{S} partira à Lyon.'],v:['partira','ira','fera']}}),
  coloc:V=>({a:'J’aimerais une coloc calme et propre. Et j’aimerais un frigo avec des étiquettes !',f:['range']})
 },
 posts:V=>[{scene:V.tuba?'p_concert_tuba':'p_concert_flute',cap:'Concert de fin d’année ! J’ai joué mon premier solo.',f:[V.tuba?'tuba':'etud']},
   {scene:'p_library',cap:'Samedi = bibliothèque. J’ai emprunté neuf livres.',f:['calme']},
   {scene:'p_fridge',cap:'Mon frigo est enfin organisé. Une étiquette pour chaque chose !',f:['range']}],
 ref:{who:'Léa, son ancienne coloc',a:V=>V.tuba?'Zoé ? Elle est super gentille et elle payait toujours en avance. Mais le tuba à 7 h du matin… J’ai acheté des bouchons d’oreilles !':'Zoé était parfaite : propre, calme, toujours à l’heure pour le loyer. Un peu trop organisée, peut-être : elle a mis des étiquettes sur mes yogourts !',f:V=>V.tuba?['loyer','tuba']:['loyer','range']},
 gossip:{who:'M. Pelletier, son voisin',a:V=>V.tuba?'La petite Zoé ? Charmante. Mais tous les matins, BOUM BOUM ! Comme un éléphant qui chante.':'Très calme, cette jeune fille. Parfois, son frère vient avec un énorme instrument… Quel bruit, ce jour-là !',f:V=>V.tuba?['tuba']:['flute']},
 room:{style:'zoe',clues:[
   {z:'case',name:'l’étui noir',t:V=>V.tuba?'Un grand étui de tuba, très usé. Il y a des partitions dessus : « Pratique : 7 h ».':'Un grand étui de tuba avec une étiquette : « MAX – NE PAS TOUCHER ». À côté, un petit étui de flûte.',f:V=>V.tuba?['tuba']:['flute']},
   {z:'shelf',name:'la bibliothèque',t:V=>'Des centaines de livres, rangés par couleur. Un marque-page dans un roman : elle lit beaucoup.',f:V=>['calme']},
   {z:'calendar',name:'le calendrier',t:V=>'Sur le calendrier : « Loyer payé ✓ » le 25 de chaque mois. Et en janvier : « LYON ! » en gros.',f:V=>['loyer','lyon']},
   {z:'cereal',name:'les boîtes',t:V=>'Des boîtes de céréales… sept boîtes. Toutes avec une étiquette.',f:V=>['cereales','range']}]}
},
/* ------------------------------------------------------------------ Malik ------------------------------------------------------------------ */
{id:'malik',name:'Malik',g:'m',age:26,job:'boulanger',look:{body:5,eyes:4,hair:[2,3],outfit:[1,3]},col:'#d0843a',
 vary:{alarm:['fort','vibre']},
 avail:[[1,17,20],[2,13,18],[3,12,16]],
 msg:V=>'Salut ! Je suis Malik, 26 ans, boulanger. Je travaille très tôt, alors je me couche tôt aussi. J’adore cuisiner pour les autres ! Je cherche une coloc sympa et propre. Je suis libre vendredi de 17 h à 20 h, samedi après-midi (13 h–18 h) et dimanche midi (12 h–16 h).',
 facts:{
  boul:{t:'Il est boulanger : il travaille de 3 h à 11 h.',kind:'neutral'},
  reveil:{t:'Son réveil sonne très fort à 2 h 30… trois fois.',kind:'bad',crit:['bruit'],wish:{calme:-1},if:V=>V.alarm==='fort',
    wk:{d:0,scene:'w_alarm',k:'Lundi, 2 h 30 : vous le saviez, alors Malik a acheté un réveil qui vibre. Silence total !',u:'Lundi, 2 h 30 : DRIIING ! DRIIING ! DRIIING ! Le réveil de Malik réveille tout l’immeuble. Inès dort au travail, sur son clavier.',mood:-2}},
  vibre:{t:'Il a un réveil qui vibre sous son oreiller : pas de bruit.',kind:'good',crit:['bruit'],if:V=>V.alarm==='vibre',wk:{d:0,scene:'w_night',k:'Lundi, 2 h 30 : Malik part travailler sans un bruit. Inès ne l’entend même pas.',u:'Lundi, 2 h 30 : Malik part travailler sans un bruit. Inès ne l’entend même pas.',mood:1}},
  pain:{t:'Il rapporte du pain frais tous les jours.',kind:'good',wish:{cuisine:1},wk:{d:1,scene:'w_croissant',k:'Mardi matin : un croissant chaud t’attend sur la table. Et une baguette. Et des chocolatines !',u:'Mardi matin : surprise ! Un croissant chaud t’attend sur la table. Et une baguette. Et des chocolatines !',mood:2}},
  cuisine:{t:'Il adore cuisiner : il fait des soupers incroyables.',kind:'good',wish:{cuisine:1},wk:{d:3,scene:'w_couscous',k:'Jeudi : Malik prépare un couscous pour tout l’immeuble. Même M. Côté vient manger !',u:'Jeudi : Malik prépare un couscous pour tout l’immeuble. Même M. Côté vient manger !',mood:2}},
  farine:{t:'Il laisse de la farine partout.',kind:'neutral',wk:{d:2,scene:'w_flour',k:'Mercredi : comme prévu, il y a de la farine partout. Vous avez acheté un deuxième balai.',u:'Mercredi : il y a de la farine partout. Sur le divan, dans la salle de bain… et même dans les cheveux d’Inès !',mood:-1}},
  loyer:{t:'Il paie toujours son loyer à temps.',kind:'good',crit:['loyer'],wk:{d:5,scene:'w_rent',k:'Le 1er : Malik paie le loyer… avec une tarte aux pommes en bonus.',u:'Le 1er : Malik paie le loyer… avec une tarte aux pommes en bonus.',mood:1}},
  velo:{t:'Il va au travail à vélo, même en hiver.',kind:'good',wish:{sport:1}},
  couche:{t:'Il se couche à 20 h.',kind:'neutral',wish:{drole:-1}},
  stable:{t:'Il veut rester longtemps : il aime le quartier.',kind:'good'},
  nochat:{t:'Il n’a pas d’animaux (seulement son levain, Gérard).',kind:'good',crit:['chat']},
  blagues:{t:'Il raconte des blagues de boulanger… très mauvaises.',kind:'neutral',wish:{drole:1},wk:{d:4,scene:'w_joke',k:'Vendredi : « Pourquoi le pain est triste ? Parce qu’il a perdu sa mie ! » Malik rit tout seul pendant dix minutes.',u:'Vendredi : « Pourquoi le pain est triste ? Parce qu’il a perdu sa mie ! » Malik rit tout seul pendant dix minutes.',mood:0}}
 },
 ans:{
  habite:V=>({a:'J’habite chez mon cousin, sur son divan. Ça fait trois mois… il faut vraiment que je parte !'}),
  travail:V=>({a:'Je suis boulanger. Je commence à 3 h du matin et je finis à 11 h.',f:['boul'],note:{m:['{S} est boulanger.','{S} travaille dans une boulangerie.'],v:['est','travaille']}}),
  leve:V=>V.alarm==='fort'?({a:'Je me lève à 2 h 30. J’ai un réveil très fort : je dois l’entendre ! Et j’ai aussi deux autres alarmes.',f:['reveil'],note:{m:['{S} se lève à 2 h 30.'],v:['lève']}})
                         :({a:'Je me lève à 2 h 30, mais j’ai un réveil qui vibre sous mon oreiller. Personne n’entend rien !',f:['vibre'],note:{m:['{S} se lève à 2 h 30.'],v:['lève']}}),
  couche:V=>({a:'Je me couche à 20 h. Oui, comme un enfant ! Mais je me lève très tôt.',f:['couche']}),
  animaux:V=>({a:'Non, pas d’animaux. Seulement mon levain : il s’appelle Gérard. Je le nourris tous les jours.',f:['nochat'],note:{m:['{S} n’a pas d’animaux.','{S} n’a pas d’animal.'],v:['a']}}),
  musique:V=>({a:'Je chante quand je fais du pain… mais pas très bien.'}),
  cuisine:V=>({a:'Oui ! J’adore cuisiner. Quand j’étais petit, je faisais toujours le repas du dimanche avec ma grand-mère.',f:['cuisine'],note:{m:['{S} adore cuisiner.','{S} aime cuisiner.','{S} cuisine souvent.'],v:['adore','aime','cuisine']}}),
  amis:V=>({a:'Pas beaucoup. Je me couche à 20 h, tu te rappelles ?',f:['couche']}),
  loyer:V=>({a:'Oui, toujours. Je n’ai jamais payé en retard.',f:['loyer'],note:{m:['{S} paie toujours son loyer à temps.','{S} paie son loyer à temps.','{S} n’a jamais payé en retard.'],v:['paie','a']}}),
  menage:V=>({a:'Oui… mais la farine, c’est difficile. Elle va partout !',f:['farine']}),
  sport:V=>({a:'Je vais à la boulangerie à vélo, même en hiver, à moins 25 !',f:['velo'],note:{m:['{S} va au travail à vélo.','{S} fait du vélo.','{S} va à la boulangerie à vélo.'],v:['va','fait']}}),
  quitte:V=>({a:'Je n’avais pas d’appartement : j’habitais chez mon cousin. Mais sa blonde veut récupérer le divan !'}),
  ancien:V=>({a:'Je trouvais mon cousin très drôle, mais il n’aimait pas la farine sur le divan.',f:['farine']}),
  petit:V=>({a:'Quand j’étais petit, j’aidais ma grand-mère à faire du pain. C’était mon moment préféré de la semaine.'}),
  weekend:V=>({a:'Le samedi, je travaille le matin. L’après-midi, je fais une sieste et je cuisine.',f:['pain']}),
  futur:V=>({a:'L’année prochaine, j’ouvrirai peut-être ma propre boulangerie, ici, dans le quartier !',f:['stable']}),
  coloc:V=>({a:'J’aimerais une coloc où on mange ensemble. Et j’aimerais un grand four !',f:['cuisine']})
 },
 posts:V=>[{scene:'p_bread',cap:'5 h du matin. Les premières baguettes de la journée !',f:['boul','pain']},{scene:'p_bike',cap:'Moins 25, et je vais travailler à vélo. Qui est plus fort que moi ?',f:['velo']},{scene:'p_dinner',cap:'Souper pour mes cousins ce soir. Il ne reste rien !',f:['cuisine']}],
 ref:{who:'Karim, son cousin',a:V=>V.alarm==='fort'?'Malik ? C’est mon cousin préféré. Il cuisine comme un chef ! Mais son réveil… 2 h 30, trois alarmes. Je dors avec un oreiller sur la tête.':'Le meilleur coloc ! Il fait le souper tous les soirs. Le seul problème : la farine. Partout. Même dans mes souliers.',f:V=>V.alarm==='fort'?['cuisine','reveil']:['cuisine','farine']},
 gossip:{who:'Mme Lavoie, la voisine de son cousin',a:V=>V.alarm==='fort'?'Le jeune boulanger ? Il est poli… mais à 2 h 30, son réveil sonne comme une alarme de feu !':'Oh, Malik ! Il m’apporte des croissants chaque dimanche. Quel gentil garçon !',f:V=>V.alarm==='fort'?['reveil']:['pain']},
 room:{style:'malik',clues:[
   {z:'clocks',name:'les réveils',t:V=>V.alarm==='fort'?'Trois réveils sur la table ! Ils sont réglés à 2 h 30, 2 h 35 et 2 h 40.':'Un petit réveil qui vibre, sous l’oreiller. Silencieux !',f:V=>V.alarm==='fort'?['reveil']:['vibre']},
   {z:'flour',name:'le sac',t:V=>'Un sac de farine ouvert… et de la farine sur tout le divan.',f:V=>['farine']},
   {z:'bike',name:'le vélo',t:V=>'Un vélo avec des pneus d’hiver. Il est encore plein de neige.',f:V=>['velo']},
   {z:'jar',name:'le pot',t:V=>'Un pot avec une étiquette : « GÉRARD ». C’est… du levain ?',f:V=>['nochat']},
   {z:'book',name:'le cahier',t:V=>'Un vieux cahier de recettes de sa grand-mère, plein de taches de sauce.',f:V=>['cuisine']}]}
},
/* ------------------------------------------------------------------ Chloé ------------------------------------------------------------------ */
{id:'chloe',name:'Chloé',g:'f',age:24,job:'influenceuse',look:{body:1,eyes:6,hair:[5,3],outfit:[4,3]},col:'#e0588a',
 vary:{chat:[true,true,false]},
 avail:[[0,19,22],[1,17,22],[2,11,22],[3,10,18]],
 msg:V=>'Coucou ! Moi, c’est Chloé, 24 ans. Je fais des vidéos de mode et de cuisine pour mes 12 000 abonnés ! Je suis drôle, sociable et toujours de bonne humeur. Je suis libre presque tout le temps : jeudi soir, vendredi soir, samedi (11 h–22 h) et dimanche (10 h–18 h). Écris-moi !',
 facts:{
  influ:{t:'Elle fait des vidéos pour ses 12 000 abonnés.',kind:'neutral'},
  chat:{t:'Elle a un chat, Croissant, qui habite avec elle.',kind:'bad',crit:['chat'],if:V=>V.chat,
    wk:{d:0,scene:'w_cat',k:'Lundi : vous le saviez, alors Croissant reste chez la mère de Chloé… mais il y a des poils sur tous ses chandails. Inès éternue toute la semaine.',u:'Lundi soir : un petit « miaou » dans la chambre de Chloé… C’est Croissant, son chat ! Inès éternue 47 fois et va dormir chez sa sœur.',mood:-3}},
  chatmere:{t:'Le chat des photos, c’est vraiment celui de sa mère.',kind:'good',crit:['chat'],if:V=>!V.chat,wk:{d:0,scene:'w_catvisit',k:'Lundi : la mère de Chloé passe avec Croissant, cinq minutes, sur le balcon. Inès reste à l’intérieur. Pas de problème !',u:'Lundi : la mère de Chloé passe avec Croissant, cinq minutes, sur le balcon. Inès reste à l’intérieur. Ouf !',mood:0}},
  retard:{t:'Elle paie souvent son loyer en retard.',kind:'bad',crit:['loyer'],wk:{d:5,scene:'w_late',k:'Le 1er : comme prévu, le loyer de Chloé arrive… le 9. Heureusement, vous aviez un plan.',u:'Le 1er : pas de loyer. Le 3 : pas de loyer. Le 9 : « Oups ! J’avais oublié ! » Mme Tremblay n’est pas contente.',mood:-2}},
  fetes:{t:'Elle organise une fête chaque vendredi.',kind:'neutral',wish:{drole:1,calme:-1},wk:{d:4,scene:'w_party',k:'Vendredi : la fête de Chloé ! Vous aviez acheté des bouchons d’oreilles pour Inès.',u:'Vendredi : trente personnes dans le salon, un DJ, et quelqu’un dans la baignoire. Inès part à 6 h… elle n’a pas dormi.',mood:-1}},
  drole:{t:'Elle est très drôle et toujours de bonne humeur.',kind:'good',wish:{drole:1},wk:{d:1,scene:'w_video',k:'Mardi : Chloé fait une vidéo de cuisine avec Inès. 50 000 vues ! Inès est célèbre.',u:'Mardi : Chloé fait une vidéo de cuisine avec Inès. 50 000 vues ! Inès est célèbre.',mood:2}},
  gateau:{t:'Elle cuisine… surtout pour ses vidéos.',kind:'neutral',wish:{cuisine:0},wk:{d:2,scene:'w_cake',k:'Mercredi : un gâteau magnifique… pour la caméra. Personne n’a le droit d’y toucher.',u:'Mercredi : Chloé prépare un gâteau magnifique… pour la caméra. Personne n’a le droit d’y toucher !',mood:0}},
  studio:{t:'Elle filme dans le salon, avec de grosses lampes.',kind:'neutral',wk:{d:3,scene:'w_studio',k:'Jeudi : le salon est maintenant un studio, comme prévu. Il y a des lampes partout.',u:'Jeudi : le salon est maintenant un studio. Il y a des lampes partout et un fond vert devant la télé !',mood:-1}},
  stable:{t:'Elle adore le quartier et veut rester longtemps.',kind:'good'},
  yoga:{t:'Elle fait du yoga… pour ses vidéos.',kind:'neutral',wish:{sport:1}},
  tard:{t:'Elle se couche vers 2 h du matin.',kind:'neutral',wish:{calme:-1}}
 },
 ans:{
  habite:V=>({a:'J’habite avec deux colocs sur le Plateau. C’est super, mais ma chambre est trop petite pour mes lampes !',f:['studio']}),
  travail:V=>({a:'Je suis influenceuse ! Je fais des vidéos de mode et de cuisine. Et je travaille dans un café le week-end.',f:['influ'],note:{m:['{S} fait des vidéos.','{S} est influenceuse.','{S} fait des vidéos de mode et de cuisine.'],v:['fait','est']}}),
  leve:V=>({a:'Je me lève vers 10 h. Le matin, ce n’est pas mon moment !'}),
  couche:V=>({a:'Je me couche… tard ! Vers 1 h ou 2 h. Mais je suis très silencieuse, promis.',f:['tard']}),
  animaux:V=>V.chat?({a:'Euh… non, non ! Le chat sur mes photos ? C’est le chat de ma mère. Il s’appelle Croissant.'})
                   :({a:'Non. Le chat sur mes photos, c’est Croissant, le chat de ma mère. Je vais le voir le dimanche.',f:['chatmere']}),
  musique:V=>({a:'J’écoute de la musique tout le temps ! Et le vendredi, je fais une petite fête… avec un DJ.',f:['fetes'],note:{m:['{S} fait une fête le vendredi.','{S} organise une fête le vendredi.','{S} fait des fêtes le vendredi.','{S} organise des fêtes le vendredi.'],v:['fait','organise']}}),
  cuisine:V=>({a:'Oui ! Je fais des vidéos de cuisine. Mais après la vidéo… on mange de la pizza.',f:['gateau']}),
  amis:V=>({a:'Oh oui ! J’adore recevoir. Chaque vendredi, j’organise une petite fête. Petite… ou pas !',f:['fetes']}),
  loyer:V=>({a:'Euh… presque toujours ! Parfois j’oublie, mais je paie toujours à la fin.',f:['retard'],note:{m:['{S} oublie parfois son loyer.','{S} oublie parfois de payer son loyer.','{S} paie parfois son loyer en retard.','{S} ne paie pas toujours son loyer à temps.'],v:['oublie','paie']}}),
  menage:V=>({a:'Oui, pour les vidéos, tout doit être beau. Mais ma chambre… c’est autre chose.'}),
  sport:V=>({a:'Je fais du yoga chaque matin… enfin, chaque midi. Pour mes abonnés !',f:['yoga']}),
  quitte:V=>V.chat?({a:'Mes colocs sont allergiques à… euh… à la musique forte. Oui, c’est ça.'}):({a:'Mes colocs voulaient plus de calme. Moi, je voulais plus de fêtes !',f:['fetes']}),
  ancien:V=>({a:'Je trouvais mes colocs gentils, mais un peu ennuyants. Ils se couchaient à 21 h !'}),
  petit:V=>({a:'Quand j’étais petite, je faisais des spectacles dans le salon. Je voulais déjà être célèbre !',f:['drole']}),
  weekend:V=>({a:'Le samedi, je travaille au café. Le samedi soir, je sors avec mes amis !'}),
  futur:V=>({a:'L’année prochaine, j’aurai 50 000 abonnés ! Et je resterai dans le quartier, j’adore Montréal.',f:['stable']}),
  coloc:V=>({a:'J’aimerais une coloc fun, avec des gens qui veulent être dans mes vidéos !',f:['drole']})
 },
 posts:V=>[V.chat?{scene:'p_cat_home',cap:'Croissant et moi, dimanche matin, dans mon lit. Mon coloc préféré !',f:['chat']}:{scene:'p_cat_mom',cap:'Chez maman ! Croissant est tellement content de me voir.',f:['chatmere']},
   {scene:'p_party',cap:'Vendredi = soirée chez moi ! On était trente !',f:['fetes']},{scene:'p_cake',cap:'Nouvelle vidéo : le gâteau arc-en-ciel ! (Personne ne l’a mangé.)',f:['gateau','drole']}],
 ref:{who:'Jérémie, son ancien coloc',a:V=>V.chat?'Chloé est super drôle ! Mais attention : son chat Croissant dort dans tous les lits. Et le loyer… elle l’oubliait souvent.':'Chloé ? La meilleure ambiance ! Mais le loyer, elle l’oubliait souvent. Et les fêtes du vendredi… je dormais chez mon frère.',f:V=>V.chat?['chat','retard']:['retard','fetes']},
 gossip:{who:'Mme Roy, sa voisine',a:V=>V.chat?'La jeune fille avec le chat gris ? Il miaule toute la nuit à la fenêtre !':'Les fêtes du vendredi… je connais toutes les chansons maintenant !',f:V=>V.chat?['chat']:['fetes']},
 room:{style:'chloe',clues:[
   {z:'bed',name:'le lit',t:V=>V.chat?'Sur le lit, un chat gris dort. Sur son collier : « CROISSANT ». Il n’a pas l’air d’être en visite…':'Sur le lit, un coussin en forme de croissant. Très mignon.',f:V=>V.chat?['chat']:[]},
   {z:'bowl',name:'le bol',t:V=>V.chat?'Un bol avec écrit « Croissant » et des croquettes fraîches.':'Un bol vide, très propre. Pour les visites du chat de sa mère ?',f:V=>V.chat?['chat']:['chatmere']},
   {z:'lamps',name:'les lampes',t:V=>'Trois grosses lampes et une caméra : c’est un vrai studio !',f:V=>['studio','influ']},
   {z:'balloons',name:'les ballons',t:V=>'Des ballons et des confettis de la dernière fête.',f:V=>['fetes']},
   {z:'letter',name:'la lettre',t:V=>'Une lettre de sa propriétaire : « DEUXIÈME AVIS – LOYER EN RETARD ».',f:V=>['retard']}]}
},
/* ------------------------------------------------------------------ Hugo ------------------------------------------------------------------ */
{id:'hugo',name:'Hugo',g:'m',age:30,job:'comptable et magicien',look:{body:7,eyes:2,hair:[6,1],outfit:[2,2]},col:'#3d6a8a',
 vary:{colombe:[true,false]},
 avail:[[0,19,22],[2,9,12],[2,19,22],[3,14,20]],
 msg:V=>'Bonjour. Je m’appelle Hugo, j’ai 30 ans. Je suis comptable le jour et magicien le soir. Je suis calme, discret et très organisé. Je paie toujours mon loyer le premier du mois. Je suis libre jeudi soir (19 h–22 h), samedi matin (9 h–12 h), samedi soir (19 h–22 h) et dimanche après-midi (14 h–20 h).',
 facts:{
  compt:{t:'Il est comptable le jour et magicien le soir.',kind:'neutral'},
  loyer:{t:'Il paie son loyer le premier du mois, toujours.',kind:'good',crit:['loyer'],wk:{d:5,scene:'w_rent',k:'Le 1er : Hugo paie le loyer à 0 h 01. Avec un reçu.',u:'Le 1er : Hugo paie le loyer à 0 h 01. Avec un reçu.',mood:1}},
  calme:{t:'Il est calme et discret.',kind:'good',wish:{calme:1}},
  magie:{t:'Il fait des tours de magie… partout.',kind:'good',wish:{drole:1},wk:{d:1,scene:'w_magic',k:'Mardi : au déjeuner, Hugo sort une pièce de l’oreille d’Inès. Puis ta brosse à dents disparaît. Où est-elle ?!',u:'Mardi : au déjeuner, Hugo sort une pièce de l’oreille d’Inès. Puis ta brosse à dents disparaît. Où est-elle ?!',mood:1}},
  micro:{t:'Il a « emprunté » le micro-ondes de son ancien coloc pour un spectacle.',kind:'neutral',wk:{d:3,scene:'w_micro',k:'Jeudi : le micro-ondes disparaît… et revient deux heures plus tard. Vous le saviez : c’était pour un spectacle.',u:'Jeudi : le micro-ondes a disparu ! Hugo sourit : « Magie ! » Il revient samedi, avec un lapin dedans. (Un lapin en peluche.)',mood:0}},
  colombe:{t:'Il a une colombe, Houdini, qui roucoule à 5 h du matin.',kind:'bad',crit:['bruit'],if:V=>V.colombe,
    wk:{d:0,scene:'w_dove',k:'Lundi : Houdini dort dans une boîte spéciale, sans bruit. Vous aviez prévu le coup !',u:'Lundi, 5 h : ROUCOU ! ROUCOU ! Houdini la colombe réveille Inès une heure trop tôt.',mood:-2}},
  peluche:{t:'La colombe de ses photos est en peluche !',kind:'good',if:V=>!V.colombe,wk:{d:0,scene:'w_dove',k:'Lundi : Hugo présente Houdini… une colombe en peluche. Elle « vole » pendant un tour de magie. Bravo !',u:'Lundi : Hugo présente Houdini… une colombe en peluche ! Elle « vole » pendant un tour de magie. Tout le monde applaudit.',mood:1}},
  stable:{t:'Il veut rester longtemps : il déteste les déménagements.',kind:'good'},
  soupe:{t:'Il ne cuisine pas : il mange toujours la même soupe.',kind:'neutral',wish:{cuisine:-1},wk:{d:2,scene:'w_soup',k:'Mercredi : soupe aux tomates. Jeudi : soupe aux tomates. Tu le savais !',u:'Mercredi : soupe aux tomates. Jeudi : soupe aux tomates. Vendredi : … devine !',mood:0}},
  proprio:{t:'Il s’entend très bien avec les propriétaires.',kind:'good',wk:{d:6,scene:'w_landlady',k:'Dimanche : Mme Tremblay visite l’appart. Hugo lui fait un tour de magie : elle répare enfin la fenêtre !',u:'Dimanche : Mme Tremblay visite l’appart. Hugo lui fait un tour de magie : elle répare enfin la fenêtre !',mood:2}},
  nochat:{t:'Il n’a pas de chat.',kind:'good',crit:['chat']},
  jongle:{t:'Il jongle tous les jours… avec des assiettes.',kind:'neutral',wish:{sport:1}}
 },
 ans:{
  habite:V=>({a:'J’habite seul, au-dessus d’un magasin de magie. Mais le propriétaire vend l’immeuble.'}),
  travail:V=>({a:'Je suis comptable dans une banque. Le soir, je fais des spectacles de magie pour les enfants.',f:['compt'],note:{m:['{S} est comptable.','{S} est comptable dans une banque.','{S} est comptable et magicien.'],v:['est']}}),
  leve:V=>({a:'Je me lève à 7 h, comme tous les jours. Je suis très régulier.',f:['calme']}),
  couche:V=>({a:'Je me couche à 23 h, après mes répétitions… en silence, bien sûr.',f:['calme']}),
  animaux:V=>V.colombe?({a:'Oui… une colombe. Elle s’appelle Houdini. Elle est très gentille… et très matinale.',f:['colombe','nochat'],note:{m:['{S} a une colombe.','{S} a une colombe qui s’appelle Houdini.'],v:['a']}})
                      :({a:'Non. Houdini, sur mes photos ? C’est une colombe en peluche. Elle est très obéissante !',f:['peluche','nochat'],note:{m:['{S} n’a pas d’animaux.','{S} n’a pas d’animal.','{S} a une colombe en peluche.'],v:['a']}}),
  musique:V=>({a:'Non. Seulement la musique de mes spectacles, avec des écouteurs.',f:['calme']}),
  cuisine:V=>({a:'Je fais une très bonne soupe aux tomates. Tous les jours. Seulement celle-là.',f:['soupe']}),
  amis:V=>({a:'Rarement. Parfois, des magiciens viennent répéter. Ils sont très discrets… ils disparaissent.'}),
  loyer:V=>({a:'Toujours le premier du mois. Je suis comptable : les chiffres, c’est ma passion !',f:['loyer'],note:{m:['{S} paie son loyer le premier du mois.','{S} paie toujours son loyer le premier du mois.','{S} paie toujours son loyer à temps.','{S} paie son loyer à temps.'],v:['paie']}}),
  menage:V=>({a:'Oui. Je range tout… parfois trop bien. On ne trouve plus rien !'}),
  sport:V=>({a:'Je jongle tous les jours. Avec des balles, des oranges… des assiettes.',f:['jongle','magie']}),
  quitte:V=>({a:'Mon propriétaire vend l’immeuble. Et mon ancien coloc… parlons d’autre chose.'}),
  ancien:V=>({a:'Je trouvais mon ancien coloc sympathique. Mais il n’avait pas le sens de l’humour… surtout pour son micro-ondes.',f:['micro']}),
  petit:V=>({a:'Quand j’étais petit, je faisais des tours de magie à mes parents. Je faisais disparaître les légumes de mon assiette !',f:['magie']}),
  weekend:V=>({a:'Le samedi matin, je fais mes comptes. Le samedi soir, je fais un spectacle dans un café.'}),
  futur:V=>({a:'L’année prochaine, je ferai un grand spectacle au festival Juste pour rire ! Et je resterai ici, j’espère.',f:['stable'],note:{m:['{S} fera un spectacle au festival Juste pour rire.','{S} fera un grand spectacle.','{S} fera un spectacle au festival.'],v:['fera']}}),
  coloc:V=>({a:'J’aimerais une coloc calme, où on respecte les affaires des autres. Et un public pour mes tours !',f:['calme','proprio']})
 },
 posts:V=>[{scene:V.colombe?'p_dove':'p_dove_plush',cap:V.colombe?'Houdini et moi, ce soir au café. Elle a volé jusqu’au plafond !':'Houdini a fait un tabac ce soir ! (Personne n’a vu qu’elle est en peluche.)',f:[V.colombe?'colombe':'peluche']},
   {scene:'p_soup',cap:'Souper de ce soir : soupe aux tomates. Comme hier. Comme demain.',f:['soupe']},{scene:'p_micro',cap:'Le tour de la « boîte qui disparaît » ! Merci à mon coloc pour le micro-ondes.',f:['micro','magie']}],
 ref:{who:'Benoît, son ancien coloc',a:V=>'Hugo ? Très calme, toujours à l’heure pour le loyer. Mais il a fait disparaître mon micro-ondes pendant une semaine !'+(V.colombe?' Et sa colombe… ROUCOU à 5 h du matin !':''),f:V=>V.colombe?['loyer','micro','colombe']:['loyer','micro','calme']},
 gossip:{who:'M. Dubé, le vendeur du magasin de magie',a:V=>V.colombe?'Hugo ? Mon meilleur client. Il achète des graines pour sa colombe chaque semaine.':'Hugo ? Il a acheté notre colombe en peluche la plus réaliste. Elle bouge même les ailes !',f:V=>V.colombe?['colombe']:['peluche']},
 room:{style:'hugo',clues:[
   {z:'cage',name:'la cage',t:V=>V.colombe?'Une cage avec une vraie colombe blanche. « Roucou ! »':'Une cage avec une colombe… en peluche. Elle a une petite pile dans le dos.',f:V=>V.colombe?['colombe']:['peluche']},
   {z:'cans',name:'les boîtes',t:V=>'Vingt boîtes de soupe aux tomates. Seulement aux tomates.',f:V=>['soupe']},
   {z:'micro',name:'le micro-ondes',t:V=>'Un micro-ondes avec une étiquette : « À BENOÎT – NE PAS FAIRE DISPARAÎTRE ».',f:V=>['micro']},
   {z:'books',name:'les cahiers',t:V=>'Des cahiers de comptes très bien rangés. Et des reçus de loyer : tous payés le 1er.',f:V=>['loyer','compt']},
   {z:'hat',name:'le chapeau',t:V=>'Un chapeau haut-de-forme. Dedans… un autre chapeau.',f:V=>['magie']}]}
},
/* ------------------------------------------------------------------ Amira ------------------------------------------------------------------ */
{id:'amira',name:'Amira',g:'f',age:23,job:'infirmière',look:{body:6,eyes:5,hair:[6,3],outfit:[5,1]},col:'#3aa6a0',
 vary:{julien:['souvent','souvent','rare']},
 avail:[[0,19,22],[1,18,21],[2,14,20],[3,10,13]],
 msg:V=>'Bonjour ! Je m’appelle Amira, j’ai 23 ans et je suis infirmière à l’hôpital. Je travaille souvent la nuit, alors je suis très discrète. Je cuisine santé et je cours tous les matins. Je suis libre jeudi soir, vendredi soir (18 h–21 h), samedi après-midi (14 h–20 h) et dimanche matin (10 h–13 h).',
 facts:{
  infirm:{t:'Elle est infirmière et travaille souvent la nuit.',kind:'neutral'},
  julien:{t:'Son copain Julien est là presque tous les jours… et il ne paie pas de loyer.',kind:'bad',wish:{calme:-1},if:V=>V.julien==='souvent',
    wk:{d:1,scene:'w_shower',k:'Mardi : Julien est là, comme prévu. Vous avez fixé une règle : trois soirs par semaine, maximum.',u:'Mardi, 7 h : un inconnu sort de la douche. « Salut, moi c’est Julien ! » Il mange ton yogourt et repart avec ta serviette.',mood:-3}},
  julienrare:{t:'Son copain Julien habite à Québec : il vient rarement.',kind:'good',if:V=>V.julien==='rare',wk:{d:4,scene:'w_julien',k:'Vendredi : Julien arrive de Québec pour la fin de semaine. Il apporte des cretons pour tout le monde !',u:'Vendredi : Julien arrive de Québec pour la fin de semaine. Il apporte des cretons pour tout le monde !',mood:1}},
  nuit:{t:'Elle dort le jour, de 9 h à 16 h.',kind:'neutral',wk:{d:2,scene:'w_sleepday',k:'Mercredi après-midi : Amira dort. Vous parlez tout bas, comme prévu.',u:'Mercredi après-midi : tu passes l’aspirateur… Amira sort de sa chambre, les yeux rouges : « Je DORS ! »',mood:-1}},
  propre:{t:'Elle est très propre et organisée.',kind:'good'},
  loyer:{t:'Elle paie toujours son loyer à temps.',kind:'good',crit:['loyer'],wk:{d:5,scene:'w_rent',k:'Le 1er : le loyer d’Amira est payé, avec un petit mot gentil.',u:'Le 1er : le loyer d’Amira est payé, avec un petit mot gentil.',mood:1}},
  cuisine:{t:'Elle cuisine des repas santé… et elle partage.',kind:'good',wish:{cuisine:1},wk:{d:3,scene:'w_lentils',k:'Jeudi : Amira prépare une soupe aux lentilles pour tout le monde. Inès en reprend trois fois.',u:'Jeudi : Amira prépare une soupe aux lentilles pour tout le monde. Inès en reprend trois fois.',mood:2}},
  course:{t:'Elle court 10 km tous les matins.',kind:'good',wish:{sport:1},wk:{d:6,scene:'w_run',k:'Dimanche matin : Amira t’invite à courir avec elle. Après 2 km, tu marches. Elle rit gentiment.',u:'Dimanche matin : Amira t’invite à courir avec elle. Après 2 km, tu marches. Elle rit gentiment.',mood:1}},
  stable:{t:'Elle a un poste permanent à l’hôpital : elle veut rester.',kind:'good'},
  nochat:{t:'Elle n’a pas d’animaux.',kind:'good',crit:['chat']},
  calme:{t:'Elle est calme et discrète.',kind:'good',wish:{calme:1}},
  serieuse:{t:'Elle est sérieuse : elle n’aime pas les fêtes.',kind:'neutral',wish:{drole:-1}}
 },
 ans:{
  habite:V=>({a:'J’habite avec ma sœur, mais elle déménage à Toronto. L’appartement est trop cher pour moi seule.'}),
  travail:V=>({a:'Je suis infirmière à l’hôpital Notre-Dame. Je travaille souvent la nuit.',f:['infirm'],note:{m:['{S} est infirmière.','{S} travaille souvent la nuit.','{S} travaille la nuit.','{S} est infirmière à l’hôpital.'],v:['est','travaille']}}),
  leve:V=>({a:'Ça dépend ! Après une nuit de travail, je me couche à 9 h et je me lève à 16 h.',f:['nuit'],note:{m:['{S} dort le jour.','{S} se lève à 16 h.','{S} se couche à 9 h.'],v:['dort','lève','couche']}}),
  couche:V=>({a:'Quand je ne travaille pas, je me couche vers 22 h. Je suis très calme.',f:['calme']}),
  animaux:V=>({a:'Non, pas d’animaux. Avec mon horaire, c’est impossible.',f:['nochat'],note:{m:['{S} n’a pas d’animaux.','{S} n’a pas d’animal.'],v:['a']}}),
  musique:V=>({a:'J’écoute de la musique avec des écouteurs. Je ne veux déranger personne.',f:['calme']}),
  cuisine:V=>({a:'Oui ! Je fais des repas santé : des soupes, des salades, du riz. Et je partage toujours !',f:['cuisine'],note:{m:['{S} cuisine des repas santé.','{S} cuisine souvent.','{S} fait des repas santé.','{S} partage ses repas.'],v:['cuisine','fait','partage']}}),
  amis:V=>V.julien==='souvent'?({a:'Pas vraiment… Il y a seulement mon copain, Julien. Il vient… de temps en temps.'}):({a:'Rarement. Mon copain Julien habite à Québec, alors il vient une fin de semaine par mois.',f:['julienrare']}),
  loyer:V=>({a:'Oui, toujours le premier. Je suis très organisée.',f:['loyer','propre'],note:{m:['{S} paie toujours son loyer à temps.','{S} paie son loyer le premier du mois.','{S} paie son loyer à temps.'],v:['paie']}}),
  menage:V=>({a:'Oui, chaque semaine. À l’hôpital, tout doit être propre… chez moi aussi !',f:['propre']}),
  sport:V=>({a:'Je cours 10 km tous les matins. Tu veux venir avec moi ?',f:['course'],note:{m:['{S} court tous les matins.','{S} court 10 km tous les matins.','{S} fait de la course.'],v:['court','fait']}}),
  quitte:V=>({a:'Ma sœur part à Toronto pour son travail. Je ne peux pas payer le loyer seule.'}),
  ancien:V=>V.julien==='souvent'?({a:'Je trouvais ma sœur super… mais elle disait que Julien était toujours là. Je ne comprends pas pourquoi !',f:['julien']}):({a:'Ma sœur est ma meilleure amie. On faisait la cuisine ensemble tous les dimanches.',f:['cuisine']}),
  petit:V=>({a:'Quand j’étais petite, je soignais mes poupées. Je voulais déjà être infirmière !'}),
  weekend:V=>V.julien==='souvent'?({a:'Le samedi, je vais au marché avec Julien. Le dimanche, je cours et je cuisine… avec Julien.',f:['julien']}):({a:'Le samedi, je vais au marché Jean-Talon. Le dimanche, je cours et je cuisine pour la semaine.',f:['cuisine']}),
  futur:V=>({a:'L’année prochaine, je resterai à l’hôpital : j’ai un poste permanent. Je ferai peut-être une maîtrise.',f:['stable']}),
  coloc:V=>({a:'J’aimerais une coloc calme, où on respecte le sommeil des autres.',f:['nuit','serieuse']})
 },
 posts:V=>[{scene:'p_run',cap:'6 h du matin : 10 km avant d’aller dormir !',f:['course']},{scene:'p_lentils',cap:'Soupe aux lentilles pour toute la semaine. Qui en veut ?',f:['cuisine']},
   V.julien==='souvent'?{scene:'p_couple',cap:'Julien et moi, encore une soirée à la maison. (Il habite presque ici !)',f:['julien']}:{scene:'p_couple',cap:'Julien est venu de Québec ! Une fin de semaine par mois, c’est court…',f:['julienrare']}],
 ref:{who:'Yasmine, sa sœur',a:V=>V.julien==='souvent'?'Amira est parfaite : propre, gentille, elle paie toujours. Mais son copain Julien… il habitait chez nous sans payer ! Il mangeait tout.':'Ma sœur ? La meilleure coloc du monde. Mais attention : quand elle dort le jour, il faut être silencieux !',f:V=>V.julien==='souvent'?['loyer','julien']:['loyer','nuit']},
 gossip:{who:'M. Nguyen, le concierge de son immeuble',a:V=>V.julien==='souvent'?'Le jeune homme, Julien ? Je pensais qu’il habitait ici ! Il a même un double des clés.':'Mademoiselle Amira ? Très discrète. Je la vois partir à l’hôpital le soir.',f:V=>V.julien==='souvent'?['julien']:['infirm','calme']},
 room:{style:'amira',clues:[
   {z:'brush',name:'les brosses à dents',t:V=>V.julien==='souvent'?'Deux brosses à dents, un rasoir et un chandail d’homme sur la chaise. Hum…':'Une seule brosse à dents. Tout est parfaitement rangé.',f:V=>V.julien==='souvent'?['julien']:['propre']},
   {z:'curtain',name:'les rideaux',t:V=>'Des rideaux très épais et noirs : pour dormir le jour.',f:V=>['nuit']},
   {z:'boxes',name:'les boîtes repas',t:V=>'Des boîtes repas pour toute la semaine : riz, soupe, salade.',f:V=>['cuisine']},
   {z:'bib',name:'le dossard',t:V=>'Un dossard au mur : « Marathon de Montréal – 3 h 52 ».',f:V=>['course']},
   {z:'uniform',name:'l’uniforme',t:V=>'Un uniforme d’infirmière, bien repassé, et un horaire de nuit.',f:V=>['infirm']}]}
},
/* ------------------------------------------------------------------ Léo ------------------------------------------------------------------ */
{id:'leo',name:'Léo',g:'m',age:19,job:'étudiant en informatique',look:{body:4,eyes:1,hair:[3,1],outfit:[3,3]},col:'#5aa469',
 vary:{serpent:[true,false],crie:[true,false]},
 avail:[[0,19,22],[1,18,22],[2,15,20],[3,15,20]],
 msg:V=>'Salut ! Je m’appelle Léo, j’ai 19 ans. J’étudie l’informatique à l’université. Je suis relax, drôle et je ne fais jamais de problèmes. Mes parents paient mon loyer, donc pas de stress ! Je suis libre jeudi et vendredi soir, samedi et dimanche après-midi (15 h–20 h).',
 facts:{
  etud:{t:'Il étudie l’informatique à l’université.',kind:'neutral'},
  parents:{t:'Ses parents paient son loyer, toujours à temps.',kind:'good',crit:['loyer'],wk:{d:5,scene:'w_rent',k:'Le 1er : le loyer de Léo arrive… avec un message de sa mère : « Mange des légumes, mon chéri ! »',u:'Le 1er : le loyer de Léo arrive… avec un message de sa mère : « Mange des légumes, mon chéri ! »',mood:1}},
  crie:{t:'Il joue en ligne la nuit et il crie très fort.',kind:'bad',crit:['bruit'],wish:{calme:-1},if:V=>V.crie,
    wk:{d:0,scene:'w_gamenoise',k:'Lundi, 1 h : Léo joue en ligne… avec le casque que vous lui avez acheté. Silence !',u:'Lundi, 1 h du matin : « GO GO GO ! NOOOON ! » Léo joue en ligne. Inès tape sur le mur.',mood:-2}},
  casque:{t:'Il joue avec un casque, très silencieusement.',kind:'good',crit:['bruit'],if:V=>!V.crie,wk:{d:0,scene:'w_gamequiet',k:'Lundi soir : Léo joue avec son casque. On entend seulement des petits clics.',u:'Lundi soir : Léo joue avec son casque. On entend seulement des petits clics.',mood:1}},
  serpent:{t:'Il a un serpent, Spaghetti.',kind:'bad',if:V=>V.serpent,
    wk:{d:3,scene:'w_snake',k:'Jeudi : vous saviez pour Spaghetti, alors son terrarium est bien fermé. Inès lui dit même bonjour.',u:'Jeudi matin : Inès ouvre le tiroir des ustensiles… Spaghetti, le serpent de Léo, est dedans ! Elle crie si fort que M. Côté appelle la police.',mood:-3}},
  jouet:{t:'Le « serpent » de ses photos est un jouet en caoutchouc.',kind:'neutral',if:V=>!V.serpent,wk:{d:3,scene:'w_snake',k:'Jeudi : Léo cache son serpent en caoutchouc dans le frigo. Vous le saviez : vous riez.',u:'Jeudi : Inès ouvre le frigo… un serpent ! Elle crie. C’est un jouet en caoutchouc. Léo rit pendant une heure.',mood:0}},
  nouilles:{t:'Il mange des nouilles instantanées à tous les repas.',kind:'neutral',wish:{cuisine:-1},wk:{d:2,scene:'w_noodles',k:'Mercredi : Léo cuisine… des nouilles instantanées. Il dit que c’est « gastronomique ».',u:'Mercredi : Léo cuisine… des nouilles instantanées. Il dit que c’est « gastronomique ».',mood:0}},
  drole:{t:'Il est très drôle et toujours de bonne humeur.',kind:'good',wish:{drole:1},wk:{d:1,scene:'w_games',k:'Mardi soir : Léo organise une soirée jeux de société. Même Inès gagne une partie !',u:'Mardi soir : Léo organise une soirée jeux de société. Même Inès gagne une partie !',mood:2}},
  stable:{t:'Il étudie ici encore trois ans.',kind:'good'},
  sport:{t:'Il ne fait pas de sport : « Mes doigts font de l’exercice ! »',kind:'neutral',wish:{sport:-1}},
  midi:{t:'Il se lève à midi.',kind:'neutral'},
  nochat:{t:'Il n’a pas de chat.',kind:'good',crit:['chat']},
  vaisselle:{t:'Il laisse sa vaisselle dans l’évier… pendant des jours.',kind:'bad',wk:{d:4,scene:'w_dishes',k:'Vendredi : la règle de la vaisselle fonctionne ! Léo lave… une assiette.',u:'Vendredi : l’évier est plein. Il y a quelque chose de vert dans un bol. Ça bouge ?',mood:-1}}
 },
 ans:{
  habite:V=>({a:'J’habite en résidence à l’université. Ma chambre est minuscule : mon ordi prend toute la place !'}),
  travail:V=>({a:'Je suis étudiant en informatique. Plus tard, je veux créer des jeux vidéo.',f:['etud'],note:{m:['{S} étudie l’informatique.','{S} est étudiant en informatique.','{S} étudie l’informatique à l’université.'],v:['étudie','est']}}),
  leve:V=>({a:'Je me lève à midi. Mes cours commencent à 13 h, c’est parfait !',f:['midi']}),
  couche:V=>V.crie?({a:'Je me couche vers 2 h. Le soir, je joue en ligne avec mes amis. On s’amuse beaucoup… on crie un peu.',f:['crie'],note:{m:['{S} se couche vers 2 h.','{S} se couche à 2 h.','{S} joue en ligne le soir.','{S} crie un peu la nuit.'],v:['couche','joue','crie']}})
                  :({a:'Je me couche vers 1 h. Je joue un peu en ligne, mais avec mon casque. Personne ne m’entend.',f:['casque'],note:{m:['{S} se couche vers 1 h.','{S} se couche à 1 h.','{S} joue avec un casque.'],v:['couche','joue']}}),
  animaux:V=>V.serpent?({a:'Oui ! J’ai un serpent, Spaghetti. Il est super gentil. Il dort dans un terrarium… normalement.',f:['serpent','nochat'],note:{m:['{S} a un serpent.','{S} a un serpent qui s’appelle Spaghetti.'],v:['a']}})
                      :({a:'Non. Le serpent sur mes photos ? C’est un jouet en caoutchouc. Je fais des blagues avec !',f:['jouet','nochat'],note:{m:['{S} n’a pas d’animaux.','{S} n’a pas d’animal.'],v:['a']}}),
  musique:V=>({a:'J’écoute de la musique de jeux vidéo. C’est la meilleure musique du monde !'}),
  cuisine:V=>({a:'Je fais des nouilles instantanées. Il y a quatre saveurs, alors c’est varié !',f:['nouilles'],note:{m:['{S} mange des nouilles instantanées.','{S} fait des nouilles instantanées.','{S} ne cuisine pas.','{S} ne cuisine jamais.'],v:['mange','fait','cuisine']}}),
  amis:V=>({a:'Mes amis viennent jouer à des jeux de société le mardi. Tu peux jouer avec nous !',f:['drole']}),
  loyer:V=>({a:'Oui ! Mes parents paient le premier du mois. Ma mère est très organisée.',f:['parents'],note:{m:['Ses parents paient son loyer.','Ses parents paient son loyer à temps.','Ses parents paient son loyer le premier du mois.','{S} paie toujours son loyer à temps.'],v:['paient','paie']}}),
  menage:V=>({a:'Euh… oui. Une fois par mois. Ou deux. La vaisselle, c’est plus difficile.',f:['vaisselle']}),
  sport:V=>({a:'Non. Mes doigts font de l’exercice sur le clavier, ça compte ?',f:['sport']}),
  quitte:V=>({a:'En résidence, on n’a pas le droit d’avoir… certaines choses. Et la cuisine est trop petite.'}),
  ancien:V=>V.crie?({a:'Je trouvais mon coloc de résidence cool, mais il se plaignait du bruit la nuit. Je ne sais pas pourquoi !',f:['crie']}):({a:'Je trouvais mon coloc génial. On jouait ensemble tous les soirs… en silence, avec nos casques.',f:['casque']}),
  petit:V=>({a:'Quand j’étais petit, je démontais les ordinateurs de mon père. Il n’était pas toujours content !'}),
  weekend:V=>({a:'Le samedi, je dors. Le dimanche, je joue à des jeux vidéo. Parfois, je vais chez mes parents pour manger un vrai repas.',f:['nouilles']}),
  futur:V=>({a:'L’année prochaine, je ferai un stage dans une compagnie de jeux vidéo. Et je resterai ici trois ans, jusqu’à la fin de mes études.',f:['stable'],note:{m:['{S} restera ici trois ans.','{S} fera un stage.','{S} fera un stage dans une compagnie de jeux vidéo.'],v:['restera','fera']}}),
  coloc:V=>({a:'J’aimerais une coloc relax, avec des gens qui aiment jouer. Et un bon internet !',f:['drole']})
 },
 posts:V=>[{scene:'p_snake',cap:V.serpent?'Spaghetti dit bonjour à mes abonnés !':'Mon nouveau « serpent » ! Ma mère a crié. Trop drôle.',f:[V.serpent?'serpent':'jouet']},
   {scene:'p_gaming',cap:V.crie?'3 h du matin : on a gagné le tournoi !!! Mes voisins ne sont pas contents.':'Tournoi en ligne ce soir. Casque sur la tête, silence total.',f:[V.crie?'crie':'casque']},
   {scene:'p_noodles',cap:'Souper gastronomique : nouilles poulet ET nouilles bœuf.',f:['nouilles']}],
 ref:{who:'Thomas, son coloc de résidence',a:V=>(V.crie?'Léo est super drôle, vraiment. Mais la nuit… « GO GO GO ! » à 3 h du matin. J’ai acheté des bouchons d’oreilles.':'Léo ? Le coloc le plus drôle ! La vaisselle, par contre…')+(V.serpent?' Et Spaghetti s’est échappé deux fois.':''),f:V=>(V.crie?['crie','drole']:['drole','vaisselle']).concat(V.serpent?['serpent']:[])},
 gossip:{who:'Mme Simard, la responsable de la résidence',a:V=>V.serpent?'Léo ? On a trouvé un serpent dans la salle de lavage. Les animaux sont interdits ici !':'Léo ? Gentil garçon. Il a fait peur à tout le monde avec un serpent en caoutchouc !',f:V=>V.serpent?['serpent']:['jouet']},
 room:{style:'leo',clues:[
   {z:'terra',name:'le terrarium',t:V=>V.serpent?'Un terrarium avec une lampe chaude. Dedans, un serpent orange qui te regarde. Sur la vitre : « SPAGHETTI ».':'Un terrarium vide… avec un serpent en caoutchouc et une note : « Pour faire peur à maman ».',f:V=>V.serpent?['serpent']:['jouet']},
   {z:'desk',name:'l’ordinateur',t:V=>V.crie?'Deux gros haut-parleurs et un micro. Pas de casque.':'Un casque avec micro, très confortable. Les haut-parleurs sont débranchés.',f:V=>V.crie?['crie']:['casque']},
   {z:'cups',name:'les verres',t:V=>'Une pyramide de verres de nouilles instantanées. Très impressionnante.',f:V=>['nouilles']},
   {z:'dishes',name:'la vaisselle',t:V=>'Une pile de vaisselle sale… depuis combien de jours ?',f:V=>['vaisselle']},
   {z:'games',name:'les jeux',t:V=>'Une montagne de jeux de société. Sur une boîte : « Mardi soir, 19 h ! »',f:V=>['drole']}]}
}
];
/* agreement for text about the student: {masc|fém} */
const ag=s=>s.replace(/\{([^|}]*)\|([^}]*)\}/g,(m,a,b)=>(typeof look!=='undefined'&&look.g==='f')?b:a);
