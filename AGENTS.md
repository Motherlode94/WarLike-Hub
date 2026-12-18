# Règles du dépôt — WarLike Hub

## Ce dépôt

Le portail de l'univers WarLike : annuaire des applications et services, guide, portefeuille des applications (`portfolio/`), laboratoire QA et feuille de route. Site statique, autonome : il ne dépend ni de WarLike Server, ni de Mail, ni d'Engine. Le dossier `android/` est un projet Android distinct.

## Avant de proposer un changement

```sh
node tests/dom-contract.mjs
npm test
node tests/browser-smoke.mjs     # site servi sur le port 8765, Playwright installé
```

## Interdit ici

- Ajouter à l'annuaire une application ou un lien non vérifié, ou présenter un dépôt comme un site en ligne. Un déploiement réussi ne certifie ni les fonctions ni les permissions (WL-HONEST-001).
- Laisser le nombre d'entrées annoncé (README, page) diverger de l'annuaire réel.
- Faire dépendre le Hub d'un autre service WarLike pour s'afficher.
- Mettre un jeton dans la page : le laboratoire QA n'utilise que l'API publique de GitHub.
- Effacer les favoris enregistrés (WL-DATA-001). Clé : `warlike-hub:favorites`.
- Un script écrit dans une page, un `onclick="…"` ou un script d'un autre site : la politique est `script-src 'self'` (WL-WEB-004). Une nouvelle adresse à joindre s'ajoute à `connect-src` dans `_headers`.

## Autorisations

- Travail sur branche dédiée ; cinq pull requests ouvertes au plus (WL-PR-005).
- Ouvrir une PR, fusionner, modifier `main`, déployer ou toucher à Cloudflare : autorisation explicite du propriétaire (WL-PR-006).

## Règles communes

Ce dépôt suit la bible de production WarLike (dépôt `WarLike-Bible-`). Quand les capacités changent, le README et la version changent dans la même PR (WL-WORK-004).
