import React, { useMemo } from 'react';
import {
  Award,
  BookOpen,
  Compass,
  Flame,
  Globe,
  Mic,
  ShieldCheck,
  Target,
  WifiOff,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BADGES } from '../data/badges';
import { LANGUAGES } from '../data/languages';
import { getLastNDaysKeys, getTodayKey } from '../lib/storage';
import type { BadgeDefinition, LearnerState } from '../types/language';

interface ProgressViewProps {
  state: LearnerState;
  onChangeDailyGoal: (goalXp: number) => void;
  onOpenLanguage: (languageId: string) => void;
}

const WEEKDAY_CA = ['Dg', 'Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds'];

const BadgeIcon: React.FC<{ name: BadgeDefinition['iconName']; className?: string }> = ({
  name,
  className = 'w-5 h-5',
}) => {
  switch (name) {
    case 'flame':
      return <Flame className={className} aria-hidden="true" />;
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'mic':
      return <Mic className={className} aria-hidden="true" />;
    case 'compass':
      return <Compass className={className} aria-hidden="true" />;
    case 'wifi-off':
      return <WifiOff className={className} aria-hidden="true" />;
    case 'target':
      return <Target className={className} aria-hidden="true" />;
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    default:
      return <Award className={className} aria-hidden="true" />;
  }
};

