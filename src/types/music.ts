export type DifficultyId = 'beginner' | 'intermediate' | 'advanced' | 'master';

export type SkillCategory = 'reading' | 'ear' | 'rhythm' | 'harmony';

export type ExerciseKind =
  | 'staff'
  | 'chord-builder'
  | 'rhythm'
  | 'melody-memory'
  | 'ear-training';

export type NotationMode = 'solfege' | 'anglo';

export type InstrumentId = 'piano' | 'neon-synth' | 'rhodes' | 'retro-organ';

export type AppTab = 'learn' | 'studio' | 'blitz' | 'progress' | 'pricing';

export interface NoteDefinition {
  id: string; // e.g. 'C4', 'C#4'
  midi: number;
  freq: number;
  anglo: string; // 'C', 'C#'
  solfege: string; // 'Do', 'Do#'
  octave: number;
  isSharp: boolean;
  /** Diatonic step offset relative to C4 (C4=0, D4=1, E4=2, ..., C5=7) for SVG treble staff */
  staffStep: number;
  keyBinding?: string;
}

export interface StaffQuestion {
  kind: 'staff';
  id: string;
  prompt: string;
  targetNote: string; // e.g. 'E4'
  playMode: 'piano' | 'choices';
  choices?: string[];
  hint: string;
  explanation: string;
}

export interface ChordBuilderQuestion {
  kind: 'chord-builder';
  id: string;
  prompt: string;
  chordName: string;
  chordSymbol: string;
  targetNotes: string[]; // e.g. ['C4', 'E4', 'G4']
  hint: string;
  explanation: string;
}

export type RhythmFigureId = 'whole' | 'half' | 'quarter' | 'eighth' | 'rest';

export interface RhythmFigureInfo {
  id: RhythmFigureId;
  name: string;
  beatsLabel: string;
  beats: number;
  description: string;
}

export type TheoryVisual =
  | {
      type: 'staff-notes';
      notes: string[];
      caption?: string;
    }
  | {
      type: 'rhythm-figures';
      figures: RhythmFigureInfo[];
      bpm?: number;
      demoBeats?: number[];
      demoDurations?: number[];
      demoLabel?: string;
      caption?: string;
    }
  | {
      type: 'scale-strip';
      notes: string[];
      highlightNotes?: string[];
      caption?: string;
    }
  | {
      type: 'chord-preview';
      chordSymbol: string;
      chordName: string;
      notes: string[];
      caption?: string;
    };

export interface TheorySlide {
  id: string;
  tag: string;
  title: string;
  paragraphs: string[];
  keyPoints?: string[];
  visual?: TheoryVisual;
}

export interface RhythmQuestion {
  kind: 'rhythm';
  id: string;
  title: string;
  prompt: string;
  bpm: number;
  /** Beats in 0-based quarter-note units within a 4-beat bar (e.g. [0] whole, [0, 2] half, [0, 1, 2, 3] quarters) */
  targetBeats: number[];
  /** Optional duration in beats for each targetBeat (e.g. [4] for whole note, [2, 2] for two half notes) */
  beatDurations?: number[];
  totalBeats: number; // usually 4
  explanation: string;
}

export interface MelodyMemoryQuestion {
  kind: 'melody-memory';
  id: string;
  prompt: string;
  sequence: string[]; // e.g. ['C4', 'E4', 'G4', 'E4']
  showVisualCue: boolean; // true = highlights keys during playback, false = pure ear mode
  tempoMs: number;
  hint: string;
  explanation: string;
}

export interface EarOption {
  id: string;
  label: string;
  sublabel?: string;
}

export interface EarTrainingQuestion {
  kind: 'ear-training';
  id: string;
  prompt: string;
  audioType: 'interval' | 'chord' | 'scale' | 'progression';
  /** For interval/chord/scale: array of note IDs. For progression: array of chord note arrays */
  notes: string[] | string[][];
  correctOptionId: string;
  options: EarOption[];
  hint: string;
  explanation: string;
}

export type ExerciseQuestion =
  | StaffQuestion
  | ChordBuilderQuestion
  | RhythmQuestion
  | MelodyMemoryQuestion
  | EarTrainingQuestion;

export interface ExerciseModule {
  id: string;
  moduleId?: string;
  chapterNumber?: number;
  chapterBadge?: string;
  isExam?: boolean;
  passThreshold?: number;
  focusLabel?: string;
  title: string;
  subtitle: string;
  description: string;
  difficulty: DifficultyId;
  category: SkillCategory;
  kind: ExerciseKind;
  isPro: boolean;
  xpReward: number;
  estimatedMinutes: number;
  theory?: TheorySlide[];
  questions: ExerciseQuestion[];
}

export interface ScaleModule {
  id: string;
  number: number;
  badge: string;
  title: string;
  keySignature: string;
  scaleNotes: string[];
  highlightNotes?: string[];
  tagline: string;
  description: string;
  difficulty: DifficultyId;
  accentColor: string;
  tierLabel: string;
  isPro: boolean;
  lessons: ExerciseModule[];
}

export interface DifficultyLevelMeta {
  id: DifficultyId;
  name: string;
  tagline: string;
  badge: string;
  gradient: string;
  accentColor: string;
  tierLabel: string;
  description: string;
}

export interface ModuleProgress {
  completed: boolean;
  stars: number; // 1 to 3
  bestAccuracy: number; // 0 to 100
  attempts: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpBonus: number;
  isPro?: boolean;
}

export interface UserProgress {
  xp: number;
  streak: number;
  hearts: number;
  maxHearts: number;
  isPro: boolean;
  proPlan: 'monthly' | 'annual' | null;
  notation: NotationMode;
  muted: boolean;
  blitzHighScore: number;
  dailyCompletedDate: string | null;
  completedModules: Record<string, ModuleProgress>;
  skills: Record<SkillCategory, number>; // 0 to 100
  unlockedAchievements: string[];
  totalExercisesCompleted: number;
  perfectExercises: number;
}
