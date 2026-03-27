import React from 'react';
import { useApp } from '../context/AppContext';

const OutputDisplay = ({ text, onTextChange, status }) => {
  const { translations } = useApp();

  const getStatusColor = (status) => {
    switch (status) {
      case 'Listening...': return 'bg-red-100 text-red-600 border-red-200';
      case 'Processing...': return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'Speaking...': return 'bg-green-100 text-green-600 border-green-200';
      default: return 'bg-gray-100 text-gray-500 border-gray-200';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between px-2">
        <label htmlFor="request-input" className="text-sm font-bold text-gray-400 uppercase tracking-widest">
          {translations.typeRequest}
        </label>
        <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-tighter border ${getStatusColor(status)} shadow-sm transition-colors duration-500`}>
          {status}
        </div>
      </div>
      
      <div className="relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-gray-200 to-gray-100 rounded-3xl blur opacity-25 group-focus-within:opacity-75 transition duration-1000"></div>
        <textarea
          id="request-input"
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={translations.outputPlaceholder}
          className="relative w-full min-h-[180px] p-6 text-xl md:text-2xl font-medium text-gray-700 bg-white border-2 border-gray-100 rounded-3xl outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all shadow-xl resize-none leading-relaxed"
          aria-label="Output and input area"
        />
      </div>
    </div>
  );
};

export default OutputDisplay;
