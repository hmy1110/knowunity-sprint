import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { TopicNode } from './TopicNode'

const meta = {
  title: 'V2/Components/TopicNode V2',
  component: TopicNode,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: `A topic on Home’s study path: a solid disc where V1 has a ring. Decoration, as in V1: it can’t be tapped.` } } },
} satisfies Meta<typeof TopicNode>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { label: 'Finding Ideas' } }
export const Locked: Story = { args: { label: 'Artwork Planning', isLocked: true } }
