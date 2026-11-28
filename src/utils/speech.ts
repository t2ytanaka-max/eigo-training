// Web Speech API を用いた英語音声再生ユーティリティ

export interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

/**
 * ブラウザが Web Speech API による音声読み上げに対応しているか判定する
 */
export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

/**
 * 利用可能な音声一覧から英語（en-US 優先）の音声を選択する
 */
export function selectEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (voices.length === 0) {
    return null;
  }

  const enUsVoice = voices.find((voice) => voice.lang.toLowerCase() === 'en-us');
  if (enUsVoice) {
    return enUsVoice;
  }

  const enGbVoice = voices.find((voice) => voice.lang.toLowerCase() === 'en-gb');
  if (enGbVoice) {
    return enGbVoice;
  }

  const anyEnVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith('en'));
  return anyEnVoice ?? null;
}

/**
 * 指定された英文をネイティブ風の英語音声で再生する
 */
export function speakEnglish(text: string, options: SpeakOptions = {}): boolean {
  if (!isSpeechSupported()) {
    options.onError?.();
    return false;
  }

  try {
    const synthesis = window.speechSynthesis;
    synthesis.cancel();

    const UtteranceConstructor = window.SpeechSynthesisUtterance;
    const utterance = new UtteranceConstructor(text);
    utterance.lang = 'en-US';
    utterance.rate = options.rate ?? 1.0;

    if (typeof synthesis.getVoices === 'function') {
      const selectedVoice = selectEnglishVoice(synthesis.getVoices());
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }

    utterance.onstart = () => {
      options.onStart?.();
    };
    utterance.onend = () => {
      options.onEnd?.();
    };
    utterance.onerror = () => {
      options.onError?.();
    };

    synthesis.speak(utterance);
    return true;
  } catch {
    options.onError?.();
    return false;
  }
}

/**
 * 再生中の音声を停止する
 */
export function stopSpeech(): void {
  if (!isSpeechSupported()) {
    return;
  }

  try {
    window.speechSynthesis.cancel();
  } catch {
    // 停止時の例外は無視する
  }
}
