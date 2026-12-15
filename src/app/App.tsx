import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { createHashRouter, Navigate, Outlet, RouterProvider } from 'react-router';
import type { UiLanguage } from '../db/types';
import { CoachPage } from '../features/coach/CoachPage';
import { HomePage } from '../features/home/HomePage';
import { OnboardingPage } from '../features/onboarding/OnboardingPage';
import { PathPage } from '../features/path/PathPage';
import { ProgressPage } from '../features/progress/ProgressPage';
import { ReviewPage } from '../features/review/ReviewPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { I18nProvider } from '../i18n/I18nProvider';
import { AppShell } from './AppShell';
import { ProfileContext, useProfile, useSettings } from './data';
import { PwaStatus } from './PwaStatus';

// Séances et diagnostic chargés à la demande (contenu pédagogique) ; précachés pour le hors-ligne.
const LessonSessionPage = lazy(() => import('../features/session/LessonSessionPage').then((m) => ({ default: m.LessonSessionPage })));
const DiagnosticPage = lazy(() => import('../features/diagnostic/DiagnosticPage').then((m) => ({ default: m.DiagnosticPage })));

function Lazy({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p role="status" className="text-muted">…</p>}>{children}</Suspense>;
}

function RequireProfile() {
  const profile = useProfile();
  if (profile === undefined) return null;
  return profile ? (
    <ProfileContext.Provider value={profile}>
      <Outlet />
    </ProfileContext.Provider>
  ) : (
    <Navigate to="/onboarding" replace />
  );
}

function OnboardingRoute({ onLanguage }: { onLanguage: (l: UiLanguage) => void }) {
  const profile = useProfile();
  if (profile === undefined) return null;
  return profile ? <Navigate to="/" replace /> : <OnboardingPage onLanguageChange={onLanguage} />;
}

/**
 * Routeur par hash (#/path…) : fonctionne sur tout hébergement statique, y compris
 * GitHub Pages dans un sous-dossier, sans configuration de réécriture d'URL.
 */
function buildRouter(onLanguage: (l: UiLanguage) => void) {
  return createHashRouter([
    { path: '/onboarding', element: <OnboardingRoute onLanguage={onLanguage} /> },
    {
      element: <RequireProfile />,
      children: [
        {
          element: <AppShell />,
          children: [
            { index: true, element: <HomePage /> },
            { path: 'path', element: <PathPage /> },
            { path: 'coach', element: <CoachPage /> },
            { path: 'review', element: <ReviewPage /> },
            { path: 'progress', element: <ProgressPage /> },
            { path: 'settings', element: <SettingsPage /> },
            { path: 'lesson/:lessonId', element: <Lazy><LessonSessionPage /></Lazy> },
            { path: 'diagnostic', element: <Lazy><DiagnosticPage /></Lazy> },
          ],
        },
      ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
  ]);
}

export function App({ enablePwa = true }: { enablePwa?: boolean }) {
  const profile = useProfile();
  const settings = useSettings();
  // Langue choisie pendant l'onboarding, avant que le profil n'existe. Interface FR par défaut.
  const [draftLanguage, setDraftLanguage] = useState<UiLanguage>('fr');
  const [router] = useState(() => buildRouter(setDraftLanguage));

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(settings.reduceMotion);
  }, [settings.reduceMotion]);

  if (profile === undefined) {
    return (
      <div className="grid min-h-dvh place-items-center text-muted" role="status">
        …
      </div>
    );
  }

  return (
    <I18nProvider language={profile?.uiLanguage ?? draftLanguage}>
      <RouterProvider router={router} />
      {enablePwa && <PwaStatus />}
    </I18nProvider>
  );
}
