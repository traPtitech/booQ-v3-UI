import type { RegisterFormValues } from './types';

// API 接続時に置き換える。送信内容をそのまま返すモック。
export function mockRegister(values: RegisterFormValues, signal: AbortSignal) {
  return new Promise<RegisterFormValues>((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel);
      resolve(values);
    }, 1000);
    function cancel() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener('abort', cancel, { once: true });
  });
}
