# Journal des décisions

| # | Date | Décision | Raison |
|---|---|---|---|
| D1 | 2026-12-14 | Routeur par hash (`#/path`) | Fonctionne sur tout hébergement statique gratuit, y compris un sous-dossier GitHub Pages, sans règle de réécriture. |
| D2 | 2026-12-14 | Entité « Error » renommée `Mistake` (table `mistakes`) | `Error` est un global JavaScript ; évite les collisions. |
| D3 | 2026-12-14 | Langue d'interface dans `Profile.uiLanguage` ; `Settings` = préférences de l'appareil | Le cahier des charges plaçait la langue à la fois dans Profile et Settings : une seule source de vérité. |
| D4 | 2026-12-14 | `Profile.levelSource` (`self-declared` / `diagnostic` / `unknown`) | Ne jamais présenter une estimation comme un niveau validé. |
| D5 | 2026-12-14 | Index unique `&sourceId` sur `xpEvents` | Le double comptage d'XP lors d'une reprise est impossible au niveau de la base. |
| D6 | 2026-12-14 | Mise à jour du service worker proposée (`registerType: prompt`) | Pas de rechargement imprévu en pleine séance. |
| D7 | 2026-12-14 | Copie de sécurité téléchargée automatiquement avant chaque import | Exigence « sauvegarde préalable » ; aucune perte possible par erreur de fichier. |
| D8 | 2026-12-14 | TypeScript 5.9 plutôt que 7 | `typescript-eslint` ne supporte pas encore TypeScript 7. |
| D9 | 2026-12-14 | Validation d'import (Zod) chargée à la demande | Allège le chargement initial ; le module reste précaché pour le hors-ligne. |
| D10 | 2026-12-14 | Série : reste valable jusqu'à la fin de la journée si l'apprenant était actif la veille | Pas de retrait punitif ; la série n'est perdue qu'après un jour entier sans activité. |
| D11 | 2026-12-15 | Contenu pédagogique dans le code (`src/content/`), pas dans les tables `modules`/`exercises` | Versionné, relu et testé avec l'application ; disponible hors ligne sans import. Les tables restent réservées à un éventuel contenu généré plus tard. |
| D12 | 2026-12-15 | Leçon « validée » : ≥ 80 % de réussite au premier essai sur les exercices corrigés automatiquement, dans **2 séances terminées à des dates différentes** | Une seule bonne séance prouve la compréhension immédiate, pas la rétention. Sinon : « à consolider », « en cours » ou « non commencée ». |
| D13 | 2026-12-15 | Une erreur fait revenir l'exercice une fois, en fin de séance ; seul le premier essai compte dans le score | Le score reste un indicateur honnête ; la reprise sert l'apprentissage. |
| D14 | 2026-12-15 | Production libre auto-évaluée (modèle + liste de contrôle), exclue du score | Sans IA, l'application ne peut pas corriger un texte libre ; elle ne prétend pas le faire. |
| D15 | 2026-12-15 | Diagnostic adaptatif A1→B2 sur grammaire, vocabulaire et lecture ; écoute, oral et écriture affichés « non testés » | Pas de niveau inventé pour des compétences non mesurées. Estimation globale = médiane des trois. |
| D16 | 2026-12-15 | Correction tolérante : casse, ponctuation, apostrophes typographiques et contractions ignorées ; orthographe non corrigée | Évite les faux négatifs sans valider une faute réelle. |
| D17 | 2026-12-15 | Passage de l'interface en anglais **proposé** (jamais imposé) dès une estimation A2 | Interface linguistique adaptative, sous le contrôle de l'apprenant. |
| D18 | 2026-12-15 | Boutons « Écouter » / « Lentement » (voix en-US de l'appareil) : vocabulaire, exemples de grammaire, et **après** chaque correction pour la phrase correcte complète | Demande de l'apprenant. Avant la réponse, l'audio dévoilerait la solution. Sans voix américaine, un message l'indique (aucun bouton factice). |
