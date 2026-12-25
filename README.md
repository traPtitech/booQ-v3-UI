# booQ-UI

![main](https://github.com/traPtitech/booQ-UI/workflows/main/badge.svg)

booQ Frontend

## Developer Quick Start

Prerequisite: Node.js (recommended v20)

1. Uninstall yarn or pnpm for corepack (if installed), and install corepack

You can skip this step if you have already installed corepack.

```shell
npm uninstall -g yarn pnpm
npm install -g corepack
```

2. Install necessary packages

```shell
pnpm install
```

### Available Commands

#### Dev Mode (hot reload)

```shell
pnpm dev
```

#### Build

```shell
pnpm build
```

#### Component previews and tests

The component previews previously at `/playground` are now Storybook stories.

```shell
pnpm storybook
```

Open the URL printed by Storybook (normally `http://localhost:6006`). Stories for the shared components are in
`src/shared/components/*.stories.ts`. Each story is also a browser render test;
stories with a `play` function test interactions.

To run the tests locally, install Chromium once and then run:

```shell
pnpm exec playwright install chromium
pnpm test-storybook
```

To verify the standalone preview build, run `pnpm build-storybook`.
