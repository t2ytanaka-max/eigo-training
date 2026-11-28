import { CheckCircle2 } from 'lucide-react';
import { LEVEL_METAS, LEVEL_META_MAP, getPhrasesByLevel } from '../data/phrases';
import type { LevelId } from '../types';

interface LevelSelectorProps {
  selectedLevel: LevelId;
  masteredSet: Set<number>;
  onSelectLevel: (level: LevelId) => void;
}

/** Lv.1〜Lv.5 のレベル切り替えバーと選択中レベルの概要表示 */
export function LevelSelector({
  selectedLevel,
  masteredSet,
  onSelectLevel,
}: LevelSelectorProps) {
  const currentMeta = LEVEL_META_MAP[selectedLevel];

  return (
    <div className="mb-4 space-y-2 rounded-3xl border border-slate-200/90 bg-white p-3 shadow-xs">
      <div
        role="group"
        aria-label="レベル選択"
        className="grid grid-cols-5 gap-1.5"
      >
        {LEVEL_METAS.map((meta) => {
          const levelPhrases = getPhrasesByLevel(meta.level);
          const masteredCount = levelPhrases.filter((phrase) =>
            masteredSet.has(phrase.id),
          ).length;
          const totalCount = levelPhrases.length;
          const isCompleted = totalCount > 0 && masteredCount === totalCount;
          const isSelected = selectedLevel === meta.level;

          return (
            <button
              key={meta.level}
              type="button"
              onClick={() => onSelectLevel(meta.level)}
              aria-pressed={isSelected}
              className={`flex min-h-[54px] flex-col items-center justify-center rounded-2xl border px-1 py-1.5 transition active:scale-[0.97] ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="text-xs font-extrabold sm:text-sm">
                {meta.shortLabel}
              </span>
              <span
                className={`mt-0.5 flex items-center gap-0.5 text-[10px] font-bold sm:text-[11px] ${
                  isSelected
                    ? 'text-indigo-100'
                    : isCompleted
                      ? 'text-emerald-600'
                      : 'text-slate-500'
                }`}
              >
                {isCompleted && (
                  <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {masteredCount}/{totalCount}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-1 px-1 pt-0.5 text-xs">
        <p className="font-bold text-slate-800">
          {currentMeta.shortLabel}：{currentMeta.title}
        </p>
        <p className="text-slate-500">{currentMeta.subtitle}</p>
      </div>
    </div>
  );
}
