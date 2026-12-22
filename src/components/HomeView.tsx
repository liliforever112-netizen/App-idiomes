import React from 'react';
import {
  ArrowRight,
  Compass,
  Flame,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { getLanguageById, HERO_STUDY_IMAGE, LANGUAGES } from '../data/languages';
import { hasAlphabet } from '../data/alphabets';
import { getLastNDaysKeys, getOfflinePackInfo, getTodayKey } from '../lib/storage';
import { speakText } from '../lib/speech';
import type { LearnerState } from '../types/language';

interface HomeViewProps {
  state: LearnerState;
  onSelectLanguageAndPractice: (languageId: string) => void;
  onOpenAlphabet: (languageId: string) => void;
  onStartPlacement: (languageId: string) => void;
  onOpenPronunciation: (languageId: string) => void;
  onOpenProgress: () => void;
  onOpenOffline: () => void;
}

const WEEKDAY_CA = ['Dg', 'Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds'];

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onSelectLanguageAndPractice,
  onOpenAlphabet,
  onStartPlacement,
  onOpenPronunciation,
  onOpenProgress,
  onOpenOffline,
}) => {
  const activeLang = getLanguageById(state.selectedLanguageId);
  const activeProgress = state.languages[activeLang.id];
  const todayKey = getTodayKey();
  const todayXp = state.activity[todayKey]?.xp ?? 0;
  const accuracy =
    state.totalExercises > 0 ? Math.round((state.totalCorrect / state.totalExercises) * 100) : 0;
  const offlineCount = LANGUAGES.filter((l) => getOfflinePackInfo(l.id).cached).length;
  const weekDays = getLastNDaysKeys(7);

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      {/* 2-Column Editorial Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center py-2 space-y-6">
          <p className="text-xs font-medium text-[#5B6679] dark:text-[#94A3B8]">
            Rus · Grec · Asturià · Francès · Català · Castellà i més
          </p>

          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] leading-[1.1]">
            Aprèn idiomes reals amb un ritme que es pot mantenir.
          </h1>

          <p className="text-base text-[#5B6679] dark:text-[#94A3B8] leading-relaxed max-w-xl">
            Exercicis diaris de gramàtica i vocabulari, àudios de parlants natius per millorar la pronunciació, test de nivell adaptatiu i mode d’estudi completament offline.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onSelectLanguageAndPractice(activeLang.id)}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap"
            >
              Continua amb el {activeLang.nameCa.toLowerCase()}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onStartPlacement(activeLang.id)}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] hover:bg-[#F3F5F8] dark:hover:bg-[#1E2638] rounded-xl transition-colors whitespace-nowrap"
            >
              <Compass className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
              Test de nivell inicial
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#5B6679] dark:text-[#94A3B8] pt-1">
            <span>Nivell actiu: {activeProgress.level}</span>
            <span aria-hidden="true">·</span>
            <span>{activeProgress.placementCompleted ? 'Personalitzat per test' : 'Sense test inicial encara'}</span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#DBEAFE] to-[#E2E8F0] dark:from-[#1E293B] dark:to-[#0F172A] border border-[#E4E8EE] dark:border-[#242D40]">
            <img
              src={HERO_STUDY_IMAGE}
              alt="Escriptori d’estudi d’idiomes amb quadern obert i auriculars"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
              <div>
                <p className="text-xs text-white/80">Frase del dia · {activeLang.nameCa}</p>
                <p className="font-display text-2xl font-medium mt-0.5 leading-snug">
                  {activeLang.sampleGreeting}
                </p>
                <p className="text-xs text-white/85 mt-0.5">{activeLang.sampleMeaningCa}</p>
              </div>
              <button
                type="button"
                aria-label={`Escolta salutació en ${activeLang.nameCa}`}
                onClick={() => speakText(activeLang.sampleGreeting, activeLang.id, { rate: 0.92 })}
                className="w-11 h-11 rounded-full bg-white/95 text-[#111827] hover:bg-white flex items-center justify-center shrink-0 transition-transform active:scale-95"
              >
                <Volume2 className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column KPI strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E4E8EE] dark:border-[#242D40] divide-y lg:divide-y-0 lg:divide-x divide-[#E4E8EE] dark:divide-[#242D40]">
        <button
          type="button"
          onClick={onOpenProgress}
          className="text-left py-6 px-2 sm:px-5 hover:bg-white/70 dark:hover:bg-[#151B28]/70 transition-colors"
        >
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Ratxa diària</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] tabular-nums inline-flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#D97706]" aria-hidden="true" />
            {state.streakDays} {state.streakDays === 1 ? 'dia' : 'dies'}
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenProgress}
          className="text-left py-6 px-2 sm:px-5 hover:bg-white/70 dark:hover:bg-[#151B28]/70 transition-colors"
        >
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Progrés d’avui</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] tabular-nums">
            {todayXp} / {state.dailyGoalXp} XP
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenProgress}
          className="text-left py-6 px-2 sm:px-5 hover:bg-white/70 dark:hover:bg-[#151B28]/70 transition-colors"
        >
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Precisió global</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] tabular-nums">
            {accuracy}%
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenOffline}
          className="text-left py-6 px-2 sm:px-5 hover:bg-white/70 dark:hover:bg-[#151B28]/70 transition-colors"
        >
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Paquets offline</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] tabular-nums inline-flex items-center gap-2">
            <WifiOff className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA]" aria-hidden="true" />
            {offlineCount} / {LANGUAGES.length}
          </p>
        </button>
      </section>

      {/* Weekly streak strip */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
            Constància setmanal
          </h2>
          <p className="text-sm text-[#5B6679] dark:text-[#94A3B8] mt-1">
            Fes un exercici o practica pronunciació cada dia per desbloquejar insígnies i protectors de ratxa.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {weekDays.map((key) => {
            const [y, m, d] = key.split('-').map(Number);
            const dt = new Date(y, m - 1, d);
            const xp = state.activity[key]?.xp ?? 0;
            const active = xp > 0;
            const isToday = key === todayKey;
            return (
              <div
                key={key}
                className={`w-10 h-14 rounded-xl flex flex-col items-center justify-center text-xs tabular-nums border transition-colors ${
                  active
                    ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                    : isToday
                    ? 'bg-[#EFF6FF] dark:bg-[#1D4ED8]/15 text-[#1D4ED8] dark:text-[#60A5FA] border-[#1D4ED8]/40'
                    : 'bg-[#F8F9FB] dark:bg-[#0D111A] text-[#5B6679] dark:text-[#94A3B8] border-[#E4E8EE] dark:border-[#242D40]'
                }`}
              >
                <span className="font-medium">{WEEKDAY_CA[dt.getDay()]}</span>
                <span className="mt-1 text-[11px]">{active ? `${xp}` : dt.getDate()}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Languages Gallery */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9]">
              Tria el teu idioma
            </h2>
            <p className="text-sm text-[#5B6679] dark:text-[#94A3B8] mt-1">
              Cada llengua inclou exercicis adaptats al teu nivell, estudi de pronunciació i descàrrega offline.
            </p>
          </div>
          <span className="text-xs text-[#5B6679] dark:text-[#94A3B8] tabular-nums">
            {LANGUAGES.length} idiomes disponibles
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LANGUAGES.map((lang) => {
            const p = state.languages[lang.id];
            const offline = getOfflinePackInfo(lang.id).cached;
            return (
              <article
                key={lang.id}
                className="group bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl overflow-hidden flex flex-col justify-between transition-colors hover:border-[#94A3B8] dark:hover:border-[#475569]"
              >
                <div>
                  {lang.image ? (
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-[#E2E8F0] to-[#CBD5E1] dark:from-[#1E293B] dark:to-[#0F172A]">
                      <img
                        src={lang.image}
                        alt={`Paisatge cultural representatiu de ${lang.nameCa}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : (
                    <div
                      className="aspect-[4/3] w-full flex flex-col items-center justify-center p-6 text-white"
                      style={{
                        background: `linear-gradient(135deg, ${lang.accentHex}, #0F172A)`,
                      }}
                    >
                      <p className="font-display text-4xl font-semibold tracking-tight text-center">
                        {lang.nativeName}
                      </p>
                      <p className="text-sm text-white/80 mt-2 text-center">
                        {lang.sampleGreeting}
                      </p>
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#5B6679] dark:text-[#94A3B8]">
                      <span>
                        {lang.script} · Nivell {p.level}
                        {offline ? ' · Offline' : ''}
                      </span>
                      <button
                        type="button"
                        aria-label={`Escolta exemple de ${lang.nameCa}`}
                        onClick={() => speakText(lang.sampleGreeting, lang.id, { rate: 0.92 })}
                        className="p-1.5 rounded-lg hover:bg-[#F3F5F8] dark:hover:bg-[#1E2638] text-[#1D4ED8] dark:text-[#60A5FA] transition-colors"
                      >
                        <Volume2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-1.5 flex items-baseline gap-2">
                      <h3 className="font-display text-xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
                        {lang.nameCa}
                      </h3>
                      <span className="text-sm text-[#5B6679] dark:text-[#94A3B8]">
                        {lang.nativeName}
                      </span>
                    </div>

                    <p className="mt-2 text-sm text-[#5B6679] dark:text-[#94A3B8] leading-relaxed">
                      {lang.cefrTaglineCa}
                    </p>
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-[#E4E8EE] dark:border-[#242D40] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectLanguageAndPractice(lang.id)}
                    className="text-sm font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
                  >
                    Practicar
                  </button>
                  <div className="flex items-center gap-4 text-xs font-medium text-[#5B6679] dark:text-[#94A3B8]">
                    {hasAlphabet(lang.id) && (
                      <button
                        type="button"
                        onClick={() => onOpenAlphabet(lang.id)}
                        className="hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap"
                      >
                        Abecedari
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenPronunciation(lang.id)}
                      className="hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap"
                    >
                      Àudio
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartPlacement(lang.id)}
                      className="hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap"
                    >
                      Test
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
