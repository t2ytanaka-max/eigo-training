import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { getPhrasesByLevel, LEVEL_METAS, PHRASES } from '../data/phrases';
import { STORAGE_KEY } from '../utils/storage';

// テスト用の Web Speech API モック
class MockSpeechSynthesisUtterance {
  text: string;
  lang = '';
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

describe('英会話ステップアップトレーニング（Lv.1〜Lv.5）', () => {
  let speakMock: ReturnType<typeof vi.fn>;
  let cancelMock: ReturnType<typeof vi.fn>;
  let getVoicesMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    window.localStorage.clear();

    speakMock = vi.fn((utterance: MockSpeechSynthesisUtterance) => {
      utterance.onstart?.();
      utterance.onend?.();
    });
    cancelMock = vi.fn();
    getVoicesMock = vi.fn(() => [
      { lang: 'ja-JP', name: 'Japanese' } as SpeechSynthesisVoice,
      { lang: 'en-US', name: 'US English' } as SpeechSynthesisVoice,
    ]);

    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      writable: true,
      value: {
        speak: speakMock,
        cancel: cancelMock,
        getVoices: getVoicesMock,
      },
    });

    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      configurable: true,
      writable: true,
      value: MockSpeechSynthesisUtterance,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('全5レベル（計140件）のデータが重複なく定義され、Lv.1は3〜4単語、Lv.5は相手セリフ付きになっている', () => {
    expect(LEVEL_METAS).toHaveLength(5);
    expect(PHRASES).toHaveLength(140);

    const uniqueIds = new Set(PHRASES.map((phrase) => phrase.id));
    expect(uniqueIds.size).toBe(140);

    const lv1 = getPhrasesByLevel(1);
    expect(lv1).toHaveLength(30);
    for (const phrase of lv1) {
      const words = phrase.english
        .replace(/[.!?]/g, '')
        .trim()
        .split(/\s+/);
      expect(words.length).toBeGreaterThanOrEqual(3);
      expect(words.length).toBeLessThanOrEqual(4);
    }

    expect(getPhrasesByLevel(2)).toHaveLength(30);
    expect(getPhrasesByLevel(3)).toHaveLength(30);
    expect(getPhrasesByLevel(4)).toHaveLength(30);

    const lv5 = getPhrasesByLevel(5);
    expect(lv5).toHaveLength(20);
    for (const phrase of lv5) {
      expect(phrase.prompt).toBeDefined();
      expect(phrase.prompt?.english.length).toBeGreaterThan(0);
      expect(phrase.prompt?.japanese.length).toBeGreaterThan(0);
    }
  });

  it('「本日の練習」で日本語が表示され、「英語を見る」押下で正解文が表示される', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('tab', { name: '本日の練習' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('私は水が欲しいです')).toBeInTheDocument();
    expect(screen.queryByText('I want water.')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '英語を見る' }));

    expect(screen.getByText('I want water.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '英語の音声を再生' })).toBeInTheDocument();
  });

