/* ============ 2 · CONTENU : offres, candidats, phrases, secrets de Montréal ============
   Ported from the Spanish 30-3Y "Se busca" (Barcelona). Companies, people and postings are invented.
   Pay is in dollars per hour; Quebec's general minimum wage is $16.60 since 1 May 2026. */
const JOBS = [
  { id: 'camp', title: 'Moniteur / monitrice de camp de jour', company: 'Camp de jour Les Écureuils', place: 'Parc La Fontaine', color: '#2BB673',
    hours: 'Juillet et août, du lundi au vendredi, de 8 h à 16 h', pay: '17 $ de l’heure',
    req: ['Avoir travaillé avec des enfants', 'Savoir jouer de la guitare ou faire du bricolage', 'Parler français et anglais'],
    desc: 'Notre camp de jour cherche des moniteurs pour l’été. Les enfants ont entre six et douze ans. Au programme : jeux, baignade, sorties et bricolage.',
    q: ['Pour quel emploi faut-il avoir travaillé avec des enfants ?', 'Quel emploi est dans un parc, du lundi au vendredi ?'],
    boss: { name: 'Jérôme', fem: false, skin: '#E8B48E', hair: '#3B2A20', style: 'short', top: '#2BB673', beard: true } },
  { id: 'sauveteur', title: 'Sauveteur / sauveteuse', company: 'Aquatique Villeray', place: 'Piscine extérieure, Villeray', color: '#E2483D',
    hours: 'De juin à août, de 11 h à 19 h', pay: '19 $ de l’heure',
    req: ['Savoir très bien nager', 'Avoir un brevet de sauveteur national', 'Avoir travaillé dans une piscine'],
    desc: 'La piscine du quartier cherche des sauveteurs pour l’été. Vous surveillerez les baigneurs et vous aiderez en cas d’urgence.',
    q: ['Pour quel emploi faut-il savoir très bien nager ?', 'Quel emploi demande un brevet de sauveteur ?'],
    boss: { name: 'Élodie', fem: true, skin: '#C98B62', hair: '#1E1612', style: 'ponytail', top: '#E2483D' } },
  { id: 'terrasse', title: 'Serveur / serveuse', company: 'Bistro Le Quai', place: 'Vieux-Port', color: '#FF9F43',
    hours: 'Le soir et la fin de semaine, de 17 h à minuit', pay: '17 $ de l’heure + pourboires',
    req: ['Avoir travaillé comme serveur ou serveuse', 'Savoir préparer des cafés et des smoothies', 'Parler anglais'],
    desc: 'Bistro avec une grande terrasse au Vieux-Port cherche des serveurs pour l’été. Beaucoup de travail, une belle ambiance et des spectacles le samedi soir.',
    q: ['Quel emploi est le soir et la fin de semaine ?', 'Pour quel emploi faut-il savoir préparer des cafés ?'],
    boss: { name: 'Marc-André', fem: false, skin: '#D9A07A', hair: '#B9B9C0', style: 'bald', top: '#FF9F43', glasses: true } },
  { id: 'velo', title: 'Guide touristique à vélo', company: 'Vélo-Découverte', place: 'Vieux-Montréal', color: '#3D7BE0',
    hours: 'Visites à 10 h et à 15 h', pay: '18,50 $ de l’heure',
    req: ['Bien connaître les quartiers de Montréal', 'Savoir parler devant un groupe', 'Parler français et anglais'],
    desc: 'Faites découvrir Montréal aux touristes à vélo : le Vieux-Montréal, le Vieux-Port et le canal de Lachine. Chaque visite dure trois heures.',
    q: ['Pour quel emploi faut-il bien connaître les quartiers de Montréal ?', 'Pour quel emploi faut-il savoir parler devant un groupe ?'],
    boss: { name: 'Sophie', fem: true, skin: '#F0C7A4', hair: '#B5562E', style: 'long', top: '#3D7BE0', earrings: true } },
  { id: 'boutique', title: 'Vendeur / vendeuse', company: 'Disquaire Le Microsillon', place: 'Rue Saint-Denis', color: '#9B5DE5',
    hours: 'L’après-midi, de 13 h à 21 h', pay: '16,60 $ de l’heure',
    req: ['Savoir utiliser la caisse', 'Connaître la musique québécoise', 'Parler anglais et espagnol'],
    desc: 'Disquaire et boutique de souvenirs cherche un vendeur pour la saison d’été. Vous accueillerez des touristes du monde entier.',
    q: ['Quel emploi demande de connaître la musique québécoise ?', 'Pour quel emploi faut-il savoir utiliser la caisse ?'],
    boss: { name: 'Pierrette', fem: true, skin: '#E3A981', hair: '#C9C9CF', style: 'bun', top: '#9B5DE5', glasses: true } },
  { id: 'cuisine', title: 'Aide-cuisinier / aide-cuisinière', company: 'Casse-croûte Chez Ginette', place: 'Marché Jean-Talon', color: '#E05297',
    hours: 'Du mardi au samedi, de 6 h à 13 h', pay: '17,50 $ de l’heure',
    req: ['Savoir cuisiner', 'Avoir travaillé dans une cuisine', 'Connaître les produits du marché'],
    desc: 'Petit casse-croûte au marché Jean-Talon cherche un aide-cuisinier. On prépare des déjeuners et des sandwichs pour les marchands et les clients.',
    q: ['Quel emploi commence à six heures du matin ?', 'Pour quel emploi faut-il savoir cuisiner ?'],
    boss: { name: 'Ginette', fem: true, skin: '#B97A55', hair: '#2A1C14', style: 'curly', top: '#E05297' } },
];
const JOB = id => JOBS.find(j => j.id === id);

