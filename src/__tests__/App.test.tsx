import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { PHRASES, VERB_CATEGORIES } from '../data/phrases';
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

describe('中学1年レベル 英会話トレーニングアプリ', () => {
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

  it('初期データが30件あり、すべて3〜4単語のシンプルな英文になっている', () => {
    expect(PHRASES).toHaveLength(30);

    const verbsInPhrases = new Set(PHRASES.map((phrase) => phrase.verb));
    for (const category of VERB_CATEGORIES) {
      expect(verbsInPhrases.has(category.verb)).toBe(true);
    }

    for (const phrase of PHRASES) {
      const words = phrase.english
        .replace(/[.!?]/g, '')
        .trim()
        .split(/\s+/);
      expect(words.length).toBeGreaterThanOrEqual(3);
      expect(words.length).toBeLessThanOrEqual(4);
      expect(phrase.japanese.length).toBeGreaterThan(0);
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

    expect(screen.getByText('0 / 30 習得')).toBeInTheDocument();
    expect(screen.getByText('私は水が欲しいです')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'もう一度' }));

    expect(screen.getByText('0 / 30 習得')).toBeInTheDocument();
    expect(screen.getByText('私はコーヒーが欲しいです')).toBeInTheDocument();
  });

  it('「覚えた！」を押すとローカルストレージに保存され、再マウント後も状態が保持される', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(screen.getByRole('button', { name: '英語を見る' }));
    await user.click(screen.getByRole('button', { name: '覚えた！' }));

    expect(screen.getByText('1 / 30 習得')).toBeInTheDocument();
    expect(screen.getByText('私はコーヒーが欲しいです')).toBeInTheDocument();

    const savedRaw = window.localStorage.getItem(STORAGE_KEY);
    expect(savedRaw).not.toBeNull();
    const saved = JSON.parse(savedRaw as string);
    expect(saved.masteredIds).toContain(1);
    expect(saved.totalPracticeCount).toBe(1);

    // リロード相当（アンマウント後に再マウント）
    unmount();
    render(<App />);

    expect(screen.getByText('1 / 30 習得')).toBeInTheDocument();
    expect(screen.getByText('私はコーヒーが欲しいです')).toBeInTheDocument();
  });

  it('「単語一覧」タブで全30件の閲覧・動詞絞り込み・習得切り替えができる', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('tab', { name: '単語一覧' }));

    expect(screen.getByText('30件表示')).toBeInTheDocument();

    // 基本動詞「go」で絞り込み
    await user.click(screen.getByRole('button', { name: 'go' }));
    expect(screen.getByText('5件表示')).toBeInTheDocument();
    expect(screen.getByText('I go to school.')).toBeInTheDocument();
    expect(screen.queryByText('I want water.')).not.toBeInTheDocument();

    // 一覧の1件目のカードから「未習得」→「覚えた」に切り替え
    const listSection = screen.getByRole('region', { name: '単語一覧' });
    const listItems = within(listSection).getAllByRole('listitem');
    await user.click(within(listItems[0]).getByRole('button', { name: '未習得' }));

    expect(screen.getByText('1 / 30 習得')).toBeInTheDocument();
  });

  it('「進捗」タブで習得状況が表示され、学習履歴のリセットができる', async () => {
    const user = userEvent.setup();
    render(<App />);

    // 1問覚える
    await user.click(screen.getByRole('button', { name: '覚えた！' }));
    expect(screen.getByText('1 / 30 習得')).toBeInTheDocument();

    // 「進捗」タブへ移動
    await user.click(screen.getByRole('tab', { name: '進捗' }));
    expect(screen.getByText('1 / 30 覚えた')).toBeInTheDocument();

    // リセット実行
    await user.click(screen.getByRole('button', { name: '学習履歴をリセットする' }));
    await user.click(screen.getByRole('button', { name: 'リセットする' }));

    expect(screen.getByText('0 / 30 覚えた')).toBeInTheDocument();
    expect(screen.getByText('0 / 30 習得')).toBeInTheDocument();
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    const resetSaved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) as string);
    expect(resetSaved.masteredIds).toEqual([]);
    expect(resetSaved.totalPracticeCount).toBe(0);
  });
});
