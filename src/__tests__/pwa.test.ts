import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const publicDir = path.resolve(process.cwd(), 'public');

/** PNGファイルの先頭シグネチャと幅・高さを読み取る */
function readPngInfo(filePath: string) {
  const buf = fs.readFileSync(filePath);
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  for (let i = 0; i < signature.length; i += 1) {
    if (buf[i] !== signature[i]) {
      throw new Error(`PNGシグネチャが不正です: ${filePath}`);
    }
  }
  const chunkType = buf.subarray(12, 16).toString('ascii');
  if (chunkType !== 'IHDR') {
    throw new Error(`IHDRチャンクが見つかりません: ${filePath}`);
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

describe('PWA（ホーム画面アイコン・オフライン対応）設定の検証', () => {
  it('manifest.webmanifest が有効なJSONで必要なPWA項目を含む', () => {
    const manifestPath = path.join(publicDir, 'manifest.webmanifest');
    expect(fs.existsSync(manifestPath)).toBe(true);

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as {
      name: string;
      short_name: string;
      start_url: string;
      display: string;
      icons: Array<{ src: string; sizes: string; type: string }>;
    };

    expect(manifest.name).toBe('英会話ステップアップトレーニング（Lv.1〜Lv.5）');
    expect(manifest.start_url).toBe('./');
    expect(manifest.display).toBe('standalone');
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
  });

  it('Service Worker（sw.js）とアイコンファイル（SVG / PNG 3サイズ）が正しく存在する', () => {
    expect(fs.existsSync(path.join(publicDir, 'sw.js'))).toBe(true);
    expect(fs.existsSync(path.join(publicDir, 'icon.svg'))).toBe(true);

    const icon192 = readPngInfo(path.join(publicDir, 'icon-192.png'));
    expect(icon192).toEqual({ width: 192, height: 192 });

    const icon512 = readPngInfo(path.join(publicDir, 'icon-512.png'));
    expect(icon512).toEqual({ width: 512, height: 512 });

    const appleIcon = readPngInfo(path.join(publicDir, 'apple-touch-icon.png'));
    expect(appleIcon).toEqual({ width: 180, height: 180 });
  });
});
