import type { StorybookConfig } from '@storybook/vue3-vite';

const config: StorybookConfig = {
  stories: ['../src/shared/components/**/*.stories.ts'],
  addons: ['@storybook/addon-vitest'],
  framework: {
    name: '@storybook/vue3-vite',
    options: { docgen: 'vue-component-meta' },
  },
  viteFinal: (config) => {
    // The app's login redirect must not intercept Storybook preview assets.
    config.plugins = config.plugins?.filter(
      (plugin) =>
        !(
          plugin &&
          typeof plugin === 'object' &&
          'name' in plugin &&
          plugin.name === 'traPTokenPlugin'
        ),
    );
    return config;
  },
};

export default config;
