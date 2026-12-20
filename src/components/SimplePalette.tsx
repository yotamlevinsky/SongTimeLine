import React, { useEffect } from 'react';
import { elementDefinitions } from '../utils/elementDefinitions';
import { getCategoryImageSrc, getObjectImageSrc, preloadObjectAssets } from '../utils/objectAssets';
import { ObjectImage } from './ObjectImage';

interface SimplePaletteProps {
  onDragStart: (type: string, value: string, label: string, icon: string, color: string) => void;
}

export const SimplePalette: React.FC<SimplePaletteProps> = ({ onDragStart }) => {
  // Warm the cache so the cloned drag ghost never shows an empty image.
  useEffect(() => {
    preloadObjectAssets();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 h-full overflow-y-auto" dir="rtl">
      <div className="text-2xl font-bold mb-4 flex items-center gap-2">
        <span>🎨</span>
        <span>אלמנטים</span>
      </div>

      {/* Text Box Element */}
      <div className="mb-6">
        <div className="text-lg font-bold mb-2 text-purple-600 flex items-center gap-2">
          <ObjectImage src={getCategoryImageSrc('text')} fallback="✏️" size={24} fallbackClassName="text-lg" />
          <span>טקסט חופשי</span>
        </div>
        <div
          draggable
          onDragStart={(e) => {
            onDragStart('text', '', 'טקסט שלי', '✏️', '#a855f7');
            e.dataTransfer.effectAllowed = 'copy';
            // Create custom drag image centered on cursor
            const dragImg = e.currentTarget.cloneNode(true) as HTMLElement;
            dragImg.style.position = 'absolute';
            dragImg.style.top = '-1000px';
            document.body.appendChild(dragImg);
            e.dataTransfer.setDragImage(dragImg, 75, 30);
            setTimeout(() => document.body.removeChild(dragImg), 0);
          }}
          className="p-4 rounded-xl border-3 cursor-grab active:cursor-grabbing bg-purple-50 hover:bg-purple-100 transition-all hover:scale-105 shadow-md"
          style={{ borderColor: '#a855f7', borderWidth: '3px' }}
        >
          <div className="flex items-center gap-3">
            <ObjectImage src={getObjectImageSrc('text', '')} fallback="✏️" size={48} fallbackClassName="text-3xl" />
            <div className="flex-1 text-right">
              <div className="font-bold">טקסט חופשי</div>
              <div className="text-sm opacity-75">הוסף טקסט משלך</div>
            </div>
          </div>
        </div>
      </div>

      {/* Musical Elements */}
      {elementDefinitions.map((def) => (
        <div key={def.type} className="mb-6">
          <div className="text-lg font-bold mb-2 flex items-center gap-2" style={{ color: def.color }}>
            <ObjectImage src={getCategoryImageSrc(def.type)} fallback={def.icon} size={24} fallbackClassName="text-lg" />
            <span>{def.label}</span>
          </div>
          <div className="space-y-2">
            {def.options.map((option) => (
              <div
                key={option.value}
                draggable
                onDragStart={(e) => {
                  onDragStart(def.type, option.value, option.label, option.description, def.color);
                  e.dataTransfer.effectAllowed = 'copy';
                  // Create custom drag image centered on cursor
                  const dragImg = e.currentTarget.cloneNode(true) as HTMLElement;
                  dragImg.style.position = 'absolute';
                  dragImg.style.top = '-1000px';
                  document.body.appendChild(dragImg);
                  e.dataTransfer.setDragImage(dragImg, 75, 20);
                  setTimeout(() => document.body.removeChild(dragImg), 0);
                }}
                className="p-3 rounded-xl border-3 cursor-grab active:cursor-grabbing hover:scale-105 transition-all shadow-md"
                style={{
                  backgroundColor: def.color + '20',
                  borderColor: def.color,
                  borderWidth: '3px'
                }}
              >
                <div className="flex items-center gap-3">
                  <ObjectImage
                    src={getObjectImageSrc(def.type, option.value)}
                    fallback={option.description}
                    size={48}
                    fallbackClassName="text-2xl"
                  />
                  <div className="flex-1 text-right">
                    <div className="font-bold">{option.label}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
