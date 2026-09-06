import { useCallback, useEffect, useRef, useState } from 'react';

type SpeechStatus = 'idle' | 'listening' | 'paused' | 'unsupported' | 'denied' | 'error';

export function useSpeechTranscription(language = 'fr-FR') {
  const [transcript, setTranscriptState] = useState('');
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [error, setError] = useState('');
  const recognitionRef = useRef<any>(null);
  const finalTextRef = useRef('');
  const keepListeningRef = useRef(false);
  const supported = typeof window !== 'undefined' && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const setTranscript = useCallback((value: string) => {
    finalTextRef.current = value;
    setTranscriptState(value);
  }, []);

  const stop = useCallback(() => {
    keepListeningRef.current = false;
    try { recognitionRef.current?.stop?.(); } catch { /* already stopped */ }
    recognitionRef.current = null;
    setStatus((current) => current === 'unsupported' || current === 'denied' ? current : 'paused');
  }, []);

  const start = useCallback(() => {
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) {
      setStatus('unsupported');
      setError('La transcription vocale n’est pas prise en charge par ce navigateur. Vous pouvez saisir la réponse au clavier.');
      return;
    }
    setError('');
    keepListeningRef.current = true;
    const recognition = new Recognition();
    recognition.lang = language;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onstart = () => setStatus('listening');
    recognition.onresult = (event: any) => {
      let interim = '';
      let finalAddition = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const value = event.results[index][0]?.transcript || '';
        if (event.results[index].isFinal) finalAddition += `${value} `;
        else interim += value;
      }
      if (finalAddition) finalTextRef.current = `${finalTextRef.current} ${finalAddition}`.replace(/\s+/g, ' ').trim();
      setTranscriptState(`${finalTextRef.current} ${interim}`.replace(/\s+/g, ' ').trim());
    };
    recognition.onerror = (event: any) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        keepListeningRef.current = false;
        setStatus('denied');
        setError('Autorisez le microphone dans le navigateur, puis relancez la transcription.');
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setStatus('error');
        setError(`La transcription s’est interrompue (${event.error || 'erreur inconnue'}).`);
      }
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      if (keepListeningRef.current) {
        window.setTimeout(() => {
          if (!keepListeningRef.current) return;
          try {
            recognitionRef.current = recognition;
            recognition.start();
          } catch {
            keepListeningRef.current = false;
            setStatus('error');
            setError('La transcription a été interrompue. Relancez le microphone.');
          }
        }, 250);
      } else {
        setStatus((current) => current === 'denied' ? current : 'paused');
      }
    };
    recognitionRef.current = recognition;
    try { recognition.start(); } catch {
      setStatus('error');
      setError('Impossible de démarrer le microphone. Vérifiez ses autorisations.');
    }
  }, [language]);

  useEffect(() => () => {
    keepListeningRef.current = false;
    try { recognitionRef.current?.abort?.(); } catch { /* already closed */ }
  }, []);

  return { transcript, setTranscript, start, stop, status, error, supported, isListening: status === 'listening' };
}
