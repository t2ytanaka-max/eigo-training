import { useCallback, useEffect, useMemo, useState } from 'react';
import type { LearningProgress, LevelId, SpeechRate } from '../types';
import {
  clearProgress,
  DEFAULT_PROGRESS,
  getTodayKey,
  loadProgress,
  saveProgress,
} from '../utils/storage';

/**
 * 学習履歴・設定を管理し、変更時にローカルストレージへ自動保存するカスタムフック
 */
export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgress());

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const masteredSet = useMemo(() => new Set(progress.masteredIds), [progress.masteredIds]);

  const todayKey = getTodayKey();
  const todayCount = progress.dailyPractice[todayKey] ?? 0;

  /** 「覚えた！」を記録する */
  const markMastered = useCallback((phraseId: number) => {
    const currentDayKey = getTodayKey();
    setProgress((prev) => {
      const masteredIds = prev.masteredIds.includes(phraseId)
        ? prev.masteredIds
        : [...prev.masteredIds, phraseId];

      return {
        ...prev,
        masteredIds,
        reviewCounts: {
          ...prev.reviewCounts,
          [phraseId]: (prev.reviewCounts[phraseId] ?? 0) + 1,
        },
        dailyPractice: {
          ...prev.dailyPractice,
          [currentDayKey]: (prev.dailyPractice[currentDayKey] ?? 0) + 1,
        },
        totalPracticeCount: prev.totalPracticeCount + 1,
      };
    });
  }, []);

  /** 「もう一度」を記録する（未習得状態にして練習回数のみ加算） */
  const markAgain = useCallback((phraseId: number) => {
    const currentDayKey = getTodayKey();
    setProgress((prev) => ({
      ...prev,
      masteredIds: prev.masteredIds.filter((id) => id !== phraseId),
      reviewCounts: {
        ...prev.reviewCounts,
        [phraseId]: (prev.reviewCounts[phraseId] ?? 0) + 1,
      },
      dailyPractice: {
        ...prev.dailyPractice,
        [currentDayKey]: (prev.dailyPractice[currentDayKey] ?? 0) + 1,
      },
      totalPracticeCount: prev.totalPracticeCount + 1,
    }));
  }, []);

  /** 単語一覧画面から「覚えた／未習得」を切り替える */
  const toggleMastered = useCallback((phraseId: number) => {
    setProgress((prev) => {
      const isCurrentlyMastered = prev.masteredIds.includes(phraseId);
      const masteredIds = isCurrentlyMastered
        ? prev.masteredIds.filter((id) => id !== phraseId)
        : [...prev.masteredIds, phraseId];
      return {
        ...prev,
        masteredIds,
      };
    });
  }, []);

  /** 選択中のレベル（Lv.1〜Lv.5）を切り替える */
  const setSelectedLevel = useCallback((selectedLevel: LevelId) => {
    setProgress((prev) => ({
      ...prev,
      selectedLevel,
    }));
  }, []);

  /** 音声再生速度を更新する */
  const setSpeechRate = useCallback((speechRate: SpeechRate) => {
    setProgress((prev) => ({
      ...prev,
      speechRate,
    }));
  }, []);

  /** カタカナ発音目安の表示オン/オフを切り替える */
  const toggleKatakana = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      showKatakana: !prev.showKatakana,
    }));
  }, []);

  /** 学習履歴をすべて初期化する */
  const resetProgress = useCallback(() => {
    clearProgress();
    setProgress({
      ...DEFAULT_PROGRESS,
      masteredIds: [],
      reviewCounts: {},
      dailyPractice: {},
    });
  }, []);

  return {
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
  };
}
