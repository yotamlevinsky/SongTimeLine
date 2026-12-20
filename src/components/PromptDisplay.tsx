import React, { useMemo, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, ChevronUp, Copy, Info, Lightbulb, ShieldCheck } from 'lucide-react';
import { generateSunoPrompt } from '../utils/promptGenerator';
import type { NoteKind } from '../utils/prompt/types';
import { Project } from '../types/music';

interface PromptDisplayProps {
  project: Project;
}

const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

const NOTE_STYLE: Record<NoteKind, { icon: React.ReactNode; cls: string; label: string }> = {
  warning: { icon: <AlertTriangle className="w-4 h-4" />, cls: 'bg-amber-50 border-amber-300 text-amber-900', label: 'אזהרה' },
  assumption: { icon: <Lightbulb className="w-4 h-4" />, cls: 'bg-blue-50 border-blue-300 text-blue-900', label: 'הנחה' },
  verify: { icon: <ShieldCheck className="w-4 h-4" />, cls: 'bg-green-50 border-green-300 text-green-900', label: 'לבדיקה' },
  info: { icon: <Info className="w-4 h-4" />, cls: 'bg-gray-50 border-gray-300 text-gray-800', label: 'מידע' }
};

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };
  return (
    <button
      onClick={copy}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold hover:from-purple-700 hover:to-pink-700 transition-all"
      dir="rtl"
    >
      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      <span>{copied ? 'הועתק' : 'העתק'}</span>
    </button>
  );
};

const Field: React.FC<{ title: string; hint: string; text: string; badge?: string }> = ({ title, hint, text, badge }) => (
  <div className="bg-white rounded-xl p-4 border-2 border-purple-300 shadow-inner">
    <div className="flex items-center justify-between gap-2 mb-2" dir="rtl">
      <div>
        <span className="font-bold text-lg">{title}</span>
        <span className="text-sm text-gray-500 mr-2">{hint}</span>
        {badge && <span className="text-xs text-gray-400 mr-2">{badge}</span>}
      </div>
      <CopyButton text={text} />
    </div>
    <p className="text-gray-800 leading-relaxed whitespace-pre-wrap text-left" dir="ltr">
      {text}
    </p>
  </div>
);

export const PromptDisplay: React.FC<PromptDisplayProps> = ({ project }) => {
  const [showMap, setShowMap] = useState(false);
  const empty = project.elements.length === 0;
  const prompt = useMemo(() => (empty ? null : generateSunoPrompt(project)), [project, empty]);

  return (
    <div className="bg-gradient-to-br from-purple-100 via-pink-100 to-blue-100 rounded-xl shadow-lg p-6 border-4 border-purple-300">
      <div className="flex items-center gap-3 mb-4 justify-center" dir="rtl">
        <h2 className="text-2xl font-bold">פרומפט ל-Suno AI</h2>
        <span className="text-4xl">✨</span>
      </div>

      {!prompt ? (
        <div className="bg-white rounded-xl p-5 min-h-[120px] border-2 border-purple-300 shadow-inner">
          <p className="text-gray-400 text-center text-lg" dir="rtl">
            🎵 הוסף אלמנטים מוזיקליים כדי ליצור את הפרומפט שלך
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div
            className={`rounded-lg px-4 py-2 text-sm font-bold ${prompt.instrumental ? 'bg-indigo-100 text-indigo-900' : 'bg-pink-100 text-pink-900'}`}
            dir="rtl"
          >
            {prompt.instrumental ? 'יצירה אינסטרומנטלית – להפעיל Instrumental ב-Suno' : 'יצירה עם שירה – לכבות Instrumental ב-Suno'}
          </div>

          <Field title="Style" hint="שדה הסגנון" text={prompt.style} badge={`${wordCount(prompt.style)} מילים`} />
          {prompt.lyrics && <Field title="Lyrics" hint="שדה המילים (המילים שלכם בלבד)" text={prompt.lyrics} />}
          {prompt.exclude && <Field title="Exclude" hint="שדה ההחרגה" text={prompt.exclude} />}

          {prompt.notes.length > 0 && (
            <div className="bg-white rounded-xl p-4 border-2 border-purple-200" dir="rtl">
              <h3 className="font-bold mb-2">הערות והנחות</h3>
              <ul className="space-y-2">
                {prompt.notes.map((n, i) => (
                  <li key={i} className={`flex gap-2 items-start text-sm border rounded-lg px-3 py-2 ${NOTE_STYLE[n.kind].cls}`}>
                    <span className="mt-0.5 shrink-0">{NOTE_STYLE[n.kind].icon}</span>
                    <span>
                      <strong>{NOTE_STYLE[n.kind].label}: </strong>
                      {n.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-white rounded-xl p-4 border-2 border-purple-200" dir="rtl">
            <h3 className="font-bold mb-2">מה לבדוק בתוצאה</h3>
            <ul className="space-y-1 text-sm">
              {prompt.acceptance.map((a, i) => (
                <li key={i} className="flex gap-2">
                  <span className={`shrink-0 text-xs font-bold px-2 rounded ${a.priority === 'must' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-700'}`}>
                    {a.priority === 'must' ? 'חובה' : 'רצוי'}
                  </span>
                  <span>{a.text}</span>
                </li>
              ))}
            </ul>
            <h3 className="font-bold mt-4 mb-2">הגדרות ב-Suno</h3>
            <ul className="list-disc pr-5 space-y-1 text-sm">
              {prompt.controls.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-xl p-4 border-2 border-purple-200" dir="rtl">
            <button onClick={() => setShowMap(v => !v)} className="w-full flex items-center justify-between font-bold">
              <span>מפת המבנה (להתמצאות שלכם – לא להדבקה)</span>
              {showMap ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            {showMap && (
              <ul className="mt-3 space-y-2 text-sm">
                {prompt.arrangement.map(a => (
                  <li key={a.label} className="border rounded-lg px-3 py-2">
                    <div className="flex justify-between font-bold">
                      <span>{a.label}</span>
                      <span dir="ltr">
                        {Math.round(a.start)}–{Math.round(a.end)}s
                      </span>
                    </div>
                    <div className="text-gray-700">{a.summary}</div>
                    {a.energy !== null && (
                      <div className="h-1.5 bg-gray-200 rounded mt-1">
                        <div className="h-1.5 bg-purple-500 rounded" style={{ width: `${Math.round(a.energy * 100)}%` }} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
