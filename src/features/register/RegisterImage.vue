<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import logoUrl from '@/assets/img/logo.svg';
import { toJpeg } from '@/shared/lib/toJpeg';
import type { FormImage } from './types';

// POST /files は 3MB までの JPEG・PNG しか受け付けない。
// HEIC や大きな写真も選べるように、送る前に縮小して JPEG にする。
const MAX_BYTES = 3 * 1024 * 1024;

defineProps<{
  disabled?: boolean;
  alt: string;
}>();

const image = defineModel<FormImage>({ required: true });
const error = ref('');
const converting = ref(false);
let latest = 0;
const previewUrl = ref('');

watch(
  () => (image.value?.kind === 'file' ? image.value.file : null),
  (file) => {
    if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = file ? URL.createObjectURL(file) : '';
  },
  { immediate: true },
);
onBeforeUnmount(() => {
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value);
});

const src = computed(() =>
  image.value?.kind === 'url' ? image.value.url : previewUrl.value,
);

async function onChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const selected = input.files?.[0];
  input.value = '';
  if (!selected) return;
  const current = ++latest;
  error.value = '';
  converting.value = true;
  try {
    const converted = await toJpeg(selected, { maxBytes: MAX_BYTES });
    if (current === latest) image.value = { kind: 'file', file: converted };
  } catch {
    if (current === latest) error.value = 'この画像は読み込めませんでした';
  } finally {
    if (current === latest) converting.value = false;
  }
}
</script>

<template>
  <div :class="$style.wrapper">
    <label
      :class="[$style.panel, { [$style.disabled]: disabled }]"
      :aria-busy="converting"
    >
      <input
        type="file"
        accept="image/*"
        :disabled="disabled || converting"
        :class="$style.input"
        @change="onChange"
      />
      <img v-if="src" :src="src" :alt="alt" :class="$style.image" />
      <span v-else :class="$style.placeholder">
        <img :src="logoUrl" alt="" :class="$style.logo" />
        {{ converting ? '画像を読み込み中…' : '画像を追加' }}
      </span>
      <span v-if="src && !disabled" :class="$style.change">画像を変更</span>
    </label>
    <p v-if="error" :class="$style.error" role="alert">{{ error }}</p>
  </div>
</template>

<style module>
.wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.panel {
  position: relative;
  display: flex;
  min-height: 423px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 4px;
  background: var(--color-secondary-container);
  cursor: pointer;
}

.panel:focus-within {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.input {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: var(--color-text);
  font-weight: 700;
}

.logo {
  width: 25px;
  height: 32px;
  filter: grayscale(1) brightness(0.4);
}

.change {
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 4px 8px;
  border-radius: 4px;
  color: var(--color-text-white);
  background: rgb(0 0 0 / 60%);
  font-size: 14px;
}

.error {
  margin: 0;
  color: var(--color-error);
  font-size: 14px;
}
</style>
