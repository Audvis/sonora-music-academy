import React from 'react';
import { getNoteLabel, NOTE_MAP } from '../data/musicTheory';
import { NotationMode } from '../types/music';

interface MusicalStaffProps {
  noteId: string;
  notation: NotationMode;
  showLabel?: boolean;
  status?: 'idle' | 'correct' | 'wrong';
  onReplay?: () => void;
}

/**
 * Accurate SVG Treble Clef (Clave de Sol) Staff.
 * Staff lines sit at diatonic steps:
 * E4 (step 2) -> y = 136
 * G4 (step 4) -> y = 116
 * B4 (step 6) -> y = 96
 * D5 (step 8) -> y = 76
 * F5 (step 10) -> y = 56
 * Formula: y = 156 - step * 10
 */
export const MusicalStaff: React.FC<MusicalStaffProps> = ({
  noteId,
  notation,
  showLabel = false,
  status = 'idle',
  onReplay,
}) => {
  const note = NOTE_MAP[noteId] ?? NOTE_MAP['C4'];
  const step = note.staffStep;
  const noteY = 156 - step * 10;
  const noteX = 195;
  const stemUp = step < 6;

  // Ledger lines needed below E4 (step <= 0) or above F5 (step >= 12)
  const ledgerLines: number[] = [];
  if (step <= 0) {
    for (let s = 0; s >= step; s -= 2) {
      ledgerLines.push(156 - s * 10);
    }
  } else if (step >= 12) {
    for (let s = 12; s <= step; s += 2) {
      ledgerLines.push(156 - s * 10);
    }
  }

  const noteFill =
    status === 'correct'
      ? '#34d399'
      : status === 'wrong'
      ? '#fb7185'
      : '#22d3ee';

  const glowColor =
    status === 'correct'
      ? 'rgba(52, 211, 153, 0.55)'
      : status === 'wrong'
      ? 'rgba(251, 113, 133, 0.55)'
      : 'rgba(34, 211, 238, 0.55)';

  return (
    <div
      onClick={onReplay}
      role={onReplay ? 'button' : undefined}
      tabIndex={onReplay ? 0 : undefined}
      onKeyDown={(e) => {
        if (onReplay && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onReplay();
        }
      }}
      title={onReplay ? 'Haz clic para escuchar la nota' : undefined}
      className={`relative mx-auto flex w-full max-w-md flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#0c0c1c]/90 px-4 py-3 shadow-inner transition-all ${
        onReplay ? 'cursor-pointer hover:border-cyan-400/40 hover:bg-[#101028]' : ''
      }`}
    >
      <svg
        viewBox="0 0 340 190"
        className="h-44 w-full max-w-[340px] select-none overflow-visible"
        aria-label={`Pentagrama mostrando una nota`}
      >
        <defs>
          <filter id="noteGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 5 Staff lines */}
        {[56, 76, 96, 116, 136].map((y) => (
          <line
            key={y}
            x1="28"
            y1={y}
            x2="312"
            y2={y}
            stroke="rgba(226, 232, 240, 0.34)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ))}

        {/* Bar lines at ends */}
        <line
          x1="28"
          y1="56"
          x2="28"
          y2="136"
          stroke="rgba(226, 232, 240, 0.45)"
          strokeWidth="2.5"
        />
        <line
          x1="312"
          y1="56"
          x2="312"
          y2="136"
          stroke="rgba(226, 232, 240, 0.45)"
          strokeWidth="2.5"
        />

        {/* Stylized Treble Clef (Clave de Sol) */}
        <g transform="translate(46, 20)" fill="none" stroke="#e2e8f0" strokeLinecap="round">
          {/* Vertical spine */}
          <path
            d="M 22 14 C 31 12, 34 26, 24 44 C 12 64, 5 76, 5 94 C 5 113, 18 122, 30 118 C 42 114, 46 98, 37 88 C 28 79, 15 84, 15 95 C 15 103, 21 107, 26 105"
            strokeWidth="3.2"
          />
          <path
            d="M 22 14 C 15 17, 16 32, 23 56 L 28 126 C 29 138, 21 143, 14 140 C 10 138, 9 133, 13 130"
            strokeWidth="3"
          />
          <circle cx="13" cy="133" r="3.4" fill="#e2e8f0" stroke="none" />
        </g>

        {/* Ledger lines */}
        {ledgerLines.map((ly) => (
          <line
            key={ly}
            x1={noteX - 22}
            y1={ly}
            x2={noteX + 22}
            y2={ly}
            stroke="rgba(226, 232, 240, 0.65)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        ))}

        {/* Sharp accidental */}
        {note.isSharp && (
          <text
            x={noteX - 30}
            y={noteY + 8}
            fill={noteFill}
            fontSize="28"
            fontWeight="700"
            style={{ filter: `drop-shadow(0 0 8px ${glowColor})` }}
          >
            ♯
          </text>
        )}

        {/* Note stem */}
        <line
          x1={stemUp ? noteX + 10.5 : noteX - 10.5}
          y1={noteY}
          x2={stemUp ? noteX + 10.5 : noteX - 10.5}
          y2={stemUp ? noteY - 46 : noteY + 46}
          stroke={noteFill}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Notehead */}
        <ellipse
          cx={noteX}
          cy={noteY}
          rx="12.5"
          ry="9"
          transform={`rotate(-18 ${noteX} ${noteY})`}
          fill={noteFill}
          filter="url(#noteGlow)"
        />
        {/* Inner shine */}
        <ellipse
          cx={noteX - 3}
          cy={noteY - 2}
          rx="4"
          ry="2.2"
          transform={`rotate(-18 ${noteX} ${noteY})`}
          fill="rgba(255,255,255,0.45)"
        />
      </svg>

      {showLabel && (
        <div
          className={`-mt-2 rounded-full px-3 py-0.5 text-xs font-bold tracking-wide ${
            status === 'correct'
              ? 'bg-emerald-500/20 text-emerald-300'
              : status === 'wrong'
              ? 'bg-rose-500/20 text-rose-300'
              : 'bg-cyan-500/20 text-cyan-300'
          }`}
        >
          {getNoteLabel(noteId, notation, true)}
        </div>
      )}
    </div>
  );
};
