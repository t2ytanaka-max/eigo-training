import type { Phrase, VerbCategory, VerbMeta } from '../types';

/** 基本動詞6種のメタ情報（日本語の意味・表示スタイル） */
export const VERB_CATEGORIES: VerbMeta[] = [
  {
    verb: 'want',
    meaning: '欲しい・〜したい',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    barClass: 'bg-rose-500',
  },
  {
    verb: 'have',
    meaning: '持っている・食べる',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    barClass: 'bg-sky-500',
  },
  {
    verb: 'go',
    meaning: '行く',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    barClass: 'bg-emerald-500',
  },
  {
    verb: 'like',
    meaning: '好き',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barClass: 'bg-amber-500',
  },
  {
    verb: 'get',
    meaning: '手に入れる・なる',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    barClass: 'bg-violet-500',
  },
  {
    verb: 'make',
    meaning: '作る',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    barClass: 'bg-teal-500',
  },
];

/** 動詞キーからメタ情報を高速に引くマップ */
export const VERB_META_MAP: Record<VerbCategory, VerbMeta> = VERB_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.verb] = item;
    return acc;
  },
  {} as Record<VerbCategory, VerbMeta>,
);

/**
 * 中学1年レベルの基本動詞を用いた3〜4単語のシンプル例文（全30件）
 */
