// アプリ全体で使用する型定義

/** レベルID（Lv.1〜Lv.5） */
export type LevelId = 1 | 2 | 3 | 4 | 5;

/** ヘッダーで切り替えるタブID */
export type TabId = 'practice' | 'list' | 'progress';

/** 音声再生速度の選択肢 */
export type SpeechRate = 1.0 | 0.75;

/** レベル別の表示用メタ情報 */
export interface LevelMeta {
  level: LevelId;
  shortLabel: string;
  title: string;
  subtitle: string;
  badgeClass: string;
  barClass: string;
}

/** カテゴリ別の表示用メタ情報 */
export interface CategoryMeta {
  id: string;
  level: LevelId;
  label: string;
  meaning: string;
  badgeClass: string;
  barClass: string;
}

/** Lv.5（ミニ会話実践）で相手のセリフを表すデータ */
export interface ConversationPrompt {
  speaker: string;
  english: string;
  japanese: string;
  katakana: string;
}

/** トレーニング用の1フレーズデータ */
export interface Phrase {
  id: number;
  level: LevelId;
  category: string;
  japanese: string;
  english: string;
  katakana: string;
  point: string;
  prompt?: ConversationPrompt;
}

/** ローカルストレージに保存する学習履歴 */
export interface LearningProgress {
  masteredIds: number[];
  reviewCounts: Record<number, number>;
  dailyPractice: Record<string, number>;
  totalPracticeCount: number;
  speechRate: SpeechRate;
  showKatakana: boolean;
  selectedLevel: LevelId;
}
