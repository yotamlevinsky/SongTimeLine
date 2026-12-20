import type {
  DynamicsLevel,
  MoodType,
  PitchLevel,
  TempoLevel,
  TextureType,
  TimbreType
} from '../../types/music';

export type InstrumentFamily = Exclude<TimbreType, 'voice'>;

export type Role = 'lead' | 'support' | 'bed' | 'equal';

export interface InstrumentPart {
  family: InstrumentFamily;
  role: Role;
  prominence: number;
  registers: PitchLevel[];
}

export interface VocalPart {
  registers: PitchLevel[];
}

export type TextKind = 'lyrics' | 'direction';
export type Language = 'he' | 'en' | 'mixed' | 'other' | 'none';

/** A free-text element after classification. */
export interface TextItem {
  id: string;
  start: number;
  kind: TextKind;
  /** Lyrics: exact user words. Direction: cleaned (translated, negations removed). */
  text: string;
  language: Language;
  /** Direction mentions an overall genre/identity (placed in the opening identity line). */
  global: boolean;
  /** Could not be classified with confidence; defaulted to direction. */
  ambiguous: boolean;
  /** Original text as typed. */
  original: string;
}

export interface Segment {
  index: number;
  start: number;
  end: number;

  // Values defined by elements active in this segment (null = unspecified here)
  dynamics: DynamicsLevel | null;
  tempo: TempoLevel | null;
  texture: TextureType | null;
  moods: MoodType[];
  globalRegisters: PitchLevel[];

  // Effective state after carrying unspecified values forward
  effDynamics: DynamicsLevel | null;
  effTempo: TempoLevel | null;
  effTexture: TextureType | null;
  effMoods: MoodType[];
  instruments: InstrumentPart[];
  vocal: VocalPart | null;

  texts: TextItem[];
  energy: number | null;
  conflicts: string[];
}

export type NoteKind = 'warning' | 'assumption' | 'verify' | 'info';

export interface Note {
  kind: NoteKind;
  text: string;
}

export interface ArrangementEntry {
  label: string;
  start: number;
  end: number;
  summary: string;
  energy: number | null;
}

export interface AcceptanceCheck {
  priority: 'must' | 'should';
  text: string;
}

export interface SunoPrompt {
  /** Ready-to-paste Style field (English). */
  style: string;
  /** Lyrics field with section labels; null when the user supplied no lyrics. */
  lyrics: string | null;
  /** Exclude field; empty string when nothing needs excluding. */
  exclude: string;
  /** Whether Suno's Instrumental option should be on. */
  instrumental: boolean;
  /** Human-readable arrangement map (not for pasting into Suno). */
  arrangement: ArrangementEntry[];
  notes: Note[];
  acceptance: AcceptanceCheck[];
  /** Controls to verify in the Suno interface. */
  controls: string[];
}
