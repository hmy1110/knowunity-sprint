import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { fakeMic } from '../_shared/storyMic'
import Page from './page'

const meta = {
  title: 'V2/Screens/Primer',
  component: Page,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/v2/primer' } },
    docs: { description: { component: `Before Session: what is about to happen, and the microphone permission.` } },
  },
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const MicDenied: Story = {
  beforeEach: () => fakeMic(true),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: 'Start learning' }))
    await canvas.findByText('Microphone access is off')
  },
}
export const MicStillDenied: Story = {
  beforeEach: () => fakeMic(true),
  play: async (context) => {
    await MicDenied.play?.(context)
    await context.userEvent.click(context.canvas.getByRole('button', { name: 'Turn on my microphone' }))
    await context.canvas.findByText('Microphone access is still off')
  },
}
