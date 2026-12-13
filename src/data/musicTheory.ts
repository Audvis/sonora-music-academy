import { InstrumentId, NotationMode, NoteDefinition } from '../types/music';

const NOTE_BASE = [
  { anglo: 'C', solfege: 'Do', isSharp: false, stepInOctave: 0 },
  { anglo: 'C#', solfege: 'Do#', isSharp: true, stepInOctave: 0 },
  { anglo: 'D', solfege: 'Re', isSharp: false, stepInOctave: 1 },
  { anglo: 'D#', solfege: 'Re#', isSharp: true, stepInOctave: 1 },
  { anglo: 'E', solfege: 'Mi', isSharp: false, stepInOctave: 2 },
  { anglo: 'F', solfege: 'Fa', isSharp: false, stepInOctave: 3 },
  { anglo: 'F#', solfege: 'Fa#', isSharp: true, stepInOctave: 3 },
  { anglo: 'G', solfege: 'Sol', isSharp: false, stepInOctave: 4 },
  { anglo: 'G#', solfege: 'Sol#', isSharp: true, stepInOctave: 4 },
  { anglo: 'A', solfege: 'La', isSharp: false, stepInOctave: 5 },
  { anglo: 'A#', solfege: 'La#', isSharp: true, stepInOctave: 5 },
  { anglo: 'B', solfege: 'Si', isSharp: false, stepInOctave: 6 },
];

const KEY_BINDINGS: Record<string, string> = {
  C4: 'A',
  'C#4': 'W',
  D4: 'S',
  'D#4': 'E',
  E4: 'D',
  F4: 'F',
  'F#4': 'T',
  G4: 'G',
  'G#4': 'Y',
  A4: 'H',
  'A#4': 'U',
  B4: 'J',
  C5: 'K',
  'C#5': 'O',
  D5: 'L',
  'D#5': 'P',
  E5: ';',
};

// Build C4 (MIDI 60) through C6 (MIDI 84)
export const NOTES: NoteDefinition[] = Array.from({ length: 25 }, (_, i) => {
  const midi = 60 + i;
  const semitone = i % 12;
  const octave = 4 + Math.floor(i / 12);
  const base = NOTE_BASE[semitone];
  const id = `${base.anglo}${octave}`;
  const freq = Number((440 * Math.pow(2, (midi - 69) / 12)).toFixed(2));
  const staffStep = (octave - 4) * 7 + base.stepInOctave;

  return {
    id,
    midi,
    freq,
    anglo: base.anglo,
    solfege: base.solfege,
    octave,
    isSharp: base.isSharp,
    staffStep,
    keyBinding: KEY_BINDINGS[id],
  };
});

export const NOTE_MAP: Record<string, NoteDefinition> = Object.fromEntries(
  NOTES.map((n) => [n.id, n])
);

export function getNoteLabel(
  noteId: string,
  notation: NotationMode,
  withOctave = false
): string {
  const note = NOTE_MAP[noteId];
  if (!note) return noteId;
  const base = notation === 'solfege' ? note.solfege : note.anglo;
  return withOctave ? `${base}${note.octave}` : base;
}

export function getPitchClass(noteId: string): number {
  const note = NOTE_MAP[noteId];
  return note ? note.midi % 12 : -1;
}

export interface ScaleDefinition {
  id: string;
  name: string;
  intervals: number[];
  mood: string;
  isPro?: boolean;
}

export const SCALES: ScaleDefinition[] = [
  {
    id: 'major',
    name: 'Mayor (Jónica)',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    mood: 'Alegre, brillante y luminosa',
  },
  {
    id: 'minor',
    name: 'Menor Natural',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    mood: 'Melancólica, emotiva y profunda',
  },
  {
    id: 'pentatonic-major',
    name: 'Pentatónica Mayor',
    intervals: [0, 2, 4, 7, 9],
    mood: 'Pop, folk y melodías abiertas',
  },
  {
    id: 'pentatonic-minor',
    name: 'Pentatónica Menor',
    intervals: [0, 3, 5, 7, 10],
    mood: 'Rock, funk e improvisación',
    isPro: true,
  },
  {
    id: 'blues',
    name: 'Escala de Blues',
    intervals: [0, 3, 5, 6, 7, 10],
    mood: 'Expresiva, soul y con tensión',
    isPro: true,
  },
  {
    id: 'dorian',
    name: 'Modo Dórico',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    mood: 'Jazz, neo-soul y cinematográfico',
    isPro: true,
  },
];

export const ROOT_NOTES = [
  { pitch: 0, anglo: 'C', solfege: 'Do' },
  { pitch: 2, anglo: 'D', solfege: 'Re' },
  { pitch: 4, anglo: 'E', solfege: 'Mi' },
  { pitch: 5, anglo: 'F', solfege: 'Fa' },
  { pitch: 7, anglo: 'G', solfege: 'Sol' },
  { pitch: 9, anglo: 'A', solfege: 'La' },
  { pitch: 11, anglo: 'B', solfege: 'Si' },
];

