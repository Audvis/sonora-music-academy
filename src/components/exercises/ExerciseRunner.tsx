import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Flame,
  Heart,
  Infinity as InfinityIcon,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { ExerciseModule, UserProgress } from '../../types/music';
import { ConfettiBurst } from '../ConfettiBurst';
import { ChordBuilderExercise } from './ChordBuilderExercise';
import { EarTrainingExercise } from './EarTrainingExercise';
import { MelodyMemoryExercise } from './MelodyMemoryExercise';
import { RhythmTapExercise } from './RhythmTapExercise';
import { StaffNoteExercise } from './StaffNoteExercise';

interface ExerciseRunnerProps {
  module: ExerciseModule;
  progress: UserProgress;
  onExit: () => void;
  onLoseHeart: () => void;
  onComplete: (module: ExerciseModule, accuracy: number, bonusXp: number) => {
    stars: number;
    earnedXp: number;
  };
  onOpenUpgrade: (reason?: string) => void;
  onRefillHearts: () => void;
}

export const ExerciseRunner: React.FC<ExerciseRunnerProps> = ({
  module,
  progress,
  onExit,
  onLoseHeart,
  onComplete,
  onOpenUpgrade,
  onRefillHearts,
}) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [lastResult, setLastResult] = useState<{
    isCorrect: boolean;
    explanation: string;
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bonusXp, setBonusXp] = useState(0);
  const [finishedSummary, setFinishedSummary] = useState<{
    accuracy: number;
    stars: number;
    earnedXp: number;
  } | null>(null);

  const currentQuestion = module.questions[currentIdx];
  const progressPercent = ((currentIdx + (answered ? 1 : 0)) / module.questions.length) * 100;
  const outOfHearts = !progress.isPro && progress.hearts <= 0 && !finishedSummary && !answered;

  const handleQuestionResult = (isCorrect: boolean, explanation: string) => {
    setAnswered(true);
    setLastResult({ isCorrect, explanation });

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setCombo((prev) => {
        const nextCombo = prev + 1;
        if (nextCombo >= 2) {
          setBonusXp((bx) => bx + nextCombo * 5);
        }
        return nextCombo;
      });
    } else {
      setCombo(0);
      onLoseHeart();
    }
  };

  const handleNext = () => {
    soundEngine.clearScheduled();
    if (currentIdx + 1 < module.questions.length) {
      setCurrentIdx((i) => i + 1);
      setAnswered(false);
      setLastResult(null);
    } else {
      const accuracy = Math.round((correctCount / module.questions.length) * 100);
      const summary = onComplete(module, accuracy, bonusXp);
      soundEngine.playFanfare();
      setFinishedSummary({
        accuracy,
        stars: summary.stars,
        earnedXp: summary.earnedXp,
      });
    }
  };

  const handleRestart = () => {
    soundEngine.clearScheduled();
    setCurrentIdx(0);
    setAnswered(false);
    setLastResult(null);
    setCorrectCount(0);
    setCombo(0);
    setBonusXp(0);
    setFinishedSummary(null);
  };

  // Out of hearts screen (Free tier conversion moment)
  if (outOfHearts) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <div className="glass-card animate-pop-in flex flex-col items-center rounded-3xl p-8 text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
            <Heart className="h-10 w-10" />
          </div>
          <h2 className="font-display text-2xl font-black text-white">
            ¡Te quedaste sin vidas!
          </h2>
          <p className="mt-2 max-w-md text-sm text-slate-300">
            En el plan gratuito tienes 5 vidas por sesión. Pásate a{' '}
            <span className="font-bold text-amber-300">Sonora PRO</span> para disfrutar
            vidas ilimitadas, o recarga tus vidas ahora para seguir practicando.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onOpenUpgrade('Desbloquea vidas ilimitadas y practica sin pausas con Sonora PRO.')
              }
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-fuchsia-500 px-6 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-110"
            >
              <Crown className="h-4 w-4" />
              Vidas ilimitadas con PRO
            </button>
            <button
              type="button"
              onClick={onRefillHearts}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Heart className="h-4 w-4 text-rose-400" />
              Recargar 5 vidas (Gratis Demo)
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full pt-2 text-xs font-medium text-slate-400 hover:text-white"
            >
              Volver al mapa de niveles
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Completion Celebration Screen
  if (finishedSummary) {
    return (
      <div className="mx-auto max-w-2xl py-6">
        <ConfettiBurst active={true} />
        <div className="glass-card animate-pop-in relative overflow-hidden rounded-3xl p-8 text-center">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-fuchsia-500/25 blur-3xl" />

          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-fuchsia-500 text-slate-950 shadow-xl shadow-amber-500/30">
            <Trophy className="h-10 w-10" />
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            ¡Módulo Completado!
          </span>
          <h2 className="mt-2 font-display text-3xl font-black text-white">
            {module.title}
          </h2>

          {/* Stars */}
          <div className="my-5 flex items-center justify-center gap-3">
            {[1, 2, 3].map((starNum) => (
              <Star
                key={starNum}
                className={`h-12 w-12 transition-all duration-500 ${
                  starNum <= finishedSummary.stars
                    ? 'scale-110 fill-amber-400 text-amber-400 drop-shadow-[0_0_14px_rgba(251,191,36,0.75)]'
                    : 'text-slate-700'
                }`}
              />
            ))}
          </div>

          {/* Metrics Grid */}
          <div className="mx-auto grid max-w-md grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <div className="text-xs text-slate-400">Precisión</div>
              <div className="mt-1 font-display text-2xl font-black text-emerald-400">
                {finishedSummary.accuracy}%
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <div className="text-xs text-slate-400">XP Ganado</div>
              <div className="mt-1 font-display text-2xl font-black text-cyan-300">
                +{finishedSummary.earnedXp}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
              <div className="text-xs text-slate-400">Aciertos</div>
              <div className="mt-1 font-display text-2xl font-black text-fuchsia-300">
                {correctCount}/{module.questions.length}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" />
              Repetir ejercicio
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 px-7 py-3 text-sm font-black text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110"
            >
              Continuar aprendiendo
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* Top Exercise Bar */}
      <div className="mb-5 flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.clearScheduled();
            onExit();
          }}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
          title="Salir del ejercicio"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Animated Progress Bar */}
        <div className="flex-1">
          <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-400">
            <span className="truncate">{module.title}</span>
            <span>
              {currentIdx + 1} / {module.questions.length}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400 transition-all duration-500"
              style={{ width: `${Math.max(8, progressPercent)}%` }}
            />
          </div>
        </div>

        {/* Combo Indicator */}
        {combo >= 2 && (
          <div className="animate-pop-in hidden items-center gap-1 rounded-xl border border-orange-400/40 bg-orange-500/20 px-3 py-1.5 text-xs font-black text-orange-300 sm:inline-flex">
            <Flame className="h-4 w-4 fill-orange-400 text-orange-400" />
            x{combo}
          </div>
        )}

        {/* Hearts / Pro Infinity */}
        <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-bold">
          {progress.isPro ? (
            <>
              <InfinityIcon className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-black text-amber-300">PRO</span>
            </>
          ) : (
            <>
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
              <span className="text-rose-200">{progress.hearts}</span>
            </>
          )}
        </div>
      </div>

      {/* Main Exercise Arena Card */}
      <div className="glass-card rounded-3xl p-5 sm:p-8">
        {currentQuestion.kind === 'staff' && (
          <StaffNoteExercise
            question={currentQuestion}
            notation={progress.notation}
            onResult={handleQuestionResult}
            answered={answered}
          />
        )}

        {currentQuestion.kind === 'chord-builder' && (
          <ChordBuilderExercise
            question={currentQuestion}
            notation={progress.notation}
            onResult={handleQuestionResult}
            answered={answered}
          />
        )}

        {currentQuestion.kind === 'ear-training' && (
          <EarTrainingExercise
            question={currentQuestion}
            onResult={handleQuestionResult}
            answered={answered}
          />
        )}

        {currentQuestion.kind === 'melody-memory' && (
          <MelodyMemoryExercise
            question={currentQuestion}
            notation={progress.notation}
            onResult={handleQuestionResult}
            answered={answered}
          />
        )}

        {currentQuestion.kind === 'rhythm' && (
          <RhythmTapExercise
            question={currentQuestion}
            onResult={handleQuestionResult}
            answered={answered}
          />
        )}

        {/* Feedback Footer Banner */}
        {answered && lastResult && (
          <div
            className={`animate-pop-in mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center ${
              lastResult.isCorrect
                ? 'border-emerald-400/40 bg-emerald-500/15'
                : 'border-rose-400/40 bg-rose-500/15'
            }`}
          >
            <div className="flex items-start gap-3">
              {lastResult.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-rose-400" />
              )}
              <div>
                <div
                  className={`font-display text-base font-black ${
                    lastResult.isCorrect ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {lastResult.isCorrect
                    ? combo >= 2
                      ? `¡Brutal! Racha x${combo} (+${combo * 5} XP extra)`
                      : '¡Excelente oído y precisión!'
                    : '¡Buen intento! Aprende de esta nota:'}
                </div>
                <p className="mt-0.5 text-sm text-slate-200">
                  {lastResult.explanation}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-black shadow-lg transition hover:brightness-110 active:scale-95 ${
                lastResult.isCorrect
                  ? 'bg-emerald-400 text-slate-950'
                  : 'bg-white text-slate-950'
              }`}
            >
              {currentIdx + 1 < module.questions.length ? 'Siguiente' : 'Ver resultados'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
