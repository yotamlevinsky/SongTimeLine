import { DYNAMICS_ORDER, INSTRUMENTS, MOOD, TEMPO_ORDER, TEXTURE_ORDER } from './knowledge';
import type { Note, Segment } from './types';

/**
 * Describes how the piece moves over time. Per the handbook, arrangement is expressed as a
 * sequence of observable state changes (instruments enter, dynamics build), not as a list of
 * adjectives, and not with exact timestamps.
 */

export type Shape = 'steady' | 'rising' | 'falling' | 'arch' | 'dip' | 'varied';

export interface Trajectory {
  shape: Shape;
  peak: number | null;
  low: number | null;
  /** English sentence for the Style field; null when the piece has a single steady state. */
  sentence: string | null;
}

const energyWord = (e: number): string =>
  e < 0.2 ? 'very quiet' : e < 0.4 ? 'gentle' : e < 0.6 ? 'moderate' : e < 0.8 ? 'strong' : 'intense';

export const article = (word: string): string => (/^[aeiou]/i.test(word) ? 'an' : 'a');

const TOLERANCE = 0.05;
const MEANINGFUL = 0.12;

export const analyseTrajectory = (segments: Segment[]): Trajectory => {
  const energies = segments.map(s => s.energy);
  if (segments.length < 2 || energies.some(e => e === null)) {
    return { shape: 'steady', peak: null, low: null, sentence: null };
  }
  const es = energies as number[];
  const max = Math.max(...es);
  const min = Math.min(...es);
  if (max - min < MEANINGFUL) return { shape: 'steady', peak: null, low: null, sentence: null };

  const peak = es.indexOf(max);
  const low = es.indexOf(min);
  const last = es.length - 1;
  const first = es[0];
  const end = es[last];
  const nondecreasing = es.every((e, i) => i === 0 || e >= es[i - 1] - TOLERANCE);
  const nonincreasing = es.every((e, i) => i === 0 || e <= es[i - 1] + TOLERANCE);

  if (nondecreasing && end - first >= MEANINGFUL) {
    return {
      shape: 'rising',
      peak: last,
      low: 0,
      sentence: `Energy rises gradually from ${article(energyWord(first))} ${energyWord(first)} opening to ${article(energyWord(end))} ${energyWord(end)} finish.`
    };
  }
  if (nonincreasing && first - end >= MEANINGFUL) {
    return {
      shape: 'falling',
      peak: 0,
      low: last,
      sentence: `Energy relaxes gradually from ${article(energyWord(first))} ${energyWord(first)} opening to ${article(energyWord(end))} ${energyWord(end)} close.`
    };
  }
  if (peak > 0 && peak < last && max - first >= MEANINGFUL && max - end >= MEANINGFUL) {
    return {
      shape: 'arch',
      peak,
      low,
      sentence: `Energy builds from ${article(energyWord(first))} ${energyWord(first)} opening to ${article(energyWord(max))} ${energyWord(max)} peak, then settles to ${article(energyWord(end))} ${energyWord(end)} close.`
    };
  }
  if (low > 0 && low < last && first - min >= MEANINGFUL && end - min >= MEANINGFUL) {
    return {
      shape: 'dip',
      peak,
      low,
      sentence: `Energy starts ${energyWord(first)}, drops to ${article(energyWord(min))} ${energyWord(min)} lull in the middle, then returns ${energyWord(end)}.`
    };
  }
  return {
    shape: 'varied',
    peak,
    low,
    sentence: `Energy shifts between sections, from ${energyWord(min)} moments to ${energyWord(max)} ones.`
  };
};

// ---------- Transitions between consecutive sections ----------

const idx = <T extends string>(order: readonly T[], v: T | null): number => (v ? order.indexOf(v) : -1);

