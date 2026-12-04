// Type-level test, against the built declarations (`pnpm test:types`): with no themes registered,
// the engine's own APIs - `useTheme`, `withTheme`, `StyleSheet`, `styled`, `Global` - hand out the
// built-in theme (this program registers none), `components` included.
import { Component } from 'react'
import { Button } from '@gild-ui/react/Button'
import { View } from '@gild-ui/react/View'
import { Global, StyleSheet, styled } from '@gild-ui/react'
import { configure, createCache } from '@gild-ui/react/engine'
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

// The style props keep their loose types when no themes are registered: the built-in theme's keys
// and raw CSS values are all accepted.
export const styleProps = (
  <View p={2} m="auto" width="320px" mt="13px" color="text.primary" bg="primary" />
)

// Without registered themes `configure` takes no options at all, or only the cache and the prefix.
configure()
configure({ cache: createCache({ key: 'soroush' }) })
