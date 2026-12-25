import { createApp } from 'vue';
import { createPinia } from 'pinia';
import PrimeVue from 'primevue/config';
import { primeVueLocaleJa } from './config/primeVueLocaleJa';
import { booQPreset } from './config/primeVueTheme';
import router from './router';
import App from './App.vue';

import './styles/tailwind.css';

const app = createApp(App);

app.use(PrimeVue, {
  locale: primeVueLocaleJa,
  theme: {
    preset: booQPreset,
    options: {
      prefix: 'p',
      darkModeSelector: false,
    },
  },
});

app.use(router);
app.use(createPinia());
app.mount('#app');
