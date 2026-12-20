import type { BuiltTimeline } from './buildSegments';
import type { Segment } from './types';

/**
 * Lyrics field: the user's exact words, grouped under structural labels derived from the
 * arrangement. We never add instructions here: prose in the lyrics field gets sung (handbook 7.1).
 */

const lyricsOf = (s: Segment) => s.texts.filter(x => x.kind === 'lyrics');

export const hasLyrics = (t: BuiltTimeline): boolean => t.texts.some(x => x.kind === 'lyrics');

export const composeLyrics = (t: BuiltTimeline): string | null => {
  if (!hasLyrics(t)) return null;

  const { segments } = t;
  const sung = segments.filter(s => lyricsOf(s).length > 0);

  // With several sung sections, the most energetic one is the chorus; the rest are verses.
  let chorusIndex = -1;
  if (sung.length >= 2) {
    chorusIndex = sung.reduce((a, b) => ((b.energy ?? 0) > (a.energy ?? 0) ? b : a)).index;
  }
  let verse = 0;
  const last = segments.length - 1;

  const blocks: string[] = [];
  let prevInstrumental = false;
  for (const s of segments) {
    const own = lyricsOf(s);
    if (own.length === 0) {
      // Several wordless sections in a row are one instrumental passage to Suno.
      if (prevInstrumental && s.index !== last) continue;
      blocks.push(`[${s.index === 0 ? 'Intro' : s.index === last ? 'Outro' : 'Instrumental Break'}]`);
      prevInstrumental = true;
      continue;
    }
    prevInstrumental = false;
    const label = s.index === chorusIndex ? 'Chorus' : `Verse ${++verse}`;
    blocks.push(`[${label}]\n${own.map(x => x.text).join('\n')}`);
  }
  return blocks.join('\n\n');
};
