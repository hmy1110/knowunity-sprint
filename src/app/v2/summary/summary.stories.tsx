import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { recordReviewResult, resetStore, startReview } from '@/lib/recall-session'
import Page from './page'

const meta = {
  title: 'V2/Screens/Summary',
  component: Page,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/v2/summary' } },
    docs: { description: { component: `How the session went.` } },
  },
  beforeEach: () => resetStore(),
} satisfies Meta<typeof Page>

export default meta
type Story = StoryObj<typeof meta>

const at = (query: Record<string, string>) => ({ nextjs: { navigation: { query } } })

export const FirstRun: Story = {}
export const AllRecalled: Story = { parameters: at({ variant: 'all-recalled' }) }
/** After "Review what you missed", with one term still skipped. */
export const Review: Story = {
  parameters: at({ variant: 'review' }),
  beforeEach: () => {
    startReview([1, 2, 3])
    recordReviewResult(1, 'Recalled')
    recordReviewResult(2, 'Recalled')
    recordReviewResult(3, 'Skipped')
  },
}
