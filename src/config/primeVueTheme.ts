import Aura from '@primeuix/themes/aura';
import { definePreset, palette } from '@primeuix/themes';

export const booQPreset = definePreset(Aura, {
  semantic: {
    primary: palette('#5cb860'),
    colorScheme: {
      light: {
        primary: {
          color: '{primary.500}',
          inverseColor: '#ffffff',
        },
      },
    },
  },
});
