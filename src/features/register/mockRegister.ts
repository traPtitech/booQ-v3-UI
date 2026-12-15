import type { RegisterFormValues } from './types';

// API 接続時に置き換える。送信内容をそのまま返すモック。
// itemId があれば、新しい物品を作らずにその物品の情報を更新して所有者として登録する。
export function mockRegister(
  values: RegisterFormValues,
  itemId: number | null,
  signal: AbortSignal,
) {
  return new Promise<RegisterFormValues & { itemId: number | null }>(
    (resolve, reject) => {
      signal.throwIfAborted();
      const timer = setTimeout(() => {
        signal.removeEventListener('abort', cancel);
        resolve({ ...values, itemId });
      }, 1000);
      function cancel() {
        clearTimeout(timer);
        reject(signal.reason);
      }
      signal.addEventListener('abort', cancel, { once: true });
    },
  );
}
