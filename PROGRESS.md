# Progress Log

Running log of what we did, milestones reached, and open items.
Newest session first. Update at the end of every session.

## Current Status (as of 2026-12-14)

- Tests: 17/17 pass (`npx vitest run`)
- Type-check: FAILS (`npx tsc --noEmit`), so `npm run build` fails
- `dist/` is stale (from 2026-11-29)
- Icons: all 38 object SVGs + 6 category SVGs exist; not yet confirmed visually in the browser

## Open Items

- [ ] Fix type errors: `App.tsx:83` and `FreeCanvas.tsx:124` (`value: string` vs `MusicalElement` union)
- [ ] Remove unused declarations: `canvasRef` (App.tsx), `duration`/`onDurationChange` (FreeCanvas.tsx), `Music` (Header.tsx), `GripVertical` (Timeline.tsx)
- [ ] Check icons in the browser (palette, canvas, drag ghosts)
- [ ] Update README architecture section (FreeCanvas, SimplePalette, ObjectImage, objectAssets, `public/` icons)
- [ ] Rebuild `dist/`

### Review findings (2026-12-14, from running dev server + code read; not yet visually verified)

- [ ] Drop position bug: `FreeCanvas.handleDrop` measures x/y from the bordered+padded canvas (`canvasRef`), but cards are positioned inside `contentRef` (20px inset) and the drop ignores the drag-image grab offset. Cards jump on drop, and y feeds the prompt engine (vertical position = prominence), so it affects output.
- [ ] No clamping for dragged cards: y is unbounded (prompt engine expects `LAYER_RANGE`), x max leaves 160px cards overflowing the 800px canvas.
- [ ] Y position is stored as a string in `element.label`; `prompt/segmentation.ts` parses it. Fragile; consider a real `y` field (needs storage migration).
- [ ] Duplicated constants: `App.tsx` hardcodes 800 / 60 instead of `CANVAS_WIDTH` / shared duration.
- [ ] Dead code: `totalDuration` forced to 60, `onDurationChange` and `duration` props unused.
- [ ] Help text in `App.tsx` and README describe the old flow ("Add to timeline", "resize edge"); resizing no longer exists.
- [ ] Text element shows "לחץ לעריכה" but only the pencil button (hover-only) starts editing; clicking does nothing.
- [ ] Touch devices: HTML5 drag-and-drop does not work on touch, and hover-only delete/edit buttons are unreachable. Matters for the target audience (children/students on tablets).
- [ ] Dragged card is not brought to front; overlapping cards keep insertion order.
- [ ] Drag ghost (`cloneNode`) has no explicit width, so it may not match the palette item size.
- [ ] `FreeCanvas` mousemove effect omits `elements` from deps (stale closure risk).
- [ ] Fixed 800px canvas inside `lg:col-span-3` may overflow on narrower screens.

## Milestones

- 2026-11-29: Project scaffolded (Vite + React + TS + Tailwind)
- 2026-12-09: Prompt engine rewritten (`src/utils/prompt/*`)
- 2026-12-10: SVG icons for draggable objects added and tested

## Session Log

### 2026-12-14
- Reviewed project state from file timestamps (not a git repo) and ran tsc + vitest.
- Found type-check failures (see Open Items).
- Created this file and `CLAUDE.md`.
- Started dev server (`npm run dev`, http://127.0.0.1:5173); all modules and icons serve with HTTP 200.
- Code review of App, FreeCanvas, SimplePalette; findings listed under "Review findings".
- Fixed all tsc errors (widened `MusicalElement.value` to include `string`, removed unused vars/imports). `npm run build` and 17/17 tests pass.
- `git init` (branch main), ignored `.claude/settings.local.json`, initial commit `5f16705`.
- Pushed `main` to https://github.com/yotamlevinsky/SongTimeLine (public).
- Deployed to Vercel: https://songtimeline.vercel.app (project `songtimeline`, linked to the GitHub repo, so pushes to `main` redeploy).
- Note: `vercel curl` created a Protection Bypass for Automation secret on the project; revoke in Vercel settings if unwanted.

### 2026-12-10
- Added SVG assets: `public/objects/<category>/<value>.svg` (38) and `public/categories/*.svg` (6).
- Added `src/utils/objectAssets.ts` (whitelist-based URL resolver + preload).
- Added `src/components/ObjectImage.tsx` (image with emoji/text fallback).
- Wired icons into `SimplePalette.tsx` and `FreeCanvas.tsx`.
- Added `objectAssets.test.ts` (asset existence, counts, path safety, SVG spec).
- Added `Suno_Draggable_Object_Assets.zip` (source asset bundle).

### 2026-12-09
- Rewrote prompt generation: `promptGenerator.ts` now orchestrates `src/utils/prompt/*`
  (segmentation, state, style, lyrics, exclude, notes, arrangement, free text) and `layout.ts`.
- Updated `PromptDisplay.tsx` and README usage/architecture.
- Added `Suno_v6_Technical_Prompt_Engineering_Handbook.md` as the reference.
- Added `promptGenerator.test.ts`.

### 2026-11-29
- Initial scaffold: `App`, `Timeline`, `ElementPalette`, `Header`, `elementDefinitions`, `storage`, Tailwind/Vite config.
