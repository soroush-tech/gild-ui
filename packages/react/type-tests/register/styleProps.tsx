// Type-level test, against the built declarations (`pnpm test:types`): once an app registers its
// themes in Gild UI, the style props read them, strict for every scale but `sizes`. The app adds a
// space key (`huge`) in its themes and writes nothing else.
import { Flex } from '@gild-ui/react/Flex'
import { Grid } from '@gild-ui/react/Grid'
import { Pressable } from '@gild-ui/react/Pressable'
import { Typography } from '@gild-ui/react/Typography'
import { View } from '@gild-ui/react/View'
import './themes'

// The app's own key, and a key of the built-in scale.
export const own = <View p="huge" />
export const builtIn = <View p={2} m="auto" />
// @ts-expect-error -- not a key of the space scale
export const unknown = <View p="nope" />
// @ts-expect-error -- a raw CSS value, under the strict default
export const raw = <View p="13px" />

// Sizes keep taking lengths.
export const sized = <View width="320px" minWidth="50%" />

// A responsive value takes the app's breakpoint names, and each value is checked.
export const responsive = <View p={{ xs: 'huge', md: 2 }} />
// @ts-expect-error -- no breakpoint of the themes is called `huuge`
export const badBreakpoint = <View p={{ huuge: 2 }} />
// @ts-expect-error -- a raw value inside a responsive one
export const badResponsive = <View p={{ xs: '13px' }} />

// Every component that takes style props reads the same registration.
export const typography = <Typography mt="huge" />
// @ts-expect-error -- not a key of the space scale
export const badTypography = <Typography mt="nope" />
export const flex = <Flex gap="huge" />
// @ts-expect-error -- not a key of the space scale
export const badFlex = <Flex gap="nope" />
export const grid = <Grid gap="huge" />
// @ts-expect-error -- not a key of the space scale
export const badGrid = <Grid gap="nope" />
export const pressable = <Pressable px="huge" />
// @ts-expect-error -- not a key of the space scale
export const badPressable = <Pressable px="nope" />
