// The props of a text field of the web as a phone's text input names them, for a hybrid package.

/** The keyboard a phone shows for a `type` of the web; any other type has the default keyboard. */
export const KEYBOARD_OF_INPUT_TYPE: Readonly<Record<string, string>> = {
  email: 'email-address',
  number: 'numeric',
  tel: 'phone-pad',
  url: 'url',
}

/** The props of a text field of the web that a phone reads differently. */
export interface WebTextInputProps {
  /** The tag of the field: `textarea` holds many lines. */
  tag?: string
  type?: string
  rows?: number | string
  disabled?: boolean
  readOnly?: boolean
}

/** What a phone's text input takes for them. A key is left out where it would only repeat a default. */
export interface NativeTextInputProps {
  editable: boolean
  secureTextEntry?: true
  keyboardType?: string
  multiline?: true
  numberOfLines?: number
}

/**
 * The props of a phone's text input for those of a text field of the web: editable unless disabled or
 * read-only, hidden for a password, the keyboard of its type, many lines for a `textarea`, and `rows`
 * as its number of lines.
 */
export const nativeTextInputProps = ({
  tag,
  type,
  rows,
  disabled,
  readOnly,
}: Readonly<WebTextInputProps>): NativeTextInputProps => {
  const keyboardType = type === undefined ? undefined : KEYBOARD_OF_INPUT_TYPE[type]
  return {
    editable: !(disabled || readOnly),
    ...(type === 'password' && { secureTextEntry: true }),
    ...(keyboardType !== undefined && { keyboardType }),
    ...(tag === 'textarea' && { multiline: true }),
    ...(rows !== undefined && { numberOfLines: Number(rows) }),
  }
}
