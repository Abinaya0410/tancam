import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Settings as SettingsIcon, LifeBuoy, ChevronLeft } from 'lucide-react';
import AssistantPanel from './AssistantPanel';
import SettingsPanel from './SettingsPanel';
import EmergencyButton from './EmergencyButton';

const AssistiveWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState('assistant'); // assistant, settings
  const { accessibility, translations } = useApp();

  const toggleWidget = () => setIsOpen(!isOpen);

  return (
    <div className="fixed bottom-8 right-8 z-[90] font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`
              absolute bottom-24 right-0 w-[90vw] md:w-[500px] max-h-[85vh] 
              bg-white rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden flex flex-col
              ${accessibility.highContrast ? 'border-4 border-primary' : ''}
            `}
          >
            {/* Header */}
            <div className="p-6 bg-white border-b border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {view !== 'assistant' && (
                  <button onClick={() => setView('assistant')} className="p-2 text-gray-400 hover:text-primary">
                    <ChevronLeft size={24} />
                  </button>
                )}
                <div className="bg-primary/10 p-2 rounded-xl text-primary">
                  {view === 'assistant' ? <LifeBuoy size={24} /> : <SettingsIcon size={24} />}
                </div>
                <h1 className="text-xl font-black text-gray-800 uppercase tracking-tighter">
                  {view === 'assistant' ? translations.title : translations.settings}
                </h1>
              </div>
              <div className="flex items-center gap-2">
                {view === 'assistant' && !accessibility.simplifiedMode && (
                  <button 
                    onClick={() => setView('settings')}
                    className="p-3 text-gray-400 hover:text-primary hover:bg-gray-50 rounded-2xl transition-all"
                  >
                    <SettingsIcon size={24} />
                  </button>
                )}
                <button 
                  onClick={toggleWidget}
                  className="p-3 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
              {view === 'assistant' ? (
                <>
                  <AssistantPanel />
                  <div className="pt-4 border-t border-gray-50">
                    <EmergencyButton />
                  </div>
                </>
              ) : (
                <SettingsPanel />
              )}
            </div>

            {/* Footer / Status */}
            <div className="p-4 bg-gray-50/50 text-center">
              <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.3em]">
                Inclusive Assistive Interface v2.0
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleWidget}
        className={`
          w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-colors
          ${isOpen ? 'bg-red-500' : 'bg-primary'}
          text-white relative
        `}
        aria-label="Toggle Assistive Widget"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90 }} animate={{ rotate: 0 }} exit={{ rotate: 90 }}>
              <X size={36} strokeWidth={3} />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90 }} animate={{ rotate: 0 }} exit={{ rotate: -90 }}>
              <MessageCircle size={36} strokeWidth={3} />
            </motion.div>
          )}
        </AnimatePresence>
        
        {!isOpen && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-6 h-6 bg-secondary rounded-full border-4 border-white"
          />
        )}
      </motion.button>
    </div>
  );
};

export default AssistiveWidget;
