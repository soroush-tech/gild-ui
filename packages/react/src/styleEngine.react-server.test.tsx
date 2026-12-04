import * as React from 'react'
import type { ReactElement } from 'react'
import { describe, expect, it } from 'vitest'
import { baseTheme } from '@gild-ui/core/theme'
import { configure } from './engine/configure'
import { Direction } from './entries/Direction'
import { StyleSheet } from './entries/StyleSheet'
import { withStyle } from './entries/withStyle'
import { withTheme } from './entries/withTheme'

// What an app's bundler gives a server component under the `react-server` condition: the engine's
// server build, which has no hook and no context. A wrapper is called where a server component
// would be, with no provider above it, so what it hands over is the base theme.
configure({ serverTheme: baseTheme })
const Probe = (props: { id: string }) => <i id={props.id} />
const sheet = StyleSheet.create((theme) => ({ card: { color: theme.text.primary } }))

describe('withTheme and withStyle in a server component', () => {
  it('runs under the react-server condition: React has no hooks', () => {
    expect('useState' in React).toBe(false)
  })

  it('hand the wrapped component the base theme', () => {
    const element = (withTheme(Probe) as (props: { id: string }) => ReactElement)({ id: 'a' })
    expect(element.type).toBe(Probe)
    expect(element.props).toMatchObject({ id: 'a', theme: { name: baseTheme.name } })
  })

  it('hand the wrapped component the entries of the sheet', () => {
    const element = (withStyle(sheet)(Probe) as (props: { id: string }) => ReactElement)({
      id: 'b',
    })
    expect(element.type).toBe(Probe)
    expect(element.props).toMatchObject({ id: 'b', styles: { card: expect.anything() } })
  })
})

describe('Direction in a server component', () => {
  it('is a function of its props, with no hook or context: an element of the direction', () => {
    const element = Direction({ dir: 'rtl' })
    expect(element.props).toMatchObject({ dir: 'rtl' })
  })
})
