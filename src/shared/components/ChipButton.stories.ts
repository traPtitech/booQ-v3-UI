import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within, fn } from 'storybook/test';
import ChipButton from './ChipButton.vue';

const meta = {
  title: 'Components/ChipButton',
  component: ChipButton,
  args: {
    label: 'チップ',
    type: 'default',
    colorType: 'primary',
    onAction: fn(),
    onClose: fn(),
  },
  argTypes: {
    type: { control: 'select', options: ['default', 'show-close', 'new'] },
    colorType: {
      control: 'select',
      options: ['primary', 'secondary', 'error'],
    },
  },
} satisfies Meta<typeof ChipButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Closable: Story = {
  args: { type: 'show-close' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'チップを削除' }));
    await expect(args.onClose).toHaveBeenCalledOnce();
  },
};
export const New: Story = { args: { label: 'チップを追加', type: 'new' } };
export const Secondary: Story = { args: { colorType: 'secondary' } };
export const Error: Story = { args: { colorType: 'error' } };
