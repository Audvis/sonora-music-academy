import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, EyeOff, HelpCircle, Music, Volume2 } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { getNoteLabel, NOTE_MAP } from '../../data/musicTheory';
import { MelodyMemoryQuestion, NotationMode } from '../../types/music';
import { MelodyStaff } from '../MusicalStaff';
import { PianoKeyboard } from '../PianoKeyboard';

const MAX_ATTEMPTS = 3;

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
  const [clickedStaffIndex, setClickedStaffIndex] = useState<number>(-1);
  const [userInput, setUserInput] = useState<string[]>([]);
  const [wrongNote, setWrongNote] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [attemptFeedback, setAttemptFeedback] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [solved, setSolved] = useState(false);

  const wrongTimeoutRef = useRef<number | null>(null);
  const staffClickTimeoutRef = useRef<number | null>(null);

  const attemptsLeft = Math.max(0, MAX_ATTEMPTS - attemptsUsed);
  const maxMidi = Math.max(...question.sequence.map((n) => NOTE_MAP[n]?.midi ?? 60));
  const endMidi = maxMidi > 76 ? 84 : 76;

  const clearTimers = useCallback(() => {
    if (wrongTimeoutRef.current !== null) {
      window.clearTimeout(wrongTimeoutRef.current);
      wrongTimeoutRef.current = null;
    }
    if (staffClickTimeoutRef.current !== null) {
      window.clearTimeout(staffClickTimeoutRef.current);
      staffClickTimeoutRef.current = null;
    }
  }, []);

  const playDemo = useCallback(
    (revealKeys = false) => {
      soundEngine.clearScheduled();
      setIsListeningDemo(true);
      setDemoIndex(-1);
      setClickedStaffIndex(-1);
      setActiveDemoNote(null);

      soundEngine.playSequence(
        question.sequence,
        question.tempoMs,
        (noteId, idx) => {
          setDemoIndex(idx);
          if (question.showVisualCue || revealKeys) {
            setActiveDemoNote(noteId);
          }
        },
        () => {
          setIsListeningDemo(false);
          setActiveDemoNote(null);
          setDemoIndex(-1);
        }
      );
    },
    [question]
  );

  useEffect(() => {
    clearTimers();
    setUserInput([]);
    setWrongNote(null);
    setShowHint(false);
    setAttemptsUsed(0);
    setAttemptFeedback(null);
    setSolved(false);
    setClickedStaffIndex(-1);

    const t = window.setTimeout(() => playDemo(false), 360);
    return () => {
      window.clearTimeout(t);
      clearTimers();
      soundEngine.clearScheduled();
    };
  }, [question.id, playDemo, clearTimers]);

  const handleNotePress = (noteId: string) => {
    if (answered || isListeningDemo) return;

    if (wrongTimeoutRef.current !== null) {
      window.clearTimeout(wrongTimeoutRef.current);
      wrongTimeoutRef.current = null;
    }

    const expectedNote = question.sequence[userInput.length];

    if (noteId === expectedNote) {
      const nextInput = [...userInput, noteId];
      setUserInput(nextInput);
      setWrongNote(null);
      setAttemptFeedback(null);

      if (nextInput.length === question.sequence.length) {
        setSolved(true);
        window.setTimeout(() => soundEngine.playSuccess(), 220);
        onResult(true, question.explanation);
      }
    } else {
      const nextAttemptsUsed = attemptsUsed + 1;
      const remaining = MAX_ATTEMPTS - nextAttemptsUsed;

      setAttemptsUsed(nextAttemptsUsed);
      setWrongNote(noteId);
      setShakeKey((k) => k + 1);
      window.setTimeout(() => soundEngine.playError(), 140);

      if (remaining <= 0) {
        setSolved(false);
        setAttemptFeedback(null);
        onResult(false, question.explanation);
      } else {
        setUserInput([]);
        setAttemptFeedback(
          `Nota incorrecta (${getNoteLabel(noteId, notation)}). ${
            remaining === 1
              ? '¡Te queda 1 oportunidad!'
              : `Te quedan ${remaining} oportunidades.`
          } Vuelve a intentar la secuencia.`
        );
        wrongTimeoutRef.current = window.setTimeout(() => {
          setWrongNote(null);
          wrongTimeoutRef.current = null;
        }, 850);
      }
    }
  };

  const handleStaffNoteClick = (noteId: string, idx: number) => {
    soundEngine.clearScheduled();
    setIsListeningDemo(false);
    setDemoIndex(-1);
    setActiveDemoNote(null);
    setClickedStaffIndex(idx);
    soundEngine.playNote(noteId, { duration: 0.9 });

    if (staffClickTimeoutRef.current !== null) {
      window.clearTimeout(staffClickTimeoutRef.current);
    }
    staffClickTimeoutRef.current = window.setTimeout(() => {
      setClickedStaffIndex(-1);
      staffClickTimeoutRef.current = null;
    }, 650);
  };

  const activeStaffIndex = isListeningDemo ? demoIndex : clickedStaffIndex;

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

        {/* Attempts counter (3 opportunities) */}
        <div
          key={shakeKey}
          className={`mt-3 inline-flex items-center gap-2.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
            answered && solved
              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
              : attemptsLeft === 0
              ? 'border-rose-400/35 bg-rose-500/15 text-rose-300'
              : attemptsLeft === 1
              ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
              : 'border-white/10 bg-white/5 text-slate-200'
          } ${shakeKey > 0 && !solved ? 'animate-shake' : ''}`}
        >
          <span>Oportunidades:</span>
          <span className="flex items-center gap-1.5" aria-hidden="true">
            {Array.from({ length: MAX_ATTEMPTS }, (_, idx) => {
              const isRemaining = idx < attemptsLeft;
              return (
                <span
                  key={idx}
                  className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                    isRemaining
                      ? answered && solved
                        ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]'
                        : attemptsLeft === 1
                        ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.85)]'
                        : 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.85)]'
                      : 'bg-rose-500/35 ring-1 ring-rose-400/50'
                  }`}
                />
              );
            })}
          </span>
          <span className="tabular-nums">
            {attemptsLeft}/{MAX_ATTEMPTS}
          </span>
        </div>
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

      {/* Post-resolution Musical Staff (shown on success OR after all 3 attempts are used) */}
      {answered && (
        <div className="w-full space-y-1.5">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-300">
            <Music className="h-3.5 w-3.5 text-cyan-400" />
            <span>
              {solved
                ? 'Así se escribe esta melodía en el pentagrama:'
                : 'Se agotaron las 3 oportunidades — mira las notas de la melodía en el pentagrama:'}
            </span>
          </div>
          <MelodyStaff
            notes={question.sequence}
            notation={notation}
            status={solved ? 'correct' : 'wrong'}
            activeIndex={activeStaffIndex}
            title={solved ? 'Pentagrama • ¡Acertaste!' : 'Pentagrama • Melodía del ejercicio'}
            onReplay={() => playDemo(true)}
            onNoteClick={handleStaffNoteClick}
          />
        </div>
      )}

      {/* Attempt warning banner (attempts 1 & 2 failed) */}
      {attemptFeedback && !answered && (
        <div className="animate-pop-in flex max-w-lg items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-center text-sm font-medium text-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{attemptFeedback}</span>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => playDemo(answered)}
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
            ? solved
              ? '¡Secuencia completada! Puedes volver a escucharla en el pentagrama.'
              : 'Sin oportunidades restantes. Escucha la melodía o revisa el pentagrama.'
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

