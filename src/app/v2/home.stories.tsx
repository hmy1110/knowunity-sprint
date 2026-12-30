import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { resetStore } from '@/lib/recall-session'
import Page from './page'

const meta = {
  title: 'V2/Screens/Home',
  component: Page,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/v2' } },
    docs: { description: { component: `The study plan.` } },
  },
  beforeEach: () => resetStore(),
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>

const at = (query: Record<string, string>) => ({ nextjs: { navigation: { query } } })

export const NotStarted: Story = { parameters: at({ state: 'notStarted' }) }
export const InProgress: Story = { parameters: at({ state: 'inProgress' }) }
export const Finished: Story = { parameters: at({ state: 'finish' }) }
