# English Academy — Road to Fluency

Application web progressive (PWA) personnelle pour apprendre l'**anglais américain** du niveau A1 au niveau C2.
Mobile-first, thème Premium Dark, local-first, **0 € de budget** : aucun service payant, aucun compte, aucune donnée envoyée à un tiers.

> **État : phase 1 — Fondations.** Profil, navigation, design, stockage IndexedDB, sauvegarde export/import, PWA installable et hors ligne.
> Les séances, le diagnostic et le premier module A1 arrivent en phase 2. Tout ce qui n'existe pas encore est clairement signalé dans l'application.

## Démarrer

Prérequis : [Node.js](https://nodejs.org) 20.19 ou plus récent (22 recommandé).

```bash
npm install
npm run dev        # serveur de développement : http://localhost:5173
```

## Scripts
| Commande | Rôle |
|---|---|
| `npm run dev` | développement avec rechargement à chaud (service worker désactivé) |
| `npm run build` | vérification TypeScript + build de production dans `dist/` |
| `npm run preview` | sert le build sur http://localhost:4173 (service worker actif) |
| `npm run lint` | ESLint |
| `npm test` | tests unitaires et d'intégration (Vitest) |
| `npm run test:e2e` | tests de bout en bout sur le build (Playwright, Chromium, mobile + bureau) |
| `npm run check` | tout : lint, tests, build, E2E |
| `npm run icons` | régénère les icônes PNG depuis `public/favicon.svg` |

Avant le premier `npm run test:e2e` sur votre machine : `npx playwright install chromium`.

## Installer l'application sur un téléphone
Une PWA doit être servie en **HTTPS** (ou sur `localhost`). Le plus simple et gratuit est de la publier (voir ci-dessous), puis :
- **Android (Chrome)** : Paramètres de l'application → « Installer l'application », ou menu ⋮ → « Installer l'application ».
- **iPhone / iPad (Safari)** : bouton Partager → « Sur l'écran d'accueil ».
- **Ordinateur (Chrome, Edge)** : icône d'installation dans la barre d'adresse.

## Déployer gratuitement
Le build est un site statique (`dist/`).

**GitHub Pages** (gratuit pour un dépôt **public** ; pour un dépôt privé, GitHub Pages exige un abonnement payant) : déjà en place. Le workflow `.github/workflows/deploy-pages.yml` construit l'application et la publie sur la branche `gh-pages` à chaque push sur `main`. Adresse : https://mgning0506-stack.github.io/english-academy/
```bash
BASE_PATH=/english-academy/ npm run build   # remplacer par /<nom-du-dépôt>/
```
puis publier `dist/` (par exemple avec l'action officielle `actions/deploy-pages`).

**Alternative pour un dépôt privé** : Cloudflare Pages ou Netlify (offres gratuites) — commande de build `npm run build`, dossier `dist`, `BASE_PATH` non nécessaire.

## Données et sauvegarde
- Les données sont stockées dans **IndexedDB**, dans ce navigateur, sur cet appareil.
- Le navigateur peut les effacer (nettoyage, manque d'espace, navigation privée). Dans **Paramètres → Données et sauvegarde** :
  - « Demander la protection » du stockage (`navigator.storage.persist`) ;
  - **exporter** une sauvegarde JSON régulièrement (rappel sur l'accueil après 7 jours) ;
  - **importer** une sauvegarde : validation, aperçu, confirmation, et copie de sécurité automatique des données actuelles avant remplacement.
- Format : [docs/BACKUP-FORMAT.md](docs/BACKUP-FORMAT.md).
- Pas de synchronisation automatique entre appareils : passer par export → import.

## Documentation
- [Architecture](docs/ARCHITECTURE.md)
- [Journal des décisions](docs/DECISIONS.md)
- [Rapport de la phase 1](docs/PHASE-1-REPORT.md)
- [Rapport de la phase 2](docs/PHASE-2-REPORT.md)

## Arborescence
```
english-academy/
├── public/                 favicon.svg, icônes PWA (icons/)
├── scripts/                generate-icons.mjs
├── src/
│   ├── app/                App (routes, gardes), AppShell (navigation), PwaStatus, hooks de données, icônes
│   ├── content/            programme A1–C2, module A1.1 (4 leçons), diagnostic, catalogue
│   ├── db/                 schéma Dexie versionné, types, dépôt (profil, paramètres)
│   ├── domain/             règles métier pures : dates, série, XP, sauvegarde, moteur pédagogique (learning/)
│   ├── features/           écrans : onboarding, home, path, session, diagnostic, coach, review, progress, settings
│   ├── i18n/               dictionnaires fr / en typés et fournisseur
│   ├── services/           capacités navigateur : voix, stockage, installation, réseau, téléchargement
│   ├── styles/             design system (thème Tailwind)
│   ├── test/               configuration des tests
│   └── ui/                 composants de base : Button, Card, Badge, Notice, ChoiceGroup, ConfirmDialog…
├── tests/e2e/              tests Playwright
└── docs/                   architecture, décisions, format de sauvegarde, rapports de phase
```
