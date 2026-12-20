import type { Project } from '../types/music';
import { analyseTrajectory } from './prompt/arrangement';
import { buildTimeline } from './prompt/buildSegments';
import { composeExclude } from './prompt/exclude';
import { composeLyrics, hasLyrics } from './prompt/lyrics';
import { buildAcceptance, buildArrangement, buildControls, buildNotes } from './prompt/notes';
import { composeStyle } from './prompt/style';
import type { SunoPrompt } from './prompt/types';

export type { SunoPrompt } from './prompt/types';

/**
 * Converts the canvas into structured Suno inputs (Style / Lyrics / Exclude) plus guidance.
 * Pipeline: place elements on the timeline -> split into sections where the musical state
 * changes -> resolve overlapping values -> describe the energy trajectory and transitions ->
 * compose the fields -> review for conflicts and unverifiable claims.
 */
export const generateSunoPrompt = (project: Project): SunoPrompt => {
  const timeline = buildTimeline(project.elements, project.totalDuration);
  const { segments } = timeline;

  const sungLyrics = hasLyrics(timeline);
  const voiceRequested = segments.some(s => s.vocal);
  const instrumental = !voiceRequested && !sungLyrics;

  const trajectory = analyseTrajectory(segments);
  const style = composeStyle(timeline, trajectory, instrumental);
  const exclusion = composeExclude(timeline, instrumental);

  const notes = [...buildNotes(timeline, style, trajectory, instrumental, sungLyrics), ...exclusion.notes];

  return {
    style: style.style,
    lyrics: composeLyrics(timeline),
    exclude: exclusion.exclude,
    instrumental,
    arrangement: buildArrangement(segments),
    notes,
    acceptance: buildAcceptance(timeline, style, trajectory, instrumental),
    controls: buildControls(instrumental)
  };
};
