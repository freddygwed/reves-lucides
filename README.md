# Journal de rêves

Application mobile pour noter ses rêves, les retrouver et les filtrer. Elle fonctionne sur **Android**, **iOS** et **le web** à partir d'un seul code, écrit avec **Expo** (React Native). Les données sont stockées **sur l'appareil**, dans une base **SQLite** : aucun serveur n'est nécessaire.

Pour chaque rêve, on note un récit, une date, un type, une tonalité, un niveau de clarté de 1 à 5, des personnages et au moins deux tags. Le Journal permet ensuite de chercher et de filtrer les rêves, de les modifier et de les supprimer.

---

## Sommaire

1. [Lancement](#1-lancement)
2. [Structure et architecture](#2-structure-et-architecture)
3. [Choix de conception et fonctionnalités](#3-choix-de-conception-et-fonctionnalités)

---

## 1. Lancement

### Prérequis

| Outil | Version utilisée | Rôle |
| --- | --- | --- |
| [Node.js](https://nodejs.org/) | 22 (LTS) | exécuter les outils JavaScript |
| npm | 10 | installer les dépendances (fourni avec Node.js) |
| [Expo Go](https://expo.dev/go) | compatible SDK 58 | lancer l'app sur un téléphone Android ou iOS |
| Un navigateur récent | Chrome, Edge, Firefox | lancer la version web |

Le téléphone et l'ordinateur doivent être connectés au **même réseau Wi-Fi**.

### Installation

```bash
git clone <url-du-dépôt>
cd journal-reves
npm install
```

> **Note : le fichier `.npmrc`.** `expo-router` déclare une dépendance *optionnelle* vers une version plus récente de `@expo/ui` que celle du projet, et npm refuserait normalement l'installation. Le fichier `.npmrc`, à la racine du dépôt, active `legacy-peer-deps=true` : `npm install` fonctionne donc sans option. Pour installer exactement les versions du `package-lock.json`, avec lesquelles l'application a été testée, on peut aussi utiliser `npm ci`.

### Lancer l'application

```bash
npx expo start
```

Ensuite, selon la plateforme :

- **Téléphone** : scanner le QR code affiché dans le terminal avec Expo Go (Android) ou avec l'appareil photo (iOS) ;
- **Émulateur Android** : appuyer sur `a` dans le terminal ;
- **Web** : appuyer sur `w`, ou lancer directement `npx expo start --web`.

En cas de comportement anormal (par exemple un ancien code toujours affiché), relancer le serveur en vidant le cache : `npx expo start --clear`.

### Vérifications

```bash
npx tsc --noEmit   # vérification des types TypeScript
npx expo lint      # analyse du code (ESLint)
```

---

## 2. Structure et architecture

### Organisation des dossiers

```
journal-reves/
├── app.json                 Configuration Expo (nom, icônes, plugins, iPad…)
├── metro.config.js          Configuration du bundler (SQLite sur le web)
└── src/
    ├── app/                 ÉCRANS : un fichier = une route (Expo Router)
    │   ├── _layout.tsx          Layout racine : base SQLite, thème, pile de navigation
    │   ├── (tabs)/
    │   │   ├── _layout.tsx      Barre d'onglets native
    │   │   ├── index.tsx        Onglet « Nouveau rêve »
    │   │   └── journal.tsx      Onglet « Journal »
    │   └── dream/
    │       └── [id].tsx         Écran « Modifier le rêve » (/dream/<id>)
    ├── components/          COMPOSANTS réutilisables
    │   ├── DreamForm.tsx        Formulaire (création et modification)
    │   ├── DreamList.tsx        Liste des rêves
    │   ├── DreamFilters.tsx     Recherche et filtres du Journal
    │   ├── SelectField.tsx      Liste déroulante (iOS, web)
    │   ├── SelectField.android.tsx   Liste déroulante (Android)
    │   ├── DateField.tsx        Sélecteur de date (Android, iOS)
    │   ├── DateField.web.tsx    Sélecteur de date (web)
    │   ├── ThemeToggle.tsx      Bouton mode clair / mode sombre
    │   └── Screen.tsx           Conteneur commun des onglets
    ├── data/                ACCÈS AUX DONNÉES
    │   ├── database.ts          Création et migration du schéma SQLite
    │   └── dream-repository.ts  Toutes les requêtes SQL (repository)
    ├── types/dream.ts       Modèle de données partagé
    ├── hooks/               Thème actif (use-color-scheme, use-theme)
    ├── constants/theme.ts   Couleurs clair / sombre, largeur maximale
    └── lib/                 Utilitaires (texte, boîtes de dialogue, préférence de thème)
```

### Rôle de chaque couche

L'application est organisée en couches. Chaque couche n'utilise que celle du dessous :

```
Écrans (src/app)  →  Composants (src/components)
       ↓
Repository (src/data/dream-repository.ts)
       ↓
Base SQLite (src/data/database.ts)
```

- **Écrans (`src/app/`)** : avec Expo Router, chaque fichier de ce dossier est une route. Un écran récupère la base avec `useSQLiteContext()`, appelle le repository et passe les données aux composants. Il ne contient **aucune requête SQL**.
- **Composants (`src/components/`)** : ils gèrent uniquement l'affichage. Ils reçoivent des données et des fonctions (`onSubmit`, `onPressDream`…) et ne connaissent pas la base. `DreamForm` sert ainsi à la fois à la création et à la modification.
- **Repository (`src/data/dream-repository.ts`)** : c'est le seul endroit où l'on écrit du SQL. Il expose des fonctions simples (`createDream`, `getDream`, `updateDream`, `deleteDream`, `searchDreams`, `listTags`) et convertit les lignes SQL en objets `Dream` typés.
- **Base (`src/data/database.ts`)** : elle crée les tables et les fait évoluer. Au démarrage, `<SQLiteProvider>` ouvre le fichier `journal.db` puis appelle `migrateDatabase`. La version du schéma est enregistrée dans `PRAGMA user_version`, et seules les étapes manquantes sont exécutées.

### Navigation

```
Stack (racine)
├── (tabs)  ── onglets natifs
│   ├── Nouveau rêve   (index)
│   └── Journal        (journal)
└── dream/[id]  ── Modifier le rêve (empilé au-dessus des onglets, avec bouton retour)
```

Après l'enregistrement d'un rêve, l'app affiche le Journal. Toucher un rêve dans le Journal ouvre `/dream/<id>`.

### Schéma de la base de données

```mermaid
erDiagram
    dreams ||--o{ dream_tags : "possède"
    tags   ||--o{ dream_tags : "est utilisé par"

    dreams {
        TEXT id PK "UUID"
        TEXT text "récit"
        TEXT dream_date "date ISO"
        TEXT type "ordinaire | lucide | cauchemar | recurrent"
        TEXT tone "positive | neutre | negative"
        INTEGER clarity "1 à 5"
        TEXT characters "tableau JSON"
        TEXT search_text "texte normalisé pour la recherche"
        TEXT created_at
        TEXT updated_at
    }
    tags {
        TEXT id PK "UUID"
        TEXT label "libellé affiché"
        TEXT normalized UK "minuscules, sans accent ni #"
    }
    dream_tags {
        TEXT dream_id FK "ON DELETE CASCADE"
        TEXT tag_id FK
    }
```

- **`dreams`** contient un rêve par ligne. Les personnages sont stockés en JSON, car ils ne sont jamais recherchés seuls (ils sont inclus dans `search_text`).
- **`tags`** contient chaque tag une seule fois. La contrainte `UNIQUE` sur `normalized` fait que « Rêve », « rêve » et « #reve » désignent le même tag.
- **`dream_tags`** est la table de liaison *plusieurs-à-plusieurs* : un rêve a plusieurs tags, et un tag sert à plusieurs rêves. Quand on supprime un rêve, ses liens disparaissent automatiquement (`ON DELETE CASCADE`, avec `PRAGMA foreign_keys = ON`).
- Un **index** sur `dreams(dream_date)` accélère le tri du Journal.

---

## 3. Choix de conception et fonctionnalités

### Fonctionnalités

| Fonctionnalité | Où |
| --- | --- |
| Saisie d'un rêve : récit, date, type, tonalité, clarté, personnages, tags | `DreamForm`, onglet *Nouveau rêve* |
| Validation : récit obligatoire, au moins 2 tags | `DreamForm` |
| Journal trié du plus récent au plus ancien, « tirer pour rafraîchir » | `journal.tsx`, `DreamList` |
| Recherche par mots-clés dans le récit, les personnages et les tags, sans tenir compte des accents ni des majuscules | `searchDreams` |
| Filtres par type, par tonalité et par tag, combinables avec la recherche | `DreamFilters`, `searchDreams` |
| Modification d'un rêve (formulaire pré-rempli) | `dream/[id].tsx` |
| Suppression avec confirmation | `DreamList`, `lib/confirm.ts` |
| Mode clair / mode sombre avec un bouton, choix mémorisé | `ThemeToggle`, `use-color-scheme.ts` |
| Affichage adapté aux tablettes, au web et aux grandes polices | `Screen`, `MAX_CONTENT_WIDTH` |

### Choix techniques et justifications

**Expo et Expo Router.** Expo permet de développer pour Android, iOS et le web avec un seul code, et de tester sur un vrai téléphone grâce à Expo Go, sans Android Studio ni Xcode. Avec Expo Router, la navigation est définie par les fichiers : l'arborescence de `src/app/` *est* la carte de l'application, ce qui la rend facile à lire.

**SQLite (`expo-sqlite`) plutôt qu'un simple stockage clé-valeur.** Les rêves et les tags forment des données **relationnelles**, et le Journal doit les **filtrer** selon plusieurs critères. SQLite fait ces filtres directement, avec des `WHERE` et des jointures. Il garantit aussi la cohérence des données (contrainte `UNIQUE` sur les tags, suppression en cascade, transactions). Tout reste en local : l'app fonctionne hors connexion et les données ne quittent pas l'appareil.

**Un repository unique.** Toutes les requêtes SQL sont dans `dream-repository.ts`. Les écrans restent simples, le SQL n'est pas dispersé, et l'on pourrait changer de stockage sans toucher à l'interface.

**Tags dans une table séparée.** Stocker les tags comme du texte dans `dreams` aurait été plus simple, mais n'aurait pas permis de proposer la liste des tags existants dans le filtre, ni d'éviter les doublons (« Vol » et « vol »). La normalisation retire les accents, les majuscules et le `#`. Elle est faite en un seul endroit (`normalizeLabel`), puis appliquée par une contrainte de la base.

**Colonne `search_text`.** SQLite ne sait pas ignorer les accents dans un `LIKE`. On enregistre donc, à chaque création ou modification, une version normalisée du récit, des personnages et des tags. La recherche découpe la saisie en mots, et **chaque mot** doit apparaître (ET logique) : « vol mer » trouve les rêves qui contiennent les deux mots.

**Transactions.** Un rêve et ses tags sont écrits dans une même transaction (`withTransactionAsync`). Si une étape échoue, rien n'est enregistré, et on ne peut pas obtenir un rêve sans ses tags.

**Migrations versionnées.** `PRAGMA user_version` permet de faire évoluer le schéma (ajouter une colonne, par exemple) sans perdre les rêves déjà enregistrés sur les téléphones.

**Expo UI (`@expo/ui`) pour le formulaire.** Les champs, le curseur de clarté et le bouton utilisent les composants **natifs** de chaque système : Jetpack Compose (Material 3) sur Android, SwiftUI sur iOS. L'application a ainsi l'apparence et le comportement attendus sur chaque plateforme.

**Fichiers par plateforme.** Quand une plateforme a besoin d'une autre implémentation, on crée un fichier `.android.tsx` ou `.web.tsx`, et Metro choisit automatiquement le bon. Les écrans importent toujours le même composant :
- `SelectField.android.tsx` : une liste déroulante sur mesure (voir les difficultés plus bas) ;
- `DateField.web.tsx` : le champ `<input type="date">` du navigateur ;
- `theme-preference.web.ts` : `localStorage` à la place de SQLite.

**Mode clair / sombre.** Au premier lancement, l'app suit le thème du téléphone. Le bouton en haut à droite permet de l'imposer. Son icône montre le mode vers lequel on passe : une lune pour passer en sombre, un soleil pour passer en clair. Les icônes sont natives : SF Symbols sur iOS, Material Symbols sur Android et le web (`expo-symbols`). Le choix est mémorisé (`expo-sqlite/kv-store` sur mobile, `localStorage` sur le web). Toutes les couleurs viennent de `constants/theme.ts` et passent par le hook `useTheme`, ce qui fait qu'un seul changement suffit pour mettre à jour toute l'interface.

**Responsive.** Les mises en page sont en *flexbox*, sans largeur fixe. Sur tablette et sur le web, le contenu est limité à 700 px et centré (`MAX_CONTENT_WIDTH`), pour que les lignes restent lisibles. Les champs ont une hauteur *minimale* plutôt que fixe, afin de suivre la taille de police choisie dans les réglages du téléphone (accessibilité).

**Accessibilité.** Les boutons et les champs ont un `accessibilityLabel`, par exemple « Supprimer ce rêve » ou « Passer en mode sombre », qui est lu par TalkBack et VoiceOver.

### Difficultés rencontrées

| Difficulté | Solution |
| --- | --- |
| Le `Picker` d'Expo UI ne peut pas être stylisé sur Android : c'est un champ gris Material, différent du reste du formulaire. | `SelectField.android.tsx` : un champ à bordure fine qui ouvre une fenêtre (`Modal`) avec la liste des choix. Cette liste **défile** quand il y a beaucoup d'options, comme les tags. |
| Sur Android (affichage *edge-to-edge*), le clavier recouvrait le champ en cours de saisie. | `KeyboardAvoidingView` avec `behavior="padding"` dans `Screen` et dans l'écran de modification. |
| `Alert.alert` n'affiche rien sur le web, donc pas de confirmation avant suppression. | `lib/confirm.ts` : `window.confirm` sur le web, `Alert.alert` sur mobile, avec une seule fonction pour les écrans. |
| SQLite sur le web demande WebAssembly et `SharedArrayBuffer`. | Dans `metro.config.js` : ajout de l'extension `.wasm` et des en-têtes `Cross-Origin-Embedder-Policy` et `Cross-Origin-Opener-Policy`. |
| Sur le web, l'erreur « Access Handles cannot be created… » apparaît si la base est ouverte deux fois, par exemple dans deux onglets ou après un rechargement à chaud. | Garder un seul onglet ouvert et recharger complètement la page (`Ctrl+Shift+R`). Le choix du thème est stocké dans `localStorage` sur le web, pour ne pas ouvrir une deuxième base. |
| Quand on tape vite dans la recherche, une ancienne requête pouvait finir après une plus récente et afficher de mauvais résultats. | Chaque recherche reçoit un numéro (`useRef`), et seul le résultat de la dernière est affiché. |
| Filtrer par tag avec `WHERE t.id = ?` ne gardait que ce tag dans la liste affichée sous chaque rêve. | Sous-requête `d.id IN (SELECT dream_id FROM dream_tags WHERE tag_id = ?)` : le rêve est filtré, mais tous ses tags restent affichés. |
| Avec la jointure `LEFT JOIN`, un rêve sans tag renvoyait un faux tag `{ id: null }`. | Filtrage de ces valeurs dans `rowToDream`. |
| `Appearance.setColorScheme` (forcer le thème) n'existe pas sur le web. | Le thème choisi est géré dans notre propre hook (`useSyncExternalStore`) et appliqué en plus au natif sur Android et iOS. |
| Conflit de dépendances npm entre `expo-router` et `@expo/ui`. | Option `legacy-peer-deps=true` dans le fichier `.npmrc` (voir [Lancement](#1-lancement)). |
