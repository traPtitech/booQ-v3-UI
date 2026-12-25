import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import TextInput from './TextInput.vue';
import IconClose from './IconClose.vue';

const meta = {
  title: 'Components/TextInput',
  component: TextInput,
  args: { placeholder: 'テキストを入力', inputAriaLabel: 'テキスト入力' },
} satisfies Meta<typeof TextInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', {
      name: 'テキスト入力',
    });
    await userEvent.type(input, 'booQ');
    await expect(input).toHaveValue('booQ');
  },
};
export const WithSlots: Story = {
  render: (args) => ({
    components: { TextInput, IconClose },
    setup: () => ({ args }),
    template:
      '<TextInput v-bind="args"><template #left><span>Aa</span></template><template #right><IconClose /></template></TextInput>',
  }),
};
