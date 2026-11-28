// アプリ全体で使用する型定義

/** 中学1年レベルの基本動詞カテゴリ */
export type VerbCategory = 'want' | 'have' | 'go' | 'like' | 'get' | 'make';

/** ヘッダーで切り替えるタブID */
export type TabId = 'practice' | 'list' | 'progress';

/** 音声再生速度の選択肢 */
export type SpeechRate = 1.0 | 0.75;

/** 基本動詞カテゴリの表示用メタ情報 */
export interface VerbMeta {
  verb: VerbCategory;
  meaning: string;
  badgeClass: string;
  barClass: string;
}

/** トレーニング用の1フレーズデータ */
export interface Phrase {
  id: number;
  verb: VerbCategory;
  japanese: string;
  english: string;
  katakana: string;
  point: string;
}

/** ローカルストレージに保存する学習履歴 */
export interface LearningProgress {
  masteredIds: number[];
  reviewCounts: Record<number, number>;
  dailyPractice: Record<string, number>;
  totalPracticeCount: number;
  speechRate: SpeechRate;
  showKatakana: boolean;
}
