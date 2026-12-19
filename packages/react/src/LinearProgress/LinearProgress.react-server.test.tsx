import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { darkTheme } from '@gild-ui/core/theme'
import { configure } from '../engine/configure'
import { CircularProgress } from '../CircularProgress'
import { LinearProgress } from '../LinearProgress'

// A server component renders the progress with the engine's server build, which has no hook: each
// value is the fallback of a CSS variable that nothing declares, the number it renders.
configure({ serverTheme: darkTheme })

type Element = ReactElement<{ children: ReactElement[]; style: unknown; dashOffset: unknown }>

describe('the progress in a server component', () => {
  it('shifts the bar of the value', () => {
    const root = LinearProgress({ variant: 'determinate', value: 30 }) as Element
    const [, , bar] = root.props.children as unknown as Element[]
    expect(String((bar.props.style as { transform: string }).transform)).toBe(
      'translateX(calc(var(--gild-value-server, 30%) - 100%))'
    )
  })

  it('draws the arc of the value', () => {
    const root = CircularProgress({ variant: 'determinate', value: 100 }) as Element
    const svg = root.props.children as unknown as Element
    const [, circle] = svg.props.children as unknown as Element[]
    expect(String(circle.props.dashOffset)).toBe('var(--gild-value-server, 0px)')
  })
})
