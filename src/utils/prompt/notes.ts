import type { Trajectory } from './arrangement';
import { detectTensions } from './arrangement';
import type { BuiltTimeline } from './buildSegments';
import { DYNAMICS, TEMPO } from './knowledge';
import type { StyleResult } from './style';
import type { AcceptanceCheck, ArrangementEntry, InstrumentFamily, Note, Segment } from './types';

/** User-facing commentary (Hebrew): what was assumed, what may not survive generation, what to check. */

const FAMILY_HE: Record<InstrumentFamily, string> = {
  strings: 'כלי קשת',
  brass: 'כלי נשיפה מפליז',
  woodwinds: 'כלי נשיפה מעץ',
  piano: 'פסנתר',
  guitar: 'גיטרה',
  drums: 'תופים',
  synth: 'סינתיסייזר'
};

const ROLE_HE = { lead: 'מוביל', support: 'תמיכה', bed: 'רקע', equal: 'שווה' } as const;

const sec = (n: number) => `${Math.round(n)}s`;

export const buildNotes = (
  t: BuiltTimeline,
  style: StyleResult,
  traj: Trajectory,
  instrumental: boolean,
  hasLyricsText: boolean
): Note[] => {
  const notes: Note[] = [];
  const { segments } = t;

  if (style.bpm) {
    notes.push({
      kind: 'assumption',
      text: `ה-BPM (${style.bpm}) הוא נקודת פתיחה מוצעת שנגזרה מהמהירות שבחרתם, לא ערובה. בדקו בשמיעה.`
    });
  }

  const tempos = new Set(segments.map(s => s.effTempo).filter(Boolean));
  if (tempos.size > 1) {
    notes.push({
      kind: 'warning',
      text: 'הקנבס כולל כמה מהירויות שונות. שינוי קצב בתוך שיר אחד הוא לא יציב בסונו; הפרומפט נשען על הקצב הדומיננטי והשינויים מתוארים כמגמה בלבד.'
    });
  }

  if (t.gaps.length > 0) {
    notes.push({
      kind: 'info',
      text: 'יש קטעים ריקים בציר הזמן. הם לא פורשו כשתיקה – המצב הקודם נמשך דרכם.'
    });
  }

  if (!instrumental && !hasLyricsText) {
    notes.push({
      kind: 'info',
      text: 'הוספתם קול אך לא מילים, ולכן סונו תכתוב מילים בעצמה. כדי לשלוט במילים, הוסיפו אלמנט טקסט שמתחיל ב-"מילים:" או כתבו אותן בכמה שורות.'
    });
  }

  for (const x of t.texts) {
    if (x.ambiguous) {
      notes.push({
        kind: 'assumption',
        text: `הטקסט "${x.original.slice(0, 40)}" סווג כהנחיה ולא כמילים (מילים שנכתבות בשדה המילים יושרו כמות שהן). לסימון כמילים: קידומת "מילים:", מרכאות, או כמה שורות.`
      });
    }
    if (x.kind === 'direction' && /[\u0590-\u05FF]/.test(x.text)) {
      notes.push({
        kind: 'warning',
        text: `בהנחיה "${x.original.slice(0, 40)}" נשארו מילים בעברית שלא תורגמו. סונו עובדת טוב יותר עם תיאורי סגנון באנגלית.`
      });
    }
  }

  for (const s of segments) {
    for (const c of s.conflicts) notes.push({ kind: 'warning', text: `קטע ${s.index + 1}: ${c}` });
  }
  notes.push(...detectTensions(segments));

  if (style.dropped > 0) {
    notes.push({
      kind: 'info',
      text: `כדי לשמור על שדה סגנון תמציתי (${style.words} מילים) קוצרו ${style.dropped} פרטים משניים.`
    });
  }

  notes.push({
    kind: 'verify',
    text: 'אורך השיר מקורב בלבד – סונו לא מבטיחה משך מדויק. אפשר לקצר או להאריך אחרי היצירה.'
  });
  notes.push({
    kind: 'verify',
    text: 'בדקו שהממשק לא חותך את שדה הסגנון; אם כן, קצרו תחילה את התיאור שבסוף (הפקה וסיום).'
  });
  if (traj.shape === 'varied') {
    notes.push({ kind: 'info', text: 'המסלול האנרגטי משתנה כמה פעמים; ייתכן שסונו תחליק חלק מהשינויים.' });
  }
  return notes;
};

export const buildAcceptance = (
  t: BuiltTimeline,
  style: StyleResult,
  traj: Trajectory,
  instrumental: boolean
): AcceptanceCheck[] => {
  const checks: AcceptanceCheck[] = [];
  const first = t.segments[0];

  checks.push({
    priority: 'must',
    text: instrumental ? 'אין קול אנושי בהקלטה (גם לא המהום או מקהלה).' : 'יש שירה בהקלטה והיא ברורה.'
  });
  if (!instrumental) {
    const langs = new Set(t.texts.filter(x => x.kind === 'lyrics').map(x => x.language));
    if (langs.has('he')) checks.push({ priority: 'must', text: 'ההגייה בעברית ברורה והמילים נשמעות כפי שנכתבו.' });
  }
  const lead = first?.instruments.filter(i => i.role === 'lead' || i.role === 'equal') ?? [];
  if (lead.length) {
    checks.push({
      priority: 'must',
      text: `הפתיחה מובלת על ידי ${lead.map(i => FAMILY_HE[i.family]).join(' ו')}.`
    });
  }
  if (style.bpm) checks.push({ priority: 'should', text: `הקצב קרוב ל-${style.bpm} BPM (טווח סביר).` });
  if (t.segments.length > 1) {
    checks.push({ priority: 'should', text: 'ניתן לשמוע את השינויים בין הקטעים (כניסת/יציאת כלים, שינוי עוצמה).' });
  }
  if (traj.sentence) checks.push({ priority: 'should', text: 'מסלול האנרגיה תואם את הציור על הקנבס.' });
  checks.push({ priority: 'should', text: 'הסיום מרגיש טבעי ולא נקטע.' });
  return checks;
};

export const buildControls = (instrumental: boolean): string[] => [
  `מצב Instrumental: ${instrumental ? 'להפעיל' : 'לכבות'}.`,
  'הגדרות Weirdness / Variety: להתחיל בערך נמוך-בינוני ולהעלות רק אם התוצאה סטרילית מדי.',
  'להדביק כל שדה בנפרד: סגנון, מילים, החרגה.'
];

const describeSegment = (s: Segment): string => {
  const parts: string[] = [];
  if (s.instruments.length) {
    parts.push(s.instruments.map(i => `${FAMILY_HE[i.family]} (${ROLE_HE[i.role]})`).join(', '));
  }
  if (s.vocal) parts.push('שירה');
  if (s.effDynamics) parts.push(`עוצמה ${DYNAMICS[s.effDynamics].adj}`);
  if (s.effTempo) parts.push(`קצב ${s.effTempo} (~${TEMPO[s.effTempo].bpm})`);
  return parts.join(' · ');
};

export const buildArrangement = (segments: Segment[]): ArrangementEntry[] =>
  segments.map(s => ({
    label: `קטע ${s.index + 1}`,
    start: s.start,
    end: s.end,
    summary: describeSegment(s) || 'ללא שינוי',
    energy: s.energy
  }));

export const formatRange = (e: { start: number; end: number }): string => `${sec(e.start)}–${sec(e.end)}`;
