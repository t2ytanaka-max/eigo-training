import type { LevelId, Phrase } from '../types';
import { LEVEL1_PHRASES } from './level1';
import { LEVEL2_PHRASES } from './level2';
import { LEVEL3_PHRASES } from './level3';
import { LEVEL4_PHRASES } from './level4';
import { LEVEL5_PHRASES } from './level5';
import {
  CATEGORY_METAS,
  CATEGORY_META_MAP,
  getCategoriesByLevel,
  LEVEL_METAS,
  LEVEL_META_MAP,
} from './levels';

export {
  CATEGORY_METAS,
  CATEGORY_META_MAP,
  getCategoriesByLevel,
  LEVEL_METAS,
  LEVEL_META_MAP,
};

/** レベル別のフレーズ一覧マップ */
export const PHRASES_BY_LEVEL: Record<LevelId, Phrase[]> = {
  1: LEVEL1_PHRASES,
  2: LEVEL2_PHRASES,
  3: LEVEL3_PHRASES,
  4: LEVEL4_PHRASES,
  5: LEVEL5_PHRASES,
};

/** 全5レベルを統合した全フレーズ一覧（合計140件） */
export const PHRASES: Phrase[] = [
  ...LEVEL1_PHRASES,
  ...LEVEL2_PHRASES,
  ...LEVEL3_PHRASES,
  ...LEVEL4_PHRASES,
  ...LEVEL5_PHRASES,
];

/** 指定されたレベルのフレーズ配列を返す */
export function getPhrasesByLevel(level: LevelId): Phrase[] {
  return PHRASES_BY_LEVEL[level];
}
