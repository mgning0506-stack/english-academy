import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { useI18n } from '../../i18n/I18nProvider';
import { Badge } from '../../ui/Badge';
import { Card } from '../../ui/Card';
import { PageHeader } from '../../ui/PageHeader';

export function ReviewPage() {
  const { t } = useI18n();
  const due = useLiveQuery(() => db.vocabulary.where('dueAt').belowOrEqual(new Date().toISOString()).count());

  return (
    <>
      <PageHeader title={t('review.title')} />
      <Card>
        {due ? (
          <p>{t('review.due', { n: due })}</p>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold">{t('review.empty')}</h2>
              <Badge tone="warning">{t('common.comingPhase', { phase: 3 })}</Badge>
            </div>
            <p className="mt-2 text-muted">{t('review.emptyBody')}</p>
          </>
        )}
      </Card>
    </>
  );
}
