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
  barColor: string;
  tip: string;
}[] = [
  {
    id: 'reading',
    label: 'Lectura Musical',
    barColor: '#E5E0D5',
    tip: 'Practica pentagrama y Modo Blitz para subir velocidad.',
  },
  {
    id: 'ear',
    label: 'Oído Musical',
    barColor: '#6BB896',
    tip: 'Entrena intervalos, escalas y ecos melódicos sin pistas.',
  },
  {
    id: 'rhythm',
    label: 'Ritmo y Pulso',
    barColor: '#C89D7C',
    tip: 'Clava patrones sincopados con el Pad Rítmico.',
  },
  {
    id: 'harmony',
    label: 'Armonía y Acordes',
    barColor: '#D6B370',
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
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D6B370]/35 bg-[#151412] text-[#D6B370]">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-2xl font-medium text-[#F5F3EE] sm:text-3xl">
                  {rank.name}
                </h1>
                {progress.isPro ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#D6B370]/35 bg-[#D6B370]/12 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E5C98E]">
                    <Crown className="h-3 w-3" /> Sonora Pro
                  </span>
                ) : (
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[11px] font-medium text-zinc-400">
                    Plan Gratuito
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-zinc-400">
                {completedModulesCount} de {EXERCISE_MODULES.length} lecciones y exámenes completados ·{' '}
                {progress.unlockedAchievements.length} logros desbloqueados
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3 text-center">
              <Zap className="mx-auto h-3.5 w-3.5 text-[#D6B370]" />
              <div className="mt-1.5 font-mono-num text-xl font-semibold text-[#F5F3EE]">
                {progress.xp}
              </div>
              <div className="text-[11px] text-zinc-500">XP Total</div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3 text-center">
              <Flame className="mx-auto h-3.5 w-3.5 text-[#D6B370]" />
              <div className="mt-1.5 font-mono-num text-xl font-semibold text-[#F5F3EE]">
                {progress.streak}d
              </div>
              <div className="text-[11px] text-zinc-500">Racha</div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3 text-center">
              <Star className="mx-auto h-3.5 w-3.5 text-[#D6B370]" />
              <div className="mt-1.5 font-mono-num text-xl font-semibold text-[#F5F3EE]">
                {totalStars}/{maxStars}
              </div>
              <div className="text-[11px] text-zinc-500">Estrellas</div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-3 text-center">
              <Trophy className="mx-auto h-3.5 w-3.5 text-[#D6B370]" />
              <div className="mt-1.5 font-mono-num text-xl font-semibold text-[#F5F3EE]">
                {progress.blitzHighScore}
              </div>
              <div className="text-[11px] text-zinc-500">Récord Blitz</div>
            </div>
          </div>
        </div>
      </div>

      {/* Skills Mastery & Pro Coaching */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[#F5F3EE]">
            <BarChart3 className="h-4 w-4 text-[#D6B370]" />
            Dominio de Habilidades Musicales
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            Cada ejercicio fortalece tus cuatro pilares como músico.
          </p>

          <div className="mt-6 space-y-5">
            {SKILL_META.map((sk) => {
              const val = progress.skills[sk.id];
              return (
                <div key={sk.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#F5F3EE]">{sk.label}</span>
                    <span className="font-mono-num text-xs font-medium text-zinc-300">
                      {val}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.max(4, val)}%`,
                        backgroundColor: sk.barColor,
                      }}
                    />
                  </div>
                  <p className="text-xs text-zinc-500">{sk.tip}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pro Advanced Analytics Panel */}
        <div className="glass-card relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[#F5F3EE]">
                <Sparkles className="h-4 w-4 text-[#D6B370]" />
                Diagnóstico Inteligente
              </h2>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#D6B370]">
                <Crown className="h-3 w-3" /> Pro
              </span>
            </div>

            {progress.isPro ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-[#D6B370]/25 bg-[#141311] p-4">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D6B370]">
                    Próximo Foco Recomendado
                  </div>
                  <div className="mt-1 font-display text-lg font-medium text-[#F5F3EE]">
                    Potencia tu {weakestSkill.label}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {weakestSkill.tip} Completar 2 módulos esta semana puede subir tu dominio en +25%.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                    <div className="text-xs text-zinc-500">Sesiones Perfectas</div>
                    <div className="mt-1 font-mono-num text-2xl font-semibold text-[#E5C98E]">
                      {progress.perfectExercises}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                    <div className="text-xs text-zinc-500">Ejercicios Totales</div>
                    <div className="mt-1 font-mono-num text-2xl font-semibold text-[#F5F3EE]">
                      {progress.totalExercisesCompleted}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative mt-5">
                <div className="pointer-events-none select-none space-y-3 opacity-25 blur-[2px]">
                  <div className="rounded-2xl bg-white/10 p-4">
                    <div className="h-4 w-32 rounded bg-white/30" />
                    <div className="mt-2 h-3 w-full rounded bg-white/20" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="h-20 rounded-2xl bg-white/10" />
                    <div className="h-20 rounded-2xl bg-white/10" />
                  </div>
                </div>

                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-[#D6B370]/25 bg-[#0E0E11]/90 p-5 text-center backdrop-blur-sm">
                  <Lock className="mb-2 h-6 w-6 text-[#D6B370]" />
                  <div className="font-display text-lg font-medium text-[#F5F3EE]">
                    Analíticas Avanzadas PRO
                  </div>
                  <p className="mt-1 text-xs text-zinc-400">
                    Recibe recomendaciones personalizadas según tu oído, precisión y ritmo.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenUpgrade('Desbloquea el Diagnóstico Inteligente y todos los niveles con Sonora PRO.')
                    }
                    className="btn-champagne mt-4 rounded-full px-4 py-2 text-xs font-semibold"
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
        <h2 className="flex items-center gap-2 font-display text-xl font-medium text-[#F5F3EE]">
          <Award className="h-4 w-4 text-[#D6B370]" />
          Medallas y Logros
        </h2>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`flex items-start gap-3.5 rounded-2xl border p-4 transition ${
                  unlocked
                    ? 'border-[#D6B370]/30 bg-[#161513]'
                    : 'border-white/[0.06] bg-white/[0.015] opacity-55'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
                    unlocked ? 'border border-[#D6B370]/30 bg-[#D6B370]/12' : 'bg-white/[0.04] grayscale'
                  }`}
                >
                  {ach.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-medium text-[#F5F3EE]">
                      {ach.title}
                    </span>
                    {unlocked && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                        Obtenido
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-zinc-400">{ach.description}</p>
                  <div className="mt-1.5 font-mono-num text-[11px] font-medium text-[#D6B370]">
                    +{ach.xpBonus} XP
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Demo Sandbox Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-4">
        <div className="text-xs text-zinc-400">
          <strong className="font-medium text-zinc-200">Controles de prueba:</strong> cambia entre plan
          Gratuito y PRO en cualquier momento para explorar todas las funciones.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {progress.isPro ? (
            <button
              type="button"
              onClick={onDowngradeToFree}
              className="btn-ghost rounded-full px-4 py-1.5 text-xs font-medium"
            >
              Volver a Plan Gratuito
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenUpgrade()}
              className="rounded-full border border-[#D6B370]/35 bg-[#D6B370]/12 px-4 py-1.5 text-xs font-semibold text-[#E5C98E] transition hover:bg-[#D6B370]/20"
            >
              Probar Sonora PRO
            </button>
          )}

          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-4 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3 w-3" />
            Reiniciar progreso
          </button>
        </div>
      </div>
    </div>
  );
};
