import type { Trajectory } from './arrangement';
import type { BuiltTimeline } from './buildSegments';
import { TEMPO, TEXTURE } from './knowledge';
import {
  globalTempo,
  identityLine,
  instrumentationClause,
  narrative,
  vocalClause
} from './styleParts';

/**
 * Assembles the Style field in the order the handbook recommends: identity (genre, tempo, feel)
 * -> instrumentation and roles -> vocal -> energy trajectory -> section contrast -> production -> ending.
 * Suno has no documented length limit we can rely on, so we keep a conservative word budget and
 * drop the least important clauses first, never the palette, vocal or identity.
 */

export const STYLE_WORD_BUDGET = 170;

interface Clause {
  text: string;
  /** Higher drops first; null is never dropped. */
  drop: number | null;
  order: number;
}

export interface StyleResult {
  style: string;
  bpm: number | null;
  dropped: number;
  words: number;
}

const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

const productionClause = (t: BuiltTimeline): string | null => {
  const densest = [...t.segments]
    .map(s => s.effTexture)
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => TEXTURE[b].energy - TEXTURE[a].energy)[0];
  return densest ? `Production: ${TEXTURE[densest].production}.` : null;
};

const endingClause = (t: BuiltTimeline, traj: Trajectory): string => {
  const last = t.segments[t.segments.length - 1];
  if (traj.shape === 'falling' || traj.shape === 'arch' || (last?.energy ?? 0.5) < 0.35) {
    return 'Closes gently, with the final phrase decaying naturally.';
  }
  if (traj.shape === 'rising') return 'Closes on a decisive, full final chord.';
  return 'Closes with a clear, natural ending.';
};

const directionClause = (t: BuiltTimeline): string | null => {
  const extras = t.texts.filter(x => x.kind === 'direction' && !x.global && x.text).map(x => x.text);
  return extras.length ? `Additional direction: ${extras.join('; ')}.` : null;
};

const narrativeDrop = (i: number, count: number, peak: number | null): number =>
  i === 0 || i === count - 1 || i === peak ? 25 : 40;

export const composeStyle = (t: BuiltTimeline, traj: Trajectory, instrumental: boolean): StyleResult => {
  const clauses: Clause[] = [];
  let order = 0;
  const add = (text: string | null, drop: number | null) => {
    if (text) clauses.push({ text, drop, order: order++ });
  };

  add(identityLine(t, instrumental), null);
  add(instrumentationClause(t.segments), null);
  add(vocalClause(t), null);
  add(traj.sentence, 20);
  const count = t.segments.length;
  for (const s of count > 1 || t.segments[0]?.instruments.length ? narrative(t.segments, traj) : []) {
    add(s.text, narrativeDrop(s.segment, count, traj.peak));
  }
  add(directionClause(t), 30);
  add(productionClause(t), 50);
  add(endingClause(t, traj), 45);

  let dropped = 0;
  const total = () => clauses.reduce((n, c) => n + wordCount(c.text), 0);
  while (total() > STYLE_WORD_BUDGET) {
    const candidates = clauses.filter(c => c.drop !== null);
    if (candidates.length === 0) break;
    const worst = candidates.reduce((a, b) => (b.drop! > a.drop! || (b.drop === a.drop && b.order > a.order) ? b : a));
    clauses.splice(clauses.indexOf(worst), 1);
    dropped++;
  }

  const style = clauses.map(c => c.text).join(' ');
  const tempo = globalTempo(t.segments);
  return { style, bpm: tempo ? TEMPO[tempo].bpm : null, dropped, words: wordCount(style) };
};
