import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { totalXp } from '../../domain/streak';
import { useI18n } from '../../i18n/I18nProvider';
import { Card, CardTitle } from '../../ui/Card';
import { PageHeader } from '../../ui/PageHeader';
import { Stat } from '../../ui/Stat';

export function ProgressPage() {
  const { t } = useI18n();
  const data = useLiveQuery(async () => {
    const [sessions, xpEvents, assessments] = await Promise.all([
      db.sessions.toArray(),
      db.xpEvents.toArray(),
      db.assessments.orderBy('date').reverse().toArray(),
    ]);
    return {
      totalMinutes: Math.floor(sessions.reduce((s, x) => s + x.activeSeconds, 0) / 60),
      completed: sessions.filter((s) => s.status === 'completed').length,
      xp: totalXp(xpEvents),
      assessments: assessments.length,
    };
  });

  return (
    <>
      <PageHeader title={t('progress.title')} />
      <div className="space-y-4">
        <Card>
          <CardTitle>{t('progress.activity')}</CardTitle>
          <p className="mt-1 text-sm text-muted">{t('progress.activityBody')}</p>
          <dl className="mt-3 grid grid-cols-3 gap-3">
            <Stat label={t('progress.totalTime')} value={t('common.minutes', { n: data?.totalMinutes ?? 0 })} />
            <Stat label={t('progress.sessions')} value={String(data?.completed ?? 0)} />
            <Stat label={t('home.xp')} value={String(data?.xp ?? 0)} />
          </dl>
        </Card>
        <Card>
          <CardTitle>{t('progress.mastery')}</CardTitle>
          <p className="mt-1 text-sm text-muted">{t('progress.masteryBody')}</p>
          <p className="mt-3">{data?.assessments ? `${t('progress.assessments')} : ${data.assessments}` : t('progress.noAssessment')}</p>
        </Card>
      </div>
    </>
  );
}
