import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../db/database';
import { App } from './App';

beforeEach(async () => {
  await Promise.all(db.tables.map((t) => t.clear()));
  window.location.hash = '';
});

describe('onboarding → home (integration)', () => {
  it('creates a profile and shows real, empty statistics', async () => {
    const user = userEvent.setup();
    render(<App enablePwa={false} />);

    expect(await screen.findByRole('heading', { name: 'Bienvenue dans English Academy' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Continuer' }));

    await user.type(screen.getByLabelText('Prénom ou pseudonyme (facultatif)'), 'Momo');
    await user.click(screen.getByLabelText('Travail'));
    await user.click(screen.getByLabelText('20 min'));
    await user.click(screen.getByRole('button', { name: 'Continuer' }));

    const continueBtn = screen.getByRole('button', { name: 'Continuer' });
    expect(continueBtn).toBeDisabled(); // le niveau doit être choisi explicitement
    await user.click(screen.getByLabelText('A2 — Élémentaire'));
    await user.click(continueBtn);
    await user.click(screen.getByRole('button', { name: 'Créer mon profil' }));

    expect(await screen.findByRole('heading', { name: 'Bonjour Momo' })).toBeInTheDocument();
    expect(screen.getByText('0 / 20 min enregistrées')).toBeInTheDocument();
    expect(screen.getByText(/estimation personnelle/)).toBeInTheDocument();

    const profile = await db.profile.get('me');
    expect(profile).toMatchObject({
      displayName: 'Momo',
      goals: ['conversation', 'work'],
      dailyMinutes: 20,
      levelEstimate: 'A2',
      levelSource: 'self-declared',
      uiLanguage: 'fr',
    });
    expect(await db.xpEvents.count()).toBe(0);
  });

  it('switches the interface to English during onboarding', async () => {
    const user = userEvent.setup();
    render(<App enablePwa={false} />);
    await user.click(await screen.findByLabelText('English (US)'));
    expect(await screen.findByRole('heading', { name: 'Welcome to English Academy' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
  });
});
