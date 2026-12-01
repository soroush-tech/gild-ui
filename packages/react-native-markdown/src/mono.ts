import { Platform } from 'react-native'

/** The monospace font of the platform: a phone takes one font name, not a stack. */
export const MONO = Platform.select({ ios: 'Menlo', default: 'monospace' })
