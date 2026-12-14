import { useState } from 'react';
import { deleteAllData } from '../../db/repository';
import { useI18n } from '../../i18n/I18nProvider';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';
import { ConfirmDialog } from '../../ui/ConfirmDialog';

export function DangerSection() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  const onDelete = async () => {
    await deleteAllData();
    // Rechargement complet : la base est recréée vide et l'onboarding s'affiche.
    window.location.hash = '#/onboarding';
    window.location.reload();
  };

  return (
    <Card aria-labelledby="settings-danger" className="border border-danger/40">
      <h2 id="settings-danger" className="text-lg font-semibold">
        {t('settings.danger')}
      </h2>
      <Button variant="danger" className="mt-3" onClick={() => setOpen(true)}>
        {t('settings.delete')}
      </Button>
      <ConfirmDialog
        open={open}
        title={t('settings.deleteTitle')}
        confirmLabel={t('settings.deleteConfirm')}
        cancelLabel={t('common.cancel')}
        confirmDisabled={!acknowledged}
        danger
        onConfirm={() => void onDelete()}
        onCancel={() => {
          setOpen(false);
          setAcknowledged(false);
        }}
      >
        <p>{t('settings.deleteBody')}</p>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-text">
          <input
            type="checkbox"
            className="size-5 accent-[var(--color-accent)]"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
          />
          {t('settings.deleteConfirmLabel')}
        </label>
      </ConfirmDialog>
    </Card>
  );
}
