import type { CefrLevel } from '../db/types';

/**
 * Carte des compétences A1–C2 (source : 04_CURRICULUM.md).
 * C'est une feuille de route : aucun module n'est encore publié (`available: false`).
 * Un module ne passe à `available: true` qu'une fois ses contenus rédigés et testés.
 */
export interface CurriculumLevel {
  level: CefrLevel;
  available: boolean;
  modules: { fr: string[]; en: string[] };
  grammar: { fr: string; en: string };
  production: { fr: string; en: string };
}

export const CURRICULUM: CurriculumLevel[] = [
  {
    level: 'A1',
    available: false,
    modules: {
      fr: ['Identité', 'Famille', 'Routine', 'Achats', 'Horaires', 'Directions'],
      en: ['Identity', 'Family', 'Daily routine', 'Shopping', 'Time and schedules', 'Directions'],
    },
    grammar: {
      fr: 'be, have, present simple, articles, pluriels, questions, can, prépositions, nombres',
      en: 'be, have, present simple, articles, plurals, questions, can, prepositions, numbers',
    },
    production: {
      fr: 'Se présenter, commander, demander un prix et une direction',
      en: 'Introduce yourself, order, ask for a price and for directions',
    },
  },
  {
    level: 'A2',
    available: false,
    modules: {
      fr: ['Voyages', 'Logement', 'Santé courante', 'Loisirs', 'Travail quotidien'],
      en: ['Travel', 'Housing', 'Everyday health', 'Free time', 'Everyday work'],
    },
    grammar: {
      fr: 'past simple, going to, will, comparatifs, quantités, adverbes, modaux simples',
      en: 'past simple, going to, will, comparatives, quantities, adverbs, basic modals',
    },
    production: {
      fr: 'Raconter une journée, réserver, expliquer un besoin',
      en: 'Describe your day, make a booking, explain a need',
    },
  },
  {
    level: 'B1',
    available: false,
    modules: {
      fr: ['Expériences', 'Projets', 'Réunions', 'Opinions', 'Médias simples'],
      en: ['Experiences', 'Plans', 'Meetings', 'Opinions', 'Simple media'],
    },
    grammar: {
      fr: 'present perfect, past continuous, conditionnels 0–2, relatives, discours rapporté simple',
      en: 'present perfect, past continuous, conditionals 0–2, relative clauses, simple reported speech',
    },
    production: {
      fr: 'Raconter, justifier une opinion, gérer un imprévu',
      en: 'Tell a story, justify an opinion, handle the unexpected',
    },
  },
  {
    level: 'B2',
    available: false,
    modules: {
      fr: ['Débats', 'Entretiens', 'Réunions', 'Actualité', 'Films'],
      en: ['Debates', 'Interviews', 'Meetings', 'Current events', 'Movies'],
    },
    grammar: {
      fr: 'passif, modaux de déduction, conditionnel 3, connecteurs, collocations, phrasal verbs',
      en: 'passive, modals of deduction, third conditional, linkers, collocations, phrasal verbs',
    },
    production: {
      fr: 'Argumenter, négocier, rédiger un courriel professionnel',
      en: 'Argue a point, negotiate, write a professional email',
    },
  },
  {
    level: 'C1',
    available: false,
    modules: {
      fr: ['Présentations', 'Négociations', 'Textes complexes', 'Humour'],
      en: ['Presentations', 'Negotiations', 'Complex texts', 'Humor'],
    },
    grammar: {
      fr: 'nuances modales, inversion, emphase, registre, idiomes, cohésion',
      en: 'modal nuance, inversion, emphasis, register, idioms, cohesion',
    },
    production: {
      fr: 'Synthétiser, nuancer, présenter et répondre spontanément',
      en: 'Summarize, qualify, present, and respond spontaneously',
    },
  },
  {
    level: 'C2',
    available: false,
    modules: {
      fr: ['Rhétorique', 'Implicite', 'Registres spécialisés', 'Culture'],
      en: ['Rhetoric', 'Implied meaning', 'Specialized registers', 'Culture'],
    },
    grammar: {
      fr: 'précision lexicale, pragmatique, reformulation fine, variations stylistiques',
      en: 'lexical precision, pragmatics, fine rephrasing, stylistic variation',
    },
    production: {
      fr: "Adapter son discours avec précision et comprendre l'implicite",
      en: 'Adapt your speech precisely and understand implied meaning',
    },
  },
];
