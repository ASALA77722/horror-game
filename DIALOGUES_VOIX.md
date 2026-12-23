# CINQ — dialogues des trois personnages

Les trois fichiers `.txt` contiennent uniquement les répliques exactes, une par ligne, sans les consignes de jeu. Ils peuvent être transmis tels quels à la personne ou au service qui enregistrera les voix. Pour l’intégration dans le jeu, le nom de chaque futur fichier audio est indiqué ci-dessous.

- **Mamie — Madame Veyre :** 24 répliques. Voix de vieille femme, grave, inquiétante et mystérieuse ; calme, menaçante, parfois faussement gentille. Pas de caricature ni de cri continu.
- **Père — Thomas Morel :** 6 répliques, dont 3 facultatives actuellement affichées seulement en texte. Homme adulte, ferme, protecteur, inquiet, parfois paniqué et déterminé à sauver sa fille.
- **Fille — Élise :** 6 répliques. Jeune fille, voix fragile, tremblante et inquiète ; soulagée lorsqu’elle retrouve son père. Pas de cri permanent.

Les trois fichiers sont dans `exports/dialogues/` : `mamie.txt`, `pere.txt`, `fille.txt`. Les textes ci-dessous reprennent les dialogues du jeu ; aucun dialogue du conducteur, de la cassette ou des enfants n’est inclus.

## 1. Mamie — Madame Veyre

| Fichier audio prévu | Texte exact | Intention / statut |
| --- | --- | --- |
| `count.wav` | Je vais compter jusqu’à cinq. | Calme, menaçante. |
| `un.wav` | Un… | Lent, avec une pause. |
| `deux.wav` | Deux… | Même rythme que `un`. |
| `trois.wav` | Trois… | Même rythme. |
| `quatre.wav` | Quatre… | Même rythme. |
| `cinq.wav` | Cinq… | Même rythme ; en réserve. |
| `question.wav` | Combien êtes-vous ? | Presque polie, mais inquiétante. |
| `found.wav` | Trouvé. | Court, proche, très distinct. |
| `observed.wav` | Tu ne retrouveras pas ta fille, Thomas. | Froide et sûre d’elle. |
| `why.wav` | Pourquoi tu cours ? | Moqueuse, sans crier. |
| `hiding.wav` | Je sais que tu es là… | Murmurée ; prévue pour la recherche. |
| `again.wav` | Tu ne l’emmèneras pas. | Plus ferme, sans saturation. |
| `remember.wav` | Tu crois qu’elle t’attend encore ? | Moqueuse. |
| `play.wav` | Je voulais simplement jouer. | Presque innocente. |
| `breath.wav` | Tu respires trop fort. | Très proche, chuchotée ; prévue pour la poursuite. |
| `place.wav` | Tu te caches toujours au même endroit. | Calme et observatrice ; prévue pour la recherche. |
| `beside.wav` | Je suis juste à côté. | Très proche. |
| `behind.wav` | Ne regarde pas derrière toi. | Murmurée ; en réserve. |
| `exit.wav` | Tu peux sortir maintenant. | Imitation faussement rassurante. |
| `gone.wav` | Elle est partie. | Imitation distante. |
| `forgotten.wav` | Tu es venu pour ta fille… | À la fin de la séquence du bus ; inquiétante, presque tendre. |
| `wait.wav` | Elle t’attend depuis longtemps. | En réserve. |
| `eyes.wav` | Tu peux ouvrir les yeux maintenant. | En réserve. |
| `old-building.wav` | Tu crois que la voix est la sienne ? | Nouveau fichier demandé ; la ligne est déjà dans le jeu. |

## 2. Père — Thomas Morel

| Fichier audio prévu | Texte exact | Intention / statut |
| --- | --- | --- |
| `recognition.wav` | Élise… je vais te sortir de là. | Déterminé, protecteur. |
| `bus-exit.wav` | La maison de Madame Veyre est au-delà de l’école. Je dois retrouver Élise. | Inquiet mais résolu. |
| `key.wav` | La clé de la cage. Je peux maintenant libérer Élise. | Soulagement et urgence. |
| `bus-observation.wav` | La vieille dame marche à la même vitesse que le bus. | Facultatif ; actuellement affiché seulement en texte. Stupéfaction et peur. |
| `wake-where.wav` | Où… suis-je ? | Facultatif ; actuellement affiché seulement en texte. Désorienté, faible au réveil. |
| `wake-elise.wav` | Élise… je dois me lever. | Facultatif ; actuellement affiché seulement en texte. Fatigué puis déterminé. |

## 3. Fille — Élise

| Fichier audio prévu | Texte exact | Intention / statut |
| --- | --- | --- |
| `intro.wav` | Papa… c’est Élise. La vieille dame m’a enfermée dans une cage. Elle habite la maison au bout de la route. S’il te plaît… viens me chercher. | Effrayée, essoufflée, mais compréhensible. |
| `rescue.wav` | Papa ! Je savais que tu viendrais. | Soulagement et émotion. |
| `imitation.wav` | Papa, c’est moi. | Peut être Élise ou une imitation. Si possible : une prise douce et une prise plus étrange. |
| `next.wav` | Je suis cachée dans la pièce à côté. | Voix douce et lointaine ; peut être une imitation. |
| `open.wav` | Ouvre-moi, j’ai peur. | Suppliante, sans hurler ; peut être une imitation. |
| `thanks.wav` | Merci de ne pas m’avoir oubliée. | En réserve ; douce et émue. |

Pour les prises : français naturel ; une réplique par fichier audio si possible ; mono ; sans musique, écho ajouté ni bruit de fond ; environ 0,2 à 0,5 seconde de silence au début et à la fin. Les points de suspension marquent une hésitation ou une pause, pas un texte à prononcer.
