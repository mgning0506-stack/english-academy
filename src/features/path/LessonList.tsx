import { Link } from 'react-router';
import type { LessonInfo } from '../../app/learningData';
import type { LessonStatus } from '../../domain/learning/mastery';
import { useI18n } from '../../i18n/I18nProvider';
import { Badge } from '../../ui/Badge';

const TONE: Record<LessonStatus, 'neutral' | 'accent' | 'warning'> = {
  'not-started': 'neutral',
  'in-progress': 'warning',
  'to-consolidate': 'warning',
  validated: 'accent',
};
const ICON: Record<LessonStatus, string> = { 'not-started': '○', 'in-progress': '◐', 'to-consolidate': '◑', validated: '✓' };

export function LessonList({ infos }: { infos: LessonInfo[] }) {
  const { t, loc } = useI18n();
  return (
    <ol className="space-y-2">
      {infos.map((info) => {
        const { lesson, status, unlocked } = info;
        const action =
          status === 'in-progress' ? t('path.resume') : status === 'not-started' ? t('path.start') : t('path.redo');
        return (
          <li key={lesson.id} className="rounded-[var(--radius-control)] bg-surface-raised p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium">
                  {lesson.order}. {loc(lesson.title)}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted">
                  <Badge tone={unlocked ? TONE[status] : 'neutral'}>
                    <span aria-hidden="true">{unlocked ? ICON[status] : '🔒'}&nbsp;</span>
                    {unlocked ? t(`status.${status}`) : t('status.locked')}
                  </Badge>
                  {info.lastRatio !== null && <span>{t('path.lastScore', { score: Math.round(info.lastRatio * 100) })}</span>}
                </div>
              </div>
              {unlocked ? (
                <Link
                  to={`/lesson/${lesson.id}`}
                  aria-label={`${action} : ${loc(lesson.title)}`}
                  className={`inline-flex min-h-11 items-center justify-center rounded-[var(--radius-control)] px-4 ${
                    status === 'validated'
                      ? 'border border-border text-text hover:border-accent'
                      : 'bg-accent font-semibold text-on-accent hover:bg-accent-strong'
                  }`}
                >
                  {action}
                </Link>
              ) : (
                <p className="text-sm text-muted">{t('path.lockedReason')}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