/** Observable events that happen between two consecutive sections. */
export const describeTransition = (prev: Segment, cur: Segment): string[] => {
  const out: string[] = [];

  const prevFam = new Set(prev.instruments.map(i => i.family));
  const curFam = new Set(cur.instruments.map(i => i.family));
  const PLURAL = new Set<string>(['strings', 'brass', 'woodwinds', 'drums']);
  for (const f of curFam) if (!prevFam.has(f)) out.push(`${INSTRUMENTS[f].name} ${PLURAL.has(f) ? 'enter' : 'enters'}`);
  for (const f of prevFam) if (!curFam.has(f)) out.push(`${INSTRUMENTS[f].name} ${PLURAL.has(f) ? 'drop' : 'drops'} out`);

  if (!prev.vocal && cur.vocal) out.push('vocals enter');
  if (prev.vocal && !cur.vocal) out.push('vocals drop out');

  const dyn = idx(DYNAMICS_ORDER, cur.effDynamics) - idx(DYNAMICS_ORDER, prev.effDynamics);
  if (prev.effDynamics && cur.effDynamics && dyn !== 0) {
    out.push(dyn > 0 ? (dyn >= 3 ? 'dynamics surge' : 'dynamics build') : dyn <= -3 ? 'dynamics fall away sharply' : 'dynamics ease');
  }

  const tempo = idx(TEMPO_ORDER, cur.effTempo) - idx(TEMPO_ORDER, prev.effTempo);
  if (prev.effTempo && cur.effTempo && tempo !== 0) out.push(tempo > 0 ? 'pace quickens' : 'pace relaxes');

  const tex = idx(TEXTURE_ORDER, cur.effTexture) - idx(TEXTURE_ORDER, prev.effTexture);
  if (prev.effTexture && cur.effTexture && tex !== 0) out.push(tex > 0 ? 'texture thickens' : 'texture thins');

  const sameMood = prev.effMoods.join() === cur.effMoods.join();
  if (!sameMood && cur.effMoods.length > 0 && prev.effMoods.length > 0) {
    out.push(`mood turns ${MOOD[cur.effMoods[0]].adj}`);
  }
  return out;
};

// ---------- Tension between parameters of the same section ----------

const sectionName = (s: Segment) => `קטע ${s.index + 1}`;

/** Parameter combinations that pull against each other and may not render as intended. */
export const detectTensions = (segments: Segment[]): Note[] => {
  const notes: Note[] = [];
  for (const s of segments) {
    const d = idx(DYNAMICS_ORDER, s.effDynamics);
    const t = idx(TEMPO_ORDER, s.effTempo);
    const x = idx(TEXTURE_ORDER, s.effTexture);

    if (t >= 0 && t <= 1 && d >= 4) {
      notes.push({
        kind: 'warning',
        text: `${sectionName(s)}: קצב איטי עם עוצמה חזקה. זה עלול להישמע כמו מעבר חצי-קצב או כמו קצב מהיר – אפשר לבדוק בשמיעה.`
      });
    }
    if (t >= 4 && d >= 0 && d <= 1) {
      notes.push({
        kind: 'warning',
        text: `${sectionName(s)}: קצב מהיר עם עוצמה שקטה מאוד. התוצאה תהיה כנראה מאופקת ולא מהירה בתחושה.`
      });
    }
    if (x === 0 && s.instruments.length >= 4) {
      notes.push({
        kind: 'warning',
        text: `${sectionName(s)}: מרקם דליל לצד ${s.instruments.length} כלים. סונו כנראה תשמיע פחות כלים מהמבוקש.`
      });
    }
    if (x === 0 && d === DYNAMICS_ORDER.length - 1) {
      notes.push({
        kind: 'warning',
        text: `${sectionName(s)}: מרקם דליל עם עוצמה מקסימלית – שתי הוראות שמושכות לכיוונים מנוגדים.`
      });
    }
    if (x === TEXTURE_ORDER.length - 1 && d === 0) {
      notes.push({
        kind: 'warning',
        text: `${sectionName(s)}: מרקם צפוף מאוד בעוצמה מינימלית – הצפיפות תיאמר בתיאור, אך התוצאה עלולה להישמע חזקה מהמצופה.`
      });
    }
  }
  return notes;
};
