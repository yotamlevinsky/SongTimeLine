import type { MusicalElement } from '../../types/music';
import { DYNAMICS_ORDER, TEMPO_ORDER, TEXTURE_ORDER } from './knowledge';
import { classifyText, type ClassifiedText } from './freeText';
import { findEdges, MAX_SEGMENTS, placeElements, removeEdge } from './segmentation';
import { bindPitches, resolveSegments } from './segmentState';
import type { Segment } from './types';

export interface BuiltTimeline {
  segments: Segment[];
  texts: ClassifiedText[];
  /** Stretches of the canvas where nothing was placed. */
  gaps: Array<{ start: number; end: number }>;
  total: number;
}

const stateKey = (s: Segment): string =>
  JSON.stringify([
    s.effDynamics,
    s.effTempo,
    s.effTexture,
    s.effMoods,
    s.instruments.map(i => [i.family, i.role, i.registers]),
    s.vocal ? s.vocal.registers : null,
    s.globalRegisters
  ]);

const gap = <T extends string>(order: readonly T[], a: T | null, b: T | null): number =>
  a && b ? Math.abs(order.indexOf(a) - order.indexOf(b)) : 0;

/** How different two neighbouring sections sound; used to decide which boundary to drop first. */
const boundaryDistance = (a: Segment, b: Segment): number => {
  const fa = new Set(a.instruments.map(i => i.family));
  const fb = new Set(b.instruments.map(i => i.family));
  const instrumentDiff = [...fa].filter(f => !fb.has(f)).length + [...fb].filter(f => !fa.has(f)).length;
  const moodDiff = a.effMoods.join() === b.effMoods.join() ? 0 : 1;
  const vocalDiff = Boolean(a.vocal) === Boolean(b.vocal) ? 0 : 1;
  const lyricPenalty = [...a.texts, ...b.texts].some(t => t.kind === 'lyrics') ? 3 : 0;
  return (
    gap(DYNAMICS_ORDER, a.effDynamics, b.effDynamics) +
    gap(TEMPO_ORDER, a.effTempo, b.effTempo) +
    gap(TEXTURE_ORDER, a.effTexture, b.effTexture) +
    instrumentDiff +
    moodDiff +
    vocalDiff +
    lyricPenalty
  );
};

/** Turns canvas elements into an ordered list of sections with resolved musical state. */
export const buildTimeline = (elements: MusicalElement[], total: number): BuiltTimeline => {
  const placed = placeElements(elements, total);
  const musical = placed.filter(p => p.type !== 'text');
  const texts = elements
    .filter(e => e.type === 'text')
    .map(e => classifyText(e.id, Math.min(Math.max(e.startTime, 0), total), String(e.value ?? '')))
    .filter((t): t is ClassifiedText => t !== null)
    .sort((a, b) => a.start - b.start);

  const { edges: initial, gaps } = findEdges(musical, total);
  const bound = bindPitches(placed);
  const resolve = (edges: number[]) => resolveSegments(edges, placed, bound, texts);

  let edges = initial;
  let segments = resolve(edges);

  // Pass 1: neighbours that sound identical (and carry no text) are one section.
  for (let i = 1; i < segments.length; ) {
    const same = stateKey(segments[i - 1]) === stateKey(segments[i]);
    const hasText = segments[i - 1].texts.length > 0 || segments[i].texts.length > 0;
    if (same && !hasText) {
      edges = removeEdge(edges, i);
      segments = resolve(edges);
      i = Math.max(1, i - 1);
    } else {
      i++;
    }
  }

  // Pass 2: too many sections read as noise; drop the least meaningful boundaries.
  while (segments.length > MAX_SEGMENTS) {
    let bestIdx = 1;
    let bestDist = Infinity;
    for (let i = 1; i < segments.length; i++) {
      const d = boundaryDistance(segments[i - 1], segments[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    edges = removeEdge(edges, bestIdx);
    segments = resolve(edges);
  }

  return { segments, texts, gaps, total };
};
