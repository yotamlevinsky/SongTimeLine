import type {
  DynamicsLevel,
  MoodType,
  PitchLevel,
  TempoLevel,
  TextureType
} from '../../types/music';
import type { InstrumentFamily, Role } from './types';

/**
 * Musical vocabulary distilled from the Suno v6 Technical Prompt Engineering Handbook.
 * Phrases describe observable musical behaviour (handbook 5.4), not abstract quality words.
 * None of these are Suno "tokens"; they are descriptive language (handbook 6, [H]).
 */

// ---------- Ordinal scales (low -> high) ----------

export const DYNAMICS_ORDER: readonly DynamicsLevel[] = ['pp', 'p', 'mp', 'mf', 'f', 'ff'];
export const TEMPO_ORDER: readonly TempoLevel[] = ['largo', 'adagio', 'andante', 'moderato', 'allegro', 'presto'];
export const TEXTURE_ORDER: readonly TextureType[] = ['sparse', 'light', 'moderate', 'rich', 'dense'];

/** Number of scale steps between two overlapping values that we treat as contradictory. */
export const CONFLICT_SPREAD = 3;

// ---------- Dynamics: performance intensity, not mastering loudness (handbook 6.10) ----------

export const DYNAMICS: Record<DynamicsLevel, { adj: string; energy: number }> = {
  pp: { adj: 'very soft', energy: 0.05 },
  p: { adj: 'soft', energy: 0.2 },
  mp: { adj: 'moderately soft', energy: 0.4 },
  mf: { adj: 'moderately strong', energy: 0.6 },
  f: { adj: 'strong', energy: 0.8 },
  ff: { adj: 'very strong, full-force', energy: 1 }
};

// ---------- Tempo: BPM is a suggested starting point, labelled as such (handbook 14.2) ----------

export const TEMPO: Record<TempoLevel, { bpm: number; phrase: string; energy: number }> = {
  largo: { bpm: 54, phrase: 'very slow, broad and unhurried', energy: 0.1 },
  adagio: { bpm: 70, phrase: 'slow, calm pace', energy: 0.25 },
  andante: { bpm: 90, phrase: 'relaxed walking pace', energy: 0.4 },
  moderato: { bpm: 112, phrase: 'steady moderate pace', energy: 0.55 },
  allegro: { bpm: 136, phrase: 'brisk and lively', energy: 0.8 },
  presto: { bpm: 172, phrase: 'very fast, racing', energy: 1 }
};

// ---------- Pitch register ----------

export const REGISTER: Record<PitchLevel, string> = {
  'very-low': 'very low register',
  low: 'low register',
  mid: 'mid register',
  high: 'high register',
  'very-high': 'very high register'
};

// ---------- Texture: layers and event density (handbook 6.9) ----------

export const TEXTURE: Record<TextureType, { adj: string; energy: number; production: string }> = {
  sparse: {
    adj: 'sparse, with few layers and audible space',
    energy: 0.1,
    production: 'natural close room sound, open and uncluttered mix'
  },
  light: {
    adj: 'light and transparent',
    energy: 0.3,
    production: 'natural room sound, airy and uncluttered mix'
  },
  moderate: {
    adj: 'moderately layered, with clear roles',
    energy: 0.5,
    production: 'balanced mix with clear separation between instruments'
  },
  rich: {
    adj: 'rich and layered',
    energy: 0.75,
    production: 'wide stereo image with clear separation so layers do not mask each other'
  },
  dense: {
    adj: 'dense and full, with many simultaneous layers',
    energy: 0.95,
    production: 'wide stereo image, careful separation between layers, controlled low end'
  }
};

// ---------- Mood: valence/arousal plus concrete musical treatment (handbook 6.8) ----------

