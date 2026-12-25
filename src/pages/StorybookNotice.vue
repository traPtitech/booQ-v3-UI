<template>
  <main class="notice">
    <h1>コンポーネントのプレビュー</h1>
    <p>プレビューは Storybook に移動しました。</p>
    <p>
      <code>pnpm storybook</code> を実行し、表示された URL を開いてください。
    </p>
  </main>
</template>

<style scoped>
.notice {
  max-width: 40rem;
  margin: 4rem auto;
  padding: 0 1.5rem;
  text-align: left;
}

h1 {
  font-size: 1.5rem;
}

code {
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  background: var(--color-secondary-container);
}
</style>
