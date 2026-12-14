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
