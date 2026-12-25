import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import RadioCard from './RadioCard.vue';

const meta = {
  title: 'Components/RadioCard',
  component: RadioCard,
  args: {
    title: 'Standard',
    content: '通常の情報量で表示する基本の選択肢です。',
    name: 'storybook-plan',
    value: 'standard',
  },
} satisfies Meta<typeof RadioCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};
export const Selected: Story = {
  args: { modelValue: 'standard' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('radio')).toBeChecked();
  },
};
export const Interactive: Story = {
  play: async ({ canvasElement }) => {
    const radio = within(canvasElement).getByRole('radio');
    await userEvent.click(radio);
    await expect(radio).toBeChecked();
  },
};
