import type { Meta, StoryObj } from '@storybook/vue3-vite';
import IconAvatar from './IconAvatar.vue';

const meta = {
  title: 'Components/IconAvatar',
  component: IconAvatar,
  args: { name: 'o_ER4', pixel: 32 },
} satisfies Meta<typeof IconAvatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Small: Story = {};
export const Medium: Story = { args: { pixel: 36 } };
export const Large: Story = { args: { pixel: 64 } };
