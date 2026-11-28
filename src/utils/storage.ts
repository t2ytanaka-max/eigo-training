import type { LearningProgress, LevelId, SpeechRate } from '../types';

/** ローカルストレージの保存キー（既存ユーザーの履歴を引き継ぐため維持） */
export const STORAGE_KEY = 'eigo_beginner_progress_v1';

/** 学習履歴の初期値 */
export const DEFAULT_PROGRESS: LearningProgress = {
  masteredIds: [],
  reviewCounts: {},
  dailyPractice: {},
  totalPracticeCount: 0,
  speechRate: 1.0,
  showKatakana: true,
  selectedLevel: 1,
};

/**
 * ローカルタイムゾーンで今日の日付キー（YYYY-MM-DD）を返す
 */
export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidSpeechRate(value: unknown): value is SpeechRate {
  return value === 1.0 || value === 0.75;
}

function isValidLevel(value: unknown): value is LevelId {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

function isNumberRecord(value: unknown): value is Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  return Object.values(value).every((v) => typeof v === 'number' && Number.isFinite(v));
}

/**
 * ローカルストレージから学習履歴を安全に読み込む
 * ※旧バージョン（selectedLevel 未保存）の履歴もそのまま引き継ぐ
 */
export function loadProgress(): LearningProgress {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_PROGRESS };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_PROGRESS };
    }

    const parsed = JSON.parse(raw) as Partial<LearningProgress>;

    const masteredIds = Array.isArray(parsed.masteredIds)
      ? parsed.masteredIds.filter((id): id is number => typeof id === 'number' && Number.isInteger(id))
      : [];

    const reviewCounts: Record<number, number> = {};
    if (parsed.reviewCounts && typeof parsed.reviewCounts === 'object' && !Array.isArray(parsed.reviewCounts)) {
      for (const [key, val] of Object.entries(parsed.reviewCounts)) {
        const numKey = Number(key);
        if (Number.isInteger(numKey) && typeof val === 'number' && Number.isFinite(val)) {
          reviewCounts[numKey] = val;
        }
      }
    }

    const dailyPractice = isNumberRecord(parsed.dailyPractice) ? { ...parsed.dailyPractice } : {};
    const totalPracticeCount =
      typeof parsed.totalPracticeCount === 'number' && Number.isFinite(parsed.totalPracticeCount)
        ? parsed.totalPracticeCount
        : 0;
    const speechRate = isValidSpeechRate(parsed.speechRate) ? parsed.speechRate : DEFAULT_PROGRESS.speechRate;
    const showKatakana =
      typeof parsed.showKatakana === 'boolean' ? parsed.showKatakana : DEFAULT_PROGRESS.showKatakana;
    const selectedLevel = isValidLevel(parsed.selectedLevel)
      ? parsed.selectedLevel
      : DEFAULT_PROGRESS.selectedLevel;

    return {
      masteredIds: Array.from(new Set(masteredIds)),
      reviewCounts,
      dailyPractice,
      totalPracticeCount,
      speechRate,
      showKatakana,
      selectedLevel,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

/**
 * ローカルストレージへ学習履歴を保存する
 */
export function saveProgress(progress: LearningProgress): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ストレージ容量超過やプライベートモード制限時はアプリを止めない
  }
}

/**
 * ローカルストレージの学習履歴を削除する
 */
export function clearProgress(): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 削除失敗時もエラーにしない
  }
}
