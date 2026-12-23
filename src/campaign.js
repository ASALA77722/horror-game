export const INVENTORY_CAPACITY = 8;
export const CODE_ARCHIVE = '7314';
export const BOOK_ORDER = ['moon', 'eye', 'sun'];
export const DOOR_ORDER = ['sun', 'moon', 'eye'];
export const VALVE_ORDER = ['two', 'one', 'three'];

export const CAMPAIGN_CHAPTERS = [
  { id:1, title:'La disparition', place:'Arrêt de bus · Chambre du réveil', description:'Retrouvez les premières traces d’Élise sans vous fier à toutes les voix.', available:true, image:'house-bedroom.jpg' },
  { id:2, title:'Les pièces condamnées', place:'Maison de Madame Veyre', description:'Fouillez la maison et ouvrez les pièces que la vieille dame a fermées.', available:true, image:'house-hall.jpg' },
  { id:3, title:'Le sous-sol', place:'Caves et archives', description:'Rassemblez les documents qui ouvrent les archives.', available:false, image:'house-cellar.jpg' },
  { id:4, title:'L’extérieur', place:'Jardin · Forêt · Dépendance', description:'Cherchez les outils et une seconde entrée dans le domaine.', available:false },
  { id:5, title:'Les secrets', place:'Grenier · Passage de la bibliothèque', description:'Reconstituez la photographie et décodez les messages.', available:false },
  { id:6, title:'La présence', place:'Ancien bâtiment', description:'Découvrez qui parle dans les murs et réactivez le mécanisme.', available:false },
  { id:7, title:'La vérité', place:'Archives et tunnels', description:'Comparez les preuves et décidez ce que vous voulez savoir.', available:false },
  { id:8, title:'Le sauvetage', place:'Chambre finale · Jardin', description:'Libérez Élise et rejoignez la sortie ensemble.', available:false },
];

