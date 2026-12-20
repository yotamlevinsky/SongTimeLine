import { ElementDefinition } from '../types/music';

/**
 * Visual and semantic definitions for all musical element types
 */
export const elementDefinitions: ElementDefinition[] = [
  {
    type: 'dynamics',
    label: 'עוצמה',
    icon: '🔊',
    color: '#3b82f6',
    options: [
      { value: 'pp', label: 'שקט מאוד', description: 'pp' },
      { value: 'p', label: 'שקט', description: 'p' },
      { value: 'mp', label: 'בינוני שקט', description: 'mp' },
      { value: 'mf', label: 'בינוני חזק', description: 'mf' },
      { value: 'f', label: 'חזק', description: 'f' },
      { value: 'ff', label: 'חזק מאוד', description: 'ff' }
    ]
  },
  {
    type: 'tempo',
    label: 'מהירות',
    icon: '⏱️',
    color: '#8b5cf6',
    options: [
      { value: 'largo', label: 'איטי מאוד', description: '🐌' },
      { value: 'adagio', label: 'איטי', description: '🚶' },
      { value: 'andante', label: 'קצב הליכה', description: '🚶‍♂️' },
      { value: 'moderato', label: 'בינוני', description: '🏃' },
      { value: 'allegro', label: 'מהיר', description: '🏃‍♂️' },
      { value: 'presto', label: 'מהיר מאוד', description: '⚡' }
    ]
  },
  {
    type: 'pitch',
    label: 'גובה צליל',
    icon: '🎵',
    color: '#ec4899',
    options: [
      { value: 'very-low', label: 'נמוך מאוד', description: '⬇️⬇️' },
      { value: 'low', label: 'נמוך', description: '⬇️' },
      { value: 'mid', label: 'אמצעי', description: '↔️' },
      { value: 'high', label: 'גבוה', description: '⬆️' },
      { value: 'very-high', label: 'גבוה מאוד', description: '⬆️⬆️' }
    ]
  },
  {
    type: 'timbre',
    label: 'כלי נגינה',
    icon: '🎸',
    color: '#f59e0b',
    options: [
      { value: 'strings', label: 'מיתרים', description: '🎻' },
      { value: 'brass', label: 'נחושת', description: '🎺' },
      { value: 'woodwinds', label: 'עץ', description: '🎷' },
      { value: 'piano', label: 'פסנתר', description: '🎹' },
      { value: 'guitar', label: 'גיטרה', description: '🎸' },
      { value: 'drums', label: 'תופים', description: '🥁' },
      { value: 'synth', label: 'סינתיסייזר', description: '🎛️' },
      { value: 'voice', label: 'קול', description: '🎤' }
    ]
  },
  {
    type: 'mood',
    label: 'מצב רוח',
    icon: '💭',
    color: '#10b981',
    options: [
      { value: 'happy', label: 'שמח', description: '😊' },
      { value: 'sad', label: 'עצוב', description: '😢' },
      { value: 'energetic', label: 'אנרגטי', description: '⚡' },
      { value: 'calm', label: 'רגוע', description: '😌' },
      { value: 'mysterious', label: 'מסתורי', description: '🔮' },
      { value: 'dramatic', label: 'דרמטי', description: '🎭' },
      { value: 'playful', label: 'שובב', description: '🎪' }
    ]
  },
  {
    type: 'texture',
    label: 'מרקם',
    icon: '🎹',
    color: '#6366f1',
    options: [
      { value: 'sparse', label: 'דליל', description: '▪️' },
      { value: 'light', label: 'קל', description: '▪️▪️' },
      { value: 'moderate', label: 'בינוני', description: '▪️▪️▪️' },
      { value: 'rich', label: 'עשיר', description: '▪️▪️▪️▪️' },
      { value: 'dense', label: 'צפוף', description: '▪️▪️▪️▪️▪️' }
    ]
  }
];

export const getElementDefinition = (type: string): ElementDefinition | undefined => {
  return elementDefinitions.find(def => def.type === type);
};

export const getElementColor = (type: string): string => {
  return getElementDefinition(type)?.color || '#94a3b8';
};
