import React, { useCallback, useEffect, useState } from 'react';
import { EyeOff, HelpCircle, Volume2 } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { getNoteLabel, NOTE_MAP } from '../../data/musicTheory';
import { MelodyMemoryQuestion, NotationMode } from '../../types/music';
import { PianoKeyboard } from '../PianoKeyboard';

interface MelodyMemoryExerciseProps {
  question: MelodyMemoryQuestion;
  notation: NotationMode;
  onResult: (isCorrect: boolean, explanation: string) => void;
  answered: boolean;
}

export const MelodyMemoryExercise: React.FC<MelodyMemoryExerciseProps> = ({
  question,
  notation,
  onResult,
  answered,
}) => {
  const [isListeningDemo, setIsListeningDemo] = useState(false);
  const [activeDemoNote, setActiveDemoNote] = useState<string | null>(null);
  const [demoIndex, setDemoIndex] = useState<number>(-1);
  const [userInput, setUserInput] = useState<string[]>([]);
  const [wrongNote, setWrongNote] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const maxMidi = Math.max(...question.sequence.map((n) => NOTE_MAP[n]?.midi ?? 60));
  const endMidi = maxMidi > 76 ? 84 : 76;

  const playDemo = useCallback(() => {
    soundEngine.clearScheduled();
    setIsListeningDemo(true);
    setDemoIndex(-1);
    setActiveDemoNote(null);

    soundEngine.playSequence(
      question.sequence,
      question.tempoMs,
      (noteId, idx) => {
        setDemoIndex(idx);
        if (question.showVisualCue) {
          setActiveDemoNote(noteId);
        }
      },
      () => {
        setIsListeningDemo(false);
        setActiveDemoNote(null);
        setDemoIndex(-1);
      }
    );
  }, [question]);

  useEffect(() => {
    setUserInput([]);
    setWrongNote(null);
    setShowHint(false);
    const t = window.setTimeout(() => playDemo(), 360);
    return () => {
      window.clearTimeout(t);
      soundEngine.clearScheduled();
    };
  }, [question.id, playDemo]);

  const handleNotePress = (noteId: string) => {
    if (answered || isListeningDemo) return;
    const expectedNote = question.sequence[userInput.length];

    if (noteId === expectedNote) {
      const nextInput = [...userInput, noteId];
      setUserInput(nextInput);
      setWrongNote(null);

      if (nextInput.length === question.sequence.length) {
        window.setTimeout(() => soundEngine.playSuccess(), 220);
        onResult(true, question.explanation);
      }
    } else {
      setWrongNote(noteId);
      window.setTimeout(() => soundEngine.playError(), 140);
      onResult(false, question.explanation);
    }
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="text-center">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
            question.showVisualCue
              ? 'bg-violet-500/20 text-violet-300'
              : 'bg-amber-500/20 text-amber-300'
          }`}
        >
          {!question.showVisualCue && <EyeOff className="h-3.5 w-3.5" />}
          {question.showVisualCue ? 'Eco Melódico • Simón Dice' : 'Modo Oído Puro • Sin Pistas Visuales'}
        </span>
        <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
          {question.prompt}
        </h2>
      </div>

      {/* Melody Sequence Slots */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        {question.sequence.map((noteId, idx) => {
          const isDemoActive = isListeningDemo && demoIndex === idx;
          const isPlayed = idx < userInput.length;
          const isCurrentTarget = !isListeningDemo && !answered && idx === userInput.length;

          return (
            <div
              key={`${question.id}-${idx}`}
              className={`flex h-12 min-w-[54px] items-center justify-center rounded-xl border px-3 font-display text-sm font-bold transition-all duration-200 ${
                isDemoActive
                  ? 'scale-110 border-cyan-400 bg-cyan-500/30 text-white shadow-[0_0_20px_rgba(34,211,238,0.65)]'
                  : isPlayed
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                  : answered
                  ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                  : isCurrentTarget
                  ? 'border-fuchsia-400/70 bg-fuchsia-500/15 text-fuchsia-200 ring-2 ring-fuchsia-500/30'
                  : 'border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              {isPlayed || answered
                ? getNoteLabel(noteId, notation)
                : idx === 0 && !question.showVisualCue
                ? getNoteLabel(noteId, notation)
                : `♪ ${idx + 1}`}
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={playDemo}
          disabled={isListeningDemo}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-500/25 transition hover:brightness-110 disabled:opacity-60"
        >
          <Volume2 className="h-4 w-4" />
          {isListeningDemo ? 'Escuchando melodía...' : 'Repetir melodía'}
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

      {showHint && !answered && (
        <div className="animate-pop-in max-w-lg rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-center text-sm text-amber-200">
          💡 {question.hint}
        </div>
      )}

      <div className="w-full">
        <p className="mb-2 text-center text-xs font-medium text-slate-400">
          {isListeningDemo
            ? 'Escucha atentamente la secuencia...'
            : answered
            ? 'Secuencia completada'
            : `Tu turno: toca la nota ${userInput.length + 1} de ${question.sequence.length}`}
        </p>
        <PianoKeyboard
          notation={notation}
          startMidi={60}
          endMidi={endMidi}
          onNotePress={handleNotePress}
          highlightedNote={activeDemoNote}
          correctNotes={answered ? question.sequence : userInput.slice(-1)}
          wrongNotes={wrongNote ? [wrongNote] : []}
          disabled={answered || isListeningDemo}
          compact
        />
      </div>
    </div>
  );
};
