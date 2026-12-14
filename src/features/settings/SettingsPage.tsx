import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { APP_VERSION } from '../../domain/backup/backup';
import { useI18n } from '../../i18n/I18nProvider';
import { Card } from '../../ui/Card';
import { PageHeader } from '../../ui/PageHeader';
import { DangerSection } from './DangerSection';
import { DataSection } from './DataSection';
import { InstallSection } from './InstallSection';
import { InterfaceSection } from './InterfaceSection';
import { ProfileSection } from './ProfileSection';
import { VoiceSection } from './VoiceSection';

export function SettingsPage() {
  const { t } = useI18n();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [location.hash]);

  return (
    <>
      <PageHeader title={t('settings.title')} />
      <div className="space-y-4">
        <ProfileSection />
        <InterfaceSection />
        <VoiceSection />
        <DataSection />
        <InstallSection />
        <DangerSection />
        <Card>
          <h2 className="text-lg font-semibold">{t('settings.about')}</h2>
          <p className="mt-2 text-sm text-muted">{t('settings.version', { version: APP_VERSION })}</p>
        </Card>
      </div>
    </>
  );
}
