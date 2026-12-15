import { Link } from 'react-router';
import { recommendNext, useLessonInfos } from '../../app/learningData';
import { useI18n } from '../../i18n/I18nProvider';
import { Badge } from '../../ui/Badge';
import { Card } from '../../ui/Card';

export function NextSessionCard() {
  const { t, loc } = useI18n();
  const infos = useLessonInfos();
  if (!infos) return null;
  const next = recommendNext(infos);

  return (
    <Card aria-labelledby="next-session">
      <h2 id="next-session" className="text-lg font-semibold">
        {t('home.nextSession')}
      </h2>
      {next.kind === 'done' ? (
        <p className="mt-2 text-muted">{t('home.allDone')}</p>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted">
            {t('home.lessonNext', { order: next.info.lesson.order, module: loc(next.moduleTitle) })}
          </p>
          <p className="text-xl font-semibold">{loc(next.info.lesson.title)}</p>
          <div className="mt-1">
            <Badge tone={next.kind === 'start' ? 'neutral' : 'warning'}>{t(`status.${next.info.status}`)}</Badge>
          </div>
          {next.kind === 'wait' ? (
            <p className="mt-3 text-sm text-muted">{t('home.consolidateLater')}</p>
          ) : (
            <Link
              to={`/lesson/${next.info.lesson.id}`}
              className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-[var(--radius-control)] bg-accent px-4 text-lg font-semibold text-on-accent hover:bg-accent-strong"
            >
              {next.kind === 'resume'
                ? t('home.lessonResume')
                : next.kind === 'start'
                  ? t('home.lessonStart')
                  : t('home.lessonConsolidate')}
            </Link>
          )}
        </>
      )}
    </Card>
  );
}
