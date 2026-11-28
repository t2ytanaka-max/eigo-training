import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { PHRASES, VERB_META_MAP } from '../data/phrases';
import type { Phrase, SpeechRate } from '../types';
import { isSpeechSupported, speakEnglish, stopSpeech } from '../utils/speech';

interface PracticeViewProps {
  masteredSet: Set<number>;
  speechRate: SpeechRate;
  showKatakana: boolean;
  onMarkMastered: (phraseId: number) => void;
  onMarkAgain: (phraseId: number) => void;
  onChangeSpeechRate: (rate: SpeechRate) => void;
  onToggleKatakana: () => void;
}

type PracticeMode = 'unmastered' | 'all';

/** 配列をランダムに並び替える（Fisher-Yates法） */
function shuffleIds(ids: number[]): number[] {
  const next = [...ids];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

/** 「本日の練習」画面：日本語を見て声に出し、英語と音声を確認して反復するメインカード */
export function PracticeView({
  masteredSet,
  speechRate,
  showKatakana,
  onMarkMastered,
  onMarkAgain,
  onChangeSpeechRate,
  onToggleKatakana,
}: PracticeViewProps) {
  const unmasteredIds = useMemo(
    () => PHRASES.filter((phrase) => !masteredSet.has(phrase.id)).map((phrase) => phrase.id),
    [masteredSet],
  );

  const [mode, setMode] = useState<PracticeMode>(() =>
    unmasteredIds.length > 0 ? 'unmastered' : 'all',
  );
  const [queue, setQueue] = useState<number[]>(() =>
    unmasteredIds.length > 0 ? unmasteredIds : PHRASES.map((phrase) => phrase.id),
  );
  const [isEnglishVisible, setIsEnglishVisible] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speechSupported = useMemo(() => isSpeechSupported(), []);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const phraseMap = useMemo(() => {
    const map = new Map<number, Phrase>();
    for (const phrase of PHRASES) {
      map.set(phrase.id, phrase);
    }
    return map;
  }, []);

  const currentPhrase = queue.length > 0 ? phraseMap.get(queue[0]) ?? null : null;

  /** 練習モード（未習得のみ / すべて復習）を切り替える */
  const handleSwitchMode = (nextMode: PracticeMode) => {
    stopSpeech();
    setIsSpeaking(false);
    setIsEnglishVisible(false);
    setMode(nextMode);
    if (nextMode === 'unmastered') {
      setQueue(unmasteredIds);
    } else {
      setQueue(PHRASES.map((phrase) => phrase.id));
    }
  };

  /** 出題順をシャッフルする */
  const handleShuffle = () => {
    stopSpeech();
    setIsSpeaking(false);
    setIsEnglishVisible(false);
    setQueue((prev) => shuffleIds(prev));
  };

  /** 英語の音声を再生する */
  const handleSpeak = (text: string) => {
    speakEnglish(text, {
      rate: speechRate,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  /** 「もう一度」ボタン押下時：現在のカードをキューの末尾へ回して次へ進む */
  const handleAgain = () => {
    if (!currentPhrase) {
      return;
    }
    stopSpeech();
    setIsSpeaking(false);
    setIsEnglishVisible(false);
    onMarkAgain(currentPhrase.id);
    setQueue((prev) => {
      if (prev.length <= 1) {
        return prev;
      }
      return [...prev.slice(1), prev[0]];
    });
  };

  /** 「覚えた！」ボタン押下時：習得を記録し、次の問題へ進む */
  const handleMastered = () => {
    if (!currentPhrase) {
      return;
    }
    stopSpeech();
    setIsSpeaking(false);
    setIsEnglishVisible(false);
    onMarkMastered(currentPhrase.id);
    setQueue((prev) => {
      if (mode === 'unmastered') {
        return prev.slice(1);
      }
      if (prev.length <= 1) {
        return prev;
      }
      return [...prev.slice(1), prev[0]];
    });
  };

  const verbMeta = currentPhrase ? VERB_META_MAP[currentPhrase.verb] : null;

  return (
    <section aria-label="本日の練習" className="space-y-4">
      {/* 練習対象モードの切替とシャッフル */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => handleSwitchMode('unmastered')}
            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
              mode === 'unmastered'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            未習得を練習（残り{unmasteredIds.length}問）
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('all')}
            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
              mode === 'all'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            すべて復習（全{PHRASES.length}問）
          </button>
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          disabled={queue.length <= 1}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 active:scale-[0.98] disabled:opacity-40 sm:text-sm"
        >
          <Shuffle className="h-4 w-4" aria-hidden="true" />
          <span>シャッフル</span>
        </button>
      </div>

      {/* 全問習得時のお祝いカード */}
      {!currentPhrase || !verbMeta ? (
        <div className="animate-fade-in rounded-3xl border border-emerald-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <Sparkles className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            素晴らしい！全{PHRASES.length}フレーズを覚えました！
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            基本動詞を使った短文をすべて習得しました。声に出して定着させるため、何度でも復習できます。
          </p>
          <button
            type="button"
            onClick={() => handleSwitchMode('all')}
            className="mt-6 inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-base font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98]"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            <span>すべて復習する</span>
          </button>
        </div>
      ) : (
        /* メインカード（出題エリア） */
        <div
          key={`${currentPhrase.id}-${mode}`}
          className="animate-fade-in rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-7"
        >
          {/* カード上部：基本動詞バッジ・進捗・カタカナ表示トグル */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${verbMeta.badgeClass}`}
            >
              基本動詞: {verbMeta.verb}（{verbMeta.meaning}）
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleKatakana}
                aria-pressed={showKatakana}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                {showKatakana ? (
                  <Eye className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                )}
                <span>カタカナ{showKatakana ? 'ON' : 'OFF'}</span>
              </button>
              <span className="text-xs font-bold text-slate-400">
                残り {queue.length} 問
              </span>
            </div>
          </div>

          {/* 日本語フレーズ（大きく表示） */}
          <div className="mt-6 text-center">
            <p className="text-xs font-bold tracking-wide text-indigo-600">
              英語で声に出してみよう
            </p>
            <h2 className="mt-2 text-2xl font-extrabold leading-snug text-slate-900 sm:text-3xl">
              {currentPhrase.japanese}
            </h2>
          </div>

          {/* 英語表示エリア */}
          <div className="mt-6">
            {!isEnglishVisible ? (
              <button
                type="button"
                onClick={() => setIsEnglishVisible(true)}
                className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-4 text-lg font-extrabold text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98]"
              >
                <Eye className="h-5 w-5" aria-hidden="true" />
                <span>英語を見る</span>
              </button>
            ) : (
              <div className="animate-fade-in space-y-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 sm:p-5">
                <div className="text-center">
                  <p className="text-xs font-bold text-indigo-500">英語の正解文</p>
                  <p className="mt-1 text-2xl font-extrabold tracking-tight text-indigo-800 sm:text-3xl">
                    {currentPhrase.english}
                  </p>
                  {showKatakana && (
                    <p className="mt-1.5 text-sm font-semibold text-slate-600">
                      {currentPhrase.katakana}
                    </p>
                  )}
                </div>

                {/* ワンポイント解説 */}
                <div className="rounded-xl bg-white/90 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700">
                  <span className="font-bold text-indigo-700">ポイント：</span>
                  {currentPhrase.point}
                </div>

                {/* 音声再生と速度切替 */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    aria-label="英語の音声を再生"
                    onClick={() => handleSpeak(currentPhrase.english)}
                    disabled={!speechSupported}
                    className={`flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl border-2 px-5 py-3 text-base font-extrabold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${
                      isSpeaking
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-indigo-200 bg-white text-indigo-700 hover:border-indigo-300 hover:bg-indigo-50'
                    }`}
                  >
                    <Volume2
                      className={`h-5 w-5 ${isSpeaking ? 'animate-pulse' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isSpeaking ? '再生中...' : '音声を聞く'}</span>
                  </button>

                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs font-bold text-slate-500">話す速さ：</span>
                    <button
                      type="button"
                      onClick={() => onChangeSpeechRate(1.0)}
                      aria-pressed={speechRate === 1.0}
                      className={`min-h-[36px] rounded-xl px-3 py-1 text-xs font-bold transition ${
                        speechRate === 1.0
                          ? 'bg-slate-800 text-white'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      ふつう 1.0x
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeSpeechRate(0.75)}
                      aria-pressed={speechRate === 0.75}
                      className={`min-h-[36px] rounded-xl px-3 py-1 text-xs font-bold transition ${
                        speechRate === 0.75
                          ? 'bg-slate-800 text-white'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      ゆっくり 0.75x
                    </button>
                  </div>

                  {!speechSupported && (
                    <p className="text-center text-xs text-rose-600">
                      このブラウザは音声再生に対応していません。
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 下部アクションボタン：「もう一度」「覚えた！」 */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleAgain}
              className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-base font-extrabold text-amber-800 transition hover:bg-amber-100 active:scale-[0.98]"
            >
              <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>もう一度</span>
            </button>

            <button
              type="button"
              onClick={handleMastered}
              className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
            >
              <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>覚えた！</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
