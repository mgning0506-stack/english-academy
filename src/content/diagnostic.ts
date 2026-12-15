import type { CefrLevel } from '../db/types';
import type { Localized } from './types';

/**
 * Banque d'items du diagnostic écrit (QCM, anglais américain), A1 → B2.
 * Trois items par niveau et par compétence. Les identifiants sont stables.
 * Écoute, oral et écriture ne sont pas évalués ici (marqués « non testés »).
 */
export type DiagnosticSkill = 'grammar' | 'vocabulary' | 'reading';
export const DIAGNOSTIC_SKILLS: DiagnosticSkill[] = ['grammar', 'vocabulary', 'reading'];
export const DIAGNOSTIC_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2'];

export interface DiagnosticItem {
  id: string;
  skill: DiagnosticSkill;
  level: CefrLevel;
  passageId?: string;
  question: string;
  choices: string[];
  answer: number;
}

export const PASSAGES: Record<string, { level: CefrLevel; text: string }> = {
  'p-a1': {
    level: 'A1',
    text: 'Hi! My name is Lucy. I’m 24, and I live in Denver with my brother, Sam. I work in a bakery. I start work at 6 a.m., so I get up very early.',
  },
  'p-a2': {
    level: 'A2',
    text: 'Last summer, Carlos and his wife drove from Miami to New Orleans. The trip took two days. They stopped in a small town in Alabama because their car had a problem. A mechanic fixed it in an hour, and they had lunch at a great local diner.',
  },
  'p-b1': {
    level: 'B1',
    text: 'Remote work has changed the way many Americans live. Some people have moved away from expensive cities, since they no longer need to commute every day. However, not everyone is happy with the change: some employees say they miss chatting with coworkers, and managers worry that new hires learn more slowly when they rarely meet their team in person.',
  },
  'p-b2': {
    level: 'B2',
    text: 'Although the city council insists the new stadium will pay for itself within a decade, independent economists remain skeptical. They point out that similar projects elsewhere have rarely generated the promised tax revenue, largely because spending at the stadium tends to replace, rather than add to, money residents would have spent locally anyway.',
  },
};

