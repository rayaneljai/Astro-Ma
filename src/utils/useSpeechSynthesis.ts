import { useState, useEffect, useCallback } from 'react';
import { voiceSynthesizer, VoiceSynthesizerState, SpeechOptions } from './speechSynthesis';

export function useSpeechSynthesis() {
  const [state, setState] = useState<VoiceSynthesizerState>(() => voiceSynthesizer.getState());

  useEffect(() => {
    const unsubscribe = voiceSynthesizer.subscribe((newState) => {
      setState({ ...newState });
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const speak = useCallback((options: SpeechOptions) => {
    voiceSynthesizer.speak(options);
  }, []);

  const pause = useCallback(() => {
    voiceSynthesizer.pause();
  }, []);

  const resume = useCallback(() => {
    voiceSynthesizer.resume();
  }, []);

  const togglePauseResume = useCallback(() => {
    voiceSynthesizer.togglePauseResume();
  }, []);

  const stop = useCallback(() => {
    voiceSynthesizer.stop();
  }, []);

  const setRate = useCallback((rate: number) => {
    voiceSynthesizer.setRate(rate);
  }, []);

  return {
    ...state,
    isSupported: voiceSynthesizer.isSupported(),
    speak,
    pause,
    resume,
    togglePauseResume,
    stop,
    setRate,
  };
}
