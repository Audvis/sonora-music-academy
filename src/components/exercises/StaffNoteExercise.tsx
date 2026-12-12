import React, { useEffect, useState } from 'react';
import { HelpCircle, Volume2 } from 'lucide-react';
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
    <div className="flex flex-col items-center gap-5">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
          Lectura en Pentagrama
        </span>
        <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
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
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
        >
          <Volume2 className="h-4 w-4" />
          Escuchar nota
        </button>

        {!answered && (
          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/10"
          >
            <HelpCircle className="h-4 w-4 text-amber-400" />
            {showHint ? 'Ocultar pista' : 'Ver pista'}
          </button>
        )}
      </div>

      {showHint && !answered && (
        <div className="animate-pop-in max-w-lg rounded-xl border border-amber-400/25 bg-amber-500/10 px-4 py-2.5 text-center text-sm text-amber-200">
          💡 {question.hint}
        </div>
      )}

      <div className="w-full pt-1">
        <p className="mb-2 text-center text-xs font-medium text-slate-400">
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
        <p className="text-xs font-medium text-slate-300">
          Tocaste <span className="font-bold text-rose-400">{getNoteLabel(selectedNote, notation, true)}</span> · La nota correcta era{' '}
          <span className="font-bold text-emerald-400">{getNoteLabel(question.targetNote, notation, true)}</span>
        </p>
      )}
    </div>
  );
};
