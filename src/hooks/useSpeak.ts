import { useCallback, useRef, useEffect, useState } from "react";
import { useGameSettings } from "@/contexts/GameSettingsContext";

export type Language = "pt" | "en" | "es";

const langMap: Record<Language, string> = {
  pt: "pt-BR",
  en: "en-US",
  es: "es-ES",
};

export function useSpeak() {
  const isSpeakingRef = useRef(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { voiceType, voiceRate } = useGameSettings();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speak = useCallback((text: string, lang: Language = "pt") => {
    window.speechSynthesis.cancel();

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    isSpeakingRef.current = false;

    timeoutRef.current = setTimeout(() => {
      if (isSpeakingRef.current) return;
      isSpeakingRef.current = true;

      const utterance = new SpeechSynthesisUtterance(text);
      const targetLang = langMap[lang];
      utterance.lang = targetLang;
      utterance.rate = voiceRate;

      // Find appropriate voice
      const voiceList = voices.filter(v => v.lang.startsWith(targetLang.split("-")[0]));

      let selectedVoice = null;
      if (voiceType === "female") {
        selectedVoice = voiceList.find(v => v.name.toLowerCase().includes("maria") || v.name.toLowerCase().includes("female") || v.name.toLowerCase().includes("google português do brasil")) || voiceList[0];
      } else if (voiceType === "male") {
        selectedVoice = voiceList.find(v => v.name.toLowerCase().includes("daniel") || v.name.toLowerCase().includes("male") || v.name.toLowerCase().includes("microsoft daniel")) || voiceList[0];
      } else if (voiceType === "child") {
        // Most OS don't have a "child" voice by default, so we use a female voice with higher pitch
        selectedVoice = voiceList.find(v => v.name.toLowerCase().includes("luciana") || v.name.toLowerCase().includes("female")) || voiceList[0];
        utterance.pitch = 1.6; // High pitch for child-like voice
      }

      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onend = () => { isSpeakingRef.current = false; };
      utterance.onerror = () => { isSpeakingRef.current = false; };
      window.speechSynthesis.speak(utterance);
    }, 100);
  }, [voices, voiceType, voiceRate]);

  return { speak };
}
