import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { RedoIcon } from '../homeIcons'
import { CtaButton } from './CtaButton'

const meta = {
  title: 'V2/Components/CtaButton V2',
  component: CtaButton,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: `The V2 main button (Figma \`ctaButton V2\`), in Greed Condensed Heavy. An opaque fill or text only, never translucent. Press and tab to it to see Pressed and Focus.` } } },
  decorators: [(Story) => <div style={{ width: 358, maxWidth: '100%' }}><Story /></div>],
  args: { children: 'Start learning' },
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof CtaButton>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Win: Story = { args: { tone: 'win', children: 'Continue' } }
export const Quiet: Story = { args: { tone: 'quiet', children: 'I can’t talk right now' } }
export const QuietWithIcon: Story = { args: { tone: 'quiet', children: 'Redo', icon: <RedoIcon /> } }
export const Disabled: Story = { args: { disabled: true, children: 'Submit' } }
