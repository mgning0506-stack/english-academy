# Architecture technique — English Academy

## Principes
- **Local-first** : toutes les données personnelles vivent dans IndexedDB, sur l'appareil. Aucun backend obligatoire, aucun compte, aucun suivi externe.
- **Budget 0 €** : uniquement des bibliothèques open source et un hébergement statique gratuit.
- **Honnêteté** : aucune statistique, aucun niveau ni aucune fonctionnalité simulés. Ce qui n'existe pas encore est étiqueté « Disponible en phase N ».
- **Évolutivité** : schéma de base versionné, format de sauvegarde versionné, interfaces prêtes pour les phases suivantes.

## Pile technique (versions installées et vérifiées le 14/12/2026)
| Rôle | Choix | Version |
|---|---|---|
| Interface | React | 19.3 |
| Langage | TypeScript strict (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`…) | 5.9 |
| Build | Vite | 8.4 |
| Styles | Tailwind CSS (thème déclaré en `@theme`) | 4.3 |
| Routage | React Router, routeur par hash | 7.18 |
| Données | Dexie (IndexedDB) + `dexie-react-hooks` (requêtes réactives) | 4.4 |
| Validation import | Zod (chargé à la demande) | 4.6 |
| PWA | vite-plugin-pwa (Workbox `generateSW`) | 2.0 |
| Tests | Vitest + Testing Library + fake-indexeddb ; Playwright + axe-core | 5.1 / 1.63 |

TypeScript 7 (réécriture native) est sorti mais `typescript-eslint` ne le supporte pas encore : 5.9 est retenu.

## Couches
```
UI (features/*, ui/*)            écrans et composants, aucun accès direct au stockage hors hooks
   │ hooks (app/data.ts, useLiveQuery)
Domaine (domain/*)               règles pures et testées : dates locales, série, XP, sauvegarde
   │
Données (db/*)                   schéma Dexie versionné, dépôt (repository), types
Services (services/*)            capacités du navigateur : voix, stockage, installation, réseau
Contenu (content/*)              programme pédagogique (données statiques, versionnées avec le code)
i18n (i18n/*)                    dictionnaires fr/en typés (une clé manquante = erreur de compilation)
```

## Modèle de données (IndexedDB `english-academy`, schéma v2)
| Table | Clé / index | Rôle |
|---|---|---|
| `profile` | `id` (= `me`) | profil : niveau estimé **et sa source**, langue d'interface, minutes/jour, objectifs, accent `en-US` |
| `settings` | `id` (= `app`) | voix, vitesse, mode IA (`offline` seul actif), réduction des animations, date du dernier export |
| `modules`, `exercises` | `level` ; `moduleId`, `type` | réservées ; le contenu vit dans `src/content/` (décision D11) |
| `attempts` | `exerciseId`, `sessionId`, `lessonId`, `timestamp` | réponses ; `firstTry` distingue le premier essai d'une reprise |
| `sessions` | `date` (locale), `status`, `kind`, `lessonId` | séances (`lesson` ou `diagnostic`), temps actif réel, état de reprise (`lessonRun` / `diagnosticRun`), score |
| `vocabulary`, `reviews` | `term`, `dueAt` ; `vocabularyId` | cartes et historique de révision (phase 3) |
| `mistakes` | `exerciseId`, `category`, `lastSeen` | carnet d'erreurs (« Error » est réservé en JS) ; sert au rappel de début de leçon |
| `assessments` | `kind`, `date` | diagnostics : résultat par compétence (`results`) et estimation ; compétence non testée = `null` |
| `xpEvents` | **`&sourceId` unique**, `localDate` | XP ; l'index unique empêche physiquement le double comptage lors d'une reprise |

Toutes les dates sont ISO 8601 ; la série utilise la **date locale** `AAAA-MM-JJ`.
Migrations : chaque évolution ajoute `db.version(n+1)` avec une fonction `upgrade` (voir `src/db/database.ts`). Une version publiée n'est jamais modifiée.

Migration v1 → v2 : la fonction `upgrade` complète les enregistrements existants (`kind`, `firstTry`, `exerciseId`…) ; testée dans `src/db/repository.test.ts`.

## Moteur pédagogique (phase 2)
- `domain/learning/lessonSession.ts` : plan de séance (intro → rappel → vocabulaire → grammaire → pratique → production libre → bilan), nombre d'exercices adapté aux minutes par jour, reprise exacte après rechargement.
- `domain/learning/mastery.ts` : statut des leçons et déverrouillage (règle D12).
- `domain/learning/diagnostic.ts` : diagnostic adaptatif (règle D15).
- `domain/learning/answers.ts` : correction tolérante (règle D16).
- `services/learning.ts` : écritures en transactions (tentative + erreur + XP + état de séance), opérations idempotentes.

## Sauvegarde
Voir [BACKUP-FORMAT.md](BACKUP-FORMAT.md). Export JSON versionné ; import validé par schéma, aperçu, confirmation, **copie de sécurité téléchargée automatiquement avant remplacement**, remplacement en une transaction atomique.

## PWA
- Manifeste (`standalone`, icônes 192/512 + maskable, thème `#101713`).
- Service worker Workbox : précache de toute l'application (y compris le module de validation d'import), fallback de navigation vers `index.html`, mise à jour **proposée** à l'utilisateur (pas de rechargement surprise).
- Routeur par hash : fonctionne sur n'importe quel hébergement statique, y compris dans un sous-dossier.
- `navigator.storage.persist()` proposé dans les Paramètres pour limiter l'effacement automatique.

## IA et voix (préparation)
- `aiMode` : `offline` (scénarisé, défaut), `manual-claude` (export/coller, phase 5), `remote` (adaptateur optionnel, **jamais** de clé dans le client).
- Voix : détection réelle de `speechSynthesis` (voix `en-US`) et de `SpeechRecognition`. Choix de la voix et test d'écoute déjà fonctionnels ; usage pédagogique en phase 4.

## Déploiement
Build statique (`dist/`). `BASE_PATH=/english-academy/ npm run build` pour un sous-dossier (GitHub Pages). Voir le README.
