import { useState, useEffect, useCallback, useRef } from 'react';

export const useSpeech = (language) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState(null);
  
  const recognitionRef = useRef(null);
  const synthesisRef = useRef(window.speechSynthesis);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
    }
  }, []);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      setError('Speech Recognition not supported');
      return;
    }
    
    setTranscript('');
    setError(null);
    setIsListening(true);
    
    // Support more languages
    const langMap = {
      'en': 'en-US',
      'ta': 'ta-IN',
      'hi': 'hi-IN',
      'te': 'te-IN'
    };
    
    recognitionRef.current.lang = langMap[language] || 'en-US';
    
    recognitionRef.current.onresult = (event) => {
      const current = event.resultIndex;
      const transcriptValue = event.results[current][0].transcript;
      setTranscript(transcriptValue);
    };

    recognitionRef.current.onend = () => setIsListening(false);
    recognitionRef.current.onerror = (event) => {
      setError(event.error);
      setIsListening(false);
    };

    try {
      recognitionRef.current.start();
    } catch (e) {
      setIsListening(false);
    }
  }, [language]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  const speak = useCallback((text) => {
    if (!synthesisRef.current) return;
    
    synthesisRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const langMap = {
      'en': 'en-US',
      'ta': 'ta-IN',
      'hi': 'hi-IN',
      'te': 'te-IN'
    };
    utterance.lang = langMap[language] || 'en-US';
    
    const voices = synthesisRef.current.getVoices();
    const voice = voices.find(v => v.lang.includes(language));
    if (voice) utterance.voice = voice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    synthesisRef.current.speak(utterance);
  }, [language]);

  const stopSpeaking = useCallback(() => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return { 
    isListening, transcript, setTranscript, startListening, stopListening,
    isSpeaking, speak, stopSpeaking, error 
  };
};               