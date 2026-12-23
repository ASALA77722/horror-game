# CINQ — NE LUI RÉPONDS JAMAIS

Survival horror psychologique en première personne, entièrement en français. Vous incarnez **Thomas Morel, un père de famille** : votre petite fille **Élise** a disparu. La campagne commence à l’arrêt de bus, puis vous conduit dans le domaine de Madame Veyre. Élise n’apparaît qu’à la chambre finale, après les découvertes nécessaires. Le projet utilise **Three.js**, **Vite**, **Web Audio**, **WebSocket** et des ressources locales. Le solo ne nécessite aucun compte ; le multijoueur utilise le même serveur que le jeu.

## Lancer

```bash
npm install
npm run dev
```

Ouvrir l’URL indiquée par Vite. Pour une version de production : `npm run build`, puis `npm start` (port `5173`, ou variable `PORT`). `npm run preview` prend également en charge le multijoueur. Le serveur WebSocket est exposé sur `/multiplayer`, sur la même origine que le jeu ; aucun autre port n’est nécessaire.

## iOS / TestFlight — sans Mac

Pas besoin de Mac : le workflow GitHub **« iOS sans Mac — TestFlight »**
(`.github/workflows/ios-testflight.yml`) utilise un Mac virtuel GitHub avec Xcode pour fabriquer l'app (Capacitor, `ios/App/App.xcodeproj`, iOS 15+, iPhone et iPad) et l'envoyer sur TestFlight via une clé App Store Connect gardée dans les secrets GitHub. Deux modes : `compile_only` (vérification gratuite, sans signature) et `testflight` (envoi réel, compte Apple Developer requis). Le solo fonctionne hors ligne ; pour le multijoueur natif, renseignez la variable `VITE_MULTIPLAYER_URL` (`wss://…/multiplayer`) avant la fabrication.

Suivez pas à pas le [guide TestFlight en français](TESTFLIGHT.md) : compte Apple Developer, création de l'app et de la clé chez Apple, secrets GitHub, bouton « Run workflow », puis installation dans l'app TestFlight. Sur un vrai Mac, l'équivalent manuel reste possible : `npm ci`, `npm run ios:sync`, `npm run ios:open`.

### Alternative gratuite sur iPhone : Safari + écran d'accueil

Sans abonnement Apple, le workflow **« Jeu web gratuit — Safari iPhone »** publie le jeu sur GitHub Pages : <https://asala77722.github.io/horror-game/> (HTTPS inclus). Ouvrez cette adresse dans **Safari sur l'iPhone**, touchez **Partager → Sur l'écran d'accueil → Ajouter** : l'icône **CINQ** ouvre le jeu en plein écran, comme une app. Première visite avec internet requise, puis cache hors ligne ; le solo est complet, le multijoueur nécessite un serveur public séparé.

## Jouer

- **Nouvelle partie** : vous commencez à l’arrêt de bus, en extérieur. Le bus arrive, un conducteur normal vous attend, puis vous montez et vous asseyez. Après quelques secondes, une femme court vers les passagers : sursaut, écran noir, puis réveil progressif au petit jour dans une chambre de la maison.
- **Multijoueur** : créez une partie ou rejoignez le code à six caractères d’un ami (jusqu’à quatre joueurs). L’hôte fait arriver le bus ; tout le monde monte avant le départ. Les sièges, le sursaut, le réveil, la clé, le sauvetage et la sortie sont synchronisés. Les autres joueurs sont visibles en 3D. Le solo suit le même scénario sans autres joueurs.
- **Sélection des chapitres** : huit chapitres de campagne. Les chapitres 1 et 2 sont accessibles immédiatement ; les suivants se débloquent par les découvertes et reprennent dans leur zone de départ. Les parcours originaux de l’école et de la maison restent accessibles séparément dans le panneau des chapitres.
- **Continuer** : restaure la sauvegarde locale (chapitre, position étendue, inventaire, meubles ouverts, objets déposés, documents, clés, objectifs et fin obtenue). Les anciennes sauvegardes de la maison courte sont conservées comme parcours original.
- **Campagne** : fouillez la table de nuit puis le hall, ouvrez le sous-sol avec la clé du placard de cuisine, résolvez le code des archives, explorez le jardin et la dépendance, reconstituez la photographie du grenier, réactivez le mécanisme de l’ancien bâtiment et ouvrez les trois portes des tunnels dans le bon ordre. La chambre finale est verrouillée jusqu’aux découvertes nécessaires.
- **École originale** : récupérer la lampe et la photographie sur le bureau du hall, lire le dessin près des casiers, écouter la cassette, régler les cinq horloges à **17 h 42**, puis ouvrir le bureau du directeur et garder le silence au dernier décompte. Le passage derrière le bureau mène au parcours original de la maison.
- **Sortie** : après le sauvetage, rejoindre le portail du jardin avec Élise ; en multijoueur, tous les joueurs doivent y arriver. La maison originale conserve sa sortie au sud.

