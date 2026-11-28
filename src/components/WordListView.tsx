import { useMemo, useState } from 'react';
import { Check, Volume2 } from 'lucide-react';
import { PHRASES, VERB_CATEGORIES, VERB_META_MAP } from '../data/phrases';
import type { SpeechRate, VerbCategory } from '../types';
import { isSpeechSupported, speakEnglish } from '../utils/speech';

interface WordListViewProps {
  masteredSet: Set<number>;
  speechRate: SpeechRate;
  showKatakana: boolean;
  onToggleMastered: (phraseId: number) => void;
}

type StatusFilter = 'all' | 'unmastered' | 'mastered';
type VerbFilter = 'all' | VerbCategory;

/** 「単語一覧」画面：プリセット30文を基本動詞・習得状況で絞り込み、音声再生や習得切替を行う */
export function WordListView({
  masteredSet,
  speechRate,
  showKatakana,
  onToggleMastered,
}: WordListViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [verbFilter, setVerbFilter] = useState<VerbFilter>('all');
  const [speakingId, setSpeakingId] = useState<number | null>(null);

  const speechSupported = useMemo(() => isSpeechSupported(), []);

  const filteredPhrases = useMemo(() => {
    return PHRASES.filter((phrase) => {
      if (verbFilter !== 'all' && phrase.verb !== verbFilter) {
        return false;
      }
      const isMastered = masteredSet.has(phrase.id);
      if (statusFilter === 'mastered' && !isMastered) {
        return false;
      }
      if (statusFilter === 'unmastered' && isMastered) {
        return false;
      }
      return true;
    });
  }, [masteredSet, statusFilter, verbFilter]);

  const handlePlay = (id: number, english: string) => {
    speakEnglish(english, {
      rate: speechRate,
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId((prev) => (prev === id ? null : prev)),
      onError: () => setSpeakingId((prev) => (prev === id ? null : prev)),
    });
  };

  return (
    <section aria-label="単語一覧" className="space-y-4">
      {/* 絞り込みコントロール */}
      <div className="space-y-3 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-sm">
        {/* 習得状況フィルター */}
        <div>
          <p className="mb-2 text-xs font-bold text-slate-500">習得状況で絞り込み</p>
          <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: 'すべて' },
                { id: 'unmastered', label: '未習得' },
                { id: 'mastered', label: '覚えた' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStatusFilter(item.id)}
                aria-pressed={statusFilter === item.id}
                className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-bold transition sm:text-sm ${
                  statusFilter === item.id
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* 基本動詞フィルター */}
        <div>
          <p className="mb-2 text-xs font-bold text-slate-500">基本動詞で絞り込み</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setVerbFilter('all')}
              aria-pressed={verbFilter === 'all'}
              className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                verbFilter === 'all'
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              すべて
            </button>
            {VERB_CATEGORIES.map((category) => (
              <button
                key={category.verb}
                type="button"
                onClick={() => setVerbFilter(category.verb)}
                aria-pressed={verbFilter === category.verb}
                className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-bold transition ${
                  verbFilter === category.verb
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {category.verb}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 件数表示 */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-bold text-slate-500">{filteredPhrases.length}件表示</p>
      </div>

      {/* 例文リスト */}
      {filteredPhrases.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <p className="text-sm font-bold text-slate-600">
            条件に一致するフレーズがありません。
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filteredPhrases.map((phrase) => {
            const isMastered = masteredSet.has(phrase.id);
            const verbMeta = VERB_META_MAP[phrase.verb];
            const isPlaying = speakingId === phrase.id;

            return (
              <li
                key={phrase.id}
                className={`rounded-3xl border bg-white p-4 shadow-xs transition sm:p-5 ${
                  isMastered ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200/90'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${verbMeta.badgeClass}`}
                  >
                    {verbMeta.verb}（{verbMeta.meaning}）
                  </span>
                  <span className="text-xs font-bold text-slate-400">#{phrase.id}</span>
                </div>

                <p className="mt-2.5 text-base font-bold text-slate-900 sm:text-lg">
                  {phrase.japanese}
                </p>
                <p className="mt-1 text-lg font-extrabold text-indigo-700 sm:text-xl">
                  {phrase.english}
                </p>
                {showKatakana && (
                  <p className="mt-0.5 text-xs font-medium text-slate-500">{phrase.katakana}</p>
                )}
                <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
                  {phrase.point}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-label={`${phrase.english} を再生`}
                    disabled={!speechSupported}
                    onClick={() => handlePlay(phrase.id, phrase.english)}
                    className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-bold transition active:scale-[0.98] disabled:opacity-40 ${
                      isPlaying
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100'
                    }`}
                  >
                    <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isPlaying ? '再生中' : '音声'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleMastered(phrase.id)}
                    aria-pressed={isMastered}
                    className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-bold transition active:scale-[0.98] ${
                      isMastered
                        ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{isMastered ? '覚えた' : '未習得'}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
