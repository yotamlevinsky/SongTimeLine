import type { Language, TextItem } from './types';

/**
 * Free-text handling (handbook 7.1, 9.1, 12.1).
 *
 * Lyrics and creative direction must never be mixed: instruction-like prose placed in the
 * Lyrics field gets sung ("meta instructions are sung"). So anything we cannot confidently
 * identify as lyrics is treated as direction.
 */

const HEBREW = /[\u0590-\u05FF]/g;
const LATIN = /[A-Za-z]/g;
const OTHER_SCRIPT = /[\u0600-\u06FF\u0400-\u04FF]/g;

export const detectLanguage = (text: string): Language => {
  const he = (text.match(HEBREW) || []).length;
  const en = (text.match(LATIN) || []).length;
  const other = (text.match(OTHER_SCRIPT) || []).length;
  if (he + en + other === 0) return 'none';
  if (other > he + en) return 'other';
  if (he > 0 && en > 0) return 'mixed';
  return he > 0 ? 'he' : 'en';
};

// ---------- Hebrew -> English lexicon (production vocabulary is written in English, handbook 7.4) ----------

const HEBREW_TERM_LIST: Array<[string, string]> = [
  // genres
  ['היפ הופ', 'hip-hop'], ['היפהופ', 'hip-hop'], ['ראפ', 'rap'], ['ג\'אז', 'jazz'], ['גאז', 'jazz'],
  ['רוק', 'rock'], ['פופ', 'pop'], ['בלוז', 'blues'], ['קלאסית', 'classical'], ['קלאסי', 'classical'],
  ['מזרחית', 'Mizrahi (Middle Eastern pop)'], ['אלקטרונית', 'electronic'], ['אלקטרוני', 'electronic'],
  ['פולק', 'folk'], ['עממי', 'folk'], ['אמביינט', 'ambient'], ['מטאל', 'metal'], ['רגאיי', 'reggae'],
  ['קאנטרי', 'country'], ['שיר ערש', 'lullaby'], ['ואלס', 'waltz'], ['מצעד', 'march'], ['בלדה', 'ballad'],
  ['קולנועי', 'cinematic'], ['דאנס', 'dance'], ['לטיני', 'Latin'], ['סגנון', ''],
  // instruments / sound sources
  ['תופים', 'drums'], ['תוף', 'drums'], ['גיטרה', 'guitar'], ['פסנתר', 'piano'], ['מיתרים', 'strings'],
  ['כינור', 'violin'], ['צ\'לו', 'cello'], ['חליל', 'flute'], ['חצוצרה', 'trumpet'], ['סקסופון', 'saxophone'],
  ['סינתיסייזר', 'synthesizer'], ['סינת', 'synthesizer'], ['בס', 'bass'], ['מקהלה', 'choir'],
  ['שירה', 'vocals'], ['זמרת', 'female vocals'], ['זמר', 'male vocals'], ['קול', 'vocals'],
  ['כלי נשיפה', 'wind instruments'], ['כלי הקשה', 'percussion'],
  // descriptive words
  ['איטי', 'slow'], ['איטית', 'slow'], ['מהיר', 'fast'], ['מהירה', 'fast'], ['שקט', 'quiet'], ['שקטה', 'quiet'],
  ['עצוב', 'sad'], ['עצובה', 'sad'], ['שמח', 'happy'], ['שמחה', 'happy'], ['רגוע', 'calm'], ['רגועה', 'calm'],
  ['מסתורי', 'mysterious'], ['דרמטי', 'dramatic'], ['שיר', 'song'], ['מנגינה', 'melody']
];

// Longest first so "כלי נשיפה" wins over "כלי" and "זמרת" over "זמר".
const HEBREW_TERMS = [...HEBREW_TERM_LIST].sort((a, b) => b[0].length - a[0].length);

const NOT_HEB = '(?<![\\u0590-\\u05FF])';
const NOT_HEB_AFTER = '(?![\\u0590-\\u05FF])';

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Replace known Hebrew terms (allowing a single attached prefix letter) with English. */
export const translateHebrew = (text: string): string => {
  let out = text;
  for (const [he, en] of HEBREW_TERMS) {
    const re = new RegExp(`${NOT_HEB}[בלהוכמש]?${escapeRe(he)}${NOT_HEB_AFTER}`, 'g');
    out = out.replace(re, en);
  }
  return out.replace(/\s{2,}/g, ' ').replace(/^[\s,;]+/, '').trim();
};

// ---------- Genre detection (handbook 6.1) ----------

