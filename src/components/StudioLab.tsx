import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crown,
  Drum,
  Lock,
  Music,
  Play,
  Sliders,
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
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
              Laboratorio Interactivo · 2 Octavas
            </span>
            <h1 className="mt-2 font-display text-3xl font-medium text-[#F5F3EE] sm:text-4xl">
              Estudio Libre Sonora
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Improvisa con tu ratón o teclado, explora escalas y prueba acordes en tiempo real.
            </p>
          </div>

          {/* Live Note & Chord Readout Screen */}
          <div className="flex w-full shrink-0 items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0D0D10] px-5 py-4 shadow-inner lg:w-auto lg:min-w-[270px]">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                Detector en Vivo
              </div>
              <div className="mt-1 whitespace-nowrap font-display text-xl font-medium text-[#E5C98E]">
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
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D6B370]/25 bg-[#D6B370]/10 text-[#D6B370]">
              <Music className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Instrument Timbres & Drum Groove Controls */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Instrument Timbre Selector */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-medium text-[#F5F3EE]">
              <Sliders className="h-4 w-4 shrink-0 text-[#D6B370]" />
              <span>Timbres e Instrumentos</span>
            </h2>
            <span className="shrink-0 whitespace-nowrap text-xs text-zinc-500">
              {progress.isPro ? 'Todos activos' : '1 abierto · 3 PRO'}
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
                  className={`relative flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                    selected
                      ? 'border-[#D6B370]/50 bg-[#1B1915]'
                      : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.14] hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`h-2 w-2 rounded-full bg-gradient-to-r ${inst.accent}`}
                    />
                    {inst.isPro && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#D6B370]">
                        {locked ? <Lock className="h-2.5 w-2.5" /> : <Crown className="h-2.5 w-2.5" />}
                        Pro
                      </span>
                    )}
                  </div>
                  <div className="mt-2.5 font-display text-sm font-medium text-[#F5F3EE]">
                    {inst.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-zinc-500">{inst.tagline}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Drum Groove Looper */}
        <div className="glass-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-medium text-[#F5F3EE]">
              <Drum className="h-4 w-4 shrink-0 text-[#D6B370]" />
              Base Rítmica
            </h2>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-[#D6B370]/25 bg-[#D6B370]/10 px-2.5 py-0.5 font-mono-num text-xs font-medium text-[#E5C98E]">
              {bpm} BPM
            </span>
          </div>

          {/* 8-step visual indicator */}
          <div className="my-4 grid grid-cols-8 gap-1.5">
            {Array.from({ length: 8 }, (_, idx) => (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all ${
                  beatStep === idx
                    ? 'scale-105 bg-[#D6B370]'
                    : idx % 2 === 0
                    ? 'bg-white/[0.14]'
                    : 'bg-white/[0.06]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setGroovePlaying((p) => !p)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                groovePlaying
                  ? 'border border-rose-400/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                  : 'btn-champagne'
              }`}
            >
              {groovePlaying ? (
                <>
                  <Square className="h-3 w-3 fill-current" /> Detener
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" /> Activar beat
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
              className="w-full accent-[#D6B370]"
            />
          </div>
        </div>
      </div>

      {/* Main 2-Octave Playable Piano */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
          <span className="hidden sm:inline">
            Teclado físico:{' '}
            <strong className="font-mono-num text-zinc-200">A–K</strong>{' '}
            blancas ·{' '}
            <strong className="font-mono-num text-zinc-200">W E T Y U O P</strong>{' '}
            negras
          </span>
          <span className="sm:hidden">Desliza el teclado para explorar las 2 octavas</span>
          {scaleEnabled && (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#E5C98E]">
              <span className="h-2 w-2 rounded-full bg-[#D6B370]" />
              Guía dorada = notas de la escala activa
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
      <div className="glass-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-medium text-[#F5F3EE]">
              Guía Interactiva de Escalas
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Marca cualquier escala sobre el teclado para improvisar con claridad armónica.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={playSelectedScale}
              className="btn-ivory inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Escuchar escala
            </button>

            <button
              type="button"
              onClick={() => setScaleEnabled((e) => !e)}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                scaleEnabled
                  ? 'border-[#D6B370]/35 bg-[#D6B370]/12 text-[#E5C98E]'
                  : 'border-white/[0.08] bg-white/[0.03] text-zinc-400'
              }`}
            >
              {scaleEnabled ? 'Guía: Activada' : 'Guía: Oculta'}
            </button>
          </div>
        </div>

        {/* Root note chips */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-zinc-500">Tónica:</span>
          {ROOT_NOTES.map((r) => (
            <button
              key={r.pitch}
              type="button"
              onClick={() => {
                setRootPitch(r.pitch);
                setScaleEnabled(true);
              }}
              className={`rounded-full px-3.5 py-1.5 font-mono-num text-xs font-medium transition ${
                rootPitch === r.pitch
                  ? 'bg-[#F5F3EE] font-semibold text-[#0B0B0D]'
                  : 'border border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-white/[0.16] hover:text-[#F5F3EE]'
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
                className={`flex flex-col rounded-2xl border p-4 text-left transition ${
                  active
                    ? 'border-[#D6B370]/45 bg-[#1B1915]'
                    : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.14] hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-medium text-[#F5F3EE]">
                    {sc.name}
                  </span>
                  {sc.isPro && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#D6B370]">
                      {locked ? <Lock className="h-2.5 w-2.5" /> : <Crown className="h-2.5 w-2.5" />}
                      Pro
                    </span>
                  )}
                </div>
                <span className="mt-1 text-xs text-zinc-400">{sc.mood}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
