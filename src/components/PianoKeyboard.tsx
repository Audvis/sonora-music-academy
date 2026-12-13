import React, { useEffect, useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { getNoteLabel, NOTES } from '../data/musicTheory';
import { InstrumentId, NotationMode } from '../types/music';

interface PianoKeyboardProps {
  notation: NotationMode;
  startMidi?: number; // default 60 (C4)
  endMidi?: number; // default 76 (E5) or 84 (C6)
  instrument?: InstrumentId;
  onNotePress?: (noteId: string) => void;
  selectedNotes?: string[];
  highlightedNote?: string | null;
  correctNotes?: string[];
  wrongNotes?: string[];
  scaleNotes?: string[];
  enableComputerKeyboard?: boolean;
  showKeyBindings?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export const PianoKeyboard: React.FC<PianoKeyboardProps> = ({
  notation,
  startMidi = 60,
  endMidi = 76,
  instrument = 'piano',
  onNotePress,
  selectedNotes = [],
  highlightedNote = null,
  correctNotes = [],
  wrongNotes = [],
  scaleNotes = [],
  enableComputerKeyboard = true,
  showKeyBindings = false,
  disabled = false,
  compact = false,
}) => {
  const [pressedNotes, setPressedNotes] = useState<Record<string, boolean>>({});

  const visibleNotes = useMemo(
    () => NOTES.filter((n) => n.midi >= startMidi && n.midi <= endMidi),
    [startMidi, endMidi]
  );

  const whiteKeys = useMemo(
    () => visibleNotes.filter((n) => !n.isSharp),
    [visibleNotes]
  );

  const blackKeysWithPosition = useMemo(() => {
    const whiteCount = whiteKeys.length;
    const result: { note: (typeof visibleNotes)[number]; leftPercent: number }[] = [];
    let whiteIdx = 0;

    for (const note of visibleNotes) {
      if (!note.isSharp) {
        whiteIdx++;
      } else {
        // Black key sits between previous white key (whiteIdx - 1) and next white key (whiteIdx)
        const leftPercent = (whiteIdx / whiteCount) * 100;
        result.push({ note, leftPercent });
      }
    }
    return result;
  }, [visibleNotes, whiteKeys.length]);

  const triggerNote = (noteId: string) => {
    if (disabled) return;
    soundEngine.playNote(noteId, { instrument, duration: 0.95 });
    setPressedNotes((prev) => ({ ...prev, [noteId]: true }));
    window.setTimeout(() => {
      setPressedNotes((prev) => {
        const next = { ...prev };
        delete next[noteId];
        return next;
      });
    }, 180);
    onNotePress?.(noteId);
  };

  useEffect(() => {
    if (!enableComputerKeyboard || disabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const keyUpper = e.key.toUpperCase();
      const matched = visibleNotes.find(
        (n) => n.keyBinding && n.keyBinding.toUpperCase() === keyUpper
      );
      if (matched) {
        triggerNote(matched.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const whiteKeyWidthPercent = 100 / whiteKeys.length;
  const blackKeyWidthPercent = whiteKeyWidthPercent * 0.64;

  const getKeyVisualState = (noteId: string, isBlack: boolean) => {
    const isPressed = Boolean(pressedNotes[noteId]) || highlightedNote === noteId;
    const isCorrect = correctNotes.includes(noteId);
    const isWrong = wrongNotes.includes(noteId);
    const isSelected = selectedNotes.includes(noteId);
    const isInScale = scaleNotes.includes(noteId);

    let extraClass = '';
    if (isCorrect) {
      extraClass = isBlack
        ? '!bg-gradient-to-b !from-emerald-400 !to-emerald-600 ring-1 ring-emerald-300/80'
        : '!bg-gradient-to-b !from-emerald-100 !to-emerald-300 ring-1 ring-emerald-400/70';
    } else if (isWrong) {
      extraClass = isBlack
        ? '!bg-gradient-to-b !from-rose-400 !to-rose-600 ring-1 ring-rose-300/80'
        : '!bg-gradient-to-b !from-rose-100 !to-rose-300 ring-1 ring-rose-400/70';
    } else if (isSelected) {
      extraClass = isBlack
        ? '!bg-gradient-to-b !from-[#E5C98E] !to-[#B58E4A] !text-[#0B0B0D] ring-1 ring-[#F3DFB0]/80'
        : '!bg-gradient-to-b !from-[#F6E9CB] !to-[#DFBF7F] ring-1 ring-[#D6B370]';
    } else if (isPressed) {
      extraClass = isBlack
        ? '!bg-gradient-to-b !from-[#E5C98E] !to-[#C29B53] !text-[#0B0B0D]'
        : '!bg-gradient-to-b !from-[#F8EED8] !to-[#E2C383]';
    }

    return { isPressed, isInScale, isSelected, isCorrect, isWrong, extraClass };
  };

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div
        className={`relative mx-auto select-none rounded-2xl border border-white/[0.08] bg-[#0B0B0E] p-3 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.9)] ${
          whiteKeys.length > 11 ? 'min-w-[640px]' : 'min-w-[420px] max-w-2xl'
        }`}
      >
        {/* Classic concert grand burgundy felt strip */}
        <div className="mb-1.5 h-[5px] w-full rounded-full bg-gradient-to-r from-[#45171D] via-[#7A2430] to-[#45171D]" />

        <div className={`relative w-full ${compact ? 'h-36 sm:h-40' : 'h-44 sm:h-52'}`}>
          {/* White keys */}
          <div className="flex h-full w-full gap-[3px]">
            {whiteKeys.map((note) => {
              const state = getKeyVisualState(note.id, false);
              return (
                <button
                  key={note.id}
                  type="button"
                  disabled={disabled}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    triggerNote(note.id);
                  }}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    triggerNote(note.id);
                  }}
                  className={`piano-white-key relative flex flex-1 flex-col items-center justify-end rounded-b-lg pb-2.5 text-zinc-700 focus:outline-none ${
                    state.isPressed ? 'pressed' : ''
                  } ${state.extraClass}`}
                >
                  {state.isInScale && (
                    <span className="mb-1.5 h-2 w-2 rounded-full bg-[#B58E4A]" />
                  )}
                  <span className="text-[11px] font-semibold tracking-tight sm:text-xs">
                    {getNoteLabel(note.id, notation)}
                  </span>
                  {showKeyBindings && note.keyBinding && (
                    <span className="mt-0.5 rounded bg-zinc-900/10 px-1 font-mono-num text-[9px] font-medium text-zinc-500">
                      {note.keyBinding}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Black keys */}
          {blackKeysWithPosition.map(({ note, leftPercent }) => {
            const state = getKeyVisualState(note.id, true);
            return (
              <button
                key={note.id}
                type="button"
                disabled={disabled}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  triggerNote(note.id);
                }}
                onTouchStart={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  triggerNote(note.id);
                }}
                style={{
                  left: `calc(${leftPercent}% - ${blackKeyWidthPercent / 2}%)`,
                  width: `${blackKeyWidthPercent}%`,
                }}
                className={`piano-black-key absolute top-0 z-10 flex h-[60%] flex-col items-center justify-end rounded-b-md pb-2 text-zinc-300 focus:outline-none ${
                  state.isPressed ? 'pressed' : ''
                } ${state.extraClass}`}
              >
                {state.isInScale && (
                  <span className="mb-1 h-1.5 w-1.5 rounded-full bg-[#E5C98E]" />
                )}
                <span className="text-[9px] font-medium tracking-tight sm:text-[10px]">
                  {getNoteLabel(note.id, notation)}
                </span>
                {showKeyBindings && note.keyBinding && (
                  <span className="mt-0.5 font-mono-num text-[8px] text-zinc-500">
                    {note.keyBinding}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
