<script setup lang="ts">
import { computed, useId } from 'vue';
import TagInput from '@/features/item-tags/TagInput.vue';
import CheckboxField from '@/shared/components/CheckboxField.vue';
import ChipCard from '@/shared/components/ChipCard.vue';
import TextArea from '@/shared/components/TextArea.vue';
import TextInput from '@/shared/components/TextInput.vue';
import RegisterImage from './RegisterImage.vue';
import type { RegisterFormValues } from './types';

const props = defineProps<{
  disabled?: boolean;
  // booQ にすでにある物品を選んだとき。注意書きを出す。
  existing?: boolean;
  submitting?: boolean;
  submitError?: string;
}>();
const emit = defineEmits<{ submit: [] }>();

const values = defineModel<RegisterFormValues>({ required: true });

const nameId = useId();
const descriptionId = useId();
const tagsLabelId = useId();

const canSubmit = computed(
  () => !props.disabled && values.value.name.trim() !== '',
);

function addTag(tag: string) {
  values.value.tags = [...values.value.tags, tag];
}

function removeTag(tag: string) {
  values.value.tags = values.value.tags.filter((t) => t !== tag);
}

function submit() {
  if (canSubmit.value && !props.submitting) emit('submit');
}
</script>

<template>
  <form :class="$style.layout" @submit.prevent="submit">
    <fieldset :class="$style.fields" :disabled="disabled">
      <div :class="$style.field">
        <label :for="nameId" :class="$style.label">
          名前<span :class="$style.required" aria-hidden="true">*</span>
        </label>
        <TextInput
          :id="nameId"
          :model-value="values.name"
          full-width
          required
          placeholder="まちカドまぞく"
          @update:model-value="values.name = $event ?? ''"
        />
      </div>
      <div :class="$style.field">
        <label :for="descriptionId" :class="$style.label">説明文</label>
        <TextArea :id="descriptionId" v-model="values.description" />
      </div>
      <div :class="$style.field" role="group" :aria-labelledby="tagsLabelId">
        <span :id="tagsLabelId" :class="$style.label">タグ</span>
        <TagInput :tags="values.tags" @add="addTag" @remove="removeTag" />
      </div>
      <label :class="$style.checkbox">
        <span :class="$style.label">備品として登録する</span>
        <CheckboxField v-model="values.equipment" :disabled="disabled" />
      </label>
      <p v-if="existing && !disabled" :class="$style.note">
        booQ
        にすでにある物品です。名前などを変えると、この物品の情報も変わります。
      </p>
      <p v-if="submitError" :class="$style.error" role="alert">
        {{ submitError }}
      </p>
      <ChipCard
        type="submit"
        label="物品を登録"
        :class="$style.submit"
        :loading="submitting"
        :disabled="!canSubmit"
      />
    </fieldset>
    <RegisterImage
      v-model="values.image"
      :alt="values.name"
      :disabled="disabled"
    />
  </form>
</template>

<style module>
.layout {
  display: grid;
  grid-template-columns: minmax(0, 630px) minmax(0, 298px);
  justify-content: space-between;
  align-items: start;
  gap: 32px;
}

.fields {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 24px;
  margin: 0;
  padding: 0;
  border: 0;
}

.fields:disabled {
  opacity: 0.6;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-weight: 700;
}

.required {
  margin-left: 4px;
  color: var(--color-error);
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
}

.submit {
  width: 100%;
}

.note {
  margin: 0;
  color: var(--color-text-dimmed);
  font-size: 14px;
}

.error {
  margin: 0;
  color: var(--color-error);
  font-size: 14px;
}

@media (max-width: 800px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
