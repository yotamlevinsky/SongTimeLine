import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { elementDefinitions } from './elementDefinitions';
import {
  getAllAssetSrcs,
  getAllRelativeAssetPaths,
  getCategoryImageSrc,
  getObjectImageSrc,
} from './objectAssets';

const PUBLIC_DIR = join(process.cwd(), 'public');

describe('object assets', () => {
  it('has an SVG file for every object, category and the free-text object', () => {
    const missing = getAllRelativeAssetPaths().filter((p) => !existsSync(join(PUBLIC_DIR, p)));
    expect(missing).toEqual([]);
  });

  it('covers all 37 values, 6 categories and the text object (44 assets)', () => {
    const valueCount = elementDefinitions.reduce((n, d) => n + d.options.length, 0);
    expect(valueCount).toBe(37);
    expect(elementDefinitions.length).toBe(6);
    expect(getAllRelativeAssetPaths().length).toBe(44);
    expect(getAllAssetSrcs().length).toBe(44);
  });

  it('resolves per-value and category URLs', () => {
    expect(getObjectImageSrc('dynamics', 'pp')).toBe('/objects/dynamics/pp.svg');
    expect(getObjectImageSrc('text', '')).toBe('/objects/text/free-text.svg');
    expect(getCategoryImageSrc('timbre')).toBe('/categories/timbre.svg');
  });

  it('never builds a path from unknown or user-entered values', () => {
    expect(getObjectImageSrc('text', '../../etc/passwd')).toBe('/objects/text/free-text.svg');
    expect(getObjectImageSrc('dynamics', '../secret')).toBeNull();
    expect(getObjectImageSrc('dynamics', 'pp/../../x')).toBeNull();
    expect(getObjectImageSrc('../x', 'pp')).toBeNull();
    expect(getObjectImageSrc('dynamics', 'חזק')).toBeNull();
    expect(getCategoryImageSrc('nope')).toBeNull();
  });

  it('keeps every SVG within the asset spec', () => {
    for (const p of getAllRelativeAssetPaths()) {
      const file = join(PUBLIC_DIR, p);
      const svg = readFileSync(file, 'utf8');
      expect(svg, p).toContain('viewBox="0 0 128 128"');
      expect(svg, p).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(svg, p).not.toMatch(/<(text|image|script|foreignObject|style|filter)\b/i);
      expect(svg, p).not.toMatch(/(href|src)\s*=\s*["'](?!#)/i);
      expect(statSync(file).size, p).toBeLessThan(8 * 1024);
    }
  });
});
