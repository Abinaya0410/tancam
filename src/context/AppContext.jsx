import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import { en } from '../translations/en';
import { ta } from '../translations/ta';
import { hi } from '../translations/hi';
import { te } from '../translations/te';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => localStorage.getItem('app_lang') || 'en');
  const [accessibility, setAccessibility] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('app_acc')) || {
        largeText: false,
        highContrast: false,
        simplifiedMode: false,
      };
    } catch {
      return { largeText: false, highContrast: false, simplifiedMode: false };
    }
  });

  // Chat and Flow State
  const [chatHistory, setChatHistory] = useState([]);
  const [lastAction, setLastAction] = useState(localStorage.getItem('app_last_action') || null);
  const [currentFlow, setCurrentFlow] = useState(null); // 'booking', 'billing', 'balance'
  const [flowStep, setFlowStep] = useState(0);
  const [flowData, setFlowData] = useState({});

  useEffect(() => {
    localStorage.setItem('app_lang', language);
    localStorage.setItem('app_acc', JSON.stringify(accessibility));
    if (lastAction) localStorage.setItem('app_last_action', lastAction);
  }, [language, accessibility, lastAction]);

  const translations = useMemo(() => {
    switch (language) {
      case 'ta': return ta;
      case 'hi': return hi;
      case 'te': return te;
      default: return en;
    }
  }, [language]);

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'te', label: 'తెలుగు' }
  ];

  const addMessage = (text, type = 'user') => {
    setChatHistory(prev => [...prev, { text, type, id: Date.now() }]);
    if (type === 'user') setLastAction(text);
  };

  const resetFlow = () => {
    setCurrentFlow(null);
    setFlowStep(0);
    setFlowData({});
  };

  const value = useMemo(() => ({
    language, setLanguage, languages, translations,
    accessibility, setAccessibility,
    chatHistory, setChatHistory, addMessage,
    lastAction, setLastAction,
    currentFlow, setCurrentFlow,
    flowStep, setFlowStep,
    flowData, setFlowData,
    resetFlow
  }), [language, accessibility, chatHistory, lastAction, translations, currentFlow, flowStep, flowData]);

  return (
    <AppContext.Provider value={value}>
      <div className={`
        min-h-screen transition-all duration-500
        ${accessibility.highContrast ? 'bg-black text-white' : 'bg-gray-50 text-gray-900'}
        ${accessibility.largeText ? 'text-xl' : 'text-base'}
      `}>
        {children}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
