import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../../app/data';
import { updateSettings } from '../../db/repository';
import { backupFileName, exportBackup, restoreBackup, serializeBackup } from '../../domain/backup/backup';
import type { ParseResult } from '../../domain/backup/parse';
import { useI18n } from '../../i18n/I18nProvider';
import { downloadTextFile } from '../../services/download';
import {
  formatBytes,
  getPersistenceStatus,
  getStorageUsage,
  requestPersistence,
  type PersistenceStatus,
} from '../../services/storage';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { ConfirmDialog } from '../../ui/ConfirmDialog';
import { Notice } from '../../ui/Notice';

type Message = { tone: 'success' | 'error' | 'warning'; text: string; details?: string[] } | null;

async function downloadCurrentBackup(): Promise<void> {
  const now = new Date();
  const backup = await exportBackup(undefined, now);
  await downloadTextFile(backupFileName(now), serializeBackup(backup));
  await updateSettings({ lastExportAt: now.toISOString() });
}

export function DataSection() {
  const { t, language, formatDate } = useI18n();
  const settings = useSettings();
  const [persistence, setPersistence] = useState<PersistenceStatus | null>(null);
  const [usage, setUsage] = useState<number | null>(null);
  const [message, setMessage] = useState<Message>(null);
  const [pending, setPending] = useState<Extract<ParseResult, { ok: true }> | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void getPersistenceStatus().then(setPersistence);
    void getStorageUsage().then(setUsage);
  }, []);

  const onExport = async () => {
    setBusy(true);
    try {
      await downloadCurrentBackup();
      setMessage({ tone: 'success', text: t('settings.exportDone') });
    } catch (e) {
      setMessage({ tone: 'error', text: t('common.error', { message: String(e) }) });
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setMessage(null);
    // Validation chargée à la demande (zod) pour alléger le chargement initial.
    const { parseBackup } = await import('../../domain/backup/parse');
    const result = parseBackup(await file.text());
    if (fileInput.current) fileInput.current.value = '';
    if (!result.ok) {
      setMessage({ tone: 'error', text: t(`settings.importError.${result.reason}`), details: result.details });
      return;
    }
    setPending(result);
  };

  const onConfirmImport = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      // Sauvegarde préalable automatique des données actuelles avant remplacement.
      await downloadCurrentBackup();
      await restoreBackup(pending.backup);
      setMessage({ tone: 'success', text: t('settings.importDone') });
    } catch (e) {
      setMessage({ tone: 'error', text: t('common.error', { message: String(e) }) });
    } finally {
      setPending(null);
      setBusy(false);
    }
  };

  const onPersist = async () => {
    const granted = await requestPersistence();
    setPersistence(await getPersistenceStatus());
    if (!granted) setMessage({ tone: 'warning', text: t('settings.storageDenied') });
  };

  const locale = language === 'fr' ? 'fr-FR' : 'en-US';

  return (
    <Card aria-labelledby="backup-heading" id="backup">
      <h2 className="text-lg font-semibold">
        <span id="backup-heading">{t('settings.data')}</span>
      </h2>
      <div className="mt-4 space-y-5">
        <div className="space-y-2">
          <h3 className="font-medium">{t('settings.storage')}</h3>
          <p className="text-sm text-muted" data-testid="persistence-status">
            {persistence === 'persisted' && <>✓ {t('settings.storagePersisted')}</>}
            {persistence === 'not-persisted' && <>! {t('settings.storageNotPersisted')}</>}
            {persistence === 'unsupported' && t('settings.storageUnknown')}
            {usage !== null && <> — {t('settings.storageUsage', { used: formatBytes(usage, locale) })}</>}
          </p>
          {persistence === 'not-persisted' && (
            <Button variant="secondary" onClick={() => void onPersist()}>
              {t('settings.storagePersist')}
            </Button>
          )}
        </div>

        <div className="space-y-2">
          <Button onClick={() => void onExport()} disabled={busy}>
            {t('settings.export')}
          </Button>
          <p className="text-sm text-muted" data-testid="last-export">
            {settings.lastExportAt
              ? t('settings.lastExport', { date: formatDate(settings.lastExportAt) })
              : t('settings.lastExportNever')}
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="import-file" className="block font-medium">
            {t('settings.import')}
          </label>
          <p className="text-sm text-muted">{t('settings.importHint')}</p>
          <input
            ref={fileInput}
            id="import-file"
            type="file"
            accept="application/json,.json"
            onChange={(e) => void onFile(e.target.files?.[0])}
            className="block w-full text-sm text-muted file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-[var(--radius-control)] file:border file:border-border file:bg-surface-raised file:px-4 file:text-text"
          />
        </div>

        {message && (
          <Notice tone={message.tone} role={message.tone === 'error' ? 'alert' : 'status'}>
            <p>{message.text}</p>
            {message.details && message.details.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-xs text-muted">
                {message.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </Notice>
        )}
      </div>

      <ConfirmDialog
        open={pending !== null}
        title={t('settings.importPreview')}
        confirmLabel={t('settings.importConfirm')}
        cancelLabel={t('common.cancel')}
        confirmDisabled={busy}
        danger
        onConfirm={() => void onConfirmImport()}
        onCancel={() => setPending(null)}
      >
        {pending && (
          <>
            <p>
              {t('settings.importExportedAt', {
                date: formatDate(pending.summary.exportedAt),
                version: pending.summary.appVersion,
              })}
            </p>
            {pending.summary.profileName !== null && (
              <p>{t('settings.importProfile', { name: pending.summary.profileName || '—' })}</p>
            )}
            <p>
              {t('settings.importCounts', {
                sessions: pending.summary.counts.sessions,
                vocabulary: pending.summary.counts.vocabulary,
                attempts: pending.summary.counts.attempts,
                xp: pending.summary.counts.xpEvents,
              })}
            </p>
            <Notice tone="warning">{t('settings.importHint')}</Notice>
          </>
        )}
      </ConfirmDialog>
    </Card>
  );
}