export const PHRASES: Phrase[] = [
  // want (1〜5)
  {
    id: 1,
    verb: 'want',
    japanese: '私は水が欲しいです',
    english: 'I want water.',
    katakana: 'アイ ウォント ウォーター',
    point: '「want + モノ」で「〜が欲しい」を表します。',
  },
  {
    id: 2,
    verb: 'want',
    japanese: '私はコーヒーが欲しいです',
    english: 'I want some coffee.',
    katakana: 'アイ ウォント サム コーヒー',
    point: '「some」をつけると「少しの・一杯の」と自然な言い方になります。',
  },
  {
    id: 3,
    verb: 'want',
    japanese: '私は休みが欲しいです',
    english: 'I want a break.',
    katakana: 'アイ ウォント ア ブレイク',
    point: '「a break」は「ひと休み・休憩」という意味です。',
  },
  {
    id: 4,
    verb: 'want',
    japanese: '私は行きたいです',
    english: 'I want to go.',
    katakana: 'アイ ウォント トゥ ゴー',
    point: '「want to + 動詞」で「〜したい」と言えます。',
  },
  {
    id: 5,
    verb: 'want',
    japanese: '私は眠りたいです',
    english: 'I want to sleep.',
    katakana: 'アイ ウォント トゥ スリープ',
    point: '「sleep」は「眠る」。日常でよく使うフレーズです。',
  },

  // have (6〜10)
  {
    id: 6,
    verb: 'have',
    japanese: '私はペンを持っています',
    english: 'I have a pen.',
    katakana: 'アイ ハブ ア ペン',
    point: '「have + モノ」で「〜を持っている」を表します。',
  },
  {
    id: 7,
    verb: 'have',
    japanese: '私は犬を飼っています',
    english: 'I have a dog.',
    katakana: 'アイ ハブ ア ドッグ',
    point: 'ペットを飼っているときも「have」を使います。',
  },
  {
    id: 8,
    verb: 'have',
    japanese: '私は時間があります',
    english: 'I have time.',
    katakana: 'アイ ハブ タイム',
    point: '「time（時間）」は数えない名詞なので「a」はつけません。',
  },
  {
    id: 9,
    verb: 'have',
    japanese: '私は質問があります',
    english: 'I have a question.',
    katakana: 'アイ ハブ ア クエスチョン',
    point: '会話や仕事でとても役立つ定番フレーズです。',
  },
  {
    id: 10,
    verb: 'have',
    japanese: '私は朝食を食べます',
    english: 'I have breakfast.',
    katakana: 'アイ ハブ ブレックファスト',
    point: '「have」は「食事をとる」という意味でもよく使います。',
  },

  // go (11〜15)
  {
    id: 11,
    verb: 'go',
    japanese: '私は学校に行きます',
    english: 'I go to school.',
    katakana: 'アイ ゴー トゥ スクール',
    point: '「go to + 場所」で「〜へ行く」を表します。',
  },
  {
    id: 12,
    verb: 'go',
    japanese: '私は仕事に行きます',
    english: 'I go to work.',
    katakana: 'アイ ゴー トゥ ワーク',
    point: '「work」は「職場・仕事」を意味します。',
  },
  {
    id: 13,
    verb: 'go',
    japanese: '私は家に帰ります',
    english: 'I go home.',
    katakana: 'アイ ゴー ホーム',
    point: '「home」の前には「to」をつけないのがポイントです。',
  },
  {
    id: 14,
    verb: 'go',
    japanese: '私は買い物に行きます',
    english: 'I go shopping.',
    katakana: 'アイ ゴー ショッピング',
    point: '「go + 〜ing」で「〜しに行く」と表現できます。',
  },
  {
    id: 15,
    verb: 'go',
    japanese: '私は寝ます',
    english: 'I go to bed.',
    katakana: 'アイ ゴー トゥ ベッド',
    point: '「ベッドへ行く＝就寝する」の決まり文句です。',
  },

  // like (16〜20)
  {
    id: 16,
    verb: 'like',
    japanese: '私は音楽が好きです',
    english: 'I like music.',
    katakana: 'アイ ライク ミュージック',
    point: '「like + モノ」で「〜が好き」を表します。',
  },
  {
    id: 17,
    verb: 'like',
    japanese: '私は猫が好きです',
    english: 'I like cats.',
    katakana: 'アイ ライク キャッツ',
    point: '種類全体が好きと言うときは複数形（cats）にします。',
  },
  {
    id: 18,
    verb: 'like',
    japanese: '私はサッカーが好きです',
    english: 'I like soccer.',
    katakana: 'アイ ライク サッカー',
    point: 'スポーツの名前には「a」をつけずにそのまま言います。',
  },
  {
    id: 19,
    verb: 'like',
    japanese: '私は料理が好きです',
    english: 'I like cooking.',
    katakana: 'アイ ライク クッキング',
    point: '「like + 〜ing」で「〜することが好き」と言えます。',
  },
  {
    id: 20,
    verb: 'like',
    japanese: '私はこの歌が好きです',
    english: 'I like this song.',
    katakana: 'アイ ライク ディス ソング',
    point: '「this」は近くにあるものを指す「この」です。',
  },

  // get (21〜25)
  {
    id: 21,
    verb: 'get',
    japanese: '私は切符を買います',
    english: 'I get a ticket.',
    katakana: 'アイ ゲット ア チケット',
    point: '「get」は「買う・手に入れる」で幅広く使えます。',
  },
  {
    id: 22,
    verb: 'get',
    japanese: '私は早く起きます',
    english: 'I get up early.',
    katakana: 'アイ ゲット アップ アーリー',
    point: '「get up」で「起きる」、「early」は「早く」です。',
  },
  {
    id: 23,
    verb: 'get',
    japanese: '私は早く家に着きます',
    english: 'I get home early.',
    katakana: 'アイ ゲット ホーム アーリー',
    point: '「get home」で「家に着く」という意味になります。',
  },
  {
    id: 24,
    verb: 'get',
    japanese: '私は疲れます',
    english: 'I get tired.',
    katakana: 'アイ ゲット タイアード',
    point: '「get + 状態」で「〜になる」を表します。',
  },
  {
    id: 25,
    verb: 'get',
    japanese: '分かりました',
    english: 'I get it.',
    katakana: 'アイ ゲット イット',
    point: '「それをつかんだ＝理解した」というネイティブの定番表現です。',
  },

  // make (26〜30)
  {
    id: 26,
    verb: 'make',
    japanese: '私は夕食を作ります',
    english: 'I make dinner.',
    katakana: 'アイ メイク ディナー',
    point: '料理を作るときにも「make」を使います。',
  },
  {
    id: 27,
    verb: 'make',
    japanese: '私はお茶をいれます',
    english: 'I make tea.',
    katakana: 'アイ メイク ティー',
    point: 'お茶やコーヒーをいれるときも「make」でOKです。',
  },
  {
    id: 28,
    verb: 'make',
    japanese: '私はケーキを作ります',
    english: 'I make a cake.',
    katakana: 'アイ メイク ア ケーキ',
    point: '1つのケーキを作るときは「a cake」と言います。',
  },
  {
    id: 29,
    verb: 'make',
    japanese: '私は予定を立てます',
    english: 'I make a plan.',
    katakana: 'アイ メイク ア プラン',
    point: '「make a plan」で「計画・予定を立てる」という意味です。',
  },
  {
    id: 30,
    verb: 'make',
    japanese: '私は友達を作ります',
    english: 'I make friends.',
    katakana: 'アイ メイク フレンズ',
    point: '「make friends」で「友達を作る」の定番表現です。',
  },
];
