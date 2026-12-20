/**
 * Core data model for musical elements
 */

export type ElementType =
  | 'dynamics'      // Volume/intensity (pp, p, mf, f, ff)
  | 'tempo'         // Speed (slow, moderate, fast)
  | 'pitch'         // High/low
  | 'timbre'        // Instrument/sound quality
  | 'mood'          // Musical character/emotion
  | 'texture'       // Density/layering
  | 'text';         // Free text from user

export type DynamicsLevel = 'pp' | 'p' | 'mp' | 'mf' | 'f' | 'ff';
export type TempoLevel = 'largo' | 'adagio' | 'andante' | 'moderato' | 'allegro' | 'presto';
export type PitchLevel = 'very-low' | 'low' | 'mid' | 'high' | 'very-high';
export type TimbreType = 'strings' | 'brass' | 'woodwinds' | 'piano' | 'guitar' | 'drums' | 'synth' | 'voice';
export type MoodType = 'happy' | 'sad' | 'energetic' | 'calm' | 'mysterious' | 'dramatic' | 'playful';
export type TextureType = 'sparse' | 'light' | 'moderate' | 'rich' | 'dense';

export interface MusicalElement {
  id: string;
  type: ElementType;
  startTime: number;  // in seconds
  duration: number;   // in seconds
  /** A level/type value for musical elements, or the user's free text for `text` elements. */
  value: DynamicsLevel | TempoLevel | PitchLevel | TimbreType | MoodType | TextureType | string;
  label?: string;
}

export interface Project {
  id: string;
  name: string;
  totalDuration: number; // in seconds
  elements: MusicalElement[];
  createdAt: number;
  updatedAt: number;
}

export interface ElementDefinition {
  type: ElementType;
  label: string;
  icon: string;
  color: string;
  options: Array<{
    value: string;
    label: string;
    description: string;
  }>;
}
