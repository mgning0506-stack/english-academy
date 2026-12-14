import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useI18n } from '../i18n/I18nProvider';
import { Button } from '../ui/Button';

/** Enregistre le service worker et propose la mise à jour quand une nouvelle version est prête. */
export function PwaStatus() {
  const { t } = useI18n();
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();

  // L'information « prêt hors ligne » disparaît seule ; la mise à jour attend un choix explicite.
  useEffect(() => {
    if (!offlineReady) return;
    const timer = setTimeout(() => setOfflineReady(false), 6000);
    return () => clearTimeout(timer);
  }, [offlineReady, setOfflineReady]);

  if (!needRefresh && !offlineReady) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-3 top-3 z-50 mx-auto flex max-w-md items-center gap-3 rounded-[var(--radius-card)] border border-border bg-surface-raised p-3 shadow-xl"
    >
      <p className="flex-1 text-sm">{needRefresh ? t('pwa.updateAvailable') : t('pwa.offlineReady')}</p>
      {needRefresh ? (
        <Button onClick={() => void updateServiceWorker(true)}>{t('pwa.update')}</Button>
      ) : (
        <Button variant="ghost" onClick={() => setOfflineReady(false)}>
          {t('common.close')}
        </Button>
      )}
    </div>
  );
}
