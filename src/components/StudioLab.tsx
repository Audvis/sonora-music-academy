import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crown,
  Drum,
  Lock,
  Music,
  Play,
  Sliders,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  detectChord,
  getNoteLabel,
  getScaleNoteIds,
  INSTRUMENTS,
  NOTES,
  ROOT_NOTES,
  SCALES,
} from '../data/musicTheory';
import { InstrumentId, UserProgress } from '../types/music';
import { PianoKeyboard } from './PianoKeyboard';

interface StudioLabProps {
  progress: UserProgress;
  onOpenUpgrade: (reason?: string) => void;
}

export const StudioLab: React.FC<StudioLabProps> = ({ progress, onOpenUpgrade }) => {
  const [instrument, setInstrument] = useState<InstrumentId>('piano');
  const [recentNotes, setRecentNotes] = useState<{ id: string; at: number }[]>([]);
  const [scaleEnabled, setScaleEnabled] = useState(true);
  const [rootPitch, setRootPitch] = useState(0); // C / Do
  const [selectedScaleId, setSelectedScaleId] = useState('major');

  // Built-in Drum Groove Looper
  const [groovePlaying, setGroovePlaying] = useState(false);
  const [bpm, setBpm] = useState(96);
  const [beatStep, setBeatStep] = useState(-1);
  const intervalRef = useRef<number | null>(null);

  const selectedScale = useMemo(
    () => SCALES.find((s) => s.id === selectedScaleId) ?? SCALES[0],
    [selectedScaleId]
  );

  const scaleNoteIds = useMemo(() => {
    if (!scaleEnabled) return [];
    return getScaleNoteIds(rootPitch, selectedScale.intervals);
  }, [scaleEnabled, rootPitch, selectedScale]);

  const activeChordNotes = useMemo(() => {
    const now = Date.now();
    return recentNotes.filter((n) => now - n.at < 1500).map((n) => n.id);
  }, [recentNotes]);

  const detectedChord = useMemo(
    () => detectChord(activeChordNotes, progress.notation),
    [activeChordNotes, progress.notation]
  );

  const handleNotePress = (noteId: string) => {
    const now = Date.now();
    setRecentNotes((prev) => [
      ...prev.filter((n) => now - n.at < 1200 && n.id !== noteId).slice(-4),
      { id: noteId, at: now },
    ]);
  };

  const handleSelectInstrument = (instId: InstrumentId, isPro: boolean) => {
    if (isPro && !progress.isPro) {
      onOpenUpgrade(
        'Desbloquea el Synth Neón 80s, Rhodes Lo-Fi y Órgano Vintage en el Estudio Libre con Sonora PRO.'
      );
      return;
    }
    setInstrument(instId);
    soundEngine.playChord(['C4', 'E4', 'G4'], {
      arpeggiate: true,
      stepDelay: 0.08,
      instrument: instId,
      duration: 0.9,
    });
  };

  const handleSelectScale = (scaleId: string, isPro?: boolean) => {
    if (isPro && !progress.isPro) {
      onOpenUpgrade(
        'Accede a las escalas de Blues, Pentatónica Menor y Modo Dórico en el Explorador de Escalas con Sonora PRO.'
      );
      return;
    }
    setSelectedScaleId(scaleId);
    setScaleEnabled(true);
  };

  const playSelectedScale = () => {
    const startNote = NOTES.find((n) => n.midi >= 60 && n.midi % 12 === rootPitch);
    if (!startNote) return;
    const seq = [...selectedScale.intervals, 12]
      .map((semi) => NOTES.find((n) => n.midi === startNote.midi + semi)?.id)
      .filter((x): x is string => Boolean(x));

    soundEngine.playSequence(seq, 240, undefined, undefined, instrument);
  };

  // Drum groove loop (8 eighth-note steps per bar)
  useEffect(() => {
    if (!groovePlaying) {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setBeatStep(-1);
      return;
    }

    let step = 0;
    const eighthMs = (60000 / bpm) / 2;

    const triggerStep = () => {
      const s = step % 8;
      setBeatStep(s);
      soundEngine.playDrum('hihat');
      if (s === 0 || s === 5) soundEngine.playDrum('kick');
      if (s === 2 || s === 6) soundEngine.playDrum('snare');
      step++;
    };

    triggerStep();
    intervalRef.current = window.setInterval(triggerStep, eighthMs);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [groovePlaying, bpm]);

  return (
    <div className="space-y-6">
      {/* Top Studio Header */}
      <div className="glass-card relative overflow-hidden rounded-3xl p-6">
        <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-500/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Laboratorio Interactivo • 2 Octavas
            </span>
            <h1 className="mt-2 font-display text-2xl font-black text-white sm:text-3xl">
              Estudio Libre Sonora
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Improvisa con tu ratón o teclado del ordenador, explora escalas y prueba acordes en tiempo real.
            </p>
          </div>

          {/* Live Note & Chord Readout Screen */}
          <div className="flex min-w-[280px] shrink-0 items-center justify-between gap-4 rounded-2xl border border-cyan-400/25 bg-[#090918] px-5 py-3.5 shadow-inner">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Detector en Vivo
              </div>
              <div className="mt-0.5 whitespace-nowrap font-display text-lg font-black text-cyan-300 sm:text-xl">
                {detectedChord
                  ? detectedChord
                  : recentNotes.length > 0
                  ? getNoteLabel(
                      recentNotes[recentNotes.length - 1].id,
                      progress.notation,
                      true
                    )
                  : 'Toca una tecla...'}
              </div>
            </div>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
              <Music className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Instrument Timbres & Drum Groove Controls */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Instrument Timbre Selector */}
        <div className="glass-card rounded-3xl p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-white">
              <Sliders className="h-4 w-4 text-fuchsia-400" />
              Timbres e Instrumentos
            </h2>
            <span className="text-xs text-slate-400">
              {progress.isPro ? 'Todos desbloqueados' : '1 Gratis • 3 PRO'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {INSTRUMENTS.map((inst) => {
              const selected = instrument === inst.id;
              const locked = inst.isPro && !progress.isPro;
              return (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => handleSelectInstrument(inst.id, inst.isPro)}
                  className={`relative flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                    selected
                      ? 'border-white/40 bg-white/12 shadow-lg'
                      : 'border-white/8 bg-white/[0.03] hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`h-2.5 w-2.5 rounded-full bg-gradient-to-r ${inst.accent}`}
                    />
                    {inst.isPro && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-amber-300">
                        {locked ? <Lock className="h-3 w-3" /> : <Crown className="h-3 w-3" />}
                        PRO
                      </span>
                    )}
                  </div>
                  <div className="mt-2 font-display text-sm font-bold text-white">
                    {inst.name}
                  </div>
                  <div className="text-[11px] text-slate-400">{inst.tagline}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Drum Groove Looper */}
        <div className="glass-card flex flex-col justify-between rounded-3xl p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-extrabold text-white">
              <Drum className="h-4 w-4 text-amber-400" />
              Base Rítmica para Improvisar
            </h2>
            <span className="rounded-lg bg-amber-500/15 px-2.5 py-0.5 font-display text-xs font-black text-amber-300">
              {bpm} BPM
            </span>
          </div>

          {/* 8-step visual indicator */}
          <div className="my-3 grid grid-cols-8 gap-1.5">
            {Array.from({ length: 8 }, (_, idx) => (
              <div
                key={idx}
                className={`h-3 rounded-full transition-all ${
                  beatStep === idx
                    ? 'scale-105 bg-gradient-to-r from-amber-400 to-fuchsia-500 shadow-[0_0_10px_#fbbf24]'
                    : idx % 2 === 0
                    ? 'bg-white/15'
                    : 'bg-white/6'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setGroovePlaying((p) => !p)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition ${
                groovePlaying
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                  : 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950'
              }`}
            >
              {groovePlaying ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current" /> Detener Beat
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" /> Activar Beat
                </>
              )}
            </button>

            <input
              type="range"
              min={72}
              max={136}
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              aria-label="Tempo en BPM"
              className="w-full accent-amber-400"
            />
          </div>
        </div>
      </div>

      {/* Main 2-Octave Playable Piano */}
      <div className="glass-card rounded-3xl p-4 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            💡 Usa tu teclado físico (<strong className="text-slate-200">A–K</strong> teclas blancas,{' '}
            <strong className="text-slate-200">W E T Y U O P</strong> teclas negras) o haz clic.
          </span>
          {scaleEnabled && (
            <span className="inline-flex items-center gap-1.5 font-bold text-cyan-300">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
              Puntos cian = notas de la escala activa
            </span>
          )}
        </div>

        <PianoKeyboard
          notation={progress.notation}
          startMidi={60}
          endMidi={84}
          instrument={instrument}
          onNotePress={handleNotePress}
          scaleNotes={scaleNoteIds}
          showKeyBindings
        />
      </div>

      {/* Interactive Scale Explorer */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-white">
              Guía Interactiva de Escalas
            </h2>
            <p className="text-xs text-slate-400">
              Ilumina cualquier escala sobre el piano para improvisar sin notas falsas.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={playSelectedScale}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/25"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Escuchar escala
            </button>

            <button
              type="button"
              onClick={() => setScaleEnabled((e) => !e)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                scaleEnabled
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-white/10 bg-white/5 text-slate-400'
              }`}
            >
              {scaleEnabled ? 'Guía: Activada' : 'Guía: Oculta'}
            </button>
          </div>
        </div>

        {/* Root note chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-bold text-slate-400">Tónica:</span>
          {ROOT_NOTES.map((r) => (
            <button
              key={r.pitch}
              type="button"
              onClick={() => {
                setRootPitch(r.pitch);
                setScaleEnabled(true);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-black transition ${
                rootPitch === r.pitch
                  ? 'bg-cyan-400 text-slate-950 shadow-md shadow-cyan-400/30'
                  : 'bg-white/6 text-slate-300 hover:bg-white/12'
              }`}
            >
              {progress.notation === 'solfege' ? r.solfege : r.anglo}
            </button>
          ))}
        </div>

        {/* Scale cards */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {SCALES.map((sc) => {
            const active = selectedScaleId === sc.id && scaleEnabled;
            const locked = sc.isPro && !progress.isPro;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScale(sc.id, sc.isPro)}
                className={`flex flex-col rounded-2xl border p-3.5 text-left transition ${
                  active
                    ? 'border-cyan-400/70 bg-cyan-500/15'
                    : 'border-white/8 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-white">
                    {sc.name}
                  </span>
                  {sc.isPro && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-black text-amber-300">
                      {locked ? <Lock className="h-2.5 w-2.5" /> : <Crown className="h-2.5 w-2.5" />}
                      PRO
                    </span>
                  )}
                </div>
                <span className="mt-1 text-xs text-slate-400">{sc.mood}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