export function getScaleNoteIds(rootPitch: number, intervals: number[]): string[] {
  const allowed = new Set(intervals.map((step) => (rootPitch + step) % 12));
  return NOTES.filter((n) => allowed.has(n.midi % 12)).map((n) => n.id);
}

interface ChordPattern {
  suffixAnglo: string;
  suffixSpanish: string;
  intervals: number[];
}

const CHORD_PATTERNS: ChordPattern[] = [
  { suffixAnglo: '', suffixSpanish: 'Mayor', intervals: [0, 4, 7] },
  { suffixAnglo: 'm', suffixSpanish: 'Menor', intervals: [0, 3, 7] },
  { suffixAnglo: 'dim', suffixSpanish: 'Disminuido', intervals: [0, 3, 6] },
  { suffixAnglo: 'aug', suffixSpanish: 'Aumentado', intervals: [0, 4, 8] },
  { suffixAnglo: 'sus2', suffixSpanish: 'Sus2', intervals: [0, 2, 7] },
  { suffixAnglo: 'sus4', suffixSpanish: 'Sus4', intervals: [0, 5, 7] },
  { suffixAnglo: 'maj7', suffixSpanish: 'Maj7', intervals: [0, 4, 7, 11] },
  { suffixAnglo: '7', suffixSpanish: '7 (Dominante)', intervals: [0, 4, 7, 10] },
  { suffixAnglo: 'm7', suffixSpanish: 'Menor 7', intervals: [0, 3, 7, 10] },
];

export function detectChord(noteIds: string[], notation: NotationMode): string | null {
  const uniquePitches = Array.from(
    new Set(noteIds.map((id) => getPitchClass(id)).filter((p) => p >= 0))
  ).sort((a, b) => a - b);

  if (uniquePitches.length < 3) return null;

  for (const root of uniquePitches) {
    const normalized = uniquePitches
      .map((p) => (p - root + 12) % 12)
      .sort((a, b) => a - b);

    for (const pattern of CHORD_PATTERNS) {
      if (
        normalized.length === pattern.intervals.length &&
        normalized.every((val, idx) => val === pattern.intervals[idx])
      ) {
        const rootBase = NOTE_BASE[root];
        if (notation === 'solfege') {
          return `${rootBase.solfege} ${pattern.suffixSpanish}`;
        }
        return `${rootBase.anglo}${pattern.suffixAnglo} (${rootBase.solfege} ${pattern.suffixSpanish})`;
      }
    }
  }
  return null;
}

export interface InstrumentMeta {
  id: InstrumentId;
  name: string;
  tagline: string;
  isPro: boolean;
  accent: string;
}

export const INSTRUMENTS: InstrumentMeta[] = [
  {
    id: 'piano',
    name: 'Piano Acústico',
    tagline: 'Cálido y equilibrado',
    isPro: false,
    accent: 'from-[#F5F3EE] to-[#C8C2B6]',
  },
  {
    id: 'neon-synth',
    name: 'Synth Analógico',
    tagline: 'Brillante y atmosférico',
    isPro: true,
    accent: 'from-[#D6B370] to-[#B58E4A]',
  },
  {
    id: 'rhodes',
    name: 'Rhodes Lo-Fi',
    tagline: 'Suave tipo electric piano',
    isPro: true,
    accent: 'from-[#C89D7C] to-[#9E7052]',
  },
  {
    id: 'retro-organ',
    name: 'Órgano Vintage',
    tagline: 'Armónicos profundos',
    isPro: true,
    accent: 'from-[#7BC4A4] to-[#4E9C7B]',
  },
];

export interface MusicianRank {
  name: string;
  minXp: number;
  maxXp: number;
  badgeColor: string;
}

export const RANKS: MusicianRank[] = [
  { name: 'Aprendiz del Ritmo', minXp: 0, maxXp: 250, badgeColor: 'from-[#E8E4DA] to-[#C6C0B4]' },
  { name: 'Explorador Melódico', minXp: 250, maxXp: 700, badgeColor: 'from-[#7BC4A4] to-[#4E9C7B]' },
  { name: 'Arreglista Creativo', minXp: 700, maxXp: 1500, badgeColor: 'from-[#C89D7C] to-[#9E7052]' },
  { name: 'Virtuoso del Oído', minXp: 1500, maxXp: 3000, badgeColor: 'from-[#E5C98E] to-[#C29B53]' },
  { name: 'Maestro de Sonora', minXp: 3000, maxXp: 99999, badgeColor: 'from-[#F3DFA9] via-[#D6B370] to-[#A8823D]' },
];

export function getRankForXp(xp: number): MusicianRank {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXp) return RANKS[i];
  }
  return RANKS[0];
}
