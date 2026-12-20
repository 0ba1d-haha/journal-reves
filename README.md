# Journal de rêves

Application Expo / React Native permettant de créer, consulter, modifier, supprimer et rechercher des rêves enregistrés localement.

## Lancement

Prérequis : Node.js 22 LTS ou 24 LTS, npm et Expo Go.

```bash
npm install
npx expo start
```

Scannez le QR code avec Expo Go ou lancez un émulateur Android.

## Architecture

- `src/app` : routage Expo Router (onglets Nouveau rêve / Journal / Statistiques et écran dynamique `dream/[id]`).
- `src/components` : formulaire, date, filtres, liste et conteneur d'écran.
- `src/data/database.ts` : schéma SQLite et migrations.
- `src/data/dream-repository.ts` : couche unique contenant toutes les requêtes SQL.
- `src/types` : modèles TypeScript des rêves, types, tonalités et tags.
- `src/lib` : normalisation des textes, découpage des listes et formatage des dates.

## Base de données

La base `journal.db` contient trois tables :

- `dreams` : rêve et ses métadonnées ;
- `tags` : tag avec libellé normalisé unique ;
- `dream_tags` : liaison plusieurs-à-plusieurs entre rêves et tags.

Les créations et modifications mettent les rêves et leurs tags à jour dans une transaction SQLite. La suppression d'un rêve entraîne celle de ses liens grâce à `ON DELETE CASCADE`.

## Fonctionnalités

- stockage persistant SQLite ;
- création, modification et suppression avec confirmation ;
- recherche sans accents ni casse ;
- filtres combinables par type, tonalité et tag ;
- statistiques par type, tonalité, tags fréquents et évolution mensuelle des rêves lucides ;
- thèmes clair et sombre.

## Choix techniques

Toutes les opérations SQL sont isolées dans le repository `dream-repository.ts`. Les écrans utilisent ses fonctions et ne construisent jamais de requêtes SQL. Les valeurs sont transmises comme paramètres, les tags sont dédupliqués par leur libellé normalisé et les créations/modifications sont réalisées dans des transactions SQLite.

## Vérification

```bash
npx tsc --noEmit
npx expo lint
```

Bonus réalisé : statistiques locales agrégées par SQLite. Les autres bonus (rappels, export/partage, API publique et évolution du modèle) ne sont pas ajoutés.
