<script setup lang="ts">
import { Icon } from '@iconify/vue';
import { computed, onBeforeUnmount, ref } from 'vue';
import RegisterForm from '@/features/register/RegisterForm.vue';
import { mockRegister } from '@/features/register/mockRegister';
import type { RegisterMethod } from '@/features/register/types';
import { emptyForm } from '@/features/register/types';
import AppHeader from '@/shared/components/AppHeader.vue';
import AppNotification from '@/shared/components/AppNotification.vue';
import RadioCard from '@/shared/components/RadioCard.vue';

const methods: { value: RegisterMethod; title: string; content: string }[] = [
  {
    value: 'search',
    title: '本の名前から登録',
    content: '本の名前で検索して登録',
  },
  {
    value: 'barcode',
    title: 'バーコードから登録',
    content: 'カメラでバーコードを読み取って登録',
  },
  {
    value: 'manual',
    title: '手動で登録',
    content: '名前などを手動で入力して登録',
  },
];

const method = ref<RegisterMethod>('search');
const form = ref(emptyForm());
const found = ref(false);
const formDisabled = computed(() => method.value !== 'manual' && !found.value);

const submitting = ref(false);
const submitError = ref('');
const notification = ref('');
let controller: AbortController | undefined;
onBeforeUnmount(() => controller?.abort());

function changeMethod(value: string | undefined) {
  if (!value || value === method.value) return;
  method.value = value as RegisterMethod;
  found.value = false;
  form.value = emptyForm();
  submitError.value = '';
}

async function submit() {
  controller?.abort();
  controller = new AbortController();
  submitting.value = true;
  submitError.value = '';
  try {
    const registered = await mockRegister(form.value, controller.signal);
    notification.value = `「${registered.name}」を登録しました`;
    form.value = emptyForm();
    found.value = false;
  } catch {
    if (controller.signal.aborted) return;
    submitError.value = '登録できませんでした。もう一度お試しください。';
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <AppHeader />
  <Transition
    appear
    :enter-active-class="$style.notificationEnter"
    :leave-active-class="$style.notificationLeave"
    :enter-from-class="$style.notificationHidden"
    :leave-to-class="$style.notificationHidden"
  >
    <AppNotification
      v-if="notification"
      :message="notification"
      @dismiss="notification = ''"
    />
  </Transition>
  <main :class="$style.layout">
    <h1 :class="$style.visuallyHidden">物品の登録</h1>
    <div :class="$style.methods" role="radiogroup" aria-label="登録のしかた">
      <RadioCard
        v-for="m in methods"
        :key="m.value"
        :model-value="method"
        name="register-method"
        :value="m.value"
        :title="m.title"
        :content="m.content"
        @update:model-value="changeMethod"
      />
    </div>
    <template v-if="method !== 'manual'">
      <div :class="$style.pending">
        {{
          method === 'search'
            ? '本の検索は準備中です'
            : 'バーコードの読み取りは準備中です'
        }}
      </div>
      <Icon icon="mdi:chevron-double-down" :class="$style.arrow" />
    </template>
    <RegisterForm
      v-model="form"
      :disabled="formDisabled"
      :submitting="submitting"
      :submit-error="submitError"
      @submit="submit"
    />
  </main>
</template>

<style module>
.layout {
  display: flex;
  flex-direction: column;
  gap: 32px;
  width: min(960px, calc(100% - 64px));
  margin: 32px auto;
  text-align: left;
}

.methods {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.pending {
  display: flex;
  min-height: 160px;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  color: var(--color-text-dimmed);
  background: var(--color-secondary-container);
  font-weight: 700;
}

.arrow {
  width: 64px;
  height: 64px;
  align-self: center;
  color: var(--color-text-dimmed);
}

.visuallyHidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.notificationEnter,
.notificationLeave {
  transition:
    translate 250ms ease-out,
    opacity 250ms ease-out;
}

.notificationHidden {
  translate: 0 calc(-100% - 56px);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .notificationEnter,
  .notificationLeave {
    transition: none;
  }
}

@media (max-width: 800px) {
  .layout {
    width: calc(100% - 32px);
    margin-block: 24px;
  }

  .methods {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
