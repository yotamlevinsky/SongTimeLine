import type { PitchLevel } from '../../types/music';
import { DYNAMICS, INSTRUMENTS, MOOD, REGISTER, TEMPO, TEXTURE } from './knowledge';
import type { Trajectory } from './arrangement';
import { describeTransition } from './arrangement';
import type { BuiltTimeline } from './buildSegments';
import type { InstrumentFamily, Role, Segment } from './types';

/** Building blocks of the Style field. Each returns plain English; nothing here is a Suno "token". */

export const joinList = (items: string[]): string =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const dur = (s: Segment) => s.end - s.start;

/** The value that holds for the longest total time. */
const dominant = <T>(segments: Segment[], pick: (s: Segment) => T | null): T | null => {
  const totals = new Map<T, number>();
  for (const s of segments) {
    const v = pick(s);
    if (v !== null) totals.set(v, (totals.get(v) ?? 0) + dur(s));
  }
  return [...totals.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
};

const allSame = <T>(segments: Segment[], pick: (s: Segment) => T | null): T | null => {
  const vals = new Set(segments.map(pick));
  return vals.size === 1 ? [...vals][0] : null;
};

const registerPhrase = (regs: PitchLevel[]): string => joinList(regs.map(r => REGISTER[r]));

// ---------- Identity ----------

export const globalTempo = (segments: Segment[]) => dominant(segments, s => s.effTempo);

const moodPhrase = (segments: Segment[]): string | null => {
  const totals = new Map<string, number>();
  for (const s of segments) for (const m of s.effMoods) totals.set(m, (totals.get(m) ?? 0) + dur(s));
  const ranked = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  if (ranked.length === 0) return null;
  const [top, second] = ranked;
  const moods = ranked.map(r => r[0]);
  if (moods.includes('happy') && moods.includes('sad')) return 'bittersweet, joyful yet melancholic';
  const a = MOOD[top[0] as keyof typeof MOOD].adj;
  if (second && second[1] >= top[1] * 0.4) {
    return `${a}, with ${MOOD[second[0] as keyof typeof MOOD].adj} undertones`;
  }
  return a;
};

export const identityLine = (t: BuiltTimeline, instrumental: boolean): string => {
  const { segments, texts } = t;
  const genre = texts.filter(x => x.kind === 'direction' && x.global && x.text).map(x => x.text);
  const bits: string[] = [];
  if (genre.length) bits.push(genre.join(', '));
  bits.push(instrumental ? 'purely instrumental' : 'vocal-led piece');

  const mood = moodPhrase(segments);
  if (mood) bits.push(mood);

  const tempo = globalTempo(segments);
  if (tempo) bits.push(`${TEMPO[tempo].phrase}, around ${TEMPO[tempo].bpm} BPM with a stable pulse`);

  const dyn = allSame(segments, s => s.effDynamics);
  if (dyn) bits.push(`${DYNAMICS[dyn].adj} dynamics`);
  const tex = allSame(segments, s => s.effTexture);
  if (tex) bits.push(`${TEXTURE[tex].adj} texture`);
  return `${cap(bits.join(', '))}.`;
};

// ---------- Instrumentation ----------

interface PaletteEntry {
  family: InstrumentFamily;
  role: Role;
  registers: PitchLevel[];
  first: number;
  last: number;
  energy: number;
}

const collectPalette = (segments: Segment[]): PaletteEntry[] => {
  const map = new Map<InstrumentFamily, PaletteEntry & { roles: Map<Role, number> }>();
  segments.forEach((s, i) => {
    for (const p of s.instruments) {
      const e =
        map.get(p.family) ??
        { family: p.family, role: p.role, registers: [], first: i, last: i, energy: 0, roles: new Map<Role, number>() };
      e.last = i;
      e.roles.set(p.role, (e.roles.get(p.role) ?? 0) + dur(s));
      e.registers = [...new Set([...e.registers, ...p.registers])];
      e.energy += (s.energy ?? 0.5) * dur(s);
      map.set(p.family, e);
    }
  });
  return [...map.values()].map(e => {
    const total = segments.filter((_, i) => i >= e.first && i <= e.last).reduce((s, x) => s + dur(x), 0);
    const role = [...e.roles.entries()].sort((a, b) => b[1] - a[1])[0][0];
    return { family: e.family, role, registers: e.registers, first: e.first, last: e.last, energy: e.energy / total };
  });
};

const presence = (e: PaletteEntry, count: number): string => {
  if (e.first === 0 && e.last === count - 1) return '';
  if (e.first === 0) return 'early on';
  if (e.last === count - 1) return 'entering later';
  return 'in the middle section';
};

export const instrumentationClause = (segments: Segment[]): string | null => {
  const palette = collectPalette(segments);
  if (palette.length === 0) return null;
  const order: Record<Role, number> = { lead: 0, equal: 1, support: 2, bed: 3 };
  palette.sort((a, b) => order[a.role] - order[b.role]);

  const parts = palette.map(e => {
    const spec = INSTRUMENTS[e.family];
    const role = e.role === 'equal' ? 'equal partner in the ensemble' : spec.roles[e.role];
    const articulation = e.energy < 0.5 ? spec.soft : spec.firm;
    const bits = [role, articulation];
    if (e.registers.length) bits.push(registerPhrase(e.registers));
    const when = presence(e, segments.length);
    return `${spec.name} (${bits.join(', ')})${when ? ` ${when}` : ''}`;
  });
  return `${cap(parts.join('; '))}.`;
};

// ---------- Vocals ----------

export const vocalClause = (t: BuiltTimeline): string | null => {
  const vocalSegs = t.segments.filter(s => s.vocal);
  if (vocalSegs.length === 0) return null;
  const regs = [...new Set(vocalSegs.flatMap(s => s.vocal?.registers ?? []))];
  const lyrics = t.texts.filter(x => x.kind === 'lyrics');
  const langs = new Set(lyrics.map(l => l.language).filter(l => l !== 'none'));

  let base = 'Lead vocals';
  if (langs.has('mixed') || (langs.has('he') && langs.has('en'))) {
    base = 'Bilingual Hebrew and English vocals with natural code-switching';
  } else if (langs.has('he')) {
    base = 'Hebrew-language vocals, clear contemporary Israeli Hebrew pronunciation, natural word stress, mostly syllabic';
  } else if (langs.has('en')) {
    base = 'English-language vocals';
  }
  return `${base}${regs.length ? `, ${registerPhrase(regs)}` : ''}.`;
};

// ---------- Arrangement narrative ----------

export interface NarrativeSentence {
  text: string;
  segment: number;
}

const leadNames = (s: Segment): string => {
  const leads = s.instruments.filter(i => i.role === 'lead' || i.role === 'equal');
  const pool = leads.length ? leads : s.instruments;
  return joinList(pool.map(i => INSTRUMENTS[i.family].name));
};

const opening = (s: Segment): string => {
  const who = [leadNames(s), s.vocal ? 'vocals' : ''].filter(Boolean);
  const bits: string[] = [];
  if (s.effDynamics) bits.push(`${DYNAMICS[s.effDynamics].adj} dynamics`);
  if (s.effTexture) bits.push(`${TEXTURE[s.effTexture].adj} texture`);
  const mood = s.effMoods[0] ? `; ${MOOD[s.effMoods[0]].treatment}` : '';
  const subject = who.length ? ` with ${joinList(who)}` : '';
  return `Opens${subject}${bits.length ? `, ${joinList(bits)}` : ''}${mood}.`;
};

const leadIn = (i: number, last: number, traj: Trajectory): string => {
  if (i === last) return 'In the final section,';
  if (traj.peak === i && traj.shape !== 'steady') return 'At the peak,';
  return i === 1 ? 'Then' : 'Afterwards';
};

export const narrative = (segments: Segment[], traj: Trajectory): NarrativeSentence[] => {
  if (segments.length === 0) return [];
  const out: NarrativeSentence[] = [{ text: opening(segments[0]), segment: 0 }];
  for (let i = 1; i < segments.length; i++) {
    const cur = segments[i];
    const events = describeTransition(segments[i - 1], cur).map(ev =>
      ev.startsWith('dynamics') && cur.effDynamics ? `${ev} to ${DYNAMICS[cur.effDynamics].adj} intensity` : ev
    );
    const hasLyrics = cur.texts.some(x => x.kind === 'lyrics');
    const body = events.length
      ? joinList(events)
      : hasLyrics
        ? 'the arrangement holds steady while the vocal carries the section'
        : 'the arrangement continues unchanged';
    const sentence = `${leadIn(i, segments.length - 1, traj)} ${body}.`;
    out.push({ text: sentence, segment: i });
  }
  return out;
};
