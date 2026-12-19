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

    question.targetBeats.forEach((beat, idx) => {
      const durationBeats = question.beatDurations?.[idx] ?? 1;
      const id = window.setTimeout(() => {
        soundEngine.playDrum(beat === 0 ? 'kick' : 'snare');
        if (durationBeats >= 2) {
          soundEngine.playNote('C4', {
            duration: (durationBeats * msPerBeat) / 1000,
            volume: 0.24,
            instrument: 'rhodes',
          });
        }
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
        label: isPerfect ? 'PERFECTO' : 'BIEN',
        color: isPerfect ? 'text-emerald-400' : 'text-[#E5C98E]',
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
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
          <Drum className="h-3.5 w-3.5" />
          Ritmo en Vivo · {question.bpm} BPM
        </span>
        <h2 className="mt-2 font-display text-2xl font-medium text-[#F5F3EE] sm:text-3xl">
          {question.title}
        </h2>
        <p className="mt-1.5 text-sm text-zinc-400">{question.prompt}</p>
      </div>

      {/* Visual 4-Beat Timeline Track */}
      <div className="w-full max-w-xl rounded-2xl border border-white/[0.08] bg-[#0D0D10] p-5 shadow-inner">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-mono-num text-zinc-500">Compás 4/4</span>
          <span className="font-medium text-[#E5C98E]">
            {phase === 'countin'
              ? `Prepárate... ${countInBeat}`
              : phase === 'playing'
              ? 'Ahora — golpea en cada pulso marcado'
              : phase === 'demo'
              ? 'Escuchando ejemplo...'
              : `${question.targetBeats.length} ${
                  question.targetBeats.length === 1 ? 'golpe objetivo' : 'golpes objetivo'
                }`}
          </span>
        </div>

        {/* Beat Timeline */}
        <div className="relative h-24 w-full rounded-xl border border-white/[0.07] bg-[#131317] px-4">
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
                    ? 'w-[1px] bg-white/[0.12]'
                    : 'w-[1px] border-l border-dashed border-white/[0.06]'
                }`}
              >
                {isMain && (
                  <span className="absolute -bottom-5 -translate-x-1/2 font-mono-num text-[11px] text-zinc-500">
                    {b + 1}
                  </span>
                )}
              </div>
            );
          })}

          {/* Figure duration sustain tails (e.g. Redonda 4 beats, Blanca 2 beats) */}
          {question.beatDurations &&
            question.targetBeats.map((beat, idx) => {
              const dur = question.beatDurations?.[idx] ?? 0;
              if (dur < 1.5) return null;
              const leftPct = (beat / question.totalBeats) * 100;
              const widthPct = Math.min(
                100 - leftPct,
                (dur / question.totalBeats) * 100
              );
              const isMatched = matchedBeats.includes(beat);
              return (
                <div
                  key={`dur-${beat}`}
                  style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                  className={`pointer-events-none absolute top-1/2 h-3 -translate-y-1/2 rounded-full border transition-colors ${
                    isMatched
                      ? 'border-emerald-400/35 bg-emerald-400/18'
                      : 'border-[#D6B370]/30 bg-[#D6B370]/12'
                  }`}
                />
              );
            })}

          {/* Target Beat Nodes */}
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
                  isActiveNow ? 'scale-120' : 'scale-100'
                }`}
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-full border font-mono-num text-xs font-semibold transition-all ${
                    isMatched
                      ? 'border-emerald-300 bg-emerald-400 text-[#0B0B0D]'
                      : isActiveNow
                      ? 'border-[#F5F3EE] bg-[#D6B370] text-[#0B0B0D]'
                      : 'border-[#D6B370]/45 bg-[#D6B370]/12 text-[#E5C98E]'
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
              className="absolute bottom-1.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#F5F3EE]"
            />
          ))}

          {/* Moving Playhead */}
          {playheadBeat >= 0 && (
            <div
              style={{ left: `${(playheadBeat / question.totalBeats) * 100}%` }}
              className="pointer-events-none absolute top-0 bottom-0 z-10 w-[2px] -translate-x-1/2 rounded-full bg-[#E5C98E]"
            />
          )}
        </div>
        <div className="h-5" />
      </div>

      {/* Count-in or Feedback Banner */}
      <div className="flex h-9 items-center justify-center">
        {phase === 'countin' && (
          <div className="animate-pop-in font-mono-num text-3xl font-semibold text-[#E5C98E]">
            {countInBeat}
          </div>
        )}
        {phase === 'playing' && hitFeedback && (
          <div
            key={hitFeedback.id}
            className={`animate-pop-in font-mono-num text-sm font-semibold tracking-[0.18em] ${hitFeedback.color}`}
          >
            {hitFeedback.label}
          </div>
        )}
        {phase === 'finished' && accuracyResult !== null && (
          <div
            className={`animate-pop-in rounded-full border px-4 py-1 text-sm font-medium ${
              accuracyResult >= 65
                ? 'border-emerald-400/30 bg-emerald-500/12 text-emerald-300'
                : 'border-rose-400/30 bg-rose-500/12 text-rose-300'
            }`}
          >
            Precisión rítmica:{' '}
            <span className="font-mono-num font-semibold">{accuracyResult}%</span>{' '}
            {accuracyResult >= 90
              ? '— Pulso impecable'
              : accuracyResult >= 65
              ? '— Aprobado'
              : '— Inténtalo de nuevo'}
          </div>
        )}
      </div>

      {/* Tactile Studio Drum Pad + Action Buttons */}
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
          className={`relative flex h-32 w-56 select-none flex-col items-center justify-center rounded-2xl border transition-all ${
            phase === 'playing'
              ? 'border-[#D6B370]/60 bg-[#1B1915] text-[#F5F3EE] shadow-[0_14px_34px_-14px_rgba(214,179,112,0.4)] active:scale-95'
              : 'border-white/[0.1] bg-white/[0.03] text-zinc-300 hover:border-white/[0.18] hover:bg-white/[0.06]'
          } ${padPulse ? 'scale-95 bg-[#26221B]' : ''}`}
        >
          {padPulse && (
            <span className="animate-pulse-ring pointer-events-none absolute inset-0 rounded-2xl border border-[#D6B370]" />
          )}
          <Drum className="mb-2 h-7 w-7 text-[#D6B370]" />
          <span className="font-display text-lg font-medium tracking-tight">Pad Rítmico</span>
          <span className="mt-0.5 text-[11px] text-zinc-500">
            Clic o barra espaciadora
          </span>
        </button>

        {!answered && (
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={phase === 'playing' || phase === 'countin'}
              onClick={playDemo}
              className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium disabled:opacity-40"
            >
              <Volume2 className="h-4 w-4 text-[#D6B370]" />
              Escuchar ejemplo
            </button>

            <button
              type="button"
              disabled={phase === 'playing' || phase === 'countin'}
              onClick={startRound}
              className="btn-ivory inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-40"
            >
              {phase === 'finished' ? (
                <>
                  <RotateCcw className="h-4 w-4" /> Reintentar ritmo
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" /> Empezar cuenta atrás
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
