import React, { useCallback, useEffect, useState } from 'react';
import { Crown, Flame, Lock, Play, RotateCcw, Timer, Trophy, Zap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { getNoteLabel } from '../data/musicTheory';
import { UserProgress } from '../types/music';
import { ConfettiBurst } from './ConfettiBurst';
import { MusicalStaff } from './MusicalStaff';
import { PianoKeyboard } from './PianoKeyboard';

interface SpeedBlitzViewProps {
  progress: UserProgress;
  onRecordScore: (score: number) => void;
  onOpenUpgrade: (reason?: string) => void;
}

const FREE_BLITZ_NOTES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
const PRO_BLITZ_NOTES = [
  'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4', 'C5', 'D5', 'E5',
];

const ROUND_DURATION = 45;

export const SpeedBlitzView: React.FC<SpeedBlitzViewProps> = ({
  progress,
  onRecordScore,
  onOpenUpgrade,
}) => {
  const [mode, setMode] = useState<'standard' | 'pro'>('standard');
  const [state, setState] = useState<'idle' | 'playing' | 'finished'>('idle');
  const [timeLeft, setTimeLeft] = useState(ROUND_DURATION);
  const [targetNote, setTargetNote] = useState('C4');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [flashStatus, setFlashStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const pickNextNote = useCallback(
    (previous?: string) => {
      const pool = mode === 'pro' ? PRO_BLITZ_NOTES : FREE_BLITZ_NOTES;
      let next = pool[Math.floor(Math.random() * pool.length)];
      if (next === previous) {
        next = pool[(pool.indexOf(next) + 2) % pool.length];
      }
      setTargetNote(next);
      soundEngine.playNote(next, { duration: 0.7 });
    },
    [mode]
  );

  const startBlitz = () => {
    if (mode === 'pro' && !progress.isPro) {
      onOpenUpgrade(
        'El Modo Blitz PRO incluye sostenidos, notas agudas y multiplicadores de puntuación x5.'
      );
      return;
    }
    setState('playing');
    setTimeLeft(ROUND_DURATION);
    setScore(0);
    setCombo(0);
    setHits(0);
    setMisses(0);
    setFlashStatus('idle');
    pickNextNote();
  };

  useEffect(() => {
    if (state !== 'playing') return;
    if (timeLeft <= 0) {
      setState('finished');
      soundEngine.playFanfare();
      onRecordScore(score);
      return;
    }
    const t = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [state, timeLeft, score, onRecordScore]);

  const handleNotePress = (noteId: string) => {
    if (state !== 'playing') return;

    if (noteId === targetNote) {
      const nextCombo = combo + 1;
      const multiplier = Math.min(mode === 'pro' ? 5 : 3, 1 + Math.floor(nextCombo / 3));
      setCombo(nextCombo);
      setHits((h) => h + 1);
      setScore((s) => s + (mode === 'pro' ? 60 : 40) * multiplier);
      setFlashStatus('correct');
      window.setTimeout(() => {
        setFlashStatus('idle');
        pickNextNote(targetNote);
      }, 210);
    } else {
      setCombo(0);
      setMisses((m) => m + 1);
      setFlashStatus('wrong');
      soundEngine.playError();
      window.setTimeout(() => setFlashStatus('idle'), 260);
    }
  };

  const multiplier = Math.min(mode === 'pro' ? 5 : 3, 1 + Math.floor(combo / 3));

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <ConfettiBurst active={state === 'finished' && score >= 300} />

      <div className="glass-card rounded-3xl p-7 sm:p-10">
        {state === 'idle' && (
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
              <Zap className="h-3.5 w-3.5" />
              Lectura Contrareloj · 45 Segundos
            </span>
            <h1 className="mt-2 font-display text-3xl font-medium text-[#F5F3EE] sm:text-4xl">
              Modo Blitz Contrareloj
            </h1>
            <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-zinc-400">
              Lee el pentagrama con agilidad y toca la tecla correcta antes de que se
              agote el reloj. Encadena aciertos para multiplicar tu puntuación.
            </p>

            {/* Personal Record */}
            <div className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#D6B370]/25 bg-[#141311] px-5 py-2">
              <Trophy className="h-4 w-4 text-[#D6B370]" />
              <span className="text-xs text-zinc-400">
                Récord personal:{' '}
                <strong className="font-mono-num text-sm font-semibold text-[#E5C98E]">
                  {progress.blitzHighScore} pts
                </strong>
              </span>
            </div>

            {/* Difficulty Mode Switcher */}
            <div className="mt-7 grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode('standard')}
                className={`rounded-2xl border p-4 text-left transition ${
                  mode === 'standard'
                    ? 'border-[#D6B370]/50 bg-[#1B1915]'
                    : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-medium text-[#F5F3EE]">
                    Clásico
                  </span>
                  <span className="text-[11px] font-medium text-zinc-500">Abierto</span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Notas naturales (Do4–Do5) · Multiplicador hasta x3
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('pro')}
                className={`rounded-2xl border p-4 text-left transition ${
                  mode === 'pro'
                    ? 'border-[#D6B370]/50 bg-[#1B1915]'
                    : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-medium text-[#F5F3EE]">
                    Turbo Maestro
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#D6B370]">
                    {progress.isPro ? <Crown className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    Pro
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  Incluye sostenidos (#) y registro agudo · Combo x5
                </p>
              </button>
            </div>

            <button
              type="button"
              onClick={startBlitz}
              className="btn-ivory mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold"
            >
              <Play className="h-4 w-4 fill-current" />
              {mode === 'pro' && !progress.isPro ? 'Desbloquear Turbo PRO' : 'Iniciar Blitz 45s'}
            </button>
          </div>
        )}

        {state === 'playing' && (
          <div className="space-y-6">
            {/* Live HUD */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-2">
                <Timer
                  className={`h-4 w-4 ${
                    timeLeft <= 10 ? 'animate-pulse text-rose-400' : 'text-[#D6B370]'
                  }`}
                />
                <span
                  className={`font-mono-num text-xl font-semibold ${
                    timeLeft <= 10 ? 'text-rose-400' : 'text-[#F5F3EE]'
                  }`}
                >
                  {timeLeft}s
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5 rounded-full border border-[#D6B370]/30 bg-[#D6B370]/10 px-3.5 py-2">
                  <Flame className="h-3.5 w-3.5 text-[#D6B370]" />
                  <span className="font-mono-num text-sm font-semibold text-[#E5C98E]">
                    x{multiplier}
                  </span>
                </div>

                <div className="rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-1.5 text-right">
                  <span className="mr-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Puntos
                  </span>
                  <span className="font-mono-num text-lg font-semibold text-[#F5F3EE]">
                    {score}
                  </span>
                </div>
              </div>
            </div>

            {/* Countdown Progress Bar */}
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className={`h-full rounded-full transition-all duration-1000 linear ${
                  timeLeft <= 10 ? 'bg-rose-400' : 'bg-[#D6B370]'
                }`}
                style={{ width: `${(timeLeft / ROUND_DURATION) * 100}%` }}
              />
            </div>

            <MusicalStaff
              noteId={targetNote}
              notation={progress.notation}
              status={flashStatus}
              showLabel={flashStatus === 'correct'}
              onReplay={() => soundEngine.playNote(targetNote, { duration: 0.7 })}
            />

            <PianoKeyboard
              notation={progress.notation}
              startMidi={60}
              endMidi={76}
              onNotePress={handleNotePress}
              correctNotes={flashStatus === 'correct' ? [targetNote] : []}
              compact
            />
          </div>
        )}

        {state === 'finished' && (
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D6B370]/35 bg-[#D6B370]/12 text-[#E5C98E]">
              <Trophy className="h-7 w-7" />
            </div>
            <h2 className="font-display text-3xl font-medium text-[#F5F3EE]">
              Tiempo terminado
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Última nota:{' '}
              <span className="font-mono-num font-semibold text-[#E5C98E]">
                {getNoteLabel(targetNote, progress.notation, true)}
              </span>
            </p>

            <div className="my-6 grid w-full max-w-md grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Puntuación
                </div>
                <div className="mt-1 font-mono-num text-2xl font-semibold text-[#E5C98E]">
                  {score}
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Aciertos
                </div>
                <div className="mt-1 font-mono-num text-2xl font-semibold text-emerald-400">
                  {hits}
                </div>
              </div>
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  XP Ganado
                </div>
                <div className="mt-1 font-mono-num text-2xl font-semibold text-[#F5F3EE]">
                  +{Math.round(score / 8)}
                </div>
              </div>
            </div>

            {misses > 0 && (
              <p className="mb-6 font-mono-num text-xs text-zinc-500">
                Precisión: {Math.round((hits / Math.max(1, hits + misses)) * 100)}%
              </p>
            )}

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={startBlitz}
                className="btn-ivory inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
              >
                <RotateCcw className="h-4 w-4" />
                Jugar otra ronda
              </button>
              <button
                type="button"
                onClick={() => setState('idle')}
                className="btn-ghost rounded-full px-5 py-2.5 text-sm font-medium"
              >
                Cambiar modo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
