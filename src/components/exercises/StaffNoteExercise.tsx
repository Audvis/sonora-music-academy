import React, { useEffect, useState } from 'react';
import { HelpCircle, Lightbulb, Volume2 } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { getNoteLabel, NOTE_MAP } from '../../data/musicTheory';
import { NotationMode, StaffQuestion } from '../../types/music';
import { MusicalStaff } from '../MusicalStaff';
import { PianoKeyboard } from '../PianoKeyboard';

interface StaffNoteExerciseProps {
  question: StaffQuestion;
  notation: NotationMode;
  onResult: (isCorrect: boolean, explanation: string) => void;
  answered: boolean;
}

export const StaffNoteExercise: React.FC<StaffNoteExerciseProps> = ({
  question,
  notation,
  onResult,
  answered,
}) => {
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);

  const targetMidi = NOTE_MAP[question.targetNote]?.midi ?? 60;
  const endMidi = targetMidi > 76 ? 84 : 76;

  useEffect(() => {
    setSelectedNote(null);
    setStatus('idle');
    setShowHint(false);
    const t = window.setTimeout(() => {
      soundEngine.playNote(question.targetNote, { duration: 1.0 });
    }, 260);
    return () => window.clearTimeout(t);
  }, [question.id, question.targetNote]);

  const handleNotePress = (noteId: string) => {
    if (answered) return;
    setSelectedNote(noteId);

    const isCorrect = noteId === question.targetNote;
    setStatus(isCorrect ? 'correct' : 'wrong');

    if (isCorrect) {
      window.setTimeout(() => soundEngine.playSuccess(), 180);
    } else {
      window.setTimeout(() => soundEngine.playError(), 180);
    }

    onResult(isCorrect, question.explanation);
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
          Lectura en Pentagrama
        </span>
        <h2 className="mt-2 font-display text-2xl font-medium text-[#F5F3EE] sm:text-3xl">
          {question.prompt}
        </h2>
      </div>

      <MusicalStaff
        noteId={question.targetNote}
        notation={notation}
        showLabel={answered}
        status={status}
        onReplay={() => soundEngine.playNote(question.targetNote, { duration: 1.0 })}
      />

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => soundEngine.playNote(question.targetNote, { duration: 1.0 })}
          className="btn-ivory inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          <Volume2 className="h-4 w-4" />
          Escuchar nota
        </button>

        {!answered && (
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium"
          >
            <HelpCircle className="h-4 w-4 text-[#D6B370]" />
            {showHint ? 'Ocultar pista' : 'Ver pista'}
          </button>
        )}
      </div>

      {showHint && !answered && (
        <div className="animate-pop-in flex max-w-lg items-center gap-2 rounded-xl border border-[#D6B370]/25 bg-[#D6B370]/[0.07] px-4 py-2.5 text-center text-sm text-[#E5C98E]">
          <Lightbulb className="h-4 w-4 shrink-0 text-[#D6B370]" />
          <span>{question.hint}</span>
        </div>
      )}

      <div className="w-full pt-1">
        <p className="mb-2.5 text-center text-xs text-zinc-500">
          Toca la tecla correcta en el piano (o usa tu teclado: A–K)
        </p>
        <PianoKeyboard
          notation={notation}
          startMidi={60}
          endMidi={endMidi}
          onNotePress={handleNotePress}
          correctNotes={answered ? [question.targetNote] : []}
          wrongNotes={
            answered && selectedNote && selectedNote !== question.targetNote
              ? [selectedNote]
              : []
          }
          disabled={answered}
          compact
        />
      </div>

      {answered && selectedNote && selectedNote !== question.targetNote && (
        <p className="text-xs text-zinc-400">
          Tocaste{' '}
          <span className="font-mono-num font-semibold text-rose-400">
            {getNoteLabel(selectedNote, notation, true)}
          </span>{' '}
          · La nota correcta era{' '}
          <span className="font-mono-num font-semibold text-emerald-400">
            {getNoteLabel(question.targetNote, notation, true)}
          </span>
        </p>
      )}
    </div>
  );
};
