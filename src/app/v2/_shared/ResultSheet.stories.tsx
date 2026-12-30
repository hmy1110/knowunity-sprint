import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { TERMS } from '@/lib/recall-session'
import { CtaButton } from './CtaButton'
import { ResultSheet } from './ResultSheet'

const meta = {
  title: 'V2/Components/ResultSheet V2',
  component: ResultSheet,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: `How a term ended, over the bottom of Session. The tone sets the colour, the mark and the title. Revealed is neutral, not red.` } } },
  decorators: [(Story) => <div style={{ position: 'relative', width: 390, maxWidth: '100%', height: 320, overflow: 'hidden' }}><Story /></div>],
  argTypes: { children: { control: false }, titleRef: { control: false } },
} satisfies Meta<typeof ResultSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Recalled: Story = {
  args: { tone: 'win', eyebrow: 'On your own', xp: 2, message: TERMS[0].recalledMessage ?? '', children: <CtaButton tone="win">Continue</CtaButton> },
}
export const HintedThenRecalled: Story = {
  args: { tone: 'win', eyebrow: 'With one hint', message: TERMS[1].revealMessage, children: <CtaButton tone="win">Continue</CtaButton> },
}
export const Hinted: Story = {
  args: { tone: 'hint', message: 'No worries. Think about the very first step, before you start narrowing down to your favourite idea.', children: <CtaButton>Try again</CtaButton> },
}
export const Revealed: Story = { args: { tone: 'plain', message: TERMS[2].revealMessage, children: <CtaButton>Continue</CtaButton> } }
