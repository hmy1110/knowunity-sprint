import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import type { CSSProperties } from 'react'
import { KnowiePeek } from './KnowiePeek'

const meta = {
  title: 'V2/Components/Knowie V2',
  component: KnowiePeek,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: `Knowie looking over the card below it. Six poses, five movements, two sizes. No glow behind it. \`listen\` follows \`--level\` (0-1), held at 0.4 here.` } } },
  decorators: [
    (Story) => (
      <div style={{ '--level': 0.4, display: 'flex', flexDirection: 'column', alignItems: 'center', width: 358, maxWidth: '100%', paddingTop: 48 } as CSSProperties}>
        <Story />
        <div style={{ position: 'relative', width: '100%', height: 144, borderRadius: 'var(--size-radius-800)', background: 'var(--semantic-color-background-surface)' }} />
      </div>
    ),
  ],
} satisfies Meta<typeof KnowiePeek>

export default meta
type Story = StoryObj<typeof meta>

export const Standby: Story = { args: { pose: 'standby', blinks: true } }
export const Approving: Story = { args: { pose: 'approving' } }
export const Listening: Story = { args: { pose: 'approving', act: 'listen' } }
export const Thinking: Story = { args: { pose: 'thinking', act: 'ponder' } }
export const Giggling: Story = { args: { pose: 'giggling', act: 'hop', burst: true } }
export const Confused: Story = { args: { pose: 'confused', act: 'tilt' } }
export const Excited: Story = { args: { pose: 'excited', act: 'hop' } }
export const Large: Story = { args: { pose: 'standby', size: 'L' } }
