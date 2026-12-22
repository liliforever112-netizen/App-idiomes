import { LANGUAGES } from '../data/languages';
import { EXERCISES } from '../data/exercises';
import { PLACEMENT_QUESTIONS } from '../data/placement';
import { PRONUNCIATION_PHRASES, VOCAB_CARDS } from '../data/pronunciation';
import { getAlphabetForLanguage } from '../data/alphabets';
import type { LanguageProgressState, LearnerState } from '../types/language';

const STATE_KEY = 'glossa_learner_state_v1';
const PACK_PREFIX = 'glossa_offline_pack_';
const THEME_KEY = 'glossa_theme_v1';
const ROMANIZATION_KEY = 'glossa_show_romanization_v1';
const LEARNED_LETTERS_KEY = 'glossa_learned_letters_v1';

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getTodayKey(d);
}

export function getLastNDaysKeys(days: number): string[] {
  const out: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(getTodayKey(d));
  }
  return out;
}

export function createDefaultLanguageProgress(languageId: string): LanguageProgressState {
  return {
    languageId,
    level: 'A1',
    placementCompleted: false,
    placementScore: 0,
    xp: 0,
    exercisesCompleted: 0,
    correctCount: 0,
    vocabularyScore: 0,
    grammarScore: 0,
    listeningScore: 0,
    pronunciationCount: 0,
    masteredWords: 0,
    offlineCached: false,
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultLearnerState(): LearnerState {
  const languages: Record<string, LanguageProgressState> = {};
  for (const lang of LANGUAGES) {
    languages[lang.id] = createDefaultLanguageProgress(lang.id);
  }
  return {
    selectedLanguageId: 'ru',
    dailyGoalXp: 30,
    xp: 0,
    streakDays: 0,
    bestStreak: 0,
    streakFreezes: 1,
    totalExercises: 0,
    totalCorrect: 0,
    totalPronunciationPracticed: 0,
    studyMinutes: 0,
    lastStudyDate: '',
    unlockedBadgeIds: [],
    languages,
    activity: {},
    masteredCardIds: [],
    offlineModeSimulated: false,
    pendingSyncCount: 0,
  };
}

export function loadLearnerState(): LearnerState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return createDefaultLearnerState();
    const parsed = JSON.parse(raw) as Partial<LearnerState>;
    const defaults = createDefaultLearnerState();
    const mergedLangs: Record<string, LanguageProgressState> = { ...defaults.languages };
    if (parsed.languages) {
      for (const lang of LANGUAGES) {
        if (parsed.languages[lang.id]) {
          mergedLangs[lang.id] = {
            ...defaults.languages[lang.id],
            ...parsed.languages[lang.id],
          };
        }
      }
    }
    return {
      ...defaults,
      ...parsed,
      languages: mergedLangs,
      activity: parsed.activity ?? {},
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds) ? parsed.unlockedBadgeIds : [],
      masteredCardIds: Array.isArray(parsed.masteredCardIds) ? parsed.masteredCardIds : [],
    };
  } catch {
    return createDefaultLearnerState();
  }
}

export function saveLearnerState(state: LearnerState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function cacheOfflinePack(languageId: string): { sizeKb: number; itemCount: number } {
  const alphabet = getAlphabetForLanguage(languageId);
  const payload = {
    languageId,
    cachedAt: new Date().toISOString(),
    exercises: EXERCISES.filter((e) => e.languageId === languageId),
    placement: PLACEMENT_QUESTIONS.filter((q) => q.languageId === languageId),
    pronunciation: PRONUNCIATION_PHRASES.filter((p) => p.languageId === languageId),
    vocab: VOCAB_CARDS.filter((c) => c.languageId === languageId),
    alphabet,
  };
  const serialized = JSON.stringify(payload);
  localStorage.setItem(`${PACK_PREFIX}${languageId}`, serialized);
  const sizeKb = Math.max(1, Math.round((new Blob([serialized]).size) / 1024));
  const itemCount =
    payload.exercises.length +
    payload.placement.length +
    payload.pronunciation.length +
    payload.vocab.length +
    alphabet.length;
  return { sizeKb, itemCount };
}

export function removeOfflinePack(languageId: string): void {
  localStorage.removeItem(`${PACK_PREFIX}${languageId}`);
}

export function getOfflinePackInfo(languageId: string): {
  cached: boolean;
  cachedAt: string | null;
  sizeKb: number;
  itemCount: number;
} {
  try {
    const raw = localStorage.getItem(`${PACK_PREFIX}${languageId}`);
    if (!raw) return { cached: false, cachedAt: null, sizeKb: 0, itemCount: 0 };
    const parsed = JSON.parse(raw) as {
      cachedAt?: string;
      exercises?: unknown[];
      placement?: unknown[];
      pronunciation?: unknown[];
      vocab?: unknown[];
      alphabet?: unknown[];
    };
    const sizeKb = Math.max(1, Math.round((new Blob([raw]).size) / 1024));
    const itemCount =
      (parsed.exercises?.length ?? 0) +
      (parsed.placement?.length ?? 0) +
      (parsed.pronunciation?.length ?? 0) +
      (parsed.vocab?.length ?? 0) +
      (parsed.alphabet?.length ?? 0);
    return {
      cached: true,
      cachedAt: parsed.cachedAt ?? null,
      sizeKb,
      itemCount,
    };
  } catch {
    return { cached: false, cachedAt: null, sizeKb: 0, itemCount: 0 };
  }
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadShowRomanization(): boolean {
  try {
    const stored = localStorage.getItem(ROMANIZATION_KEY);
    if (stored === 'false') return false;
  } catch {
    // ignore
  }
  return true;
}

export function saveShowRomanization(show: boolean): void {
  try {
    localStorage.setItem(ROMANIZATION_KEY, show ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export function loadLearnedLetters(): string[] {
  try {
    const raw = localStorage.getItem(LEARNED_LETTERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveLearnedLetters(ids: string[]): void {
  try {
    localStorage.setItem(LEARNED_LETTERS_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}