export const ProgressView: React.FC<ProgressViewProps> = ({
  state,
  onChangeDailyGoal,
  onOpenLanguage,
}) => {
  const todayKey = getTodayKey();
  const todayXp = state.activity[todayKey]?.xp ?? 0;
  const accuracy =
    state.totalExercises > 0 ? Math.round((state.totalCorrect / state.totalExercises) * 100) : 0;
  const userLevel = Math.max(1, Math.floor(state.xp / 120) + 1);
  const xpIntoLevel = state.xp % 120;
  const levelProgressPct = Math.round((xpIntoLevel / 120) * 100);

  const weeklyData = useMemo(() => {
    return getLastNDaysKeys(7).map((key) => {
      const [y, m, d] = key.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      const rec = state.activity[key];
      return {
        key,
        label: WEEKDAY_CA[dt.getDay()],
        xp: rec?.xp ?? 0,
        exercises: rec?.exercisesCompleted ?? 0,
      };
    });
  }, [state.activity]);

  const totalGrammar = Object.values(state.languages).reduce((s, l) => s + l.grammarScore, 0);
  const totalVocab = Object.values(state.languages).reduce((s, l) => s + l.vocabularyScore, 0);
  const totalListening = Object.values(state.languages).reduce((s, l) => s + l.listeningScore, 0);
  const skillData = [
    { name: 'Gramàtica', punts: totalGrammar },
    { name: 'Vocabulari', punts: totalVocab },
    { name: 'Escolta', punts: totalListening },
    { name: 'Pronunciació', punts: state.totalPronunciationPracticed },
  ];

  const goalPct = Math.min(100, Math.round((todayXp / Math.max(1, state.dailyGoalXp)) * 100));

  return (
    <section className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E8EE] dark:border-[#242D40] pb-6">
        <div>
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">
            Nivell global {userLevel} · {state.xp} XP totals · {state.studyMinutes} minuts d’estudi
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] mt-1">
            Progrés i recompenses
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#5B6679] dark:text-[#94A3B8] mr-1">Objectiu diari</span>
          <div className="flex items-center gap-1 p-1 bg-[#EDF0F5] dark:bg-[#1A2233] rounded-xl">
            {[15, 30, 60].map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => onChangeDailyGoal(goal)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors tabular-nums ${
                  state.dailyGoalXp === goal
                    ? 'bg-white dark:bg-[#273248] text-[#111827] dark:text-white shadow-sm'
                    : 'text-[#5B6679] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                {goal} XP
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4-column summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-5">
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Ratxa activa</p>
          <p className="text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-2 tabular-nums">
            {state.streakDays} {state.streakDays === 1 ? 'dia' : 'dies'}
          </p>
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-1 tabular-nums">
            Rècord: {state.bestStreak} dies
          </p>
        </div>

        <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-5">
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Objectiu d’avui</p>
          <p className="text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-2 tabular-nums">
            {todayXp} / {state.dailyGoalXp}
          </p>
          <div className="mt-2 h-1.5 w-full bg-[#E4E8EE] dark:bg-[#242D40] rounded-full overflow-hidden">
            <div className="h-full bg-[#1D4ED8]" style={{ width: `${goalPct}%` }} />
          </div>
        </div>

        <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-5">
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Precisió global</p>
          <p className="text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-2 tabular-nums">
            {accuracy}%
          </p>
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-1 tabular-nums">
            {state.totalCorrect} de {state.totalExercises} encerts
          </p>
        </div>

        <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-5">
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">Protectors de ratxa</p>
          <p className="text-3xl font-semibold text-[#111827] dark:text-[#F1F5F9] mt-2 tabular-nums inline-flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-[#D97706]" aria-hidden="true" />
            {state.streakFreezes}
          </p>
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-1">
            +1 cada 100 XP acumulats
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6">
          <div className="flex items-baseline justify-between gap-2 mb-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
                Activitat dels últims 7 dies
              </h2>
              <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-0.5">
                Punts XP aconseguits cada jornada
              </p>
            </div>
            <span className="font-mono text-xs text-[#5B6679] dark:text-[#94A3B8] tabular-nums">
              Obj: {state.dailyGoalXp} XP
            </span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E8EE" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#5B6679', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5B6679', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(29, 78, 216, 0.08)' }}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E4E8EE',
                    fontSize: 12,
                  }}
                  formatter={(value) => [`${value} XP`, 'Experiència']}
                />
                <Bar dataKey="xp" fill="#1D4ED8" radius={[6, 6, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6">
          <h2 className="font-display text-xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
            Equilibri de competències
          </h2>
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-0.5 mb-6">
            Respostes encertades i pràctiques per àrea
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillData} layout="vertical" margin={{ top: 4, right: 16, left: 16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E8EE" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: '#5B6679', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#5B6679', fontSize: 12 }} axisLine={false} tickLine={false} width={88} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #E4E8EE', fontSize: 12 }}
                  formatter={(value) => [value, 'Pràctiques']}
                />
                <Bar dataKey="punts" fill="#0F766E" radius={[0, 6, 6, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Level bar + Per-language breakdown */}
      <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-[#E4E8EE] dark:border-[#242D40]">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Progrés per idioma
            </h2>
            <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-0.5 tabular-nums">
              Nivell global {userLevel} · {xpIntoLevel} / 120 XP cap al nivell {userLevel + 1}
            </p>
          </div>
          <div className="w-full sm:w-48 h-2 bg-[#E4E8EE] dark:bg-[#242D40] rounded-full overflow-hidden">
            <div className="h-full bg-[#1D4ED8]" style={{ width: `${levelProgressPct}%` }} />
          </div>
        </div>

        <div className="divide-y divide-[#E4E8EE] dark:divide-[#242D40]">
          {LANGUAGES.map((lang) => {
            const p = state.languages[lang.id];
            const langAcc =
              p.exercisesCompleted > 0
                ? Math.round((p.correctCount / p.exercisesCompleted) * 100)
                : 0;
            return (
              <div
                key={lang.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-lg font-semibold text-[#111827] dark:text-[#F1F5F9]">
                    {lang.nameCa}
                  </span>
                  <span className="text-xs text-[#5B6679] dark:text-[#94A3B8]">
                    {lang.nativeName} · Nivell {p.level}
                    {p.placementCompleted ? ' (verificat)' : ''}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-6 text-xs text-[#5B6679] dark:text-[#94A3B8] tabular-nums">
                  <span>{p.xp} XP</span>
                  <span>{p.exercisesCompleted} exercicis</span>
                  <span>{langAcc}% precisió</span>
                  <button
                    type="button"
                    onClick={() => onOpenLanguage(lang.id)}
                    className="text-sm font-medium text-[#1D4ED8] dark:text-[#60A5FA] hover:underline"
                  >
                    Continua
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rewards & Badges */}
      <div className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
            Insígnies i recompenses
          </h2>
          <span className="text-xs text-[#5B6679] dark:text-[#94A3B8] tabular-nums">
            {state.unlockedBadgeIds.length} de {BADGES.length} desbloquejades
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BADGES.map((badge) => {
            const unlocked = state.unlockedBadgeIds.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 transition-colors ${
                  unlocked
                    ? 'bg-white dark:bg-[#151B28] border-[#D97706]/50'
                    : 'bg-[#F3F5F8]/70 dark:bg-[#111622] border-[#E4E8EE] dark:border-[#242D40] opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      unlocked
                        ? 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#D97706]/20 dark:text-[#FBBF24]'
                        : 'bg-[#E4E8EE] text-[#6B7280] dark:bg-[#242D40] dark:text-[#64748B]'
                    }`}
                  >
                    <BadgeIcon name={badge.iconName} />
                  </span>
                  <span className="text-xs font-mono text-[#5B6679] dark:text-[#94A3B8] tabular-nums">
                    +{badge.xpBonus} XP
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9] mt-4">
                  {badge.titleCa}
                </h3>
                <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-1 leading-relaxed">
                  {badge.descriptionCa}
                </p>
                <p className="text-[11px] font-medium mt-3 text-[#5B6679] dark:text-[#94A3B8]">
                  {unlocked ? 'Desbloquejada' : `Requisit: ${badge.requirementCa}`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