const item=(id,name,type,description,extra={})=>({id,name,type,description,weight:1,...extra});
export const ITEMS = {
  flashlight:item('flashlight','Lampe torche','tool','Une lampe fiable. F pour l’allumer. Les piles s’épuisent dans le noir.'),
  photo:item('photo','Photographie d’Élise','photo','Une photographie de Thomas et de sa fille. Au dos : « Papa, je t’attends. »'),
  recorder:item('recorder','Magnétophone','tool','Un magnétophone à piles. M pour écouter une cassette trouvée.'),
  bottle:item('bottle','Bouteille vide','tool','Une bouteille en verre. G pour la lancer et créer une diversion.'),
  houseKey:item('houseKey','Clé de la chambre finale','key','Une petite clé gravée d’une étoile. Elle n’ouvre pas les autres portes.'),
  brassKey:item('brassKey','Clé du sous-sol','key','Une clé en laiton, marquée d’un escalier.'),
  gardenKey:item('gardenKey','Clé du jardin','key','Une clé verte retrouvée dans les archives du sous-sol.'),
  atticKey:item('atticKey','Clé du grenier','key','Une clé de fer attachée à une étiquette : GRENIER.'),
  fuse:item('fuse','Fusible','tool','Un fusible intact. Il manque au tableau électrique de l’ancien bâtiment.'),
  wrench:item('wrench','Clé à molette','tool','Un outil rouillé mais utilisable pour le mécanisme des tunnels.'),
  battery:item('battery','Piles','consumable','Deux piles neuves. Utiliser pour recharger la lampe à 100 %.'),
  tape:item('tape','Cassette 05','tape','Une bande marquée 05. Elle contient quatre coups puis une voix distante.'),
  note:item('note','Mot de la table de nuit','document','« Thomas, si tu te réveilles ici, ne crois pas la première voix. Cherche mon plan dans le hall. — É. »'),
  plan:item('plan','Plan du domaine','document','Le dessin montre le hall, le sous-sol, le jardin, le grenier et les tunnels. Une flèche indique : « La chambre n’est pas au rez-de-chaussée. »'),
  codeNote:item('codeNote','Note de la cuisine','document','« Le premier chiffre est le nombre de marches avant le palier : 7. Le calendrier de la chambre d’amis donne les deux suivants. »'),
  calendar:item('calendar','Calendrier du 31','document','Le 31 est entouré. Au dos : « Les deux chiffres du jour, dans l’ordre. Le dernier chiffre vient du son. »'),
  bookClue:item('bookClue','L’ordre des livres','document','« La lune écoute, l’œil regarde, le soleil ouvre. » Les trois symboles sont dessinés dans cet ordre.'),
  photoA:item('photoA','Photographie déchirée · gauche','photo','La moitié gauche d’une photographie ancienne. Une main tient une petite clé. Le bord déchiré correspond à une autre moitié.'),
  photoB:item('photoB','Photographie déchirée · droite','photo','La moitié droite d’une photographie ancienne. On distingue une porte sous un escalier et le chiffre 3.'),
  photoRestored:item('photoRestored','Photographie reconstituée','photo','La photographie reconstituée montre Thomas enfant, Veyre et une porte sous l’escalier. Au dos : « Deux coups, un coup, trois coups. Elle n’ouvre après le silence. »'),
  cipher:item('cipher','Message codé','document','« OF TVJT QBT MB WPJY. » Une note au crayon : « Chaque lettre est avancée d’un pas. »'),
  cipherKey:item('cipherKey','Alphabet du gardien','document','A → B, B → C, C → D… Pour lire le message, reculez chaque lettre d’un pas.'),
  decoded:item('decoded','Message déchiffré','document','« NE SUIS PAS LA VOIX. » Le message avertit Thomas : la voix d’Élise peut être imitée.'),
  doorOrder:item('doorOrder','Schéma des trois portes','document','Le schéma indique l’ordre : soleil, lune, œil. La bibliothèque suit un autre ordre. Une mauvaise tentative réinitialise les portes, sans les bloquer.'),
  diary:item('diary','Journal de Veyre','document','« Ils m’ont prise pour une gardienne. Je n’ai jamais voulu qu’un enfant reste ici. La présence sait imiter les voix. »'),
  truth:item('truth','Dossier de Thomas','document','« Thomas a signé le transfert. Il croyait protéger Élise. La maison a gardé sa signature et sa peur. »'),
  ribbon:item('ribbon','Ruban d’Élise','personal','Un ruban bleu usé. Élise le portait le jour de sa disparition.'),
  pendant:item('pendant','Médaillon de Veyre','personal','Un médaillon contenant une photo effacée. Il porte une inscription : « Je ne l’ai pas oubliée. »'),
  spareKey:item('spareKey','Double de la clé finale','key','Un double caché dans la remise. Il sert de récupération si la clé principale a été déposée.'),
  secretA:item('secretA','Dessin du jardin','document','Un dessin montre une étoile gravée sous le banc du jardin. Il ne fait pas partie de la route principale.'),
  secretB:item('secretB','Lettre du grenier','document','« Si tu trouves les trois marques, la maison te laissera voir ce qu’elle a vraiment pris. »'),
  secretC:item('secretC','Registre effacé','document','Le dernier nom effacé est celui d’Élise. Une étoile à côté indique le troisième indice secret.'),
};

export const DOCUMENTS = Object.fromEntries(Object.values(ITEMS).filter(i=>i.type==='document'||i.type==='photo').map(i=>[i.id,i]));
export const KEY_ITEMS = new Set(['houseKey','brassKey','gardenKey','atticKey','spareKey']);
export const SHARED_ITEMS = new Set(['houseKey','brassKey','gardenKey','atticKey','spareKey','fuse','wrench','recorder','tape']);
export const ITEM_IDS = new Set(Object.keys(ITEMS));

