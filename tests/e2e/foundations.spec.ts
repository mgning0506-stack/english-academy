import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFile, writeFile } from 'node:fs/promises';
import { completeOnboarding, navigate, openSettings } from './helpers';

type AxePage = ConstructorParameters<typeof AxeBuilder>[0]['page'];

test('onboarding creates a profile that persists after reload', async ({ page }) => {
  await completeOnboarding(page);
  await expect(page.getByText('0 / 30 min enregistrées')).toBeVisible();
  await expect(page.getByText(/A1 — Débutant/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bonjour Momo' })).toBeVisible();
});

test('navigation reaches every section, with honest "coming soon" states', async ({ page }) => {
  await completeOnboarding(page);
  await navigate(page, 'Parcours');
  await expect(page.getByRole('heading', { name: 'Parcours A1 → C2' })).toBeVisible();
  await expect(page.getByText('Contenu à venir')).toHaveCount(5);
  await expect(page.getByText('1 module(s) disponible(s)')).toBeVisible();
  await navigate(page, 'Coach');
  await expect(page.getByRole('heading', { name: 'Coach', level: 1 })).toBeVisible();
  await expect(page.getByText('Disponible en phase 5')).toBeVisible();
  await navigate(page, 'Révision');
  await expect(page.getByText('Aucune carte à réviser.')).toBeVisible();
  await navigate(page, 'Progrès');
  await expect(page.getByText('Aucune évaluation pour le moment. Compétences non testées.')).toBeVisible();
  await navigate(page, 'Accueil');
  await expect(page.getByRole('heading', { name: 'Bonjour Momo' })).toBeVisible();
  await openSettings(page);
});

test('profile edits and interface language persist', async ({ page }) => {
  await completeOnboarding(page);
  await openSettings(page);
  await page.locator('#settings-name').fill('Mohamadou');
  await page.getByRole('radio', { name: '45 min' }).check();
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('✓ Enregistré')).toBeVisible();
  await page.getByRole('radio', { name: 'English (US)' }).check();
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'Home' }).filter({ visible: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Hi Mohamadou' })).toBeVisible();
  await expect(page.getByText('0 / 45 min recorded')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('export then import restores the data (round trip) with a safety backup', async ({ page }, testInfo) => {
  await completeOnboarding(page, 'Original');
  await openSettings(page);

  const exportDl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exporter une sauvegarde (JSON)' }).click();
  const exported = await exportDl;
  expect(exported.suggestedFilename()).toMatch(/^english-academy-backup-\d{4}-\d{2}-\d{2}-\d{4}\.json$/);
  const file = testInfo.outputPath('backup.json');
  await exported.saveAs(file);
  const json = JSON.parse(await readFile(file, 'utf8'));
  expect(json).toMatchObject({ format: 'english-academy-backup', version: 2 });
  expect(json.data.profile[0].displayName).toBe('Original');
  await expect(page.getByTestId('last-export')).toContainText('Dernier export');

  // Modifier les données, puis réimporter la sauvegarde.
  await page.locator('#settings-name').fill('Modifié');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText('✓ Enregistré')).toBeVisible();

  await page.getByLabel('Importer une sauvegarde').setInputFiles(file);
  const dialog = page.getByRole('dialog', { name: 'Aperçu de la sauvegarde' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Profil : Original')).toBeVisible();
  const safetyDl = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Remplacer mes données' }).click();
  const safety = await safetyDl;
  const safetyFile = testInfo.outputPath('safety.json');
  await safety.saveAs(safetyFile);
  expect(JSON.parse(await readFile(safetyFile, 'utf8')).data.profile[0].displayName).toBe('Modifié');
  await expect(page.getByText('Import terminé.')).toBeVisible();

  await page.reload();
  await expect(page.locator('#settings-name')).toHaveValue('Original');
});

test('invalid import files are rejected without changing data', async ({ page }, testInfo) => {
  await completeOnboarding(page);
  await openSettings(page);
  const bad = testInfo.outputPath('bad.json');
  await writeFile(bad, '{"hello": "world"}');
  await page.getByLabel('Importer une sauvegarde').setInputFiles(bad);
  await expect(page.getByRole('alert')).toContainText("Ce fichier n'est pas une sauvegarde English Academy.");
  const notJson = testInfo.outputPath('bad.txt');
  await writeFile(notJson, 'not json');
  await page.getByLabel('Importer une sauvegarde').setInputFiles(notJson);
  await expect(page.getByRole('alert')).toContainText("Ce fichier n'est pas un JSON valide.");
  await page.reload();
  await expect(page.locator('#settings-name')).toHaveValue('Momo');
});

test('delete all data requires explicit confirmation', async ({ page }) => {
  await completeOnboarding(page);
  await openSettings(page);
  await page.getByRole('button', { name: 'Supprimer toutes mes données' }).click();
  const dialog = page.getByRole('dialog', { name: 'Supprimer toutes les données ?' });
  const confirm = dialog.getByRole('button', { name: 'Supprimer définitivement' });
  await expect(confirm).toBeDisabled();
  await dialog.getByRole('button', { name: 'Annuler' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Supprimer toutes mes données' }).click();
  await dialog.getByLabel('Je comprends que cette action est irréversible').check();
  await confirm.click();
  await expect(page.getByRole('heading', { name: 'Bienvenue dans English Academy' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bienvenue dans English Academy' })).toBeVisible();
});

test('works offline after the first load (service worker)', async ({ page, context }) => {
  await completeOnboarding(page);
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return reg.active?.state;
  });
  // Recharger une fois pour que la page soit contrôlée par le service worker.
  await page.reload();
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Bonjour Momo' })).toBeVisible();
  await expect(page.getByText('Hors ligne : les contenus locaux restent disponibles.')).toBeVisible();
  await navigate(page, 'Parcours');
  await expect(page.getByRole('heading', { name: 'Parcours A1 → C2' })).toBeVisible();
  await context.setOffline(false);
});

test('PWA manifest and icons are served', async ({ request }) => {
  const res = await request.get('/manifest.webmanifest');
  expect(res.ok()).toBe(true);
  const manifest = await res.json();
  expect(manifest).toMatchObject({ display: 'standalone', theme_color: '#101713', short_name: 'English Academy' });
  for (const icon of manifest.icons) {
    const r = await request.get(`/${icon.src}`);
    expect(r.ok(), icon.src).toBe(true);
    expect(r.headers()['content-type']).toContain('image/png');
  }
});

test('no serious accessibility violations (axe, WCAG 2.1 AA)', async ({ page }) => {
  const check = async (label: string) => {
    // @axe-core/playwright embarque ses propres types Playwright (version différente) : simple écart de typage.
    const results = await new AxeBuilder({ page: page as unknown as AxePage }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${label}: ${v.id} — ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  };
  await page.goto('/');
  await check('onboarding');
  await completeOnboarding(page);
  await check('home');
  for (const label of ['Parcours', 'Coach', 'Révision', 'Progrès']) {
    await navigate(page, label);
    await page.waitForLoadState('networkidle');
    await check(label);
  }
  await openSettings(page);
  await check('settings');
});

test('keyboard users can skip to content and reach the navigation', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard navigation is checked on desktop');
  await completeOnboarding(page);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Aller au contenu' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});
