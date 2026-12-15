import type {
  ClozeExercise,
  CourseModule,
  ExerciseDef,
  FreeProductionExercise,
  Localized,
  McqExercise,
  ReorderExercise,
  TranslationExercise,
} from '../types';

/**
 * Module A1.1 — First steps (semaine 1 du programme : présentation, be, pronoms, questions, nombres, alphabet).
 * Contenu d'apprentissage en anglais américain ; consignes et explications en français et en anglais.
 * Toute modification de fond incrémente `contentVersion`. Les identifiants d'exercices ne changent jamais.
 */

const L = (fr: string, en: string): Localized => ({ fr, en });

const I = {
  mcq: L('Choisissez la bonne réponse.', 'Choose the correct answer.'),
  cloze: L('Complétez la phrase.', 'Fill in the blank.'),
  reorder: L('Remettez les mots dans l’ordre.', 'Put the words in order.'),
  translate: L('Traduisez en anglais.', 'Translate into English.'),
};

type Base = Pick<ExerciseDef, 'id' | 'skill' | 'category' | 'explanation'>;

const mcq = (b: Base, question: string, choices: string[], answer: number, instruction = I.mcq): McqExercise => ({
  ...b,
  type: 'mcq',
  instruction,
  question,
  choices,
  answer,
});
const cloze = (b: Base, sentence: string, accepted: string[], hint?: Localized): ClozeExercise => ({
  ...b,
  type: 'cloze',
  instruction: I.cloze,
  sentence,
  accepted,
  ...(hint ? { hint } : {}),
});
const reorder = (b: Base, tokens: string[], accepted: string[]): ReorderExercise => ({
  ...b,
  type: 'reorder',
  instruction: I.reorder,
  tokens,
  accepted,
});
const translate = (b: Base, source: string, accepted: string[]): TranslationExercise => ({
  ...b,
  type: 'translation',
  instruction: I.translate,
  source,
  accepted,
});
const free = (
  id: string,
  instruction: Localized,
  model: string,
  checklist: Localized[],
  explanation: Localized,
): FreeProductionExercise => ({
  id,
  skill: 'writing',
  category: 'production',
  type: 'free-production',
  instruction,
  model,
  checklist,
  explanation,
});

/* ------------------------------------------------------------------ */
/* Leçon 1 — Hi, I'm…                                                  */
/* ------------------------------------------------------------------ */