export const ZONES = [
  {id:'bedroom',name:'Chambre du réveil',region:'house',surface:'wood',x:4.3,z:4.7,w:3.4,d:5.8},
  {id:'hall',name:'Hall de la maison',region:'house',surface:'wood',x:0,z:4,w:4.5,d:7.5},
  {id:'kitchen',name:'Cuisine',region:'house',surface:'tile',x:-4,z:2.2,w:3.8,d:6},
  {id:'dining',name:'Salle à manger',region:'house',surface:'wood',x:-3.8,z:-.5,w:3.8,d:2.5},
  {id:'back-room',name:'Salle du fond',region:'house',surface:'wood',x:0,z:-5,w:11.5,d:5.5},
  {id:'west-gallery',name:'Galerie ouest',region:'house',surface:'wood',x:-10,z:0,w:4,d:26},
  {id:'east-gallery',name:'Galerie est',region:'house',surface:'wood',x:10,z:0,w:4,d:26},
  {id:'north-gallery',name:'Galerie nord',region:'house',surface:'wood',x:0,z:-12,w:4,d:8},
  {id:'landing',name:'Palier des escaliers',region:'house',surface:'wood',x:0,z:-19,w:8,d:6},
  {id:'office',name:'Bureau',region:'house',surface:'wood',x:-17,z:-4,w:8,d:8},
  {id:'living',name:'Salon',region:'house',surface:'wood',x:-17,z:4,w:8,d:8},
  {id:'bathroom-west',name:'Salle de bains ouest',region:'house',surface:'tile',x:-17,z:-12,w:8,d:6},
  {id:'guest',name:'Chambre d’amis',region:'house',surface:'wood',x:-17,z:12,w:8,d:6},
  {id:'sealed',name:'Chambre condamnée',region:'house',surface:'wood',x:17,z:4,w:8,d:8},
  {id:'abandoned',name:'Chambre abandonnée',region:'house',surface:'wood',x:17,z:-4,w:8,d:8},
  {id:'bathroom-east',name:'Salle de bains est',region:'house',surface:'tile',x:17,z:-12,w:8,d:6},
  {id:'linen',name:'Lingerie',region:'house',surface:'wood',x:17,z:12,w:8,d:6},
  {id:'secret',name:'Passage de la bibliothèque',region:'house',surface:'wood',x:-25,z:4,w:6,d:6},
  {id:'cellar',name:'Couloir du sous-sol',region:'cellar',surface:'stone',x:0,z:-52,w:4,d:18},
  {id:'wine',name:'Cave à vin',region:'cellar',surface:'stone',x:-7,z:-48,w:8,d:8},
  {id:'reserve',name:'Réserve',region:'cellar',surface:'stone',x:7,z:-48,w:8,d:8},
  {id:'boiler',name:'Chaufferie',region:'cellar',surface:'metal',x:-7,z:-57,w:8,d:8},
  {id:'archive',name:'Archives du sous-sol',region:'cellar',surface:'stone',x:7,z:-57,w:8,d:8},
  {id:'boiler-end',name:'Salle des machines',region:'cellar',surface:'metal',x:0,z:-65,w:8,d:6},
  {id:'attic',name:'Grenier',region:'attic',surface:'wood',x:40,z:-24,w:8,d:14},
  {id:'attic-storage',name:'Stockage du grenier',region:'attic',surface:'wood',x:48,z:-23,w:8,d:8},
  {id:'attic-secret',name:'Réduit du grenier',region:'attic',surface:'wood',x:32,z:-23,w:8,d:8},
  {id:'garden',name:'Jardin',region:'garden',surface:'grass',x:0,z:22,w:22,d:24},
  {id:'garage',name:'Garage',region:'garden',surface:'stone',x:-15,z:20,w:8,d:10},
  {id:'shed',name:'Remise du jardin',region:'garden',surface:'wood',x:15,z:20,w:8,d:10},
  {id:'forest',name:'Forêt de Val-Brume',region:'forest',surface:'grass',x:0,z:47,w:36,d:30},
  {id:'outbuilding',name:'Dépendance abandonnée',region:'forest',surface:'wood',x:-17,z:43,w:8,d:8},
  {id:'old-building',name:'Ancien bâtiment',region:'forest',surface:'stone',x:17,z:53,w:10,d:10},
  {id:'tunnels',name:'Tunnels',region:'tunnels',surface:'stone',x:0,z:-99,w:24,d:26},
  {id:'final',name:'Chambre finale',region:'tunnels',surface:'stone',x:0,z:-117,w:10,d:8},
];

