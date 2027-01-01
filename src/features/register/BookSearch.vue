<script setup lang="ts">
import { Icon } from '@iconify/vue';
import { onBeforeUnmount, ref, useId, watch } from 'vue';
import logoUrl from '@/assets/img/logo.svg';
import TextInput from '@/shared/components/TextInput.vue';
import type { BookCandidate } from './bookSearch';
import { BookSearchError, searchBooks } from './bookSearch';
import { toIsbn13 } from './isbn';

const DEBOUNCE_MS = 400;

const emit = defineEmits<{ select: [book: BookCandidate] }>();
const selectedId = defineModel<string | null>('selectedId', {
  default: null,
});

const inputId = useId();
const query = ref<string | undefined>('');
const results = ref<BookCandidate[]>([]);
const status = ref<'idle' | 'loading' | 'done' | 'error'>('idle');
const errorMessage = ref('');
// 名前なら booQ 内、ISBN なら外部を探すので、見つからなかったときの案内を変える。
const searchedIsbn = ref(false);
// 書影の読み込みに失敗した本。代わりにロゴを出す。
const brokenCovers = ref(new Set<string>());

let timer: ReturnType<typeof setTimeout> | undefined;
let controller: AbortController | undefined;

watch(query, (value) => {
  clearTimeout(timer);
  controller?.abort();
  const q = value?.trim() ?? '';
  if (!q) {
    results.value = [];
    status.value = 'idle';
    return;
  }
  timer = setTimeout(() => search(q), DEBOUNCE_MS);
});

onBeforeUnmount(() => {
  clearTimeout(timer);
  controller?.abort();
});

async function search(q: string) {
  controller = new AbortController();
  const { signal } = controller;
  status.value = 'loading';
  searchedIsbn.value = toIsbn13(q) !== null;
  try {
    const found = await searchBooks(q, signal);
    // 中止しても、先に答えた側の結果が返ることがある。
    if (signal.aborted) return;
    results.value = found;
    status.value = 'done';
  } catch (e) {
    if (signal.aborted) return;
    results.value = [];
    status.value = 'error';
    errorMessage.value =
      e instanceof BookSearchError
        ? e.message
        : '検索できませんでした。通信を確認してください';
  }
}

function select(book: BookCandidate) {
  selectedId.value = book.id;
  emit('select', book);
}
</script>

<template>
  <section :class="$style.search">
    <label :for="inputId" :class="$style.label">
      物品の名前か ISBN を入力してください
    </label>
    <TextInput
      :id="inputId"
      v-model="query"
      full-width
      placeholder="まちカドまぞく"
    />
    <p v-if="status === 'loading'" :class="$style.status" role="status">
      検索しています…
    </p>
    <p
      v-else-if="status === 'done' && results.length === 0"
      :class="$style.status"
      role="status"
    >
      {{
        searchedIsbn
          ? '見つかりませんでした。手動で登録してください'
          : 'booQ にはまだありません。ISBN で探すか、手動で登録してください'
      }}
    </p>
    <p v-else-if="status === 'error'" :class="$style.error" role="alert">
      {{ errorMessage }}
    </p>
    <ul v-if="results.length > 0" :class="$style.results">
      <li v-for="book in results" :key="book.id">
        <button
          type="button"
          :class="[$style.book, { [$style.selected]: book.id === selectedId }]"
          :aria-pressed="book.id === selectedId"
          @click="select(book)"
        >
          <span :class="$style.coverBox">
            <img
              v-if="book.imgUrl && !brokenCovers.has(book.id)"
              :src="book.imgUrl"
              alt=""
              :class="$style.cover"
              loading="lazy"
              @error="brokenCovers.add(book.id)"
            />
            <img v-else :src="logoUrl" alt="" :class="$style.noCover" />
            <Icon
              v-if="book.id === selectedId"
              icon="mdi:check-bold"
              :class="$style.check"
            />
          </span>
          <span :class="$style.title">{{ book.title }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<style module>
.search {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-weight: 700;
}

.status,
.error {
  margin: 0;
  font-size: 14px;
}

.status {
  color: var(--color-text-dimmed);
}

.error {
  color: var(--color-error);
}

.results {
  display: flex;
  gap: 16px;
  margin: 16px 0 0;
  padding: 0 0 8px;
  overflow-x: auto;
  list-style: none;
}

.book {
  display: flex;
  width: 128px;
  flex-direction: column;
  gap: 8px;
  padding: 0;
  border: 0;
  color: var(--color-text);
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.book:focus-visible {
  border-radius: 4px;
  outline: 2px solid var(--color-primary);
  outline-offset: 4px;
}

.coverBox {
  position: relative;
  display: flex;
  width: 128px;
  height: 182px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 4px;
  background: var(--color-secondary-container);
}

.cover {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.noCover {
  width: 25px;
  height: 32px;
  filter: grayscale(1) brightness(0.4);
}

.title {
  display: -webkit-box;
  overflow: hidden;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
}

.selected .cover,
.selected .noCover,
.selected .title {
  opacity: 0.4;
}

.check {
  position: absolute;
  width: 56px;
  height: 56px;
  color: var(--color-primary);
}
</style>
