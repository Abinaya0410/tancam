import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Phone, Bell, X, AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';

const EmergencyButton = () => {
  const { translations } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, loading, confirmed

  const handleAction = (type) => {
    setStatus('loading');
    setTimeout(() => {
      setStatus('confirmed');
      setTimeout(() => {
        setIsOpen(false);
        setStatus('idle');
      }, 2000);
    }, 1500);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-6 py-2 bg-red-500 text-white rounded-2xl font-black text-xs hover:bg-red-600 transition-all shadow-md active:scale-95"
      >
        <AlertTriangle size={14} className="animate-pulse" />
        {translations.emergencyHelp}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-[3rem] overflow-hidden shadow-2xl border-4 border-red-500 animate-in zoom-in-95">
            <div className="bg-red-500 p-8 text-white text-center">
              <div className="text-6xl mb-4">🆘</div>
              <h2 className="text-2xl font-black uppercase tracking-tight">{translations.emergencyActivated}</h2>
            </div>

            <div className="p-8 space-y-4">
              {status === 'idle' ? (
                <>
                  <button
                    onClick={() => handleAction('call')}
                    className="w-full flex items-center gap-4 p-5 bg-red-50 text-red-600 rounded-2xl font-black text-lg hover:bg-red-100 transition-colors"
                  >
                    <Phone size={24} /> {translations.callSupport}
                  </button>
                  <button
                    onClick={() => handleAction('alert')}
                    className="w-full flex items-center gap-4 p-5 bg-gray-50 text-gray-600 rounded-2xl font-black text-lg hover:bg-gray-100 transition-colors"
                  >
                    <Bell size={24} /> {translations.sendAlert}
                  </button>
                </>
              ) : status === 'loading' ? (
                <div className="py-12 text-center space-y-4">
                  <Loader2 className="mx-auto text-red-500 animate-spin" size={64} />
                  <p className="font-bold text-xl text-gray-500 animate-pulse">{translations.callingSupport}</p>
                </div>
              ) : (
                <div className="py-12 text-center space-y-4">
                  <CheckCircle2 className="mx-auto text-green-500" size={64} />
                  <p className="font-black text-2xl text-green-600 italic tracking-widest">{translations.actionCompleted}</p>
                </div>
              )}

              <button
                onClick={() => setIsOpen(false)}
                className="w-full py-4 text-gray-300 font-bold hover:text-gray-500 uppercase tracking-widest text-xs"
              >
                {translations.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EmergencyButton;
