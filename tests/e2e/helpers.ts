import { expect, type Page } from '@playwright/test';

export async function completeOnboarding(page: Page, name = 'Momo') {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Bienvenue dans English Academy' })).toBeVisible();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByLabel('Prénom ou pseudonyme (facultatif)').fill(name);
  await page.getByLabel('Voyage').check();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByLabel('A1 — Débutant').check();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Créer mon profil' }).click();
  await expect(page.getByRole('heading', { name: `Bonjour ${name}` })).toBeVisible();
}

/** Navigue via la barre basse (mobile) ou latérale (bureau), selon celle qui est visible. */
export async function navigate(page: Page, label: string) {
  await page.getByRole('navigation', { name: 'Navigation principale' }).getByRole('link', { name: label }).filter({ visible: true }).first().click();
}

export async function openSettings(page: Page) {
  await page.getByRole('link', { name: 'Paramètres' }).filter({ visible: true }).first().click();
  await expect(page.getByRole('heading', { name: 'Paramètres', level: 1 })).toBeVisible();
}
