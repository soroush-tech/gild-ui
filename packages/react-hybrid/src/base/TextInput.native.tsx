import { TextInput } from 'react-native'
import type { Base, BaseTextInputProps } from './types'

/** A field of text: the platform's text input. */
export const BaseTextInput = TextInput as unknown as Base<BaseTextInputProps>