/* one applicant per job; four are chosen each game, so the other two postings are decoys */
const APPLICANTS = [
  { id: 'lea', name: 'Léa', job: 'camp', fem: true, skin: '#F2C6A0', hair: '#5A3A22', pitch: 1.18, rate: 1.0,
    note: ['Salut ! Je m’appelle Léa et j’ai dix-sept ans.', 'J’ai gardé les enfants de mes voisins pendant deux ans.', 'Je sais jouer de la guitare et j’adore faire du bricolage.', 'L’été dernier, j’ai aidé au camp de mon école.', 'Cet été, je peux seulement travailler le jour, parce que le soir, je suivrai un cours d’anglais.'] },
  { id: 'samuel', name: 'Samuel', job: 'sauveteur', fem: false, skin: '#E0AC85', hair: '#2B1D16', pitch: .9, rate: 1.0,
    note: ['Bonjour, c’est Samuel.', 'Je nage depuis l’âge de six ans et je sais très bien nager : j’ai gagné trois compétitions.', 'L’année dernière, j’ai eu mon brevet de sauveteur national.', 'J’ai travaillé deux étés à la piscine de mon quartier.', 'Cet été, je veux être dehors, au soleil.'] },
  { id: 'karim', name: 'Karim', job: 'terrasse', fem: false, skin: '#8D5A3B', hair: '#17110E', pitch: .95, rate: 1.04,
    note: ['Allô ! Moi, c’est Karim.', 'J’ai travaillé comme serveur au restaurant de mon oncle.', 'Je sais préparer des cafés, des jus et des smoothies.', 'Je parle bien anglais, parce que j’ai habité un an à Toronto.', 'Travailler le soir et la fin de semaine, ça ne me dérange pas.'] },
  { id: 'florence', name: 'Florence', job: 'velo', fem: true, skin: '#E8B48E', hair: '#1E1612', pitch: 1.1, rate: 1.02,
    note: ['Bonjour ! Je m’appelle Florence et je suis de Montréal.', 'Je connais très bien le Vieux-Montréal et le Plateau : j’y habite depuis toujours.', 'Je sais parler devant un groupe : l’année dernière, j’ai présenté un projet devant toute l’école.', 'Je vais partout à vélo.', 'Je parle français, anglais et un peu d’espagnol.'] },
  { id: 'maude', name: 'Maude', job: 'boutique', fem: true, skin: '#F0C7A4', hair: '#8A5A2B', pitch: 1.05, rate: .98,
    note: ['Bonjour, je m’appelle Maude.', 'J’ai travaillé dans une librairie, alors je sais utiliser la caisse.', 'Je connais bien la musique québécoise : j’écoute des chansonniers québécois tous les jours.', 'Je parle anglais et espagnol : ma mère est mexicaine.', 'Le matin, j’ai des cours, alors je préfère travailler l’après-midi.'] },
  { id: 'hugo', name: 'Hugo', job: 'cuisine', fem: false, skin: '#B97A55', hair: '#17110E', pitch: .85, rate: .98,
    note: ['Bonjour, c’est Hugo.', 'J’adore cuisiner : je sais faire de la poutine, des crêpes et de la tourtière.', 'J’ai travaillé dans la cuisine d’un hôtel à Québec.', 'Je connais bien le marché Jean-Talon, parce que j’y vais chaque samedi avec ma grand-mère.', 'Je me lève très tôt. Pas de problème !'] },
];

