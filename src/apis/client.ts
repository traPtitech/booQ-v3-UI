import { Fetcher } from 'openapi-typescript-fetch';

import type { paths, components } from './openapi';

/**
 * openapi-typescript v7 の生成型を openapi-typescript-fetch で扱える形に変換する。
 *
 * v7 は使わないパラメーターも `query?: never` / `requestBody?: never` のように
 * 出力する。openapi-typescript-fetch は引数の型を `path & query & body` の交差型で
 * 作るため、`never` が混ざると引数全体が `never` になり呼び出せなくなる。
 * そこで値が `never` (省略可能なら `undefined` のみ) のキーを取り除く。
 */
type IsNeverValue<T> = [Exclude<T, undefined>] extends [never] ? true : false;
type OmitNever<T> = {
  [K in keyof T as IsNeverValue<T[K]> extends true ? never : K]: T[K];
};
type FixOperation<Op> = Op extends { parameters: infer P }
  ? OmitNever<Omit<Op, 'parameters'> & { parameters: OmitNever<P> }>
  : Op;
type FixPaths<P> = {
  [Path in keyof P]: {
    [M in keyof OmitNever<P[Path]>]: FixOperation<P[Path][M]>;
  };
};

// declare fetcher for paths
const fetcher = Fetcher.for<FixPaths<paths>>();

fetcher.configure({
  baseUrl: '/api',
  init: {},
  use: [], // middlewares
});

// items
export const getItems = fetcher.path('/items').method('get').create();
export const postItem = fetcher.path('/items').method('post').create();
export const getItemDetail = fetcher
  .path('/items/{itemId}')
  .method('get')
  .create();
export const patchItem = fetcher
  .path('/items/{itemId}')
  .method('patch')
  .create();
export const deleteItem = fetcher
  .path('/items/{itemId}')
  .method('delete')
  .create();

// comments / likes
export const postComment = fetcher
  .path('/items/{itemId}/comments')
  .method('post')
  .create();
export const postLike = fetcher
  .path('/items/{itemId}/likes')
  .method('post')
  .create();
export const deleteLike = fetcher
  .path('/items/{itemId}/likes')
  .method('delete')
  .create();

// ownerships
export const postOwnership = fetcher
  .path('/items/{itemId}/ownerships')
  .method('post')
  .create();
export const patchOwnership = fetcher
  .path('/items/{itemId}/ownerships')
  .method('patch')
  .create({ ownerKind: true, ownerId: true });
export const deleteOwnership = fetcher
  .path('/items/{itemId}/ownerships')
  .method('delete')
  .create({ ownerKind: true, ownerId: true });

// transactions
export const getTransactions = fetcher
  .path('/transactions')
  .method('get')
  .create();
export const postBorrow = fetcher.path('/transactions').method('post').create();
export const postReturn = fetcher
  .path('/transactions/{transactionId}/return')
  .method('post')
  .create();

// transaction requests
export const getBorrowRequests = fetcher
  .path('/transaction-requests')
  .method('get')
  .create();
export const postBorrowRequest = fetcher
  .path('/transaction-requests')
  .method('post')
  .create();
export const postBorrowRequestApprove = fetcher
  .path('/transaction-requests/{requestId}/approve')
  .method('post')
  .create();
export const postBorrowRequestReject = fetcher
  .path('/transaction-requests/{requestId}/reject')
  .method('post')
  .create();
export const postBorrowRequestCancel = fetcher
  .path('/transaction-requests/{requestId}/cancel')
  .method('post')
  .create();

// files
export const postFile = fetcher.path('/files').method('post').create();
export const getFile = fetcher.path('/files/{fileId}').method('get').create();

type Schemas = components['schemas'];
export type Item = Schemas['item'];
export type ItemPostRequest = Schemas['itemPostRequest'];
export type ItemDetail = Schemas['itemDetail'];
export type Ownership = Schemas['ownership'];
export type Transaction = Schemas['transaction'];
export type TransactionRequest = Schemas['transactionRequest'];
export type Comment = Schemas['comment'];
export type Like = Schemas['like'];
export type BorrowRequest = Schemas['borrowRequest'];
export type FileInfo = Schemas['file'];
