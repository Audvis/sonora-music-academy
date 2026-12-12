import React from 'react';
import {
  Award,
  BarChart3,
  Crown,
  Flame,
  Lock,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS, EXERCISE_MODULES } from '../data/curriculum';
import { getRankForXp } from '../data/musicTheory';
import { SkillCategory, UserProgress } from '../types/music';

interface ProgressViewProps {
  progress: UserProgress;
  onOpenUpgrade: (reason?: string) => void;
  onDowngradeToFree: () => void;
  onResetProgress: () => void;
}

const SKILL_META: {
  id: SkillCategory;
  label: string;
  gradient: string;
  tip: string;
}[] = [
  {
    id: 'reading',
    label: 'Lectura Musical',
    gradient: 'from-cyan-400 to-blue-500',
    tip: 'Practica pentagrama y Modo Blitz para subir velocidad.',
  },
  {
    id: 'ear',
    label: 'Oído Musical',
    gradient: 'from-emerald-400 to-teal-500',
    tip: 'Entrena intervalos, escalas y ecos melódicos sin pistas.',
  },
  {
    id: 'rhythm',
    label: 'Ritmo y Pulso',
    gradient: 'from-amber-400 to-orange-500',
    tip: 'Clava patrones sincopados con el Pad Rítmico.',
  },
  {
    id: 'harmony',
    label: 'Armonía y Acordes',
    gradient: 'from-fuchsia-500 to-purple-600',
    tip: 'Construye tríadas, séptimas y analiza progresiones.',
  },
];

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onOpenUpgrade,
  onDowngradeToFree,
  onResetProgress,
}) => {
  const rank = getRankForXp(progress.xp);
  const completedModulesCount = Object.values(progress.completedModules).filter(
    (m) => m.completed
  ).length;
  const totalStars = Object.values(progress.completedModules).reduce(
    (sum, m) => sum + m.stars,
    0
  );
  const maxStars = EXERCISE_MODULES.length * 3;

  const weakestSkill = [...SKILL_META].sort(
    (a, b) => progress.skills[a.id] - progress.skills[b.id]
  )[0];

  return (
    <div className="space-y-6">
      {/* Profile & Key Stats */}
      <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-fuchsia-500/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl font-black text-slate-950 shadow-xl ${rank.badgeColor}`}
            >
              🎵
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-black text-white">
                  {rank.name}
                </h1>
                {progress.isPro ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-300 to-orange-400 px-2.5 py-0.5 text-xs font-black text-slate-950">
                    <Crown className="h-3.5 w-3.5" /> SONORA PRO
                  </span>
                ) : (
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-bold text-slate-300">
                    Plan Gratuito
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-300">
                {completedModulesCount} de {EXERCISE_MODULES.length} módulos completados •{' '}
                {progress.unlockedAchievements.length} logros desbloqueados
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3 text-center">
              <Zap className="mx-auto h-4 w-4 text-cyan-400" />
              <div className="mt-1 font-display text-xl font-black text-white">
                {progress.xp}
              </div>
              <div className="text-[11px] text-slate-400">XP Total</div>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3 text-center">
              <Flame className="mx-auto h-4 w-4 text-orange-400" />
              <div className="mt-1 font-display text-xl font-black text-white">
                {progress.streak}d
              </div>
              <div className="text-[11px] text-slate-400">Racha</div>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3 text-center">
              <Star className="mx-auto h-4 w-4 text-amber-400" />
              <div className="mt-1 font-display text-xl font-black text-white">
                {totalStars}/{maxStars}
              </div>
              <div className="text-[11px] text-slate-400">Estrellas</div>
            </div>
            <div className="rounded-2xl border border-white/8 bg-white/[0.04] px-4 py-3 text-center">
              <Trophy className="mx-auto h-4 w-4 text-fuchsia-400" />
              <div className="mt-1 font-display text-xl font-black text-white">
                {progress.blitzHighScore}
              </div>
              <div className="text-[11px] text-slate-400">Récord Blitz</div>
            </div>
          </div>
        </div>
      </div>

      {/* Skills Mastery & Pro Coaching */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            Dominio de Habilidades Musicales
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Cada ejercicio fortalece tus 4 pilares como músico.
          </p>

          <div className="mt-5 space-y-4">
            {SKILL_META.map((sk) => {
              const val = progress.skills[sk.id];
              return (
                <div key={sk.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-white">{sk.label}</span>
                    <span className="font-display font-black text-cyan-300">{val}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r transition-all duration-700 ${sk.gradient}`}
                      style={{ width: `${Math.max(4, val)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">{sk.tip}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pro Advanced Analytics Panel */}
        <div className="glass-card relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
                <Sparkles className="h-5 w-5 text-amber-400" />
                Diagnóstico Inteligente
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-black text-amber-300">
                <Crown className="h-3 w-3" /> PRO
              </span>
            </div>

            {progress.isPro ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4">
                  <div className="text-xs font-bold uppercase text-emerald-300">
                    Próximo Foco Recomendado
                  </div>
                  <div className="mt-1 font-display text-lg font-black text-white">
                    Potencia tu {weakestSkill.label}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {weakestSkill.tip} Completar 2 módulos esta semana puede subir tu dominio en +25%.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                    <div className="text-xs text-slate-400">Sesiones Perfectas</div>
                    <div className="mt-1 font-display text-2xl font-black text-amber-300">
                      {progress.perfectExercises}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                    <div className="text-xs text-slate-400">Ejercicios Totales</div>
                    <div className="mt-1 font-display text-2xl font-black text-fuchsia-300">
                      {progress.totalExercisesCompleted}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative mt-4">
                <div className="pointer-events-none select-none space-y-3 opacity-30 blur-[3px]">
                  <div className="rounded-2xl bg-white/10 p-4">
                    <div className="h-4 w-32 rounded bg-white/30" />
                    <div className="mt-2 h-3 w-full rounded bg-white/20" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-20 rounded-2xl bg-white/10" />
                    <div className="h-20 rounded-2xl bg-white/10" />
                  </div>
                </div>

                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-amber-400/30 bg-[#0d0d1f]/80 p-5 text-center backdrop-blur-sm">
                  <Lock className="mb-2 h-7 w-7 text-amber-400" />
                  <div className="font-display text-base font-black text-white">
                    Analíticas Avanzadas PRO
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Recibe recomendaciones personalizadas según tu oído, precisión y ritmo.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenUpgrade('Desbloquea el Diagnóstico Inteligente y todos los niveles con Sonora PRO.')
                    }
                    className="mt-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-black text-slate-950"
                  >
                    Activar Sonora PRO
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Achievements Showcase */}
      <div className="glass-card rounded-3xl p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-white">
          <Award className="h-5 w-5 text-fuchsia-400" />
          Medallas y Logros
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`flex items-start gap-3.5 rounded-2xl border p-4 transition ${
                  unlocked
                    ? 'border-fuchsia-400/35 bg-gradient-to-br from-fuchsia-500/12 to-cyan-500/10'
                    : 'border-white/6 bg-white/[0.02] opacity-55'
                }`}
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${
                    unlocked ? 'bg-white/12 shadow-lg' : 'bg-white/5 grayscale'
                  }`}
                >
                  {ach.icon}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-sm font-black text-white">
                      {ach.title}
                    </span>
                    {unlocked && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        ¡Obtenido!
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">{ach.description}</p>
                  <div className="mt-1 text-[11px] font-bold text-cyan-300">
                    +{ach.xpBonus} XP
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Demo Sandbox Controls (for easily testing Free vs Pro) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-white/[0.02] px-5 py-4">
        <div className="text-xs text-slate-400">
          <strong className="text-slate-200">Controles de prueba:</strong> cambia entre plan
          Gratuito y PRO en cualquier momento para explorar todas las funciones.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {progress.isPro ? (
            <button
              type="button"
              onClick={onDowngradeToFree}
              className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-white/10"
            >
              Volver a Plan Gratuito (Demo)
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenUpgrade()}
              className="rounded-xl bg-amber-400/20 px-3.5 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-400/30"
            >
              Probar Sonora PRO
            </button>
          )}

          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reiniciar progreso
          </button>
        </div>
      </div>
    </div>
  );
};
