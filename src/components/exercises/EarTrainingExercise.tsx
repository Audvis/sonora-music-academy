import React, { useCallback, useEffect, useState } from 'react';
import { HelpCircle, Lightbulb, Play, Volume2 } from 'lucide-react';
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
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
          {badgeLabel}
        </span>
        <h2 className="mt-2 font-display text-2xl font-medium text-[#F5F3EE] sm:text-3xl">
          {question.prompt}
        </h2>
      </div>

      {/* Acoustic Audio Visualizer */}
      <div className="flex w-full max-w-lg flex-col items-center gap-5 rounded-2xl border border-white/[0.08] bg-[#0D0D10] p-6 shadow-inner">
        <div className="flex h-20 items-end justify-center gap-1.5">
          {EQ_HEIGHTS.map((h, i) => (
            <div
              key={i}
              className={`w-2 rounded-full bg-gradient-to-t from-[#B58E4A] via-[#D6B370] to-[#F5F3EE] transition-all duration-300 ${
                isPlaying ? 'animate-eq opacity-95' : 'opacity-25'
              }`}
              style={{
                height: isPlaying ? `${h}%` : `${Math.max(16, h * 0.28)}%`,
                animationDelay: `${i * 0.06}s`,
              }}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => playAudio(false)}
            className="btn-ivory inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Volume2 className="h-4 w-4" />
            Escuchar de nuevo
          </button>

          <button
            type="button"
            onClick={() => playAudio(true)}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium"
          >
            <Play className="h-3.5 w-3.5 text-[#D6B370]" />
            {question.audioType === 'chord' ? 'Modo arpegiado' : 'Modo lento'}
          </button>

          {!answered && (
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium"
            >
              <HelpCircle className="h-4 w-4 text-[#D6B370]" />
              Pista
            </button>
          )}
        </div>
      </div>

      {showHint && !answered && (
        <div className="animate-pop-in flex max-w-lg items-center gap-2 rounded-xl border border-[#D6B370]/25 bg-[#D6B370]/[0.07] px-4 py-2.5 text-center text-sm text-[#E5C98E]">
          <Lightbulb className="h-4 w-4 shrink-0 text-[#D6B370]" />
          <span>{question.hint}</span>
        </div>
      )}

      {/* Answer Cards */}
      <div className="grid w-full max-w-xl grid-cols-1 gap-3 sm:grid-cols-2">
        {question.options.map((opt, idx) => {
          const isChosen = chosenId === opt.id;
          const isCorrectOption = opt.id === question.correctOptionId;

          let cardClass =
            'border-white/[0.08] bg-white/[0.025] hover:border-[#D6B370]/45 hover:bg-white/[0.05]';
          if (answered) {
            if (isCorrectOption) {
              cardClass = 'border-emerald-400/50 bg-emerald-500/12';
            } else if (isChosen && !isCorrectOption) {
              cardClass = 'border-rose-400/50 bg-rose-500/12 animate-shake';
            } else {
              cardClass = 'border-white/[0.05] bg-white/[0.015] opacity-40';
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              disabled={answered}
              onClick={() => handleSelect(opt.id)}
              className={`group flex items-center gap-3.5 rounded-2xl border p-4 text-left transition-all active:scale-[0.985] ${cardClass}`}
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] font-mono-num text-xs font-semibold text-[#E5C98E] transition group-hover:border-[#D6B370]/40 group-hover:bg-[#D6B370]/15">
                {String.fromCharCode(65 + idx)}
              </div>
              <div>
                <div className="font-display text-base font-medium text-[#F5F3EE]">
                  {opt.label}
                </div>
                {opt.sublabel && (
                  <div className="mt-0.5 text-xs text-zinc-400">{opt.sublabel}</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
