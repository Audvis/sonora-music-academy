import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Drum,
  Flame,
  Headphones,
  Layers,
  Lock,
  Music,
  Piano,
  Play,
  Sparkles,
  Star,
  Zap,
} from 'lucide-react';
import {
  DAILY_CHALLENGE_MODULE,
  DIFFICULTY_LEVELS,
  EXERCISE_MODULES,
} from '../data/curriculum';
import { getRankForXp } from '../data/musicTheory';
import {
  DifficultyId,
  ExerciseKind,
  ExerciseModule,
  UserProgress,
} from '../types/music';

interface LearningPathProps {
  progress: UserProgress;
  onStartModule: (module: ExerciseModule) => void;
  onOpenUpgrade: (reason?: string) => void;
  onGoStudio: () => void;
  onGoBlitz: () => void;
}

const KIND_META: Record<ExerciseKind, { label: string; icon: React.ReactNode }> = {
  staff: {
    label: 'Pentagrama y Piano',
    icon: <Music className="h-3.5 w-3.5" />,
  },
  rhythm: {
    label: 'Pulso y Ritmo',
    icon: <Drum className="h-3.5 w-3.5" />,
  },
  'melody-memory': {
    label: 'Eco Melódico',
    icon: <Sparkles className="h-3.5 w-3.5" />,
  },
  'chord-builder': {
    label: 'Armonía y Acordes',
    icon: <Layers className="h-3.5 w-3.5" />,
  },
  'ear-training': {
    label: 'Oído Musical',
    icon: <Headphones className="h-3.5 w-3.5" />,
  },
};

