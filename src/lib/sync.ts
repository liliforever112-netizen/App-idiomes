import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { createDefaultLanguageProgress } from './storage';
import { LANGUAGES } from '../data/languages';
import type {
  DailyActivityRecord,
  LanguageProgressState,
  LearnerState,
} from '../types/language';

const ALLOWED_LANG_IDS = new Set(LANGUAGES.map((l) => l.id));

function sanitizeLangId(id: string): string {
  return ALLOWED_LANG_IDS.has(id) ? id : 'ru';
}

function clampInt(n: number, min: number, max: number): number {
  const v = Number.isFinite(n) ? Math.round(n) : min;
  return Math.max(min, Math.min(max, v));
}

function clampGoal(goal: number): number {
  if (goal === 15 || goal === 30 || goal === 60) return goal;
  return 30;
}

export async function pushFullStateToCloud(
  uid: string,
  displayName: string,
  state: LearnerState
): Promise<void> {
  const profilePath = `users/${uid}`;
  const profileRef = doc(db, 'users', uid);

  const safeProfile = {
    ownerId: uid,
    displayName: (displayName || 'Aprenent').slice(0, 80),
    selectedLanguageId: sanitizeLangId(state.selectedLanguageId),
    dailyGoalXp: clampGoal(state.dailyGoalXp),
    xp: clampInt(state.xp, 0, 1000000),
    streakDays: clampInt(state.streakDays, 0, 10000),
    bestStreak: clampInt(state.bestStreak, 0, 10000),
    streakFreezes: clampInt(state.streakFreezes, 0, 100),
    totalExercises: clampInt(state.totalExercises, 0, 100000),
    totalCorrect: clampInt(state.totalCorrect, 0, 100000),
    totalPronunciationPracticed: clampInt(state.totalPronunciationPracticed, 0, 100000),
    studyMinutes: clampInt(state.studyMinutes, 0, 500000),
    lastStudyDate: /^\d{4}-\d{2}-\d{2}$/.test(state.lastStudyDate) ? state.lastStudyDate : '',
    unlockedBadgeIds: state.unlockedBadgeIds.slice(0, 30).map((s) => s.slice(0, 64)),
    masteredCardIds: state.masteredCardIds.slice(0, 200).map((s) => s.slice(0, 64)),
  };

  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      await updateDoc(profileRef, {
        displayName: safeProfile.displayName,
        selectedLanguageId: safeProfile.selectedLanguageId,
        dailyGoalXp: safeProfile.dailyGoalXp,
        xp: safeProfile.xp,
        streakDays: safeProfile.streakDays,
        bestStreak: safeProfile.bestStreak,
        streakFreezes: safeProfile.streakFreezes,
        totalExercises: safeProfile.totalExercises,
        totalCorrect: safeProfile.totalCorrect,
        totalPronunciationPracticed: safeProfile.totalPronunciationPracticed,
        studyMinutes: safeProfile.studyMinutes,
        lastStudyDate: safeProfile.lastStudyDate,
        unlockedBadgeIds: safeProfile.unlockedBadgeIds,
        masteredCardIds: safeProfile.masteredCardIds,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(profileRef, {
        ...safeProfile,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export async function pushLanguageProgressToCloud(
  uid: string,
  lang: LanguageProgressState
): Promise<void> {
  const safeId = sanitizeLangId(lang.languageId);
  const path = `users/${uid}/languages/${safeId}`;
  const ref = doc(db, 'users', uid, 'languages', safeId);
  const payload = {
    ownerId: uid,
    languageId: safeId,
    level: ['A1', 'A2', 'B1', 'B2'].includes(lang.level) ? lang.level : 'A1',
    placementCompleted: Boolean(lang.placementCompleted),
    placementScore: clampInt(lang.placementScore, 0, 100),
    xp: clampInt(lang.xp, 0, 500000),
    exercisesCompleted: clampInt(lang.exercisesCompleted, 0, 50000),
    correctCount: clampInt(lang.correctCount, 0, 50000),
    vocabularyScore: clampInt(lang.vocabularyScore, 0, 10000),
    grammarScore: clampInt(lang.grammarScore, 0, 10000),
    listeningScore: clampInt(lang.listeningScore, 0, 10000),
    pronunciationCount: clampInt(lang.pronunciationCount, 0, 10000),
    masteredWords: clampInt(lang.masteredWords, 0, 5000),
    offlineCached: Boolean(lang.offlineCached),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function pushDailyActivityToCloud(
  uid: string,
  activity: DailyActivityRecord
): Promise<void> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(activity.dateKey)) return;
  const path = `users/${uid}/activity/${activity.dateKey}`;
  const ref = doc(db, 'users', uid, 'activity', activity.dateKey);
  const payload = {
    ownerId: uid,
    dateKey: activity.dateKey,
    xp: clampInt(activity.xp, 0, 50000),
    exercisesCompleted: clampInt(activity.exercisesCompleted, 0, 5000),
    correctCount: clampInt(activity.correctCount, 0, 5000),
    minutes: clampInt(activity.minutes, 0, 1440),
    languagesStudied: activity.languagesStudied
      .filter((id) => ALLOWED_LANG_IDS.has(id))
      .slice(0, 8),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function pullAndMergeCloudState(
  uid: string,
  localState: LearnerState
): Promise<LearnerState | null> {
  const profilePath = `users/${uid}`;
  try {
    const profileSnap = await getDoc(doc(db, 'users', uid));
    if (!profileSnap.exists()) return null;

    const remote = profileSnap.data();
    const merged: LearnerState = {
      ...localState,
      selectedLanguageId:
        typeof remote.selectedLanguageId === 'string' && ALLOWED_LANG_IDS.has(remote.selectedLanguageId)
          ? remote.selectedLanguageId
          : localState.selectedLanguageId,
      dailyGoalXp: clampGoal(Number(remote.dailyGoalXp ?? localState.dailyGoalXp)),
      xp: Math.max(localState.xp, Number(remote.xp ?? 0)),
      streakDays: Math.max(localState.streakDays, Number(remote.streakDays ?? 0)),
      bestStreak: Math.max(localState.bestStreak, Number(remote.bestStreak ?? 0)),
      streakFreezes: Math.max(localState.streakFreezes, Number(remote.streakFreezes ?? 1)),
      totalExercises: Math.max(localState.totalExercises, Number(remote.totalExercises ?? 0)),
      totalCorrect: Math.max(localState.totalCorrect, Number(remote.totalCorrect ?? 0)),
      totalPronunciationPracticed: Math.max(
        localState.totalPronunciationPracticed,
        Number(remote.totalPronunciationPracticed ?? 0)
      ),
      studyMinutes: Math.max(localState.studyMinutes, Number(remote.studyMinutes ?? 0)),
      lastStudyDate:
        (remote.lastStudyDate || '') > (localState.lastStudyDate || '')
          ? String(remote.lastStudyDate)
          : localState.lastStudyDate,
      unlockedBadgeIds: Array.from(
        new Set([
          ...localState.unlockedBadgeIds,
          ...(Array.isArray(remote.unlockedBadgeIds) ? remote.unlockedBadgeIds.map(String) : []),
        ])
      ),
      masteredCardIds: Array.from(
        new Set([
          ...localState.masteredCardIds,
          ...(Array.isArray(remote.masteredCardIds) ? remote.masteredCardIds.map(String) : []),
        ])
      ),
      languages: { ...localState.languages },
      activity: { ...localState.activity },
      pendingSyncCount: 0,
    };

    // Bounded load of language progress subcollection
    const langQuery = query(
      collection(db, 'users', uid, 'languages'),
      where('ownerId', '==', uid),
      limit(16)
    );
    const langSnap = await getDocs(langQuery);
    langSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const id = docSnap.id;
      if (!ALLOWED_LANG_IDS.has(id)) return;
      const loc = merged.languages[id] ?? createDefaultLanguageProgress(id);
      merged.languages[id] = {
        ...loc,
        level: d.placementCompleted && !loc.placementCompleted ? d.level : loc.level,
        placementCompleted: Boolean(loc.placementCompleted || d.placementCompleted),
        placementScore: Math.max(loc.placementScore, Number(d.placementScore ?? 0)),
        xp: Math.max(loc.xp, Number(d.xp ?? 0)),
        exercisesCompleted: Math.max(loc.exercisesCompleted, Number(d.exercisesCompleted ?? 0)),
        correctCount: Math.max(loc.correctCount, Number(d.correctCount ?? 0)),
        vocabularyScore: Math.max(loc.vocabularyScore, Number(d.vocabularyScore ?? 0)),
        grammarScore: Math.max(loc.grammarScore, Number(d.grammarScore ?? 0)),
        listeningScore: Math.max(loc.listeningScore, Number(d.listeningScore ?? 0)),
        pronunciationCount: Math.max(loc.pronunciationCount, Number(d.pronunciationCount ?? 0)),
        masteredWords: Math.max(loc.masteredWords, Number(d.masteredWords ?? 0)),
        offlineCached: loc.offlineCached,
        updatedAt: new Date().toISOString(),
      };
    });

    // Bounded load of recent activity records
    const actQuery = query(
      collection(db, 'users', uid, 'activity'),
      where('ownerId', '==', uid),
      limit(60)
    );
    const actSnap = await getDocs(actQuery);
    actSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const key = docSnap.id;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return;
      const loc = merged.activity[key];
      merged.activity[key] = {
        dateKey: key,
        xp: Math.max(loc?.xp ?? 0, Number(d.xp ?? 0)),
        exercisesCompleted: Math.max(loc?.exercisesCompleted ?? 0, Number(d.exercisesCompleted ?? 0)),
        correctCount: Math.max(loc?.correctCount ?? 0, Number(d.correctCount ?? 0)),
        minutes: Math.max(loc?.minutes ?? 0, Number(d.minutes ?? 0)),
        languagesStudied: Array.from(
          new Set([
            ...(loc?.languagesStudied ?? []),
            ...(Array.isArray(d.languagesStudied) ? d.languagesStudied.map(String) : []),
          ])
        ),
      };
    });

    return merged;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }
}
