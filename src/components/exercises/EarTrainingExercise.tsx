import React, { useCallback, useEffect, useState } from 'react';
import { HelpCircle, Play, Sparkles, Volume2 } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { EarTrainingQuestion } from '../../types/music';

interface EarTrainingExerciseProps {
  question: EarTrainingQuestion;
  onResult: (isCorrect: boolean, explanation: string) => void;
  answered: boolean;
}

const EQ_HEIGHTS = [35, 65, 90, 50, 80, 100, 60, 85, 45, 95, 70, 55, 88, 62, 78, 42];

export const EarTrainingExercise: React.FC<EarTrainingExerciseProps> = ({
  question,
  onResult,
  answered,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const playAudio = useCallback(
    (slowMode = false) => {
      soundEngine.clearScheduled();
      setIsPlaying(true);

      if (question.audioType === 'progression') {
        const chords = question.notes as string[][];
        const ms = slowMode ? 1150 : 880;
        soundEngine.playProgression(chords, ms);
        window.setTimeout(() => setIsPlaying(false), chords.length * ms + 250);
      } else if (question.audioType === 'chord') {
        const notes = question.notes as string[];
        soundEngine.playChord(notes, {
          arpeggiate: slowMode,
          stepDelay: 0.24,
          duration: 1.45,
        });
        window.setTimeout(() => setIsPlaying(false), slowMode ? 1400 : 1100);
      } else if (question.audioType === 'interval') {
        const notes = question.notes as string[];
        const step = slowMode ? 650 : 460;
        soundEngine.playSequence(notes, step, undefined, () => setIsPlaying(false));
      } else {
        // scale
        const notes = question.notes as string[];
        const step = slowMode ? 390 : 270;
        soundEngine.playSequence(notes, step, undefined, () => setIsPlaying(false));
      }
    },
    [question]
  );

  useEffect(() => {
    setChosenId(null);
    setShowHint(false);
    const t = window.setTimeout(() => playAudio(false), 320);
    return () => {
      window.clearTimeout(t);
      soundEngine.clearScheduled();
    };
  }, [question.id, playAudio]);

  const handleSelect = (optionId: string) => {
    if (answered) return;
    setChosenId(optionId);
    const isCorrect = optionId === question.correctOptionId;
    if (isCorrect) {
      soundEngine.playSuccess();
    } else {
      soundEngine.playError();
    }
    onResult(isCorrect, question.explanation);
  };

  const badgeLabel =
    question.audioType === 'progression'
      ? 'Progresión Armónica'
      : question.audioType === 'scale'
      ? 'Detective de Escalas'
      : question.audioType === 'interval'
      ? 'Entrenador de Intervalos'
      : 'Oído Musical';

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" />
          {badgeLabel}
        </span>
        <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
          {question.prompt}
        </h2>
      </div>

      {/* Live Neon Audio Visualizer */}
      <div className="flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl border border-white/10 bg-[#0b0b1c]/90 p-5 shadow-inner">
        <div className="flex h-20 items-end justify-center gap-1.5">
          {EQ_HEIGHTS.map((h, i) => (
            <div
              key={i}
              className={`w-2.5 rounded-full bg-gradient-to-t from-fuchsia-500 via-cyan-400 to-emerald-300 transition-all duration-300 ${
                isPlaying ? 'animate-eq opacity-100' : 'opacity-35'
              }`}
              style={{
                height: isPlaying ? `${h}%` : `${Math.max(18, h * 0.3)}%`,
                animationDelay: `${i * 0.06}s`,
              }}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => playAudio(false)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:brightness-110 active:scale-95"
          >
            <Volume2 className="h-4 w-4" />
            Escuchar de nuevo
          </button>

          <button
            type="button"
            onClick={() => playAudio(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
          >
            <Play className="h-3.5 w-3.5 text-fuchsia-400" />
            {question.audioType === 'chord' ? 'Modo arpegiado' : 'Modo lento'}
          </button>

          {!answered && (
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10"
            >
              <HelpCircle className="h-4 w-4 text-amber-400" />
              Pista
            </button>
          )}
        </div>
      </div>

      {showHint && !answered && (
        <div className="animate-pop-in max-w-lg rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-center text-sm text-amber-200">
          💡 {question.hint}
        </div>
      )}

      {/* Answer Cards */}
      <div
        className={`grid w-full max-w-xl gap-3 ${
          question.options.length === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {question.options.map((opt, idx) => {
          const isChosen = chosenId === opt.id;
          const isCorrectOption = opt.id === question.correctOptionId;

          let cardClass =
            'border-white/10 bg-white/[0.04] hover:border-cyan-400/45 hover:bg-white/[0.08]';
          if (answered) {
            if (isCorrectOption) {
              cardClass =
                'border-emerald-400 bg-emerald-500/20 shadow-[0_0_24px_rgba(52,211,153,0.28)]';
            } else if (isChosen && !isCorrectOption) {
              cardClass = 'border-rose-400 bg-rose-500/20 animate-shake';
            } else {
              cardClass = 'border-white/5 bg-white/[0.02] opacity-45';
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={answered}
              onClick={() => handleSelect(opt.id)}
              className={`group flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${cardClass}`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 font-display text-sm font-black text-cyan-300 group-hover:bg-cyan-500/25">
                {String.fromCharCode(65 + idx)}
              </div>
              <div>
                <div className="font-display text-base font-bold text-white">
                  {opt.label}
                </div>
                {opt.sublabel && (
                  <div className="text-xs text-slate-400">{opt.sublabel}</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
