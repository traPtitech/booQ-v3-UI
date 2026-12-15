import equipmentImage from '@/assets/img/mock/item-detail/equipment-book.png';
import personalImage from '@/assets/img/mock/item-detail/personal-book.png';
import type { BookCandidate } from './bookSearch';

const items: Omit<BookCandidate, 'id'>[] = [
  {
    itemId: 1,
    isbn: null,
    title: 'まちカドまぞく 1巻',
    description:
      '15歳のある朝、封印されし魔族の力に目覚めた吉田優子の任務は、ご町内に住む「魔法少女」を倒すこと!? ツノと尻尾は生えたけど、力は普通の女の子以下な優子が「月4万円生活の呪い」解除めざして奮闘する、逆転マジカルヒロイン4コマ!',
    imgUrl: personalImage,
    tags: ['本', '漫画', '百合', 'かわいい'],
  },
  {
    itemId: 2,
    isbn: null,
    title: 'まちカドまぞく 2巻',
    description: '',
    imgUrl: '',
    tags: ['本', '漫画'],
  },
  {
    itemId: 3,
    isbn: null,
    title:
      '達人が教えるWebパフォーマンスチューニング　〜ISUCONから学ぶ高速化の実践',
    description:
      'ISUCON で技術を競い合ってきた著者が、Webサービス高速化のための考え方とノウハウを解説する。',
    imgUrl: equipmentImage,
    tags: ['本', '技術書', 'ISUCON'],
  },
];

// API 接続時に GET /items?search= に置き換える。名前の部分一致で返すモック。
export function mockSearchItems(
  query: string,
  signal?: AbortSignal,
): Promise<BookCandidate[]> {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', cancel);
      const q = query.toLowerCase();
      resolve(
        items
          .filter((item) => item.title.toLowerCase().includes(q))
          .map((item) => ({ ...item, id: `item-${item.itemId}` })),
      );
    }, 300);
    function cancel() {
      clearTimeout(timer);
      reject(signal?.reason);
    }
    signal?.addEventListener('abort', cancel, { once: true });
  });
}
