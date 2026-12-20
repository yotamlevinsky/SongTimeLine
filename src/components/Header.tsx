import React from 'react';
import { Save, FileText, Trash2 } from 'lucide-react';

interface HeaderProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  onSave: () => void;
  onNew: () => void;
  onClear: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  projectName,
  onProjectNameChange,
  onSave,
  onNew,
  onClear
}) => {
  return (
    <header className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 text-white shadow-lg">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="text-5xl">🎨</div>
            <div>
              <h1 className="text-3xl font-bold">מציירים מוזיקה</h1>
              <p className="text-sm opacity-90">Music Canvas</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              value={projectName}
              onChange={(e) => onProjectNameChange(e.target.value)}
              className="px-3 py-2 rounded-lg bg-white/20 backdrop-blur text-white placeholder-white/60 border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 text-right"
              placeholder="שם היצירה"
              dir="rtl"
            />

            <button
              onClick={onSave}
              className="p-3 bg-white/20 backdrop-blur rounded-lg hover:bg-white/30 transition-all border border-white/30 hover:scale-110"
              title="שמור"
            >
              <Save className="w-5 h-5" />
            </button>

            <button
              onClick={onNew}
              className="p-3 bg-white/20 backdrop-blur rounded-lg hover:bg-white/30 transition-all border border-white/30 hover:scale-110"
              title="חדש"
            >
              <FileText className="w-5 h-5" />
            </button>

            <button
              onClick={onClear}
              className="p-3 bg-red-500/80 backdrop-blur rounded-lg hover:bg-red-600 transition-all border border-white/30 hover:scale-110"
              title="נקה הכל"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
