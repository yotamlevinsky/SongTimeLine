import type { ElementType, MusicalElement } from '../../types/music';
import { LAYER_RANGE } from '../layout';

/**
 * Splits the canvas timeline into sections wherever the musical state changes.
 * Suno has no timeline (handbook 8.4): we describe a sequence of state changes in relative
 * terms and keep exact seconds only for the user's own arrangement map.
 */

export const GRID = 2.5;
export const MIN_SEGMENT = 5;
export const MAX_SEGMENTS = 6;

export interface Placed {
  id: string;
  type: ElementType;
  value: string;
  start: number;
  end: number;
  /** 0 (bottom, background) .. 1 (top, foreground). */
  prominence: number;
}

export const prominenceOf = (el: MusicalElement): number => {
  const y = el.label !== undefined ? parseFloat(el.label) : NaN;
  if (!Number.isFinite(y)) return 0.5;
  return 1 - Math.min(1, Math.max(0, y / LAYER_RANGE));
};

const snap = (t: number) => Math.round(t / GRID) * GRID;

export const placeElements = (elements: MusicalElement[], total: number): Placed[] =>
  elements.map(el => {
    const rawStart = Math.min(Math.max(el.startTime, 0), Math.max(0, total - GRID));
    const rawEnd = Math.min(total, rawStart + Math.max(el.duration, GRID));
    const start = Math.min(snap(rawStart), Math.max(0, total - GRID));
    const end = Math.min(total, Math.max(start + GRID, snap(rawEnd)));
    return {
      id: el.id,
      type: el.type,
      value: String(el.value ?? ''),
      start,
      end,
      prominence: prominenceOf(el)
    };
  });

export const overlap = (a: { start: number; end: number }, b: { start: number; end: number }): number =>
  Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start));

interface Raw {
  start: number;
  end: number;
  ids: Set<string>;
}

export interface Edges {
  /** Sorted boundaries, first is 0 and last is total. */
  edges: number[];
  /** Time ranges where nothing was placed and the previous state was carried through. */
  gaps: Array<{ start: number; end: number }>;
}

const sameSet = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every(x => b.has(x));

/** Boundaries where the set of active musical elements changes. */
export const findEdges = (musical: Placed[], total: number): Edges => {
  const cellEdges: number[] = [0];
  for (let t = GRID; t < total; t += GRID) cellEdges.push(t);
  cellEdges.push(total);

  const raws: Raw[] = [];
  for (let i = 0; i < cellEdges.length - 1; i++) {
    const cell = { start: cellEdges[i], end: cellEdges[i + 1] };
    const ids = new Set(musical.filter(el => overlap(el, cell) > 0).map(el => el.id));
    const prev = raws[raws.length - 1];
    if (prev && sameSet(prev.ids, ids)) prev.end = cell.end;
    else raws.push({ ...cell, ids });
  }

  // Empty stretches are not interpreted as silence: absorb them into a neighbour.
  const gaps: Edges['gaps'] = [];
  const out: Raw[] = [];
  let leadingGap: { start: number; end: number } | null = null;
  for (const raw of raws) {
    if (raw.ids.size === 0) {
      gaps.push({ start: raw.start, end: raw.end });
      if (out.length > 0) out[out.length - 1].end = raw.end;
      else leadingGap = { start: raw.start, end: raw.end };
    } else {
      out.push({ ...raw, ids: new Set(raw.ids) });
    }
  }
  if (out.length === 0) return { edges: [0, total], gaps: [] };
  if (leadingGap) out[0].start = 0;

  mergeSlivers(out);
  return { edges: [0, ...out.slice(1).map(s => s.start), total], gaps };
};

/** Absorb sections shorter than MIN_SEGMENT into the neighbour they share most elements with. */
const mergeSlivers = (segs: Raw[]) => {
  for (;;) {
    if (segs.length < 2) return;
    let idx = -1;
    let shortest = Infinity;
    segs.forEach((s, i) => {
      const len = s.end - s.start;
      if (len < MIN_SEGMENT && len < shortest) {
        shortest = len;
        idx = i;
      }
    });
    if (idx < 0) return;

    const shared = (j: number) => [...segs[idx].ids].filter(id => segs[j].ids.has(id)).length;
    const target =
      idx === 0 ? 1 : idx === segs.length - 1 ? idx - 1 : shared(idx + 1) > shared(idx - 1) ? idx + 1 : idx - 1;

    const a = Math.min(idx, target);
    const b = Math.max(idx, target);
    segs.splice(a, 2, {
      start: segs[a].start,
      end: segs[b].end,
      ids: new Set([...segs[a].ids, ...segs[b].ids])
    });
  }
};

/** Remove one internal boundary (merging the sections either side of it). */
export const removeEdge = (edges: number[], edgeIndex: number): number[] =>
  edges.filter((_, i) => i !== edgeIndex);
