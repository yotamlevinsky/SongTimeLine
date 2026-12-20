import React, { useState, useRef } from 'react';
import { MusicalElement } from '../types/music';
import { Trash2, Edit2 } from 'lucide-react';
import { getElementDefinition, getElementColor } from '../utils/elementDefinitions';
import { CANVAS_HEIGHT, CANVAS_WIDTH } from '../utils/layout';
import { getObjectImageSrc } from '../utils/objectAssets';
import { ObjectImage } from './ObjectImage';

interface FreeCanvasProps {
  duration: number;
  elements: MusicalElement[];
  onElementsChange: (elements: MusicalElement[]) => void;
  onDurationChange: (duration: number) => void;
  onCanvasDrop: (x: number, y: number) => void;
}

export const FreeCanvas: React.FC<FreeCanvasProps> = ({
  elements,
  onElementsChange,
  onCanvasDrop
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [draggingElement, setDraggingElement] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [editingText, setEditingText] = useState<string | null>(null);
  const [textValue, setTextValue] = useState('');

  // Fixed timeline - fits on screen
  const FIXED_DURATION = 60; // 60 seconds
  const pixelsPerSecond = CANVAS_WIDTH / FIXED_DURATION; // ~13px per second

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (!canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Call the parent's drop handler with coordinates
    onCanvasDrop(x, y);
  };

  const handleElementDragStart = (e: React.MouseEvent, elementId: string) => {
    const element = elements.find(el => el.id === elementId);
    if (!element) return;

    // currentTarget is the positioned card wrapper; e.target may be an inner
    // child (e.g. the icon image), which would give a wrong grab offset.
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setDraggingElement(elementId);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!draggingElement || !contentRef.current) return;

    // Cards are absolutely positioned inside the inner container, so that
    // container (not the bordered, padded canvas) is the coordinate origin.
    const rect = contentRef.current.getBoundingClientRect();
    const newX = e.clientX - rect.left - dragOffset.x;
    const newY = e.clientY - rect.top - dragOffset.y;

    const updatedElements = elements.map(el => {
      if (el.id === draggingElement) {
        return {
          ...el,
          startTime: Math.max(0, Math.min(newX / pixelsPerSecond, FIXED_DURATION - 1)),
          label: `${newY}` // Store Y position in label temporarily
        };
      }
      return el;
    });

    onElementsChange(updatedElements);
  };

  const handleMouseUp = () => {
    setDraggingElement(null);
  };

  React.useEffect(() => {
    if (draggingElement) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingElement, dragOffset]);

  const deleteElement = (id: string) => {
    onElementsChange(elements.filter(el => el.id !== id));
  };

  const startEditText = (id: string) => {
    const element = elements.find(el => el.id === id);
    if (element && element.type === 'text') {
      setEditingText(id);
      setTextValue(element.value as string);
    }
  };

  const saveText = () => {
    if (editingText) {
      const updatedElements = elements.map(el => {
        if (el.id === editingText) {
          return { ...el, value: textValue };
        }
        return el;
      });
      onElementsChange(updatedElements);
      setEditingText(null);
      setTextValue('');
    }
  };

  const renderTimeMarkers = () => {
    const markers = [];
    for (let i = 0; i <= FIXED_DURATION; i += 10) {
      markers.push(
        <div
          key={i}
          className="absolute top-0 bottom-0 border-l border-gray-300"
          style={{ left: `${i * pixelsPerSecond}px` }}
        >
          <span className="absolute -top-6 -left-3 text-sm font-bold text-gray-500">{i}s</span>
        </div>
      );
    }
    return markers;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-4">
      <div className="flex justify-center items-center mb-3" dir="rtl">
        <div className="flex items-center gap-2 text-2xl font-bold">
          <span>🎵</span>
          <span>קנבס מוזיקלי</span>
          <span className="text-lg opacity-70">({FIXED_DURATION} שניות)</span>
        </div>
      </div>

      <div
        ref={canvasRef}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="relative bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 rounded-xl border-4 border-purple-300 p-4 mx-auto"
        style={{ height: `${CANVAS_HEIGHT}px`, width: `${CANVAS_WIDTH}px` }}
      >
        <div ref={contentRef} className="relative w-full h-full">
          {renderTimeMarkers()}

          {/* Drop zone hint */}
          {elements.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center text-gray-400 text-xl" dir="rtl">
                <div className="text-6xl mb-4">🎨</div>
                <div className="font-bold">גרור אלמנטים לכאן</div>
                <div className="text-lg">↶</div>
              </div>
            </div>
          )}

          {elements.map((element) => {
            const x = element.startTime * pixelsPerSecond;
            const y = element.label ? parseFloat(element.label) : 100;
            const isText = element.type === 'text';

            // Get element definition for visuals
            const def = !isText ? getElementDefinition(element.type) : null;
            const color = !isText ? getElementColor(element.type) : '#a855f7';
            const fallbackIcon = isText ? '✏️' : (def?.icon || '🎵');
            const imageSrc = getObjectImageSrc(element.type, isText ? '' : String(element.value));

            // Get Hebrew label for the value
            let hebrewLabel = element.value as string;
            if (!isText && def) {
              const option = def.options.find((opt: any) => opt.value === element.value);
              if (option) {
                hebrewLabel = option.label;
              }
            }

            return (
              <div
                key={element.id}
                className="absolute group cursor-move"
                style={{
                  left: `${x}px`,
                  top: `${y}px`,
                  width: '160px'
                }}
                onMouseDown={(e) => handleElementDragStart(e, element.id)}
              >
                <div
                  className="rounded-xl shadow-lg border-3 p-3 transition-all hover:shadow-2xl hover:scale-105"
                  style={{
                    backgroundColor: color + '30',
                    borderColor: color,
                    borderWidth: '3px'
                  }}
                >
                  <div className="flex items-center gap-2" dir="rtl">
                    <div className="flex-1 text-right min-w-0">
                      {isText ? (
                        editingText === element.id ? (
                          <input
                            type="text"
                            value={textValue}
                            onChange={(e) => setTextValue(e.target.value)}
                            onBlur={saveText}
                            onKeyDown={(e) => e.key === 'Enter' && saveText()}
                            autoFocus
                            className="w-full px-2 py-1 border rounded text-sm"
                            onClick={(e) => e.stopPropagation()}
                            onMouseDown={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <div>
                            <div className="font-bold text-sm truncate">
                              {element.value || 'לחץ לעריכה'}
                            </div>
                          </div>
                        )
                      ) : (
                        <div>
                          <div className="text-xs font-semibold opacity-75">{def?.label}</div>
                          <div className="font-bold text-sm truncate">{hebrewLabel}</div>
                        </div>
                      )}
                    </div>
                    <ObjectImage
                      src={imageSrc}
                      fallback={fallbackIcon}
                      size={48}
                      fallbackClassName="text-3xl"
                    />
                  </div>

                  <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isText && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startEditText(element.id);
                        }}
                        className="flex-1 p-1 bg-blue-100 hover:bg-blue-200 rounded text-xs"
                      >
                        <Edit2 className="w-4 h-4 mx-auto" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteElement(element.id);
                      }}
                      className="flex-1 p-1 bg-red-100 hover:bg-red-200 rounded text-xs"
                    >
                      <Trash2 className="w-4 h-4 mx-auto" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 text-center text-base" dir="rtl">
        💡 גרור אלמנטים מהצד השמאלי • גרור על הקנבס להזיז • לחץ 🗑️ למחיקה
      </div>
    </div>
  );
};
