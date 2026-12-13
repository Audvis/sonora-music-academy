import React, { useEffect, useState } from 'react';
import { Check, HelpCircle, Lightbulb, RotateCcw, Volume2 } from 'lucide-react';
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
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
          Constructor de Acordes
        </span>
        <h2 className="mt-2 font-display text-2xl font-medium text-[#F5F3EE] sm:text-3xl">
          {question.prompt}
        </h2>
      </div>

      {/* Target Chord Card */}
      <div className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-[#D6B370]/25 bg-[#141311] px-6 py-4">
        <div className="flex h-14 min-w-[60px] items-center justify-center rounded-xl border border-[#D6B370]/35 bg-[#D6B370]/12 px-3 font-display text-2xl font-medium text-[#E5C98E]">
          {question.chordSymbol}
        </div>
        <div className="text-left">
          <div className="font-display text-xl font-medium text-[#F5F3EE]">
            {question.chordName}
          </div>
          <div className="text-xs text-zinc-400">
            Selecciona{' '}
            <span className="font-semibold text-[#E5C98E]">
              {question.targetNotes.length} teclas
            </span>{' '}
            en el piano
          </div>
        </div>
      </div>

      {/* Selected notes display */}
      <div className="flex min-h-[38px] flex-wrap items-center justify-center gap-2">
        {selected.length === 0 ? (
          <span className="text-xs text-zinc-500">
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
                className="animate-pop-in inline-flex items-center gap-1.5 rounded-full border border-[#D6B370]/35 bg-[#D6B370]/12 px-3.5 py-1 font-mono-num text-xs font-semibold text-[#E5C98E] transition hover:bg-[#D6B370]/20"
              >
                {getNoteLabel(noteId, notation, true)}
                {!answered && <span className="opacity-60">×</span>}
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
        <div className="animate-pop-in flex max-w-lg items-center gap-2 rounded-xl border border-[#D6B370]/25 bg-[#D6B370]/[0.07] px-4 py-2.5 text-center text-sm text-[#E5C98E]">
          <Lightbulb className="h-4 w-4 shrink-0 text-[#D6B370]" />
          <span>{question.hint}</span>
        </div>
      )}

      {/* Action Controls */}
      {!answered && (
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={selected.length === 0}
            onClick={() => soundEngine.playChord(selected, { duration: 1.2 })}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium disabled:opacity-40"
          >
            <Volume2 className="h-4 w-4 text-[#D6B370]" />
            Probar acorde
          </button>

          <button
            type="button"
            disabled={selected.length === 0}
            onClick={() => setSelected([])}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
            Limpiar
          </button>

          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium"
          >
            <HelpCircle className="h-4 w-4 text-[#D6B370]" />
            Pista
          </button>

          <button
            type="button"
            disabled={selected.length === 0}
            onClick={handleCheck}
            className="btn-ivory inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-40"
          >
            <Check className="h-4 w-4" />
            Comprobar acorde
          </button>
        </div>
      )}
    </div>
  );
};
