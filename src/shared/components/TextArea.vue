<script setup lang="ts">
import Textarea from 'primevue/textarea';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    id?: string;
    placeholder?: string;
    rows?: number;
  }>(),
  { rows: 3 },
);

const model = defineModel<string>({ default: '' });
</script>

<template>
  <Textarea
    v-bind="$attrs"
    :id="props.id"
    v-model="model"
    unstyled
    auto-resize
    :class="$style.textarea"
    :rows="props.rows"
    :placeholder="props.placeholder"
  />
</template>

<style module>
.textarea {
  display: block;
  width: 100%;
  min-height: 88px;
  padding: 8px 16px;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  color: var(--color-text);
  background: var(--color-background);
  font: inherit;
  font-size: 16px;
  font-weight: 500;
  line-height: normal;
  box-sizing: border-box;
  /*
   * PrimeVue のテーマが autoResize のときに付ける指定と同じ（unstyled なので自分で付ける）。
   * autoResize は高さを scrollHeight（枠線を含まない）にするので、そのままだと枠線の分だけはみ出してスクロールバーが出る。
   * また入力のたびに内容の高さへ戻すので、手で広げるつまみは出さない。
   */
  overflow: hidden;
  resize: none;
}

.textarea:focus {
  border-color: var(--color-primary);
  outline: none;
  box-shadow: 0 0 0 1px var(--color-primary);
}

.textarea::placeholder {
  color: var(--color-text-placeholder);
  opacity: 1;
}
</style>
