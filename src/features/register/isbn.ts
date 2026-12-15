// 入力やバーコードから読んだ文字列を ISBN-13 にそろえる。ISBN でなければ null。
// ハイフン・空白は無視する。ISBN-10 は 978 を付けて ISBN-13 にする。
export function toIsbn13(input: string): string | null {
  const s = input.replace(/[-\s]/g, '').toUpperCase();
  if (/^97[89]\d{10}$/.test(s)) return isValidIsbn13(s) ? s : null;
  if (/^\d{9}[\dX]$/.test(s) && isValidIsbn10(s)) {
    const body = '978' + s.slice(0, 9);
    return body + isbn13CheckDigit(body);
  }
  return null;
}

function isValidIsbn13(s: string) {
  return isbn13CheckDigit(s.slice(0, 12)) === s[12];
}

function isbn13CheckDigit(body: string) {
  const sum = [...body].reduce(
    (acc, d, i) => acc + Number(d) * (i % 2 === 0 ? 1 : 3),
    0,
  );
  return String((10 - (sum % 10)) % 10);
}

function isValidIsbn10(s: string) {
  const sum = [...s].reduce(
    (acc, c, i) => acc + (c === 'X' ? 10 : Number(c)) * (10 - i),
    0,
  );
  return sum % 11 === 0;
}
