export type RegisterMethod = 'search' | 'barcode' | 'manual';

// 物品の画像は1枚。検索・バーコードで見つけた書影の URL か、利用者が選んだ画像（JPEG に変換済み）のどちらか。
// ファイルは送信時にアップロードして URL にする。
export type FormImage =
  | { kind: 'url'; url: string }
  | { kind: 'file'; file: File }
  | null;

export interface RegisterFormValues {
  name: string;
  description: string;
  tags: string[];
  equipment: boolean;
  image: FormImage;
}

export function emptyForm(): RegisterFormValues {
  return {
    name: '',
    description: '',
    tags: [],
    equipment: false,
    image: null,
  };
}
