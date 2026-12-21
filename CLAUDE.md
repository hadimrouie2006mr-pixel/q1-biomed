# Mon Q1 Biomed

Site d'études privé, hébergé sur GitHub Pages depuis `main` : https://hadimrouie2006mr-pixel.github.io/q1-biomed/
Le dépôt est public, mais le contenu (horaire, quiz, PDF) est chiffré et s'ouvre avec un mot de passe.
Utilisé surtout sur iPad avec Apple Pencil, puis sur téléphone et ordinateur.

## Répondre

En français, court et direct. Commencer par l'action, finir par une seule prochaine étape.

## Interdits

1. Ne jamais mettre dans le dépôt un mot de passe, un jeton, un PDF ou un JSON de données non chiffré.
2. Ne pas modifier à la main `data.enc`, `cfg.json`, `pdf/` et `ayah/` : un agent planifié les régénère avec `tools/build.py`. Changer `cfg.json` casserait l'accès sur tous les appareils.
3. Ne pas toucher à la branche `notes` : elle contient les cahiers synchronisés (chiffrés).
4. Ne pas changer le format des traits, des cahiers ou de la synchro sans migration : des notes existent déjà. La même synchro porte aussi `notes/_etude3.enc`, la progression de l'étude guidée du profil principal (voir `etude.js`). `notes/_etude.enc` et `notes/_etude2.enc` sont d'anciennes versions, ignorées.

## Fichiers

Pas de framework ni d'étape de compilation : HTML, CSS et JS chargés tels quels.

| Fichier | Rôle |
|---|---|
| `index.html` | Structure, connexion, onglets, et la plus grande partie de la logique (scripts en ligne) |
| `theme.css` | Design bento actuel, chargé après `notes.css`, `glass.css` et `pages.css` |
| `motion.js`, `motion.css` | Animations |
| `etude.js`, `etude.css` | Étude guidée : une page de fiche, puis QCM |
| `notes.js` | Cahiers : bibliothèque, réglages, cartes de révision |
| `notes-editor.js` | Cahiers : éditeur, gestes, outils |
| `notes-panels.js` | Cahiers : barres d'outils, lasso, images, export, audio |
| `notes-render.js` | Cahiers : papier, traits, rendu, export PDF |
| `notes-sync.js` | Cahiers : IndexedDB et synchro chiffrée via GitHub |
| `sw.js` | Hors ligne et version du cache |
| `tools/` | Construction des données chiffrées (utilisé par l'agent) |
| `vendor/` | Bibliothèques et polices, en local |

## Design

Les couleurs, la police Outfit, les rayons et les règles d'animation sont dans `REFONTE.md`, sections « Jetons de design » et « Lot 6 ». La refonte est terminée : ses consignes de branche et de lots ne s'appliquent plus.

- Accent `#FF6A45` avec texte `#111111`. Cartes en aplat, sans ombre.
- Chaque changement doit marcher en clair, en sombre, sur iPad, téléphone et ordinateur.
- Cibles tactiles de 44 px minimum. Respecter `prefers-reduced-motion`.
- Rien ne doit dépendre d'un service externe : le site marche hors ligne.

## Tester sans le mot de passe

Construire une copie vide, hors du dépôt, avec un mot de passe de test :

```sh
mkdir -p /tmp/q1/src/data /tmp/q1/site
cp -R *.html *.js *.css *.png *.webmanifest vendor /tmp/q1/site/
SITE_PASSWORD=test python3 tools/build.py /tmp/q1/src /tmp/q1/site   # demande : pip install cryptography
python3 -m http.server 8000 --directory /tmp/q1/site
```

Ouvrir http://localhost:8000 et entrer `test`.

## Publier

1. `node --check` sur chaque fichier JS modifié.
2. Augmenter le numéro de `CACHE` dans `sw.js` dès qu'un fichier HTML, CSS ou JS change. Sinon les appareils gardent l'ancienne version. Un nouveau fichier doit aussi être ajouté à `SHELL`.
3. `git pull --rebase origin main` avant de pousser : l'agent publie aussi sur `main`, tous les soirs vers 19 h 12.
4. Commit en français, puis push sur `main`. Le site se met à jour en 1 à 2 minutes ; recharger la page deux fois sur l'iPad.

Le dépôt pèse environ 700 Mo. Pour le cloner : `git clone --depth 1`.
