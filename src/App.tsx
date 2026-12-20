import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FreeCanvas } from './components/FreeCanvas';
import { SimplePalette } from './components/SimplePalette';
import { PromptDisplay } from './components/PromptDisplay';
import { Project, MusicalElement } from './types/music';
import {
  saveProject,
  getCurrentProjectId,
  getProject,
  createNewProject
} from './utils/storage';

function App() {
  const [project, setProject] = useState<Project>(() => {
    const currentId = getCurrentProjectId();
    if (currentId) {
      const existing = getProject(currentId);
      if (existing) return { ...existing, totalDuration: 60 };
    }
    const newProj = createNewProject();
    return { ...newProj, totalDuration: 60 };
  });

  const [dragData, setDragData] = useState<{
    type: string;
    value: string;
    label: string;
    icon: string;
    color: string;
  } | null>(null);

  const updateProject = (updates: Partial<Project>) => {
    setProject(prev => ({
      ...prev,
      ...updates,
      updatedAt: Date.now()
    }));
  };

  const handleSave = () => {
    saveProject(project);
    const originalName = project.name;
    updateProject({ name: `${originalName} ✓` });
    setTimeout(() => {
      setProject(prev => ({ ...prev, name: originalName }));
    }, 1000);
  };

  const handleNewProject = () => {
    const confirmed = project.elements.length === 0 ||
      window.confirm('ליצור פרויקט חדש? שינויים לא שמורים יאבדו.');

    if (confirmed) {
      setProject(createNewProject());
    }
  };

  const handleClear = () => {
    const confirmed = window.confirm('למחוק את כל האלמנטים?');
    if (confirmed) {
      updateProject({ elements: [] });
    }
  };

  const handleDragStart = (type: string, value: string, label: string, icon: string, color: string) => {
    setDragData({ type, value, label, icon, color });
  };

  const handleCanvasDrop = (x: number, y: number) => {
    if (dragData) {
      const CANVAS_WIDTH = 800;
      const FIXED_DURATION = 60;
      const pixelsPerSecond = CANVAS_WIDTH / FIXED_DURATION;

      const newElement: MusicalElement = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: dragData.type as any,
        startTime: Math.max(0, Math.min(x / pixelsPerSecond, FIXED_DURATION - 1)),
        duration: 10,
        value: dragData.value || '',
        label: `${Math.max(0, y)}`
      };

      updateProject({
        elements: [...project.elements, newElement]
      });
      setDragData(null);
    }
  };

  const handleElementsChange = (elements: MusicalElement[]) => {
    updateProject({ elements });
  };

  const handleDurationChange = (duration: number) => {
    updateProject({ totalDuration: duration });
  };

  const handleProjectNameChange = (name: string) => {
    updateProject({ name });
  };

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (project.elements.length > 0) {
        saveProject(project);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [project]);

  return (
    <div className="min-h-screen bg-gray-100">
      <Header
        projectName={project.name}
        onProjectNameChange={handleProjectNameChange}
        onSave={handleSave}
        onNew={handleNewProject}
        onClear={handleClear}
      />

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left column: Palette */}
          <div className="lg:col-span-1" style={{ maxHeight: 'calc(100vh - 200px)' }}>
            <SimplePalette onDragStart={handleDragStart} />
          </div>

          {/* Right column: Canvas and Prompt */}
          <div className="lg:col-span-3 space-y-6">
            <FreeCanvas
              duration={project.totalDuration}
              elements={project.elements}
              onElementsChange={handleElementsChange}
              onDurationChange={handleDurationChange}
              onCanvasDrop={handleCanvasDrop}
            />

            <PromptDisplay project={project} />
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-gradient-to-r from-blue-100 to-purple-100 border-r-4 border-blue-500 p-6 rounded-xl shadow-lg" dir="rtl">
          <h3 className="font-bold text-2xl mb-4 flex items-center gap-2">
            <span>📚</span>
            <span>איך משתמשים?</span>
          </h3>
          <div className="space-y-3 text-gray-800 text-lg">
            <div className="flex items-start gap-3">
              <span className="text-2xl">1️⃣</span>
              <span>בחר סוג אלמנט מוזיקלי (עוצמה, מהירות, גובה צליל...)</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">2️⃣</span>
              <span>בחר ערך ספציפי (למשל: "חזק" לעוצמה)</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">3️⃣</span>
              <span>לחץ "הוסף לציר הזמן"</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">4️⃣</span>
              <span>גרור אלמנטים להזזה • משוך מהקצה לשינוי אורך</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">5️⃣</span>
              <span>צור שכבות של אלמנטים ליצירה מורכבת</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-2xl">6️⃣</span>
              <span>העתק את הפרומפט והדבק ב-Suno AI ליצירת המוזיקה! 🎵</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gradient-to-r from-purple-900 to-blue-900 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xl font-bold mb-2">
            🎨 מציירים מוזיקה – Music Canvas
          </p>
          <p className="text-sm opacity-75">
            שפה ויזואלית לדמיון מוזיקלי
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
