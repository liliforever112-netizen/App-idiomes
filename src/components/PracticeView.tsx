import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { getExercisesForLanguage } from '../data/exercises';
import { hasAlphabet } from '../data/alphabets';
import { VOCAB_CARDS } from '../data/pronunciation';
import { getLanguageById, LANGUAGES } from '../data/languages';
import { speakText } from '../lib/speech';
import { AlphabetView } from './AlphabetView';
import type { ExerciseItem, LanguageProgressState } from '../types/language';

interface PracticeViewProps {
  selectedLanguageId: string;
  onSelectLanguage: (id: string) => void;
  languageProgress: LanguageProgressState;
  masteredCardIds: string[];
  showRomanization: boolean;
  onToggleRomanization: () => void;
  initialMode?: 'exercises' | 'cards' | 'alphabet';
  onModeConsumed?: () => void;
  onRecordExercise: (item: ExerciseItem, isCorrect: boolean) => void;
  onRecordAlphabetPractice: (languageId: string, xpEarned: number) => void;
  onToggleCardMastered: (cardId: string, languageId: string) => void;
  onStartPlacement: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  selectedLanguageId,
  onSelectLanguage,
  languageProgress,
  masteredCardIds,
  showRomanization,
  onToggleRomanization,
  initialMode,
  onModeConsumed,
  onRecordExercise,
  onRecordAlphabetPractice,
  onToggleCardMastered,
  onStartPlacement,
}) => {
  const language = getLanguageById(selectedLanguageId);
  const isNonLatin = language.script !== 'Llatí';
  const supportsAlphabet = hasAlphabet(selectedLanguageId);
  const [mode, setMode] = useState<'exercises' | 'cards' | 'alphabet'>(() => {
    if (initialMode === 'alphabet' && hasAlphabet(selectedLanguageId)) return 'alphabet';
    return initialMode ?? 'exercises';
  });
  const [skillFilter, setSkillFilter] = useState<'all' | 'grammar' | 'vocabulary' | 'listening'>('all');

  React.useEffect(() => {
    if (initialMode) {
      if (initialMode === 'alphabet' && !hasAlphabet(selectedLanguageId)) {
        setMode('exercises');
      } else {
        setMode(initialMode);
      }
      onModeConsumed?.();
    }
  }, [initialMode, selectedLanguageId, onModeConsumed]);
  const [idx, setIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [chosenTokens, setChosenTokens] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [lastCorrect, setLastCorrect] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionXp, setSessionXp] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const exercises = useMemo(() => {
    const all = getExercisesForLanguage(selectedLanguageId, languageProgress.level);
    if (skillFilter === 'all') return all;
    const filtered = all.filter((e) => e.skill === skillFilter);
    return filtered.length ? filtered : all;
  }, [selectedLanguageId, languageProgress.level, skillFilter]);

  const cards = useMemo(
    () => VOCAB_CARDS.filter((c) => c.languageId === selectedLanguageId),
    [selectedLanguageId]
  );

  const current = exercises[idx % Math.max(1, exercises.length)];
  const currentCard = cards[cardIdx % Math.max(1, cards.length)];

  const resetQuestionState = () => {
    setSelectedOption(null);
    setChosenTokens([]);
    setAnswered(false);
    setLastCorrect(false);
  };

  const handleLanguageChange = (id: string) => {
    onSelectLanguage(id);
    if (mode === 'alphabet' && !hasAlphabet(id)) {
      setMode('exercises');
    }
    setIdx(0);
    setCardIdx(0);
    setFlipped(false);
    setSessionDone(false);
    setSessionXp(0);
    setSessionCorrect(0);
    setSessionTotal(0);
    resetQuestionState();
  };

  const handleCheck = () => {
    if (!current || answered) return;
    let isCorrect = false;
    if (current.kind === 'order') {
      isCorrect = chosenTokens.join(' ').trim() === current.answer.trim();
    } else {
      isCorrect = selectedOption === current.answer;
    }
    setAnswered(true);
    setLastCorrect(isCorrect);
    setSessionTotal((t) => t + 1);
    if (isCorrect) {
      setSessionCorrect((c) => c + 1);
      setSessionXp((x) => x + current.xp);
    } else {
      setSessionXp((x) => x + 3);
    }
    onRecordExercise(current, isCorrect);
  };

  const handleNext = () => {
    if (idx + 1 >= exercises.length) {
      setSessionDone(true);
      return;
    }
    setIdx((i) => i + 1);
    resetQuestionState();
  };

  const handleRestart = () => {
    setIdx(0);
    setSessionDone(false);
    setSessionXp(0);
    setSessionCorrect(0);
    setSessionTotal(0);
    resetQuestionState();
  };

  const availableOrderTokens = useMemo(() => {
    if (!current?.orderTokens) return [];
    return current.orderTokens.filter((tok) => !chosenTokens.includes(tok));
  }, [current, chosenTokens]);

  const canCheck =
    current?.kind === 'order' ? chosenTokens.length > 0 : Boolean(selectedOption);

  return (
    <section className="max-w-5xl mx-auto space-y-6">
      {/* Header & Language Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E4E8EE] dark:border-[#242D40] pb-6">
        <div>
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">
            Sessió diària · Nivell {languageProgress.level} · {language.script}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] mt-1">
            Practicar {language.nameCa.toLowerCase()}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#EDF0F5] dark:bg-[#1A2233] rounded-xl">
            <button
              type="button"
              onClick={() => setMode('exercises')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                mode === 'exercises'
                  ? 'bg-white dark:bg-[#273248] text-[#111827] dark:text-white shadow-sm'
                  : 'text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              Exercicis
            </button>
            <button
              type="button"
              onClick={() => setMode('cards')}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                mode === 'cards'
                  ? 'bg-white dark:bg-[#273248] text-[#111827] dark:text-white shadow-sm'
                  : 'text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              Targetes ({cards.length})
            </button>
            {supportsAlphabet && (
              <button
                type="button"
                onClick={() => setMode('alphabet')}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'alphabet'
                    ? 'bg-white dark:bg-[#273248] text-[#111827] dark:text-white shadow-sm'
                    : 'text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                Abecedari
              </button>
            )}
          </div>
          {isNonLatin && (
            <button
              type="button"
              onClick={onToggleRomanization}
              aria-pressed={!showRomanization}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                showRomanization
                  ? 'bg-white dark:bg-[#151B28] text-[#374151] dark:text-[#CBD5E1] border-[#E4E8EE] dark:border-[#242D40] hover:bg-[#F3F5F8] dark:hover:bg-[#1E2638]'
                  : 'bg-[#111827] text-white border-[#111827] dark:bg-[#F1F5F9] dark:text-[#0D111A]'
              }`}
            >
              {showRomanization ? (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {showRomanization ? 'Amaga romanització' : 'Mostra romanització'}
            </button>
          )}
          <button
            type="button"
            onClick={onStartPlacement}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] hover:bg-[#EFF6FF] dark:hover:bg-[#1D4ED8]/15 rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            Test de nivell
          </button>
        </div>
      </div>

      {/* Horizontal Language Scroller */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {LANGUAGES.map((lang) => {
          const active = lang.id === selectedLanguageId;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => handleLanguageChange(lang.id)}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                active
                  ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                  : 'bg-white dark:bg-[#151B28] text-[#374151] dark:text-[#CBD5E1] border-[#E4E8EE] dark:border-[#242D40] hover:border-[#94A3B8]'
              }`}
            >
              {lang.nameCa}
            </button>
          );
        })}
      </div>

      {mode === 'alphabet' && supportsAlphabet ? (
        <AlphabetView
          languageId={selectedLanguageId}
          showRomanization={showRomanization}
          onPracticeCorrect={onRecordAlphabetPractice}
        />
      ) : mode === 'exercises' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main exercise card */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-1 overflow-x-auto">
                {(
                  [
                    ['all', 'Tot'],
                    ['grammar', 'Gramàtica'],
                    ['vocabulary', 'Vocabulari'],
                    ['listening', 'Àudio'],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setSkillFilter(val);
                      setIdx(0);
                      setSessionDone(false);
                      resetQuestionState();
                    }}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      skillFilter === val
                        ? 'bg-[#111827] text-white dark:bg-[#F1F5F9] dark:text-[#0D111A]'
                        : 'text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#5B6679] dark:text-[#94A3B8] tabular-nums whitespace-nowrap shrink-0">
                {Math.min(idx + 1, exercises.length)} / {exercises.length}
              </span>
            </div>

            {sessionDone ? (
              <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-8">
                <div className="flex items-center gap-2 text-sm text-[#059669] dark:text-[#6EE7B7] font-medium">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Sessió diària completada</span>
                </div>
                <h2 className="font-display text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-3">
                  Bona feina amb el {language.nameCa.toLowerCase()}
                </h2>
                <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#E4E8EE] dark:border-[#242D40] py-5">
                  <div>
                    <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">XP guanyats</p>
                    <p className="text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-1 tabular-nums">
                      +{sessionXp}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Precisió</p>
                    <p className="text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-1 tabular-nums">
                      {sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 0}%
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Encerts</p>
                    <p className="text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-1 tabular-nums">
                      {sessionCorrect}/{sessionTotal}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Repeteix la sessió
                </button>
              </div>
            ) : current ? (
              <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6 sm:p-8">
                <div className="flex items-center gap-2 text-xs text-[#5B6679] dark:text-[#94A3B8]">
                  <span>
                    {current.skill === 'grammar'
                      ? 'Gramàtica'
                      : current.skill === 'listening'
                      ? 'Comprensió oral'
                      : 'Vocabulari'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Nivell {current.level}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">+{current.xp} XP</span>
                </div>

                <h2 className="font-display text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-3 leading-snug">
                  {current.promptCa}
                </h2>

                {(current.targetText || current.audioText) && (
                  <div className="mt-5 p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#0D111A] border border-[#E4E8EE] dark:border-[#242D40] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      {current.kind !== 'listening' && current.targetText && (
                        <p className="font-display text-2xl font-medium text-[#111827] dark:text-[#F1F5F9]">
                          {current.targetText}
                        </p>
                      )}
                      {current.kind === 'listening' && !answered && (
                        <p className="text-sm text-[#5B6679] dark:text-[#94A3B8]">
                          Prem «Escolta» per sentir la frase del parlant natiu.
                        </p>
                      )}
                      {current.kind === 'listening' && answered && current.targetText && (
                        <p className="font-display text-xl font-medium text-[#111827] dark:text-[#F1F5F9]">
                          {current.targetText}
                        </p>
                      )}
                      {((showRomanization && current.transliteration) || current.ipa) &&
                        (current.kind !== 'listening' || answered) && (
                          <p className="font-mono text-xs text-[#5B6679] dark:text-[#94A3B8] mt-1.5">
                            {showRomanization ? current.transliteration : null}
                            {showRomanization && current.transliteration && current.ipa ? ' · ' : ''}
                            {current.ipa}
                          </p>
                        )}
                    </div>
                    {current.audioText && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakText(current.audioText!, selectedLanguageId, { rate: 0.94 })}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap"
                        >
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                          Escolta
                        </button>
                        <button
                          type="button"
                          onClick={() => speakText(current.audioText!, selectedLanguageId, { rate: 0.68 })}
                          className="px-3 py-2 text-xs font-medium text-[#374151] dark:text-[#CBD5E1] bg-white dark:bg-[#1A2233] border border-[#E4E8EE] dark:border-[#2A3448] hover:bg-[#F3F5F8] dark:hover:bg-[#222C42] rounded-xl transition-colors whitespace-nowrap"
                        >
                          Lent 0.7×
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {current.kind === 'order' ? (
                  <div className="mt-6 space-y-4">
                    <div className="min-h-[60px] p-3 rounded-xl border border-dashed border-[#CBD5E1] dark:border-[#334155] bg-[#F8F9FB] dark:bg-[#0D111A] flex flex-wrap gap-2 items-center">
                      {chosenTokens.length === 0 ? (
                        <span className="text-sm text-[#6B7280] dark:text-[#64748B]">
                          Toca les paraules en l’ordre correcte...
                        </span>
                      ) : (
                        chosenTokens.map((tok, i) => (
                          <button
                            key={`${tok}-${i}`}
                            type="button"
                            disabled={answered}
                            onClick={() =>
                              setChosenTokens((prev) => prev.filter((_, idxTok) => idxTok !== i))
                            }
                            className="px-3.5 py-2 min-h-[40px] rounded-lg bg-[#1D4ED8] text-white text-sm font-medium transition-transform active:scale-95"
                          >
                            {tok}
                          </button>
                        ))
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableOrderTokens.map((tok, i) => (
                        <button
                          key={`${tok}-${i}`}
                          type="button"
                          disabled={answered}
                          onClick={() => setChosenTokens((prev) => [...prev, tok])}
                          className="px-3.5 py-2 min-h-[40px] rounded-lg border border-[#E4E8EE] dark:border-[#2A3448] bg-white dark:bg-[#1A2233] hover:border-[#1D4ED8] text-sm font-medium text-[#111827] dark:text-[#F1F5F9] transition-colors"
                        >
                          {tok}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 grid gap-3">
                    {(current.options ?? []).map((opt) => {
                      const isSelected = selectedOption === opt;
                      const isRight = opt === current.answer;
                      let cls =
                        'border-[#E4E8EE] dark:border-[#242D40] bg-white dark:bg-[#151B28] hover:border-[#94A3B8] text-[#111827] dark:text-[#F1F5F9]';
                      if (answered) {
                        if (isRight) {
                          cls =
                            'border-[#059669] bg-[#ECFDF5] dark:bg-[#059669]/15 text-[#065F46] dark:text-[#6EE7B7]';
                        } else if (isSelected) {
                          cls =
                            'border-[#DC2626] bg-[#FEF2F2] dark:bg-[#DC2626]/15 text-[#991B1B] dark:text-[#FCA5A5]';
                        } else {
                          cls = 'border-[#E4E8EE] dark:border-[#242D40] opacity-55 text-[#5B6679]';
                        }
                      } else if (isSelected) {
                        cls =
                          'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1D4ED8]/15 text-[#1E3A8A] dark:text-[#BFDBFE]';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={answered}
                          onClick={() => setSelectedOption(opt)}
                          className={`w-full min-h-[48px] text-left px-4 py-3 rounded-xl border text-[15px] font-medium flex items-center justify-between gap-3 transition-colors ${cls}`}
                        >
                          <span>{opt}</span>
                          {answered && isRight && (
                            <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" aria-hidden="true" />
                          )}
                          {answered && isSelected && !isRight && (
                            <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                {answered && (
                  <div className="mt-6 pt-5 border-t border-[#E4E8EE] dark:border-[#242D40]">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      {lastCorrect ? (
                        <span className="text-[#059669] dark:text-[#6EE7B7] inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Molt bé! +{current.xp} XP
                        </span>
                      ) : (
                        <span className="text-[#DC2626] dark:text-[#FCA5A5] inline-flex items-center gap-1.5">
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                          Resposta esperada: {current.answer} (+3 XP per practicar)
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
                      {current.explanationCa}
                    </p>
                  </div>
                )}

                <div className="mt-7 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="text-xs font-medium text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white transition-colors"
                  >
                    Omet
                  </button>
                  {!answered ? (
                    <button
                      type="button"
                      disabled={!canCheck}
                      onClick={handleCheck}
                      className="px-6 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-colors"
                    >
                      Comprova resposta
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
                    >
                      {idx + 1 >= exercises.length ? 'Acabar sessió' : 'Següent exercici'}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Right sidebar: compact summary */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6">
              <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Resum de {language.nameCa}</p>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#5B6679] dark:text-[#94A3B8]">Nivell actiu</span>
                  <span className="font-semibold text-[#111827] dark:text-[#F1F5F9]">
                    {languageProgress.level}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5B6679] dark:text-[#94A3B8]">XP d’aquest idioma</span>
                  <span className="font-semibold text-[#111827] dark:text-[#F1F5F9] tabular-nums">
                    {languageProgress.xp}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5B6679] dark:text-[#94A3B8]">Exercicis fets</span>
                  <span className="font-semibold text-[#111827] dark:text-[#F1F5F9] tabular-nums">
                    {languageProgress.exercisesCompleted}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5B6679] dark:text-[#94A3B8]">Paraules dominades</span>
                  <span className="font-semibold text-[#111827] dark:text-[#F1F5F9] tabular-nums">
                    {languageProgress.masteredWords}
                  </span>
                </div>
              </div>

              {language.speechNoteCa && (
                <p className="mt-5 pt-4 border-t border-[#E4E8EE] dark:border-[#242D40] text-xs text-[#5B6679] dark:text-[#94A3B8] leading-relaxed">
                  {language.speechNoteCa}
                </p>
              )}
            </div>
          </aside>
        </div>
      ) : currentCard ? (
        <div className="max-w-xl mx-auto">
          <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-8">
            <div className="flex items-center justify-between text-xs text-[#5B6679] dark:text-[#94A3B8]">
              <span>
                {currentCard.categoryCa} · Nivell {currentCard.level}
              </span>
              <span className="tabular-nums">
                {(cardIdx % cards.length) + 1} / {cards.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="mt-6 w-full min-h-[200px] flex flex-col items-center justify-center text-center rounded-xl bg-[#F8F9FB] dark:bg-[#0D111A] border border-[#E4E8EE] dark:border-[#242D40] p-6 transition-colors hover:border-[#94A3B8]"
            >
              {!flipped ? (
                <>
                  <p className="font-display text-4xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
                    {currentCard.word}
                  </p>
                  {showRomanization && currentCard.transliteration && (
                    <p className="font-mono text-sm text-[#5B6679] dark:text-[#94A3B8] mt-2">
                      {currentCard.transliteration}
                    </p>
                  )}
                  <p className="font-mono text-xs text-[#6B7280] dark:text-[#64748B] mt-1">
                    {currentCard.ipa}
                  </p>
                  <p className="text-xs text-[#1D4ED8] dark:text-[#60A5FA] mt-5">
                    Toca per veure la traducció i l’exemple
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-3xl font-semibold text-[#1D4ED8] dark:text-[#60A5FA]">
                    {currentCard.meaningCa}
                  </p>
                  <p className="mt-4 text-base font-medium text-[#111827] dark:text-[#F1F5F9]">
                    {currentCard.exampleTarget}
                  </p>
                  <p className="mt-1 text-sm text-[#5B6679] dark:text-[#94A3B8]">
                    {currentCard.exampleCa}
                  </p>
                </>
              )}
            </button>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => speakText(currentCard.word, selectedLanguageId, { rate: 0.9 })}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111827] dark:text-[#F1F5F9] bg-[#F3F5F8] dark:bg-[#1A2233] hover:bg-[#E4E8EE] dark:hover:bg-[#242D40] rounded-xl transition-colors"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                Escolta
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleCardMastered(currentCard.id, selectedLanguageId)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                    masteredCardIds.includes(currentCard.id)
                      ? 'bg-[#ECFDF5] dark:bg-[#059669]/20 text-[#065F46] dark:text-[#6EE7B7]'
                      : 'bg-white dark:bg-[#1A2233] border border-[#E4E8EE] dark:border-[#2A3448] text-[#111827] dark:text-[#F1F5F9]'
                  }`}
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  {masteredCardIds.includes(currentCard.id) ? 'Dominada' : 'Marca dominada'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardIdx((i) => i + 1);
                    setFlipped(false);
                  }}
                  className="px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
                >
                  Següent
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};