export function zoneAt(x,z) {
  const find=id=>ZONES.find(zone=>zone.id===id);
  const found=ZONES.filter(zone=>Math.abs(x-zone.x)<=zone.w/2&&Math.abs(z-zone.z)<=zone.d/2).sort((a,b)=>a.w*a.d-b.w*b.d)[0];
  if(found)return found;
  if(x>=-6.1&&x<=6.1&&z>=-8.1&&z<=10){
    if(x>2.4&&z>1.7&&z<8)return find('bedroom');
    if(x<-2.1&&z>=-.8&&z<=5.2)return find('kitchen');
    if(x<-1.9&&z<-.8&&z>=-1.75)return find('dining');
    if(z<=-2.25&&z>=-8.1)return find('back-room');
    return find('hall');
  }
  if(z>=-13.5&&z<=13.5){
    if(x>=-8.1&&x<=-5.9&&Math.abs(z-4)<=1.2)return find('west-gallery');
    if(x>=5.9&&x<=8.1&&Math.abs(z)<=1.2)return find('east-gallery');
    if(x>=-13.1&&x<=-11.9){if(Math.abs(z-4)<=1.1)return find('living');if(Math.abs(z+4)<=1.1)return find('office');if(Math.abs(z+12)<=1.1)return find('bathroom-west');if(Math.abs(z-12)<=1.1)return find('guest');}
    if(x>=11.9&&x<=13.1){if(Math.abs(z-4)<=1.1)return find('sealed');if(Math.abs(z+4)<=1.1)return find('abandoned');if(Math.abs(z+12)<=1.1)return find('bathroom-east');if(Math.abs(z-12)<=1.1)return find('linen');}
    if(x>=-22.1&&x<=-20.9&&Math.abs(z-4)<=1.1)return find('living');
  }
  if(z>=-62&&z<=-42){if(Math.abs(x)>=1.9&&Math.abs(x)<=3.1){if(Math.abs(z+48)<=1.1)return find(x<0?'wine':'reserve');if(Math.abs(z+57)<=1.1)return find(x<0?'boiler':'archive');}if(Math.abs(x)<=1&&Math.abs(z+61.5)<=.8)return find('boiler-end');}
  if(z>=-27&&z<=-19&&((Math.abs(x-35.5)<=.6)||(Math.abs(x-44.5)<=.6)))return find(x<40?'attic-secret':'attic-storage');
  if(z>=-113&&z<=-106&&Math.abs(x)<=1.1)return find('tunnels');
  if(x>=-11.1&&x<=11.1&&z>=9.8&&z<=34.2)return find('garden');
  if(x>=-18.5&&x<=18.5&&z>=31.8&&z<=62.2)return find('forest');
  return {id:'outside',name:'Domaine de Veyre',region:z>30?'forest':'house',surface:z>10?'grass':'wood'};
}
export function regionAt(x,z) { return zoneAt(x,z).region; }
export function chapterFor(state) { const f=state.flags||{};if(f.finalUnlocked)return 8;if(f.truthKnown&&(f.presenceHeard||f.mechanismSolved))return 7;if(f.presenceHeard)return 6;if(f.atticSolved||f.atticEntered)return 5;if(f.cellarSolved)return 4;if(f.cellarUnlocked)return 3;if(f.noteRead||f.planRead)return 2;return 1; }
export function objectiveFor(state) {
  const f = state.flags || {};
  if (f.houseEscaped) return 'Vous avez quitté le domaine avec Élise. Merci d’avoir joué !';
  if (f.daughterRescued) return 'Rejoindre la sortie du jardin avec Élise : tout droit vers le portail sud.';
  if (f.finalUnlocked) return 'La chambre finale se trouve au bout des tunnels : ouvrez la cage et libérez Élise.';
  if (f.truthKnown && f.mechanismSolved) return 'Ouvrir les trois portes des tunnels dans l’ordre du schéma : soleil, lune, œil.';
  if (f.presenceHeard || f.truthKnown) return 'Ancien bâtiment : actionnez le mécanisme près du bureau (fusible + clé à molette), puis lisez le dossier.';
  if (f.atticSolved) return 'Ancien bâtiment, dans la forêt au fond à droite : lisez le bureau et cherchez le message codé.';
  if (f.atticEntered) {
    if (!hasItem(state, 'photoA')) return 'Salon (galerie ouest) : la moitié gauche de la photo est dans le coffre, contre le mur du fond.';
    if (!hasItem(state, 'photoB')) return 'Grenier : la moitié droite de la photo est dans le coffre, contre le mur sud.';
    return 'Réunir les deux moitiés de la photographie dans l’inventaire.';
  }
  if (f.cellarSolved) {
    if (!hasItem(state, 'atticKey')) return 'Jardin : fouillez le garage (à gauche) et la dépendance (dans la forêt à gauche) — la clé du grenier est sur le bureau de la dépendance.';
    return 'Monter au grenier par le palier nord (porte marquée « Grenier »).';
  }
  if (f.cellarUnlocked) {
    if (!hasItem(state, 'calendar')) return 'Chambre d’amis (galerie ouest, porte du fond) : le calendrier est sur la table de nuit, près du lit.';
    if (!hasItem(state, 'tape')) return 'Sous-sol, cave à vin (porte de gauche) : la cassette 05 est dans le tiroir, contre le mur du fond.';
    return 'Ouvrir les archives du sous-sol avec le code à 4 chiffres (cuisine + calendrier + cassette).';
  }
  if (f.noteRead || f.planRead) return 'Cuisine (à gauche du hall) : fouillez le tiroir, puis le grand placard au fond à gauche — la clé du sous-sol y est.';
  return 'Fouiller la table de nuit à côté du lit, puis le bureau du hall au fond.';
}
// Position de l’objet à trouver maintenant (repère doré dans le jeu).
export function objectiveTarget(state) {
  const f = state.flags || {};
  if (f.houseEscaped) return null;
  if (f.daughterRescued) return { x: 0, z: 30.5 };
  if (f.finalUnlocked) return { x: 0, z: -115.9 };
  if (f.truthKnown && f.mechanismSolved) return { x: 0, z: -105 };
  if (f.presenceHeard || f.truthKnown) return { x: 17, z: 50.5 };
  if (f.atticSolved) return { x: 17, z: 48.55 };
  if (f.atticEntered) {
    if (!hasItem(state, 'photoA')) return { x: -17, z: 7.55 };
    return { x: 39, z: -30.6 };
  }
  if (f.cellarSolved) {
    if (!hasItem(state, 'atticKey')) return { x: -17, z: 39.5 };
    return { x: 2.8, z: -20.5 };
  }
  if (f.cellarUnlocked) {
    if (!hasItem(state, 'calendar')) return { x: -18.55, z: 10.05 };
    if (!hasItem(state, 'tape')) return { x: -6.2, z: -51.65 };
    return { x: 1.6, z: -57 };
  }
  if (f.noteRead || f.planRead) {
    if (!state.inventory?.includes('houseKey') && !state.collected?.includes('houseKey')) return { x: -4.2, z: -0.45 };
    if (!hasItem(state, 'brassKey')) return { x: -5.55, z: 0.2 };
    return { x: 0, z: -20.5 };
  }
  return { x: 3, z: 7.35 };
}
export function hasItem(state,id) { return !!(state.inventory?.includes(id)||state.flags?.['shared_'+id]); }
export function canOpenDoor(state,door) { if(!door.key)return true;return hasItem(state,door.key)||!!(door.recovery&&hasItem(state,door.recovery)); }
export function combineItems(state,a,b) { const ids=[a,b].sort().join('+');if(ids==='photoA+photoB'&&hasItem(state,'photoA')&&hasItem(state,'photoB'))return {remove:['photoA','photoB'],add:'photoRestored',flag:'photoRestored'};if(ids==='cipher+cipherKey'&&hasItem(state,'cipher')&&hasItem(state,'cipherKey'))return {remove:['cipher','cipherKey'],add:'decoded',flag:'truthKnown'};return null; }
export function solvePuzzle(state,id,value) { const f=state.flags||{};if(id==='archive'){if(String(value).replace(/\D/g,'')!==CODE_ARCHIVE)return false;f.archiveSolved=true;f.cellarSolved=true;return true;}if(id==='bookshelf'){if(!Array.isArray(value)||value.join(',')!==BOOK_ORDER.join(','))return false;f.bookshelfOpen=true;return true;}if(id==='mechanism'){if(!Array.isArray(value)||value.join(',')!==VALVE_ORDER.join(','))return false;f.mechanismSolved=true;f.truthKnown=true;return true;}if(id==='doors'){if(!Array.isArray(value)||value.join(',')!==DOOR_ORDER.join(','))return false;f.finalUnlocked=true;return true;}return false; }
export function endingFor(state) { const f=state.flags||{};if(f.secretA&&f.secretB&&f.secretC)return 'secret';if(f.truthKnown&&f.diaryRead&&f.truthRead&&f.decodedRead)return 'truth';if(f.truthKnown&&f.diaryRead)return 'good';return 'alternative'; }
export function hintFor(state,id) { if(id==='archive')return 'Le premier chiffre vient de la cuisine (7), les deux suivants du calendrier (31), le dernier des coups de la cassette (4).';if(id==='bookshelf')return 'Le carnet indique : lune, œil, soleil.';if(id==='mechanism')return 'La photographie reconstituée du grenier donne deux coups, un coup, trois coups. Le fusible et la clé à molette sont nécessaires.';if(id==='doors')return 'Le schéma des tunnels indique : soleil, lune, œil. Une erreur réinitialise les portes.';if(id==='final')return 'La clé de la chambre est dans le tiroir de la cuisine ; un double est caché dans la remise.';if(id==='nightstand')return 'La table de nuit est juste à côté du lit, à votre droite en vous relevant.';if(id==='hall-desk')return 'Le bureau du hall se trouve au fond, juste avant le palier nord. Le plan est dessus.';if(id==='kitchen-drawer')return 'Le tiroir de la cuisine est dans le meuble au fond de la pièce, face à la porte de la salle à manger.';if(id==='kitchen-cupboard')return 'Le grand placard de la cuisine se trouve contre le mur de gauche, près du frigo.';if(id==='cellar-stairs')return 'La porte du sous-sol se trouve sous l’escalier du palier nord, tout au fond de la maison.';if(id==='calendar')return 'La chambre d’amis est dans la galerie ouest, porte du fond. Le calendrier est sur sa table de nuit.';if(id==='tape')return 'La cassette 05 est dans le tiroir de la cave à vin, contre le mur du fond, à gauche.';if(id==='atticKey')return 'La clé du grenier est sur le bureau de la dépendance, dans la forêt au fond à gauche.';if(id==='photoA')return 'Le coffre du salon est contre le mur du fond (galerie ouest, première porte).';if(id==='photoB')return 'Le coffre du grenier est contre le mur sud de la pièce.';if(id==='mechanism-target')return 'Le mécanisme est contre le mur est de l’ancien bâtiment, près du bureau.';if(id==='cipher')return 'Le message codé est dans le bureau de l’ancien bâtiment, sur le meuble au fond.';return ''; }
export function migrateLegacy(value) { return !!(value&&value.chapter===3&&!value.flags?.campaign); }