export const MOOD: Record<MoodType, { adj: string; arousal: number; treatment: string }> = {
  happy: {
    adj: 'happy and bright',
    arousal: 0.65,
    treatment: 'bright major-key colour, buoyant rhythm, upward melodic contour'
  },
  sad: {
    adj: 'sad and melancholic',
    arousal: 0.2,
    treatment: 'minor-key colour, descending melodic lines, restrained phrasing'
  },
  energetic: {
    adj: 'energetic and driving',
    arousal: 0.9,
    treatment: 'accented propulsive pulse, high rhythmic activity'
  },
  calm: {
    adj: 'calm and peaceful',
    arousal: 0.1,
    treatment: 'soft attacks, spacious phrasing, stable consonant harmony'
  },
  mysterious: {
    adj: 'mysterious and suspenseful',
    arousal: 0.35,
    treatment: 'minor-modal ambiguity, unresolved harmony, sparse low-register details'
  },
  dramatic: {
    adj: 'dramatic and intense',
    arousal: 0.8,
    treatment: 'strong dynamic contrast, tense harmony, expressive swells'
  },
  playful: {
    adj: 'playful and whimsical',
    arousal: 0.65,
    treatment: 'light staccato articulation, bouncy syncopation, quirky melodic turns'
  }
};

/** Mood pairs that cannot both describe the same moment (handbook 4.3 / 12 conflict detection). */
export const OPPOSING_MOODS: ReadonlyArray<readonly [MoodType, MoodType]> = [
  ['calm', 'energetic'],
  ['sad', 'energetic']
];

// ---------- Instruments: name + role + articulation (handbook 6.6) ----------

export interface InstrumentSpec {
  name: string;
  roles: Record<Exclude<Role, 'equal'>, string>;
  /** Articulation when overall energy is low / high. */
  soft: string;
  firm: string;
}

export const INSTRUMENTS: Record<InstrumentFamily, InstrumentSpec> = {
  strings: {
    name: 'strings',
    roles: {
      lead: 'featured melodic line',
      support: 'sustained harmonic support',
      bed: 'soft sustained bed'
    },
    soft: 'legato, gently bowed',
    firm: 'driving, strongly articulated bowing'
  },
  brass: {
    name: 'brass',
    roles: {
      lead: 'main theme',
      support: 'sustained chords and short accents',
      bed: 'soft distant held chords'
    },
    soft: 'muted and gentle',
    firm: 'bold and accented'
  },
  woodwinds: {
    name: 'woodwinds',
    roles: {
      lead: 'light featured melody',
      support: 'countermelodies and ornaments',
      bed: 'soft sustained tones'
    },
    soft: 'breathy and gentle',
    firm: 'bright and agile'
  },
  piano: {
    name: 'piano',
    roles: {
      lead: 'main melodic figure',
      support: 'chordal accompaniment',
      bed: 'sparse harmonic support'
    },
    soft: 'soft touch',
    firm: 'strong, full-chord attack'
  },
  guitar: {
    name: 'guitar',
    roles: {
      lead: 'main melodic line',
      support: 'rhythmic or arpeggiated accompaniment',
      bed: 'quiet, light picking'
    },
    soft: 'gently fingerpicked',
    firm: 'strummed and driving'
  },
  drums: {
    name: 'drums',
    roles: {
      lead: 'prominent groove',
      support: 'steady supporting groove',
      bed: 'subtle understated pulse'
    },
    soft: 'soft brushed feel',
    firm: 'strong backbeat, powerful hits'
  },
  synth: {
    name: 'synthesizer',
    roles: {
      lead: 'synth lead melody',
      support: 'chordal or arpeggiated layer',
      bed: 'evolving pad'
    },
    soft: 'warm, soft pads',
    firm: 'pulsing and bright'
  }
};

/** Words used to detect which instrument family a free-text exclusion refers to. */
export const FAMILY_PATTERNS: ReadonlyArray<readonly [InstrumentFamily | 'vocals', RegExp]> = [
  ['drums', /\b(drums?|percussion|beats?|kick|snare)\b/i],
  ['guitar', /\bguitars?\b/i],
  ['piano', /\b(piano|keys|keyboard)\b/i],
  ['strings', /\b(strings?|violins?|cellos?|violas?)\b/i],
  ['brass', /\b(brass|trumpets?|trombones?|horns?)\b/i],
  ['woodwinds', /\b(woodwinds?|flutes?|clarinets?|saxophones?|sax|oboes?)\b/i],
  ['synth', /\b(synth(?:esizers?)?|electronic sounds?)\b/i],
  ['vocals', /\b(vocals?|voices?|singing|singers?|choir|lyrics|humming)\b/i]
];
