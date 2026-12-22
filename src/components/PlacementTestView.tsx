import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Compass, Eye, EyeOff, Volume2, XCircle } from 'lucide-react';
import { calculateLevelFromScore, getPlacementQuestions } from '../data/placement';
import { getLanguageById } from '../data/languages';
import { speakText } from '../lib/speech';
import type { CefrLevel } from '../types/language';

interface PlacementTestViewProps {
  languageId: string;
  showRomanization: boolean;
  onToggleRomanization: () => void;
  onComplete: (languageId: string, level: CefrLevel, scorePct: number) => void;
  onCancel: () => void;
}

export const PlacementTestView: React.FC<PlacementTestViewProps> = ({
  languageId,
  showRomanization,
  onToggleRomanization,
  onComplete,
  onCancel,
}) => {
  const language = getLanguageById(languageId);
  const isNonLatin = language.script !== 'Llatí';
  const questions = useMemo(() => getPlacementQuestions(languageId), [languageId]);
  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const maxPoints = useMemo(
    () => questions.reduce((sum, q) => sum + q.points, 0),
    [questions]
  );

  const current = questions[index];

  const handleConfirm = () => {
    if (!selectedOption || !current || answered) return;
    setAnswered(true);
    if (selectedOption === current.answer) {
      setPointsEarned((p) => p + current.points);
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setSelectedOption(null);
    setAnswered(false);
  };

  const recommendedLevel = calculateLevelFromScore(pointsEarned, maxPoints);
  const scorePct = maxPoints > 0 ? Math.round((pointsEarned / maxPoints) * 100) : 0;

  if (!questions.length) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <p className="text-[#5B6679] dark:text-[#94A3B8]">
          No hi ha preguntes disponibles per a aquest idioma.
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="mt-4 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-xl"
        >
          Torna
        </button>
      </div>
    );
  }

  if (finished) {
    const levelDescriptions: Record<CefrLevel, string> = {
      A1: 'Començarem pels fonaments: salutacions, vocabulari essencial i estructures bàsiques.',
      A2: 'Tens una bona base inicial. Personalitzarem les sessions amb frases quotidianes i gramàtica pràctica.',
      B1: 'Excel·lent comprensió! Prioritzarem construccions intermèdies, matisos i fluïdesa oral.',
      B2: 'Domini molt sòlid. Et recomanem exercicis exigents i pràctica intensiva de pronunciació.',
    };

    return (
      <section className="max-w-2xl mx-auto py-4">
        <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-8">
          <div className="flex items-center gap-2 text-xs text-[#5B6679] dark:text-[#94A3B8]">
            <Compass className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
            <span>Resultat del test de nivell</span>
            <span aria-hidden="true">·</span>
            <span>{language.nameCa}</span>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[#E4E8EE] dark:border-[#242D40] pb-6">
            <div>
              <p className="text-sm text-[#5B6679] dark:text-[#94A3B8]">Nivell recomanat</p>
              <h2 className="font-display text-5xl font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] mt-1 tabular-nums">
                {recommendedLevel}
              </h2>
            </div>
            <div className="flex items-baseline gap-6 text-sm">
              <div>
                <p className="text-[#5B6679] dark:text-[#94A3B8]">Puntuació</p>
                <p className="text-xl font-semibold text-[#111827] dark:text-[#F1F5F9] tabular-nums">
                  {scorePct}%
                </p>
              </div>
              <div>
                <p className="text-[#5B6679] dark:text-[#94A3B8]">Encerts</p>
                <p className="text-xl font-semibold text-[#111827] dark:text-[#F1F5F9] tabular-nums">
                  {correctCount}/{questions.length}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-6 text-[15px] leading-relaxed text-[#374151] dark:text-[#CBD5E1]">
            {levelDescriptions[recommendedLevel]}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onComplete(languageId, recommendedLevel, scorePct)}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
            >
              Aplica el nivell {recommendedLevel} i practica
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-3 text-sm font-medium text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white transition-colors"
            >
              Torna a l’inici
            </button>
          </div>
        </div>
      </section>
    );
  }

  const progressPct = Math.round(((index + (answered ? 1 : 0)) / questions.length) * 100);
  const isCorrect = selectedOption === current.answer;

  return (
    <section className="max-w-2xl mx-auto py-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Surt del test
        </button>
        <div className="flex flex-wrap items-center gap-3">
          {isNonLatin && (
            <button
              type="button"
              onClick={onToggleRomanization}
              aria-pressed={!showRomanization}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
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
          <div className="text-xs text-[#5B6679] dark:text-[#94A3B8] tabular-nums whitespace-nowrap">
            {language.nameCa}
            <span className="mx-2" aria-hidden="true">·</span>
            Pregunta {index + 1} de {questions.length}
          </div>
        </div>
      </div>

      <div className="h-1.5 w-full bg-[#E4E8EE] dark:bg-[#242D40] rounded-full overflow-hidden mb-8">
        <div
          className="h-full bg-[#1D4ED8] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs text-[#5B6679] dark:text-[#94A3B8]">
          <span>Nivell {current.level}</span>
          <span aria-hidden="true">·</span>
          <span>
            {current.skill === 'grammar'
              ? 'Gramàtica'
              : current.skill === 'listening'
              ? 'Comprensió oral'
              : 'Vocabulari'}
          </span>
        </div>

        <h2 className="font-display text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-3 leading-snug">
          {current.promptCa}
        </h2>

        {(current.audioText || current.targetText) && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-[#F8F9FB] dark:bg-[#0D111A] border border-[#E4E8EE] dark:border-[#242D40]">
            <div>
              {current.targetText && (
                <p className="font-display text-xl font-medium text-[#111827] dark:text-[#F1F5F9]">
                  {current.targetText}
                </p>
              )}
              {showRomanization && current.transliteration && (
                <p className="font-mono text-xs text-[#5B6679] dark:text-[#94A3B8] mt-1">
                  {current.transliteration}
                </p>
              )}
            </div>
            {current.audioText && (
              <button
                type="button"
                onClick={() => speakText(current.audioText!, languageId, { rate: 0.9 })}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                Escolta
              </button>
            )}
          </div>
        )}

        <div className="mt-6 grid gap-3">
          {current.options.map((option) => {
            const isSelected = selectedOption === option;
            const isRightOption = option === current.answer;
            let stateClasses =
              'border-[#E4E8EE] dark:border-[#242D40] bg-white dark:bg-[#151B28] hover:border-[#94A3B8] dark:hover:border-[#475569] text-[#111827] dark:text-[#F1F5F9]';
            if (answered) {
              if (isRightOption) {
                stateClasses =
                  'border-[#059669] bg-[#ECFDF5] dark:bg-[#059669]/15 text-[#065F46] dark:text-[#6EE7B7]';
              } else if (isSelected && !isRightOption) {
                stateClasses =
                  'border-[#DC2626] bg-[#FEF2F2] dark:bg-[#DC2626]/15 text-[#991B1B] dark:text-[#FCA5A5]';
              } else {
                stateClasses =
                  'border-[#E4E8EE] dark:border-[#242D40] opacity-60 text-[#5B6679] dark:text-[#94A3B8]';
              }
            } else if (isSelected) {
              stateClasses =
                'border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#1D4ED8]/15 text-[#1E3A8A] dark:text-[#BFDBFE]';
            }

            return (
              <button
                key={option}
                type="button"
                disabled={answered}
                onClick={() => setSelectedOption(option)}
                className={`w-full min-h-[48px] text-left px-4 py-3 rounded-xl border text-[15px] font-medium transition-colors flex items-center justify-between gap-3 ${stateClasses}`}
              >
                <span>{option}</span>
                {answered && isRightOption && (
                  <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" aria-hidden="true" />
                )}
                {answered && isSelected && !isRightOption && (
                  <XCircle className="w-5 h-5 text-[#DC2626] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="mt-5 flex items-center gap-2 text-sm font-medium">
            {isCorrect ? (
              <span className="text-[#059669] dark:text-[#6EE7B7] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                Resposta correcta (+{current.points} punts de nivell)
              </span>
            ) : (
              <span className="text-[#DC2626] dark:text-[#FCA5A5] inline-flex items-center gap-1.5">
                <XCircle className="w-4 h-4" aria-hidden="true" />
                Resposta correcta: {current.answer}
              </span>
            )}
          </div>
        )}

        <div className="mt-7 flex justify-end">
          {!answered ? (
            <button
              type="button"
              disabled={!selectedOption}
              onClick={handleConfirm}
              className="px-6 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-40 disabled:cursor-not-allowed rounded-xl transition-colors"
            >
              Comprova
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
            >
              {index + 1 >= questions.length ? 'Veure el meu nivell' : 'Següent pregunta'}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
