import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Crown,
  Flame,
  GraduationCap,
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
import { TheoryLessonView } from './TheoryLessonView';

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

type RunnerStage = 'theory' | 'exam-intro' | 'practice' | 'review-theory';

export const ExerciseRunner: React.FC<ExerciseRunnerProps> = ({
  module,
  progress,
  onExit,
  onLoseHeart,
  onComplete,
  onOpenUpgrade,
  onRefillHearts,
}) => {
  const hasTheory = Boolean(module.theory && module.theory.length > 0);
  const initialStage: RunnerStage = module.isExam
    ? 'exam-intro'
    : hasTheory
    ? 'theory'
    : 'practice';

  const [stage, setStage] = useState<RunnerStage>(initialStage);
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
    passedExam: boolean;
  } | null>(null);

  const currentQuestion = module.questions[currentIdx];
  const passThreshold = module.passThreshold ?? 75;
  const progressPercent =
    stage === 'theory' || stage === 'exam-intro'
      ? 6
      : ((currentIdx + (answered ? 1 : 0)) / module.questions.length) * 100;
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
      const passedExam = !module.isExam || accuracy >= passThreshold;
      const summary = onComplete(module, accuracy, bonusXp);
      if (passedExam) {
        soundEngine.playFanfare();
      } else {
        soundEngine.playError();
      }
      setFinishedSummary({
        accuracy,
        stars: summary.stars,
        earnedXp: summary.earnedXp,
        passedExam,
      });
    }
  };

  const handleRestart = (startWithTheory = false) => {
    soundEngine.clearScheduled();
    setStage(startWithTheory && hasTheory ? 'theory' : 'practice');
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
        <div className="glass-card animate-pop-in flex flex-col items-center rounded-3xl p-8 text-center sm:p-10">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-500/10 text-rose-400">
            <Heart className="h-7 w-7" />
          </div>
          <h2 className="font-display text-3xl font-medium text-[#F5F3EE]">
            Te quedaste sin vidas
          </h2>
          <p className="mt-2.5 max-w-md text-sm leading-relaxed text-zinc-400">
            En el plan gratuito cuentas con 5 vidas por sesión. Activa{' '}
            <span className="font-medium text-[#E5C98E]">Sonora PRO</span> para practicar
            sin límites, o recarga tus vidas ahora para continuar.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                onOpenUpgrade('Desbloquea vidas ilimitadas y practica sin pausas con Sonora PRO.')
              }
              className="btn-champagne inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
            >
              <Crown className="h-4 w-4" />
              Vidas ilimitadas con PRO
            </button>
            <button
              type="button"
              onClick={onRefillHearts}
              className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
            >
              <Heart className="h-4 w-4 text-rose-400" />
              Recargar 5 vidas
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full pt-2 text-xs font-medium text-zinc-500 transition hover:text-zinc-200"
            >
              Volver al plan de estudios
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Completion Celebration Screen
  if (finishedSummary) {
    const isFailedExam = Boolean(module.isExam && !finishedSummary.passedExam);
    return (
      <div className="mx-auto max-w-2xl py-6">
        <ConfettiBurst active={!isFailedExam} />
        <div className="glass-card animate-pop-in relative overflow-hidden rounded-3xl p-8 text-center sm:p-10">
          <div
            className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border ${
              isFailedExam
                ? 'border-rose-400/30 bg-rose-500/10 text-rose-400'
                : 'border-[#D6B370]/35 bg-[#D6B370]/12 text-[#E5C98E]'
            }`}
          >
            {module.isExam ? (
              <GraduationCap className="h-7 w-7" />
            ) : (
              <Trophy className="h-7 w-7" />
            )}
          </div>

          <p
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] ${
              isFailedExam ? 'text-rose-400' : 'text-[#D6B370]'
            }`}
          >
            {module.isExam ? (
              <>
                <Award className="h-3.5 w-3.5" />
                {isFailedExam
                  ? `Necesitas ${passThreshold}% para aprobar`
                  : 'Examen de módulo aprobado'}
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                Lección completada
              </>
            )}
          </p>
          <h2 className="mt-2 font-display text-3xl font-medium text-[#F5F3EE] sm:text-4xl">
            {module.title}
          </h2>

          {/* Stars */}
          <div className="my-6 flex items-center justify-center gap-3">
            {[1, 2, 3].map((starNum) => (
              <Star
                key={starNum}
                className={`h-10 w-10 transition-all duration-500 ${
                  !isFailedExam && starNum <= finishedSummary.stars
                    ? 'scale-105 fill-[#D6B370] text-[#D6B370]'
                    : 'text-zinc-800'
                }`}
              />
            ))}
          </div>

          {/* Metrics Grid */}
          <div className="mx-auto grid max-w-md grid-cols-3 gap-3">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Precisión
              </div>
              <div
                className={`mt-1 font-mono-num text-2xl font-semibold ${
                  isFailedExam ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {finishedSummary.accuracy}%
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                XP Ganado
              </div>
              <div className="mt-1 font-mono-num text-2xl font-semibold text-[#E5C98E]">
                +{finishedSummary.earnedXp}
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Aciertos
              </div>
              <div className="mt-1 font-mono-num text-2xl font-semibold text-[#F5F3EE]">
                {correctCount}/{module.questions.length}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => handleRestart(false)}
              className="btn-ghost inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium"
            >
              <RotateCcw className="h-4 w-4" />
              {module.isExam ? 'Reintentar examen' : 'Repetir ejercicios'}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="btn-ivory inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
            >
              Continuar plan de estudios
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
      <div className="mb-6 flex items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            soundEngine.clearScheduled();
            onExit();
          }}
          className="btn-ghost flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
          title="Salir de la lección"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Progress Bar */}
        <div className="flex-1">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="truncate font-medium text-zinc-300">
              {module.chapterBadge ? `${module.chapterBadge} · ` : ''}
              {module.title}
            </span>
            <span className="shrink-0 font-mono-num text-zinc-500">
              {stage === 'theory' || stage === 'review-theory'
                ? 'Teoría'
                : stage === 'exam-intro'
                ? 'Examen'
                : `${currentIdx + 1} / ${module.questions.length}`}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full bg-[#D6B370] transition-all duration-500"
              style={{ width: `${Math.max(8, progressPercent)}%` }}
            />
          </div>
        </div>

        {/* Review Theory shortcut while in practice */}
        {stage === 'practice' && hasTheory && (
          <button
            type="button"
            onClick={() => {
              soundEngine.clearScheduled();
              setStage('review-theory');
            }}
            className="btn-ghost inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
            title="Repasar teoría de este capítulo"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#D6B370]" />
            <span className="hidden sm:inline">Teoría</span>
          </button>
        )}

        {/* Combo Indicator */}
        {stage === 'practice' && combo >= 2 && (
          <div className="animate-pop-in hidden items-center gap-1 rounded-full border border-[#D6B370]/35 bg-[#D6B370]/12 px-3 py-1 font-mono-num text-xs font-semibold text-[#E5C98E] sm:inline-flex">
            <Flame className="h-3.5 w-3.5 text-[#D6B370]" />
            x{combo}
          </div>
        )}

        {/* Hearts / Pro Infinity */}
        <div className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium">
          {progress.isPro ? (
            <>
              <InfinityIcon className="h-3.5 w-3.5 text-[#D6B370]" />
              <span className="font-semibold text-[#E5C98E]">PRO</span>
            </>
          ) : (
            <>
              <Heart className="h-3.5 w-3.5 fill-rose-400/80 text-rose-400" />
              <span className="font-mono-num text-zinc-200">{progress.hearts}</span>
            </>
          )}
        </div>
      </div>

      {/* Main Arena Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-9">
        {/* Stage: Theory (before practice or quick review) */}
        {(stage === 'theory' || stage === 'review-theory') && module.theory && (
          <TheoryLessonView
            lessonTitle={module.title}
            chapterBadge={module.chapterBadge}
            slides={module.theory}
            notation={progress.notation}
            questionCount={module.questions.length}
            isReviewMode={stage === 'review-theory'}
            onStartPractice={() => setStage('practice')}
          />
        )}

        {/* Stage: Exam Briefing */}
        {stage === 'exam-intro' && (
          <div className="animate-pop-in mx-auto flex max-w-xl flex-col items-center py-4 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D6B370]/35 bg-[#D6B370]/12 text-[#E5C98E]">
              <GraduationCap className="h-8 w-8" />
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
              {module.chapterBadge ?? 'Examen del Módulo'}
            </span>
            <h2 className="mt-2 font-display text-3xl font-medium text-[#F5F3EE] sm:text-4xl">
              {module.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              {module.description}
            </p>

            <div className="mt-6 grid w-full grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Retos
                </div>
                <div className="mt-1 font-mono-num text-xl font-semibold text-[#F5F3EE]">
                  {module.questions.length}
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Aprobación
                </div>
                <div className="mt-1 font-mono-num text-xl font-semibold text-[#E5C98E]">
                  ≥ {passThreshold}%
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Recompensa
                </div>
                <div className="mt-1 font-mono-num text-xl font-semibold text-emerald-400">
                  +{module.xpReward} XP
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onExit}
                className="btn-ghost rounded-full px-5 py-2.5 text-sm font-medium"
              >
                Repasar capítulos
              </button>
              <button
                type="button"
                onClick={() => setStage('practice')}
                className="btn-champagne inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-sm font-semibold"
              >
                Comenzar examen
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Stage: Practice / Exam Questions */}
        {stage === 'practice' && (
          <>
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
            className={`animate-pop-in mt-7 flex flex-col items-start justify-between gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:px-5 ${
              lastResult.isCorrect
                ? 'border-emerald-400/25 bg-emerald-500/[0.08]'
                : 'border-rose-400/25 bg-rose-500/[0.08]'
            }`}
          >
            <div className="flex items-start gap-3">
              {lastResult.isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              )}
              <div>
                <div
                  className={`font-display text-lg font-medium ${
                    lastResult.isCorrect ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {lastResult.isCorrect
                    ? combo >= 2
                      ? `Excelente — Racha x${combo} (+${combo * 5} XP extra)`
                      : 'Excelente oído y precisión'
                    : 'Buen intento — observa el detalle'}
                </div>
                <p className="mt-0.5 text-sm text-zinc-300">
                  {lastResult.explanation}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="btn-ivory inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              {currentIdx + 1 < module.questions.length ? 'Siguiente' : 'Ver resultados'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
          </>
        )}
      </div>
    </div>
  );
};
