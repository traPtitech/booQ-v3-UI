<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { Detector } from '@/shared/lib/barcodeDetector';
import { createDetector } from '@/shared/lib/barcodeDetector';
import ChipCard from '@/shared/components/ChipCard.vue';
import type { BookCandidate } from './bookSearch';
import { BookSearchError, findByIsbn } from './bookSearch';
import { toIsbn13 } from './isbn';

const SCAN_INTERVAL_MS = 200;

const emit = defineEmits<{ select: [book: BookCandidate] }>();
const selectedId = defineModel<string | null>('selectedId', {
  default: null,
});

type State =
  | 'starting'
  | 'scanning'
  | 'looking-up'
  | 'found'
  | 'not-found'
  | 'error';

const state = ref<State>('starting');
const isbn = ref('');
const errorMessage = ref('');
const video = ref<HTMLVideoElement | null>(null);

let detector: Detector | undefined;
let stream: MediaStream | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let controller: AbortController | undefined;
let disposed = false;

onMounted(start);
onBeforeUnmount(() => {
  disposed = true;
  stopCamera();
  controller?.abort();
});

async function start() {
  state.value = 'starting';
  let camera: Promise<MediaStream> | undefined;
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('この環境ではカメラを使えません');
    }
    camera = navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    });
    const [d, s] = await Promise.all([detector ?? prepareDetector(), camera]);
    detector = d;
    stream = s;
    // 起動を待つ間に画面を離れていたら、カメラをすぐ止める。
    if (disposed || !video.value) {
      stopCamera();
      return;
    }
    video.value.srcObject = s;
    await video.value.play();
    state.value = 'scanning';
    scan();
  } catch (e) {
    stopCamera();
    // 読み取りの準備だけ先に失敗したときは、後から許可されたカメラも止める。
    camera?.then(stopTracks, () => {});
    if (disposed) return;
    state.value = 'error';
    errorMessage.value = cameraErrorMessage(e);
  }
}

async function prepareDetector() {
  try {
    return await createDetector(['ean_13']);
  } catch {
    throw new Error(
      'バーコードの読み取りを準備できませんでした。通信を確認してください',
    );
  }
}

function scan() {
  timer = setTimeout(async () => {
    if (state.value !== 'scanning' || !detector || !video.value) return;
    try {
      const codes = await detector.detect(video.value);
      // 本の裏には ISBN（978・979 から始まる）と価格などのバーコードが並ぶので、ISBN だけを拾う。
      const found = codes
        .map((c) => toIsbn13(c.rawValue))
        .find((c): c is string => c !== null);
      if (found) {
        lookUp(found);
        return;
      }
    } catch {
      // 1フレームの失敗は無視して読み取りを続ける。
    }
    scan();
  }, SCAN_INTERVAL_MS);
}

async function lookUp(code: string) {
  stopCamera();
  isbn.value = code;
  state.value = 'looking-up';
  controller = new AbortController();
  const { signal } = controller;
  try {
    const book = await findByIsbn(code, signal);
    if (!book) {
      state.value = 'not-found';
      return;
    }
    selectedId.value = book.id;
    emit('select', book);
    state.value = 'found';
  } catch (e) {
    if (signal.aborted) return;
    state.value = 'error';
    errorMessage.value =
      e instanceof BookSearchError
        ? e.message
        : '本を探せませんでした。通信を確認してください';
  }
}

function stopCamera() {
  clearTimeout(timer);
  if (stream) stopTracks(stream);
  stream = undefined;
  if (video.value) video.value.srcObject = null;
}

function stopTracks(s: MediaStream) {
  s.getTracks().forEach((t) => t.stop());
}

function cameraErrorMessage(e: unknown) {
  const name = e instanceof DOMException ? e.name : '';
  if (name === 'NotAllowedError') {
    return 'カメラの使用が許可されていません。ブラウザの設定で許可してください';
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'カメラが見つかりません';
  }
  if (name === 'NotReadableError') {
    return 'カメラを使えません。ほかのアプリが使っていないか確認してください';
  }
  return e instanceof Error && !(e instanceof DOMException)
    ? e.message
    : '読み取りを始められませんでした';
}
</script>

<template>
  <section :class="$style.scanner">
    <div
      v-show="state === 'starting' || state === 'scanning'"
      :class="$style.camera"
    >
      <video
        ref="video"
        :class="$style.video"
        muted
        playsinline
        aria-label="カメラの映像"
      />
      <div :class="$style.guide" aria-hidden="true" />
    </div>
    <div :class="$style.footer">
      <p
        :class="state === 'error' ? $style.error : $style.status"
        :role="state === 'error' ? 'alert' : 'status'"
      >
        <template v-if="state === 'starting'">カメラを起動しています…</template>
        <template v-else-if="state === 'scanning'">
          本の裏の ISBN のバーコード（978 か 979
          から始まるもの）を枠に映してください
        </template>
        <template v-else-if="state === 'looking-up'">
          ISBN {{ isbn }} の本を探しています…
        </template>
        <template v-else-if="state === 'found'">
          ISBN {{ isbn }} の本を読み取りました
        </template>
        <template v-else-if="state === 'not-found'">
          ISBN {{ isbn }}
          の本は見つかりませんでした。手動で登録することもできます
        </template>
        <template v-else>{{ errorMessage }}</template>
      </p>
      <ChipCard
        v-if="state !== 'starting' && state !== 'scanning'"
        label="もう一度読み取る"
        color="secondary"
        :disabled="state === 'looking-up'"
        @click="start"
      />
    </div>
  </section>
</template>

<style module>
.scanner {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.camera {
  position: relative;
  height: 240px;
  overflow: hidden;
  border-radius: 4px;
  background: var(--color-secondary-container);
}

.video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.guide {
  position: absolute;
  inset: 50% auto auto 50%;
  width: min(320px, 80%);
  height: 120px;
  border: 2px solid var(--color-primary);
  border-radius: 4px;
  transform: translate(-50%, -50%);
}

.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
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
</style>
