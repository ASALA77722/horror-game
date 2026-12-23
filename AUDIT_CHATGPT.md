# CINQ — dossier d’audit pour ChatGPT

## Message court à copier dans ChatGPT

```text
Voici le jeu CINQ — Ne lui réponds jamais. Ouvre l’archive et lis d’abord AUDIT_CHATGPT.md, puis le README et le code. Fais un audit exhaustif des défauts réels et des points à améliorer, en français. Distingue les défauts confirmés des hypothèses, classe-les par priorité et propose des corrections concrètes avec fichiers, étapes de reproduction et tests. Termine par un message prêt à coller dans Arena pour que son agent applique les corrections. Ne modifie pas le projet et ne prétends pas avoir joué sur un vrai téléphone si tu n’as que les captures.
```

## Contexte du projet

- Jeu d’horreur psychologique en première personne, entièrement en français, développé en Three.js et Vite. Le joueur est Thomas Morel et cherche Élise dans le domaine de Madame Veyre.
- Le projet comprend une campagne de huit chapitres et quatre fins, 46 meubles fouillables, un inventaire, des énigmes, des anomalies, une école et une maison originales, ainsi qu’un multijoueur jusqu’à quatre joueurs sur WebSocket.
- Le code source, les assets locaux, les tests et quelques captures de jeu sont inclus. `.git`, `node_modules`, les builds et les résultats complets des tests sont exclus. Les captures viennent d’un navigateur Chromium automatisé, pas d’un téléphone physique.
- La branche de travail était `arena/a1c5ae75-horror-game`. L’archive contient l’état du dossier de travail ; elle n’est pas un export du dernier commit. Le commit de base est `e9f836f1c8eee36d78c5fcb7a9432b59c030a27f`.

## Ce qu’il faut auditer

1. **Blocages et erreurs** : crash, écran noir, chargement, erreurs JavaScript/WebGL, objets absents, collisions, portes, interactions, navigation, sauvegarde/restauration, reprises de chapitres et incompatibilités.
2. **Campagne et énigmes** : ordre des objectifs, indices, clés, meubles, inventaire, objets déposés, documents, photographies, code des archives, grenier, mécanisme, ordre des portes et des vannes, sauvetage, sortie et quatre fins. Vérifier qu’Élise n’apparaît pas trop tôt et qu’un joueur ne peut pas rester bloqué.
3. **Mobile et commandes** : portrait/paysage, joystick, zone de regard, taille et chevauchement des boutons, bouton direct LAMPE, clavier F, inventaire, pause, interactions, cachettes, orientation et zones sûres. Examiner également les commandes clavier/souris sur ordinateur.
4. **Visuel et horreur** : lisibilité dans l’obscurité, lampe, lampes qui clignotent, anomalies précoces, visages, miroir, textures, géométrie, caméra/FOV, panneaux du bus, HUD, sous-titres et sensation d’horreur. Séparer les bugs objectifs des goûts visuels subjectifs.
5. **Audio** : voix françaises, sous-titres, volume, ambiance, spatialisation, autorisation de lecture, sursaut et synchronisation. Ne pas supposer que les voix ont été entendues sur un vrai appareil.
6. **Performance** : mobile bas de gamme, mémoire, draw calls, géométrie, textures, lumières, miroir et rendu logiciel. Distinguer un risque visible dans le code d’un ralentissement réellement mesuré.
7. **Multijoueur** : création/rejoindre une salle, hôte, quatre places, embarquement, synchronisation, clés, sauvetage, sortie de groupe, reconnexion et erreurs réseau.
8. **Accessibilité, documentation et tests** : lisibilité, contraste, sous-titres, mouvements/flash, paramètres, README, couverture des tests et défauts qui ne sont pas encore testés.

## Contraintes et points à vérifier

