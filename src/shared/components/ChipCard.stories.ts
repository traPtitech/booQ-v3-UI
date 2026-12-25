import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within, fn } from 'storybook/test';
import ChipCard from './ChipCard.vue';

const meta = {
  title: 'Components/ChipCard',
  component: ChipCard,
  args: { label: 'ボタン', color: 'primary', onClick: fn() },
  argTypes: {
    color: { control: 'select', options: ['primary', 'secondary', 'error'] },
  },
} satisfies Meta<typeof ChipCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'ボタン' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};
export const Secondary: Story = { args: { color: 'secondary' } };
export const Error: Story = { args: { color: 'error' } };
