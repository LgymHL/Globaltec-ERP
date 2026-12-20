import { useCallback, useEffect, useRef, useState } from "react";

/* Tipos mínimos da Web Speech API (o TypeScript não traz esses tipos). */
type SpeechAlternative = { transcript: string };
type SpeechResult = { isFinal: boolean; 0: SpeechAlternative; length: number };
type SpeechResultEvent = { resultIndex: number; results: ArrayLike<SpeechResult> };
type SpeechErrorEvent = { error: string };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechResultEvent) => void) | null;
  onerror: ((e: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Voz → texto com o reconhecimento do próprio navegador (Chrome, Edge, Safari).
 * Grátis e sem servidor. No Firefox não existe: `supported` fica falso.
 *
 * onText recebe o texto já reconhecido desde que começou a ouvir
 * (inclui o trecho ainda provisório, que vai se corrigindo enquanto a pessoa fala).
 */
export function useSpeechToText({
  onText,
  onError,
  lang = "pt-BR",
}: {
  onText: (text: string) => void;
  onError?: (message: string) => void;
  lang?: string;
}) {
  // Só sabemos se existe depois de montar (no servidor não há navegador).
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef<Recognition | null>(null);
  const onTextRef = useRef(onText);
  const onErrorRef = useRef(onError);
  onTextRef.current = onText;
  onErrorRef.current = onError;

  useEffect(() => setSupported(getCtor() !== null), []);

  const stop = useCallback(() => {
    recRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor || recRef.current) return;
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;

    let finalText = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript;
        else interim += r[0].transcript;
      }
      onTextRef.current((finalText + interim).replace(/\s+/g, " ").trim());
    };
    rec.onerror = (e) => {
      if (e.error === "aborted" || e.error === "no-speech") return;
      const msg =
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "Permita o uso do microfone no navegador para falar com o Kosmus."
          : e.error === "audio-capture"
            ? "Nenhum microfone encontrado."
            : e.error === "network"
              ? "Sem conexão para reconhecer a voz. Tente de novo."
              : "Não foi possível reconhecer a voz.";
      onErrorRef.current?.(msg);
    };
    rec.onend = () => {
      recRef.current = null;
      setListening(false);
    };

    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      recRef.current = null;
      setListening(false);
    }
  }, [lang]);

  // Para de ouvir ao sair da tela.
  useEffect(() => () => recRef.current?.abort(), []);

  return { supported, listening, start, stop };
}
