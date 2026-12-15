interface Options {
  maxBytes: number;
  maxSide?: number;
  quality?: number;
}

// ブラウザが読める画像を、長辺 maxSide 以下・maxBytes 以下の JPEG にする。
// 透過部分は白で塗る。読めない形式なら createImageBitmap が例外を投げる。
export async function toJpeg(
  file: File,
  { maxBytes, maxSide = 2048, quality = 0.85 }: Options,
): Promise<File> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: 'from-image',
  });
  try {
    let scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    for (let i = 0; i < 5; i++) {
      const blob = await draw(bitmap, scale, quality);
      if (blob.size <= maxBytes) {
        const name = file.name.replace(/\.[^.]*$/, '') + '.jpg';
        return new File([blob], name, { type: 'image/jpeg' });
      }
      scale *= 0.75;
    }
    throw new Error('画像を小さくできませんでした');
  } finally {
    bitmap.close();
  }
}

function draw(bitmap: ImageBitmap, scale: number, quality: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas を使えません');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('JPEG にできませんでした')),
      'image/jpeg',
      quality,
    );
  });
}