### Commandes

| Action | Touche |
| --- | --- |
| Se déplacer | ZQSD / WASD / flèches haut-bas |
| Regarder | Souris (cliquer dans le jeu pour capturer le curseur) |
| Courir | Majuscule |
| S’accroupir | Ctrl |
| Se pencher | Flèches gauche / droite (reconfigurables) |
| Interagir / sortir d’une cachette | E |
| Lampe torche | F |
| Regarder derrière soi | R maintenu |
| Retenir sa respiration dans une cachette | Espace maintenu |
| Jeter un œil depuis une cachette | P maintenu |
| Inventaire / journal | Tab / J |
| Magnétophone / lancer une bouteille | M / G |
| Bloquer une porte fermée | B |
| Phares / radio (bus de démonstration uniquement) | H / L |
| Pause | Échap |

Sur mobile, le joystick sert à marcher à l’arrêt et dans la maison ; glisser sur l’écran permet de regarder. Dans le bus, les joueurs sont assis et le conducteur conduit automatiquement. L’écran affiche seulement **Agir**, **Actions** et **Pause** ; les commandes facultatives (lampe, inventaire, journal, radio, phares, etc.) sont regroupées dans **Actions**. Dans une cachette, seuls **Souffle** et **Œil** s’ajoutent. Les paramètres audio, graphiques et d’accessibilité sont sauvegardés automatiquement. Les touches de déplacement sont reconfigurables dans les paramètres.

## Fonctionnalités de cette version

- Arrêt de bus extérieur, bus 3D avec conducteur normal, sièges passagers, portes, radio, phares et rétroviseur ; scénario synchronisé en multijoueur. Le bus conduisible historique reste accessible dans les tests de développement.
- École avec hall, salle de classe, bibliothèque, infirmerie, bureau du directeur, toilettes, cantine et cour avec balançoires ; passage vers la maison.
- Domaine connecté : maison principale, galeries, chambres abandonnées, cuisine, salon à passage secret, sous-sol à plusieurs pièces, grenier, jardin, garage, forêt, dépendance, ancien bâtiment, tunnels et chambre finale. La maison originale reste disponible séparément.
- 46 meubles fouillables avec états ouverts/fermés persistants : tiroirs, placards, armoires, commodes, tables de nuit, bibliothèques, coffres, boîtes, valises, réfrigérateur, bureaux et casiers. Le contenu n’est visible qu’après ouverture.
- Inventaire limité à huit emplacements, inspection 3D, dépôt et récupération des objets, documents lisibles, combinaisons de photographies et de messages, piles, outils, clés et journal avec plan du domaine.
- Huit chapitres, quatre fins conditionnelles, code multi-documents, bibliothèque secrète, photographie à reconstituer, message codé, mécanisme sonore et ordre des portes. Les erreurs sont réinitialisables et les objets essentiels ont des doubles ou plusieurs sources.
- Cinq types de présence : Poursuivant, Observateur, Apparition, Rôdeur et Madame Veyre. Les événements sont liés aux lieux, découvertes et actions, pas à un minuteur fixe de 30 secondes.
- Madame Veyre, la vieille dame, articulée en 3D : visage, yeux, sourire, cheveux gris, châle, bras, doigts, jambes et robe ; animations de marche, observation, signe de la main et capture.
- IA à états : patrouille, observation, suspicion, traque, poursuite, recherche et tromperie ; A*, visibilité, obstacles, perception sonore, lampe, mémoire des cachettes et portes.
- Cachettes, endurance, respiration, peur, bruit de pas spatial, diversion physique, portes bloquables et projectiles avec gravité.
- Cinq règles, énigme des horloges, souvenirs, inventaire avec inspection 3D, journal, indices progressifs et événements rares.
- Capture, redémarrage au dernier point de sauvegarde, parcours original de l’école et sauvetage d’Élise dans la chambre finale de la campagne.
- Voix françaises pré-synthétisées, sous-titres, ambiance procédurale et effets Web Audio.

