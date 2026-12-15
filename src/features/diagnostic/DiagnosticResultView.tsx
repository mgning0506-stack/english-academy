import type { Assessment, SkillKey } from '../../db/types';
import { useI18n } from '../../i18n/I18nProvider';
import { Card } from '../../ui/Card';

const TESTED: SkillKey[] = ['grammar', 'vocabulary', 'reading'];

export function DiagnosticResultView({ assessment, compact = false }: { assessment: Assessment; compact?: boolean }) {
  const { t, formatDate } = useI18n();
  const levelLabel = (level: string | null) =>
    level === null || level === 'pre-A1' ? t('level.preA1') : t(`level.${level as 'A1'}`);
  return (
    <Card aria-labelledby={`diag-${assessment.id}`}>
      <h2 id={`diag-${assessment.id}`} className="text-lg font-semibold">
        {compact ? t('progress.lastDiagnostic', { date: formatDate(assessment.date) }) : t('diagnostic.resultTitle')}
      </h2>
      {!compact && <p className="text-sm text-muted">{t('diagnostic.last', { date: formatDate(assessment.date) })}</p>}
      <p className="mt-3 text-xl font-semibold text-accent">{t('diagnostic.estimate', { level: levelLabel(assessment.estimate) })}</p>
      <p className="mt-1 text-sm text-muted">{t('diagnostic.estimateNote')}</p>
      <ul className="mt-4 space-y-2">
        {TESTED.map((skill) => {
          const r = assessment.results[skill];
          return (
            <li key={skill} className="rounded-[var(--radius-control)] bg-surface-raised p-3">
              <p className="font-medium">{t(`skill.${skill}`)}</p>
              {r ? (
                <>
                  <p>{t('diagnostic.levelReached', { level: r.level === 'pre-A1' ? t('level.pre-A1') : r.level })}</p>
                  <p className="text-sm text-muted">
                    {t('diagnostic.detail', {
                      detail: Object.entries(r.byLevel)
                        .map(([level, ratio]) => `${level} ${ratio}`)
                        .join(' · '),
                    })}
                  </p>
                </>
              ) : (
                <p className="text-muted">{t('skill.notTested')}</p>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted">{t('diagnostic.untested')}</p>
    </Card>
  );
}
