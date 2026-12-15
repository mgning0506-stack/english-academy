import { expect, type Page } from '@playwright/test';
import { getExercise } from '../../src/content/catalog';
import { DIAGNOSTIC_ITEMS } from '../../src/content/diagnostic';
import { normalizeAnswer } from '../../src/domain/learning/answers';

/** Ordre des mots à cliquer pour former la phrase attendue. */
function reorderSequence(tokens: string[], answer: string): string[] {
  const target = normalizeAnswer(answer);
  const remaining = [...tokens];
  const out: string[] = [];
  while (remaining.length) {
    const i = remaining.findIndex((t) => target.startsWith(normalizeAnswer([...out, t].join(' '))));
    if (i < 0) throw new Error(`Cannot order ${tokens.join(' ')}`);
    out.push(remaining.splice(i, 1)[0]!);
  }
  return out;
}

/** Passe à l’étape suivante et attend qu’elle soit affichée. */
export async function next(page: Page) {
  await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(page.getByRole('button', { name: 'Suivant' })).toHaveCount(0);
}

export async function currentExerciseId(page: Page): Promise<string | null> {
  const el = page.locator('[data-exercise-id]');
  if ((await el.count()) === 0) return null;
  return el.getAttribute('data-exercise-id');
}

/** Répond à l’exercice affiché (juste ou faux), valide, et renvoie son identifiant. */
export async function answerExercise(page: Page, correct = true): Promise<string> {
  const id = (await currentExerciseId(page))!;
  const ex = getExercise(id)!;
  switch (ex.type) {
    case 'mcq': {
      const index = correct ? ex.answer : (ex.answer + 1) % ex.choices.length;
      await page.getByRole('radio', { name: ex.choices[index], exact: true }).check();
      break;
    }
    case 'cloze':
      await page.locator('#cloze-input').fill(correct ? ex.accepted[0]! : 'wrong');
      break;
    case 'translation':
      await page.locator('#translation-input').fill(correct ? ex.accepted[0]! : 'wrong answer');
      break;
    case 'reorder': {
      const seq = reorderSequence(ex.tokens, ex.accepted[0]!);
      const words = correct ? seq : [...seq].reverse();
      for (const w of words) await page.getByRole('button', { name: w, exact: true }).first().click();
      break;
    }
    case 'free-production':
      await page.locator('#free-text').fill(ex.model);
      await page.getByRole('button', { name: 'Voir le modèle et m’auto-évaluer' }).click();
      await page.getByRole('button', { name: correct ? 'J’ai réussi' : 'À revoir' }).click();
      return id;
  }
  await page.getByRole('button', { name: 'Valider' }).click();
  return id;
}

/** Joue une leçon jusqu’au bilan. `wrong` : exercices à rater au premier essai. */
export async function playLesson(page: Page, wrong: string[] = []) {
  for (let guard = 0; guard < 60; guard++) {
    if (await page.getByRole('heading', { name: 'Bilan de la séance' }).isVisible()) return;
    const start = page.getByRole('button', { name: /^(Commencer|Continuer)$/ });
    if (await start.isVisible()) {
      // Le bouton peut être momentanément désactivé (enregistrement en cours) puis remplacé :
      // on retente au tour suivant plutôt que d’attendre un élément détaché.
      await start.click({ timeout: 2000 }).catch(() => undefined);
      continue;
    }
    const id = await currentExerciseId(page);
    if (id) {
      const isRetry = await page.getByText('Reprise', { exact: true }).isVisible();
      await answerExercise(page, !(wrong.includes(id) && !isRetry));
      await next(page);
      continue;
    }
    await page.waitForTimeout(100);
  }
  throw new Error('Lesson did not reach the summary');
}

export async function playDiagnostic(page: Page, isCorrect: (itemId: string) => boolean) {
  for (let n = 1; n < 60; n++) {
    const heading = page.getByRole('heading', { name: `Question ${n}`, exact: true });
    const result = page.getByRole('heading', { name: 'Résultat du diagnostic' });
    await expect(heading.or(result)).toBeVisible();
    if (await result.isVisible()) return;
    const legend = page.locator('legend');
    const question = (await legend.textContent())!.trim();
    const item = DIAGNOSTIC_ITEMS.filter((i) => i.question === question);
    // Plusieurs items peuvent partager une question : on prend celui dont un choix est affiché.
    let chosen = item[0]!;
    for (const candidate of item) {
      if (await page.getByRole('radio', { name: candidate.choices[candidate.answer], exact: true }).count()) chosen = candidate;
    }
    if (isCorrect(chosen.id)) {
      await page.getByRole('radio', { name: chosen.choices[chosen.answer], exact: true }).check();
    } else {
      await page.getByRole('radio', { name: 'Je ne sais pas' }).check();
    }
    await page.getByRole('button', { name: 'Suivant' }).click();
  }
  throw new Error('Diagnostic did not finish');
}
