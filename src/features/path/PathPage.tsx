import { Link } from 'react-router';
import { useLatestDiagnostic, useLessonInfos } from '../../app/learningData';
import { MODULES } from '../../content/catalog';
import { CURRICULUM } from '../../content/curriculum';
import { useI18n } from '../../i18n/I18nProvider';
import { Badge } from '../../ui/Badge';
import { Card } from '../../ui/Card';
import { PageHeader } from '../../ui/PageHeader';
import { LessonList } from './LessonList';

export function PathPage() {
  const { t, language, loc } = useI18n();
  const infos = useLessonInfos();
  const diagnostic = useLatestDiagnostic();

  return (
    <>
      <PageHeader title={t('path.title')}>{t('path.firstModule')}</PageHeader>

      <div className="space-y-4">
        {diagnostic === null && (
          <Card>
            <h2 className="text-lg font-semibold">{t('home.diagnosticTitle')}</h2>
            <p className="mt-1 text-muted">{t('home.diagnosticBody')}</p>
            <Link
              to="/diagnostic"
              className="mt-3 inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-border px-4 hover:border-accent"
            >
              {t('home.diagnosticStart')}
            </Link>
          </Card>
        )}

        {MODULES.map((module) => (
          <Card key={module.id} aria-labelledby={`module-${module.id}`}>
            <h2 id={`module-${module.id}`} className="text-lg font-semibold">
              {t('path.moduleTitle', { level: module.level, title: loc(module.title) })}
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
              {module.objectives.map((o) => (
                <li key={o.fr}>{loc(o)}</li>
              ))}
            </ul>
            <div className="mt-4">
              {infos && <LessonList infos={infos.filter((i) => i.lesson.moduleId === module.id)} />}
            </div>
            <p className="mt-3 text-xs text-muted">{t('path.masteryRule')}</p>
          </Card>
        ))}

        <h2 className="pt-4 text-xl font-semibold">{t('path.programTitle')}</h2>
        <p className="text-muted">{t('path.intro')}</p>
        <ol className="space-y-3">
          {CURRICULUM.map((lvl) => {
            const published = MODULES.filter((m) => m.level === lvl.level).length;
            return (
              <li key={lvl.level}>
                <Card aria-labelledby={`lvl-${lvl.level}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 id={`lvl-${lvl.level}`} className="text-lg font-semibold">
                      {t(`level.${lvl.level}`)}
                    </h3>
                    <Badge tone={published ? 'accent' : 'neutral'}>
                      {published ? t('path.modulesAvailable', { n: published }) : t('path.status.notAvailable')}
                    </Badge>
                  </div>
                  <dl className="mt-3 space-y-2 text-sm">
                    <div>
                      <dt className="text-muted">{t('path.modules')}</dt>
                      <dd>{lvl.modules[language].join(' · ')}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">{t('path.grammar')}</dt>
                      <dd>{lvl.grammar[language]}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">{t('path.production')}</dt>
                      <dd>{lvl.production[language]}</dd>
                    </div>
                  </dl>
                </Card>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}
