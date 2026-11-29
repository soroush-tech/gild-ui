// Type-level test, against the built declarations (`pnpm test:types`): an app registers its themes in
// Gild UI only, and the engine's own APIs - `useTheme`, `withTheme`, `StyleSheet`, `styled`, `Global`
// - hand out that theme. Each case reads `chart`, a token only the app's themes have, so it fails
// to compile when the bridge in `@gild-ui/react`'s declarations does not reach the engine.
import { Component } from 'react'
import { Global, StyleSheet, styled, withStyle } from '@gild-ui/react'
import { useTheme } from '@gild-ui/react/useTheme'
import { withTheme } from '@gild-ui/react/withTheme'
import { themes } from './themes'

export const Reader = () => useTheme().chart.grid
// @ts-expect-error -- no theme has a key `nope`
export const Unknown = () => useTheme().nope

export const sheet = StyleSheet.create((theme) => ({ box: { color: theme.chart.grid } }))
// @ts-expect-error -- no theme has a key `nope`
export const badSheet = StyleSheet.create((theme) => ({ box: { color: theme.nope } }))

export const Box = styled('div')(({ theme }) => ({ color: theme.chart.grid }))
export const Span = styled.span(({ theme }) => ({ color: theme.chart.grid }))
export const Raw = styled('div')`
  color: ${({ theme }) => theme.chart.grid};
`
// @ts-expect-error -- no theme has a key `nope`
export const BadBox = styled('div')(({ theme }) => ({ color: theme.nope }))

export const globals = <Global styles={(theme) => ({ body: { color: theme.chart.grid } })} />

class Chart extends Component<{ theme: typeof themes.light }> {
  render() {
    return this.props.theme.chart.grid
  }
}
export const ThemedChart = withTheme(Chart)
export const chart = <ThemedChart />

class Panel extends Component<{ styles: { box: object } }> {
  render() {
    return null
  }
}
export const StyledPanel = withStyle(sheet)(Panel)
