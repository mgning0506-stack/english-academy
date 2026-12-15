import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { useRequiredProfile, useSettings } from '../../app/data';
import { db } from '../../db/database';
import { daysBetween, toLocalDate } from '../../domain/dates';
import { computeStreak, totalXp } from '../../domain/streak';
import { useI18n } from '../../i18n/I18nProvider';
import { Button } from '../../ui/Button';
import { updateProfile, updateSettings } from '../../db/repository';
import { useInProgressDiagnostic, useLatestDiagnostic } from '../../app/learningData';
import { NextSessionCard } from './NextSessionCard';
import { Card, CardTitle } from '../../ui/Card';
import { Notice } from '../../ui/Notice';
import { Stat } from '../../ui/Stat';

const BACKUP_REMINDER_DAYS = 7;

export function HomePage() {
  const { t } = useI18n();
  const profile = useRequiredProfile();
  const settings = useSettings();
  const today = toLocalDate();

  const stats = useLiveQuery(async () => {
    const [xpEvents, todaySessions, dueCards] = await Promise.all([
      db.xpEvents.toArray(),
      db.sessions.where('date').equals(today).toArray(),
      db.vocabulary.where('dueAt').belowOrEqual(new Date().toISOString()).count(),
    ]);
    return {
      xp: totalXp(xpEvents),
      streak: computeStreak(
        xpEvents.map((e) => e.localDate),
        today,
      ),
      todaySeconds: todaySessions.reduce((sum, s) => sum + s.activeSeconds, 0),
      dueCards,
    };
  }, [today]);

  const diagnostic = useLatestDiagnostic();
  const diagnosticInProgress = useInProgressDiagnostic();
  // Bascule progressive (décision C10) : proposée une fois le niveau A2 atteint au diagnostic.
  const suggestEnglishUi =
    profile.uiLanguage === 'fr' &&
    !settings.englishUiPromptDismissed &&
    diagnostic?.estimate !== undefined &&
    diagnostic?.estimate !== null &&
    diagnostic.estimate !== 'A1';

  const minutesToday = Math.floor((stats?.todaySeconds ?? 0) / 60);
  const goalRatio = Math.min(1, minutesToday / profile.dailyMinutes);
  const daysSinceBackup = settings.lastExportAt ? daysBetween(settings.lastExportAt) : null;
  const showBackupReminder = daysSinceBackup === null || daysSinceBackup >= BACKUP_REMINDER_DAYS;

  return (
    <div className="space-y-4">
      <header className="mb-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {profile.displayName ? t('home.greeting', { name: profile.displayName }) : t('home.greetingAnonymous')}
        </h1>
        <p className="mt-1 text-muted">
          {t('home.level')}{' '}
          {profile.levelEstimate
            ? t(`level.${profile.levelEstimate}`)
            : profile.levelSource === 'diagnostic'
              ? t('level.preA1')
              : '—'}{' '}
          <span className="text-sm">({t(`level.source.${profile.levelSource}`)})</span>
        </p>
      </header>

      <Card aria-labelledby="daily-goal">
        <h2 id="daily-goal" className="text-lg font-semibold">
          {t('home.dailyGoal')}
        </h2>
        <p className="mt-1 text-muted">{t('home.dailyGoalValue', { done: minutesToday, goal: profile.dailyMinutes })}</p>
        <div
          className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-raised"
          role="progressbar"
          aria-label={t('home.dailyGoal')}
          aria-valuemin={0}
          aria-valuemax={profile.dailyMinutes}
          aria-valuenow={minutesToday}
        >
          <div className="h-full rounded-full bg-accent" style={{ width: `${goalRatio * 100}%` }} />
        </div>
      </Card>

      <NextSessionCard />

      {diagnostic === null && (
        <Card>
          <CardTitle>{t('home.diagnosticTitle')}</CardTitle>
          <p className="mt-1 text-muted">{t('home.diagnosticBody')}</p>
          <Link
            to="/diagnostic"
            className="mt-3 inline-flex min-h-11 items-center rounded-[var(--radius-control)] border border-border px-4 hover:border-accent"
          >
            {diagnosticInProgress ? t('home.diagnosticResume') : t('home.diagnosticStart')}
          </Link>
        </Card>
      )}

      {suggestEnglishUi && (
        <Card aria-labelledby="english-ui">
          <h2 id="english-ui" className="text-lg font-semibold">
            {t('home.englishUiTitle')}
          </h2>
          <p className="mt-1 text-muted">{t('home.englishUiBody', { level: diagnostic?.estimate ?? '' })}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={() => void updateProfile({ uiLanguage: 'en' })}>{t('home.englishUiAccept')}</Button>
            <Button variant="secondary" onClick={() => void updateSettings({ englishUiPromptDismissed: true })}>
              {t('home.englishUiDismiss')}
            </Button>
          </div>
        </Card>
      )}

      <dl className="grid grid-cols-3 gap-3">
        <Stat label={t('home.reviewsDue')} value={String(stats?.dueCards ?? 0)} />
        <Stat label={t('home.xp')} value={String(stats?.xp ?? 0)} />
        <Stat label={t('home.streak')} value={t('home.streakValue', { n: stats?.streak ?? 0 })} />
      </dl>
      <p className="text-xs text-muted">{t('home.realDataNote')}</p>

      {showBackupReminder && (
        <Notice tone="warning">
          <p>
            {daysSinceBackup === null ? t('home.backupNever') : t('home.backupReminder', { days: daysSinceBackup })}{' '}
            <Link to="/settings#backup" className="font-semibold text-accent underline underline-offset-4">
              {t('home.backupAction')}
            </Link>
          </p>
        </Notice>
      )}
    </div>
  );
}
