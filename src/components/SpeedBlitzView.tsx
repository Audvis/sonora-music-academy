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

      <div className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-fuchsia-500/20 blur-3xl" />

        {state === 'idle' && (
          <div className="relative flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-amber-300">
              <Zap className="h-3.5 w-3.5 fill-amber-400" />
              Arcade Musical • 45 Segundos
            </span>
            <h1 className="mt-3 font-display text-3xl font-black text-white sm:text-4xl">
              Modo Blitz Contrareloj
            </h1>
            <p className="mt-2 max-w-lg text-sm text-slate-300">
              Lee el pentagrama a toda velocidad y toca la tecla correcta antes de que se
              acabe el reloj. Encadena aciertos para multiplicar tu puntuación.
            </p>

            {/* Personal Record */}
            <div className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-5 py-2.5">
              <Trophy className="h-5 w-5 text-amber-400" />
              <span className="text-sm font-bold text-slate-200">
                Tu Récord Personal:{' '}
                <strong className="font-display text-lg text-amber-300">
                  {progress.blitzHighScore} pts
                </strong>
              </span>
            </div>

            {/* Difficulty Mode Switcher */}
            <div className="mt-6 grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode('standard')}
                className={`rounded-2xl border p-4 text-left transition ${
                  mode === 'standard'
                    ? 'border-cyan-400 bg-cyan-500/15 shadow-lg shadow-cyan-500/15'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-black text-white">
                    Clásico
                  </span>
                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    GRATIS
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Notas naturales (Do4–Do5) • Multiplicador hasta x3
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('pro')}
                className={`rounded-2xl border p-4 text-left transition ${
                  mode === 'pro'
                    ? 'border-amber-400 bg-amber-500/15 shadow-lg shadow-amber-500/15'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-black text-white">
                    Turbo Maestro
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-black text-amber-300">
                    {progress.isPro ? <Crown className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    PRO
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  Incluye sostenidos (#) y registro agudo • Combo x5
                </p>
              </button>
            </div>

            <button
              type="button"
              onClick={startBlitz}
              className="mt-7 inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-fuchsia-500 px-8 py-4 font-display text-lg font-black text-slate-950 shadow-xl shadow-orange-500/30 transition hover:scale-105 active:scale-95"
            >
              <Play className="h-5 w-5 fill-current" />
              {mode === 'pro' && !progress.isPro ? 'Desbloquear Turbo PRO' : '¡Iniciar Blitz 45s!'}
            </button>
          </div>
        )}

        {state === 'playing' && (
          <div className="relative space-y-5">
            {/* Live HUD */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2">
                <Timer
                  className={`h-5 w-5 ${
                    timeLeft <= 10 ? 'animate-pulse text-rose-400' : 'text-cyan-400'
                  }`}
                />
                <span
                  className={`font-display text-2xl font-black ${
                    timeLeft <= 10 ? 'text-rose-400' : 'text-white'
                  }`}
                >
                  {timeLeft}s
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 rounded-2xl border border-orange-400/35 bg-orange-500/15 px-3.5 py-2">
                  <Flame className="h-4 w-4 fill-orange-400 text-orange-400" />
                  <span className="font-display text-base font-black text-orange-300">
                    x{multiplier}
                  </span>
                </div>

                <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/15 px-4 py-2 text-right">
                  <div className="text-[10px] font-bold uppercase text-cyan-200">Puntos</div>
                  <div className="font-display text-xl font-black text-white">{score}</div>
                </div>
              </div>
            </div>

            {/* Countdown Progress Bar */}
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-1000 linear ${
                  timeLeft <= 10
                    ? 'bg-gradient-to-r from-rose-500 to-orange-500'
                    : 'bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400'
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
          <div className="relative flex flex-col items-center text-center">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-fuchsia-500 text-slate-950 shadow-lg shadow-amber-500/30">
              <Trophy className="h-8 w-8" />
            </div>
            <h2 className="font-display text-3xl font-black text-white">
              ¡Tiempo terminado!
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Última nota: <span className="font-bold text-cyan-300">{getNoteLabel(targetNote, progress.notation, true)}</span>
            </p>

            <div className="my-6 grid w-full max-w-md grid-cols-3 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs text-slate-400">Puntuación</div>
                <div className="mt-1 font-display text-2xl font-black text-amber-300">
                  {score}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs text-slate-400">Aciertos</div>
                <div className="mt-1 font-display text-2xl font-black text-emerald-400">
                  {hits}
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="text-xs text-slate-400">XP Ganado</div>
                <div className="mt-1 font-display text-2xl font-black text-cyan-300">
                  +{Math.round(score / 8)}
                </div>
              </div>
            </div>

            {misses > 0 && (
              <p className="mb-5 text-xs text-slate-400">
                Precisión: {Math.round((hits / Math.max(1, hits + misses)) * 100)}%
              </p>
            )}

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={startBlitz}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-fuchsia-500 px-6 py-3 text-sm font-black text-slate-950 shadow-lg transition hover:brightness-110"
              >
                <RotateCcw className="h-4 w-4" />
                Jugar otra ronda
              </button>
              <button
                type="button"
                onClick={() => setState('idle')}
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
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
