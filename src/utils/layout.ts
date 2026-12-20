/**
 * Canvas geometry shared by the canvas UI and the prompt engine.
 * Vertical position on the canvas carries musical meaning:
 * higher on the canvas = more prominent (foreground) role.
 */
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 500;

// Canvas border + padding on each side, and the approximate height of an element card.
const CANVAS_INSET = 20;
const CARD_HEIGHT = 100;

/** Usable range for an element's top coordinate (px). */
export const LAYER_RANGE = CANVAS_HEIGHT - 2 * CANVAS_INSET - CARD_HEIGHT;