const lesson1: CourseModule['lessons'][number] = {
  id: 'a1-1-l1',
  moduleId: 'a1-1',
  order: 1,
  title: L('Saluer et se présenter', 'Greetings and introductions'),
  objectives: [
    L('Saluer quelqu’un et prendre congé, de façon formelle ou détendue.', 'Greet someone and say goodbye, formally or casually.'),
    L('Dire son prénom et demander celui de quelqu’un.', 'Say your name and ask for someone’s name.'),
    L('Utiliser I am / you are et leurs contractions (I’m, you’re).', 'Use I am / you are and their contractions (I’m, you’re).'),
  ],
  vocabulary: [
    { term: 'Hi! / Hello!', meaning: 'Salut ! / Bonjour !', example: 'Hi! I’m Sam.' },
    { term: 'Good morning.', meaning: 'Bonjour (le matin).', example: 'Good morning, Mr. Lee.' },
    { term: 'What’s your name?', meaning: 'Comment tu t’appelles ? / Quel est votre nom ?', example: 'Hi, I’m Ana. What’s your name?' },
    { term: 'My name is… / I’m…', meaning: 'Je m’appelle… / Je suis…', example: 'My name is David. I’m David.' },
    { term: 'Nice to meet you.', meaning: 'Enchanté(e).', example: '– Nice to meet you. – Nice to meet you, too.' },
    { term: 'How are you? – I’m good, thanks.', meaning: 'Comment ça va ? – Bien, merci.', example: '– How are you? – I’m good, thanks. And you?' },
    { term: 'See you later! / Bye!', meaning: 'À plus tard ! / Au revoir !', example: 'Bye, Lisa! See you later!' },
  ],
  grammar: {
    title: L('Le verbe be : I am, you are', 'The verb be: I am, you are'),
    explanation: L(
      'Be correspond à « être ». À l’oral et dans les messages, on utilise presque toujours la forme contractée : I am → I’m, you are → you’re. En anglais, on dit « I’m David » pour se présenter. Aux États-Unis, « I’m good » est la réponse la plus courante à « How are you? ».',
      'Be means “être” in French. In speech and texts, Americans almost always use the contracted form: I am → I’m, you are → you’re. To introduce yourself, say “I’m David.” In the US, “I’m good” is the most common answer to “How are you?”.',
    ),
    examples: ['I’m Lisa.', 'You’re my new teacher.', 'I’m good, thanks. And you?'],
    table: {
      head: ['Full form', 'Contraction'],
      rows: [
        ['I am', 'I’m'],
        ['you are', 'you’re'],
      ],
    },
  },
  exercises: [
    mcq(
      {
        id: 'a1-1-l1-e01',
        skill: 'vocabulary',
        category: 'greetings',
        explanation: L(
          '« Good morning » s’utilise le matin. « Good night » se dit seulement pour partir le soir ou avant d’aller se coucher.',
          '“Good morning” is for the morning. “Good night” is only for leaving in the evening or going to bed.',
        ),
      },
      'At 9 a.m., you meet a coworker. You say:',
      ['Good morning!', 'Good night!', 'Goodbye morning!'],
      0,
    ),
    mcq(
      {
        id: 'a1-1-l1-e02',
        skill: 'vocabulary',
        category: 'greetings',
        explanation: L(
          'On répond à « Nice to meet you » par « Nice to meet you, too » (moi de même).',
          'The usual answer to “Nice to meet you” is “Nice to meet you, too.”',
        ),
      },
      '“Nice to meet you.” — You answer:',
      ['Nice to meet you, too.', 'Yes, I meet.', 'I’m nice.'],
      0,
    ),
    cloze(
      {
        id: 'a1-1-l1-e03',
        skill: 'grammar',
        category: 'possessives',
        explanation: L('My = mon / ma. « My name is Daniel » = je m’appelle Daniel.', 'My shows possession: “My name is Daniel.”'),
      },
      '___ name is Daniel.',
      ['My'],
      L('« Mon nom est Daniel. »', '“Mon nom est Daniel.”'),
    ),
    cloze(
      {
        id: 'a1-1-l1-e04',
        skill: 'grammar',
        category: 'be-present',
        explanation: L('Pour se présenter : I’m (= I am) + prénom.', 'To introduce yourself: I’m (= I am) + name.'),
      },
      'Hi, ___ Maria.',
      ['I’m', 'I am'],
      L('« Salut, je suis Maria. »', '“Salut, je suis Maria.”'),
    ),
    cloze(
      {
        id: 'a1-1-l1-e05',
        skill: 'grammar',
        category: 'be-present',
        explanation: L('Avec you, le verbe be devient are : you are (you’re).', 'With you, be becomes are: you are (you’re).'),
      },
      'You ___ my new neighbor.',
      ['are'],
      L('« Tu es mon nouveau voisin. »', '“Tu es mon nouveau voisin.”'),
    ),
    reorder(
      {
        id: 'a1-1-l1-e06',
        skill: 'grammar',
        category: 'questions',
        explanation: L('Question : What’s (= What is) + your name?', 'Question: What’s (= What is) + your name?'),
      },
      ['name', 'What’s', 'your'],
      ['What’s your name?'],
    ),
    reorder(
      {
        id: 'a1-1-l1-e07',
        skill: 'vocabulary',
        category: 'greetings',
        explanation: L('Expression figée : Nice to meet you.', 'Fixed expression: Nice to meet you.'),
      },
      ['meet', 'Nice', 'you', 'to'],
      ['Nice to meet you.'],
    ),
    translate(
      {
        id: 'a1-1-l1-e08',
        skill: 'writing',
        category: 'introductions',
        explanation: L(
          '« Je m’appelle » se dit My name is… ou simplement I’m…',
          '“Je m’appelle” is My name is… or simply I’m…',
        ),
      },
      'Je m’appelle Paul.',
      ['My name is Paul.', 'I’m Paul.', 'I am Paul.'],
    ),
    translate(
      {
        id: 'a1-1-l1-e09',
        skill: 'writing',
        category: 'greetings',
        explanation: L(
          'How are you? est la formule standard. How’s it going? est plus détendu.',
          'How are you? is the standard phrase. How’s it going? is more casual.',
        ),
      },
      'Comment ça va ?',
      ['How are you?', 'How are you doing?', 'How’s it going?', 'How is it going?', 'How are things?'],
    ),
    mcq(
      {
        id: 'a1-1-l1-e10',
        skill: 'grammar',
        category: 'be-present',
        explanation: L(
          'On répond avec be : I’m good / I’m fine. « I have good » est un calque du français.',
          'Answer with be: I’m good / I’m fine. “I have good” is incorrect.',
        ),
      },
      '“How are you?” — Which answer is natural?',
      ['I’m good, thanks. And you?', 'I have good.', 'I’m fine of you.'],
      0,
    ),
  ],
  transfer: free(
    'a1-1-l1-t01',
    L(
      'Présentez-vous en 2 ou 3 phrases : saluez, dites votre prénom et demandez celui de l’autre personne.',
      'Introduce yourself in 2 or 3 sentences: say hello, give your name, and ask for the other person’s name.',
    ),
    'Hi! I’m Karim. Nice to meet you. What’s your name?',
    [
      L('Une salutation (Hi / Hello / Good morning)', 'A greeting (Hi / Hello / Good morning)'),
      L('Votre prénom avec I’m ou My name is', 'Your name with I’m or My name is'),
      L('Une question : What’s your name?', 'A question: What’s your name?'),
    ],
    L(
      'Comparez votre texte avec le modèle et la liste. Soyez honnête : « À revoir » n’enlève rien, cela aide à mieux cibler les révisions.',
      'Compare your text with the model and the checklist. Be honest: “Needs review” costs nothing and helps target your reviews.',
    ),
  ),
};

