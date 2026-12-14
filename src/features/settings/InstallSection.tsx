import { useI18n } from '../../i18n/I18nProvider';
import { isIos, isStandalone, useInstallPrompt } from '../../services/install';
import { Button } from '../../ui/Button';
import { Card } from '../../ui/Card';

export function InstallSection() {
  const { t } = useI18n();
  const { canPrompt, promptInstall } = useInstallPrompt();
  const installed = isStandalone();
  return (
    <Card aria-labelledby="settings-install">
      <h2 id="settings-install" className="text-lg font-semibold">
        {t('settings.install')}
      </h2>
      <div className="mt-3 space-y-3 text-sm text-muted">
        {installed ? (
          <p>✓ {t('settings.installed')}</p>
        ) : (
          <>
            {canPrompt && <Button onClick={() => void promptInstall()}>{t('settings.installButton')}</Button>}
            {isIos() && <p>{t('settings.installIos')}</p>}
            {!canPrompt && !isIos() && <p>{t('settings.installManual')}</p>}
          </>
        )}
      </div>
    </Card>
  );
}
