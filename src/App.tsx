import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Home,
  LogOut,
  Mic,
  Moon,
  Sun,
  WifiOff,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { HomeView } from './components/HomeView';
import { PracticeView } from './components/PracticeView';
import { PlacementTestView } from './components/PlacementTestView';
import { PronunciationView } from './components/PronunciationView';
import { ProgressView } from './components/ProgressView';
import { OfflineView } from './components/OfflineView';
import { BADGES } from './data/badges';
import { getLanguageById, LANGUAGES } from './data/languages';
import { auth, googleProvider } from './lib/firebase';
import {
  cacheOfflinePack,
  getOfflinePackInfo,
  getTodayKey,
  getYesterdayKey,
  loadLearnerState,
  loadShowRomanization,
  loadTheme,
  removeOfflinePack,
  saveLearnerState,
  saveShowRomanization,
  saveTheme,
} from './lib/storage';
import {
  pullAndMergeCloudState,
  pushDailyActivityToCloud,
  pushFullStateToCloud,
  pushLanguageProgressToCloud,
} from './lib/sync';
import { useOnlineStatus } from './hooks/usePWAInstall';
import type {
  CefrLevel,
  ExerciseItem,
  LearnerState,
  NavTab,
} from './types/language';

function evaluateNewBadges(state: LearnerState): string[] {
  const unlocked = new Set(state.unlockedBadgeIds);
  const newlyUnlocked: string[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !unlocked.has(id)) {
      unlocked.add(id);
      newlyUnlocked.push(id);
    }
  };

  check('first_lesson', state.totalExercises >= 1);
  check(
    'placement_done',
    Object.values(state.languages).some((l) => l.placementCompleted)
  );
  check('streak_3', state.streakDays >= 3);
  check('streak_7', state.streakDays >= 7);
  check('voice_practice', state.totalPronunciationPracticed >= 5);
  check(
    'polyglot_3',
    Object.values(state.languages).filter((l) => l.exercisesCompleted > 0 || l.pronunciationCount > 0).length >= 3
  );
  check(
    'offline_ready',
    LANGUAGES.some((l) => getOfflinePackInfo(l.id).cached)
  );
  check('xp_250', state.xp >= 250);

  return newlyUnlocked;
}