const GENRE_WORDS = [
  'jazz', 'blues', 'rock', 'pop', 'folk', 'funk', 'soul', 'neo-soul', 'r&b', 'hip-hop', 'hip hop', 'rap',
  'reggae', 'dub', 'country', 'metal', 'punk', 'post-punk', 'techno', 'house', 'trance', 'edm', 'electronic',
  'ambient', 'lo-fi', 'lofi', 'classical', 'orchestral', 'cinematic', 'soundtrack', 'score', 'bossa nova',
  'ballad', 'waltz', 'march', 'lullaby', 'gospel', 'latin', 'flamenco', 'synth-pop', 'dream pop', 'indie',
  'chamber', 'drum and bass', 'mizrahi', 'dance'
];
const GENRE_RE = new RegExp(`(?<![A-Za-z])(?:${GENRE_WORDS.map(escapeRe).join('|')})(?![A-Za-z])`, 'i');

// ---------- Direction vs lyrics classification ----------

const LYRICS_PREFIX = /^\s*(?:lyrics?|words|מילים|מילות(?:\s+השיר)?)\s*[:：\-–]\s*/i;
const DIRECTION_PREFIX = /^\s*(?:style|direction|note|notes|סגנון|הנחיה|הערה)\s*[:：\-–]\s*/i;
const QUOTED = /^\s*(["“„«])([\s\S]+)(["”»])\s*$/;

const DIRECTION_HINT = new RegExp(
  [
    '\\b(?:bpm|tempo|key|minor|major|style|like|song|track|piece|melody|tune|theme|about|sound|vibe|feel|' +
      'instrumental|vocals?|drums?|guitar|piano|strings?|synth|bass|solo|intro|outro|build|fade|' +
      'no|without|avoid|never)\\b',
    'בסגנון|קצב|מנגינה|יצירה|קטע|נושא|תחושה|אווירה|כמו|על\\s|בלי|ללא|בלעדי|תופים|גיטרה|פסנתר|מיתרים|' +
      'סולו|אינסטרומנטלי|הקדמה|סיום'
  ].join('|'),
  'i'
);

const NEGATION_EN =
  /\b(?:no|without|avoid|exclude|excluding|never|don'?t\s+(?:use|want|add|include))\s+([^,.;!?\n]+?)(?=\s+(?:and|but|or)\s|[,.;!?\n]|$)/gi;
const NEGATION_HE = /(?:בלי|ללא|בלעדי|לא\s+רוצה)\s+([^,.;!?\n]+)/g;

const splitList = (s: string): string[] =>
  s
    .split(/\s*,\s*|\s+and\s+|\s+או\s+|\s+ו(?=[\u0590-\u05FF])/)
    .map(x => x.trim())
    .filter(Boolean);

/** Pull "no X" / "בלי X" phrases out of a direction. Returns the remainder and the excluded items. */
export const extractNegations = (text: string): { remainder: string; negations: string[] } => {
  const negations: string[] = [];
  const take = (_m: string, group: string) => {
    for (const item of splitList(group)) negations.push(translateHebrew(item).toLowerCase());
    return '';
  };
  const remainder = text
    .replace(NEGATION_EN, take)
    .replace(NEGATION_HE, take)
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s,;.]+|[\s,;]+$/g, '')
    .trim();
  return { remainder, negations };
};

export interface ClassifiedText extends TextItem {
  negations: string[];
}

/** Classify one free-text element. */
export const classifyText = (id: string, start: number, raw: string): ClassifiedText | null => {
  const original = raw.trim();
  if (!original) return null;

  const base = { id, start, original, negations: [] as string[] };

  const lyricsPrefixed = LYRICS_PREFIX.test(original);
  const quoted = QUOTED.exec(original);
  const lines = original.split(/\r?\n/).filter(l => l.trim());

  if (lyricsPrefixed || quoted || (lines.length >= 2 && !DIRECTION_PREFIX.test(original))) {
    let text = original;
    if (lyricsPrefixed) text = original.replace(LYRICS_PREFIX, '');
    else if (quoted) text = quoted[2];
    text = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).join('\n');
    return {
      ...base,
      kind: 'lyrics',
      text,
      language: detectLanguage(text),
      global: false,
      ambiguous: false
    };
  }

  const explicit = DIRECTION_PREFIX.test(original);
  const body = original.replace(DIRECTION_PREFIX, '');
  const { remainder, negations } = extractNegations(body);
  const translated = translateHebrew(remainder);
  const isGlobal = GENRE_RE.test(translated);
  const looksLikeDirection = explicit || isGlobal || DIRECTION_HINT.test(original) || negations.length > 0;
  const wordCount = original.split(/\s+/).length;

  return {
    ...base,
    kind: 'direction',
    text: translated,
    language: detectLanguage(original),
    global: isGlobal,
    // A short multi-word line with no musical vocabulary might really be a lyric.
    ambiguous: !looksLikeDirection && wordCount >= 3,
    negations
  };
};
