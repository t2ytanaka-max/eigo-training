import { useState } from 'react';
import { Award, CalendarCheck, Flame, Layers, Trash2 } from 'lucide-react';
import {
  getCategoriesByLevel,
  getPhrasesByLevel,
  LEVEL_METAS,
  LEVEL_META_MAP,
  PHRASES,
} from '../data/phrases';
import type { LevelId } from '../types';

interface ProgressViewProps {
  selectedLevel: LevelId;
  masteredSet: Set<number>;
  todayCount: number;
  totalPracticeCount: number;
  onSelectLevel: (level: LevelId) => void;
  onResetProgress: () => void;
}

/** 「進捗」画面：全5レベルの習得率・レベル別進捗・テーマ別達成状況・リセット機能を表示 */
export function ProgressView({
  selectedLevel,
  masteredSet,
  todayCount,
  totalPracticeCount,
  onSelectLevel,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const totalCount = PHRASES.length;
  const masteredCount = PHRASES.filter((phrase) => masteredSet.has(phrase.id)).length;
  const percentage = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  const currentLevelMeta = LEVEL_META_MAP[selectedLevel];
  const currentLevelPhrases = getPhrasesByLevel(selectedLevel);
  const currentLevelCategories = getCategoriesByLevel(selectedLevel);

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
            <h2 className="text-base font-extrabold text-slate-900">全レベルの習得状況</h2>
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

      {/* レベル別の進捗（Lv.1〜Lv.5） */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h2 className="text-base font-extrabold text-slate-900">レベル別の進捗</h2>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          タップするとそのレベルのテーマ別進捗に切り替わります。
        </p>

        <div className="mt-4 space-y-2.5">
          {LEVEL_METAS.map((meta) => {
            const levelPhrases = getPhrasesByLevel(meta.level);
            const levelMastered = levelPhrases.filter((phrase) =>
              masteredSet.has(phrase.id),
            ).length;
            const levelTotal = levelPhrases.length;
            const levelPct = levelTotal > 0 ? Math.round((levelMastered / levelTotal) * 100) : 0;
            const isSelected = selectedLevel === meta.level;

            return (
              <button
                key={meta.level}
                type="button"
                onClick={() => onSelectLevel(meta.level)}
                aria-pressed={isSelected}
                className={`w-full rounded-2xl border p-3 text-left transition ${
                  isSelected
                    ? 'border-indigo-300 bg-indigo-50/60'
                    : 'border-slate-100 bg-slate-50/70 hover:bg-slate-100/70'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">
                      {meta.shortLabel} {meta.title}
                    </span>
                    {isSelected && (
                      <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        選択中
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-bold text-slate-700">
                    {levelMastered} / {levelTotal}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${meta.barClass}`}
                    style={{ width: `${levelPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 選択中レベルのテーマ別進捗 */}
      <div className="rounded-3xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-extrabold text-slate-900">
          {currentLevelMeta.shortLabel}（{currentLevelMeta.title}）のテーマ別進捗
        </h2>
        <div className="mt-4 space-y-3.5">
          {currentLevelCategories.map((category) => {
            const categoryPhrases = currentLevelPhrases.filter(
              (phrase) => phrase.category === category.id,
            );
            const categoryMastered = categoryPhrases.filter((phrase) =>
              masteredSet.has(phrase.id),
            ).length;
            const categoryTotal = categoryPhrases.length;
            const categoryPct =
              categoryTotal > 0 ? Math.round((categoryMastered / categoryTotal) * 100) : 0;

            return (
              <div key={category.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-slate-900">{category.label}</span>
                    <span className="text-xs text-slate-500">{category.meaning}</span>
                  </div>
                  <span className="text-xs font-bold text-slate-700">
                    {categoryMastered} / {categoryTotal}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${category.barClass}`}
                    style={{ width: `${categoryPct}%` }}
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
