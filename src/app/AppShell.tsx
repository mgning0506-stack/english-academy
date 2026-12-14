import { NavLink, Outlet } from 'react-router';
import { useI18n } from '../i18n/I18nProvider';
import type { MessageKey } from '../i18n/fr';
import { useOnlineStatus } from '../services/online';
import { Icon, type IconName } from './icons';

const NAV: { to: string; label: MessageKey; icon: IconName }[] = [
  { to: '/', label: 'nav.home', icon: 'home' },
  { to: '/path', label: 'nav.path', icon: 'path' },
  { to: '/coach', label: 'nav.coach', icon: 'coach' },
  { to: '/review', label: 'nav.review', icon: 'review' },
  { to: '/progress', label: 'nav.progress', icon: 'progress' },
];

/** Mise en page : barre de navigation basse sur mobile, barre latérale sur bureau, Paramètres accessibles partout. */
export function AppShell() {
  const { t } = useI18n();
  const online = useOnlineStatus();

  return (
    <div className="min-h-dvh lg:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        {t('app.skipToContent')}
      </a>

      {/* Barre latérale (bureau) */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-surface/40 p-4 lg:flex">
        <Brand />
        <nav aria-label={t('nav.main')} className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <SideLink key={item.to} {...item} label={t(item.label)} />
          ))}
        </nav>
        <SideLink to="/settings" icon="settings" label={t('nav.settings')} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* En-tête (mobile) */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-bg/95 px-4 py-2 backdrop-blur lg:hidden">
          <Brand />
          <NavLink
            to="/settings"
            aria-label={t('nav.settings')}
            className={({ isActive }) =>
              `flex size-11 items-center justify-center rounded-full ${isActive ? 'text-accent' : 'text-muted hover:text-text'}`
            }
          >
            <Icon name="settings" />
          </NavLink>
        </header>

        {!online && (
          <p role="status" className="bg-warning/15 px-4 py-2 text-center text-sm text-warning">
            <span aria-hidden="true">⚠ </span>
            {t('offline.banner')}
          </p>
        )}

        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-6 outline-none lg:pb-12 lg:pt-10">
          <Outlet />
        </main>

        {/* Navigation basse (mobile) */}
        <nav
          aria-label={t('nav.main')}
          className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur lg:hidden"
        >
          <ul className="mx-auto grid max-w-lg grid-cols-5">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs ${
                      isActive ? 'text-accent' : 'text-muted hover:text-text'
                    }`
                  }
                >
                  <Icon name={item.icon} />
                  <span>{t(item.label)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

function Brand() {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-2">
      <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-8" />
      <div className="leading-tight">
        <p className="font-semibold">{t('app.name')}</p>
        <p className="text-xs text-muted">{t('app.tagline')}</p>
      </div>
    </div>
  );
}

function SideLink({ to, label, icon }: { to: string; label: string; icon: IconName }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 rounded-[var(--radius-control)] px-3 ${
          isActive ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-surface-raised hover:text-text'
        }`
      }
    >
      <Icon name={icon} />
      <span>{label}</span>
    </NavLink>
  );
}
