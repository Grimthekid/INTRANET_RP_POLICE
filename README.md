# Intranet RP — Centre de commandement

Intranet pour serveur de jeu de rôle : registre des agents, formations, examens, dispatch, messagerie et administration.
Le site est statique (GitHub Pages) et utilise **ta propre base Firebase** : chaque serveur héberge sa copie.

## Installation en 5 étapes

### 1. Créer le projet Firebase
1. Va sur <https://console.firebase.google.com> › **Ajouter un projet**.
2. **Authentication** › Commencer › **Mode de connexion** › active **E-mail / Mot de passe**.
3. **Firestore Database** › Créer une base › mode **production**, région en Europe.
4. **Paramètres du projet** (la roue) › **Vos applications** › icône Web `</>` › enregistre l'application. Firebase affiche un bloc `firebaseConfig` : garde-le.
5. **Authentication** › Users › **Ajouter un utilisateur** : e-mail `identifiant@` + le `emailDomain` de `config.json` (par défaut `intranet.local`), par exemple `proprio@intranet.local`, avec un mot de passe. Copie ensuite son **UID**.
6. **Paramètres du projet** › **Comptes de service** › **Générer une nouvelle clé privée** : un fichier JSON est téléchargé. Ne le mets jamais dans le dépôt.

### 2. Remplir `config.json`
Ouvre `config.json` à la racine du dépôt et remplace chaque `REMPLACER` :

| Champ | Contenu |
|---|---|
| `firebase.*` | le `firebaseConfig` de l'étape 1.4 |
| `ownerUid` | l'UID du compte propriétaire (étape 1.5) |
| `emailDomain` | domaine des adresses e-mail internes (ne plus le changer après avoir créé des comptes) |
| `siteUrl` | l'adresse de ton site : `https://TON-PSEUDO.github.io/NOM-DU-DEPOT/` |
| `site.titre`, `site.academie` | titre du site et nom de l'académie |
| `site.corps1`, `site.corps2` | nom court, nom complet et logo de chaque service (le second est facultatif : il peut rester inutilisé) |
| `formationsAuto` | facultatif, `false` par défaut : à `true`, le site recrée tout seul les formations PPA et SWAT (comportement du serveur d'origine) |

Les logos se remplacent en déposant tes images dans `assets/img/` (et les icônes d'application dans `assets/icons/`).

### 3. Générer les règles de sécurité
Avec Node.js : `node scripts/generer.mjs`. Cela crée `firebase/firestore.rules` (avec ton UID) et `manifest.webmanifest`.
Sans Node.js, remplace à la main `REMPLACER_PAR_L_UID_DU_PROPRIETAIRE` par ton UID dans `firebase/firestore.rules`, deux fois.

Copie ensuite **tout** le contenu de `firebase/firestore.rules` dans Firebase › Firestore Database › **Règles**, puis **Publier**.

### 4. Publier le site sur GitHub Pages
1. Crée un dépôt GitHub public et envoie-y tous les fichiers.
2. **Settings › Pages** › Source : *Deploy from a branch*, branche `main`, dossier `/ (root)`.
3. Dans Firebase › Authentication › Paramètres › **Domaines autorisés**, ajoute `TON-PSEUDO.github.io`.

### 5. Secrets GitHub (journaux, sauvegardes, notifications)
**Settings › Secrets and variables › Actions › New repository secret** :

| Secret | Contenu |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | tout le contenu du fichier JSON de l'étape 1.6 |
| `DISCORD_LOGS_WEBHOOK_URL` | webhook du salon qui reçoit le journal des actions |
| `DISCORD_WEBHOOK_URL` | webhook du salon qui reçoit le mot de passe propriétaire du jour |
| `DISCORD_BACKUP_WEBHOOK_URL` | webhook du salon qui reçoit la sauvegarde quotidienne |

Un webhook se crée dans Discord : Paramètres du salon › Intégrations › Webhooks.

Ouvre ensuite le site et connecte-toi avec l'identifiant du propriétaire (la partie avant le `@`) : son profil se crée automatiquement.

## Organisation du dépôt

```
config.json              TOUS les réglages (Firebase, propriétaire, noms, logos)
index.html               page principale
mobile.html              aperçu « version téléphone »
offline.html             page affichée sans connexion
manifest.webmanifest     installation comme application (généré par scripts/generer.mjs)
sw.js                    service worker : notifications et page hors connexion

css/site.css             styles
js/app.js                code du site (lit config.json au démarrage)

assets/img/              logos
assets/icons/            icônes de l'application et des notifications

firebase/firestore.rules.template   modèle des règles de sécurité
firebase/firestore.rules            règles générées, à publier dans Firebase

scripts/config.mjs       lecture de config.json pour les scripts
scripts/generer.mjs      génère les règles et le manifest depuis config.json
scripts/automatique/     tâches lancées par GitHub Actions
  auth-cleanup.mjs         retire de Firebase les comptes supprimés
  discord-backup.mjs       sauvegarde quotidienne sur Discord
  discord-logs.mjs         journal des actions sur Discord
  push-notifs.mjs          notifications sur les téléphones
  rotate-owner-password.mjs  nouveau mot de passe propriétaire chaque jour
scripts/diagnostic/      vérifications en lecture seule
scripts/maintenance/     outils ponctuels lancés à la main
.github/workflows/       une tâche GitHub Actions par script
```

## Grades
Administration › Grades : ajoute, renomme, déplace ou retire des grades. Chaque ligne a un nom par service ; un nom vide veut dire que le grade n'existe pas dans ce service.
- Un grade encore porté par un agent ne peut pas être retiré.
- Le grade d'entrée (tout en bas) est obligatoire : l'entretien et le dispatch s'en servent.
- Les rangs sont enregistrés dans Firestore (`config/grades`) et lus par les règles de sécurité : publie `firebase/firestore.rules` avant d'enregistrer des grades.

## Mettre à jour
1. Les fichiers sont servis par GitHub Pages dès qu'ils sont sur `main`.
2. Après un changement de `css/site.css` ou `js/app.js`, change le numéro `?v=` dans `index.html` pour que les navigateurs rechargent la nouvelle version.
3. Après un changement de `config.json` (nom, UID…), relance `node scripts/generer.mjs` et republie les règles si l'UID a changé.

## À savoir
- Les noms internes `lspd` et `bcso` restent dans le code et dans la base (identifiants techniques des deux services, collections `bcso_*`) : ils n'apparaissent jamais à l'écran et n'ont pas besoin d'être modifiés.
- Les textes des examens, formations et procédures (permis de port d'arme, SWAT, grades…) viennent du serveur d'origine : adapte-les à ton serveur dans l'onglet Administration, ou dans `js/app.js`.
- La clé `apiKey` Firebase est visible dans le navigateur : c'est normal, la sécurité repose sur les règles Firestore.
