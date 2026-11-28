import { useState } from 'react';
import { Header } from './components/Header';
import { LevelSelector } from './components/LevelSelector';
import { PracticeView } from './components/PracticeView';
import { ProgressView } from './components/ProgressView';
import { WordListView } from './components/WordListView';
import { getPhrasesByLevel } from './data/phrases';
import { useLearningProgress } from './hooks/useLearningProgress';
import type { LevelId, TabId } from './types';
import { stopSpeech } from './utils/speech';

/** Lv.1〜Lv.5 英会話ステップアップトレーニングアプリのルートコンポーネント */
export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('practice');
  const {
    progress,
    masteredSet,
    todayCount,
    markMastered,
    markAgain,
    toggleMastered,
    setSelectedLevel,
    setSpeechRate,
    toggleKatakana,
    resetProgress,
  } = useLearningProgress();

  const handleChangeTab = (tab: TabId) => {
    stopSpeech();
    setActiveTab(tab);
  };

  const handleSelectLevel = (level: LevelId) => {
    stopSpeech();
    setSelectedLevel(level);
  };

  const currentLevelPhrases = getPhrasesByLevel(progress.selectedLevel);
  const currentLevelMasteredCount = currentLevelPhrases.filter((phrase) =>
    masteredSet.has(phrase.id),
  ).length;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onChangeTab={handleChangeTab}
        selectedLevel={progress.selectedLevel}
        levelMasteredCount={currentLevelMasteredCount}
        levelTotalCount={currentLevelPhrases.length}
      />

      <main className="mx-auto w-full max-w-lg flex-1 px-4 py-5">
        {activeTab !== 'progress' && (
          <LevelSelector
            selectedLevel={progress.selectedLevel}
            masteredSet={masteredSet}
            onSelectLevel={handleSelectLevel}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            key={progress.selectedLevel}
            selectedLevel={progress.selectedLevel}
            masteredSet={masteredSet}
            speechRate={progress.speechRate}
            showKatakana={progress.showKatakana}
            onSelectLevel={handleSelectLevel}
            onMarkMastered={markMastered}
            onMarkAgain={markAgain}
            onChangeSpeechRate={setSpeechRate}
            onToggleKatakana={toggleKatakana}
          />
        )}

        {activeTab === 'list' && (
          <WordListView
            key={progress.selectedLevel}
            selectedLevel={progress.selectedLevel}
            masteredSet={masteredSet}
            speechRate={progress.speechRate}
            showKatakana={progress.showKatakana}
            onToggleMastered={toggleMastered}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            selectedLevel={progress.selectedLevel}
            masteredSet={masteredSet}
            todayCount={todayCount}
            totalPracticeCount={progress.totalPracticeCount}
            onSelectLevel={handleSelectLevel}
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
