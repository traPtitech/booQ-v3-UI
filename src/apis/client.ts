import { ApiError, Fetcher } from 'openapi-typescript-fetch';
import type { Middleware } from 'openapi-typescript-fetch';

import type { paths, components } from './openapi';

/**
 * 認証画面などの HTML が 200 で返ってきた場合も、API のエラーとして扱う。
 * そのまま返すと、呼び出し側が文字列を API のデータとして扱ってしまう。
 */
const rejectHtmlResponse: Middleware = async (url, init, next) => {
  const response = await next(url, init);
  if (response.headers.get('content-type')?.includes('text/html')) {
    throw new ApiError(response);
  }
  return response;
};

// declare fetcher for paths
const fetcher = Fetcher.for<paths>();

fetcher.configure({
  baseUrl: '/api',
  init: {},
  use: [rejectHtmlResponse], // middlewares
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
