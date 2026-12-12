import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Crown,
  Drum,
  Flame,
  Headphones,
  Layers,
  Lock,
  Music,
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

const KIND_META: Record<
  ExerciseKind,
  { label: string; icon: React.ReactNode; chipClass: string }
> = {
  staff: {
    label: 'Pentagrama + Piano',
    icon: <Music className="h-3.5 w-3.5" />,
    chipClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
  },
  rhythm: {
    label: 'Pad Rítmico en Vivo',
    icon: <Drum className="h-3.5 w-3.5" />,
    chipClass: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  },
  'melody-memory': {
    label: 'Eco Melódico',
    icon: <Sparkles className="h-3.5 w-3.5" />,
    chipClass: 'bg-violet-500/15 text-violet-300 border-violet-500/25',
  },
  'chord-builder': {
    label: 'Constructor de Acordes',
    icon: <Layers className="h-3.5 w-3.5" />,
    chipClass: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/25',
  },
  'ear-training': {
    label: 'Oído Musical',
    icon: <Headphones className="h-3.5 w-3.5" />,
    chipClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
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
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        {/* Vibrant ambient orbs */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative grid items-center gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r px-3.5 py-1 text-xs font-black text-slate-950 ${rank.badgeColor}`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {rank.name}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
                {progress.isPro ? '👑 Plan Sonora PRO Activo' : '🎵 Plan Gratuito • 8 módulos libres'}
              </span>
            </div>

            <h1 className="font-display text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl">
              Aprende música{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-amber-300 bg-clip-text text-transparent">
                jugando en vivo
              </span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Toca el piano interactivo, clava grooves rítmicos en tiempo real, construye
              acordes y entrena tu oído musical a través de 4 niveles progresivos.
            </p>

            {/* Quick XP bar */}
            <div className="max-w-md space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-300">Progreso de rango</span>
                <span className="text-cyan-300">
                  {progress.xp} / {rank.maxXp === 99999 ? '∞' : rank.maxXp} XP
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${rank.badgeColor}`}
                  style={{ width: `${Math.max(6, rankProgress)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={onGoStudio}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-4 py-2.5 text-sm font-bold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                🎹 Abrir Estudio Libre
              </button>
              <button
                type="button"
                onClick={onGoBlitz}
                className="inline-flex items-center gap-2 rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/15 px-4 py-2.5 text-sm font-bold text-fuchsia-200 transition hover:bg-fuchsia-500/25"
              >
                <Zap className="h-4 w-4 text-amber-300" />
                Modo Blitz Contrareloj
              </button>
            </div>
          </div>

          {/* Featured Daily Challenge Card */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-500/15 via-fuchsia-600/15 to-purple-900/30 p-5 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-amber-300">
                  <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  Reto Diario • Gratis
                </span>
                <span className="text-xs font-extrabold text-cyan-300">+120 XP</span>
              </div>

              <h3 className="mt-3 font-display text-xl font-black text-white">
                {DAILY_CHALLENGE_MODULE.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {DAILY_CHALLENGE_MODULE.description}
              </p>

              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  {dailyDone ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-300">¡Completado hoy!</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5 text-amber-300" />
                      <span>4 retos variados • 3 min</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onStartModule(DAILY_CHALLENGE_MODULE)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-black text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-110 active:scale-95"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {dailyDone ? 'Volver a jugar' : 'Jugar ahora'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Difficulty Level Selector */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-black text-white">
              Ruta de Niveles de Dificultad
            </h2>
            <p className="text-sm text-slate-400">
              Elige tu nivel y domina cada ejercicio interactivo con 3 estrellas.
            </p>
          </div>
          {!progress.isPro && (
            <button
              type="button"
              onClick={() => onOpenUpgrade()}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-500/20 sm:self-auto"
            >
              <Crown className="h-3.5 w-3.5" />
              Desbloquear Niveles 3 y 4 con PRO
            </button>
          )}
        </div>

        {/* 4 Level Selector Pills */}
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
                    ? 'border-white/30 bg-white/[0.09] shadow-xl'
                    : 'border-white/8 bg-white/[0.03] hover:border-white/18 hover:bg-white/[0.06]'
                }`}
              >
                {isSelected && (
                  <div
                    className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${lvl.gradient}`}
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-lg bg-gradient-to-r px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 ${lvl.gradient}`}
                  >
                    {lvl.badge}
                  </span>
                  {isFullyPro && !progress.isPro ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                      <Crown className="h-3 w-3" /> PRO
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-slate-400">
                      {completedCount}/{modsInLvl.length}
                    </span>
                  )}
                </div>

                <div className="mt-2.5 font-display text-lg font-black text-white">
                  {lvl.name}
                </div>
                <div className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                  {lvl.tierLabel}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Level Header Strip */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/8 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: currentLevelMeta.accentColor,
                  boxShadow: `0 0 12px ${currentLevelMeta.accentColor}`,
                }}
              />
              <h3 className="font-display text-lg font-extrabold text-white">
                {currentLevelMeta.badge}: {currentLevelMeta.name} — {currentLevelMeta.tagline}
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              {currentLevelMeta.description}
            </p>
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
                className={`glass-card glass-card-hover group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-3xl p-6 text-left ${
                  locked ? 'border-amber-500/20' : ''
                }`}
              >
                {/* Subtle corner gradient */}
                <div
                  className={`pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-20 blur-2xl transition group-hover:opacity-35 bg-gradient-to-br ${currentLevelMeta.gradient}`}
                />

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${kindInfo.chipClass}`}
                    >
                      {kindInfo.icon}
                      {kindInfo.label}
                    </span>

                    {mod.isPro ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400/20 to-orange-500/20 px-2.5 py-1 text-[11px] font-black text-amber-300 ring-1 ring-amber-400/35">
                        {locked ? <Lock className="h-3 w-3" /> : <Crown className="h-3 w-3" />}
                        PRO
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
                        GRATIS
                      </span>
                    )}
                  </div>

                  <h4 className="mt-4 font-display text-xl font-black text-white group-hover:text-cyan-200">
                    {mod.title}
                  </h4>
                  <p className="text-xs font-semibold text-fuchsia-300/90">
                    {mod.subtitle}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {mod.description}
                  </p>
                </div>

                {/* Footer stats + Play CTA */}
                <div className="mt-6 flex items-center justify-between border-t border-white/8 pt-4">
                  <div className="flex items-center gap-3">
                    {/* Stars */}
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-4 w-4 ${
                            modProg && s <= modProg.stars
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-cyan-300">
                      +{mod.xpReward} XP
                    </span>
                    <span className="text-xs text-slate-500">
                      • {mod.questions.length} retos
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition ${
                      locked
                        ? 'bg-amber-400/15 text-amber-300 group-hover:bg-amber-400 group-hover:text-slate-950'
                        : 'bg-white/10 text-white group-hover:bg-gradient-to-r group-hover:from-cyan-400 group-hover:to-fuchsia-500 group-hover:text-slate-950'
                    }`}
                  >
                    {locked ? (
                      <>
                        <Lock className="h-3.5 w-3.5" /> Desbloquear
                      </>
                    ) : modProg?.completed ? (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" /> Mejorar
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" /> Practicar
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
