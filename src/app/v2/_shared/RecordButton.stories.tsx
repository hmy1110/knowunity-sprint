import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import type { CSSProperties } from 'react'
import { RecordButton } from './RecordButton'

const meta = {
  title: 'V2/Components/RecordButton V2',
  component: RecordButton,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: `The 112px round button in Session (Figma \`recordButton V2\`). It never moves between states. While recording, the halo follows the voice through \`--level\` (0-1), which the screen sets; here it is held at 0.4.` } } },
  decorators: [(Story) => <div style={{ '--level': 0.4, display: 'grid', placeItems: 'center', height: 240 } as CSSProperties}><Story /></div>],
} satisfies Meta<typeof RecordButton>

export default meta
type Story = StoryObj<typeof meta>

export const Mic: Story = { args: { look: 'mic', label: 'Tap to speak' } }
export const Stop: Story = { args: { look: 'stop', label: 'Tap to stop' } }
export const Send: Story = { args: { look: 'send', label: 'Send' } }
export const Busy: Story = { args: { look: 'busy' } }
