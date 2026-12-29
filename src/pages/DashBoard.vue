<template>
  <AppHeader />

  <div :class="$style.container">
    <p v-if="error" role="alert" :class="$style.message">
      貸出情報の取得に失敗しました。時間をおいて再読み込みしてください。
    </p>

    <template v-else>
      <div :class="$style.section">
        <h2 :class="$style.sectionTitle">借りている物品</h2>
        <div v-if="isLoading" :class="$style.scrollContainer">
          <Skeleton
            v-for="n in 3"
            :key="n"
            width="176px"
            height="300px"
            :class="$style.skeleton"
          />
        </div>
        <p v-else-if="borrowing.length === 0" :class="$style.message">
          借りている物品はありません
        </p>
        <div v-else :class="$style.scrollContainer">
          <DashboardItemCard
            v-for="entry in borrowing"
            :key="entry.transaction.id"
            :entry="entry"
            kind="borrowing"
            :now="now"
          >
            <template #actions>
              <RouterLink
                v-if="
                  entry.transaction.itemId !== undefined && entry.transaction.id
                "
                :to="{
                  name: 'return-check',
                  params: {
                    itemId: entry.transaction.itemId,
                    transactionId: entry.transaction.id,
                  },
                }"
                :class="$style.returnLink"
              >
                返却する
              </RouterLink>
            </template>
          </DashboardItemCard>
        </div>
      </div>

      <div :class="$style.section">
        <h2 :class="$style.sectionTitle">貸している物品</h2>
        <div v-if="isLoading" :class="$style.scrollContainer">
          <Skeleton
            v-for="n in 3"
            :key="n"
            width="176px"
            height="300px"
            :class="$style.skeleton"
          />
        </div>
        <p v-else-if="lending.length === 0" :class="$style.message">
          貸している物品はありません
        </p>
        <div v-else :class="$style.scrollContainer">
          <DashboardItemCard
            v-for="entry in lending"
            :key="entry.transaction.id"
            :entry="entry"
            kind="lending"
            :now="now"
          />
        </div>
      </div>
    </template>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import Skeleton from 'primevue/skeleton';
import AppHeader from '@/shared/components/AppHeader.vue';
import DashboardItemCard from '@/features/dashboard/DashboardItemCard.vue';
import { useDashboardTransactions } from '@/features/dashboard/useDashboardTransactions';
import { myUserId } from '@/shared/lib/me';

const { borrowing, lending, isLoading, error, load } =
  useDashboardTransactions(myUserId);

const now = ref(new Date());

onMounted(async () => {
  await load();
  now.value = new Date();
});
</script>

<style module>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

.section {
  margin: 20px 0;
  text-align: center;
}

.sectionTitle {
  margin-bottom: 16px;
  font-size: 1.5rem;
  text-align: left;
}

.scrollContainer {
  display: flex;
  overflow-x: auto;
  gap: 16px;
  padding: 16px 0;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.skeleton {
  flex: 0 0 auto;
}

.returnLink {
  display: inline-block;
  margin-top: 8px;
  padding: 4px 12px;
  border-radius: 4px;
  color: var(--color-text-on-primary);
  background: var(--color-primary);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
}

.returnLink:hover {
  color: var(--color-primary);
  background: var(--color-primary-hover);
}

.message {
  margin: 16px 0;
  color: var(--color-text-dimmed);
  text-align: left;
}
</style>
