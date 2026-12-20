import { elementDefinitions } from './elementDefinitions';

/**
 * Resolves SVG asset URLs for draggable objects.
 *
 * Paths are only ever produced from a whitelist built from `elementDefinitions`
 * (plus one fixed path for the free-text object). User-entered text is never
 * used to build a path.
 */

const base = (): string => {
  const b = import.meta.env.BASE_URL || '/';
  return b.endsWith('/') ? b : `${b}/`;
};

const objectPaths = new Map<string, string>();
const categoryPaths = new Map<string, string>();

for (const def of elementDefinitions) {
  categoryPaths.set(def.type, `categories/${def.type}.svg`);
  for (const option of def.options) {
    objectPaths.set(`${def.type}:${option.value}`, `objects/${def.type}/${option.value}.svg`);
  }
}

const TEXT_PATH = 'objects/text/free-text.svg';

/** URL of the icon for a specific object, or null if it is not a known object. */
export function getObjectImageSrc(type: string, value: string): string | null {
  if (type === 'text') return base() + TEXT_PATH;
  const path = objectPaths.get(`${type}:${value}`);
  return path ? base() + path : null;
}

/** URL of a category header icon, or null if the category is unknown. */
export function getCategoryImageSrc(type: string): string | null {
  if (type === 'text') return base() + TEXT_PATH;
  const path = categoryPaths.get(type);
  return path ? base() + path : null;
}

/** All known asset URLs, used to warm the cache so drag ghosts are not blank. */
export function getAllAssetSrcs(): string[] {
  return [
    base() + TEXT_PATH,
    ...Array.from(categoryPaths.values(), (p) => base() + p),
    ...Array.from(objectPaths.values(), (p) => base() + p),
  ];
}

/** Relative asset paths (no base), for tests that check files on disk. */
export function getAllRelativeAssetPaths(): string[] {
  return [TEXT_PATH, ...categoryPaths.values(), ...objectPaths.values()];
}

let preloaded = false;

export function preloadObjectAssets(): void {
  if (preloaded || typeof Image === 'undefined') return;
  preloaded = true;
  for (const src of getAllAssetSrcs()) {
    const img = new Image();
    img.src = src;
  }
}