## Tests

```bash
npm test
npm run test:browser
npm run test:gameplay
npm run test:bus
npm run test:house
npm run test:prologue
npm run test:multiplayer
npm run test:ios
npm run test:regressions
npm run test:visual
npm run test:campaign
```

Avec le serveur Vite démarré sur le port 5173, les tests navigateur vérifient le menu, la visibilité avant du bus, les interactions, l’énigme, la capture, la sauvegarde, la pause, les portes, les cachettes, la poursuite, la maison, la clé, la cage, le sauvetage d’Élise et les commandes tactiles en portrait/paysage. Les tests visuels produisent des captures dans `test-results/` (ignoré par Git). Chromium est fourni par `@sparticuz/chromium` ; les bibliothèques de test sont extraites automatiquement si nécessaire.

## Ressources et suite de production

Le visuel du menu, les illustrations des chapitres 1 à 3 et le gros plan du sursaut sont générés pour ce projet ; le personnage jouable, Madame Veyre, Élise et les environnements sont de véritables objets 3D. Les voix françaises sont synthétisées localement.

### Générer les voix et l’épisode

Les **40 répliques MP3** sont dans `public/audio/` et sont lues automatiquement par le jeu ; les WAV existants restent en secours. `public/audio/episode_complet.mp3` rassemble les 36 passages dans l’ordre de l’épisode (les cinq chiffres restent aussi des fichiers séparés). Une copie est disponible dans `audio_output/episode_complet.mp3`.

```bash
python -m pip install -r requirements-audio.txt
python generer_episode_complet.py
python generer_episode_complet.py --dry-run
```

Piper est utilisé par défaut, sans service de synthèse en ligne ; ses modèles français sont téléchargés une seule fois dans `audio_output/models/`. Pour les voix Microsoft du script d’origine, utilisez `python generer_episode_complet.py --backend edge --force` (connexion requise). `generer_audio.py` reste disponible pour générer uniquement les fichiers individuels avec Edge. La musique du menu fournie est conservée séparément.

Les modèles Piper utilisés sont [Siwis](https://github.com/rhasspy/piper-samples/tree/master/samples/fr/fr_FR/siwis/medium) (CC BY 4.0), [UPMC Jessica/Pierre](https://github.com/rhasspy/piper-samples/tree/master/samples/fr/fr_FR/upmc/medium) (CC BY-SA 4.0) et [MLS](https://github.com/rhasspy/piper-samples/tree/master/samples/fr/fr_FR/mls/medium) (CC BY 4.0). Siwis et UPMC sont affinés depuis le corpus [Hi-Fi TTS / Cori Samuel](https://www.openslr.org/109) (NVIDIA, CC BY 4.0). Les modèles ne sont pas inclus dans le jeu ; leurs fiches de licence sont accessibles via les liens ci-dessus.

## Portée et limites actuelles

- Les huit chapitres, les zones, les meubles, les énigmes et les quatre fins sont intégrés ; le parcours automatisé vérifie la progression principale et le sauvetage. Les objectifs de **5–7 h en première découverte** et **8–10 h en exploration complète** restent des objectifs de conception : ils n’ont pas encore été mesurés sur un playtest humain et nécessitent davantage de contenu secondaire et d’équilibrage.
- La géométrie et les textures sont procédurales ; le miroir utilise un rendu de réflexion quand la qualité le permet. Une production commerciale demanderait des assets PBR dédiés, des animations supplémentaires et une bande-son originale.
- Les voix françaises sont livrées en MP3 (Piper) ; les anciens WAV eSpeak NG (GPL-3.0) restent en secours et peuvent être régénérés avec `node scripts/voices.mjs`. Si aucun fichier local ne se décode, le jeu conserve les sous-titres et la synthèse du navigateur.
- Le multijoueur partage les découvertes essentielles, les clés, le sauvetage et la sortie. Les objets non essentiels restent individuels ; les documents collectés sont consultables dans le journal partagé.
