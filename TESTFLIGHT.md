# CINQ — mettre le jeu sur TestFlight SANS Mac

Bonne nouvelle : **vous n'avez pas besoin de Mac.** GitHub possède des
ordinateurs « Mac virtuels » dans le cloud, avec Xcode dessus. Le fichier
`.github/workflows/ios-testflight.yml` (déjà dans le projet) utilise l'un
d'eux pour fabriquer votre app et l'envoyer sur TestFlight. De votre côté,
tout se fait dans le navigateur (sur votre iPhone suffit même), en suivant
les étapes ci-dessous dans l'ordre.

> **La fenêtre « Utiliser un code » sur votre capture : fermez-la** avec
> « Annuler ». Ce code sert à *rejoindre* une app déjà publiée par quelqu'un
> d'autre. Pour publier **votre** jeu, il ne faut rien saisir là. D'ailleurs,
> pour vous-même (testeur interne), TestFlight ne demandera aucun code :
> l'app apparaîtra directement dans l'application TestFlight une fois le
> build traité par Apple. Le système de code/lien public sert pour inviter
> d'autres joueurs externes, plus tard si vous le souhaitez.

Le jeu envoyé ainsi est le vrai jeu complet : solo hors ligne intégré
(voix, images, commandes tactiles). Le multijoueur a besoin en plus d'un
serveur public `wss://…/multiplayer` (section 6) : sans lui, le solo marche
parfaitement et le multijoueur affiche un message clair dans l'app.

---

## Alternative gratuite immédiate : le jeu sur Safari iPhone (sans TestFlight)

Aucun abonnement Apple n'est nécessaire pour jouer dès maintenant sur iPhone :

1. Le workflow GitHub **« Jeu web gratuit — Safari iPhone »** met le jeu en ligne gratuitement sur GitHub Pages (HTTPS inclus). Adresse du jeu : <https://asala77722.github.io/horror-game/>
2. Sur votre iPhone, ouvrez cette adresse dans **Safari**.
3. Touchez **Partager** (⬆️) → **Sur l'écran d'accueil** → **Ajouter**.
4. L'icône **CINQ** (« 5 » orange) apparaît sur l'écran d'accueil : touchez-la, le jeu s'ouvre **en plein écran, sans barre Safari**, comme une vraie app. Les commandes tactiles sont les mêmes.

