import type { PlacementQuestion, CefrLevel } from '../types/language';

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  // Rus
  {
    id: 'pl-ru-1', languageId: 'ru', level: 'A1', skill: 'vocabulary', points: 1,
    promptCa: 'Com es diu «Hola» de manera formal en rus?',
    options: ['Здравствуйте', 'Пока', 'Нет', 'Спасибо'], answer: 'Здравствуйте',
  },
  {
    id: 'pl-ru-2', languageId: 'ru', level: 'A1', skill: 'listening', points: 1,
    promptCa: 'Escolta i identifica què pregunta aquesta veu:',
    audioText: 'Как тебя зовут?', targetText: 'Как тебя зовут?', transliteration: 'Kak tebya zovut?',
    options: ['Com et dius?', 'On vius?', 'Quants anys tens?', 'Què fas?'], answer: 'Com et dius?',
  },
  {
    id: 'pl-ru-3', languageId: 'ru', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Quin cas es fa servir després de «у меня нет...» (no tinc...)?',
    options: ['Genitiu', 'Nominatiu', 'Instrumental', 'Preposicional'], answer: 'Genitiu',
  },
  {
    id: 'pl-ru-4', languageId: 'ru', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Completa: «Вчера я ___ книгу» (Ahir vaig llegir un llibre).',
    options: ['прочитал', 'читаю', 'буду читать', 'читаете'], answer: 'прочитал',
  },
  {
    id: 'pl-ru-5', languageId: 'ru', level: 'B1', skill: 'vocabulary', points: 3,
    promptCa: 'Què indica la diferència entre «читать» i «прочитать»?',
    options: ['Aspecte imperfectiu vs perfectiu', 'Gènere masculí vs femení', 'Formal vs informal', 'Present vs passat'],
    answer: 'Aspecte imperfectiu vs perfectiu',
  },

  // Grec
  {
    id: 'pl-el-1', languageId: 'el', level: 'A1', skill: 'vocabulary', points: 1,
    promptCa: 'Com es diu «Gràcies» en grec modern?',
    options: ['Ευχαριστώ', 'Παρακαλώ', 'Ναι', 'Συγγνώμη'], answer: 'Ευχαριστώ',
  },
  {
    id: 'pl-el-2', languageId: 'el', level: 'A1', skill: 'listening', points: 1,
    promptCa: 'Escolta aquesta paraula i tria el seu significat:',
    audioText: 'Καληνύχτα', targetText: 'Καληνύχτα', transliteration: 'Kaliníchta',
    options: ['Bona nit', 'Bon dia', 'Bona tarda', 'Fins aviat'], answer: 'Bona nit',
  },
  {
    id: 'pl-el-3', languageId: 'el', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Quina partícula forma el futur en grec modern («parlaré»)?',
    options: ['θα', 'να', 'με', 'που'], answer: 'θα',
  },
  {
    id: 'pl-el-4', languageId: 'el', level: 'A2', skill: 'vocabulary', points: 2,
    promptCa: 'Què significa «Πόσο κοστίζει;»?',
    options: ['Quant costa?', 'On és?', 'A quina hora?', 'Com funciona?'], answer: 'Quant costa?',
  },
  {
    id: 'pl-el-5', languageId: 'el', level: 'B1', skill: 'grammar', points: 3,
    promptCa: 'Quin temps verbal es forma amb «έχω» + forma invariable del verb?',
    options: ['Pretèrit perfet (παρακείμενος)', 'Imperatiu', 'Futur simple', 'Condicional'],
    answer: 'Pretèrit perfet (παρακείμενος)',
  },

  // Asturià
  {
    id: 'pl-ast-1', languageId: 'ast', level: 'A1', skill: 'vocabulary', points: 1,
    promptCa: 'Quin és el significat de «neñu / neña» en asturià?',
    options: ['Nen / nena', 'Avi / àvia', 'Veí / veïna', 'Grup / colla'], answer: 'Nen / nena',
  },
  {
    id: 'pl-ast-2', languageId: 'ast', level: 'A1', skill: 'listening', points: 1,
    promptCa: 'Escolta i identifica què vol dir aquesta salutació:',
    audioText: '¿Qué tal tas? Munches gracies', targetText: '¿Qué tal tas? Munches gracies',
    options: ['Com estàs? Moltes gràcies', 'On aneu? Bona tarda', 'Quina hora és?', 'Fins demà'],
    answer: 'Com estàs? Moltes gràcies',
  },
  {
    id: 'pl-ast-3', languageId: 'ast', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Com es forma el plural de «la casa» i «la fueya»?',
    options: ['les cases, les fueyes', 'las casas, las fueyas', 'los cases, los fueyes', 'les casa, les fueya'],
    answer: 'les cases, les fueyes',
  },
  {
    id: 'pl-ast-4', languageId: 'ast', level: 'A2', skill: 'vocabulary', points: 2,
    promptCa: 'Quina d’aquestes paraules significa «avui» en asturià?',
    options: ['güei', 'ayeri', 'agora', 'llueu'], answer: 'güei',
  },
  {
    id: 'pl-ast-5', languageId: 'ast', level: 'B1', skill: 'grammar', points: 3,
    promptCa: 'Quin tret defineix l’asturià neutre de matèria («el lleche frío» / «la sidra fresco»)?',
    options: ['L’adjectiu acaba en -o quan modifica noms incontables', 'No té article definit', 'Sempre duu accent greu', 'El verb va al final'],
    answer: 'L’adjectiu acaba en -o quan modifica noms incontables',
  },

  // Francès
  {
    id: 'pl-fr-1', languageId: 'fr', level: 'A1', skill: 'vocabulary', points: 1,
    promptCa: 'Com es diu «si us plau» de manera formal en francès?',
    options: ['S’il vous plaît', 'Merci beaucoup', 'De rien', 'À bientôt'], answer: 'S’il vous plaît',
  },
  {
    id: 'pl-fr-2', languageId: 'fr', level: 'A1', skill: 'listening', points: 1,
    promptCa: 'Escolta i escull la traducció correcta:',
    audioText: 'J’habite à Lyon depuis deux ans', targetText: 'J’habite à Lyon depuis deux ans',
    options: ['Visc a Lió des de fa dos anys', 'Aniré a Lió dos dies', 'Vaig néixer a Lió', 'Treballo a Lió amb amics'],
    answer: 'Visc a Lió des de fa dos anys',
  },
  {
    id: 'pl-fr-3', languageId: 'fr', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Completa: «Nous ___ du cinéma à vingt heures».',
    options: ['revenons', 'revient', 'reviens', 'revenir'], answer: 'revenons',
  },
  {
    id: 'pl-fr-4', languageId: 'fr', level: 'B1', skill: 'grammar', points: 3,
    promptCa: 'Quina opció utilitza correctament el pronom «y»?',
    options: ['J’y vais demain', 'Je l’y donne', 'J’y mange une pomme', 'Y est mon livre'],
    answer: 'J’y vais demain',
  },
  {
    id: 'pl-fr-5', languageId: 'fr', level: 'B1', skill: 'grammar', points: 3,
    promptCa: 'Completa: «Bien qu’il ___ froid, nous sortons».',
    options: ['fasse', 'fait', 'fera', 'faisait'], answer: 'fasse',
  },

  // Català
  {
    id: 'pl-ca-1', languageId: 'ca', level: 'A1', skill: 'vocabulary', points: 1,
    promptCa: 'Quina expressió s’utilitza per acomiadar-se fins l’endemà?',
    options: ['Fins demà', 'Com va?', 'Perdona', 'Bon profit'], answer: 'Fins demà',
  },
  {
    id: 'pl-ca-2', languageId: 'ca', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Quina frase fa un ús correcte del pronom feble «hi»?',
    options: ['Hi vaig sovint', 'Hi compro pomes', 'Hi veig la taula', 'Hi llegeixo el llibre'],
    answer: 'Hi vaig sovint',
  },
  {
    id: 'pl-ca-3', languageId: 'ca', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Quina forma és correcta en català normatiu?',
    options: ['Hauria de venir', 'Hauria que venir', 'Tindria que venir', 'Deuria que venir'],
    answer: 'Hauria de venir',
  },
  {
    id: 'pl-ca-4', languageId: 'ca', level: 'B1', skill: 'grammar', points: 3,
    promptCa: 'Tria la combinació binària correcta («Dóna el llibre a mi»):',
    options: ['Dóna-me’l', 'Me’l dóna', 'Dóna’l-me', 'Dóna-m’ho'], answer: 'Dóna-me’l',
  },
  {
    id: 'pl-ca-5', languageId: 'ca', level: 'B2', skill: 'grammar', points: 3,
    promptCa: 'Quina d’aquestes paraules conserva accent diacrític segons la normativa vigent?',
    options: ['mà', 'dóna', 'ésser', 'cós'], answer: 'mà',
  },

  // Castellà
  {
    id: 'pl-es-1', languageId: 'es', level: 'A1', skill: 'vocabulary', points: 1,
    promptCa: 'Què significa «madrugar» en castellà?',
    options: ['Llevar-se molt d’hora', 'Anar a dormir tard', 'Dinar a fora', 'Caminar depressa'],
    answer: 'Llevar-se molt d’hora',
  },
  {
    id: 'pl-es-2', languageId: 'es', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Tria l’opció correcta: «Ayer ___ al cine con Ana».',
    options: ['fui', 'iba', 'voy', 'había'], answer: 'fui',
  },
  {
    id: 'pl-es-3', languageId: 'es', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Completa amb la preposició correcta: «Voy ___ autobús».',
    options: ['en', 'con', 'por', 'a'], answer: 'en',
  },
  {
    id: 'pl-es-4', languageId: 'es', level: 'B1', skill: 'grammar', points: 3,
    promptCa: 'Completa: «Ojalá ___ buen tiempo este fin de semana».',
    options: ['haga', 'hace', 'hará', 'hacía'], answer: 'haga',
  },

  // Italià
  {
    id: 'pl-it-1', languageId: 'it', level: 'A1', skill: 'vocabulary', points: 1,
    promptCa: 'Com es demana «el compte» en un restaurant italià?',
    options: ['Il conto, per favore', 'Il tavolo, grazie', 'L’uscita, prego', 'A presto'],
    answer: 'Il conto, per favore',
  },
  {
    id: 'pl-it-2', languageId: 'it', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Completa: «Ieri io ___ andato a Roma».',
    options: ['sono', 'ho', 'vado', 'stavo'], answer: 'sono',
  },
  {
    id: 'pl-it-3', languageId: 'it', level: 'B1', skill: 'grammar', points: 3,
    promptCa: 'Quina construcció usa correctament «ne»?',
    options: ['Ne voglio due', 'Ne vado domani', 'Ne conosco Luca', 'Ne parlo italiano'],
    answer: 'Ne voglio due',
  },

  // Alemany
  {
    id: 'pl-de-1', languageId: 'de', level: 'A1', skill: 'vocabulary', points: 1,
    promptCa: 'Què significa «Auf Wiedersehen»?',
    options: ['A reveure', 'Bon dia', 'Com et dius?', 'Perdona'], answer: 'A reveure',
  },
  {
    id: 'pl-de-2', languageId: 'de', level: 'A2', skill: 'grammar', points: 2,
    promptCa: 'Completa amb l’acusatiu masculí («Veig l’home»):',
    options: ['Ich sehe den Mann', 'Ich sehe der Mann', 'Ich sehe dem Mann', 'Ich sehe das Mann'],
    answer: 'Ich sehe den Mann',
  },
  {
    id: 'pl-de-3', languageId: 'de', level: 'B1', skill: 'grammar', points: 3,
    promptCa: 'On va el verb conjugat en una subordinada introduïda per «weil»?',
    options: ['Al final de la frase', 'En primera posició', 'Davant del subjecte', 'No es conjuga'],
    answer: 'Al final de la frase',
  },
];

export function getPlacementQuestions(languageId: string): PlacementQuestion[] {
  return PLACEMENT_QUESTIONS.filter((q) => q.languageId === languageId);
}

export function calculateLevelFromScore(score: number, maxScore: number): CefrLevel {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.85) return 'B2';
  if (ratio >= 0.62) return 'B1';
  if (ratio >= 0.35) return 'A2';
  return 'A1';
}
