import { CAMPAIGN_CHAPTERS } from './campaign.js';
export const CHAPTERS = CAMPAIGN_CHAPTERS;
export const LEGACY_CHAPTERS = [
  { id: 'school', title: 'L’école des absents', place: 'Parcours original · École primaire', description: 'Les cinq horloges et les règles de Madame Veyre.' },
  { id: 'house', title: 'La maison de la vieille dame', place: 'Parcours original · Maison', description: 'Le parcours court d’origine, avec sa cage et son sauvetage.' },
];

export const MEMORIES = [
  { id: 'photo', title: 'La photographie d’Élise', label: '01 / DISPARITION', text: 'Vous êtes Thomas Morel, le père d’Élise. Une vieille dame, Madame Veyre, a enlevé votre petite fille. Vous savez qu’elle la garde enfermée dans une cage, dans sa maison. Sur la photographie, Élise vous tient la main. Au dos : « Papa, je t’attends. »', hint: 'La photographie d’Élise est sur le bureau, dans le hall.' },
  { id: 'cassette', title: 'L’enregistrement de Madame Veyre', label: '02 / BANDE 05', text: '« Madame Veyre a emmené Élise. Elle la garde dans une cage, dans sa maison. Il faut retrouver la clé. » Puis un bruit de métal et une petite voix : « Papa… » Une horloge sonne à l’envers.', hint: 'Le magnétophone est dans la salle de classe, près du tableau.' },
  { id: 'drawing', title: 'Les cinq doigts', label: '03 / DESSIN D’ÉLISE', text: 'Un dessin de votre fille. Élise a écrit les cinq règles pour échapper à la vieille dame : un doigt, ne bouge plus ; deux, éteins ta lumière ; trois, détourne le regard ; quatre, cache-toi ; cinq, ne lui réponds jamais.', hint: 'Le dessin d’Élise est accroché dans le couloir, près des casiers.' },
  { id: 'clock', title: 'L’heure de l’enlèvement', label: '04 / 17 H 42', text: 'Sur le registre : « À 17 h 42, Madame Veyre a emmené la petite fille. Les cinq horloges doivent s’arrêter ensemble. » C’est aussi l’heure à laquelle le bus s’est arrêté. Les plaques indiquent la même heure pour chacune d’elles.', hint: 'Régler les cinq horloges à 17 h 42 : hall, classe, bibliothèque et infirmerie.' },
  { id: 'letter', title: 'Une lettre pour papa', label: '05 / ÉLISE', text: '« Papa, c’est Élise. La mamie m’a enfermée dans une cage dans sa maison. Elle garde la clé sur la table de la cuisine. Le passage derrière le bureau du directeur mène chez elle. Ne lui réponds pas quand elle compte. Je sais que tu viendras. »', hint: 'Le bureau du directeur s’ouvre après l’énigme des horloges.' },
];

export const RULES = [
  { fingers: 1, title: 'Ne bouge plus.', action: 'Relâchez les touches de déplacement.', key: 'still' },
  { fingers: 2, title: 'Éteins ta lumière.', action: 'Appuyez sur F pour éteindre la lampe.', key: 'light' },
  { fingers: 3, title: 'Détourne le regard.', action: 'Tournez-vous avec la souris ou R.', key: 'look' },
  { fingers: 4, title: 'Cache-toi.', action: 'Approchez-vous d’un casier et appuyez sur E.', key: 'hide' },
  { fingers: 5, title: 'Ne lui réponds jamais.', action: 'Gardez le silence. Ne choisissez aucune réponse.', key: 'silence' },
];

export const DIALOGUES = {
  intro: 'Papa… c’est Élise. La vieille dame m’a enfermée dans une cage. Elle habite la maison au bout de la route. S’il te plaît… viens me chercher.',
  count: ['Un…', 'Deux…', 'Trois…', 'Quatre…'],
  found: 'Trouvé.',
  observed: ['Tu ne retrouveras pas ta fille, Thomas.', 'Tu crois qu’elle t’attend encore ?', 'Je voulais simplement jouer.'],
  chase: ['Pourquoi tu cours ?', 'Tu respires trop fort.', 'Tu ne l’emmèneras pas.'],
  hiding: ['Je sais que tu es là…', 'Tu te caches toujours au même endroit.', 'Je suis juste à côté.'],
  imitation: ['Papa, c’est moi.', 'Tu peux sortir maintenant.', 'Elle est partie.', 'Je suis cachée dans la pièce à côté.', 'Ouvre-moi, j’ai peur.'],
};

export const DEFAULT_SETTINGS = {
  master: 75, voices: 75, effects: 75, music: 35, brightness: 55, sensitivity: 45,
  fov: 70, quality: 'high', motion: true, cameraShake: true, flash: true, subtitles: true,
  difficulty: 'normal', layout: 'zqsd', forward: 'KeyW', backward: 'KeyS', left: 'KeyA', right: 'KeyD', leanLeft: 'ArrowLeft', leanRight: 'ArrowRight',
};

export const KEY_LABELS = { KeyW: 'Z / W', KeyS: 'S', KeyA: 'Q / A', KeyD: 'D', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
