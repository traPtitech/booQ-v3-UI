<script setup lang="ts">
import { Icon, loadIcon } from '@iconify/vue';
import type { CSSProperties } from 'vue';
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { DetectedCode, Detector } from '@/shared/lib/barcodeDetector';
import { createDetector } from '@/shared/lib/barcodeDetector';
import ChipCard from '@/shared/components/ChipCard.vue';
import type { BookCandidate } from './bookSearch';
import { BookSearchError, findByIsbn } from './bookSearch';
import { toIsbn13 } from './isbn';

const SCAN_INTERVAL_MS = 200;
// 読み取れたことが分かるよう、読み取った映像とチェックを最低でもこの時間は見せる。
const SUCCESS_MS = 800;
const GUIDE_PADDING = 6;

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
const frame = ref<HTMLCanvasElement | null>(null);
const guideStyle = ref<CSSProperties>();

let detector: Detector | undefined;
let stream: MediaStream | undefined;
let timer: ReturnType<typeof setTimeout> | undefined;
let controller: AbortController | undefined;
let disposed = false;

onMounted(() => {
  // アイコンは使うときにネットから取ってくるので、成功の表示に間に合うよう先に読み込む。
  loadIcon('mdi:check-circle').catch(() => {});
  start();
});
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
    if (state.value !== 'scanning' || !detector) return;
    if (!video.value || !frame.value) return;
    try {
      captureFrame(video.value, frame.value);
      const codes = await detector.detect(frame.value);
      if (disposed || !video.value) return;
      const picked = pickIsbn(codes, video.value);
      if (picked) {
        snapGuide(picked, video.value);
        lookUp(picked.code);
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
    const [book] = await Promise.all([
      findByIsbn(code, signal),
      new Promise((resolve) => setTimeout(resolve, SUCCESS_MS)),
    ]);
    if (signal.aborted) return;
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

// 今の映像を1コマ写す。読み取りに使い、カメラを止めたあともそのまま見せる。
function captureFrame(source: HTMLVideoElement, target: HTMLCanvasElement) {
  target.width = source.videoWidth;
  target.height = source.videoHeight;
  target.getContext('2d')?.drawImage(source, 0, 0);
}

// 画面に見えている ISBN のうち、中心にいちばん近いものを選ぶ。
// 本の裏には ISBN（978・979 から始まる）と価格などのバーコードが並ぶので、ISBN だけを拾う。
function pickIsbn(codes: DetectedCode[], source: HTMLVideoElement) {
  const { clientWidth, clientHeight, videoWidth, videoHeight } = source;
  // 映像は object-fit: cover で出しているので、はみ出した分だけ画面の外にある。
  const scale = Math.max(clientWidth / videoWidth, clientHeight / videoHeight);
  return codes
    .flatMap(({ rawValue, boundingBox: b }) => {
      const code = toIsbn13(rawValue);
      if (!code) return [];
      // 表示の中心を原点にした位置。
      const x = (b.x + b.width / 2 - videoWidth / 2) * scale;
      const y = (b.y + b.height / 2 - videoHeight / 2) * scale;
      if (Math.abs(x) > clientWidth / 2 || Math.abs(y) > clientHeight / 2) {
        return [];
      }
      return [{ code, x, y, width: b.width * scale, height: b.height * scale }];
    })
    .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0];
}

type PickedIsbn = NonNullable<ReturnType<typeof pickIsbn>>;

// 枠を読み取ったバーコードの位置と大きさに合わせる。画面からはみ出さないようにする。
function snapGuide(picked: PickedIsbn, source: HTMLVideoElement) {
  const { clientWidth, clientHeight } = source;
  const width = Math.min(picked.width + GUIDE_PADDING * 2, clientWidth);
  const height = Math.min(picked.height + GUIDE_PADDING * 2, clientHeight);
  const clamp = (v: number, max: number) => Math.min(Math.max(v, -max), max);
  const x = clamp(picked.x, (clientWidth - width) / 2);
  const y = clamp(picked.y, (clientHeight - height) / 2);
  guideStyle.value = {
    left: `calc(50% + ${x}px)`,
    top: `calc(50% + ${y}px)`,
    width: `${width}px`,
    height: `${height}px`,
  };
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
      v-show="
        state === 'starting' || state === 'scanning' || state === 'looking-up'
      "
      :class="$style.camera"
    >
      <video
        ref="video"
        :class="$style.video"
        muted
        playsinline
        aria-label="カメラの映像"
      />
      <canvas
        v-show="state === 'looking-up'"
        ref="frame"
        :class="$style.frame"
        aria-hidden="true"
      />
      <div
        :class="[$style.guide, state === 'looking-up' && $style.success]"
        :style="state === 'looking-up' ? guideStyle : undefined"
        aria-hidden="true"
      />
      <Icon
        v-if="state === 'looking-up'"
        icon="mdi:check-circle"
        :class="$style.check"
      />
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
          ISBN {{ isbn }} を読み取りました。本を探しています…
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

.frame {
  position: absolute;
  inset: 0;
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

.success {
  transition: 250ms ease-out;
  transition-property: top, left, width, height;
}

.check {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  color: var(--color-primary);
  background: #fff;
  animation: pop 300ms 150ms ease-out backwards;
}

@keyframes pop {
  from {
    scale: 0.4;
    opacity: 0;
  }

  70% {
    scale: 1.15;
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .success {
    transition: none;
  }

  .check {
    animation: none;
  }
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
