import { BarChart3, BookOpen, List } from 'lucide-react';
import type { LevelId, TabId } from '../types';

interface HeaderProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
  selectedLevel: LevelId;
  levelMasteredCount: number;
  levelTotalCount: number;
}

const TABS: { id: TabId; label: string; icon: typeof BookOpen }[] = [
  { id: 'practice', label: '本日の練習', icon: BookOpen },
  { id: 'list', label: '単語一覧', icon: List },
  { id: 'progress', label: '進捗', icon: BarChart3 },
];

/** アプリ上部のスティッキーヘッダーと3タブナビゲーション */
export function Header({
  activeTab,
  onChangeTab,
  selectedLevel,
  levelMasteredCount,
  levelTotalCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-lg px-4 pt-3 pb-2">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              英会話ステップアップ
            </h1>
            <p className="text-xs text-slate-500">
              中学1年基礎から日常会話まで（Lv.1〜Lv.5）
            </p>
          </div>
          <div className="shrink-0 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
            Lv.{selectedLevel} {levelMasteredCount} / {levelTotalCount}
          </div>
        </div>

        <nav
          role="tablist"
          aria-label="画面切り替えタブ"
          className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeTab(tab.id)}
                className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-sm font-bold transition active:scale-[0.98] ${
                  isActive
                    ? 'bg-white text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
