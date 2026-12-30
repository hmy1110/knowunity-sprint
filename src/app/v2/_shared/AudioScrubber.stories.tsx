import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { AudioScrubber } from './AudioScrubber'
import { SAMPLE_BARS } from './storyMic'

const meta = {
  title: 'V2/Components/AudioScrubber V2',
  component: AudioScrubber,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: `The live waveform while recording, then the player for the take. V1’s \`AudioScrubber\` has Default and Playing with a fixed drawing; here the bars come from the real recording, played bars change colour, and Recording is new. These stories use a fixed sample take.` } } },
  decorators: [(Story) => <div style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Story /></div>],
} satisfies Meta<typeof AudioScrubber>

export default meta
type Story = StoryObj<typeof AudioScrubber>

export const Recording: Story = { args: { state: 'Recording', bars: SAMPLE_BARS } }
export const Default: Story = { args: { state: 'Default', bars: SAMPLE_BARS, time: '0:07' } }
export const Playing: Story = { args: { state: 'Playing', bars: SAMPLE_BARS, playedTo: 0.45, time: '0:07' } }
