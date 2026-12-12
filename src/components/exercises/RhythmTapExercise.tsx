import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Drum, Play, RotateCcw, Volume2 } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { RhythmQuestion } from '../../types/music';

interface RhythmTapExerciseProps {
  question: RhythmQuestion;
  onResult: (isCorrect: boolean, explanation: string) => void;
  answered: boolean;
}

type Phase = 'ready' | 'demo' | 'countin' | 'playing' | 'finished';

interface HitFeedback {
  id: number;
  label: string;
  color: string;
}

export const RhythmTapExercise: React.FC<RhythmTapExerciseProps> = ({
  question,
  onResult,
  answered,
}) => {
  const [phase, setPhase] = useState<Phase>('ready');
  const [countInBeat, setCountInBeat] = useState<number>(0);
  const [playheadBeat, setPlayheadBeat] = useState<number>(-1);
  const [matchedBeats, setMatchedBeats] = useState<number[]>([]);
  const [userTapBeats, setUserTapBeats] = useState<number[]>([]);
  const [hitFeedback, setHitFeedback] = useState<HitFeedback | null>(null);
  const [padPulse, setPadPulse] = useState(false);
  const [accuracyResult, setAccuracyResult] = useState<number | null>(null);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const matchedSetRef = useRef<Set<number>>(new Set());
  const extraTapsRef = useRef<number>(0);
  const scheduledClicksRef = useRef<number[]>([]);

  const msPerBeat = 60000 / question.bpm;

  const stopAll = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    scheduledClicksRef.current.forEach((id) => window.clearTimeout(id));
    scheduledClicksRef.current = [];
  }, []);

  useEffect(() => {
    stopAll();
    setPhase('ready');
    setCountInBeat(0);
    setPlayheadBeat(-1);
    setMatchedBeats([]);
    setUserTapBeats([]);
    setHitFeedback(null);
    setAccuracyResult(null);
    matchedSetRef.current = new Set();
    extraTapsRef.current = 0;

    return () => stopAll();
  }, [question.id, stopAll]);

  const playDemo = () => {
    stopAll();
    setPhase('demo');
    const start = performance.now();

    // Schedule metronome + target snare/kick beats
    for (let b = 0; b < question.totalBeats; b++) {
      const id = window.setTimeout(() => {
        soundEngine.playDrum(b === 0 ? 'accent-click' : 'click');
      }, b * msPerBeat);
      scheduledClicksRef.current.push(id);
    }

    question.targetBeats.forEach((beat) => {
      const id = window.setTimeout(() => {
        soundEngine.playDrum(beat === 0 ? 'kick' : 'snare');
      }, beat * msPerBeat);
      scheduledClicksRef.current.push(id);
    });

    const totalMs = question.totalBeats * msPerBeat;
    const tick = (now: number) => {
      const elapsed = now - start;
      const currentBeat = elapsed / msPerBeat;
      if (currentBeat >= question.totalBeats) {
        setPlayheadBeat(-1);
        setPhase('ready');
        return;
      }
      setPlayheadBeat(currentBeat);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    const endTimer = window.setTimeout(() => {
      setPlayheadBeat(-1);
      setPhase('ready');
    }, totalMs + 120);
    scheduledClicksRef.current.push(endTimer);
  };

  const startRound = () => {
    if (answered) return;
    stopAll();
    matchedSetRef.current = new Set();
    extraTapsRef.current = 0;
    setMatchedBeats([]);
    setUserTapBeats([]);
    setHitFeedback(null);
    setAccuracyResult(null);
    setPhase('countin');

    // 4-beat count-in
    for (let c = 0; c < 4; c++) {
      const id = window.setTimeout(() => {
        setCountInBeat(c + 1);
        soundEngine.playDrum(c === 0 ? 'accent-click' : 'click');
      }, c * msPerBeat);
      scheduledClicksRef.current.push(id);
    }

    // Begin actual playing bar after 4 count-in beats
    const barStartTimer = window.setTimeout(() => {
      setPhase('playing');
      setCountInBeat(0);
      startTimeRef.current = performance.now();

      // Metronome clicks during the bar
      for (let b = 0; b < question.totalBeats; b++) {
        const cid = window.setTimeout(() => {
          soundEngine.playDrum(b === 0 ? 'accent-click' : 'click');
        }, b * msPerBeat);
        scheduledClicksRef.current.push(cid);
      }

      const tick = (now: number) => {
        const elapsed = now - startTimeRef.current;
        const currentBeat = elapsed / msPerBeat;
        if (currentBeat >= question.totalBeats + 0.35) {
          finishRound();
          return;
        }
        setPlayheadBeat(Math.min(question.totalBeats, currentBeat));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }, 4 * msPerBeat);

    scheduledClicksRef.current.push(barStartTimer);
  };

  const finishRound = () => {
    stopAll();
    setPhase('finished');
    setPlayheadBeat(-1);

    const hits = matchedSetRef.current.size;
    const totalTargets = question.targetBeats.length;
    const penalty = Math.min(hits, extraTapsRef.current * 0.35);
    const accuracy = Math.max(
      0,
      Math.min(100, Math.round(((hits - penalty) / totalTargets) * 100))
    );
    setAccuracyResult(accuracy);

    const passed = accuracy >= 65;
    if (passed) {
      soundEngine.playSuccess();
      onResult(true, question.explanation);
    } else {
      soundEngine.playError();
    }
  };

  const handlePadTap = useCallback(() => {
    setPadPulse(true);
    window.setTimeout(() => setPadPulse(false), 140);
    soundEngine.playDrum('snare');

    if (phase !== 'playing') return;

    const elapsedMs = performance.now() - startTimeRef.current;
    const tapBeat = elapsedMs / msPerBeat;
    setUserTapBeats((prev) => [...prev, Math.max(0, Math.min(question.totalBeats, tapBeat))]);

    // Find closest unmatched target beat
    let bestTarget: number | null = null;
    let bestDiffMs = Infinity;

    for (const target of question.targetBeats) {
      if (matchedSetRef.current.has(target)) continue;
      const diffMs = Math.abs(elapsedMs - target * msPerBeat);
      if (diffMs < bestDiffMs) {
        bestDiffMs = diffMs;
        bestTarget = target;
      }
    }

    if (bestTarget !== null && bestDiffMs <= 215) {
      matchedSetRef.current.add(bestTarget);
      setMatchedBeats(Array.from(matchedSetRef.current));
      const isPerfect = bestDiffMs <= 105;
      setHitFeedback({
        id: Date.now(),
        label: isPerfect ? '¡PERFECTO!' : '¡BIEN!',
        color: isPerfect ? 'text-emerald-300' : 'text-cyan-300',
      });
    } else {
      extraTapsRef.current += 1;
      setHitFeedback({
        id: Date.now(),
        label: 'FUERA DE PULSO',
        color: 'text-rose-400',
      });
    }
  }, [phase, msPerBeat, question.targetBeats, question.totalBeats]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !e.repeat) {
        if (phase === 'playing') {
          e.preventDefault();
          handlePadTap();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handlePadTap]);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
          <Drum className="h-3.5 w-3.5" />
          Ritmo en Vivo • {question.bpm} BPM
        </span>
        <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
          {question.title}
        </h2>
        <p className="mt-1 text-sm text-slate-300">{question.prompt}</p>
      </div>

      {/* Visual 4-Beat Timeline Track */}
      <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#0b0b1c]/95 p-5 shadow-inner">
        <div className="mb-3 flex items-center justify-between text-xs font-bold text-slate-400">
          <span>Compás 4/4</span>
          <span className="text-cyan-300">
            {phase === 'countin'
              ? `Prepárate... ${countInBeat}`
              : phase === 'playing'
              ? '¡AHORA! Golpea en los puntos brillantes'
              : phase === 'demo'
              ? 'Escuchando ejemplo...'
              : `${question.targetBeats.length} golpes objetivo`}
          </span>
        </div>

        {/* Beat Timeline */}
        <div className="relative h-24 w-full rounded-xl border border-white/8 bg-[#121229] px-4">
          {/* Grid lines for 4 beats + half beats */}
          {[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((b) => {
            const left = `${(b / question.totalBeats) * 100}%`;
            const isMain = Number.isInteger(b);
            return (
              <div
                key={b}
                style={{ left }}
                className={`absolute top-0 bottom-0 ${
                  isMain
                    ? 'w-[1.5px] bg-white/15'
                    : 'w-[1px] border-l border-dashed border-white/8'
                }`}
              >
                {isMain && (
                  <span className="absolute -bottom-5 -translate-x-1/2 text-[11px] font-bold text-slate-400">
                    {b + 1}
                  </span>
                )}
              </div>
            );
          })}

          {/* Target Beat Orbs */}
          {question.targetBeats.map((beat) => {
            const left = `${(beat / question.totalBeats) * 100}%`;
            const isMatched = matchedBeats.includes(beat);
            const isActiveNow =
              playheadBeat >= 0 && Math.abs(playheadBeat - beat) < 0.22;

            return (
              <div
                key={beat}
                style={{ left }}
                className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-100 ${
                  isActiveNow ? 'scale-125' : 'scale-100'
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-black shadow-lg transition-all ${
                    isMatched
                      ? 'border-emerald-300 bg-emerald-500 text-slate-950 shadow-emerald-500/60'
                      : isActiveNow
                      ? 'border-white bg-fuchsia-500 text-white shadow-fuchsia-500/75'
                      : 'border-cyan-400/70 bg-cyan-500/25 text-cyan-200 shadow-cyan-500/30'
                  }`}
                >
                  {isMatched ? '✓' : Number.isInteger(beat) ? beat + 1 : 'y'}
                </div>
              </div>
            );
          })}

          {/* User Tap Marks */}
          {userTapBeats.map((tb, idx) => (
            <div
              key={idx}
              style={{ left: `${(tb / question.totalBeats) * 100}%` }}
              className="absolute bottom-1.5 h-2 w-2 -translate-x-1/2 rounded-full bg-amber-300 shadow-[0_0_8px_#fbbf24]"
            />
          ))}

          {/* Moving Playhead */}
          {playheadBeat >= 0 && (
            <div
              style={{ left: `${(playheadBeat / question.totalBeats) * 100}%` }}
              className="pointer-events-none absolute top-0 bottom-0 z-10 w-1 -translate-x-1/2 rounded-full bg-gradient-to-b from-fuchsia-400 via-cyan-300 to-fuchsia-400 shadow-[0_0_16px_#22d3ee]"
            />
          )}
        </div>
        <div className="h-5" />
      </div>

      {/* Count-in or Feedback Banner */}
      <div className="flex h-9 items-center justify-center">
        {phase === 'countin' && (
          <div className="animate-pop-in font-display text-3xl font-black text-amber-400">
            {countInBeat}...
          </div>
        )}
        {phase === 'playing' && hitFeedback && (
          <div
            key={hitFeedback.id}
            className={`animate-pop-in font-display text-xl font-black tracking-wide ${hitFeedback.color}`}
          >
            {hitFeedback.label}
          </div>
        )}
        {phase === 'finished' && accuracyResult !== null && (
          <div
            className={`animate-pop-in rounded-full px-4 py-1 font-display text-base font-bold ${
              accuracyResult >= 65
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-rose-500/20 text-rose-300'
            }`}
          >
            Precisión rítmica: {accuracyResult}%{' '}
            {accuracyResult >= 90
              ? '🔥 ¡Groove perfecto!'
              : accuracyResult >= 65
              ? '✨ ¡Aprobado!'
              : '— ¡Inténtalo de nuevo!'}
          </div>
        )}
      </div>

      {/* Giant Tactile Neon Drum Pad + Action Buttons */}
      <div className="flex flex-col items-center gap-4">
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            handlePadTap();
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            handlePadTap();
          }}
          className={`relative flex h-32 w-56 select-none flex-col items-center justify-center rounded-3xl border-2 font-display transition-all ${
            phase === 'playing'
              ? 'border-fuchsia-400 bg-gradient-to-br from-fuchsia-600/80 via-purple-600/80 to-cyan-600/80 text-white shadow-[0_0_40px_rgba(236,72,153,0.45)] active:scale-95'
              : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
          } ${padPulse ? 'scale-95 brightness-125' : ''}`}
        >
          {padPulse && (
            <span className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-3xl border-2 border-cyan-300" />
          )}
          <Drum className="mb-1.5 h-8 w-8" />
          <span className="text-lg font-black tracking-wide">PAD RÍTMICO</span>
          <span className="text-[11px] font-medium opacity-80">
            Clic o barra ESPACIADORA
          </span>
        </button>

        {!answered && (
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={phase === 'playing' || phase === 'countin'}
              onClick={playDemo}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/15 px-4 py-2.5 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-45"
            >
              <Volume2 className="h-4 w-4" />
              Escuchar ejemplo
            </button>

            <button
              type="button"
              disabled={phase === 'playing' || phase === 'countin'}
              onClick={startRound}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-fuchsia-500 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-orange-500/30 transition hover:brightness-110 active:scale-95 disabled:opacity-45"
            >
              {phase === 'finished' ? (
                <>
                  <RotateCcw className="h-4 w-4" /> Reintentar ritmo
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" /> ¡Empezar cuenta atrás!
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