/* ------------------------------------------------------------------ */
/* Leçon 2 — Where are you from?                                        */
/* ------------------------------------------------------------------ */

const lesson2: CourseModule['lessons'][number] = {
  id: 'a1-1-l2',
  moduleId: 'a1-1',
  order: 2,
  title: L('Pays et nationalités', 'Countries and nationalities'),
  objectives: [
    L('Dire d’où l’on vient et demander à quelqu’un d’où il vient.', 'Say where you are from and ask where someone is from.'),
    L('Donner sa nationalité et celle d’une autre personne.', 'Give your nationality and someone else’s.'),
    L('Conjuguer be à toutes les personnes, à la forme affirmative et négative.', 'Use be with all subjects, in affirmative and negative forms.'),
  ],
  vocabulary: [
    { term: 'Where are you from?', meaning: 'D’où viens-tu ? / D’où venez-vous ?', example: '– Where are you from? – I’m from Dakar.' },
    { term: 'I’m from France.', meaning: 'Je viens de France.', example: 'I’m from France, but I live in Boston.' },
    { term: 'French', meaning: 'français(e)', example: 'She’s French.' },
    { term: 'the United States / American', meaning: 'les États-Unis / américain(e)', example: 'He’s from the United States. He’s American.' },
    { term: 'Senegal / Senegalese', meaning: 'le Sénégal / sénégalais(e)', example: 'My parents are Senegalese.' },
    { term: 'Canada / Canadian', meaning: 'le Canada / canadien(ne)', example: 'Our new manager is Canadian.' },
    { term: 'He’s / She’s from…', meaning: 'Il / Elle vient de…', example: 'She’s from Mexico City.' },
  ],
  grammar: {
    title: L('Le verbe be au présent (toutes les personnes) et la négation', 'Be in the present (all subjects) and the negative'),
    explanation: L(
      'Be change selon le sujet : I am, you/we/they are, he/she/it is. Pour la négation, on ajoute not : I’m not, he isn’t (= is not), they aren’t (= are not). Les nationalités et les pays prennent toujours une majuscule en anglais : French, American.',
      'Be changes with the subject: I am, you/we/they are, he/she/it is. For the negative, add not: I’m not, he isn’t (= is not), they aren’t (= are not). Countries and nationalities always start with a capital letter: French, American.',
    ),
    examples: ['She’s from Canada.', 'We’re Senegalese.', 'Tom isn’t American. He’s Canadian.'],
    table: {
      head: ['Subject', 'Affirmative', 'Negative'],
      rows: [
        ['I', 'I’m', 'I’m not'],
        ['you / we / they', 'you’re / we’re / they’re', 'aren’t'],
        ['he / she / it', 'he’s / she’s / it’s', 'isn’t'],
      ],
    },
  },
  exercises: [
    mcq(
      {
        id: 'a1-1-l2-e01',
        skill: 'grammar',
        category: 'be-present',
        explanation: L('Avec he / she / it, be devient is.', 'With he / she / it, be becomes is.'),
      },
      'She ___ from Canada.',
      ['is', 'are', 'am'],
      0,
    ),
    mcq(
      {
        id: 'a1-1-l2-e02',
        skill: 'grammar',
        category: 'be-present',
        explanation: L('Avec they (pluriel), be devient are.', 'With they (plural), be becomes are.'),
      },
      'They ___ American.',
      ['are', 'is', 'be'],
      0,
    ),
    cloze(
      {
        id: 'a1-1-l2-e03',
        skill: 'grammar',
        category: 'be-present',
        explanation: L('We + are : We are (We’re) from Dakar.', 'We + are: We are (We’re) from Dakar.'),
      },
      'We ___ from Dakar.',
      ['are'],
    ),
    cloze(
      {
        id: 'a1-1-l2-e04',
        skill: 'grammar',
        category: 'be-negative',
        explanation: L('Négation avec I : I’m not.', 'Negative with I: I’m not.'),
      },
      'I’m ___ from Paris. I’m from Lyon.',
      ['not'],
      L('« Je ne viens pas de Paris. »', '“Je ne viens pas de Paris.”'),
    ),
    cloze(
      {
        id: 'a1-1-l2-e05',
        skill: 'grammar',
        category: 'be-negative',
        explanation: L('Négation avec he : he isn’t (= he is not).', 'Negative with he: he isn’t (= he is not).'),
      },
      'He ___ Senegalese. He’s Ivorian.',
      ['isn’t', 'is not'],
      L('Forme négative : « Il n’est pas sénégalais. »', 'Negative form: “Il n’est pas sénégalais.”'),
    ),
    mcq(
      {
        id: 'a1-1-l2-e06',
        skill: 'vocabulary',
        category: 'nationalities',
        explanation: L(
          'France est le pays ; French est la nationalité, et elle prend une majuscule.',
          'France is the country; French is the nationality, and it takes a capital letter.',
        ),
      },
      '« Je suis française. » =',
      ['I’m French.', 'I’m France.', 'I’m french.'],
      0,
    ),
    reorder(
      {
        id: 'a1-1-l2-e07',
        skill: 'grammar',
        category: 'questions',
        explanation: L('Question avec be : Where + are + you + from?', 'Question with be: Where + are + you + from?'),
      },
      ['are', 'Where', 'from', 'you'],
      ['Where are you from?'],
    ),
    reorder(
      {
        id: 'a1-1-l2-e08',
        skill: 'grammar',
        category: 'be-negative',
        explanation: L('Sujet + isn’t + nationalité.', 'Subject + isn’t + nationality.'),
      },
      ['isn’t', 'Tom', 'American'],
      ['Tom isn’t American.'],
    ),
    translate(
      {
        id: 'a1-1-l2-e09',
        skill: 'writing',
        category: 'nationalities',
        explanation: L('He’s (= He is) + nationalité avec majuscule.', 'He’s (= He is) + nationality with a capital letter.'),
      },
      'Il est américain.',
      ['He’s American.', 'He is American.'],
    ),
    translate(
      {
        id: 'a1-1-l2-e10',
        skill: 'writing',
        category: 'be-negative',
        explanation: L(
          'Deux formes négatives sont correctes : We’re not ou We aren’t. Pas de « s » aux adjectifs de nationalité.',
          'Both negatives are correct: We’re not or We aren’t. Nationality adjectives never take an -s.',
        ),
      },
      'Nous ne sommes pas canadiens.',
      ['We’re not Canadian.', 'We aren’t Canadian.', 'We are not Canadian.'],
    ),
  ],
  transfer: free(
    'a1-1-l2-t01',
    L(
      'Écrivez 3 ou 4 phrases : d’où vous venez, votre nationalité, puis d’où vient un(e) ami(e) et sa nationalité.',
      'Write 3 or 4 sentences: where you are from, your nationality, then where a friend is from and their nationality.',
    ),
    'I’m from Senegal. I’m Senegalese. My friend Anna is from Canada. She’s Canadian.',
    [
      L('I’m from + pays', 'I’m from + country'),
      L('Votre nationalité avec une majuscule', 'Your nationality with a capital letter'),
      L('He’s / She’s pour parler de quelqu’un d’autre', 'He’s / She’s to talk about someone else'),
    ],
    L(
      'Vérifiez surtout is / are et les majuscules des nationalités.',
      'Check especially is / are and capital letters for nationalities.',
    ),
  ),
};

