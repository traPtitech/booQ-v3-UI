import { toIsbn13 } from './isbn';
import { mockSearchItems } from './mockItems';

export interface BookCandidate {
  id: string;
  // booQ にすでにある物品ならその ID。外部の書誌情報なら null。
  itemId: number | null;
  isbn: string | null;
  title: string;
  description: string;
  imgUrl: string;
  tags: string[];
}

export class BookSearchError extends Error {}

// 名前なら booQ に登録済みの物品を探す。
// ISBN で booQ の物品を探す API はないので、ISBN なら外部の書誌情報から1冊（または0冊）を返す。
export async function searchBooks(
  query: string,
  signal?: AbortSignal,
): Promise<BookCandidate[]> {
  const isbn = toIsbn13(query);
  if (isbn) {
    const book = await findByIsbn(isbn, signal);
    return book ? [book] : [];
  }
  return mockSearchItems(query, signal);
}

// booQ v1（traPtitech/booQ-UI の useCompleteFromCode.ts）と同じく、openBD と Google Books を API キーなしで使う。
// 両方を並べて引き、片方に欠けている項目をもう片方で埋める。
export async function findByIsbn(
  isbn: string,
  signal?: AbortSignal,
): Promise<BookCandidate | null> {
  const [openBd, google] = await Promise.allSettled([
    fetchOpenBd(isbn, signal),
    fetchGoogleBooks(isbn, signal),
  ]);
  const a = openBd.status === 'fulfilled' ? openBd.value : null;
  const b = google.status === 'fulfilled' ? google.value : null;
  if (!a && !b) {
    // 片方でも失敗していれば、「見つからない」とは言い切れないので失敗として伝える。
    const failed = [google, openBd].find((r) => r.status === 'rejected');
    if (failed) throw failed.reason;
    return null;
  }
  return {
    id: isbn,
    itemId: null,
    isbn,
    title: a?.title || b?.title || '',
    description: a?.description || b?.description || '',
    imgUrl: a?.imgUrl || b?.imgUrl || '',
    tags: [],
  };
}

interface OpenBdBook {
  summary: { title: string; cover: string };
  onix: {
    CollateralDetail?: {
      TextContent?: { TextType: string; Text: string }[];
    };
  };
}

type BookData = Pick<BookCandidate, 'title' | 'description' | 'imgUrl'>;

async function fetchOpenBd(
  isbn: string,
  signal?: AbortSignal,
): Promise<BookData | null> {
  const res = await fetch(`https://api.openbd.jp/v1/get?isbn=${isbn}`, {
    signal,
  });
  if (!res.ok) throw new BookSearchError(`openBD: ${res.status}`);
  const [book] = (await res.json()) as (OpenBdBook | null)[];
  if (!book) return null;
  const texts = book.onix.CollateralDetail?.TextContent ?? [];
  // TextType 03 が内容紹介。なければ最初の文章を使う。
  const text = texts.find((t) => t.TextType === '03') ?? texts[0];
  return {
    title: book.summary.title,
    description: text?.Text ?? '',
    imgUrl: book.summary.cover,
  };
}

interface GoogleBooksResponse {
  items?: {
    volumeInfo: {
      title?: string;
      subtitle?: string;
      description?: string;
      imageLinks?: { thumbnail?: string };
    };
  }[];
}

async function fetchGoogleBooks(
  isbn: string,
  signal?: AbortSignal,
): Promise<BookData | null> {
  const url = new URL('https://www.googleapis.com/books/v1/volumes');
  url.searchParams.set('q', `isbn:${isbn}`);
  url.searchParams.set('maxResults', '1');
  const res = await fetch(url, { signal });
  if (res.status === 429) {
    // API キーなしの呼び出しは、利用者全体で共有の1日の上限がある。
    throw new BookSearchError(
      'Google Books の利用上限に達しています。時間をおいて試すか、手動で登録してください',
    );
  }
  if (!res.ok) throw new BookSearchError(`Google Books: ${res.status}`);
  const data = (await res.json()) as GoogleBooksResponse;
  const v = data.items?.[0]?.volumeInfo;
  if (!v) return null;
  return {
    title: [v.title, v.subtitle].filter(Boolean).join(' '),
    description: v.description ?? '',
    // http のままだと混在コンテンツになるので https にする。
    imgUrl: (v.imageLinks?.thumbnail ?? '').replace(/^http:/, 'https:'),
  };
}
