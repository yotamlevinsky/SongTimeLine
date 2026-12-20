import React, { useState } from 'react';
import { MusicalElement, ElementType } from '../types/music';
import { elementDefinitions } from '../utils/elementDefinitions';
import { Plus } from 'lucide-react';

interface ElementPaletteProps {
  onAddElement: (element: MusicalElement) => void;
}

export const ElementPalette: React.FC<ElementPaletteProps> = ({ onAddElement }) => {
  const [selectedType, setSelectedType] = useState<ElementType | null>(null);
  const [selectedValue, setSelectedValue] = useState<string>('');

  const handleAddElement = () => {
    if (!selectedType || !selectedValue) return;

    const newElement: MusicalElement = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: selectedType,
      startTime: 0,
      duration: 10,
      value: selectedValue as any
    };

    onAddElement(newElement);
    setSelectedValue('');
  };

  const selectedDefinition = elementDefinitions.find(def => def.type === selectedType);

  return (
    <div className="bg-white rounded-lg shadow-lg p-4">
      {/* Element Type Selection */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {elementDefinitions.map((def) => (
          <button
            key={def.type}
            onClick={() => {
              setSelectedType(def.type);
              setSelectedValue('');
            }}
            className={`p-4 rounded-xl border-2 transition-all ${
              selectedType === def.type
                ? 'border-blue-500 bg-blue-50 scale-105 shadow-lg'
                : 'border-gray-200 hover:border-gray-300 hover:scale-102'
            }`}
            style={{
              backgroundColor: selectedType === def.type ? def.color + '15' : undefined,
              borderColor: selectedType === def.type ? def.color : undefined
            }}
          >
            <div className="text-3xl mb-2">{def.icon}</div>
            <div className="font-bold text-sm">{def.label}</div>
          </button>
        ))}
      </div>

      {/* Value Selection */}
      {selectedDefinition && (
        <div className="rounded-xl p-3 mb-3" style={{ backgroundColor: selectedDefinition.color + '10' }}>
          <div className="grid grid-cols-1 gap-2">
            {selectedDefinition.options.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedValue(option.value)}
                className={`p-3 rounded-lg border-2 cursor-pointer transition-all flex items-center gap-3 ${
                  selectedValue === option.value
                    ? 'border-blue-500 bg-white shadow-md scale-105'
                    : 'border-gray-200 hover:border-gray-300 bg-white/50'
                }`}
                style={{
                  borderColor: selectedValue === option.value ? selectedDefinition.color : undefined
                }}
              >
                <div className="text-2xl">{option.description}</div>
                <div className="font-bold text-right flex-1">{option.label}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Add Button */}
      <button
        onClick={handleAddElement}
        disabled={!selectedType || !selectedValue}
        className={`w-full py-4 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all text-lg ${
          selectedType && selectedValue
            ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 shadow-lg'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        <Plus className="w-6 h-6" />
        הוסף לציר הזמן
      </button>
    </div>
  );
};
