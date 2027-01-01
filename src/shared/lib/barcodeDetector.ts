import type { BarcodeFormat } from 'barcode-detector/ponyfill';

export interface DetectedCode {
  rawValue: string;
  // 渡した画像の中での位置（画像のピクセル単位）。
  boundingBox: DOMRectReadOnly;
}

export interface Detector {
  detect(source: ImageBitmapSource): Promise<DetectedCode[]>;
}

// ブラウザの BarcodeDetector が指定の形式を読めるならそれを使い、読めなければ
// barcode-detector（ZXing の WebAssembly 版）を使う。iOS Safari・Firefox などは後者になる。
// barcode-detector と .wasm（約 1MB）は、この関数を呼んだときに初めて読み込む。
export async function createDetector(
  formats: BarcodeFormat[],
): Promise<Detector> {
  const Native = (
    globalThis as {
      BarcodeDetector?: {
        new (options: { formats: string[] }): Detector;
        getSupportedFormats(): Promise<string[]>;
      };
    }
  ).BarcodeDetector;
  if (Native) {
    const supported = await Native.getSupportedFormats();
    if (formats.every((f) => supported.includes(f))) {
      return new Native({ formats });
    }
  }

  const [{ BarcodeDetector, prepareZXingModule }, { default: wasmUrl }] =
    await Promise.all([
      import('barcode-detector/ponyfill'),
      import('zxing-wasm/reader/zxing_reader.wasm?url'),
    ]);
  // 既定では .wasm を jsDelivr から取ってくるので、アプリと一緒に配信したものを使う。
  // ここで読み込んでおき、失敗したら呼び出し側に伝える。
  await prepareZXingModule({
    fireImmediately: true,
    overrides: {
      locateFile: (path: string, prefix: string) =>
        path.endsWith('.wasm') ? wasmUrl : prefix + path,
    },
  });
  return new BarcodeDetector({ formats });
}
