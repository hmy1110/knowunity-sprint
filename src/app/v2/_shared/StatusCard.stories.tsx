import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { STATUS_NOTE, TERMS } from '@/lib/recall-session'
import { StatusCard } from './StatusCard'

const meta = {
  title: 'V2/Components/StatusCard V2',
  component: StatusCard,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: `One card per status in Summary (Figma \`statusCard V2\`), holding the terms that ended that way.` } } },
  decorators: [(Story) => <div style={{ width: 358, maxWidth: '100%' }}><Story /></div>],
} satisfies Meta<typeof StatusCard>

export default meta
type Story = StoryObj<typeof meta>

const terms = (...ids: number[]) => ids.map((id) => ({ name: TERMS[id].name, meaning: TERMS[id].reflection.charAt(0).toUpperCase() + TERMS[id].reflection.slice(1) }))

export const Recalled: Story = { args: { status: 'Recalled', title: 'Recalled on your own', terms: terms(0, 3) } }
export const Hinted: Story = { args: { status: 'Hinted', title: 'Needed a hint', terms: terms(1), note: STATUS_NOTE.Hinted } }
export const Revealed: Story = { args: { status: 'Revealed', title: 'Revealed', terms: terms(2, 3), note: STATUS_NOTE.Revealed } }
export const Skipped: Story = { args: { status: 'Skipped', title: 'Skipped', terms: terms(3), note: STATUS_NOTE.Skipped } }
