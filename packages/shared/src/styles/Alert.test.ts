import { describe, expect, it } from 'vitest'
import { createTheme } from '@gild-ui/core/theme'
import { darkTheme, type StyleTheme } from '../theme/themes'
import {
  ALERT_SEVERITY_ICONS,
  alertActionStyles,
  alertCloseStyles,
  alertIconShouldForwardProp,
  alertIconStyles,
  alertMessageStyles,
  alertRootStyles,
  alertShouldForwardProp,
  resolveAlert,
} from './Alert'
import { alertTitleStyles } from './AlertTitle'

// The styles read the theme as the engine hands it over; its real values stand in for the variables.
const theme = darkTheme as unknown as StyleTheme

describe('the styles of Alert', () => {
  it('resolves its props: the given one, the theme default, then the built-in one', () => {
    expect(resolveAlert({}, {})).toEqual({
      severity: 'info',
      variant: 'standard',
      closeLabel: undefined,
      role: 'alert',
      borderRadius: undefined,
    })
    expect(
      resolveAlert(
        { severity: 'error' },
        {
          severity: 'success',
          variant: 'outlined',
          closeLabel: 'Close',
          role: 'status',
          borderRadius: 'md',
        }
      )
    ).toEqual({
      severity: 'error',
      variant: 'outlined',
      closeLabel: 'Close',
      role: 'status',
      borderRadius: 'md',
    })
  })

  it('has an icon for each severity', () => {
    expect(ALERT_SEVERITY_ICONS).toEqual({
      success: 'check_circle',
      info: 'info',
      warning: 'warning',
      error: 'error',
    })
  })

  it('tints a standard alert with the severity, in the text of the theme', () => {
    const root = alertRootStyles({ theme, severity: 'success', variant: 'standard' })
    expect(root).toMatchObject({
      display: 'flex',
      alignItems: 'flex-start',
      padding: `${darkTheme.space[1]} ${darkTheme.space[2]}`,
      borderRadius: darkTheme.radii.sq,
      color: darkTheme.text.initial,
    })
    expect(String(root.backgroundColor)).toContain('color-mix')
  })

  it('fills a contained alert, and outlines an outlined one, at the radius asked for', () => {
    expect(
      alertRootStyles({ theme, severity: 'error', variant: 'contained', borderRadius: 'md' })
    ).toMatchObject({
      backgroundColor: darkTheme.palette.error.main,
      color: darkTheme.palette.error.contrastText,
      borderRadius: darkTheme.radii.md,
    })
    expect(alertRootStyles({ theme, severity: 'warning', variant: 'outlined' })).toMatchObject({
      backgroundColor: 'transparent',
      border: `${darkTheme.borderWidths.thin} solid ${darkTheme.palette.warning.main}`,
    })
    const rounded = createTheme(darkTheme, {
      defaults: { surfaceRadius: 'lg' },
    }) as unknown as StyleTheme
    expect(
      alertRootStyles({ theme: rounded, severity: 'info', variant: 'standard' }).borderRadius
    ).toBe(darkTheme.radii.lg)
  })

  it('colors the icon with the severity, or the text on a filled alert', () => {
    expect(alertIconStyles({ theme, severity: 'info', variant: 'standard' }).color).toBe(
      darkTheme.palette.info.main
    )
    expect(alertIconStyles({ theme, severity: 'info', variant: 'contained' }).color).toBe('inherit')
  })

  it('lays out the message, the action and the close control', () => {
    expect(alertMessageStyles({ theme })).toEqual({
      flex: 1,
      minWidth: 0,
      padding: `${darkTheme.space[1]} 0`,
    })
    expect(alertActionStyles({ theme })).toMatchObject({
      marginInlineStart: 'auto',
      paddingInlineStart: darkTheme.space[2],
    })
    expect(alertCloseStyles({ theme })).toMatchObject({
      padding: darkTheme.space[1],
      '&:focus-visible': {
        outline: `${darkTheme.borderWidths.base} solid ${darkTheme.palette.primary.main}`,
      },
    })
    expect(alertTitleStyles({ theme })).toEqual({
      marginBottom: darkTheme.space[0.25],
      fontWeight: darkTheme.fontWeights.semiBold,
    })
  })

  it('keeps its own props from the elements', () => {
    expect(alertShouldForwardProp('severity')).toBe(false)
    expect(alertShouldForwardProp('m')).toBe(false)
    expect(alertShouldForwardProp('id')).toBe(true)
    expect(alertIconShouldForwardProp('variant')).toBe(false)
    expect(alertIconShouldForwardProp('id')).toBe(true)
  })
})
