import React, { useId } from 'react';
import { getNoteLabel, NOTE_MAP } from '../data/musicTheory';
import { NotationMode } from '../types/music';

interface MusicalStaffProps {
  noteId: string;
  notation: NotationMode;
  showLabel?: boolean;
  status?: 'idle' | 'correct' | 'wrong';
  onReplay?: () => void;
}

function getLedgerLines(step: number): number[] {
  const lines: number[] = [];
  if (step <= 0) {
    for (let s = 0; s >= step; s -= 2) {
      lines.push(156 - s * 10);
    }
  } else if (step >= 12) {
    for (let s = 12; s <= step; s += 2) {
      lines.push(156 - s * 10);
    }
  }
  return lines;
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
  const filterId = `noteGlow-${useId().replace(/:/g, '')}`;
  const note = NOTE_MAP[noteId] ?? NOTE_MAP['C4'];
  const step = note.staffStep;
  const noteY = 156 - step * 10;
  const noteX = 195;
  const stemUp = step < 6;
  const ledgerLines = getLedgerLines(step);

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
        aria-label="Pentagrama mostrando una nota"
      >
        <defs>
          <filter id={filterId} x="-40%" y="-40%" width="180%" height="180%">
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
          filter={`url(#${filterId})`}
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

interface MelodyStaffProps {
  notes: string[];
  notation: NotationMode;
  status?: 'idle' | 'correct' | 'wrong';
  activeIndex?: number;
  title?: string;
  onReplay?: () => void;
  onNoteClick?: (noteId: string, index: number) => void;
}

/**
 * Multi-note Treble Clef Staff for displaying a full melodic phrase in order.
 */
export const MelodyStaff: React.FC<MelodyStaffProps> = ({
  notes,
  notation,
  status = 'idle',
  activeIndex = -1,
  title,
  onReplay,
  onNoteClick,
}) => {
  const filterId = `melodyGlow-${useId().replace(/:/g, '')}`;
  const firstNoteX = 132;
  const noteSpacing = notes.length >= 6 ? 68 : 76;
  const minRightBarX = 360;
  const neededRightBarX =
    firstNoteX + Math.max(1, notes.length - 1) * noteSpacing + 56;
  const rightBarX = Math.max(minRightBarX, neededRightBarX);
  const svgWidth = rightBarX + 24;

  const getNoteX = (idx: number) => {
    if (notes.length <= 1) {
      return (firstNoteX + (rightBarX - 56)) / 2;
    }
    const stepX = (rightBarX - 56 - firstNoteX) / (notes.length - 1);
    return firstNoteX + idx * stepX;
  };

  const baseFill =
    status === 'correct'
      ? '#34d399'
      : status === 'wrong'
      ? '#fbbf24'
      : '#a78bfa';

  const baseGlow =
    status === 'correct'
      ? 'rgba(52, 211, 153, 0.55)'
      : status === 'wrong'
      ? 'rgba(251, 191, 36, 0.55)'
      : 'rgba(167, 139, 250, 0.55)';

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
      title={onReplay ? 'Haz clic para escuchar la melodía completa' : undefined}
      className={`animate-pop-in relative mx-auto flex w-full max-w-2xl flex-col items-center justify-center rounded-2xl border px-4 py-3.5 shadow-inner transition-all ${
        status === 'correct'
          ? 'border-emerald-400/35 bg-[#0c141d]/95'
          : status === 'wrong'
          ? 'border-amber-400/35 bg-[#14111e]/95'
          : 'border-white/10 bg-[#0c0c1c]/90'
      } ${onReplay ? 'cursor-pointer hover:border-cyan-400/50' : ''}`}
    >
      {title && (
        <div className="mb-1 flex w-full items-center justify-between gap-2 px-1">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
              status === 'correct'
                ? 'bg-emerald-500/15 text-emerald-300'
                : status === 'wrong'
                ? 'bg-amber-500/15 text-amber-300'
                : 'bg-cyan-500/15 text-cyan-300'
            }`}
          >
            {title}
          </span>
          <span className="text-[11px] font-medium text-slate-400">
            Haz clic en una nota para escucharla
          </span>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} 214`}
          className="mx-auto h-44 w-full select-none overflow-visible sm:h-48"
          style={{ maxWidth: `${Math.max(420, svgWidth)}px` }}
          aria-label={`Pentagrama con las notas de la melodía: ${notes
            .map((id) => getNoteLabel(id, notation, true))
            .join(', ')}`}
        >
          <defs>
            <filter id={filterId} x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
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
              x1="24"
              y1={y}
              x2={rightBarX}
              y2={y}
              stroke="rgba(226, 232, 240, 0.34)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ))}

          {/* Start bar line */}
          <line
            x1="24"
            y1="56"
            x2="24"
            y2="136"
            stroke="rgba(226, 232, 240, 0.45)"
            strokeWidth="2.5"
          />

          {/* Final double bar line */}
          <line
            x1={rightBarX - 7}
            y1="56"
            x2={rightBarX - 7}
            y2="136"
            stroke="rgba(226, 232, 240, 0.45)"
            strokeWidth="1.8"
          />
          <line
            x1={rightBarX}
            y1="56"
            x2={rightBarX}
            y2="136"
            stroke="rgba(226, 232, 240, 0.65)"
            strokeWidth="4.2"
          />

          {/* Stylized Treble Clef (Clave de Sol) */}
          <g transform="translate(40, 20)" fill="none" stroke="#e2e8f0" strokeLinecap="round">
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

          {/* Melody Notes */}
          {notes.map((noteId, idx) => {
            const note = NOTE_MAP[noteId] ?? NOTE_MAP['C4'];
            const step = note.staffStep;
            const noteY = 156 - step * 10;
            const noteX = getNoteX(idx);
            const stemUp = step < 6;
            const ledgerLines = getLedgerLines(step);
            const isActive = activeIndex === idx;
            const fill = isActive ? '#22d3ee' : baseFill;
            const glow = isActive ? 'rgba(34, 211, 238, 0.75)' : baseGlow;
            const label = getNoteLabel(noteId, notation, true);

            return (
              <g
                key={`${noteId}-${idx}`}
                onClick={(e) => {
                  if (onNoteClick) {
                    e.stopPropagation();
                    onNoteClick(noteId, idx);
                  }
                }}
                className={onNoteClick ? 'cursor-pointer' : undefined}
              >
                {/* Invisible generous hit area for clicking a note */}
                <rect
                  x={noteX - 24}
                  y={24}
                  width={48}
                  height={180}
                  fill="transparent"
                />

                {/* Active playback halo */}
                {isActive && (
                  <circle
                    cx={noteX}
                    cy={noteY}
                    r="21"
                    fill="rgba(34, 211, 238, 0.18)"
                    stroke="rgba(34, 211, 238, 0.6)"
                    strokeWidth="1.5"
                  />
                )}

                {/* Ledger lines */}
                {ledgerLines.map((ly) => (
                  <line
                    key={ly}
                    x1={noteX - 20}
                    y1={ly}
                    x2={noteX + 20}
                    y2={ly}
                    stroke="rgba(226, 232, 240, 0.65)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                ))}

                {/* Sharp accidental */}
                {note.isSharp && (
                  <text
                    x={noteX - 28}
                    y={noteY + 8}
                    fill={fill}
                    fontSize="25"
                    fontWeight="700"
                    style={{ filter: `drop-shadow(0 0 6px ${glow})` }}
                  >
                    ♯
                  </text>
                )}

                {/* Note stem */}
                <line
                  x1={stemUp ? noteX + 9.5 : noteX - 9.5}
                  y1={noteY}
                  x2={stemUp ? noteX + 9.5 : noteX - 9.5}
                  y2={stemUp ? noteY - 44 : noteY + 44}
                  stroke={fill}
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />

                {/* Notehead */}
                <ellipse
                  cx={noteX}
                  cy={noteY}
                  rx="11.5"
                  ry="8.3"
                  transform={`rotate(-18 ${noteX} ${noteY})`}
                  fill={fill}
                  filter={`url(#${filterId})`}
                />

                {/* Inner shine */}
                <ellipse
                  cx={noteX - 2.8}
                  cy={noteY - 1.8}
                  rx="3.6"
                  ry="2"
                  transform={`rotate(-18 ${noteX} ${noteY})`}
                  fill="rgba(255,255,255,0.45)"
                />

                {/* Note label below staff */}
                <text
                  x={noteX}
                  y={196}
                  textAnchor="middle"
                  fill={isActive ? '#67e8f9' : '#cbd5e1'}
                  fontSize="13"
                  fontWeight={isActive ? '800' : '700'}
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

