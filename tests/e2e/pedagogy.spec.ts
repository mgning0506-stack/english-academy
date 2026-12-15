import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { completeOnboarding, navigate } from './helpers';
import { answerExercise, currentExerciseId, next, playDiagnostic, playLesson } from './learning';

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

test('diagnostic: a beginner is placed honestly and untested skills are marked', async ({ page }) => {
  await completeOnboarding(page);
  await page.getByRole('link', { name: 'Faire le diagnostic' }).click();
  await page.getByRole('button', { name: 'Commencer le diagnostic' }).click();
  await playDiagnostic(page, (id) => /^g-a1/.test(id));
  await expect(page.getByText('Niveau indicatif global : A1 — Débutant')).toHaveCount(0);
  await expect(page.getByText('Niveau indicatif global : Débutant (A1 en cours d’acquisition)')).toBeVisible();
  await expect(page.getByText('Non testées ici : compréhension orale, expression orale, expression écrite.')).toBeVisible();
  await expect(page.getByText('Détail : A1 2/2 · A2 0/2')).toBeVisible();
  await navigate(page, 'Accueil');
  await expect(page.getByText('(résultat du diagnostic)')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Faire le diagnostic' })).toHaveCount(0);
});

test('diagnostic: a strong learner climbs to B2 and is offered an English interface', async ({ page }) => {
  await completeOnboarding(page);
  await page.goto('/#/diagnostic');
  await page.getByRole('button', { name: 'Commencer le diagnostic' }).click();
  await playDiagnostic(page, () => true);
  await expect(page.getByText('Niveau indicatif global : B2 — Intermédiaire avancé')).toBeVisible();
  await navigate(page, 'Accueil');
  await expect(page.getByRole('heading', { name: 'Passer l’interface en anglais ?' })).toBeVisible();
  await page.getByRole('button', { name: 'Plus tard' }).click();
  await expect(page.getByRole('heading', { name: 'Passer l’interface en anglais ?' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bonjour Momo' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Passer l’interface en anglais ?' })).toHaveCount(0);
});

test('lesson 1 end to end: feedback, retry at the end, summary, status and XP', async ({ page }) => {
  await completeOnboarding(page);
  await expect(page.getByText('Saluer et se présenter')).toBeVisible();
  await page.getByRole('link', { name: 'Commencer la leçon' }).click();
  await expect(page.getByRole('heading', { name: 'Objectifs' })).toBeVisible();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await expect(page.getByText('Nice to meet you.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.getByRole('heading', { name: 'Le verbe be : I am, you are' })).toBeVisible();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.locator('[data-exercise-id]')).toBeVisible();

  // Premier exercice faux : correction et explication, puis reprise en fin de séance.
  const first = await currentExerciseId(page);
  await answerExercise(page, false);
  await expect(page.getByText('Pas tout à fait')).toBeVisible();
  await expect(page.getByText('Cet exercice reviendra en fin de séance.')).toBeVisible();
  await next(page);
  await answerExercise(page, true);
  await expect(page.getByText('Correct', { exact: true })).toBeVisible();
  await next(page);

  await playLesson(page, [first!]);
  await expect(page.getByText('Exercices corrigés automatiquement : 9/10 au premier essai (90 %)')).toBeVisible();
  await expect(page.getByText('Production libre (auto-évaluée) : 1/1')).toBeVisible();
  await expect(page.getByText('Statut de la leçon : À consolider')).toBeVisible();
  await expect(page.getByText('+32')).toBeVisible(); // 11 × 2 XP + 10 XP de fin de leçon

  await page.getByRole('link', { name: 'Leçon suivante' }).click();
  await expect(page.getByRole('heading', { name: 'Objectifs' })).toBeVisible();
  await navigate(page, 'Accueil');
  await expect(page.getByRole('link', { name: 'Reprendre la séance' })).toBeVisible();
  await expect(page.getByText('XP').locator('..').getByText('32')).toBeVisible();
  await expect(page.getByText('1 jour(s)')).toBeVisible();
  await navigate(page, 'Parcours');
  await expect(page.getByRole('link', { name: 'Refaire : Saluer et se présenter' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Reprendre : Pays et nationalités' })).toBeVisible();
  await expect(page.getByText('Terminez d’abord la leçon précédente.')).toHaveCount(2);
});

test('an interrupted session resumes exactly where it stopped, without double XP', async ({ page }) => {
  await completeOnboarding(page);
  await page.getByRole('link', { name: 'Commencer la leçon' }).click();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.getByRole('heading', { name: 'Grammaire', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.locator('[data-exercise-id]')).toBeVisible();
  await answerExercise(page, true);
  await next(page);
  const id = await currentExerciseId(page);
  await answerExercise(page, true);
  await expect(page.getByText('Correct', { exact: true })).toBeVisible();

  // Rechargement brutal : même exercice, correction toujours affichée.
  await page.reload();
  await expect(page.locator(`[data-exercise-id="${id}"]`)).toBeVisible();
  await expect(page.getByText('Correct', { exact: true })).toBeVisible();

  // Fermeture puis retour par l’accueil : la séance est proposée en reprise.
  await page.goto('/');
  await page.getByRole('link', { name: 'Reprendre la séance' }).click();
  await expect(page.locator(`[data-exercise-id="${id}"]`)).toBeVisible();
  await expect(page.getByText('Correct', { exact: true })).toBeVisible();
  await next(page);
  await navigate(page, 'Accueil');
  await expect(page.getByText('XP').locator('..').getByText('4', { exact: true })).toBeVisible();
});

test('a locked lesson cannot be opened directly', async ({ page }) => {
  await completeOnboarding(page);
  await page.goto('/#/lesson/a1-1-l3');
  await expect(page.getByText('Cette leçon n’est pas encore accessible')).toBeVisible();
  await page.goto('/#/lesson/unknown');
  await expect(page.getByText('Cette leçon n’existe pas.')).toBeVisible();
});

test('session and diagnostic screens have no serious accessibility violations', async ({ page }) => {
  const check = async (label: string) => {
    const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${label}: ${v.id} — ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  };
  await completeOnboarding(page);
  await page.getByRole('link', { name: 'Commencer la leçon' }).click();
  await check('intro');
  await page.getByRole('button', { name: 'Commencer' }).click();
  await check('vocabulary');
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.getByRole('heading', { name: 'Grammaire', exact: true })).toBeVisible();
  await check('grammar');
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.locator('[data-exercise-id]')).toBeVisible();
  await check('exercise');
  await answerExercise(page, false);
  await check('feedback');
  await page.goto('/#/diagnostic');
  await page.getByRole('button', { name: 'Commencer le diagnostic' }).click();
  await check('diagnostic');
});

test('the whole A1.1 module can be completed, with a warm-up from the previous lesson', async ({ page }) => {
  test.setTimeout(120_000);
  await completeOnboarding(page);
  for (const title of ['Saluer et se présenter', 'Pays et nationalités', 'Questions avec be et nombres', 'Épeler, faire répéter et bilan']) {
    await navigate(page, 'Accueil');
    await expect(page.getByText(title, { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Commencer la leçon' }).click();
    await page.getByRole('button', { name: 'Commencer' }).click();
    if (title !== 'Saluer et se présenter') {
      await expect(page.getByRole('heading', { name: 'Rappel' })).toBeVisible();
    }
    await playLesson(page);
    await expect(page.getByText('Aucune erreur au premier essai. Bravo !')).toBeVisible();
  }
  await navigate(page, 'Accueil');
  await expect(page.getByText('Revenez demain pour l’évaluation différée de cette leçon (nécessaire pour la valider).')).toBeVisible();
  await navigate(page, 'Progrès');
  await expect(page.getByText('Séances terminées').locator('..').getByText('4', { exact: true })).toBeVisible();
});

test('a lesson is validated only after a successful delayed session on another day', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-15T10:00:00') });
  await completeOnboarding(page);
  await page.getByRole('link', { name: 'Commencer la leçon' }).click();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await playLesson(page);
  await expect(page.getByText('Statut de la leçon : À consolider')).toBeVisible();

  // Même jour : refaire la leçon ne suffit pas.
  await navigate(page, 'Parcours');
  await page.getByRole('link', { name: 'Refaire : Saluer et se présenter' }).click();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await playLesson(page);
  await expect(page.getByText('Statut de la leçon : À consolider')).toBeVisible();

  // Lendemain : évaluation différée réussie → validée.
  await page.clock.setFixedTime(new Date('2026-12-16T09:00:00'));
  await navigate(page, 'Parcours');
  await page.getByRole('link', { name: 'Refaire : Saluer et se présenter' }).click();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await playLesson(page);
  await expect(page.getByText('Statut de la leçon : Validée')).toBeVisible();
  await navigate(page, 'Accueil');
  await expect(page.getByText('2 jour(s)')).toBeVisible();
});

test('after an answer, the correct English sentence can be heard at normal and slow speed', async ({ page }) => {
  // Synthèse vocale simulée : une voix en-US, et on enregistre ce qui est prononcé.
  await page.addInitScript(() => {
    const spoken: { text: string; rate: number; lang: string }[] = [];
    (window as unknown as { __spoken: typeof spoken }).__spoken = spoken;
    const voice = { name: 'Test US', lang: 'en-US', voiceURI: 'test-us', localService: true, default: true };
    class FakeUtterance {
      text: string;
      rate = 1;
      lang = '';
      voice: unknown = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: FakeUtterance, configurable: true });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        getVoices: () => [voice],
        cancel: () => undefined,
        speak: (u: FakeUtterance) => spoken.push({ text: u.text, rate: u.rate, lang: u.lang }),
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
      },
    });
  });
  const spoken = () => page.evaluate(() => (window as unknown as { __spoken: { text: string; rate: number; lang: string }[] }).__spoken);

  await completeOnboarding(page);
  await page.getByRole('link', { name: 'Commencer la leçon' }).click();
  await page.getByRole('button', { name: 'Commencer' }).click();
  // Vocabulaire : chaque expression peut être écoutée.
  await page.getByRole('button', { name: 'Écouter : Nice to meet you. – Nice to meet you. – Nice to meet you, too.' }).click();
  expect((await spoken())[0]).toMatchObject({ lang: 'en-US', rate: 1, text: 'Nice to meet you. – Nice to meet you. – Nice to meet you, too.' });

  // Exercices : pas de son avant la réponse (il la dévoilerait), puis la phrase correcte complète.
  for (let guard = 0; guard < 30; guard++) {
    const type = await page.locator('[data-exercise-id]').count();
    if (type && ((await page.locator('#cloze-input').count()) || (await page.locator('#translation-input').count()))) break;
    if (type) {
      await answerExercise(page, true);
      await next(page);
    } else {
      await page.getByRole('button', { name: /^(Commencer|Continuer)$/ }).click({ timeout: 2000 }).catch(() => undefined);
    }
  }
  await expect(page.getByRole('button', { name: /^Écouter : / })).toHaveCount(0);
  const id = await currentExerciseId(page);
  await answerExercise(page, false);
  const expected = (await page.locator('[data-exercise-id] strong[lang="en-US"]').textContent())!;
  await page.getByRole('button', { name: `Écouter : ${expected}`, exact: true }).click();
  await page.getByRole('button', { name: `Écouter lentement : ${expected}`, exact: true }).click();
  const last = (await spoken()).slice(-2);
  expect(last[0]).toMatchObject({ text: expected, rate: 1 });
  expect(last[1]!.text).toBe(expected);
  expect(last[1]!.rate).toBeCloseTo(0.7);
  expect(id).toBeTruthy();
});

test('without an American voice, the app says so instead of showing a dead button', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { getVoices: () => [], cancel() {}, speak() {}, addEventListener() {}, removeEventListener() {} },
    });
  });
  await completeOnboarding(page);
  await page.getByRole('link', { name: 'Commencer la leçon' }).click();
  await page.getByRole('button', { name: 'Commencer' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.locator('[data-exercise-id]')).toBeVisible();
  await answerExercise(page, true);
  await expect(page.getByText('Aucune voix anglaise américaine n’est installée sur cet appareil', { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Écouter/ })).toHaveCount(0);
});
