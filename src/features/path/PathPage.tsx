import { CURRICULUM } from '../../content/curriculum';
import { useI18n } from '../../i18n/I18nProvider';
import { Badge } from '../../ui/Badge';
import { Card } from '../../ui/Card';
import { Notice } from '../../ui/Notice';
import { PageHeader } from '../../ui/PageHeader';

export function PathPage() {
  const { t, language } = useI18n();
  return (
    <>
      <PageHeader title={t('path.title')}>{t('path.intro')}</PageHeader>
      <div className="mb-4">
        <Notice>{t('path.firstModule')}</Notice>
      </div>
      <ol className="space-y-3">
        {CURRICULUM.map((lvl) => (
          <li key={lvl.level}>
            <Card aria-labelledby={`lvl-${lvl.level}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id={`lvl-${lvl.level}`} className="text-lg font-semibold">
                  {t(`level.${lvl.level}`)}
                </h2>
                <Badge tone={lvl.available ? 'accent' : 'neutral'}>
                  {lvl.available ? t('common.available') : t('path.status.notAvailable')}
                </Badge>
              </div>
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="text-muted">{t('path.modules')}</dt>
                  <dd>{lvl.modules[language].join(' · ')}</dd>
                </div>
                <div>
                  <dt className="text-muted">{t('path.grammar')}</dt>
                  <dd lang={language}>{lvl.grammar[language]}</dd>
                </div>
                <div>
                  <dt className="text-muted">{t('path.production')}</dt>
                  <dd>{lvl.production[language]}</dd>
                </div>
              </dl>
            </Card>
          </li>
        ))}
      </ol>
    </>
  );
}
