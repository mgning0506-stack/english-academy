# Rapport — Phase 2 : Pédagogie

Date : 15 décembre 2026 · Version 0.2.0 · Statut : **terminée, en attente de validation**

## 1. Ce qui est livré (réellement fonctionnel)

| Fonctionnalité | Détail |
|---|---|
| **Diagnostic adaptatif** | 36 questions (grammaire, vocabulaire, lecture ; A1 → B2). Jusqu'à 3 questions par niveau : 2 bonnes réponses font monter, 2 erreurs arrêtent la branche. Option « Je ne sais pas ». Reprise après interruption. Résultat par compétence + estimation globale (médiane). Écoute, oral et écriture affichés **« non testés »**. Le niveau du profil passe de « déclaré » à « diagnostic ». |
| **Module A1.1 « Premiers pas »** | 4 leçons : saluer et se présenter ; pays et nationalités ; questions avec *be* et nombres ; épeler, faire répéter et bilan. ~40 exercices + 4 productions libres, en anglais américain, consignes en français ou en anglais selon l'interface. |
| **Séance de leçon** | Introduction → rappel (jusqu'à 3 exercices de la leçon précédente, erreurs fréquentes d'abord) → vocabulaire → grammaire (avec tableaux) → pratique → production libre → bilan. 5 types d'exercices : QCM, texte à trous, remise en ordre, traduction, production libre auto-évaluée. |
| **Prononciation** | Boutons « Écouter » et « Lentement » (voix anglaise américaine de l'appareil) sur le vocabulaire, les exemples de grammaire, le modèle de production libre et, après chaque réponse, la phrase correcte complète (textes à trous, traductions, remises en ordre, QCM). Si l'appareil n'a pas de voix américaine, l'application le dit. |
| **Correction** | Tolérante à la casse, la ponctuation, les apostrophes et les contractions (*I'm* = *I am*) ; l'orthographe n'est pas corrigée automatiquement. Réponse attendue et explication affichées. Un exercice raté revient une fois en fin de séance. |
| **Reprise exacte** | Fermer l'application en pleine séance puis revenir reprend au même exercice, réponse affichée comprise, sans double XP. |
| **Maîtrise** | Leçon **validée** seulement avec ≥ 80 % au premier essai dans 2 séances à des jours différents ; sinon « à consolider », « en cours » ou « non commencée ». Leçon suivante déverrouillée après une séance terminée. |
| **Accueil** | Carte « Prochaine séance » (reprendre / commencer / consolider / revenir demain), carte diagnostic, suggestion de passer l'interface en anglais dès A2 (refusable). |
| **Parcours** | Statut de chaque leçon, raisons de verrouillage, boutons Commencer / Continuer / Refaire. |
| **Progrès** | Séances terminées, temps actif réel, historique, statut des leçons, dernier diagnostic, nombre d'erreurs enregistrées. |
| **XP** | Exercice réussi 2, rappel 1, leçon terminée 10, diagnostic 10 ; jamais compté deux fois (index unique). |
| **Temps actif** | Compté seulement quand la page est visible et qu'une action a eu lieu dans la dernière minute. |
| **Données** | Base IndexedDB v2 avec migration automatique depuis v1 ; sauvegarde v2, **les sauvegardes v1 restent importables**. |

## 2. Décisions (détail dans DECISIONS.md)

- **C10 tranché** (D17) : passage en anglais proposé à partir d'une estimation A2, jamais imposé.
- **C9** (échec d'une carte de révision) reste à trancher en phase 3.
- **C11** : le module A1.1 reste strictement A1 ; le passé simple sera traité dans un module ultérieur.
- D11 à D16 : contenu dans le code, règle de maîtrise, reprise des erreurs, production libre auto-évaluée, diagnostic honnête, correction tolérante.

## 3. Tests exécutés (15 décembre 2026)

| Contrôle | Résultat |
|---|---|
| ESLint | OK, 0 erreur |
| Tests unitaires (Vitest) | **74 réussis** / 74 (moteur de séance, maîtrise, diagnostic, correction, contenu, services, migrations, sauvegarde) |
| Build de production | OK |
| Tests de bout en bout (Playwright, mobile Pixel 7 + ordinateur) | **39 réussis**, 1 ignoré (test d'installation propre à un seul profil), 0 échec |

Scénarios E2E ajoutés : diagnostic débutant ; diagnostic avancé avec suggestion d'interface anglaise ; leçon 1 de bout en bout avec une erreur reprise ; reprise après rechargement ; leçon verrouillée ; module A1.1 complet avec rappels ; validation d'une leçon seulement après une 2ᵉ séance le lendemain (horloge simulée) ; accessibilité axe sur les écrans de séance et de diagnostic ; écoute de la phrase correcte à vitesse normale et lente (voix simulée) ; message honnête sans voix américaine.

Le contenu est vérifié automatiquement (identifiants uniques, réponses présentes, remises en ordre cohérentes, textes FR/EN complets).

## 4. Limites connues (honnêtes)

- **Un seul module** (A1.1) est rédigé. Les autres niveaux restent « Contenu à venir ».
- Le diagnostic ne mesure ni l'écoute, ni l'oral, ni l'écriture.
- La production libre n'est pas corrigée par la machine : vous comparez avec un modèle et vous vous auto-évaluez.
- Pas encore de révision espacée du vocabulaire (phase 3) ni d'exercices vocaux (phase 4).
- Qualité de la voix variable selon l'appareil ; le texte est toujours affiché.
- Testé sur navigateurs émulés ; aucun test sur un vrai téléphone de mon côté.

## 5. Prochaine phase proposée (après votre validation)

Phase 3 : révision espacée (cartes de vocabulaire issues des leçons, échéances, carnet d'erreurs exploitable) et rédaction du module A1.2.
