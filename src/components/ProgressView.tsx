import { useState } from 'react';
import { Award, CalendarCheck, Flame, Trash2 } from 'lucide-react';
import { PHRASES, VERB_CATEGORIES } from '../data/phrases';

interface ProgressViewProps {
  masteredSet: Set<number>;
  todayCount: number;
  totalPracticeCount: number;
  onResetProgress: () => void;
}

/** 「進捗」画面：習得率・本日の練習回数・基本動詞ごとの達成状況・リセット機能を表示 */
export function ProgressView({
  masteredSet,
  todayCount,
  totalPracticeCount,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const totalCount = PHRASES.length;
  const masteredCount = masteredSet.size;
  const percentage = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmingReset(false);
  };

  return (
    <section aria-label="進捗" className="space-y-4">
      {/* 全体の習得率サマリー */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <h2 className="text-base font-extrabold text-slate-900">全体の習得状況</h2>
          </div>
          <span className="text-2xl font-extrabold text-indigo-700">{percentage}%</span>
        </div>

        <p className="mt-2 text-sm font-bold text-slate-700">
          {masteredCount} / {totalCount} 覚えた
        </p>

        <div
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="全体の習得率"
          className="mt-3 h-4 w-full overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* 本日・累計の練習回数 */}
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
              <CalendarCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>本日の練習回数</span>
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
              {todayCount}
              <span className="ml-1 text-xs font-bold text-slate-500">回</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
              <Flame className="h-4 w-4 text-amber-500" aria-hidden="true" />
              <span>累計の練習回数</span>
            </div>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-900">
              {totalPracticeCount}
              <span className="ml-1 text-xs font-bold text-slate-500">回</span>
            </p>
          </div>
        </div>
      </div>

      {/* 基本動詞ごとの習得状況 */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-extrabold text-slate-900">基本動詞ごとの進捗</h2>
        <div className="mt-4 space-y-3.5">
          {VERB_CATEGORIES.map((category) => {
            const verbPhrases = PHRASES.filter((phrase) => phrase.verb === category.verb);
            const verbMastered = verbPhrases.filter((phrase) => masteredSet.has(phrase.id)).length;
            const verbTotal = verbPhrases.length;
            const verbPct = verbTotal > 0 ? Math.round((verbMastered / verbTotal) * 100) : 0;

            return (
              <div key={category.verb}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">{category.verb}</span>
                    <span className="text-xs text-slate-500">{category.meaning}</span>
                  </div>
                  <span className="text-xs font-bold text-slate-700">
                    {verbMastered} / {verbTotal}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${category.barClass}`}
                    style={{ width: `${verbPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 学習履歴のリセット */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-extrabold text-slate-900">データ管理</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          覚えた記録と練習回数をすべて初期状態に戻します。
        </p>

        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-100 active:scale-[0.98]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>学習履歴をリセットする</span>
          </button>
        ) : (
          <div className="mt-4 space-y-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
            <p className="text-sm font-bold text-rose-900">
              本当にリセットしますか？この操作は取り消せません。
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmingReset(false)}
                className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                キャンセル
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[46px] rounded-xl bg-rose-600 px-3 py-2 text-sm font-bold text-white transition hover:bg-rose-700"
              >
                リセットする
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
