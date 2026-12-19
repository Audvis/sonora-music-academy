import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Play,
  Volume2,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { getNoteLabel } from '../../data/musicTheory';
import {
  NotationMode,
  RhythmFigureId,
  TheorySlide,
  TheoryVisual,
} from '../../types/music';
import { MelodyStaff } from '../MusicalStaff';

interface TheoryLessonViewProps {
  lessonTitle: string;
  chapterBadge?: string;
  slides: TheorySlide[];
  notation: NotationMode;
  questionCount: number;
  isReviewMode?: boolean;
  onStartPractice: () => void;
}

const RhythmSymbolSvg: React.FC<{ id: RhythmFigureId }> = ({ id }) => {
  if (id === 'whole') {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
        <ellipse
          cx="24"
          cy="26"
          rx="11"
          ry="7.5"
          transform="rotate(-14 24 26)"
          fill="none"
          stroke="#E5C98E"
          strokeWidth="2.8"
        />
      </svg>
    );
  }
  if (id === 'half') {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
        <line
          x1="31"
          y1="33"
          x2="31"
          y2="8"
          stroke="#E5C98E"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <ellipse
          cx="22"
          cy="34"
          rx="9.5"
          ry="6.5"
          transform="rotate(-18 22 34)"
          fill="none"
          stroke="#E5C98E"
          strokeWidth="2.6"
        />
      </svg>
    );
  }
  if (id === 'quarter') {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
        <line
          x1="31"
          y1="33"
          x2="31"
          y2="8"
          stroke="#E5C98E"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <ellipse
          cx="22"
          cy="34"
          rx="9.5"
          ry="6.8"
          transform="rotate(-18 22 34)"
          fill="#E5C98E"
        />
      </svg>
    );
  }
  if (id === 'eighth') {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
        <line
          x1="28"
          y1="33"
          x2="28"
          y2="8"
          stroke="#E5C98E"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 28 8 C 36 11, 39 17, 34 24"
          fill="none"
          stroke="#E5C98E"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <ellipse
          cx="19"
          cy="34"
          rx="9.2"
          ry="6.6"
          transform="rotate(-18 19 34)"
          fill="#E5C98E"
        />
      </svg>
    );
  }
  // quarter rest
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
      <path
        d="M 21 10 L 28 18 L 21 25 L 28 32 C 24 31, 19 34, 22 38"
        fill="none"
        stroke="#E5C98E"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const TheoryLessonView: React.FC<TheoryLessonViewProps> = ({
  lessonTitle,
  chapterBadge,
  slides,
  notation,
  questionCount,
  isReviewMode = false,
  onStartPractice,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [activeNoteIdx, setActiveNoteIdx] = useState(-1);
  const [activeBeat, setActiveBeat] = useState(-1);

  const timersRef = useRef<number[]>([]);
  const currentSlide = slides[slideIdx] ?? slides[0];
  const isLastSlide = slideIdx >= slides.length - 1;

  const stopDemo = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    soundEngine.clearScheduled();
    setIsPlayingDemo(false);
    setActiveNoteIdx(-1);
    setActiveBeat(-1);
  }, []);

  useEffect(() => {
    stopDemo();
    return () => stopDemo();
  }, [slideIdx, stopDemo]);

  const playNotesSequence = (notes: string[], stepMs = 520) => {
    stopDemo();
    setIsPlayingDemo(true);
    soundEngine.playSequence(
      notes,
      stepMs,
      (_noteId, idx) => setActiveNoteIdx(idx),
      () => {
        setIsPlayingDemo(false);
        setActiveNoteIdx(-1);
      }
    );
  };

  const playSingleNote = (noteId: string, idx: number) => {
    stopDemo();
    setActiveNoteIdx(idx);
    soundEngine.playNote(noteId, { duration: 0.9 });
    const t = window.setTimeout(() => setActiveNoteIdx(-1), 600);
    timersRef.current.push(t);
  };

  const playRhythmDemo = (bpm: number, demoBeats: number[], demoDurations?: number[]) => {
    stopDemo();
    setIsPlayingDemo(true);
    const msPerBeat = 60000 / bpm;

    for (let b = 0; b < 4; b++) {
      const id = window.setTimeout(() => {
        setActiveBeat(b);
        soundEngine.playDrum(b === 0 ? 'accent-click' : 'click');
      }, b * msPerBeat);
      timersRef.current.push(id);
    }

    demoBeats.forEach((beat, idx) => {
      const durationBeats = demoDurations?.[idx] ?? 1;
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
      timersRef.current.push(id);
    });

    const endId = window.setTimeout(() => {
      setIsPlayingDemo(false);
      setActiveBeat(-1);
    }, 4 * msPerBeat + 150);
    timersRef.current.push(endId);
  };

  const renderVisual = (visual: TheoryVisual) => {
    if (visual.type === 'staff-notes') {
      return (
        <div className="space-y-3">
          <MelodyStaff
            notes={visual.notes}
            notation={notation}
            status="idle"
            activeIndex={activeNoteIdx}
            title="Ejemplo en Pentagrama"
            onReplay={() => playNotesSequence(visual.notes, 540)}
            onNoteClick={playSingleNote}
          />
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              disabled={isPlayingDemo}
              onClick={() => playNotesSequence(visual.notes, 540)}
              className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium disabled:opacity-50"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#D6B370]" />
              {isPlayingDemo ? 'Reproduciendo...' : 'Escuchar ejemplo en orden'}
            </button>
            {visual.caption && (
              <p className="max-w-lg text-center text-xs text-zinc-500">{visual.caption}</p>
            )}
          </div>
        </div>
      );
    }

    if (visual.type === 'rhythm-figures') {
      const bpm = visual.bpm ?? 80;
      const demoBeats = visual.demoBeats ?? [0, 2];
      return (
        <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#0D0D10] p-5 shadow-inner">
          <div
            className={`grid gap-3 ${
              visual.figures.length > 1 ? 'sm:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {visual.figures.map((fig) => {
              const barFraction = Math.min(100, (fig.beats / 4) * 100);
              return (
                <div
                  key={`${fig.id}-${fig.name}`}
                  className="flex items-start gap-3.5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D6B370]/25 bg-[#161513]">
                    <RhythmSymbolSvg id={fig.id} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-medium text-[#F5F3EE]">
                        {fig.name}
                      </span>
                      <span className="rounded-full border border-[#D6B370]/30 bg-[#D6B370]/12 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-[#E5C98E]">
                        {fig.beatsLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {fig.description}
                    </p>
                    {/* Visual 4-beat duration bar */}
                    <div className="mt-2.5">
                      <div className="grid grid-cols-4 gap-1">
                        {[0, 1, 2, 3].map((slot) => (
                          <div
                            key={slot}
                            className="relative h-1.5 overflow-hidden rounded-full bg-white/[0.07]"
                          >
                            {slot === 0 && (
                              <div
                                className="h-full rounded-full bg-[#D6B370]"
                                style={{ width: `${Math.min(100, fig.beats * 100)}%` }}
                              />
                            )}
                            {slot > 0 && fig.beats > slot && (
                              <div
                                className="h-full rounded-full bg-[#D6B370]/70"
                                style={{
                                  width: `${Math.min(100, (fig.beats - slot) * 100)}%`,
                                }}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="mt-1 flex justify-between font-mono-num text-[9px] text-zinc-600">
                        <span>1</span>
                        <span>2</span>
                        <span>3</span>
                        <span>4</span>
                      </div>
                      <span className="sr-only">Duración: {barFraction}% del compás</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live 4-beat pulse visualizer + demo button */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-4 sm:flex-row">
            <div className="flex items-center gap-2">
              {[0, 1, 2, 3].map((b) => {
                const isTarget = demoBeats.includes(b);
                const isNow = activeBeat === b;
                return (
                  <div
                    key={b}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border font-mono-num text-xs font-semibold transition-all ${
                      isNow
                        ? 'scale-110 border-[#F5F3EE] bg-[#D6B370] text-[#0B0B0D]'
                        : isTarget
                        ? 'border-[#D6B370]/45 bg-[#D6B370]/12 text-[#E5C98E]'
                        : 'border-white/[0.07] bg-white/[0.02] text-zinc-500'
                    }`}
                  >
                    {b + 1}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={isPlayingDemo}
              onClick={() => playRhythmDemo(bpm, demoBeats, visual.demoDurations)}
              className="btn-champagne inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isPlayingDemo
                ? 'Escuchando compás...'
                : visual.demoLabel ?? `Escuchar patrón (${bpm} BPM)`}
            </button>
          </div>

          {visual.caption && (
            <p className="text-center text-xs text-zinc-500">{visual.caption}</p>
          )}
        </div>
      );
    }

    if (visual.type === 'scale-strip') {
      const highlighted = new Set(visual.highlightNotes ?? []);
      return (
        <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#0D0D10] p-5 shadow-inner">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {visual.notes.map((noteId, idx) => {
              const isHighlighted = highlighted.has(noteId);
              const isActive = activeNoteIdx === idx;
              return (
                <button
                  key={`${noteId}-${idx}`}
                  type="button"
                  onClick={() => playSingleNote(noteId, idx)}
                  className={`flex h-12 min-w-[52px] flex-col items-center justify-center rounded-xl border px-2.5 transition-all ${
                    isActive
                      ? 'scale-105 border-[#F5F3EE] bg-[#D6B370] text-[#0B0B0D]'
                      : isHighlighted
                      ? 'border-[#D6B370]/55 bg-[#D6B370]/15 text-[#E5C98E] hover:bg-[#D6B370]/25'
                      : 'border-white/[0.08] bg-white/[0.03] text-zinc-200 hover:border-white/[0.2]'
                  }`}
                >
                  <span className="font-mono-num text-xs font-semibold">
                    {getNoteLabel(noteId, notation)}
                  </span>
                  <span
                    className={`text-[9px] ${
                      isActive ? 'text-[#0B0B0D]/75' : 'text-zinc-500'
                    }`}
                  >
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              disabled={isPlayingDemo}
              onClick={() => playNotesSequence(visual.notes, 300)}
              className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium disabled:opacity-50"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#D6B370]" />
              {isPlayingDemo ? 'Escuchando escala...' : 'Escuchar escala completa'}
            </button>
            {visual.caption && (
              <p className="max-w-lg text-center text-xs text-zinc-500">{visual.caption}</p>
            )}
          </div>
        </div>
      );
    }

    // chord-preview
    return (
      <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#0D0D10] p-5 shadow-inner">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-4">
            <div className="flex h-14 min-w-[64px] items-center justify-center rounded-xl border border-[#D6B370]/35 bg-[#D6B370]/12 px-3 font-display text-2xl font-medium text-[#E5C98E]">
              {visual.chordSymbol}
            </div>
            <div>
              <div className="font-display text-xl font-medium text-[#F5F3EE]">
                {visual.chordName}
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {visual.notes.map((noteId, idx) => (
                  <button
                    key={noteId}
                    type="button"
                    onClick={() => playSingleNote(noteId, idx)}
                    className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2.5 py-0.5 font-mono-num text-[11px] text-zinc-200 transition hover:border-[#D6B370]/45 hover:text-[#E5C98E]"
                  >
                    {getNoteLabel(noteId, notation, true)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => soundEngine.playChord(visual.notes, { duration: 1.4 })}
              className="btn-ivory inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Escuchar acorde
            </button>
            <button
              type="button"
              onClick={() =>
                soundEngine.playChord(visual.notes, {
                  arpeggiate: true,
                  stepDelay: 0.22,
                  duration: 1.2,
                })
              }
              className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium"
            >
              <Play className="h-3 w-3 text-[#D6B370]" />
              Arpegiado
            </button>
          </div>
        </div>

        {visual.caption && (
          <p className="text-center text-xs text-zinc-500">{visual.caption}</p>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      {/* Phase & Slide Stepper */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D6B370]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>
              {chapterBadge ? `${chapterBadge} · ` : ''}
              Teoría ({slideIdx + 1} de {slides.length})
            </span>
          </div>

          {!isReviewMode && (
            <button
              type="button"
              onClick={() => {
                stopDemo();
                onStartPractice();
              }}
              className="text-xs font-medium text-zinc-500 transition hover:text-zinc-200"
            >
              Saltar a ejercicios ({questionCount})
            </button>
          )}
        </div>

        {/* Clean segmented progress */}
        <div className="flex gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSlideIdx(idx)}
              aria-label={`Ir al concepto ${idx + 1}`}
              className={`h-1.5 flex-1 rounded-full transition-all ${
                idx <= slideIdx ? 'bg-[#D6B370]' : 'bg-white/[0.08] hover:bg-white/[0.15]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main Theory Content */}
      <div key={currentSlide.id} className="animate-pop-in space-y-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-500">
            {currentSlide.tag} · {lessonTitle}
          </p>
          <h2 className="mt-1.5 font-display text-2xl font-medium leading-snug text-[#F5F3EE] sm:text-3xl">
            {currentSlide.title}
          </h2>
        </div>

        <div className="space-y-3 text-[15px] leading-relaxed text-zinc-300">
          {currentSlide.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {currentSlide.visual && renderVisual(currentSlide.visual)}

        {currentSlide.keyPoints && currentSlide.keyPoints.length > 0 && (
          <div className="rounded-2xl border border-[#D6B370]/20 bg-[#141311] p-4 sm:p-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6B370]">
              Puntos clave
            </div>
            <ul className="mt-2.5 space-y-2">
              {currentSlide.keyPoints.map((kp, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-200">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#D6B370]/18 text-[#E5C98E]">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <span>{kp}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Bottom Theory Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-5">
        {slideIdx > 0 ? (
          <button
            type="button"
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
            className="btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Anterior
          </button>
        ) : (
          <span className="text-xs text-zinc-500">
            Luego practicarás {questionCount}{' '}
            {questionCount === 1 ? 'ejercicio' : 'ejercicios'} del tema
          </span>
        )}

        {!isLastSlide ? (
          <button
            type="button"
            onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
            className="btn-ivory inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Siguiente concepto
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              stopDemo();
              onStartPractice();
            }}
            className="btn-champagne inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            {isReviewMode ? 'Volver a los ejercicios' : 'Comenzar ejercicios'}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