  it('音声再生ボタンで Web Speech API が英語（en-US）で呼ばれ、速度変更も反映される', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: '英語を見る' }));
    await user.click(screen.getByRole('button', { name: '英語の音声を再生' }));

    expect(cancelMock).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenCalledTimes(1);
    const firstUtterance = speakMock.mock.calls[0][0] as MockSpeechSynthesisUtterance;
    expect(firstUtterance.text).toBe('I want water.');
    expect(firstUtterance.lang).toBe('en-US');
    expect(firstUtterance.rate).toBe(1.0);
    expect(firstUtterance.voice?.lang).toBe('en-US');

    // 速度を「ゆっくり 0.75x」に切り替えて再再生
    await user.click(screen.getByRole('button', { name: 'ゆっくり 0.75x' }));
    await user.click(screen.getByRole('button', { name: '英語の音声を再生' }));

    expect(speakMock).toHaveBeenCalledTimes(2);
    const secondUtterance = speakMock.mock.calls[1][0] as MockSpeechSynthesisUtterance;
    expect(secondUtterance.rate).toBe(0.75);
  });

  it('「もう一度」を押すと習得数は増えず次のフレーズへ進む', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText('Lv.1 0 / 30')).toBeInTheDocument();
    expect(screen.getByText('私は水が欲しいです')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'もう一度' }));

    expect(screen.getByText('Lv.1 0 / 30')).toBeInTheDocument();
    expect(screen.getByText('私はコーヒーが欲しいです')).toBeInTheDocument();
  });

  it('「覚えた！」を押すとローカルストレージに保存され、再マウント後も状態が保持される', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: '英語を見る' }));
    await user.click(screen.getByRole('button', { name: '覚えた！' }));

    expect(screen.getByText('Lv.1 1 / 30')).toBeInTheDocument();
    expect(screen.getByText('私はコーヒーが欲しいです')).toBeInTheDocument();

    const savedRaw = window.localStorage.getItem(STORAGE_KEY);
    expect(savedRaw).not.toBeNull();
    const saved = JSON.parse(savedRaw as string);
    expect(saved.masteredIds).toContain(1);
    expect(saved.totalPracticeCount).toBe(1);

    // リロード相当（アンマウント後に再マウント）
    unmount();
    render(<App />);

    expect(screen.getByText('Lv.1 1 / 30')).toBeInTheDocument();
    expect(screen.getByText('私はコーヒーが欲しいです')).toBeInTheDocument();
  });

  it('レベル選択で Lv.2・Lv.5 へ切り替えられ、Lv.5では相手の英語音声も再生でき、再マウント後も選択レベルが維持される', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    const levelGroup = screen.getByRole('group', { name: 'レベル選択' });

    // Lv.2 へ切り替え
    await user.click(within(levelGroup).getByRole('button', { name: /Lv\.2/ }));
    expect(screen.getByText('Lv.2 0 / 30')).toBeInTheDocument();
    expect(screen.getByText('私は水はいりません')).toBeInTheDocument();

    // 再マウントしても Lv.2 が保持される
    unmount();
    render(<App />);
    expect(screen.getByText('Lv.2 0 / 30')).toBeInTheDocument();
    expect(screen.getByText('私は水はいりません')).toBeInTheDocument();

    // Lv.5（ミニ会話実践）へ切り替え
    const levelGroupAfterReload = screen.getByRole('group', { name: 'レベル選択' });
    await user.click(within(levelGroupAfterReload).getByRole('button', { name: /Lv\.5/ }));
    expect(screen.getByText('Lv.5 0 / 20')).toBeInTheDocument();
    expect(screen.getByText('How was your weekend?')).toBeInTheDocument();

    // 相手の英語音声を再生
    await user.click(screen.getByRole('button', { name: '相手の英語音声を再生' }));
    expect(speakMock).toHaveBeenCalledTimes(1);
    const promptUtterance = speakMock.mock.calls[0][0] as MockSpeechSynthesisUtterance;
    expect(promptUtterance.text).toBe('How was your weekend?');
  });

  it('旧バージョンの保存データ（selectedLevelなし）からも既存の習得履歴がそのまま引き継がれる', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        masteredIds: [1, 2],
        reviewCounts: { 1: 1, 2: 1 },
        dailyPractice: {},
        totalPracticeCount: 2,
        speechRate: 1.0,
        showKatakana: true,
      }),
    );

    render(<App />);

    expect(screen.getByText('Lv.1 2 / 30')).toBeInTheDocument();
    expect(screen.getByText('私は休みが欲しいです')).toBeInTheDocument();
  });

  it('「単語一覧」タブでレベル別の閲覧・カテゴリ絞り込み・習得切り替えができる', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: '単語一覧' }));

    expect(screen.getByText('30件表示')).toBeInTheDocument();

    // Lv.1 で「go」に絞り込み
    await user.click(screen.getByRole('button', { name: 'go' }));
    expect(screen.getByText('5件表示')).toBeInTheDocument();
    expect(screen.getByText('I go to school.')).toBeInTheDocument();
    expect(screen.queryByText('I want water.')).not.toBeInTheDocument();

    // 一覧の1件目のカードから「未習得」→「覚えた」に切り替え
    const listSection = screen.getByRole('region', { name: '単語一覧' });
    const listItems = within(listSection).getAllByRole('listitem');
    await user.click(within(listItems[0]).getByRole('button', { name: '未習得' }));

    expect(screen.getByText('Lv.1 1 / 30')).toBeInTheDocument();

    // Lv.2 に切り替えるとカテゴリフィルターがリセットされ30件表示になる
    const levelGroup = screen.getByRole('group', { name: 'レベル選択' });
    await user.click(within(levelGroup).getByRole('button', { name: /Lv\.2/ }));
    expect(screen.getByText('30件表示')).toBeInTheDocument();
    expect(screen.getByText("I don't want water.")).toBeInTheDocument();
  });

  it('「進捗」タブで全140問の習得状況とレベル別進捗が表示され、学習履歴のリセットができる', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1問覚える
    await user.click(screen.getByRole('button', { name: '覚えた！' }));
    expect(screen.getByText('Lv.1 1 / 30')).toBeInTheDocument();

    // 「進捗」タブへ移動
    await user.click(screen.getByRole('tab', { name: '進捗' }));
    expect(screen.getByText('1 / 140 覚えた')).toBeInTheDocument();
    expect(screen.getByText('レベル別の進捗')).toBeInTheDocument();

    // リセット実行
    await user.click(screen.getByRole('button', { name: '学習履歴をリセットする' }));
    await user.click(screen.getByRole('button', { name: 'リセットする' }));

    expect(screen.getByText('0 / 140 覚えた')).toBeInTheDocument();
    expect(screen.getByText('Lv.1 0 / 30')).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    const resetSaved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) as string);
    expect(resetSaved.masteredIds).toEqual([]);
    expect(resetSaved.totalPracticeCount).toBe(0);
    expect(resetSaved.selectedLevel).toBe(1);
  });
});
