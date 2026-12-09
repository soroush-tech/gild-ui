// The motion driver for `configure({ animated })` of `@gild-ui/react-hybrid/engine`: on a phone it runs
// the transitions and animations of the styles through react-native-reanimated, which the app installs
// with react-native-worklets. On the web it is `undefined`, and nothing of the library is loaded.
export { animated } from '../engine/animated'
export type { AnimatedDriver } from '../engine/types'
