import type { CategoryMeta, LevelId, LevelMeta } from '../types';

/** レベル1〜5のメタ情報 */
export const LEVEL_METAS: LevelMeta[] = [
  {
    level: 1,
    shortLabel: 'Lv.1',
    title: '基本動詞',
    subtitle: '中学1年基礎・3〜4語の肯定文',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    barClass: 'bg-indigo-500',
  },
  {
    level: 2,
    shortLabel: 'Lv.2',
    title: '疑問・否定・can',
    subtitle: '質問する・断る・状態を伝える',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    barClass: 'bg-sky-500',
  },
  {
    level: 3,
    shortLabel: 'Lv.3',
    title: '過去・未来・依頼',
    subtitle: '出来事や予定、丁寧なお願い',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
  },
  {
    level: 4,
    shortLabel: 'Lv.4',
    title: '場面別会話',
    subtitle: 'あいさつ・お店・旅行の定番表現',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barClass: 'bg-amber-500',
  },
  {
    level: 5,
    shortLabel: 'Lv.5',
    title: 'ミニ会話実践',
    subtitle: '相手の英語を聞いて返答する練習',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    barClass: 'bg-violet-500',
  },
];

/** レベルIDからメタ情報を引くマップ */
export const LEVEL_META_MAP: Record<LevelId, LevelMeta> = LEVEL_METAS.reduce(
  (acc, item) => {
    acc[item.level] = item;
    return acc;
  },
  {} as Record<LevelId, LevelMeta>,
);

/** 全レベルのカテゴリ定義 */
export const CATEGORY_METAS: CategoryMeta[] = [
  // Lv.1（基本動詞）
  {
    id: 'want',
    level: 1,
    label: 'want',
    meaning: '欲しい・〜したい',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
  },
  {
    id: 'have',
    level: 1,
    label: 'have',
    meaning: '持っている・食べる',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    barClass: 'bg-sky-500',
  },
  {
    id: 'go',
    level: 1,
    label: 'go',
    meaning: '行く',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
  },
  {
    id: 'like',
    level: 1,
    label: 'like',
    meaning: '好き',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barClass: 'bg-amber-500',
  },
  {
    id: 'get',
    level: 1,
    label: 'get',
    meaning: '手に入れる・なる',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    barClass: 'bg-violet-500',
  },
  {
    id: 'make',
    level: 1,
    label: 'make',
    meaning: '作る',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    barClass: 'bg-teal-500',
  },

  // Lv.2（疑問・否定・can）
  {
    id: 'neg',
    level: 2,
    label: '否定文',
    meaning: '〜しない',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
  },
  {
    id: 'do_q',
    level: 2,
    label: '疑問文',
    meaning: '〜しますか？',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    barClass: 'bg-sky-500',
  },
  {
    id: 'be',
    level: 2,
    label: 'be動詞',
    meaning: '状態・紹介',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
  },
  {
    id: 'can',
    level: 2,
    label: 'can',
    meaning: 'できる・お願い',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barClass: 'bg-amber-500',
  },
  {
    id: 'wh',
    level: 2,
    label: '疑問詞',
    meaning: '何・どこ・いつ',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    barClass: 'bg-violet-500',
  },

  // Lv.3（過去・未来・依頼）
  {
    id: 'past',
    level: 3,
    label: '過去形',
    meaning: '昨日の出来事',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
  },
  {
    id: 'past_q',
    level: 3,
    label: '過去の否定・疑問',
    meaning: '〜しなかった・した？',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    barClass: 'bg-sky-500',
  },
  {
    id: 'future',
    level: 3,
    label: '未来表現',
    meaning: '予定・つもり',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
  },
  {
    id: 'polite',
    level: 3,
    label: '丁寧な依頼',
    meaning: '〜してもらえますか',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barClass: 'bg-amber-500',
  },
  {
    id: 'modal',
    level: 3,
    label: '助動詞',
    meaning: '〜すべき・必要',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    barClass: 'bg-violet-500',
  },

  // Lv.4（場面別会話）
  {
    id: 'greet',
    level: 4,
    label: 'あいさつ・相づち',
    meaning: '会話のきっかけ',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
  },
  {
    id: 'restaurant',
    level: 4,
    label: 'レストラン',
    meaning: '注文・お会計',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    barClass: 'bg-sky-500',
  },
  {
    id: 'shopping',
    level: 4,
    label: '買い物',
    meaning: '値段・試着',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
  },
  {
    id: 'direction',
    level: 4,
    label: '道案内・移動',
    meaning: '場所を聞く',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barClass: 'bg-amber-500',
  },
  {
    id: 'help',
    level: 4,
    label: '困ったとき・体調',
    meaning: '聞き返し・助け',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    barClass: 'bg-violet-500',
  },

  // Lv.5（ミニ会話実践）
  {
    id: 'daily_talk',
    level: 5,
    label: '日常トーク',
    meaning: '週末・天気',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
  },
  {
    id: 'cafe_shop',
    level: 5,
    label: 'お店・カフェ',
    meaning: '店員との会話',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    barClass: 'bg-sky-500',
  },
  {
    id: 'travel_hotel',
    level: 5,
    label: 'ホテル・旅行',
    meaning: '案内・手続き',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
  },
  {
    id: 'invite_plan',
    level: 5,
    label: '誘い・予定',
    meaning: '約束のやり取り',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barClass: 'bg-amber-500',
  },
];

/** カテゴリIDからメタ情報を引くマップ */
export const CATEGORY_META_MAP: Record<string, CategoryMeta> = CATEGORY_METAS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, CategoryMeta>,
);

/** 指定したレベルに属するカテゴリ一覧を返す */
export function getCategoriesByLevel(level: LevelId): CategoryMeta[] {
  return CATEGORY_METAS.filter((category) => category.level === level);
}
