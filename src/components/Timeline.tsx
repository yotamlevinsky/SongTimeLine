import React, { useRef, useState, useEffect } from 'react';
import { MusicalElement } from '../types/music';
import { getElementColor, getElementDefinition } from '../utils/elementDefinitions';
import { Trash2 } from 'lucide-react';

interface TimelineProps {
  duration: number;
  elements: MusicalElement[];
  onElementsChange: (elements: MusicalElement[]) => void;
  onDurationChange: (duration: number) => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  duration,
  elements,
  onElementsChange,
  onDurationChange
}) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [draggingElement, setDraggingElement] = useState<string | null>(null);
  const [resizingElement, setResizingElement] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const pixelsPerSecond = 40; // 40px = 1 second
  const timelineWidth = duration * pixelsPerSecond;
  const trackHeight = 60;

  const handleElementDragStart = (e: React.MouseEvent, elementId: string) => {
    const element = elements.find(el => el.id === elementId);
    if (!element) return;

    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setDraggingElement(elementId);
  };

  const handleElementDrag = (e: MouseEvent) => {
    if (!draggingElement || !timelineRef.current) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const newStartTime = Math.max(0, (e.clientX - rect.left - dragOffset.x) / pixelsPerSecond);
    const clampedStartTime = Math.min(newStartTime, duration - 1);

    const updatedElements = elements.map(el => {
      if (el.id === draggingElement) {
        return { ...el, startTime: clampedStartTime };
      }
      return el;
    });

    onElementsChange(updatedElements);
  };

  const handleResizeDrag = (e: MouseEvent) => {
    if (!resizingElement || !timelineRef.current) return;

    const element = elements.find(el => el.id === resizingElement);
    if (!element) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const mouseTime = (e.clientX - rect.left) / pixelsPerSecond;
    const newDuration = Math.max(1, Math.min(mouseTime - element.startTime, duration - element.startTime));

    const updatedElements = elements.map(el => {
      if (el.id === resizingElement) {
        return { ...el, duration: newDuration };
      }
      return el;
    });

    onElementsChange(updatedElements);
  };

  const handleMouseUp = () => {
    setDraggingElement(null);
    setResizingElement(null);
  };

  useEffect(() => {
    if (draggingElement) {
      document.addEventListener('mousemove', handleElementDrag);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleElementDrag);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingElement, dragOffset]);

  useEffect(() => {
    if (resizingElement) {
      document.addEventListener('mousemove', handleResizeDrag);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleResizeDrag);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [resizingElement]);

  const deleteElement = (id: string) => {
    onElementsChange(elements.filter(el => el.id !== id));
  };

  const renderTimeMarkers = () => {
    const markers = [];
    for (let i = 0; i <= duration; i += 5) {
      markers.push(
        <div
          key={i}
          className="absolute top-0 bottom-0 border-l border-gray-300"
          style={{ left: `${i * pixelsPerSecond}px` }}
        >
          <span className="absolute -top-5 -left-2 text-xs text-gray-500">{i}s</span>
        </div>
      );
    }
    return markers;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4">
      <div className="flex justify-between items-center mb-3" dir="rtl">
        <div className="flex items-center gap-2 text-2xl font-bold">
          <span>⏰</span>
          <span>ציר הזמן</span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="10"
            max="300"
            value={duration}
            onChange={(e) => onDurationChange(Number(e.target.value))}
            className="w-16 px-2 py-1 border-2 rounded-lg text-center font-bold"
          />
          <span className="text-sm">שניות</span>
        </div>
      </div>

      <div className="relative overflow-x-auto bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-2 border-purple-200 p-4">
        <div
          ref={timelineRef}
          className="relative"
          style={{ width: `${timelineWidth}px`, minHeight: '300px' }}
        >
          {renderTimeMarkers()}

          {elements.map((element, index) => {
            const def = getElementDefinition(element.type);
            const color = getElementColor(element.type);
            const left = element.startTime * pixelsPerSecond;
            const width = element.duration * pixelsPerSecond;
            const top = (index % 4) * (trackHeight + 10) + 20;

            return (
              <div
                key={element.id}
                className="absolute group cursor-move"
                style={{
                  left: `${left}px`,
                  top: `${top}px`,
                  width: `${width}px`,
                  height: `${trackHeight}px`
                }}
                onMouseDown={(e) => handleElementDragStart(e, element.id)}
              >
                <div
                  className="h-full rounded-xl shadow-lg border-3 p-3 flex items-center justify-between transition-all hover:shadow-2xl hover:scale-105"
                  style={{
                    backgroundColor: color + '30',
                    borderColor: color,
                    borderWidth: '3px'
                  }}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0" dir="rtl">
                    <div className="flex-1 min-w-0 text-right">
                      <div className="font-bold text-base truncate">{def?.label}</div>
                      <div className="text-sm opacity-90 truncate font-semibold">{element.value}</div>
                    </div>
                    <div className="text-2xl">{def?.icon}</div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteElement(element.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-100 rounded-full transition-opacity ml-2"
                  >
                    <Trash2 className="w-5 h-5 text-red-600" />
                  </button>

                  {/* Resize handle */}
                  <div
                    className="absolute right-0 top-0 bottom-0 w-3 cursor-ew-resize hover:bg-blue-500 opacity-0 group-hover:opacity-70 rounded-r-xl"
                    onMouseDown={(e) => {
                      e.stopPropagation();
                      setResizingElement(element.id);
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 text-center text-lg" dir="rtl">
        💡 גרור להזזה • משוך מהקצה לשינוי אורך • לחץ 🗑️ למחיקה
      </div>
    </div>
  );
};
