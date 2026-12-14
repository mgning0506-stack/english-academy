# Rapport — Phase 1 : Fondations

Date : 14 décembre 2026 · Version 0.1.0 · Statut : **terminée, en attente de validation**

## 1. Analyse des huit documents : cohérence du cahier des charges

L'ensemble est cohérent et réaliste. Points relevés et décisions prises :

| # | Constat | Décision |
|---|---|---|
| C1 | 08_MASTER_PROMPT parle de « sept documents de référence » alors que le kit en compte huit. | Sans impact (le 8ᵉ est le master prompt lui-même). |
| C2 | La langue d'interface figure à la fois dans `Profile.uiLanguage` et `Settings.language`. | Une seule source : `Profile.uiLanguage` (D3). |
| C3 | L'entité `Error` porte le nom d'un global JavaScript. | Renommée `Mistake` (D2). |
| C4 | Le MVP place le diagnostic dans l'onboarding, la roadmap le place en phase 2. | Phase 1 : estimation **déclarée**, étiquetée comme telle (`levelSource`). Le diagnostic la remplacera. |
| C5 | 03 exige « historique, échéance et nombre de réussites » ; le modèle `Vocabulary` n'a pas le nombre de réussites. | Champ `successCount` ajouté ; historique dans `Review`. |
| C6 | La reprise de séance et le « pas de double XP » ne sont pas garantis par le modèle. | `Attempt.sessionId` ajouté ; index **unique** sur `XPEvent.sourceId` (D5). |
| C7 | La série doit suivre la date locale, mais `XPEvent` n'a qu'une date. | Champ `localDate` (AAAA-MM-JJ) ajouté. |
| C8 | « Compétences non testées marquées comme telles » : non représenté. | `Assessment.skills[x] = null` signifie « non testé ». |
| C9 | 03 : en cas d'échec d'une carte, faut-il revenir à l'intervalle 1 jour ou reculer d'un cran ? Non précisé. | **À trancher en phase 3** (proposition : retour à 1 jour). |
| C10 | « Bascule progressive vers l'anglais » : aucun déclencheur défini. | **À trancher en phase 2** (proposition : suggestion quand le niveau estimé atteint A2/B1, choix manuel toujours prioritaire). |
| C11 | Premier mois : la semaine 4 introduit le passé simple (grammaire A2) dans un parcours A1. | Acceptable comme ouverture vers A2 ; à confirmer lors de la rédaction du module. |

## 2. Contraintes techniques et risques

| Risque | Impact | Mesure |
|---|---|---|
| **Effacement des données par le navigateur.** Safari/iOS supprime le stockage d'un site non installé après 7 jours sans visite ; tout navigateur peut vider IndexedDB en cas de manque d'espace. | Élevé | Installation recommandée, demande `storage.persist()`, export JSON, rappel sur l'accueil après 7 jours sans sauvegarde. |
| **Reconnaissance vocale** : absente de Firefox, partielle sur Safari ; Chrome envoie l'audio aux serveurs de Google ; rien ne fonctionne hors ligne. | Moyen | Détection réelle, avertissement de confidentialité, alternative texte systématique (phase 4). Aucune évaluation phonétique. |
| **Synthèse vocale** : qualité et présence de voix en-US variables selon l'appareil (aucune voix dans un Chromium sans système audio). | Moyen | Détection des voix en-US, choix manuel, texte toujours affiché. |
| **IA gratuite** : l'abonnement Claude n'inclut pas de crédit API ; une clé dans le client serait exposée. | Élevé | Mode hors ligne scénarisé + échange manuel avec Claude (copier/coller JSON). IA distante désactivée, jamais de clé côté client. |
| **Hébergement 0 €** : GitHub Pages est gratuit pour un dépôt **public** seulement ; un dépôt privé exige un abonnement payant. | Moyen | Dépôt public, ou Cloudflare Pages / Netlify (gratuits, dépôt privé possible). Routeur par hash : aucun réglage serveur. |
| **Volume de contenu A1 → C2** : c'est le chantier principal, bien plus que le code. | Élevé | Contenu versionné par module, publié seulement une fois rédigé et testé ; niveaux non prêts affichés « à venir ». |
| **Pas de synchronisation** entre téléphone et ordinateur. | Faible | Export/import manuel (hors périmètre MVP). |
| **Installation non testée sur appareil réel** (voir §3). | Moyen | Critères PWA vérifiés automatiquement ; test manuel à faire par vous. |

## 3. Capacités de l'environnement de développement

| Capacité | Disponible | Utilisation |
|---|---|---|
| Node.js 22.23, npm 10.9, git | Oui | Projet créé, dépendances installées, commits locaux. |
| Registre npm | Oui | Versions vérifiées avant installation. |
| Chromium + Playwright 1.63 (sans écran) | Oui | Tests E2E mobile (Pixel 7) et bureau, hors ligne, accessibilité, captures d'écran. |
| Dépôt GitHub | **Non rattaché** | Le code est livré dans les fichiers du projet (archive) ; un dépôt peut être créé à votre demande. |
| Hébergement / déploiement HTTPS | **Non** | Instructions dans le README. |
| Téléphone réel, Safari, iOS | **Non** | **Installation PWA non testée sur appareil réel.** Voix et micro non testés avec du vrai matériel. |
| Persistance de l'environnement | Non (conteneur éphémère) | Tout le livrable est copié dans les fichiers du projet. |

