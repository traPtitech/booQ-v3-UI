import { ref } from 'vue';
import { getItemDetail, getTransactions } from '@/apis/client';
import type { Item, Transaction } from '@/apis/client';

export interface DashboardEntry {
  transaction: Transaction;
  item: Pick<Item, 'id' | 'name' | 'imgUrl'> | undefined;
}

/**
 * ダッシュボードに表示する「借りている物品」「貸している物品」を取得する。
 *
 * NOTE: GET /transactions は現状 itemId でしか絞り込めないため、
 * 全件取得してからクライアント側で自分に関係する貸出中のものだけに絞っている。
 * また GET /items が未実装のため、物品情報は GET /items/{itemId} で個別に取る。
 */
export const useDashboardTransactions = (userId: string) => {
  const borrowing = ref<DashboardEntry[]>([]);
  const lending = ref<DashboardEntry[]>([]);
  const isLoading = ref(false);
  const error = ref<unknown>();

  const fetchItems = async (itemIds: number[]) => {
    const results = await Promise.allSettled(
      itemIds.map((itemId) => getItemDetail({ itemId })),
    );
    const items = new Map<number, DashboardEntry['item']>();
    results.forEach((result, index) => {
      if (result.status !== 'fulfilled') return;
      const { id, name, imgUrl } = result.value.data;
      items.set(itemIds[index]!, { id, name, imgUrl });
    });
    return items;
  };

  const byDueAt = (a: DashboardEntry, b: DashboardEntry) =>
    (a.transaction.dueAt ?? '').localeCompare(b.transaction.dueAt ?? '');

  const load = async () => {
    isLoading.value = true;
    error.value = undefined;
    try {
      const { data } = await getTransactions({});
      const active = data.filter((t) => t.status === 'borrowed');
      const mineBorrowing = active.filter((t) => t.borrowerId === userId);
      const mineLending = active.filter(
        (t) => t.ownerKind === 'user' && t.ownerId === userId,
      );

      const itemIds = [
        ...new Set(
          [...mineBorrowing, ...mineLending]
            .map((t) => t.itemId)
            .filter((id): id is number => id !== undefined),
        ),
      ];
      const items = await fetchItems(itemIds);
      const toEntry = (transaction: Transaction): DashboardEntry => ({
        transaction,
        item:
          transaction.itemId !== undefined
            ? items.get(transaction.itemId)
            : undefined,
      });

      borrowing.value = mineBorrowing.map(toEntry).sort(byDueAt);
      lending.value = mineLending.map(toEntry).sort(byDueAt);
    } catch (e) {
      error.value = e;
    } finally {
      isLoading.value = false;
    }
  };

  return { borrowing, lending, isLoading, error, load };
};
