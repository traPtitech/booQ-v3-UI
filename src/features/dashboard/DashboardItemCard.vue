<template>
  <div :class="$style.itemCard">
    <RouterLink
      v-if="itemId !== undefined"
      :to="{ name: 'item-detail', params: { itemId } }"
      :class="$style.link"
    >
      <img :src="imageSrc" :alt="itemName" :class="$style.image" />
      <div :class="$style.itemName">{{ itemName }}</div>
    </RouterLink>
    <template v-else>
      <img :src="imageSrc" :alt="itemName" :class="$style.image" />
      <div :class="$style.itemName">{{ itemName }}</div>
    </template>
    <div :class="[$style.dueInfo, { [$style.overdue]: overdue }]">
      <div>{{ dueLabel }}</div>
      <div :class="$style.partner">{{ partnerLabel }}</div>
    </div>
    <slot name="actions" />
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import type { DashboardEntry } from './useDashboardTransactions';
import { formatDueAt, isOverdue } from '@/shared/lib/datetime';

const props = defineProps<{
  entry: DashboardEntry;
  /** borrowing: 自分が借りている / lending: 自分が貸している */
  kind: 'borrowing' | 'lending';
  now: Date;
}>();

const fallbackImage = '/apple-touch-icon.png';

const itemId = computed(
  () => props.entry.item?.id ?? props.entry.transaction.itemId,
);
const itemName = computed(
  () =>
    props.entry.item?.name ??
    `物品 #${props.entry.transaction.itemId ?? '不明'}`,
);
const imageSrc = computed(() => props.entry.item?.imgUrl || fallbackImage);

const overdue = computed(() =>
  isOverdue(props.entry.transaction.dueAt, props.now),
);

const dueLabel = computed(() => {
  const { dueAt } = props.entry.transaction;
  if (dueAt === undefined) return '返却期限なし';
  return `${formatDueAt(dueAt)} まで${overdue.value ? '（期限切れ）' : ''}`;
});

const partnerLabel = computed(() => {
  const { ownerId, borrowerId } = props.entry.transaction;
  return props.kind === 'borrowing'
    ? `${ownerId ?? '不明'} に返却`
    : `${borrowerId ?? '不明'} さんに貸出中`;
});
</script>

<style module>
.itemCard {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  width: 176px;
  text-align: center;
  border-radius: 8px;
  padding: 8px;
  background-color: var(--color-background);
  box-shadow: 0 2px 4px var(--color-background-dim);
  box-sizing: border-box;
}

.link {
  color: inherit;
  text-decoration: none;
}

.image {
  width: 160px;
  height: 227px;
  object-fit: contain;
  border-radius: 4px;
}

.itemName {
  margin-top: 8px;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dueInfo {
  margin-top: 4px;
  font-size: 12px;
  color: var(--color-text-dimmed);
}

.partner {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.overdue {
  color: var(--color-error);
  font-weight: 700;
}
</style>
