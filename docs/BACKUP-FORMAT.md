# Format de sauvegarde — v2

Fichier JSON `english-academy-backup-AAAA-MM-JJ-HHMM.json` :

```json
{
  "format": "english-academy-backup",
  "version": 2,
  "exportedAt": "2026-12-14T10:00:00.000Z",
  "appVersion": "0.1.0",
  "data": {
    "profile": [ { "id": "me", "displayName": "…", "levelEstimate": "A1", "levelSource": "self-declared", "uiLanguage": "fr", "dailyMinutes": 30, "goals": ["conversation"], "accent": "en-US", "createdAt": "…", "updatedAt": "…" } ],
    "settings": [ { "id": "app", "voiceURI": null, "speechRate": 1, "aiMode": "offline", "reduceMotion": false, "lastExportAt": null, "englishUiPromptDismissed": false } ],
    "attempts": [], "sessions": [], "vocabulary": [], "reviews": [],
    "mistakes": [], "assessments": [], "xpEvents": []
  }
}
```

Règles de validation (`src/domain/backup/schema.ts`) :
- `format` doit valoir `english-academy-backup` ; une `version` supérieure à celle de l'application est refusée (« mettez l'application à jour »).
- Chaque table est validée champ par champ (types, énumérations, dates ISO, dates locales `AAAA-MM-JJ`).
- Deux évènements XP ne peuvent pas partager le même `sourceId`.
- En cas d'erreur, **rien n'est modifié** ; les 5 premières erreurs sont affichées.

Nouveautés v2 (phase 2) : séances `kind` (`lesson` / `diagnostic`) avec état de reprise et score, `lessonId` et `firstTry` dans les tentatives, `exerciseId` dans les erreurs, résultats par compétence dans les évaluations. **Une sauvegarde v1 reste importable** : elle est convertie automatiquement (`migrateBackup`, testé).

Évolution : incrémenter `BACKUP_VERSION` (`constants.ts`), adapter le schéma, et ajouter la conversion de l'ancienne version dans `migrateBackup` (`parse.ts`).

Ce format servira aussi d'échange avec Claude (phase 5) : l'application validera et présentera les changements avant tout enregistrement.