function applyStreak(state: LearnerState): { streakDays: number; bestStreak: number; lastStudyDate: string } {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  if (state.lastStudyDate === today) {
    return {
      streakDays: Math.max(1, state.streakDays),
      bestStreak: Math.max(state.bestStreak, state.streakDays, 1),
      lastStudyDate: today,
    };
  }
  const nextStreak = state.lastStudyDate === yesterday ? state.streakDays + 1 : 1;
  return {
    streakDays: nextStreak,
    bestStreak: Math.max(state.bestStreak, nextStreak),
    lastStudyDate: today,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [practiceInitialMode, setPracticeInitialMode] = useState<'exercises' | 'cards' | 'alphabet' | undefined>(undefined);
  const [placementLangId, setPlacementLangId] = useState<string | null>(null);
  const [state, setState] = useState<LearnerState>(() => loadLearnerState());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [showRomanization, setShowRomanization] = useState<boolean>(() => loadShowRomanization());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const isBrowserOnline = useOnlineStatus();
  const effectiveOnline = isBrowserOnline && !state.offlineModeSimulated;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Apply light / dark theme cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    saveShowRomanization(showRomanization);
  }, [showRomanization]);

  // Persist learner state offline immediately on every change
  useEffect(() => {
    saveLearnerState(state);
  }, [state]);

  // Auth listener & initial cloud merge
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && navigator.onLine) {
        try {
          setIsSyncing(true);
          const merged = await pullAndMergeCloudState(nextUser.uid, loadLearnerState());
          if (merged) {
            setState(merged);
            showToast('Progrés sincronitzat amb el teu compte.');
          } else {
            await pushFullStateToCloud(
              nextUser.uid,
              nextUser.displayName || 'Aprenent',
              loadLearnerState()
            );
          }
        } catch {
          // Handled safely; offline local copy remains active
        } finally {
          setIsSyncing(false);
        }
      }
    });
    return () => unsub();
  }, [showToast]);

  const syncStateToCloud = useCallback(
    async (
      nextState: LearnerState,
      touchedLanguageId?: string,
      touchedDateKey?: string
    ) => {
      if (!authReady || !user || !effectiveOnline) {
        if (user) {
          setState((prev) => ({ ...prev, pendingSyncCount: prev.pendingSyncCount + 1 }));
        }
        return;
      }
      try {
        setIsSyncing(true);
        await pushFullStateToCloud(user.uid, user.displayName || 'Aprenent', nextState);
        if (touchedLanguageId && nextState.languages[touchedLanguageId]) {
          await pushLanguageProgressToCloud(user.uid, nextState.languages[touchedLanguageId]);
        }
        if (touchedDateKey && nextState.activity[touchedDateKey]) {
          await pushDailyActivityToCloud(user.uid, nextState.activity[touchedDateKey]);
        }
        setState((prev) => (prev.pendingSyncCount > 0 ? { ...prev, pendingSyncCount: 0 } : prev));
      } catch {
        setState((prev) => ({ ...prev, pendingSyncCount: prev.pendingSyncCount + 1 }));
      } finally {
        setIsSyncing(false);
      }
    },
    [authReady, user, effectiveOnline]
  );

  // Flush pending sync when regaining connection
  useEffect(() => {
    if (authReady && user && effectiveOnline && state.pendingSyncCount > 0 && !isSyncing) {
      const todayKey = getTodayKey();
      void syncStateToCloud(state, state.selectedLanguageId, state.activity[todayKey] ? todayKey : undefined);
    }
  }, [authReady, user, effectiveOnline, state.pendingSyncCount, isSyncing, syncStateToCloud, state]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      showToast('No s’ha pogut iniciar la sessió. Pots seguir estudiant offline.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setAccountMenuOpen(false);
      showToast('Sessió tancada. El progrés local es manté desat.');
    } catch {
      showToast('No s’ha pogut tancar la sessió.');
    }
  };

  const mutateWithRewards = useCallback(
    (
      updater: (prev: LearnerState) => LearnerState,
      touchedLangId?: string,
      touchedDateKey?: string
    ) => {
      let computedNext: LearnerState | null = null;
      setState((prev) => {
        const next = updater(prev);
        const prevFreezeMilestone = Math.floor(prev.xp / 100);
        const newFreezeMilestone = Math.floor(next.xp / 100);
        const extraFreezes = Math.max(0, newFreezeMilestone - prevFreezeMilestone);

        const newlyUnlocked = evaluateNewBadges(next);
        let bonusXp = 0;
        if (newlyUnlocked.length > 0) {
          for (const id of newlyUnlocked) {
            const b = BADGES.find((item) => item.id === id);
            bonusXp += b?.xpBonus ?? 0;
          }
          const firstBadge = BADGES.find((b) => b.id === newlyUnlocked[0]);
          if (firstBadge) {
            showToast(`Insígnia desbloquejada: ${firstBadge.titleCa} (+${bonusXp} XP)`);
          }
        }

        const finalState: LearnerState = {
          ...next,
          xp: next.xp + bonusXp,
          streakFreezes: next.streakFreezes + extraFreezes,
          unlockedBadgeIds: Array.from(new Set([...next.unlockedBadgeIds, ...newlyUnlocked])),
        };
        computedNext = finalState;
        return finalState;
      });

      window.setTimeout(() => {
        if (computedNext) {
          void syncStateToCloud(computedNext, touchedLangId, touchedDateKey);
        }
      }, 0);
    },
    [showToast, syncStateToCloud]
  );

  const handleSelectLanguage = (languageId: string) => {
    setState((prev) => ({ ...prev, selectedLanguageId: languageId }));
  };

  const handleRecordExercise = (item: ExerciseItem, isCorrect: boolean) => {
    const todayKey = getTodayKey();
    const earnedXp = isCorrect ? item.xp : 3;

    mutateWithRewards(
      (prev) => {
        const streak = applyStreak(prev);
        const lp = prev.languages[item.languageId];
        const act = prev.activity[todayKey] ?? {
          dateKey: todayKey,
          xp: 0,
          exercisesCompleted: 0,
          correctCount: 0,
          minutes: 0,
          languagesStudied: [],
        };

        return {
          ...prev,
          xp: prev.xp + earnedXp,
          totalExercises: prev.totalExercises + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          studyMinutes: prev.studyMinutes + 1,
          streakDays: streak.streakDays,
          bestStreak: streak.bestStreak,
          lastStudyDate: streak.lastStudyDate,
          languages: {
            ...prev.languages,
            [item.languageId]: {
              ...lp,
              xp: lp.xp + earnedXp,
              exercisesCompleted: lp.exercisesCompleted + 1,
              correctCount: lp.correctCount + (isCorrect ? 1 : 0),
              vocabularyScore:
                lp.vocabularyScore + (item.skill === 'vocabulary' && isCorrect ? 1 : 0),
              grammarScore: lp.grammarScore + (item.skill === 'grammar' && isCorrect ? 1 : 0),
              listeningScore:
                lp.listeningScore + (item.skill === 'listening' && isCorrect ? 1 : 0),
              updatedAt: new Date().toISOString(),
            },
          },
          activity: {
            ...prev.activity,
            [todayKey]: {
              ...act,
              xp: act.xp + earnedXp,
              exercisesCompleted: act.exercisesCompleted + 1,
              correctCount: act.correctCount + (isCorrect ? 1 : 0),
              minutes: act.minutes + 1,
              languagesStudied: Array.from(new Set([...act.languagesStudied, item.languageId])),
            },
          },
        };
      },
      item.languageId,
      todayKey
    );
  };

  const handleToggleCardMastered = (cardId: string, languageId: string) => {
    mutateWithRewards(
      (prev) => {
        const exists = prev.masteredCardIds.includes(cardId);
        const nextIds = exists
          ? prev.masteredCardIds.filter((id) => id !== cardId)
          : [...prev.masteredCardIds, cardId];
        const lp = prev.languages[languageId];
        return {
          ...prev,
          xp: exists ? prev.xp : prev.xp + 5,
          masteredCardIds: nextIds,
          languages: {
            ...prev.languages,
            [languageId]: {
              ...lp,
              masteredWords: Math.max(0, lp.masteredWords + (exists ? -1 : 1)),
              updatedAt: new Date().toISOString(),
            },
          },
        };
      },
      languageId
    );
  };

  const handlePracticePronunciation = (languageId: string) => {
    const todayKey = getTodayKey();
    mutateWithRewards(
      (prev) => {
        const streak = applyStreak(prev);
        const lp = prev.languages[languageId];
        const act = prev.activity[todayKey] ?? {
          dateKey: todayKey,
          xp: 0,
          exercisesCompleted: 0,
          correctCount: 0,
          minutes: 0,
          languagesStudied: [],
        };
        return {
          ...prev,
          xp: prev.xp + 8,
          totalPronunciationPracticed: prev.totalPronunciationPracticed + 1,
          studyMinutes: prev.studyMinutes + 1,
          streakDays: streak.streakDays,
          bestStreak: streak.bestStreak,
          lastStudyDate: streak.lastStudyDate,
          languages: {
            ...prev.languages,
            [languageId]: {
              ...lp,
              xp: lp.xp + 8,
              pronunciationCount: lp.pronunciationCount + 1,
              updatedAt: new Date().toISOString(),
            },
          },
          activity: {
            ...prev.activity,
            [todayKey]: {
              ...act,
              xp: act.xp + 8,
              minutes: act.minutes + 1,
              languagesStudied: Array.from(new Set([...act.languagesStudied, languageId])),
            },
          },
        };
      },
      languageId,
      todayKey
    );
    showToast('Pronunciació registrada (+8 XP)');
  };

  const handleAlphabetPracticeCorrect = (languageId: string, xpEarned: number) => {
    const todayKey = getTodayKey();
    mutateWithRewards(
      (prev) => {
        const streak = applyStreak(prev);
        const lp = prev.languages[languageId];
        const act = prev.activity[todayKey] ?? {
          dateKey: todayKey,
          xp: 0,
          exercisesCompleted: 0,
          correctCount: 0,
          minutes: 0,
          languagesStudied: [],
        };
        return {
          ...prev,
          xp: prev.xp + xpEarned,
          totalExercises: prev.totalExercises + 1,
          totalCorrect: prev.totalCorrect + 1,
          streakDays: streak.streakDays,
          bestStreak: streak.bestStreak,
          lastStudyDate: streak.lastStudyDate,
          languages: {
            ...prev.languages,
            [languageId]: {
              ...lp,
              xp: lp.xp + xpEarned,
              exercisesCompleted: lp.exercisesCompleted + 1,
              correctCount: lp.correctCount + 1,
              updatedAt: new Date().toISOString(),
            },
          },
          activity: {
            ...prev.activity,
            [todayKey]: {
              ...act,
              xp: act.xp + xpEarned,
              exercisesCompleted: act.exercisesCompleted + 1,
              correctCount: act.correctCount + 1,
              languagesStudied: Array.from(new Set([...act.languagesStudied, languageId])),
            },
          },
        };
      },
      languageId,
      todayKey
    );
  };

  const handleCompletePlacement = (languageId: string, level: CefrLevel, scorePct: number) => {
    const todayKey = getTodayKey();
    mutateWithRewards(
      (prev) => {
        const streak = applyStreak(prev);
        const lp = prev.languages[languageId];
        const act = prev.activity[todayKey] ?? {
          dateKey: todayKey,
          xp: 0,
          exercisesCompleted: 0,
          correctCount: 0,
          minutes: 0,
          languagesStudied: [],
        };
        return {
          ...prev,
          selectedLanguageId: languageId,
          xp: prev.xp + 25,
          streakDays: streak.streakDays,
          bestStreak: streak.bestStreak,
          lastStudyDate: streak.lastStudyDate,
          languages: {
            ...prev.languages,
            [languageId]: {
              ...lp,
              level,
              placementCompleted: true,
              placementScore: scorePct,
              xp: lp.xp + 25,
              updatedAt: new Date().toISOString(),
            },
          },
          activity: {
            ...prev.activity,
            [todayKey]: {
              ...act,
              xp: act.xp + 25,
              minutes: act.minutes + 2,
              languagesStudied: Array.from(new Set([...act.languagesStudied, languageId])),
            },
          },
        };
      },
      languageId,
      todayKey
    );
    setPlacementLangId(null);
    setActiveTab('practice');
    showToast(`Nivell ${level} aplicat a ${getLanguageById(languageId).nameCa}`);
  };

  const handleDownloadPack = (languageId: string) => {
    const { sizeKb } = cacheOfflinePack(languageId);
    mutateWithRewards(
      (prev) => ({
        ...prev,
        languages: {
          ...prev.languages,
          [languageId]: {
            ...prev.languages[languageId],
            offlineCached: true,
            updatedAt: new Date().toISOString(),
          },
        },
      }),
      languageId
    );
    showToast(`Paquet de ${getLanguageById(languageId).nameCa} desat (${sizeKb} KB).`);
  };

  const handleRemovePack = (languageId: string) => {
    removeOfflinePack(languageId);
    setState((prev) => ({
      ...prev,
      languages: {
        ...prev.languages,
        [languageId]: {
          ...prev.languages[languageId],
          offlineCached: false,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
    showToast(`Paquet offline de ${getLanguageById(languageId).nameCa} eliminat.`);
  };

  const handleSyncNow = async () => {
    if (!user || !effectiveOnline) return;
    const todayKey = getTodayKey();
    await syncStateToCloud(
      state,
      state.selectedLanguageId,
      state.activity[todayKey] ? todayKey : undefined
    );
    showToast('Dades sincronitzades correctament.');
  };

  const handleChangeDailyGoal = (goalXp: number) => {
    mutateWithRewards((prev) => ({ ...prev, dailyGoalXp: goalXp }));
  };

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Inici', icon: Home },
    { id: 'practice', label: 'Practicar', icon: BookOpen },
    { id: 'pronunciation', label: 'Pronunciació', icon: Mic },
    { id: 'progress', label: 'Progrés', icon: BarChart3 },
    { id: 'offline', label: 'Offline', icon: WifiOff },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-[#111827] dark:bg-[#0D111A] dark:text-[#F1F5F9]">
      {/* Top Bar Contract: exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#F8F9FB]/90 dark:bg-[#0D111A]/90 backdrop-blur-md border-b border-[#E4E8EE] dark:border-[#242D40]">
        <div className="max-w-6xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => {
              setPlacementLangId(null);
              setActiveTab('home');
            }}
            className="font-display text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] whitespace-nowrap shrink-0"
          >
            Glossa
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navegació principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#5B6679] dark:text-[#94A3B8]"
          >
            {navItems.map((item) => {
              const active = !placementLangId && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPlacementLangId(null);
                    setActiveTab(item.id);
                  }}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'text-[#111827] dark:text-white border-[#1D4ED8]'
                      : 'border-transparent hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="relative shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] hover:bg-[#F3F5F8] dark:hover:bg-[#1E2638] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <span className="max-w-[120px] truncate">
                    {user.displayName?.split(' ')[0] || 'Compte'}
                  </span>
                </button>
                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] shadow-lg p-2 z-50">
                    <div className="px-3 py-2 border-b border-[#E4E8EE] dark:border-[#242D40]">
                      <p className="text-sm font-medium text-[#111827] dark:text-[#F1F5F9] truncate">
                        {user.displayName || 'Aprenent'}
                      </p>
                      <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] truncate">
                        {user.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      className="mt-1 w-full flex items-center gap-2 px-3 py-2 text-sm text-[#DC2626] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#DC2626]/10 rounded-lg transition-colors"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      Tanca sessió
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                Inicia sessió
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 px-4 sm:px-6 pt-8 pb-24 md:pb-14">
        {placementLangId ? (
          <PlacementTestView
            languageId={placementLangId}
            showRomanization={showRomanization}
            onToggleRomanization={() => setShowRomanization((v) => !v)}
            onComplete={handleCompletePlacement}
            onCancel={() => setPlacementLangId(null)}
          />
        ) : activeTab === 'home' ? (
          <HomeView
            state={state}
            onSelectLanguageAndPractice={(id) => {
              handleSelectLanguage(id);
              setPracticeInitialMode('exercises');
              setActiveTab('practice');
            }}
            onOpenAlphabet={(id) => {
              handleSelectLanguage(id);
              setPracticeInitialMode('alphabet');
              setActiveTab('practice');
            }}
            onStartPlacement={(id) => {
              handleSelectLanguage(id);
              setPlacementLangId(id);
            }}
            onOpenPronunciation={(id) => {
              handleSelectLanguage(id);
              setActiveTab('pronunciation');
            }}
            onOpenProgress={() => setActiveTab('progress')}
            onOpenOffline={() => setActiveTab('offline')}
          />
        ) : activeTab === 'practice' ? (
          <PracticeView
            selectedLanguageId={state.selectedLanguageId}
            onSelectLanguage={handleSelectLanguage}
            languageProgress={state.languages[state.selectedLanguageId]}
            masteredCardIds={state.masteredCardIds}
            showRomanization={showRomanization}
            onToggleRomanization={() => setShowRomanization((v) => !v)}
            initialMode={practiceInitialMode}
            onModeConsumed={() => setPracticeInitialMode(undefined)}
            onRecordExercise={handleRecordExercise}
            onRecordAlphabetPractice={handleAlphabetPracticeCorrect}
            onToggleCardMastered={handleToggleCardMastered}
            onStartPlacement={() => setPlacementLangId(state.selectedLanguageId)}
          />
        ) : activeTab === 'pronunciation' ? (
          <PronunciationView
            selectedLanguageId={state.selectedLanguageId}
            onSelectLanguage={handleSelectLanguage}
            showRomanization={showRomanization}
            onToggleRomanization={() => setShowRomanization((v) => !v)}
            onPracticePhrase={handlePracticePronunciation}
          />
        ) : activeTab === 'progress' ? (
          <ProgressView
            state={state}
            onChangeDailyGoal={handleChangeDailyGoal}
            onOpenLanguage={(id) => {
              handleSelectLanguage(id);
              setActiveTab('practice');
            }}
          />
        ) : (
          <OfflineView
            state={state}
            isBrowserOnline={isBrowserOnline}
            isSignedIn={!!user}
            isSyncing={isSyncing}
            onDownloadPack={handleDownloadPack}
            onRemovePack={handleRemovePack}
            onToggleSimulatedOffline={() =>
              setState((prev) => ({
                ...prev,
                offlineModeSimulated: !prev.offlineModeSimulated,
              }))
            }
            onSyncNow={() => void handleSyncNow()}
            onStartPracticeOffline={(id) => {
              handleSelectLanguage(id);
              setActiveTab('practice');
            }}
          />
        )}
      </main>

      {/* Quiet Editorial Footer with Theme Switch */}
      <footer className="hidden md:block border-t border-[#E4E8EE] dark:border-[#242D40] py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 text-xs text-[#5B6679] dark:text-[#94A3B8]">
          <p>Glossa · Estudi diari d’idiomes amb suport offline</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              className="inline-flex items-center gap-1.5 hover:text-[#111827] dark:hover:text-white transition-colors"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  Mode fosc
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  Mode clar
                </>
              )}
            </button>
          </div>
        </div>
      </footer>

      {/* Offline non-intrusive indicator */}
      {!effectiveOnline && (
        <div className="fixed bottom-20 md:bottom-5 left-4 z-40 inline-flex items-center gap-2 rounded-xl bg-[#B45309] px-3.5 py-2 text-xs font-medium text-white shadow-lg">
          <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
          Mode offline actiu
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-5 right-4 z-50 max-w-sm rounded-xl bg-[#111827] dark:bg-[#F1F5F9] text-white dark:text-[#0D111A] px-4 py-3 text-sm font-medium shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Mobile Bottom Tab Bar (Thumb zone, ≤15% sticky height combined with header) */}
      <nav
        aria-label="Navegació mòbil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#151B28]/95 backdrop-blur-md border-t border-[#E4E8EE] dark:border-[#242D40] pb-safe"
      >
        <div className="grid grid-cols-5 h-16 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = !placementLangId && activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPlacementLangId(null);
                  setActiveTab(item.id);
                }}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-[#1D4ED8] dark:text-[#60A5FA]'
                    : 'text-[#5B6679] dark:text-[#94A3B8]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium tracking-tight truncate max-w-[68px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
