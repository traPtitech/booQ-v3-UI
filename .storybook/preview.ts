import type { Preview } from '@storybook/vue3-vite';
import { setup } from '@storybook/vue3-vite';
import PrimeVue from 'primevue/config';
import { primeVueLocaleJa } from '../src/config/primeVueLocaleJa';
import { booQPreset } from '../src/config/primeVueTheme';
import '../src/styles/tailwind.css';

setup((app) => {
  app.use(PrimeVue, {
    locale: primeVueLocaleJa,
    theme: {
      preset: booQPreset,
      options: { prefix: 'p', darkModeSelector: false },
    },
  });
});

const preview: Preview = {
  parameters: {
    layout: 'centered',
  },
};

export default preview;