À savoir : la première ouverture demande internet (le jeu est ensuite gardé en cache hors ligne sur l'appareil) ; le **solo est complet** (voix, images, sauvegarde locale) ; le **multijoueur** demande un serveur public séparé — sur cette version web statique, il affichera simplement qu'il est indisponible. TestFlight reste la voie « vraie app » (installation et mises à jour via l'app TestFlight) une fois l'abonnement Apple Developer pris : la suite de ce guide.

---

## Ce qu'il vous faut avant de commencer (étape payante, 5 minutes)

TestFlight est réservé aux membres du **programme Apple Developer** :
compte payant, environ **99 $ / an**, sans lequel Apple refuse tout envoi
sur TestFlight — avec ou sans Mac, c'est la même règle pour tout le monde.

1. Allez sur <https://developer.apple.com/programs/enroll/> et inscrivez-vous
   avec votre identifiant Apple (celui de votre iPhone).
2. Payez l'abonnement quand Apple le demande. La validation peut prendre
   quelques heures à 1–2 jours (contrôle d'identité). Vous recevrez un
   e-mail « Welcome to Apple Developer Program » : à partir de là, les
   étapes ci-dessous fonctionnent.

> Tant que ce compte n'est pas validé, vous pouvez quand même lancer le
> workflow GitHub en mode `compile_only` (étape 4) : il vérifie gratuitement
> que l'app se fabrique bien. Le fichier produit n'est pas signé, donc il ne
> s'installe pas sur iPhone — c'est normal, c'est juste un contrôle.

---

## Étape 1 — Déclarer l'app chez Apple (App Store Connect, ~3 minutes)

Dans Safari (iPhone ou ordinateur) :

1. Allez sur <https://appstoreconnect.apple.com/> et connectez-vous.
2. **Mes apps → le bouton « + » → Nouvelle app**.
3. Remplissez :
   - Plateforme : **iOS**
   - Nom : **CINQ**
   - Langue principale : **Français**
   - Identifiant du paquet (Bundle ID) : **`com.asala77722.cinq`**
     - Si ce Bundle ID n'apparaît pas dans la liste : allez d'abord sur
       <https://developer.apple.com/account/resources/identifiers/list> →
       **+** → *App IDs* → Continue → *App* → description « CINQ » →
       identifiant `com.asala77722.cinq` → Continue → *Register*. Il
       apparaîtra ensuite dans la liste ci-dessus.
   - SKU (référence interne, jamais visible par les joueurs) : `cinq-ios`
4. Validez. Si un bandeau demande d'accepter des accords (contrats),
   acceptez-les : sans accord accepté, Apple bloque les envois.

## Étape 2 — Créer la « clé » qui autorisera GitHub à envoyer à votre place

GitHub doit signer et envoyer le jeu **pour vous**. Pour ça, Apple vous
demande une clé spéciale (un fichier `.p8`). Elle ne doit **jamais** être
partagée dans un chat, un commit ou visible par quelqu'un d'autre : elle
vivra uniquement dans les « Secrets » GitHub (étape 3).

1. Sur App Store Connect : **Utilisateurs et accès → Intégrations →
   App Store Connect API** (onglet en haut, à côté de « Utilisateurs »).
2. Bouton **+** → nommez-la `CINQ-GitHub` → rôle **Admin** → *Generate*.
   (Le rôle Admin est celui qui permet à la clé de signer automatiquement ;
   un rôle moindre peut faire échouer la signature.)
3. **Téléchargez le fichier `.p8` immédiatement** : Apple ne le propose
   qu'une seule fois. Gardez-le dans vos fichiers.
4. Notez précieusement deux textes affichés sur la même page :
   - **Key ID** (10 caractères, commence par `ASIA…`)
   - **Issuer ID** (long identifiant avec des tirets)
5. Votre **Team ID** (10 caractères) se trouve sur
   <https://developer.apple.com/account> → *Membership* → *Team ID*.

> Si vous perdez le fichier `.p8`, ce n'est pas grave : retournez sur cette
> page, révoquez l'ancienne clé, générez-en une nouvelle et mettez-la à jour
> à l'étape 3.

## Étape 3 — Donner la clé à GitHub (les « Secrets », ~5 minutes)

1. Ouvrez le dépôt du jeu sur GitHub : <https://github.com/ASALA77722/horror-game>
2. Onglet **Settings → Secrets and variables → Actions → New repository secret**.
3. Créez ces **4 secrets** (bouton « Add secret », un par un) :

   | Nom exact du secret | Valeur |
   |---|---|
   | `APPLE_TEAM_ID` | Votre Team ID (10 caractères) |
   | `APP_STORE_CONNECT_KEY_ID` | Le Key ID noté à l'étape 2 |
   | `APP_STORE_CONNECT_ISSUER_ID` | L'Issuer ID noté à l'étape 2 |
   | `APP_STORE_CONNECT_PRIVATE_KEY` | **Le contenu entier du fichier `.p8`** : ouvrez le fichier téléchargé, copiez tout, du `BEGIN PRIVATE KEY` au `END PRIVATE KEY`, et collez-le ici |

4. (Option multijoueur, seulement si vous avez un serveur déployé : onglet
   **Variables** au même endroit → `VITE_MULTIPLAYER_URL` =
   `wss://votre-domaine.example/multiplayer`.)

> Astuce sur iPhone : téléchargez le `.p8` dans Fichiers, ouvrez-le avec un
> éditeur de texte si besoin pour copier le contenu. Prenez garde à ne pas
> ajouter d'espaces au début/fin des valeurs.

## Étape 4 — Appuyer sur le bouton : GitHub fabrique et envoie

1. Sur GitHub : onglet **Actions**.
2. Dans la liste à gauche, choisissez **« iOS sans Mac — TestFlight »**.
3. Bouton bleu **Run workflow** (en haut à droite) → branche **`main`** →
   - première fois (test gratuit) : *mode* = **`compile_only`** →
     *Version* = `1.0.0` → **Run workflow**. Attendez ~10 minutes : si tout
     est vert, l'app se fabrique bien. Le résultat téléchargeable est en bas
     de la page du run (*Artifacts*).
   - ensuite (le vrai envoi) : relancez avec *mode* = **`testflight`** →
     **Run workflow**.
4. Patientez 10 à 25 minutes. Les étapes s'affichent en français, une par
   une. Tout en vert = le build est parti chez Apple.
   - Si l'étape « Vérifier vos identifiants Apple » devient rouge, le
     message rouge en dessous nomme exactement le secret manquant : retournez
     à l'étape 3.
   - Le **numéro de build augmente tout seul** à chaque lancement : vous
     n'avez rien à retoucher (Apple refuse deux envois identiques).
   - Pour une nouvelle version du jeu plus tard, changez juste le champ
     *Version* (ex. `1.1.0`) et relancez en mode `testflight`.

**Note coût GitHub :** les « Mac virtuels » de GitHub sont gratuits sur un
dépôt public. Sur un dépôt privé, leurs minutes comptent ×10 : un envoi
(~15 min) consomme ~150 minutes du quota mensuel gratuit (2000 min).
Si le quota devient un problème, rendre le dépôt public est la solution
la plus simple (le code du jeu y est déjà destiné à être partagé).

## Étape 5 — Jouer sur votre iPhone (rien à coder, aucun code à saisir)

1. Apple traite le build pendant 5 à 30 minutes (vous recevrez un e-mail).
2. Sur App Store Connect : **CINQ → TestFlight → Testeurs internes** :
   ajoutez **votre propre identifiant Apple** comme testeur (vous faites
   partie de l'équipe, vous serez accepté immédiatement), puis ajoutez le
   build à ce groupe de test.
3. Sur votre iPhone : ouvrez l'application **TestFlight** → **CINQ**
   apparaît → **Installer**. C'est tout : pas de code, pas de revue Apple
   pour les testeurs internes, mises à jour automatiques à chaque nouvel
   envoi (étape 4).

Pour inviter d'autres joueurs plus tard :

- **Jusqu'à 100 testeurs internes** (personnes de votre équipe App Store
  Connect) : aucun passage en revue, installation immédiate comme pour vous.
- **Testeurs externes** : créez un groupe externe dans TestFlight,
  renseignez les infos demandées par Apple (dont une *URL de politique de
  confidentialité* publique au format `https://…/privacy.html` — la page
  française est fournie dans le projet : `public/privacy.html`), soumettez
  le build à la *Beta App Review* (quelques jours). Apple remet alors un
  lien public / code d'invitation à distribuer à vos joueurs :
  **c'est ce code-là** que vos joueurs saisiront dans l'écran
  « Utiliser un code » de votre capture.

## Étape 6 — Multijoueur sur iPhone (optionnel, plus tard)

Le solo envoyé sur TestFlight fonctionne **sans aucun serveur**.
Pour le multijoueur natif, il faut héberger le serveur Node du projet
(`npm start`, le point d'entrée WebSocket est `/multiplayer`) sur un
hébergeur accessible en HTTPS, puis renseigner
`VITE_MULTIPLAYER_URL=wss://votre-domaine.example/multiplayer`
(Variable GitHub de l'étape 3, ou `.env.local` avant `npm run ios:sync`
sur un Mac) et renvoyer un build. La connexion native exige `wss://` :
jamais `localhost`, une IP privée ou une URL provisoire.
Sans cette valeur, l'app affiche un message clair si on ouvre le
multijoueur ; le solo reste jouable. Les salles sont conservées en mémoire :
utilisez une seule instance du serveur.

## Dépannage (les erreurs les plus courantes)

- **« Secret GitHub manquant : … »** → étape 3 incomplète : recréez le
  secret nommé, sans espace ajouté.
- **`No profiles for 'com.asala77722.cinq' were found` / Bundle ID introuvable**
  → l'app n'est pas encore créée dans App Store Connect (étape 1), ou le
  Bundle ID diffère entre App Store Connect et `capacitor.config.json`. Les deux doivent être `com.asala77722.cinq`.
- **Échec de signature avec la clé** → vérifiez le rôle *Admin* de la clé
  (étape 2), que `APPLE_TEAM_ID` est bien celui du compte payant, et que le
  secret `.p8` contient le fichier entier (copie tronquée fréquente sur
  mobile).
- **« This build already exists »** → relancez le workflow : le numéro de
  build aura augmenté.
- **Build envoyé mais invisible dans TestFlight** → attendez la fin du
  traitement Apple (e-mail reçu) et vérifiez que vous êtes bien ajouté dans
  *TestFlight → Testeurs internes* (étape 5). Si Apple demande une réponse
  sur le chiffrement, répondez que l'app n'utilise que HTTPS/WSS standard :
  le projet déclare déjà `ITSAppUsesNonExemptEncryption = false`.
- **Le `.zip` du mode `compile_only` ne s'installe pas** → normal : il n'est
  pas signé, il sert uniquement à prouver que la fabrication fonctionne.

---

## Option (non nécessaire) : le faire sur un vrai Mac

Si un jour vous avez accès à un Mac, le même projet s'ouvre dans Xcode :
`ios/App/App.xcodeproj` (iOS 15+, iPhone/iPad, version `1.0.0`, build `1`,
signature automatique). Sur le Mac : `npm ci`, `npm run ios:sync`
(relancer après chaque modification du jeu et après chaque changement de
`VITE_MULTIPLAYER_URL`), `npm run ios:open`, sélectionnez la Team dans
*Signing & Capabilities*, destination *Any iOS Device*, **Product → Archive**,
puis **Distribute App → App Store Connect → Upload** dans l'Organizer.
Les étapes 1, 2, 5 et 6 ci-dessus restent identiques (compte Apple,
App Store Connect, testeurs). Le projet utilise Swift Package Manager :
CocoaPods n'est pas nécessaire. Identifiants, certificat et mot de passe
Apple ne doivent jamais être partagés dans un chat ou un dépôt.

La page de confidentialité française est dans `public/privacy.html` (servie
à `/privacy.html` une fois le site déployé). Le jeu n'intègre ni publicité,
ni suivi, ni compte ; le multijoueur transmet le pseudonyme et les
événements de partie au seul serveur que vous configurez.