export const LearningPath: React.FC<LearningPathProps> = ({
  progress,
  onStartModule,
  onOpenUpgrade,
  onGoStudio,
  onGoBlitz,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<DifficultyId>('beginner');

  const currentLevelMeta = useMemo(
    () => DIFFICULTY_LEVELS.find((l) => l.id === selectedLevel) ?? DIFFICULTY_LEVELS[0],
    [selectedLevel]
  );

  const filteredModules = useMemo(
    () => EXERCISE_MODULES.filter((m) => m.difficulty === selectedLevel),
    [selectedLevel]
  );

  const rank = getRankForXp(progress.xp);
  const rankProgress = Math.min(
    100,
    Math.round(((progress.xp - rank.minXp) / Math.max(1, rank.maxXp - rank.minXp)) * 100)
  );

  const today = new Date().toISOString().slice(0, 10);
  const dailyDone = progress.dailyCompletedDate === today;

  const handleModuleClick = (mod: ExerciseModule) => {
    if (mod.isPro && !progress.isPro) {
      onOpenUpgrade(
        `"${mod.title}" forma parte de Sonora PRO. Desbloquea todos los niveles avanzados, acordes 7ma, oído puro y vidas ilimitadas.`
      );
      return;
    }
    onStartModule(mod);
  };

  return (
    <div className="space-y-12">
      {/* Editorial Hero Section */}
      <section className="glass-card rounded-3xl p-7 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.18em]">
              <span className="text-[#D6B370]">{rank.name}</span>
              <span className="text-zinc-600">•</span>
              <span className="text-zinc-400">
                {progress.isPro ? 'Membresía Sonora Pro' : 'Plan Gratuito · 8 módulos abiertos'}
              </span>
            </div>

            <h1 className="font-display text-4xl font-medium leading-[1.08] tracking-tight text-[#F5F3EE] sm:text-5xl">
              Aprende música{' '}
              <span className="italic text-[#E5C98E]">jugando en vivo</span>
            </h1>

            <p className="max-w-lg text-[15px] leading-relaxed text-zinc-400">
              Practica lectura en pentagrama, afina tu oído melódico, domina el pulso y
              construye acordes reales a través de cuatro niveles progresivos.
            </p>

            {/* Refined XP Progress */}
            <div className="max-w-sm space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-400">Progreso de rango</span>
                <span className="font-mono-num text-zinc-300">
                  {progress.xp} / {rank.maxXp === 99999 ? '∞' : rank.maxXp} XP
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-[#D6B370] transition-all duration-700"
                  style={{ width: `${Math.max(6, rankProgress)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onGoStudio}
                className="btn-ivory inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
              >
                <Piano className="h-4 w-4" />
                Estudio Libre
              </button>
              <button
                type="button"
                onClick={onGoBlitz}
                className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
              >
                <Zap className="h-4 w-4 text-[#D6B370]" />
                Modo Blitz
              </button>
            </div>
          </div>

          {/* Daily Challenge Editorial Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#D6B370]/20 bg-[#141311] p-6 shadow-inner">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6B370]">
                  <Flame className="h-3.5 w-3.5" />
                  Reto Diario
                </span>
                <span className="font-mono-num text-xs font-medium text-zinc-400">
                  +120 XP
                </span>
              </div>

              <h2 className="mt-3 font-display text-2xl font-medium text-[#F5F3EE]">
                {DAILY_CHALLENGE_MODULE.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {DAILY_CHALLENGE_MODULE.description}
              </p>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  {dailyDone ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-300">Completado hoy</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5 text-zinc-500" />
                      <span>4 retos · 3 min</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onStartModule(DAILY_CHALLENGE_MODULE)}
                  className="btn-champagne inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {dailyDone ? 'Volver a jugar' : 'Comenzar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Path Section */}
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
              Plan de Estudios
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium text-[#F5F3EE]">
              Ruta de Niveles
            </h2>
          </div>

          {!progress.isPro && (
            <button
              type="button"
              onClick={() => onOpenUpgrade()}
              className="btn-ghost inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-xs font-medium text-[#E5C98E] sm:self-auto"
            >
              <Crown className="h-3.5 w-3.5 text-[#D6B370]" />
              Desbloquear Niveles 3 y 4 con PRO
            </button>
          )}
        </div>

        {/* 4 Architectural Level Tabs */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {DIFFICULTY_LEVELS.map((lvl) => {
            const isSelected = selectedLevel === lvl.id;
            const modsInLvl = EXERCISE_MODULES.filter((m) => m.difficulty === lvl.id);
            const completedCount = modsInLvl.filter(
              (m) => progress.completedModules[m.id]?.completed
            ).length;
            const isFullyPro = modsInLvl.every((m) => m.isPro);

            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setSelectedLevel(lvl.id)}
                className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-[#D6B370]/45 bg-[#181715]'
                    : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.14] hover:bg-white/[0.04]'
                }`}
              >
                {isSelected && (
                  <div
                    className="absolute inset-x-0 top-0 h-[2px]"
                    style={{ backgroundColor: lvl.accentColor }}
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    {lvl.badge}
                  </span>
                  {isFullyPro && !progress.isPro ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#D6B370]">
                      <Crown className="h-3 w-3" /> Pro
                    </span>
                  ) : (
                    <span className="font-mono-num text-[11px] text-zinc-400">
                      {completedCount}/{modsInLvl.length}
                    </span>
                  )}
                </div>

                <div
                  className={`mt-2 font-display text-xl font-medium ${
                    isSelected ? 'text-[#F5F3EE]' : 'text-zinc-300 group-hover:text-[#F5F3EE]'
                  }`}
                >
                  {lvl.name}
                </div>
                <div className="mt-0.5 line-clamp-1 text-xs text-zinc-500">
                  {lvl.tierLabel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Level Editorial Strip */}
        <div className="flex flex-col justify-between gap-2 border-l-2 border-[#D6B370]/60 py-1 pl-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-lg font-medium text-[#F5F3EE]">
              {currentLevelMeta.name} —{' '}
              <span className="italic text-zinc-300">{currentLevelMeta.tagline}</span>
            </h3>
            <p className="mt-0.5 text-sm text-zinc-400">{currentLevelMeta.description}</p>
          </div>
        </div>

        {/* Exercise Module Cards Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {filteredModules.map((mod) => {
            const modProg = progress.completedModules[mod.id];
            const locked = mod.isPro && !progress.isPro;
            const kindInfo = KIND_META[mod.kind];

            return (
              <div
                key={mod.id}
                onClick={() => handleModuleClick(mod)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleModuleClick(mod);
                  }
                }}
                className="glass-card glass-card-hover group relative flex cursor-pointer flex-col justify-between rounded-2xl p-6 text-left"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                      <span className="text-[#D6B370]">{kindInfo.icon}</span>
                      {kindInfo.label}
                    </span>

                    {mod.isPro ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#D6B370]/30 bg-[#D6B370]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E5C98E]">
                        {locked ? <Lock className="h-2.5 w-2.5" /> : <Crown className="h-2.5 w-2.5" />}
                        Pro
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-zinc-500">Abierto</span>
                    )}
                  </div>

                  <h4 className="mt-4 font-display text-2xl font-medium text-[#F5F3EE] transition group-hover:text-[#E5C98E]">
                    {mod.title}
                  </h4>
                  <p className="mt-0.5 text-xs font-medium text-[#D6B370]/90">
                    {mod.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {mod.description}
                  </p>
                </div>

                {/* Footer stats + Action */}
                <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            modProg && s <= modProg.stars
                              ? 'fill-[#D6B370] text-[#D6B370]'
                              : 'text-zinc-700'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono-num text-xs text-zinc-400">
                      +{mod.xpReward} XP
                    </span>
                    <span className="text-xs text-zinc-600">
                      · {mod.questions.length} retos
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      locked
                        ? 'border border-[#D6B370]/30 text-[#E5C98E] group-hover:bg-[#D6B370] group-hover:text-[#0B0B0D]'
                        : 'bg-white/[0.06] text-[#F5F3EE] group-hover:bg-[#F5F3EE] group-hover:text-[#0B0B0D]'
                    }`}
                  >
                    {locked ? (
                      <>
                        <Lock className="h-3 w-3" /> Desbloquear
                      </>
                    ) : modProg?.completed ? (
                      <>
                        Mejorar <ArrowRight className="h-3 w-3" />
                      </>
                    ) : (
                      <>
                        Practicar <ArrowRight className="h-3 w-3" />
                      </>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
