import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { useSpeech } from '../hooks/useSpeech';
import { 
  Mic, Square, Volume2, Search, ArrowRight, 
  MessageSquare, Ticket, CreditCard, LifeBuoy, 
  Activity, Type, Contrast, Globe, Trash2, 
  Bus, Train, Plane, Zap, Droplets, Flame, Loader2
} from 'lucide-react';
import EmergencyButton from './EmergencyButton';

const AssistantPanel = () => {
  const { 
    translations, language, setLanguage, languages,
    accessibility, toggleAccessibility, 
    chatHistory, addMessage, setChatHistory,
    currentFlow, setCurrentFlow,
    flowStep, setFlowStep,
    flowData, setFlowData,
    resetFlow
  } = useApp();
  
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const { 
    isListening, transcript, startListening, stopListening, 
    isSpeaking, speak, stopSpeaking, error 
  } = useSpeech(language);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  useEffect(() => {
    if (transcript) setText(transcript);
  }, [transcript]);

  // Voice Command Detection
  useEffect(() => {
    if (!isListening && transcript) {
      const input = transcript.toLowerCase();
      if (input.includes('ticket') || input.includes('டிக்கெட்') || input.includes('टिकट') || input.includes('టిక్కెట్')) {
        startFlow('booking');
      } else if (input.includes('bill') || input.includes('கட்டணம்') || input.includes('बिल') || input.includes('బిల్లు')) {
        startFlow('billing');
      } else if (input.includes('balance') || input.includes('இருப்பு') || input.includes('बैलेंस') || input.includes('బ్యాలెన్స్')) {
        startFlow('balance');
      }
    }
  }, [isListening, transcript]);

  const speakAndNotify = (msg) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      addMessage(msg, 'system');
      speak(msg);
    }, 1000);
  };

  const startFlow = (flow) => {
    resetFlow();
    setCurrentFlow(flow);
    setFlowStep(1);
    
    let initialMsg = '';
    if (flow === 'booking') initialMsg = translations.selectType;
    if (flow === 'billing') initialMsg = translations.selectType;
    if (flow === 'balance') initialMsg = translations.typeRequest; // Enter account

    speakAndNotify(initialMsg);
  };

  const handleFlowAction = async (value) => {
    const nextData = { ...flowData };
    
    if (currentFlow === 'booking') {
      if (flowStep === 1) {
        nextData.type = value;
        setFlowData(nextData);
        setFlowStep(2);
        speakAndNotify(translations.enterLocation);
      } else if (flowStep === 2) {
        // Here we'd normally get source/dest from text input
        nextData.source = value || text;
        setFlowData(nextData);
        setFlowStep(3);
        speakAndNotify(translations.confirmBooking);
      } else if (flowStep === 3) {
        setIsTyping(true);
        try {
          const res = await fetch('/api/book-ticket', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nextData)
          });
          const result = await res.json();
          speakAndNotify(`${translations.bookingSuccess} ${result.bookingId}`);
          resetFlow();
        } catch (e) {
          speakAndNotify("Booking failed. Please try again.");
          resetFlow();
        }
      }
    }

    if (currentFlow === 'billing') {
      if (flowStep === 1) {
        nextData.billType = value;
        setFlowData(nextData);
        setFlowStep(2);
        speakAndNotify(translations.typeRequest); // Enter account
      } else if (flowStep === 2) {
        nextData.accountNumber = value || text;
        setFlowData(nextData);
        setFlowStep(3);
        speakAndNotify(translations.actionCompleted + ". Confirm Payment?");
      } else if (flowStep === 3) {
        setIsTyping(true);
        try {
          const res = await fetch('/api/pay-bill', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nextData)
          });
          const result = await res.json();
          speakAndNotify(`${translations.paymentSuccess} ${result.receiptId}. Amount: ${result.amount} INR`);
          resetFlow();
        } catch (e) {
          speakAndNotify("Payment failed.");
          resetFlow();
        }
      }
    }

    if (currentFlow === 'balance') {
      setIsTyping(true);
      try {
        const res = await fetch('/api/check-balance');
        const result = await res.json();
        speakAndNotify(`${translations.currentBalance} ${result.balance} ${result.currency}`);
        resetFlow();
      } catch (e) {
        speakAndNotify("Error checking balance.");
        resetFlow();
      }
    }
    
    setText('');
  };

  const handleSend = (overrideText) => {
    const message = overrideText || text;
    if (!message.trim()) return;
    
    addMessage(message, 'user');
    setText('');
    
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const response = `${translations.processing} ${message}...`;
      addMessage(response, 'system');
      speak(response);
    }, 1000);
  };

  return (
    <div className={`
      relative w-full max-w-4xl mx-auto bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-gray-100 flex flex-col 
      min-h-[750px] transition-all duration-700
      ${accessibility.highContrast ? 'border-4 border-primary' : ''}
    `}>
      {/* Header */}
      <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-3 rounded-xl text-primary">
            <Activity size={24} />
          </div>
          <h1 className="text-xl font-black text-gray-800 uppercase tracking-tighter">
            {translations.title}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {languages.map(l => (
            <button
              key={l.code}
              onClick={() => { setLanguage(l.code); resetFlow(); }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all
                ${language === l.code ? 'bg-primary text-white shadow-md' : 'bg-gray-50 text-gray-400'}`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat History Area */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-white">
        {chatHistory.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-gray-200 py-20">
            <MessageSquare size={100} strokeWidth={1} />
            <p className="font-black text-2xl uppercase tracking-[0.2em] mt-6">How can I help you?</p>
          </div>
        )}
        
        {chatHistory.map((msg) => (
          <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
            <div className={`
              max-w-[85%] p-6 rounded-[2rem] font-bold text-lg shadow-sm
              ${msg.type === 'user' 
                ? 'bg-primary text-white rounded-tr-none' 
                : 'bg-gray-100 text-gray-700 rounded-tl-none'}
            `}>
              {msg.text}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-gray-100 p-6 rounded-[2rem] rounded-tl-none flex gap-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100" />
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200" />
            </div>
          </div>
        )}
        
        {/* Interactive Flow Buttons */}
        {currentFlow && !isTyping && (
          <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-left-4">
            {currentFlow === 'booking' && flowStep === 1 && (
              <>
                <button onClick={() => handleFlowAction('Bus')} className="px-6 py-3 bg-white border-2 border-primary text-primary rounded-2xl font-black flex items-center gap-2 hover:bg-primary hover:text-white transition-all"><Bus size={20}/> {translations.bus}</button>
                <button onClick={() => handleFlowAction('Train')} className="px-6 py-3 bg-white border-2 border-primary text-primary rounded-2xl font-black flex items-center gap-2 hover:bg-primary hover:text-white transition-all"><Train size={20}/> {translations.train}</button>
                <button onClick={() => handleFlowAction('Flight')} className="px-6 py-3 bg-white border-2 border-primary text-primary rounded-2xl font-black flex items-center gap-2 hover:bg-primary hover:text-white transition-all"><Plane size={20}/> {translations.flight}</button>
              </>
            )}
            {currentFlow === 'billing' && flowStep === 1 && (
              <>
                <button onClick={() => handleFlowAction('Electricity')} className="px-6 py-3 bg-white border-2 border-primary text-primary rounded-2xl font-black flex items-center gap-2 hover:bg-primary hover:text-white transition-all"><Zap size={20}/> {translations.electricity}</button>
                <button onClick={() => handleFlowAction('Water')} className="px-6 py-3 bg-white border-2 border-primary text-primary rounded-2xl font-black flex items-center gap-2 hover:bg-primary hover:text-white transition-all"><Droplets size={20}/> {translations.water}</button>
                <button onClick={() => handleFlowAction('Gas')} className="px-6 py-3 bg-white border-2 border-primary text-primary rounded-2xl font-black flex items-center gap-2 hover:bg-primary hover:text-white transition-all"><Flame size={20}/> {translations.gas}</button>
              </>
            )}
            {flowStep === 3 && (
              <button onClick={() => handleFlowAction('CONFIRM')} className="w-full py-4 bg-green-500 text-white rounded-2xl font-black text-xl hover:bg-green-600 transition-all shadow-lg uppercase tracking-widest">{translations.confirmBooking}</button>
            )}
            <button onClick={resetFlow} className="p-3 text-gray-400 hover:text-red-500 transition-colors uppercase font-black text-[10px] tracking-widest flex items-center gap-2"><Trash2 size={16}/> Cancel Flow</button>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Actions (Bottom Sticky) */}
      {!currentFlow && (
        <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex gap-3 overflow-x-auto no-scrollbar">
          <button onClick={() => startFlow('booking')} className="whitespace-nowrap flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-full font-black text-sm text-gray-600 hover:border-primary hover:text-primary transition-all shadow-sm"><Ticket size={18}/> {translations.bookTicket}</button>
          <button onClick={() => startFlow('billing')} className="whitespace-nowrap flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-full font-black text-sm text-gray-600 hover:border-primary hover:text-primary transition-all shadow-sm"><CreditCard size={18}/> {translations.payBill}</button>
          <button onClick={() => startFlow('balance')} className="whitespace-nowrap flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-full font-black text-sm text-gray-600 hover:border-primary hover:text-primary transition-all shadow-sm"><Search size={18}/> {translations.checkBalance}</button>
          <button onClick={() => speakAndNotify(translations.smartHelp)} className="whitespace-nowrap flex items-center gap-2 px-6 py-3 bg-white border border-gray-200 rounded-full font-black text-sm text-gray-600 hover:border-primary hover:text-primary transition-all shadow-sm"><LifeBuoy size={18}/> {translations.findHospital}</button>
        </div>
      )}

      {/* Input Area */}
      <div className="p-8 bg-white border-t border-gray-100 space-y-6">
        <div className="flex gap-4 items-center">
          <div className="flex-1 relative group">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), currentFlow ? handleFlowAction() : handleSend())}
              placeholder={translations.typeRequest}
              className="w-full bg-gray-50 border-4 border-transparent rounded-[2rem] p-6 text-xl font-bold text-gray-700 outline-none focus:border-primary focus:bg-white transition-all pr-16 h-[100px] resize-none overflow-hidden"
            />
            <button 
              onClick={() => currentFlow ? handleFlowAction() : handleSend()}
              className="absolute right-6 top-1/2 -translate-y-1/2 text-primary hover:scale-110 transition-transform"
            >
              <ArrowRight size={36} strokeWidth={3} />
            </button>
          </div>

          <button
            onClick={isListening ? stopListening : startListening}
            className={`
              w-24 h-[100px] flex flex-col items-center justify-center gap-2 rounded-[2rem] shadow-xl transition-all
              ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-primary text-white hover:bg-blue-600'}
            `}
          >
            {isListening ? <Square fill="white" size={32} /> : <Mic size={40} />}
            <span className="text-[10px] font-black uppercase tracking-widest leading-none">{isListening ? 'Stop' : 'Speak'}</span>
          </button>
        </div>

        {/* Status Area */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${isListening ? 'border-red-200 bg-red-50 text-red-500' : isSpeaking ? 'border-green-200 bg-green-50 text-green-500' : 'border-gray-200 text-gray-400'}`}>
              <div className={`w-3 h-3 rounded-full ${isListening ? 'bg-red-500 animate-ping' : isSpeaking ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`} />
              <span className="text-xs font-black uppercase tracking-widest">
                {isListening ? 'Listening' : isSpeaking ? 'Speaking' : 'System Ready'}
              </span>
            </div>
            
            <div className="flex gap-2">
              <button onClick={() => toggleAccessibility('largeText')} className={`p-2 rounded-lg border-2 ${accessibility.largeText ? 'bg-primary text-white border-primary' : 'border-gray-100 text-gray-400'}`}><Type size={18}/></button>
              <button onClick={() => toggleAccessibility('highContrast')} className={`p-2 rounded-lg border-2 ${accessibility.highContrast ? 'bg-black text-white border-black' : 'border-gray-100 text-gray-400'}`}><Contrast size={18}/></button>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <EmergencyButton />
          </div>
        </div>
      </div>

      {/* Animated Scan Line */}
      {(isListening || isSpeaking || isTyping) && (
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent animate-scan z-30" />
      )}
    </div>
  );
};

export default AssistantPanel;
