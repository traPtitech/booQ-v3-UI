<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import AppDialog from '@/shared/components/AppDialog.vue';
import ChipButton from '@/shared/components/ChipButton.vue';
import ChipCard from '@/shared/components/ChipCard.vue';
import TextInput from '@/shared/components/TextInput.vue';

// 送信は呼び出し側で行う（詳細画面は操作ごと、登録画面はフォーム送信時）。
const props = defineProps<{ tags: readonly string[] }>();
const emit = defineEmits<{ add: [tag: string]; remove: [tag: string] }>();

const dialogVisible = ref(false);
const draft = ref<string | undefined>('');
const inputId = useId();
const name = computed(() => draft.value?.trim() ?? '');
const duplicated = computed(() => props.tags.includes(name.value));

function openDialog() {
  draft.value = '';
  dialogVisible.value = true;
}

function focusInput() {
  document.getElementById(inputId)?.focus();
}

function add() {
  if (!name.value || duplicated.value) return;
  emit('add', name.value);
  dialogVisible.value = false;
}
</script>

<template>
  <div :class="$style.tags">
    <ChipButton
      v-for="tag in tags"
      :key="tag"
      :label="tag"
      type="show-close"
      @close="emit('remove', tag)"
    />
    <ChipButton label="タグを追加" type="new" @action="openDialog" />
  </div>
  <AppDialog v-model:visible="dialogVisible" @show="focusInput">
    <template #title>タグを追加</template>
    <form :class="$style.form" @submit.prevent="add">
      <div :class="$style.field">
        <label :for="inputId">タグの名前</label>
        <TextInput
          :id="inputId"
          v-model="draft"
          full-width
          placeholder="漫画"
        />
        <p v-if="duplicated" :class="$style.error" role="alert">
          「{{ name }}」はすでに付いています
        </p>
      </div>
      <div :class="$style.actions">
        <ChipCard
          label="キャンセル"
          color="secondary"
          @click="dialogVisible = false"
        />
        <ChipCard type="submit" label="追加" :disabled="!name || duplicated" />
      </div>
    </form>
  </AppDialog>
</template>

<style module>
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.form {
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.field label {
  font-weight: 700;
}
.error {
  margin: 0;
  color: var(--color-error);
  font-size: 14px;
}
.actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
}
</style>