/* ------------------------------------------------------------------ */
/* Leçon 3 — Questions and numbers                                       */
/* ------------------------------------------------------------------ */

const lesson3: CourseModule['lessons'][number] = {
  id: 'a1-1-l3',
  moduleId: 'a1-1',
  order: 3,
  title: L('Questions avec be et nombres', 'Questions with be and numbers'),
  objectives: [
    L('Poser des questions fermées avec be et y répondre brièvement (Yes, I am.).', 'Ask yes/no questions with be and give short answers (Yes, I am.).'),
    L('Demander et donner son âge et son numéro de téléphone.', 'Ask for and give your age and phone number.'),
    L('Compter de 0 à 100 sans confondre fifteen et fifty.', 'Count from 0 to 100 without confusing fifteen and fifty.'),
  ],
  vocabulary: [
    { term: 'How old are you? – I’m 30.', meaning: 'Quel âge as-tu ? – J’ai 30 ans.', example: '– How old are you? – I’m 30.' },
    { term: 'What’s your phone number?', meaning: 'Quel est ton numéro de téléphone ?', example: 'What’s your phone number? – It’s 555-0142.' },
    { term: 'Yes, I am. / No, I’m not.', meaning: 'Oui. / Non. (réponses courtes)', example: '– Are you a student? – Yes, I am.' },
    { term: 'twelve, twenty, thirty', meaning: '12, 20, 30', example: 'My son is twelve.' },
    { term: 'fifteen / fifty', meaning: '15 / 50', example: 'Fifteen (15) — stress on -TEEN. Fifty (50) — stress on FIF-.' },
    { term: 'Are you a student?', meaning: 'Es-tu étudiant(e) ?', example: 'Are you a student or a teacher?' },
  ],
  grammar: {
    title: L('Questions avec be, réponses courtes et l’âge', 'Questions with be, short answers, and age'),
    explanation: L(
      'Pour poser une question, on inverse le sujet et be : You are… → Are you…? Réponse courte : Yes, I am. / No, I’m not. (jamais « Yes, I’m. »). Pour l’âge, on utilise be, pas have : I’m 25 (years old). Nombres : 13 à 19 finissent en -teen, les dizaines en -ty ; attention à forty (40), sans « u ».',
      'To ask a question, swap the subject and be: You are… → Are you…? Short answers: Yes, I am. / No, I’m not. (never “Yes, I’m.”). For age, use be, not have: I’m 25 (years old). Numbers 13–19 end in -teen, tens end in -ty; note forty (40), with no “u”.',
    ),
    examples: ['Are you from Texas? – No, I’m not.', 'Is she your sister? – Yes, she is.', 'I’m 25 years old.'],
    table: {
      head: ['Number', 'Word'],
      rows: [
        ['13 / 30', 'thirteen / thirty'],
        ['15 / 50', 'fifteen / fifty'],
        ['40', 'forty'],
        ['100', 'one hundred'],
      ],
    },
  },
  exercises: [
    mcq(
      {
        id: 'a1-1-l3-e01',
        skill: 'grammar',
        category: 'age',
        explanation: L(
          'L’âge se dit avec be : I’m 25 ou I’m 25 years old. « I’m 25 years » seul est incorrect.',
          'Age uses be: I’m 25 or I’m 25 years old. “I’m 25 years” alone is incorrect.',
        ),
      },
      '« J’ai 25 ans. » =',
      ['I’m 25.', 'I have 25 years.', 'I’m 25 years.'],
      0,
    ),
    mcq(
      {
        id: 'a1-1-l3-e02',
        skill: 'grammar',
        category: 'short-answers',
        explanation: L(
          'Dans une réponse courte affirmative, on ne contracte pas : Yes, I am.',
          'In a short affirmative answer, don’t contract: Yes, I am.',
        ),
      },
      '“Are you a teacher?”',
      ['Yes, I am.', 'Yes, I’m.', 'Yes, I teacher.'],
      0,
    ),
    cloze(
      {
        id: 'a1-1-l3-e03',
        skill: 'grammar',
        category: 'questions',
        explanation: L('Question avec she : Is she…?', 'Question with she: Is she…?'),
      },
      '___ she your sister?',
      ['Is'],
    ),
    cloze(
      {
        id: 'a1-1-l3-e04',
        skill: 'vocabulary',
        category: 'age',
        explanation: L('Pour demander l’âge : How old are you?', 'To ask about age: How old are you?'),
      },
      'How ___ are you? – I’m 19.',
      ['old'],
    ),
    cloze(
      {
        id: 'a1-1-l3-e05',
        skill: 'vocabulary',
        category: 'numbers',
        explanation: L('15 = fifteen (accent sur -TEEN). 50 = fifty.', '15 = fifteen (stress on -TEEN). 50 = fifty.'),
      },
      '15 = ___',
      ['fifteen'],
      L('Écrivez le nombre en lettres.', 'Write the number in words.'),
    ),
    cloze(
      {
        id: 'a1-1-l3-e06',
        skill: 'vocabulary',
        category: 'numbers',
        explanation: L('40 = forty, sans « u » (alors que 4 = four).', '40 = forty, with no “u” (even though 4 = four).'),
      },
      '40 = ___',
      ['forty'],
      L('Écrivez le nombre en lettres.', 'Write the number in words.'),
    ),
    reorder(
      {
        id: 'a1-1-l3-e07',
        skill: 'grammar',
        category: 'questions',
        explanation: L('How old + are + you?', 'How old + are + you?'),
      },
      ['you', 'are', 'How', 'old'],
      ['How old are you?'],
    ),
    reorder(
      {
        id: 'a1-1-l3-e08',
        skill: 'grammar',
        category: 'questions',
        explanation: L('Question : Is + he + from + Texas?', 'Question: Is + he + from + Texas?'),
      },
      ['Is', 'from', 'he', 'Texas'],
      ['Is he from Texas?'],
    ),
    translate(
      {
        id: 'a1-1-l3-e09',
        skill: 'writing',
        category: 'questions',
        explanation: L('What’s (= What is) your phone number?', 'What’s (= What is) your phone number?'),
      },
      'Quel est ton numéro de téléphone ?',
      ['What’s your phone number?', 'What is your phone number?', 'What’s your number?', 'What is your number?'],
    ),
    translate(
      {
        id: 'a1-1-l3-e10',
        skill: 'writing',
        category: 'age',
        explanation: L(
          'Avoir … ans = be + nombre : She’s 32 (years old).',
          'Age = be + number: She’s 32 (years old).',
        ),
      },
      'Elle a 32 ans.',
      [
        'She’s 32.',
        'She is 32.',
        'She’s 32 years old.',
        'She is 32 years old.',
        'She’s thirty-two.',
        'She is thirty-two.',
        'She’s thirty-two years old.',
        'She is thirty-two years old.',
      ],
    ),
    mcq(
      {
        id: 'a1-1-l3-e11',
        skill: 'grammar',
        category: 'short-answers',
        explanation: L(
          'La réponse courte reprend be : No, he isn’t.',
          'The short answer repeats be: No, he isn’t.',
        ),
      },
      '“Is he a student?” — (Non.)',
      ['No, he isn’t.', 'No, he not.', 'No, he doesn’t.'],
      0,
    ),
  ],
  transfer: free(
    'a1-1-l3-t01',
    L(
      'Écrivez un mini-dialogue de 4 répliques : demandez l’âge de quelqu’un et d’où il vient, et donnez les réponses.',
      'Write a 4-line mini-dialogue: ask someone’s age and where they’re from, and give the answers.',
    ),
    'A: How old are you?\nB: I’m 28.\nA: Where are you from?\nB: I’m from Montreal.',
    [
      L('How old are you? et une réponse avec I’m + nombre', 'How old are you? and an answer with I’m + number'),
      L('Where are you from? et une réponse avec I’m from…', 'Where are you from? and an answer with I’m from…'),
      L('Pas de « I have … years »', 'No “I have … years”'),
    ],
    L('Relisez les questions : be se place avant le sujet.', 'Reread your questions: be goes before the subject.'),
  ),
};