/* savoir vs connaître sort: drawn from what the applicants said */
const SC_ITEMS = [
  ['très bien nager', 's'], ['jouer de la guitare', 's'], ['utiliser la caisse', 's'], ['préparer des cafés', 's'], ['faire de la poutine', 's'], ['parler devant un groupe', 's'], ['où est la piscine', 's'], ['que le travail commence à six heures', 's'],
  ['le Vieux-Montréal', 'c'], ['la musique québécoise', 'c'], ['le marché Jean-Talon', 'c'], ['les enfants de mes voisins', 'c'], ['très bien Montréal', 'c'], ['beaucoup de monde dans le quartier', 'c'], ['le parc La Fontaine', 'c'], ['la directrice du camp', 'c'],
];

const GEMS = [
  { id: 'croix', t: 'La croix du mont Royal', es: 'La croix illuminée du mont Royal mesure plus de trente mètres. Elle est là depuis 1924, et on la voit de presque partout en ville.', en: 'The lit cross on Mount Royal is over 30 metres tall. It has stood there since 1924 and can be seen from almost everywhere in the city.' },
  { id: 'stade', t: 'Le Stade olympique', es: 'Le Stade olympique a été construit pour les Jeux olympiques de 1976. Sa tour, haute de 165 mètres, est la plus haute tour inclinée du monde.', en: 'The Olympic Stadium was built for the 1976 Olympic Games. Its 165-metre tower is the tallest inclined tower in the world.' },
  { id: 'escaliers', t: 'Les escaliers extérieurs', es: 'Sur le Plateau, beaucoup de maisons ont des escaliers à l’extérieur. Comme ça, on gagnait de la place à l’intérieur des logements.', en: 'On the Plateau, many houses have outdoor staircases. Putting the stairs outside left more room inside the flats.' },
  { id: 'bagels', t: 'Les bagels de Montréal', es: 'Les bagels de Montréal sont plus petits et plus sucrés que ceux de New York. On les fait bouillir dans de l’eau avec du miel, puis on les cuit au four à bois.', en: 'Montreal bagels are smaller and sweeter than New York ones. They are boiled in honey-sweetened water, then baked in a wood-fired oven.' },
  { id: 'demenagement', t: 'Le 1er juillet', es: 'Au Québec, beaucoup de baux se terminent le 30 juin. Alors, des milliers de personnes déménagent le 1er juillet : c’est la journée du déménagement !', en: 'In Quebec, many leases end on June 30, so thousands of people move on July 1: it is known as Moving Day.' },
  { id: 'bonjourhi', t: 'Bonjour-hi !', es: 'À Montréal, beaucoup de gens parlent français et anglais. Dans les magasins, on entend souvent « Bonjour-hi ! » pour accueillir les clients dans les deux langues.', en: 'Many Montrealers speak French and English. In shops you often hear “Bonjour-hi!”, a greeting in both languages at once.' },
];
