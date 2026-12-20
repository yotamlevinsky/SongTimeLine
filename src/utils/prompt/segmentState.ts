import type { DynamicsLevel, MoodType, PitchLevel, TempoLevel, TextureType } from '../../types/music';
import {
  CONFLICT_SPREAD,
  DYNAMICS,
  DYNAMICS_ORDER,
  MOOD,
  OPPOSING_MOODS,
  TEMPO,
  TEMPO_ORDER,
  TEXTURE,
  TEXTURE_ORDER
} from './knowledge';
import { MIN_SEGMENT, overlap, type Placed } from './segmentation';
import type { InstrumentFamily, InstrumentPart, Role, Segment, TextItem, VocalPart } from './types';

const INSTRUMENT_FAMILIES = new Set<string>(['strings', 'brass', 'woodwinds', 'piano', 'guitar', 'drums', 'synth']);

// ---------- Pitch binding ----------

/**
 * A pitch element describes the register of the instrument it overlaps in time and sits
 * closest to on the canvas. Returns pitchId -> instrument element id.
 */
export const bindPitches = (placed: Placed[]): Map<string, string> => {
  const bound = new Map<string, string>();
  const performers = placed.filter(p => p.type === 'timbre');
  for (const pitch of placed.filter(p => p.type === 'pitch')) {
    let best: Placed | null = null;
    let bestDist = Infinity;
    for (const perf of performers) {
      if (overlap(pitch, perf) <= 0) continue;
      const dist = Math.abs(pitch.start - perf.start) / 10 + Math.abs(pitch.prominence - perf.prominence);
      if (dist < bestDist) {
        best = perf;
        bestDist = dist;
      }
    }
    if (best) bound.set(pitch.id, best.id);
  }
  return bound;
};

// ---------- Resolving overlapping values ----------

interface Resolved<T> {
  value: T;
  conflict: boolean;
  values: T[];
}

const resolveOrdinal = <T extends string>(
  items: Array<{ value: string; weight: number }>,
  order: readonly T[]
): Resolved<T> | null => {
  const scored = items
    .map(i => ({ idx: order.indexOf(i.value as T), weight: i.weight }))
    .filter(i => i.idx >= 0);
  if (scored.length === 0) return null;

  const min = Math.min(...scored.map(s => s.idx));
  const max = Math.max(...scored.map(s => s.idx));
  const conflict = max - min >= CONFLICT_SPREAD;
  let chosen: number;
  if (conflict) {
    chosen = scored.reduce((a, b) => (b.weight > a.weight ? b : a)).idx;
  } else {
    const total = scored.reduce((s, i) => s + i.weight, 0);
    chosen = Math.round(scored.reduce((s, i) => s + i.idx * i.weight, 0) / total);
  }
  return {
    value: order[chosen],
    conflict,
    values: [...new Set(scored.map(s => order[s.idx]))]
  };
};

const resolveMoods = (items: Array<{ value: string; weight: number }>): { moods: MoodType[]; conflict: MoodType[] | null } => {
  const totals = new Map<MoodType, number>();
  for (const { value, weight } of items) {
    if (value in MOOD) totals.set(value as MoodType, (totals.get(value as MoodType) ?? 0) + weight);
  }
  const ranked = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  if (ranked.length === 0) return { moods: [], conflict: null };

  const top = ranked[0];
  const moods: MoodType[] = [top[0]];
  let conflict: MoodType[] | null = null;
  for (const [mood, weight] of ranked.slice(1, 2)) {
    if (weight < top[1] * 0.3) continue;
    const opposing = OPPOSING_MOODS.some(([a, b]) => (a === top[0] && b === mood) || (b === top[0] && a === mood));
    if (opposing) conflict = [top[0], mood];
    else moods.push(mood);
  }
  return { moods, conflict };
};

// ---------- Roles ----------

const assignRoles = (
  parts: Array<{ family: InstrumentFamily; prominence: number; registers: PitchLevel[] }>
): InstrumentPart[] => {
  if (parts.length === 0) return [];
  if (parts.length === 1) return [{ ...parts[0], role: 'lead' }];

  const ps = parts.map(p => p.prominence);
  if (Math.max(...ps) - Math.min(...ps) < 0.15) return parts.map(p => ({ ...p, role: 'equal' as Role }));

  const roles = parts.map(p => (p.prominence >= 0.66 ? 'lead' : p.prominence >= 0.33 ? 'support' : 'bed') as Role);
  if (!roles.includes('lead')) roles[ps.indexOf(Math.max(...ps))] = 'lead';
  return parts.map((p, i) => ({ ...p, role: roles[i] }));
};

// ---------- Energy (handbook 6.8: arousal axis) ----------

const computeEnergy = (seg: Segment): number | null => {
  const factors: Array<[number, number]> = [];
  if (seg.effDynamics) factors.push([0.4, DYNAMICS[seg.effDynamics].energy]);
  if (seg.effTempo) factors.push([0.2, TEMPO[seg.effTempo].energy]);
  if (seg.effTexture) factors.push([0.2, TEXTURE[seg.effTexture].energy]);
  else if (seg.instruments.length > 0) factors.push([0.15, Math.min(1, 0.15 + 0.2 * seg.instruments.length)]);
  if (seg.effMoods.length > 0) {
    factors.push([0.2, seg.effMoods.reduce((s, m) => s + MOOD[m].arousal, 0) / seg.effMoods.length]);
  }
  if (factors.length === 0) return null;
  const weight = factors.reduce((s, [w]) => s + w, 0);
  return factors.reduce((s, [w, v]) => s + w * v, 0) / weight;
};

