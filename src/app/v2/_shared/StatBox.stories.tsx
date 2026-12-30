import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { BlazingIcon, LightningIcon, ScoreIcon } from '../summary/statIcons'
import { StatBox } from './StatBox'

const meta = {
  title: 'V2/Components/StatBox V2',
  component: StatBox,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: `One number in Summary’s score card (Figma \`statBox V2\`). Three sit side by side in a \`<dl>\`.` } } },
  decorators: [(Story) => <dl style={{ display: 'flex', width: 109, margin: 0 }}><Story /></dl>],
  argTypes: { icon: { control: false } },
} satisfies Meta<typeof StatBox>

export default meta
type Story = StoryObj<typeof meta>

export const Xp: Story = { args: { label: 'XP', value: '2', tone: 'blue', icon: <LightningIcon /> } }
export const Score: Story = { args: { label: 'SCORE', value: '1/4', tone: 'green', icon: <ScoreIcon /> } }
export const Blazing: Story = { args: { label: 'BLAZING', value: '1:12', tone: 'brand', icon: <BlazingIcon /> } }
