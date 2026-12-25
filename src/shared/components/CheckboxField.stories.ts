import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import CheckboxField from './CheckboxField.vue';

const meta = {
  title: 'Components/CheckboxField',
  component: CheckboxField,
  args: { modelValue: false, ariaLabel: 'チェック項目' },
} satisfies Meta<typeof CheckboxField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {
  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox', {
      name: 'チェック項目',
    });
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
  },
};
export const Checked: Story = { args: { modelValue: true } };
export const Disabled: Story = { args: { modelValue: true, disabled: true } };
export const WithLabel: Story = {
  render: (args) => ({
    components: { CheckboxField },
    setup: () => ({ args }),
    template: '<CheckboxField v-bind="args">チェック項目</CheckboxField>',
  }),
};
