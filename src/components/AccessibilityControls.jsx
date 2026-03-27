import React from 'react';
import { useApp } from '../context/AppContext';
import { Type, Contrast, LayoutGrid } from 'lucide-react';

const AccessibilityControls = () => {
  const { accessibility, toggleAccessibility, translations } = useApp();

  const options = [
    { key: 'largeText', label: translations.largeText, icon: Type },
    { key: 'highContrast', label: translations.highContrast, icon: Contrast },
    { key: 'simplifiedMode', label: translations.simplifiedMode, icon: LayoutGrid },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 w-full">
      {options.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => toggleAccessibility(key)}
          className={`
            flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-300
            ${accessibility[key] 
              ? 'border-primary bg-primary/10 text-primary shadow-md scale-[1.02]' 
              : 'border-gray-100 bg-white text-gray-600 hover:border-gray-200'}
          `}
          aria-pressed={accessibility[key]}
        >
          <div className="flex items-center gap-3">
            <Icon size={24} className={accessibility[key] ? 'animate-pulse' : ''} />
            <span className="font-bold text-lg">{label}</span>
          </div>
          <div className={`w-6 h-6 rounded-full border-4 ${accessibility[key] ? 'bg-primary border-primary' : 'border-gray-200'}`} />
        </button>
      ))}
    </div>
  );
};

export default AccessibilityControls;