/* ------------------------------------------------------------------ */
/* Leçon 4 — Spelling and review                                         */
/* ------------------------------------------------------------------ */

const lesson4: CourseModule['lessons'][number] = {
  id: 'a1-1-l4',
  moduleId: 'a1-1',
  order: 4,
  title: L('Épeler, faire répéter et bilan', 'Spelling, asking to repeat, and review'),
  objectives: [
    L('Connaître les lettres qui piègent les francophones (A, E, I, G, J, Y, Z).', 'Know the letters that trick French speakers (A, E, I, G, J, Y, Z).'),
    L('Demander d’épeler, de répéter, et donner une adresse e-mail.', 'Ask someone to spell or repeat, and give an email address.'),
    L('Réutiliser tout le module dans une fiche de présentation.', 'Reuse the whole module in a short self-introduction.'),
  ],
  vocabulary: [
    { term: 'How do you spell that?', meaning: 'Comment ça s’écrit ?', example: '– My name is Siobhan. – How do you spell that?' },
    { term: 'Can you repeat that, please?', meaning: 'Pouvez-vous répéter, s’il vous plaît ?', example: 'Sorry, can you repeat that, please?' },
    { term: 'Sorry? / Excuse me?', meaning: 'Pardon ?', example: 'Sorry? I didn’t hear you.' },
    { term: 'at (@) / dot (.)', meaning: 'arobase / point', example: 'It’s sam at mail dot com.' },
    { term: 'first name / last name', meaning: 'prénom / nom de famille', example: 'My first name is Awa. My last name is Diop.' },
  ],
  grammar: {
    title: L('L’alphabet : les lettres pièges', 'The alphabet: tricky letters'),
    explanation: L(
      'Plusieurs lettres se disent très différemment en anglais. Les plus piégeuses : A se dit « éï », E se dit « i », I se dit « aï ». G (« dji ») et J (« djéï ») sont souvent inversés par les francophones. Aux États-Unis, Z se dit « zi » (« zed » est britannique). La lecture audio des lettres arrive avec la phase voix.',
      'Several letters sound very different in English. The trickiest: A sounds like “ay”, E like “ee”, I like “eye”. French speakers often swap G (“jee”) and J (“jay”). In the US, Z is “zee” (“zed” is British). Audio for the letters comes with the voice phase.',
    ),
    examples: ['A-W-A → “ay, double-you, ay”', 'G = “jee”, J = “jay”', 'Z = “zee” (US)'],
    table: {
      head: ['Letter', 'Sounds like'],
      rows: [
        ['A', 'ay (éï)'],
        ['E', 'ee (i)'],
        ['I', 'eye (aï)'],
        ['G', 'jee (dji)'],
        ['J', 'jay (djéï)'],
        ['R', 'ar'],
        ['Y', 'why (ouaï)'],
        ['Z', 'zee (zi)'],
      ],
    },
  },
  exercises: [
    mcq(
      {
        id: 'a1-1-l4-e01',
        skill: 'vocabulary',
        category: 'alphabet',
        explanation: L('Aux États-Unis : « zee ». « Zed » est la prononciation britannique.', 'In the US: “zee.” “Zed” is British.'),
      },
      'In American English, the letter Z is pronounced:',
      ['zee', 'zed', 'zè'],
      0,
    ),
    mcq(
      {
        id: 'a1-1-l4-e02',
        skill: 'vocabulary',
        category: 'alphabet',
        explanation: L('I se prononce « aï », comme le mot eye (œil).', 'I sounds like “eye.”'),
      },
      'Which letter sounds like “eye”?',
      ['I', 'E', 'A'],
      0,
    ),
    mcq(
      {
        id: 'a1-1-l4-e03',
        skill: 'vocabulary',
        category: 'alphabet',
        explanation: L('E se prononce « i » (ee).', 'E sounds like “ee.”'),
      },
      'Which letter sounds like “ee”?',
      ['E', 'I', 'A'],
      0,
    ),
    mcq(
      {
        id: 'a1-1-l4-e04',
        skill: 'vocabulary',
        category: 'alphabet',
        explanation: L('G = « jee », J = « jay ». Les francophones les inversent souvent.', 'G = “jee,” J = “jay.” French speakers often swap them.'),
      },
      'G sounds like “jee.” How do you say J?',
      ['jay', 'jee', 'ji'],
      0,
    ),
    cloze(
      {
        id: 'a1-1-l4-e05',
        skill: 'vocabulary',
        category: 'spelling',
        explanation: L('Épeler = spell : How do you spell…?', 'To spell: How do you spell…?'),
      },
      'How do you ___ your last name?',
      ['spell'],
    ),
    cloze(
      {
        id: 'a1-1-l4-e06',
        skill: 'vocabulary',
        category: 'spelling',
        explanation: L('@ se dit at, et le point se dit dot.', '@ is “at,” and the period is “dot.”'),
      },
      'sam@mail.com → “sam ___ mail dot com”',
      ['at'],
    ),
    reorder(
      {
        id: 'a1-1-l4-e07',
        skill: 'vocabulary',
        category: 'classroom-language',
        explanation: L('Formule polie : Can you repeat that, please?', 'Polite request: Can you repeat that, please?'),
      },
      ['please', 'Can', 'repeat', 'you', 'that'],
      ['Can you repeat that, please?'],
    ),
    translate(
      {
        id: 'a1-1-l4-e08',
        skill: 'writing',
        category: 'introductions',
        explanation: L('Nom de famille = last name (aussi surname ou family name).', 'Nom de famille = last name (also surname or family name).'),
      },
      'Quel est ton nom de famille ?',
      [
        'What’s your last name?',
        'What is your last name?',
        'What’s your surname?',
        'What is your surname?',
        'What’s your family name?',
        'What is your family name?',
      ],
    ),
    mcq(
      {
        id: 'a1-1-l4-e09',
        skill: 'grammar',
        category: 'review',
        explanation: L(
          'Bilan : l’âge avec be (is 20), et she + is (she’s).',
          'Review: age uses be (is 20), and she + is (she’s).',
        ),
      },
      'Choose the correct sentence.',
      [
        'My sister is 20, and she’s from Boston.',
        'My sister has 20 years, and she from Boston.',
        'My sister is 20, and she are from Boston.',
      ],
      0,
    ),
    translate(
      {
        id: 'a1-1-l4-e10',
        skill: 'writing',
        category: 'review',
        explanation: L(
          'Devant un métier, on met a : I’m a nurse. Négation : I’m not.',
          'Use a before a job: I’m a nurse. Negative: I’m not.',
        ),
      },
      'Je ne suis pas étudiant, je suis infirmier.',
      ['I’m not a student, I’m a nurse.', 'I am not a student, I am a nurse.'],
    ),
    cloze(
      {
        id: 'a1-1-l4-e11',
        skill: 'grammar',
        category: 'review',
        explanation: L('Question avec you : Are you…?', 'Question with you: Are you…?'),
      },
      '___ you from Chicago? – No, I’m not.',
      ['Are'],
    ),
  ],
  transfer: free(
    'a1-1-l4-t01',
    L(
      'Bilan du module : écrivez 4 ou 5 phrases pour vous présenter à un nouveau collègue (prénom épelé, âge, pays, nationalité) et posez-lui une question.',
      'Module review: write 4 or 5 sentences to introduce yourself to a new coworker (name spelled out, age, country, nationality), and ask them a question.',
    ),
    'Hi, I’m Awa. That’s A-W-A. I’m 34, and I’m from Senegal. I’m Senegalese. Where are you from?',
    [
      L('Votre prénom, épelé lettre par lettre', 'Your first name, spelled letter by letter'),
      L('Votre âge avec I’m + nombre', 'Your age with I’m + number'),
      L('Votre pays (I’m from…) et votre nationalité', 'Your country (I’m from…) and nationality'),
      L('Une question avec be (Where are you from? / Are you…?)', 'A question with be (Where are you from? / Are you…?)'),
    ],
    L('C’est la tâche de transfert du module : elle réutilise les quatre leçons.', 'This is the module’s transfer task: it reuses all four lessons.'),
  ),
};

export const MODULE_A1_1: CourseModule = {
  id: 'a1-1',
  level: 'A1',
  title: L('Premiers pas', 'First steps'),
  objectives: [
    L('Se présenter et présenter quelqu’un.', 'Introduce yourself and someone else.'),
    L('Poser des questions simples avec be.', 'Ask simple questions with be.'),
    L('Donner son âge, ses coordonnées et épeler son nom.', 'Give your age and contact details, and spell your name.'),
  ],
  prerequisites: [],
  contentVersion: 1,
  lessons: [lesson1, lesson2, lesson3, lesson4],
};
