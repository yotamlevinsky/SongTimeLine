import type { BuiltTimeline } from './buildSegments';
import { DYNAMICS_ORDER, FAMILY_PATTERNS } from './knowledge';
import type { Note } from './types';

/**
 * Exclude field (handbook 9): specific terms only, and never something the arrangement itself
 * asks for. A request to exclude an instrument that is on the canvas is dropped and reported
 * rather than silently sent, because it would fight the Style field.
 */

export interface ExcludeResult {
  exclude: string;
  notes: Note[];
}

const collect = (t: BuiltTimeline): string[] => [
  ...new Set(t.texts.filter(x => x.kind === 'direction').flatMap(x => x.negations))
];

export const composeExclude = (t: BuiltTimeline, instrumental: boolean): ExcludeResult => {
  const notes: Note[] = [];
  const terms: string[] = [];

  if (instrumental) terms.push('human vocals', 'humming', 'spoken word', 'choir');

  const maxDynamics = Math.max(...t.segments.map(s => (s.effDynamics ? DYNAMICS_ORDER.indexOf(s.effDynamics) : -1)));
  const energies = t.segments.map(s => s.energy ?? 0);
  if (t.segments.length > 0 && maxDynamics < DYNAMICS_ORDER.indexOf('f') && Math.max(...energies) < 0.6) {
    terms.push('sudden loud impacts', 'heavy distortion');
  }

  const present = new Set(t.segments.flatMap(s => s.instruments.map(i => i.family as string)));
  const vocalsWanted = t.segments.some(s => s.vocal);

  for (const neg of collect(t)) {
    const hit = FAMILY_PATTERNS.find(([, re]) => re.test(neg));
    if (hit) {
      const [family] = hit;
      const conflicts = family === 'vocals' ? vocalsWanted : present.has(family);
      if (conflicts) {
        notes.push({
          kind: 'warning',
          text: `ביקשתם להוציא "${neg}", אבל זה מופיע גם בקנבס – ההחרגה לא נשלחה כדי שלא תסתור את הסגנון.`
        });
        continue;
      }
    }
    terms.push(neg);
  }

  return { exclude: [...new Set(terms)].join(', '), notes };
};
