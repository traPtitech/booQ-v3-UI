<script lang="ts" setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ChipCard from '@/shared/components/ChipCard.vue';
import TextInput from '@/shared/components/TextInput.vue';
import { getItemDetail, getTransactions, postReturn } from '@/apis/client';
import type { Transaction } from '@/apis/client';
import { formatDueAt, isOverdue } from '@/shared/lib/datetime';
import returnImg from '/return-check.png';
import returnOkImg from '/return-ok.png';

const route = useRoute();
const router = useRouter();

const itemId = Number(route.params['itemId']);
const transactionId = String(route.params['transactionId']);

// GET /transactions/{id} が無いため、物品で絞り込んだ貸出履歴から探す
const loadTransaction = async (): Promise<Transaction | undefined> => {
  if (!Number.isInteger(itemId)) return undefined;
  try {
    const { data } = await getTransactions({ itemId });
    return data.find((t) => t.id === transactionId);
  } catch {
    return undefined;
  }
};

const loadItemName = async (): Promise<string | undefined> => {
  if (!Number.isInteger(itemId)) return undefined;
  try {
    const { data } = await getItemDetail({ itemId });
    return data.name;
  } catch {
    return undefined;
  }
};

const [transaction, itemName] = await Promise.all([
  loadTransaction(),
  loadItemName(),
]);

const ownerLabel = computed(() => {
  if (transaction === undefined) return '';
  const owner = transaction.ownerId ?? '所有者';
  return transaction.ownerKind === 'group' ? owner : `${owner} さん`;
});
const overdue = computed(() => isOverdue(transaction?.dueAt));

const returnMessage = ref<string | undefined>('');
const isSubmitting = ref(false);
const errorMessage = ref<string>();
const returned = ref(false);

const handleCancel = () => router.back();
const handleReturn = async () => {
  if (transaction === undefined) return;
  isSubmitting.value = true;
  errorMessage.value = undefined;
  try {
    await postReturn({
      transactionId,
      returnMessage: returnMessage.value || undefined,
    });
    returned.value = true;
  } catch (e) {
    const status = e instanceof postReturn.Error ? e.status : undefined;
    errorMessage.value =
      status === 403
        ? 'この貸出を返却する権限がありません'
        : status === 400
          ? 'この貸出はすでに返却済みか、返却できない状態です'
          : '返却に失敗しました。時間をおいて再度お試しください';
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div
    :class="[
      'box-border min-h-0 w-full flex-1',
      {
        'flex flex-col items-center justify-start gap-2 px-8 pt-20 pb-8':
          returned,
      },
    ]"
  >
    <template v-if="returned">
      <img
        :src="returnOkImg"
        alt=""
        aria-hidden="true"
        class="h-auto max-h-[60vh] w-auto max-w-full shrink self-center object-contain"
      />
      <p
        class="m-0 whitespace-nowrap text-2xl leading-[normal] font-bold text-black"
      >
        返却しました
      </p>
      <RouterLink
        :to="{ name: 'Dashboard' }"
        class="mt-4 text-[var(--color-primary)]"
      >
        ダッシュボードに戻る
      </RouterLink>
    </template>
    <template v-else-if="transaction === undefined">
      <div class="mx-auto mt-20 max-w-[1200px] px-4 text-center text-[1.2rem]">
        貸出情報が見つかりませんでした
      </div>
      <div class="my-10 flex justify-center">
        <ChipCard color="secondary" label="戻る" @click="handleCancel" />
      </div>
    </template>
    <template v-else-if="transaction.status === 'returned'">
      <div class="mx-auto mt-20 max-w-[1200px] px-4 text-center text-[1.2rem]">
        「<strong>{{ itemName ?? '物品' }}</strong
        >」はすでに返却済みです
      </div>
      <div class="my-10 flex justify-center">
        <ChipCard color="secondary" label="戻る" @click="handleCancel" />
      </div>
    </template>
    <template v-else>
      <div class="my-10 flex justify-center">
        <img :src="returnImg" alt="" class="h-auto max-w-[150px]" />
      </div>
      <div class="mx-auto mt-5 max-w-[1200px] px-4 text-center text-[1.2rem]">
        <strong>{{ ownerLabel }}</strong> に「<strong>{{
          itemName ?? '物品'
        }}</strong
        >」を返却しようとしています
      </div>
      <p
        v-if="transaction.dueAt"
        :class="[
          'mt-2 text-center',
          overdue
            ? 'font-bold text-[var(--color-error)]'
            : 'text-[var(--color-text-dimmed)]',
        ]"
      >
        返却期限: {{ formatDueAt(transaction.dueAt) }}
        <template v-if="overdue">（期限切れ）</template>
      </p>
      <div class="mx-auto mt-8 flex max-w-[480px] justify-center px-4">
        <TextInput
          v-model="returnMessage"
          placeholder="お礼のメッセージ（任意）"
          input-aria-label="返却メッセージ"
          full-width
        />
      </div>
      <p
        v-if="errorMessage"
        role="alert"
        class="mt-4 text-center text-[var(--color-error)]"
      >
        {{ errorMessage }}
      </p>
      <div class="my-10 flex justify-center gap-6">
        <ChipCard
          color="secondary"
          label="キャンセル"
          :disabled="isSubmitting"
          @click="handleCancel"
        />
        <ChipCard
          label="返却する"
          :loading="isSubmitting"
          @click="handleReturn"
        />
      </div>
    </template>
  </div>
</template>
