import React from 'react';
import { useApp } from '../context/AppContext';
import AccessibilityControls from './AccessibilityControls';
import { Settings, Globe, Shield, RefreshCw } from 'lucide-react';

const SettingsPanel = () => {
  const { languages, language, setLanguage, translations } = useApp();

  return (
    <div className="space-y-8 p-6 bg-white rounded-3xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <Settings className="text-primary" size={28} />
        <h2 className="text-2xl font-black text-gray-800 uppercase tracking-tight">
          {translations.settings}
        </h2>
      </div>

      <section>
        <div className="flex items-center gap-2 mb-4 text-gray-400 font-bold uppercase text-xs tracking-widest">
          <Globe size={16} />
          {translations.language}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {languages.map((lang) => (
            <button
              key={lang.code}
              disabled={lang.disabled}
              onClick={() => setLanguage(lang.code)}
              className={`
                p-4 rounded-2xl font-bold text-lg border-2 transition-all
                ${language === lang.code 
                  ? 'border-primary bg-primary text-white shadow-lg' 
                  : lang.disabled 
                    ? 'bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed opacity-50'
                    : 'border-gray-100 bg-white text-gray-600 hover:border-gray-200'}
              `}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center gap-2 mb-4 text-gray-400 font-bold uppercase text-xs tracking-widest">
          <Shield size={16} />
          {translations.accessibilityOpts}
        </div>
        <AccessibilityControls />
      </section>

      <button
        onClick={() => window.location.reload()}
        className="w-full flex items-center justify-center gap-2 p-4 text-gray-400 font-bold hover:text-primary transition-colors hover:bg-primary/5 rounded-2xl"
      >
        <RefreshCw size={20} />
        RESET PREFERENCES
      </button>
    </div>
  );
};

export default SettingsPanel;
