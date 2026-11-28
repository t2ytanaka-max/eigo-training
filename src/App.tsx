import { useState } from 'react';
import { Header } from './components/Header';
import { PracticeView } from './components/PracticeView';
import { ProgressView } from './components/ProgressView';
import { WordListView } from './components/WordListView';
import { PHRASES } from './data/phrases';
import { useLearningProgress } from './hooks/useLearningProgress';
import type { TabId } from './types';
import { stopSpeech } from './utils/speech';

/** 中学1年レベル 英会話トレーニングアプリのルートコンポーネント */
export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('practice');
  const {
    progress,
    masteredSet,
    todayCount,
    markMastered,
    markAgain,
    toggleMastered,
    setSpeechRate,
    toggleKatakana,
    resetProgress,
  } = useLearningProgress();

  const handleChangeTab = (tab: TabId) => {
    stopSpeech();
    setActiveTab(tab);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
        masteredCount={masteredSet.size}
        totalCount={PHRASES.length}
      />

      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-5">
        {activeTab === 'practice' && (
          <PracticeView
            masteredSet={masteredSet}
            speechRate={progress.speechRate}
            showKatakana={progress.showKatakana}
            onMarkMastered={markMastered}
            onMarkAgain={markAgain}
            onChangeSpeechRate={setSpeechRate}
            onToggleKatakana={toggleKatakana}
          />
        )}

        {activeTab === 'list' && (
          <WordListView
            masteredSet={masteredSet}
            speechRate={progress.speechRate}
            showKatakana={progress.showKatakana}
            onToggleMastered={toggleMastered}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            masteredSet={masteredSet}
            todayCount={todayCount}
            totalPracticeCount={progress.totalPracticeCount}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      <footer className="mx-auto w-full max-w-lg px-4 pb-6 pt-2 text-center text-xs text-slate-400">
        学習履歴はこの端末のブラウザに自動保存されます（外部送信なし）
      </footer>
    </div>
  );
}

export default App;
