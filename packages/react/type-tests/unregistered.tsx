// Type-level test, against the built declarations (`pnpm test:types`): with no themes registered,
// the engine's own APIs - `useTheme`, `withTheme`, `StyleSheet`, `styled`, `Global` - hand out the
// built-in theme (this program registers none), `components` included.
import { Component } from 'react'
import { Button } from '@gild-ui/react/Button'
import { Global, StyleSheet, styled } from '@gild-ui/react'
import { useTheme } from '@gild-ui/react/useTheme'
import { withTheme } from '@gild-ui/react/withTheme'
import type { Theme } from '@gild-ui/core/theme'

export const Radius = (): string => useTheme().radii.lg
export const Looks = (): object | undefined => useTheme().components
// @ts-expect-error -- the built-in theme has no key `nope`
export const Unknown = () => useTheme().nope

export const sheet = StyleSheet.create((theme) => ({ box: { padding: theme.space[2] } }))
export const Box = styled('div')(({ theme }) => ({ borderRadius: theme.radii.lg }))
export const Span = styled.span(({ theme }) => ({ borderRadius: theme.radii.lg }))
export const globals = <Global styles={(theme) => ({ body: { padding: theme.space[2] } })} />
// @ts-expect-error -- the built-in theme has no key `nope`
export const BadBox = styled('div')(({ theme }) => ({ color: theme.nope }))

class RadiusOf extends Component<{ theme: Theme }> {
  render() {
    return this.props.theme.radii.lg
  }
}
export const ThemedRadius = withTheme(RadiusOf)

// A look an app adds is a value only once the app registers its themes: this program registers none.
// @ts-expect-error -- `pill` is no look of Button without a registered theme that defines it
export const Pill = <Button variant="pill">Go</Button>