- Répondre en français, de manière franche, précise et exploitable. Ne pas réécrire le jeu ni proposer un changement de style ou de scénario sans le justifier.
- Préserver le gameplay, la progression, les 46 meubles, les quatre fins et le multijoueur. Ne pas ajouter une dépendance lourde, un service payant ou des assets sous licence incompatible sans le signaler clairement.
- Les durées de 5–7 h / 8–10 h dans le README sont des objectifs de conception, pas des durées mesurées. Ne pas les présenter comme vérifiées.
- Les géométries/textures sont principalement procédurales ; les voix locales sont synthétisées avec eSpeak NG. Le README mentionne ces limites. Examiner les conséquences sans les présenter comme des bugs automatiquement.
- Le README décrit la lampe mobile comme regroupée dans Actions, mais le code et le test mobile actuels incluent aussi un bouton direct `#mobile-flashlight` (« LAMPE »). Vérifier la documentation et signaler le décalage si confirmé.
- Ne pas prétendre avoir exécuté le jeu si le seul accès est aux fichiers et captures. Si un point nécessite un appareil réel, un navigateur précis ou un test absent, le marquer « à vérifier ».
- Ne pas inventer des chemins, des erreurs de console, des mesures de FPS ou des défauts. Si le fichier ZIP ne peut pas être lu, demander uniquement les fichiers manquants.

## Format de réponse souhaité

1. **Résumé en 3 à 5 lignes** : état global et trois défauts prioritaires.
2. **Tableau complet des constats** : `ID | priorité P0/P1/P2/P3 | statut confirmé / probable / subjectif / à vérifier | défaut | preuve (fichier:ligne ou capture) | reproduction | impact | correction proposée | test de non-régression`.
3. **Plan d’action** : d’abord les blocages, puis les corrections simples à fort impact, puis les améliorations visuelles/long terme. Indiquer les dépendances entre corrections.
4. **Ce qui n’a pas pu être vérifié** : outils, appareils ou tests manquants, sans présenter ces limites comme des défauts.
5. **Message prêt à coller dans Arena** : un paragraphe ou une liste numérotée qui reprend les corrections prioritaires, les fichiers concernés et les tests à lancer. Ne pas demander de refonte complète si des correctifs ciblés suffisent.

## Lancer et tester le projet

```bash
npm ci
npm run dev
```

Le serveur Vite utilise le port 5173 par défaut et expose le multijoueur sur `/multiplayer`, sur la même origine. Pour une version de production : `npm run build`, puis `npm start`.

```bash
npm test
npm run build
npm run test:mobile
npm run test:campaign
npm run test:multiplayer
```

Les tests navigateur nécessitent que Vite soit déjà lancé sur le port 5173. Autres suites disponibles : `test:browser`, `test:gameplay`, `test:bus`, `test:house`, `test:prologue`, `test:regressions` et `test:visual`.

Vérifications déjà réalisées dans cet environnement : **32 tests unitaires**, compilation Vite, `test:mobile`, `test:campaign` et `test:multiplayer` passés. Le test mobile vérifie notamment la lampe, les anomalies, les 25 lampes, les 46 meubles, le miroir, les zones et les signes du bus. Ce n’est pas une validation sur un vrai téléphone, ni une preuve de performance ou de durée de jeu.

## Carte des fichiers

- `src/game.js` : boucle, commandes, caméra, lampe, sauvegarde, ouverture et transitions.
- `src/world.js`, `src/estate.js`, `src/estate-decor.js` : monde, collisions, interactions, mobilier, zones, miroir et lampes.
- `src/campaign.js`, `src/campaign-controller.js`, `src/state.js` : progression, énigmes, inventaire et sauvegarde.
- `src/encounters.js`, `src/models.js`, `src/creature.js`, `src/ai.js` : anomalies, modèles et IA.
- `src/ui.js`, `src/style.css`, `src/campaign.css` : menus, HUD, contrôles mobiles et interface.
- `src/audio.js`, `src/textures.js`, `public/` : audio et ressources visuelles.
- `server/multiplayer.js`, `src/multiplayer.js`, `src/players.js` : réseau et joueurs distants.
- `tests/` : tests unitaires et parcours navigateur.

## Captures incluses

- `captures/mobile-menu.png` : menu en portrait.
- `captures/mobile-bedroom.png` : chambre du réveil.
- `captures/mobile-flashlight.png` : lampe allumée.
- `captures/mobile-gallery.png` : observateur et galerie est.
- `captures/mobile-window-anomaly.png` : visage à la fenêtre de la chambre.
- `captures/mobile-mirror-anomaly.png` : apparition dans le miroir de la salle de bains ouest.
- `captures/mobile-bus-running.png` : trajet en bus et signes intérieurs.
- `captures/campaign-ending.png` : écran de fin de campagne.
- `captures/multiplayer-escape.png` : sortie en multijoueur.
