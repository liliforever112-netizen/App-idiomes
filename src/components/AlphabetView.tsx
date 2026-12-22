import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { getAlphabetForLanguage, type AlphabetLetter } from '../data/alphabets';
import { getLanguageById } from '../data/languages';
import { speakText } from '../lib/speech';
import { loadLearnedLetters, saveLearnedLetters } from '../lib/storage';

interface AlphabetViewProps {
  languageId: string;
  showRomanization: boolean;
  onPracticeCorrect: (languageId: string, xpEarned: number) => void;
}

interface QuizQuestion {
  target: AlphabetLetter;
  kind: 'sound' | 'listen';
  options: AlphabetLetter[];
}

function buildQuiz(letters: AlphabetLetter[], count = 8): QuizQuestion[] {
  const usable = letters.filter((l) => l.kind !== 'signe');
  const pool = [...usable].sort(() => Math.random() - 0.5).slice(0, Math.min(count, usable.length));
  return pool.map((target, idx) => {
    const distractors = usable
      .filter((l) => l.id !== target.id && l.transliteration !== target.transliteration)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [target, ...distractors].sort(() => Math.random() - 0.5);
    return {
      target,
      kind: idx % 2 === 1 ? 'listen' : 'sound',
      options,
    };
  });
}

export const AlphabetView: React.FC<AlphabetViewProps> = ({
  languageId,
  showRomanization,
  onPracticeCorrect,
}) => {
  const language = getLanguageById(languageId);
  const letters = useMemo(() => getAlphabetForLanguage(languageId), [languageId]);
  const [subMode, setSubMode] = useState<'explore' | 'quiz'>('explore');
  const [filter, setFilter] = useState<'all' | 'vocal' | 'consonant' | 'falseFriend'>('all');
  const [activeLetterId, setActiveLetterId] = useState<string>(letters[0]?.id ?? '');
  const [learnedIds, setLearnedIds] = useState<string[]>(() => loadLearnedLetters());

  // Quiz state
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildQuiz(letters));
  const [qIdx, setQIdx] = useState(0);
  const [selectedOptId, setSelectedOptId] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  useEffect(() => {
    setActiveLetterId(letters[0]?.id ?? '');
    setFilter('all');
    setQuestions(buildQuiz(letters));
    setQIdx(0);
    setSelectedOptId(null);
    setAnswered(false);
    setCorrectCount(0);
    setQuizDone(false);
  }, [languageId, letters]);

  const filteredLetters = useMemo(() => {
    if (filter === 'all') return letters;
    if (filter === 'falseFriend') return letters.filter((l) => l.falseFriend);
    return letters.filter((l) => l.kind === filter);
  }, [letters, filter]);

  const activeLetter =
    letters.find((l) => l.id === activeLetterId) ?? filteredLetters[0] ?? letters[0];

  const learnedInLang = useMemo(
    () => letters.filter((l) => learnedIds.includes(l.id)).length,
    [letters, learnedIds]
  );

  const toggleLearned = (letterId: string) => {
    setLearnedIds((prev) => {
      const next = prev.includes(letterId)
        ? prev.filter((id) => id !== letterId)
        : [...prev, letterId];
      saveLearnedLetters(next);
      return next;
    });
  };

  const currentQ = questions[qIdx];

  const handleAnswer = (optId: string) => {
    if (!currentQ || answered) return;
    setSelectedOptId(optId);
    setAnswered(true);
    const isRight = optId === currentQ.target.id;
    if (isRight) {
      setCorrectCount((c) => c + 1);
      onPracticeCorrect(languageId, 8);
      if (!learnedIds.includes(currentQ.target.id)) {
        const next = [...learnedIds, currentQ.target.id];
        setLearnedIds(next);
        saveLearnedLetters(next);
      }
    }
  };

  const handleNextQ = () => {
    if (qIdx + 1 >= questions.length) {
      setQuizDone(true);
      return;
    }
    setQIdx((i) => i + 1);
    setSelectedOptId(null);
    setAnswered(false);
  };

  const handleRestartQuiz = () => {
    setQuestions(buildQuiz(letters));
    setQIdx(0);
    setSelectedOptId(null);
    setAnswered(false);
    setCorrectCount(0);
    setQuizDone(false);
  };

  if (!letters.length) {
    return (
      <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-8 text-center">
        <p className="text-sm text-[#5B6679] dark:text-[#94A3B8]">
          L’abecedari interactiu està disponible per a llengües amb alfabet propi (rus i grec).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sub-mode bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#EDF0F5] dark:bg-[#1A2233] rounded-xl">
          <button
            type="button"
            onClick={() => setSubMode('explore')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              subMode === 'explore'
                ? 'bg-white dark:bg-[#273248] text-[#111827] dark:text-white shadow-sm'
                : 'text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            Taula de lletres ({letters.length})
          </button>
          <button
            type="button"
            onClick={() => setSubMode('quiz')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              subMode === 'quiz'
                ? 'bg-white dark:bg-[#273248] text-[#111827] dark:text-white shadow-sm'
                : 'text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            Practica amb qüestionari
          </button>
        </div>

        <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] tabular-nums">
          {language.script} · {learnedInLang} / {letters.length} lletres apreses
        </p>
      </div>

      {subMode === 'explore' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Letter grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-1 overflow-x-auto pb-1">
              {(
                [
                  ['all', 'Tot'],
                  ['vocal', 'Vocals'],
                  ['consonant', 'Consonants'],
                  ['falseFriend', 'Falsos amics'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setFilter(val)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    filter === val
                      ? 'bg-[#111827] text-white dark:bg-[#F1F5F9] dark:text-[#0D111A]'
                      : 'text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5">
              {filteredLetters.map((letter) => {
                const isSelected = activeLetter?.id === letter.id;
                const isLearned = learnedIds.includes(letter.id);
                return (
                  <button
                    key={letter.id}
                    type="button"
                    onClick={() => {
                      setActiveLetterId(letter.id);
                      speakText(letter.exampleWord, languageId, { rate: 0.85 });
                    }}
                    className={`relative min-h-[72px] p-2.5 rounded-xl border text-center flex flex-col items-center justify-center transition-colors ${
                      isSelected
                        ? 'bg-[#EFF6FF] dark:bg-[#1D4ED8]/20 border-[#1D4ED8] text-[#1D4ED8] dark:text-[#BFDBFE]'
                        : isLearned
                        ? 'bg-white dark:bg-[#151B28] border-[#059669]/50 text-[#111827] dark:text-[#F1F5F9] hover:border-[#059669]'
                        : 'bg-white dark:bg-[#151B28] border-[#E4E8EE] dark:border-[#242D40] text-[#111827] dark:text-[#F1F5F9] hover:border-[#94A3B8]'
                    }`}
                  >
                    <span className="font-display text-2xl font-semibold leading-none">
                      {letter.upper} {letter.lower}
                    </span>
                    {showRomanization && (
                      <span className="font-mono text-[11px] text-[#5B6679] dark:text-[#94A3B8] mt-1.5">
                        {letter.transliteration}
                      </span>
                    )}
                    {isLearned && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#059669] absolute top-1.5 right-1.5"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inspector panel */}
          {activeLetter && (
            <aside className="lg:col-span-5 bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">
                    {activeLetter.nameCa} ·{' '}
                    {activeLetter.kind === 'vocal'
                      ? 'Vocal'
                      : activeLetter.kind === 'signe'
                      ? 'Signe ortogràfic'
                      : 'Consonant'}
                    {activeLetter.falseFriend ? ' · Fals amic' : ''}
                  </p>
                  <p className="font-display text-5xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-2 leading-none">
                    {activeLetter.upper} {activeLetter.lower}
                    {activeLetter.altLower ? (
                      <span className="text-3xl text-[#5B6679] dark:text-[#94A3B8] ml-2">
                        ({activeLetter.altLower})
                      </span>
                    ) : null}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleLearned(activeLetter.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    learnedIds.includes(activeLetter.id)
                      ? 'bg-[#ECFDF5] dark:bg-[#059669]/20 border-[#059669]/40 text-[#065F46] dark:text-[#6EE7B7]'
                      : 'bg-white dark:bg-[#1A2233] border-[#E4E8EE] dark:border-[#2A3448] text-[#374151] dark:text-[#CBD5E1] hover:border-[#94A3B8]'
                  }`}
                >
                  {learnedIds.includes(activeLetter.id) ? 'Apresa ✓' : 'Marca apresa'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#E4E8EE] dark:border-[#242D40]">
                <div>
                  <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">So IPA</p>
                  <p className="font-mono text-base font-medium text-[#111827] dark:text-[#F1F5F9] mt-1">
                    {activeLetter.ipa}
                  </p>
                </div>
                {showRomanization && (
                  <div>
                    <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Transliteració</p>
                    <p className="font-mono text-base font-medium text-[#1D4ED8] dark:text-[#60A5FA] mt-1">
                      {activeLetter.transliteration}
                    </p>
                  </div>
                )}
              </div>

              <p className="text-sm text-[#374151] dark:text-[#CBD5E1] leading-relaxed">
                {activeLetter.soundTipCa}
              </p>

              <div className="p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#0D111A] border border-[#E4E8EE] dark:border-[#242D40] flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Paraula d’exemple</p>
                  <p className="font-display text-2xl font-medium text-[#111827] dark:text-[#F1F5F9] mt-0.5">
                    {activeLetter.exampleWord}
                  </p>
                  <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-1">
                    {showRomanization ? `${activeLetter.exampleTranslit} · ` : ''}
                    {activeLetter.exampleMeaningCa}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Escolta ${activeLetter.exampleWord}`}
                  onClick={() => speakText(activeLetter.exampleWord, languageId, { rate: 0.85 })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  Escolta
                </button>
              </div>
            </aside>
          )}
        </div>
      ) : quizDone ? (
        <div className="max-w-xl mx-auto bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-8 text-center">
          <p className="text-xs text-[#059669] dark:text-[#6EE7B7] font-medium">
            Pràctica d’abecedari completada
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-2 tabular-nums">
            {correctCount} / {questions.length} encerts
          </h2>
          <p className="text-sm text-[#5B6679] dark:text-[#94A3B8] mt-2">
            Has desbloquejat i reforçat el reconeixement de l’alfabet {language.script.toLowerCase()}.
          </p>
          <button
            type="button"
            onClick={handleRestartQuiz}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Nova ronda
          </button>
        </div>
      ) : currentQ ? (
        <div className="max-w-xl mx-auto bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between text-xs text-[#5B6679] dark:text-[#94A3B8] tabular-nums">
            <span>
              {currentQ.kind === 'sound'
                ? 'Reconeix la lletra'
                : 'Escolta l’exemple i identifica la lletra'}
            </span>
            <span>
              {qIdx + 1} / {questions.length}
            </span>
          </div>

          {currentQ.kind === 'sound' ? (
            <div className="text-center py-4">
              <p className="font-display text-6xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
                {currentQ.target.upper} {currentQ.target.lower}
              </p>
              <button
                type="button"
                onClick={() => speakText(currentQ.target.exampleWord, languageId, { rate: 0.85 })}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA] bg-[#EFF6FF] dark:bg-[#1D4ED8]/15 rounded-xl hover:opacity-90 transition-opacity"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                Escolta l’exemple ({currentQ.target.exampleWord})
              </button>
            </div>
          ) : (
            <div className="text-center py-4 space-y-3">
              <p className="text-sm text-[#5B6679] dark:text-[#94A3B8]">
                Quina lletra comença la paraula que escoltes?
              </p>
              <button
                type="button"
                onClick={() => speakText(currentQ.target.exampleWord, languageId, { rate: 0.8 })}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                Escolta la paraula
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {currentQ.options.map((opt) => {
              const isSelected = selectedOptId === opt.id;
              const isRight = opt.id === currentQ.target.id;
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
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={answered}
                  onClick={() => handleAnswer(opt.id)}
                  className={`min-h-[72px] p-4 rounded-xl border flex flex-col items-center justify-center transition-colors ${cls}`}
                >
                  {currentQ.kind === 'sound' ? (
                    <>
                      <span className="font-mono text-lg font-semibold">{opt.ipa}</span>
                      <span className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-1">
                        {opt.nameCa}
                        {showRomanization ? ` · ${opt.transliteration}` : ''}
                      </span>
                    </>
                  ) : (
                    <span className="font-display text-3xl font-semibold">
                      {opt.upper} {opt.lower}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="pt-4 border-t border-[#E4E8EE] dark:border-[#242D40] space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold">
                {selectedOptId === currentQ.target.id ? (
                  <span className="text-[#059669] dark:text-[#6EE7B7] inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Correcte! +8 XP
                  </span>
                ) : (
                  <span className="text-[#DC2626] dark:text-[#FCA5A5] inline-flex items-center gap-1.5">
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    Era {currentQ.target.upper} {currentQ.target.lower} ({currentQ.target.ipa})
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] leading-relaxed">
                {currentQ.target.soundTipCa} Exemple: <strong>{currentQ.target.exampleWord}</strong>{' '}
                ({currentQ.target.exampleMeaningCa}).
              </p>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextQ}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
                >
                  {qIdx + 1 >= questions.length ? 'Veure resultat' : 'Següent lletra'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
