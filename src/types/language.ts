export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type ExerciseSkill = 'vocabulary' | 'grammar' | 'listening' | 'pronunciation';

export type ExerciseKind = 'mcq' | 'fill' | 'listening' | 'order';

export type NavTab = 'home' | 'practice' | 'pronunciation' | 'progress' | 'offline';

export interface LanguageInfo {
  id: string;
  nameCa: string;
  nativeName: string;
  family: string;
  script: string;
  speechLang: string;
  fallbackSpeechLang?: string;
  speechNoteCa?: string;
  sampleGreeting: string;
  sampleTransliteration?: string;
  sampleMeaningCa: string;
  image?: string;
  accentHex: string;
  cefrTaglineCa: string;
  speakersCount: string;
}

export interface ExerciseItem {
  id: string;
  languageId: string;
  level: CefrLevel;
  skill: ExerciseSkill;
  kind: ExerciseKind;
  promptCa: string;
  targetText?: string;
  transliteration?: string;
  ipa?: string;
  audioText?: string;
  options?: string[];
  answer: string;
  orderTokens?: string[];
  explanationCa: string;
  xp: number;
}

export interface PlacementQuestion {
  id: string;
  languageId: string;
  level: CefrLevel;
  skill: ExerciseSkill;
  promptCa: string;
  targetText?: string;
  transliteration?: string;
  audioText?: string;
  options: string[];
  answer: string;
  points: number;
}

export interface PronunciationPhrase {
  id: string;
  languageId: string;
  level: CefrLevel;
  contextCa: string;
  text: string;
  transliteration?: string;
  ipa: string;
  syllables: string;
  meaningCa: string;
  tipCa: string;
}

export interface VocabCard {
  id: string;
  languageId: string;
  level: CefrLevel;
  word: string;
  transliteration?: string;
  ipa: string;
  meaningCa: string;
  exampleTarget: string;
  exampleCa: string;
  categoryCa: string;
}

export interface BadgeDefinition {
  id: string;
  titleCa: string;
  descriptionCa: string;
  requirementCa: string;
  iconName: 'flame' | 'book' | 'mic' | 'compass' | 'wifi-off' | 'award' | 'target' | 'globe';
  xpBonus: number;
}

export interface LanguageProgressState {
  languageId: string;
  level: CefrLevel;
  placementCompleted: boolean;
  placementScore: number;
  xp: number;
  exercisesCompleted: number;
  correctCount: number;
  vocabularyScore: number;
  grammarScore: number;
  listeningScore: number;
  pronunciationCount: number;
  masteredWords: number;
  offlineCached: boolean;
  updatedAt: string;
}

export interface DailyActivityRecord {
  dateKey: string; // YYYY-MM-DD
  xp: number;
  exercisesCompleted: number;
  correctCount: number;
  minutes: number;
  languagesStudied: string[];
}

export interface LearnerState {
  selectedLanguageId: string;
  dailyGoalXp: number;
  xp: number;
  streakDays: number;
  bestStreak: number;
  streakFreezes: number;
  totalExercises: number;
  totalCorrect: number;
  totalPronunciationPracticed: number;
  studyMinutes: number;
  lastStudyDate: string;
  unlockedBadgeIds: string[];
  languages: Record<string, LanguageProgressState>;
  activity: Record<string, DailyActivityRecord>;
  masteredCardIds: string[];
  offlineModeSimulated: boolean;
  pendingSyncCount: number;
}
