import { alertSeverityValues, alertVariantValues } from '@gild-ui/core/catalog/entries'
import { m } from './storiesArgs'

/** The controls the stories of `Alert` show, on every platform. */
export const alertControls: string[] = ['severity', 'variant', 'role', 'closeLabel', 'm']

/** The argTypes of `Alert`'s stories, on every platform. */
export const alertArgTypes = {
  severity: {
    control: { type: 'select' },
    options: alertSeverityValues,
    description: 'Picks the icon and the palette color.',
    table: { category: 'Visual', defaultValue: { summary: 'info' } },
  },
  variant: {
    control: { type: 'inline-radio' },
    options: alertVariantValues,
    description: 'Tinted, filled, or only outlined.',
    table: { category: 'Visual', defaultValue: { summary: 'standard' } },
  },
  role: {
    control: { type: 'inline-radio' },
    options: ['alert', 'status'],
    description: "`'alert'` is announced at once; `'status'`, politely.",
    table: { category: 'Behavior', defaultValue: { summary: 'alert' } },
  },
  closeLabel: {
    control: 'text',
    description: 'Names the close control - no built-in English.',
    table: { category: 'Content' },
  },
  m,
} as const
