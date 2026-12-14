/** Identifiant de format : protège contre l'import d'un JSON qui n'est pas une sauvegarde English Academy. */
export const BACKUP_FORMAT = 'english-academy-backup';
/** Version du format de sauvegarde. Incrémenter et ajouter une migration dans `migrateBackup` (parse.ts) à chaque changement. */
export const BACKUP_VERSION = 1;
