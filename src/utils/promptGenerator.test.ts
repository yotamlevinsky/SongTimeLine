import { describe, expect, it } from 'vitest';
import type { MusicalElement, Project } from '../types/music';
import { generateSunoPrompt } from './promptGenerator';
import { classifyText, extractNegations, translateHebrew } from './prompt/freeText';

let n = 0;
const el = (
  type: MusicalElement['type'],
  value: string,
  startTime: number,
  y = 100,
  duration = 10
): MusicalElement =>
  ({ id: `e${n++}`, type, value, startTime, duration, label: String(y) }) as MusicalElement;

const project = (elements: MusicalElement[]): Project =>
  ({ id: 'p', name: 'test', elements, totalDuration: 60, createdAt: '', updatedAt: '' }) as unknown as Project;

describe('generateSunoPrompt', () => {
  it('handles an empty canvas without crashing', () => {
    const r = generateSunoPrompt(project([]));
    expect(r.lyrics).toBeNull();
    expect(typeof r.style).toBe('string');
  });

  it('describes a single quiet piano piece as instrumental with a BPM suggestion', () => {
    const r = generateSunoPrompt(
      project([el('timbre', 'piano', 0, 0, 30), el('tempo', 'adagio', 0, 200, 30), el('dynamics', 'p', 0, 250, 30), el('mood', 'sad', 0, 300, 30)])
    );
    expect(r.instrumental).toBe(true);
    expect(r.style).toMatch(/instrumental/i);
    expect(r.style).toMatch(/piano/i);
    expect(r.style).toMatch(/70 BPM/);
    expect(r.exclude).toMatch(/human vocals/);
    expect(r.notes.some(x => x.kind === 'assumption' && x.text.includes('70'))).toBe(true);
  });

  it('turns a change in instruments and dynamics into a narrative of events', () => {
    const r = generateSunoPrompt(
      project([
        el('timbre', 'piano', 0, 0, 40),
        el('dynamics', 'p', 0, 250, 20),
        el('timbre', 'strings', 20, 50, 20),
        el('dynamics', 'ff', 20, 250, 20)
      ])
    );
    expect(r.arrangement.length).toBeGreaterThan(1);
    expect(r.style).toMatch(/strings enter/);
    expect(r.style).toMatch(/dynamics (build|surge)/);
  });

  it('gives the higher element the lead role and the lower one a supporting role', () => {
    const r = generateSunoPrompt(project([el('timbre', 'piano', 0, 0, 30), el('timbre', 'strings', 0, 340, 30)]));
    expect(r.style.indexOf('Piano')).toBeLessThan(r.style.indexOf('strings'));
    expect(r.style).toMatch(/main melodic figure/);
    expect(r.style).toMatch(/soft sustained bed|sustained harmonic support/);
  });

  it('binds a pitch element to the instrument it overlaps', () => {
    const r = generateSunoPrompt(project([el('timbre', 'piano', 0, 0, 30), el('pitch', 'low', 0, 0, 30)]));
    expect(r.style).toMatch(/piano \([^)]*low register/i);
  });

  it('routes lyrics to the Lyrics field and direction to the Style field', () => {
    const r = generateSunoPrompt(
      project([
        el('timbre', 'voice', 0, 0, 30),
        el('text', 'lyrics: שמש עולה\nעל הים', 0, 100, 10),
        el('text', 'jazz ballad, no drums', 0, 200, 10)
      ])
    );
    expect(r.instrumental).toBe(false);
    expect(r.lyrics).toContain('שמש עולה');
    expect(r.lyrics).toMatch(/^\[Verse 1\]/);
    expect(r.style).toMatch(/jazz ballad/i);
    expect(r.style).toMatch(/Hebrew/);
    expect(r.style).not.toContain('שמש');
    expect(r.exclude).toMatch(/drums/);
  });

  it('does not exclude an instrument that is also requested', () => {
    const r = generateSunoPrompt(project([el('timbre', 'drums', 0, 0, 30), el('text', 'style: no drums', 0, 100, 10)]));
    expect(r.exclude).not.toMatch(/drums/);
    expect(r.notes.some(x => x.kind === 'warning' && x.text.includes('drums'))).toBe(true);
  });

  it('reports contradictory overlapping dynamics', () => {
    const r = generateSunoPrompt(project([el('dynamics', 'pp', 0, 100, 30), el('dynamics', 'ff', 0, 200, 30)]));
    expect(r.notes.some(x => x.text.includes('סותרת'))).toBe(true);
  });

  it('never exceeds the style word budget', () => {
    const els = [
      ...(['piano', 'strings', 'brass', 'drums', 'guitar'] as const).map((f, i) => el('timbre', f, i * 10, i * 60, 20)),
      el('dynamics', 'pp', 0, 300, 10),
      el('dynamics', 'ff', 20, 300, 10),
      el('dynamics', 'mp', 40, 300, 10)
    ];
    const r = generateSunoPrompt(project(els));
    expect(r.style.split(/\s+/).length).toBeLessThanOrEqual(175);
  });
});

describe('free text', () => {
  it('extracts negations in English and Hebrew', () => {
    expect(extractNegations('warm jazz, no drums and no bass').negations).toEqual(['drums', 'bass']);
    expect(extractNegations('בלי תופים').negations).toEqual(['drums']);
  });

  it('translates Hebrew vocabulary with attached prefixes', () => {
    expect(translateHebrew('בגיטרה איטית')).toBe('guitar slow');
  });

  it('treats unmarked short prose as direction and flags it', () => {
    const t = classifyText('x', 0, 'the moon is rising tonight');
    expect(t?.kind).toBe('direction');
    expect(t?.ambiguous).toBe(true);
  });
});
