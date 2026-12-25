import type { Meta, StoryObj } from '@storybook/vue3-vite';
import DateTimePicker from './DateTimePicker.vue';

const meta = {
  title: 'Components/DateTimePicker',
  component: DateTimePicker,
  args: {
    modelValue: new Date(2026, 7, 16, 18, 30),
    inputAriaLabel: '日時を選択',
    fullWidth: true,
  },
  parameters: { layout: 'padded' },
} satisfies Meta<typeof DateTimePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const DateAndTime: Story = {};
export const DateOnly: Story = {
  args: {
    showTime: false,
    modelValue: new Date(2026, 7, 22),
    inputAriaLabel: '日付を選択',
  },
};
export const Disabled: Story = { args: { disabled: true } };