export const DIAGNOSTIC_ITEMS: DiagnosticItem[] = [
  // Grammar
  { id: 'g-a1-1', skill: 'grammar', level: 'A1', question: 'She ___ a doctor.', choices: ['is', 'are', 'am', 'be'], answer: 0 },
  { id: 'g-a1-2', skill: 'grammar', level: 'A1', question: '___ you like coffee?', choices: ['Do', 'Does', 'Are', 'Is'], answer: 0 },
  { id: 'g-a1-3', skill: 'grammar', level: 'A1', question: 'There ___ two books on the table.', choices: ['are', 'is', 'be', 'am'], answer: 0 },
  { id: 'g-a2-1', skill: 'grammar', level: 'A2', question: 'Yesterday I ___ to the store.', choices: ['went', 'go', 'goed', 'gone'], answer: 0 },
  { id: 'g-a2-2', skill: 'grammar', level: 'A2', question: 'Mia is ___ than her brother.', choices: ['taller', 'more tall', 'tallest', 'as tall'], answer: 0 },
  { id: 'g-a2-3', skill: 'grammar', level: 'A2', question: 'I’m ___ visit my aunt next weekend.', choices: ['going to', 'go to', 'will to', 'going'], answer: 0 },
  { id: 'g-b1-1', skill: 'grammar', level: 'B1', question: 'I ___ in Chicago since 2019.', choices: ['have lived', 'live', 'am living', 'lived'], answer: 0 },
  { id: 'g-b1-2', skill: 'grammar', level: 'B1', question: 'If it rains tomorrow, we ___ at home.', choices: ['will stay', 'stay', 'would stay', 'stayed'], answer: 0 },
  { id: 'g-b1-3', skill: 'grammar', level: 'B1', question: 'The man ___ called you is my boss.', choices: ['who', 'which', 'what', 'whose'], answer: 0 },
  { id: 'g-b2-1', skill: 'grammar', level: 'B2', question: 'The report ___ by the team last week.', choices: ['was written', 'wrote', 'has written', 'is writing'], answer: 0 },
  { id: 'g-b2-2', skill: 'grammar', level: 'B2', question: 'If I had known, I ___ you.', choices: ['would have told', 'would tell', 'had told', 'will have told'], answer: 0 },
  { id: 'g-b2-3', skill: 'grammar', level: 'B2', question: 'She must ___ the train; she isn’t here yet.', choices: ['have missed', 'missed', 'has missed', 'missing'], answer: 0 },
  // Vocabulary
  { id: 'v-a1-1', skill: 'vocabulary', level: 'A1', question: 'The opposite of “big” is ___.', choices: ['small', 'tall', 'long', 'old'], answer: 0 },
  { id: 'v-a1-2', skill: 'vocabulary', level: 'A1', question: 'My father’s sister is my ___.', choices: ['aunt', 'uncle', 'cousin', 'niece'], answer: 0 },
  { id: 'v-a1-3', skill: 'vocabulary', level: 'A1', question: 'We usually eat breakfast in the ___.', choices: ['morning', 'night', 'evening', 'weekend'], answer: 0 },
  { id: 'v-a2-1', skill: 'vocabulary', level: 'A2', question: 'I’d like to ___ a table for four at 8 p.m.', choices: ['book', 'take', 'do', 'hold'], answer: 0 },
  { id: 'v-a2-2', skill: 'vocabulary', level: 'A2', question: 'The doctor gave me a ___ for some medicine.', choices: ['prescription', 'recipe', 'receipt', 'ticket'], answer: 0 },
  { id: 'v-a2-3', skill: 'vocabulary', level: 'A2', question: 'Can you ___ me a favor?', choices: ['do', 'make', 'give', 'take'], answer: 0 },
  { id: 'v-b1-1', skill: 'vocabulary', level: 'B1', question: 'We had to ___ the meeting because the manager was sick.', choices: ['put off', 'put on', 'put up', 'put in'], answer: 0 },
  { id: 'v-b1-2', skill: 'vocabulary', level: 'B1', question: 'He’s very ___ — he cries at sad movies.', choices: ['sensitive', 'sensible', 'reasonable', 'nervous'], answer: 0 },
  { id: 'v-b1-3', skill: 'vocabulary', level: 'B1', question: '“Actually, I’m from Ohio.” Here, “actually” means:', choices: ['en fait', 'actuellement', 'activement', 'évidemment'], answer: 0 },
  { id: 'v-b2-1', skill: 'vocabulary', level: 'B2', question: 'The company had to ___ 200 employees.', choices: ['lay off', 'lay down', 'lay out', 'lay up'], answer: 0 },
  { id: 'v-b2-2', skill: 'vocabulary', level: 'B2', question: 'His argument doesn’t ___ water.', choices: ['hold', 'keep', 'carry', 'take'], answer: 0 },
  { id: 'v-b2-3', skill: 'vocabulary', level: 'B2', question: 'We need to ___ a balance between work and family.', choices: ['strike', 'hit', 'beat', 'knock'], answer: 0 },
  // Reading
  { id: 'r-a1-1', skill: 'reading', level: 'A1', passageId: 'p-a1', question: 'Where does Lucy work?', choices: ['In a bakery', 'In a bank', 'In a school', 'In a hospital'], answer: 0 },
  { id: 'r-a1-2', skill: 'reading', level: 'A1', passageId: 'p-a1', question: 'Who does Lucy live with?', choices: ['Her brother', 'Her sister', 'Her parents', 'Nobody'], answer: 0 },
  { id: 'r-a1-3', skill: 'reading', level: 'A1', passageId: 'p-a1', question: 'Why does Lucy get up early?', choices: ['She starts work at 6 a.m.', 'She goes to school.', 'She goes running.', 'She lives far from work.'], answer: 0 },
  { id: 'r-a2-1', skill: 'reading', level: 'A2', passageId: 'p-a2', question: 'How did Carlos and his wife travel?', choices: ['By car', 'By plane', 'By train', 'By bus'], answer: 0 },
  { id: 'r-a2-2', skill: 'reading', level: 'A2', passageId: 'p-a2', question: 'Why did they stop in Alabama?', choices: ['Their car had a problem.', 'They visited friends.', 'They were tired.', 'They wanted to see a diner.'], answer: 0 },
  { id: 'r-a2-3', skill: 'reading', level: 'A2', passageId: 'p-a2', question: 'How long did the repair take?', choices: ['An hour', 'Two days', 'A morning', 'A week'], answer: 0 },
  { id: 'r-b1-1', skill: 'reading', level: 'B1', passageId: 'p-b1', question: 'Why have some people left expensive cities?', choices: ['They don’t need to commute every day.', 'Their companies closed.', 'Cities became dangerous.', 'They lost their jobs.'], answer: 0 },
  { id: 'r-b1-2', skill: 'reading', level: 'B1', passageId: 'p-b1', question: 'What do some employees miss?', choices: ['Talking with coworkers', 'Their daily commute', 'Their managers’ advice', 'The office food'], answer: 0 },
  { id: 'r-b1-3', skill: 'reading', level: 'B1', passageId: 'p-b1', question: 'What are managers worried about?', choices: ['New employees learning more slowly', 'Employees moving abroad', 'Higher office costs', 'People working too much'], answer: 0 },
  { id: 'r-b2-1', skill: 'reading', level: 'B2', passageId: 'p-b2', question: 'What is the economists’ attitude toward the stadium plan?', choices: ['Doubtful', 'Enthusiastic', 'Neutral', 'Angry'], answer: 0 },
  { id: 'r-b2-2', skill: 'reading', level: 'B2', passageId: 'p-b2', question: 'According to the economists, why do stadiums often fail to bring the promised revenue?', choices: ['They mostly shift local spending instead of creating new spending.', 'They cost more to build than planned.', 'Few people go to the games.', 'Tax rates are too low.'], answer: 0 },
  { id: 'r-b2-3', skill: 'reading', level: 'B2', passageId: 'p-b2', question: '“Remain skeptical” is closest in meaning to:', choices: ['still have doubts', 'are now convinced', 'refuse to comment', 'have changed their minds'], answer: 0 },
];

export const SKILL_INSTRUCTIONS: Record<DiagnosticSkill, Localized> = {
  grammar: { fr: 'Grammaire : choisissez la forme correcte.', en: 'Grammar: choose the correct form.' },
  vocabulary: { fr: 'Vocabulaire : choisissez le mot qui convient.', en: 'Vocabulary: choose the right word.' },
  reading: { fr: 'Compréhension écrite : lisez le texte, puis répondez.', en: 'Reading: read the text, then answer.' },
};