## 4. Architecture technique définitive

Voir [ARCHITECTURE.md](ARCHITECTURE.md) et [DECISIONS.md](DECISIONS.md). Résumé :
React 19 · TypeScript 5.9 strict · Vite 8 · Tailwind 4 · Dexie 4 (IndexedDB) · React Router 7 (hash) · Zod 4 · vite-plugin-pwa 2 (Workbox) · Vitest 5 · Playwright 1.63 + axe-core. Aucune dépendance payante, aucun backend, aucun suivi.

## 5. Arborescence

Voir le README (section « Arborescence »).

## 6. Périmètre de la phase 1 et critères d'acceptation

| Fonctionnalité | Critère | Résultat |
|---|---|---|
| Design Premium Dark | Couleurs du design system, cibles ≥ 44 px, focus visible, réduction des animations | ✓ |
| Navigation | 5 onglets en barre basse (mobile) / barre latérale (bureau), Paramètres partout, lien d'évitement | ✓ testé (E2E) |
| Onboarding | Une étape à la fois : langue, profil, niveau estimé, information données | ✓ testé (intégration + E2E) |
| Profil persistant | Survit au rechargement ; modifiable dans les Paramètres | ✓ testé (E2E mobile et bureau) |
| Interface fr/en | Bascule manuelle, persistante, attribut `lang` mis à jour | ✓ testé |
| IndexedDB | Schéma v1 complet (11 tables), migrations versionnées, index anti double XP | ✓ testé (unitaires) |
| Accueil | Objectif du jour, prochaine séance, révisions dues, XP, série : **valeurs réelles** (0 au départ) | ✓ |
| Sections futures | Parcours (carte A1–C2), Coach (capacités vocales réelles), Révision, Progrès : états vides honnêtes « Disponible en phase N » | ✓ |
| Sauvegarde | Export JSON versionné ; import validé, aperçu, confirmation, copie de sécurité préalable ; rejet des fichiers invalides sans modification | ✓ testé (aller-retour E2E) |
| Suppression des données | Confirmation explicite obligatoire | ✓ testé |
| Stockage protégé | `storage.persist()` + affichage de l'espace utilisé | ✓ (comportement dépendant du navigateur) |
| Voix | Choix de la voix en-US, vitesse, écoute d'un exemple, message si aucune voix | ✓ code ; **non testé avec un vrai haut-parleur** |
| PWA | Manifeste, icônes, service worker, hors ligne après premier chargement, mise à jour proposée | ✓ hors ligne testé (Chromium) ; **installation non testée sur appareil réel** |

## 7. Tests réellement exécutés

```
npm run lint        → 0 erreur
npm test            → 6 fichiers, 33 tests réussis
npm run build       → réussi (JS initial 149 kB gzip ; module de validation 25 kB chargé à la demande ; 17 fichiers précachés)
npm run test:e2e    → 19 réussis, 1 ignoré volontairement (test clavier exécuté sur bureau seulement)
```
Tests E2E (exécutés en profil mobile Pixel 7 **et** bureau 1280×800) : onboarding et persistance après rechargement ; navigation complète ; édition du profil et langue ; export → modification → import → données restaurées + copie de sécurité vérifiée ; rejet des fichiers invalides ; suppression avec confirmation ; **fonctionnement hors ligne** via le service worker ; manifeste et icônes ; **aucune violation axe WCAG 2.1 AA grave ou critique** sur les 7 écrans ; lien d'évitement au clavier.

Défauts trouvés par les tests puis corrigés : pages qui plantaient au premier affichage (profil pas encore chargé) ; bandeau « prêt hors ligne » qui masquait le bouton Continuer ; liste de définitions invalide (accessibilité) dans le Coach ; bouton de langue qui revenait visuellement en arrière avant l'enregistrement.

## 8. Limites connues
- Aucune séance, aucun exercice, aucun diagnostic : c'est la phase 2. Les XP et la série resteront à 0 jusque-là (c'est voulu).
- Installation, voix et comportement Safari/iOS non testés sur appareil réel.
- Le bouton natif « Choisir un fichier » s'affiche dans la langue du navigateur.
- Pas de déploiement en ligne tant qu'un hébergement n'est pas choisi.

## 9. Pour essayer
Voir le README : `npm install` puis `npm run dev` (ou `npm run build && npm run preview` pour tester le mode hors ligne).

## 10. Prochaine étape proposée (phase 2 — Pédagogie), après votre validation
Diagnostic écrit adaptatif (compétences non testées marquées), premier module A1 complet (S1 : présentation, *be*, pronoms, questions, nombres, alphabet), moteur de séance (une activité à la fois, correction, reprise, bilan sauvegardé, temps actif réel), 5 types d'exercices, XP sans double comptage.
