import React, { useEffect, useState } from 'react';
import { Check, HelpCircle, RotateCcw, Volume2 } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { getNoteLabel, NOTE_MAP } from '../../data/musicTheory';
import { ChordBuilderQuestion, NotationMode } from '../../types/music';
import { PianoKeyboard } from '../PianoKeyboard';

interface ChordBuilderExerciseProps {
  question: ChordBuilderQuestion;
  notation: NotationMode;
  onResult: (isCorrect: boolean, explanation: string) => void;
  answered: boolean;
}

export const ChordBuilderExercise: React.FC<ChordBuilderExerciseProps> = ({
  question,
  notation,
  onResult,
  answered,
}) => {
  const [selected, setSelected] = useState<string[]>([]);
  const [showHint, setShowHint] = useState(false);

  const maxTargetMidi = Math.max(
    ...question.targetNotes.map((n) => NOTE_MAP[n]?.midi ?? 60)
  );
  const endMidi = maxTargetMidi > 76 ? 84 : 76;

  useEffect(() => {
    setSelected([]);
    setShowHint(false);
  }, [question.id]);

  const handleToggleNote = (noteId: string) => {
    if (answered) return;
    setSelected((prev) => {
      if (prev.includes(noteId)) {
        return prev.filter((n) => n !== noteId);
      }
      if (prev.length >= question.targetNotes.length + 1) {
        return [...prev.slice(1), noteId];
      }
      return [...prev, noteId];
    });
  };

  const handleCheck = () => {
    if (answered || selected.length === 0) return;

    const targetSet = new Set(question.targetNotes);
    const selectedSet = new Set(selected);
    const isCorrect =
      targetSet.size === selectedSet.size &&
      question.targetNotes.every((n) => selectedSet.has(n));

    if (isCorrect) {
      soundEngine.playChord(question.targetNotes, { duration: 1.5 });
      window.setTimeout(() => soundEngine.playSuccess(), 450);
    } else {
      soundEngine.playError();
      window.setTimeout(
        () => soundEngine.playChord(question.targetNotes, { arpeggiate: true, duration: 1.2 }),
        420
      );
    }

    onResult(isCorrect, question.explanation);
  };

  const wrongNotes = answered
    ? selected.filter((n) => !question.targetNotes.includes(n))
    : [];

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-fuchsia-300">
          Constructor de Acordes
        </span>
        <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
          {question.prompt}
        </h2>
      </div>

      {/* Target Chord Card */}
      <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-fuchsia-500/25 bg-gradient-to-br from-fuchsia-500/15 via-purple-500/10 to-cyan-500/10 px-6 py-4">
        <div className="flex h-14 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-purple-600 font-display text-2xl font-black text-white shadow-lg shadow-fuchsia-500/30">
          {question.chordSymbol}
        </div>
        <div className="text-left">
          <div className="font-display text-lg font-bold text-white">
            {question.chordName}
          </div>
          <div className="text-xs text-slate-300">
            Selecciona <span className="font-bold text-fuchsia-300">{question.targetNotes.length} teclas</span> en el teclado
          </div>
        </div>
      </div>

      {/* Selected notes display */}
      <div className="flex min-h-[38px] flex-wrap items-center justify-center gap-2">
        {selected.length === 0 ? (
          <span className="text-xs text-slate-400">
            Haz clic en las teclas del piano para ir armando tu acorde...
          </span>
        ) : (
          selected
            .slice()
            .sort((a, b) => (NOTE_MAP[a]?.midi ?? 0) - (NOTE_MAP[b]?.midi ?? 0))
            .map((noteId) => (
              <button
                key={noteId}
                type="button"
                disabled={answered}
                onClick={() => handleToggleNote(noteId)}
                className="animate-pop-in inline-flex items-center gap-1.5 rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/20 px-3 py-1 text-sm font-bold text-fuchsia-200 transition hover:bg-fuchsia-500/30"
              >
                {getNoteLabel(noteId, notation, true)}
                {!answered && <span className="text-xs opacity-60">×</span>}
              </button>
            ))
        )}
      </div>

      <PianoKeyboard
        notation={notation}
        startMidi={60}
        endMidi={endMidi}
        onNotePress={handleToggleNote}
        selectedNotes={answered ? [] : selected}
        correctNotes={answered ? question.targetNotes : []}
        wrongNotes={wrongNotes}
        disabled={answered}
        compact
      />

      {showHint && !answered && (
        <div className="animate-pop-in max-w-lg rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-center text-sm text-amber-200">
          💡 {question.hint}
        </div>
      )}

      {/* Action Controls */}
      {!answered && (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={selected.length === 0}
            onClick={() => soundEngine.playChord(selected, { duration: 1.2 })}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-3.5 py-2.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-40"
          >
            <Volume2 className="h-4 w-4" />
            Probar acorde
          </button>

          <button
            type="button"
            disabled={selected.length === 0}
            onClick={() => setSelected([])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
            Limpiar
          </button>

          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10"
          >
            <HelpCircle className="h-4 w-4 text-amber-400" />
            Pista
          </button>

          <button
            type="button"
            disabled={selected.length === 0}
            onClick={handleCheck}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-fuchsia-500/30 transition hover:brightness-110 active:scale-95 disabled:opacity-40"
          >
            <Check className="h-4 w-4" />
            Comprobar acorde
          </button>
        </div>
      )}
    </div>
  );
};