// ---------- Segment construction ----------

const label = { dynamics: 'עוצמה', tempo: 'מהירות', texture: 'מרקם' } as const;

export const resolveSegments = (
  edges: number[],
  placed: Placed[],
  bound: Map<string, string>,
  texts: TextItem[]
): Segment[] => {
  const musical = placed.filter(p => p.type !== 'text');
  const bounds = edges.slice(0, -1).map((start, i) => ({ start, end: edges[i + 1] }));

  // Each element counts in sections it substantially overlaps, and always in its best-matching one.
  const best = new Map<string, number>();
  for (const el of musical) {
    let bestIdx = 0;
    let bestOv = -1;
    bounds.forEach((b, i) => {
      const ov = overlap(el, b);
      if (ov > bestOv) {
        bestOv = ov;
        bestIdx = i;
      }
    });
    best.set(el.id, bestIdx);
  }

  const segments: Segment[] = [];
  bounds.forEach((b, index) => {
    const active = musical
      .map(el => ({ el, ov: overlap(el, b) }))
      .filter(({ el, ov }) => ov > 0 && (best.get(el.id) === index || ov >= Math.min(MIN_SEGMENT, (el.end - el.start) * 0.5)));
    const weighted = (type: string) =>
      active
        .filter(a => a.el.type === type)
        .map(a => ({ value: a.el.value, weight: a.ov * (0.6 + 0.4 * a.el.prominence) }));

    const conflicts: string[] = [];
    const ordinal = <T extends string>(type: 'dynamics' | 'tempo' | 'texture', order: readonly T[]): T | null => {
      const r = resolveOrdinal(weighted(type), order);
      if (r?.conflict) {
        conflicts.push(`${label[type]} סותרת (${r.values.join(' / ')}) – נבחר הערך הבולט יותר בקנבס`);
      }
      return r ? r.value : null;
    };
    const dynamics: DynamicsLevel | null = ordinal('dynamics', DYNAMICS_ORDER);
    const tempo: TempoLevel | null = ordinal('tempo', TEMPO_ORDER);
    const texture: TextureType | null = ordinal('texture', TEXTURE_ORDER);

    const mood = resolveMoods(weighted('mood'));
    if (mood.conflict) conflicts.push(`מצבי רוח סותרים (${mood.conflict.join(' / ')}) – נבחר הבולט יותר`);

    const registersFor = (ids: Set<string>): PitchLevel[] => {
      const regs: PitchLevel[] = [];
      for (const { el } of active.filter(a => a.el.type === 'pitch')) {
        const target = bound.get(el.id);
        if (target && ids.has(target)) regs.push(el.value as PitchLevel);
      }
      return [...new Set(regs)];
    };
    const globalRegisters = [
      ...new Set(
        active
          .filter(a => a.el.type === 'pitch' && !bound.has(a.el.id))
          .map(a => a.el.value as PitchLevel)
      )
    ];

    // Instruments, grouped by family
    const byFamily = new Map<InstrumentFamily, Array<{ el: Placed; ov: number }>>();
    for (const a of active) {
      if (a.el.type !== 'timbre' || !INSTRUMENT_FAMILIES.has(a.el.value)) continue;
      const fam = a.el.value as InstrumentFamily;
      byFamily.set(fam, [...(byFamily.get(fam) ?? []), a]);
    }
    const ownInstruments = assignRoles(
      [...byFamily.entries()].map(([family, items]) => {
        const totalOv = items.reduce((s, i) => s + i.ov, 0);
        return {
          family,
          prominence: items.reduce((s, i) => s + i.el.prominence * i.ov, 0) / totalOv,
          registers: registersFor(new Set(items.map(i => i.el.id)))
        };
      })
    ).sort((a, b) => b.prominence - a.prominence);

    const voiceEls = active.filter(a => a.el.type === 'timbre' && a.el.value === 'voice').map(a => a.el.id);
    const isLast = index === bounds.length - 1;
    const segTexts = texts.filter(t => t.start >= b.start && (t.start < b.end || isLast));
    const hasLyrics = segTexts.some(t => t.kind === 'lyrics');
    const hasVoice = voiceEls.length > 0 || hasLyrics;

    // Carry unspecified state forward (a timeline is a sequence of state changes, handbook 8.3).
    const prev = segments[index - 1];
    const carriedMoods = mood.moods.length > 0 ? mood.moods : prev?.effMoods ?? [];
    const instruments = ownInstruments.length > 0 ? ownInstruments : prev?.instruments ?? [];
    const vocal: VocalPart | null = hasVoice
      ? { registers: registersFor(new Set(voiceEls)) }
      : ownInstruments.length > 0
        ? null
        : prev?.vocal ?? null;

    const seg: Segment = {
      index,
      start: b.start,
      end: b.end,
      dynamics,
      tempo,
      texture,
      moods: mood.moods,
      globalRegisters,
      effDynamics: dynamics ?? prev?.effDynamics ?? null,
      effTempo: tempo ?? prev?.effTempo ?? null,
      effTexture: texture ?? prev?.effTexture ?? null,
      effMoods: carriedMoods,
      instruments,
      vocal,
      texts: segTexts,
      energy: null,
      conflicts
    };
    seg.energy = computeEnergy(seg) ?? prev?.energy ?? null;
    segments.push(seg);
  });

  return segments;
};
