import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { fakeMic } from '../_shared/storyMic'
import Page from './page'

const meta = {
  title: 'V2/Screens/Session',
  component: Page,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/v2/session' } },
    docs: { description: { component: `One term at a time, by voice or typing. The stories tap through the real screen, with a made-up microphone.` } },
  },
  beforeEach: () => fakeMic(),
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>

type Context = Parameters<NonNullable<Story['play']>>[0]
// The screen ignores a second tap that lands right after a change.
const settle = () => new Promise((done) => setTimeout(done, 500))
const tap = async ({ canvas, userEvent }: Context, name: string) => {
  await userEvent.click(await canvas.findByRole('button', { name }, { timeout: 4000 }))
  await settle()
}
const answer = async (context: Context) => {
  await context.userEvent.type(await context.canvas.findByLabelText('Your answer'), 'You start with lots of ideas')
  await tap(context, 'Submit')
}
const typing = { nextjs: { navigation: { query: { entry: 'text' } } } }
// The clock and the waveform differ on every run. The component stories cover both.
const moving = { chromatic: { disableSnapshot: true } }

export const Idle: Story = {}
export const Recording: Story = {
  parameters: moving,
  play: async (context) => {
    await tap(context, 'Tap to speak')
    await context.canvas.findByText('Recording…')
    // Long enough to fill the waveform.
    await new Promise((done) => setTimeout(done, 2300))
  },
}
export const ReadyToSend: Story = {
  parameters: moving,
  play: async (context) => {
    await tap(context, 'Tap to speak')
    await context.canvas.findByText('Recording…')
    await new Promise((done) => setTimeout(done, 2000))
    await tap(context, 'Tap to stop')
    await context.canvas.findByText('Ready to send')
  },
}
/** Moves on to the result by itself after 1.5 seconds, as in the app. */
export const Processing: Story = {
  parameters: moving,
  play: async (context) => {
    await ReadyToSend.play?.(context)
    await tap(context, 'Send')
    await context.canvas.findByText('Knowie is thinking…')
  },
}
export const Recalled: Story = {
  play: async (context) => {
    await ReadyToSend.play?.(context)
    await tap(context, 'Send')
    await context.canvas.findByText('Nice!', undefined, { timeout: 4000 })
  },
}
export const Typing: Story = { parameters: typing }
export const Hinted: Story = {
  parameters: typing,
  play: async (context) => {
    await tap(context, 'Skip')
    await answer(context)
    await context.canvas.findByText('Not quite yet.', undefined, { timeout: 4000 })
    await settle()
  },
}
export const RetryAfterHint: Story = {
  parameters: typing,
  play: async (context) => {
    await Hinted.play?.(context)
    await tap(context, 'Try again')
  },
}
export const HintedThenRecalled: Story = {
  parameters: typing,
  play: async (context) => {
    await RetryAfterHint.play?.(context)
    await answer(context)
    await context.canvas.findByText('With one hint', undefined, { timeout: 4000 })
  },
}
export const Revealed: Story = { play: async (context) => tap(context, 'I don’t know') }
export const MicDenied: Story = {
  beforeEach: () => fakeMic(true),
  play: async (context) => {
    await tap(context, 'Tap to speak')
    await context.canvas.findByText('Microphone access is off')
  },
}
