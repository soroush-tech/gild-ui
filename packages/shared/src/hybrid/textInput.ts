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

/**
 * The autofill hints a phone's text input knows (`autoComplete`); a hint of the web outside them (`on`,
 * `section-*`, `shipping street-address`) is left out on a phone.
 */
export const PHONE_AUTOCOMPLETE: ReadonlySet<string> = new Set([
  '2fa-app-otp',
  'additional-name',
  'address-line1',
  'address-line2',
  'birthdate-day',
  'birthdate-full',
  'birthdate-month',
  'birthdate-year',
  'cc-csc',
  'cc-exp',
  'cc-exp-day',
  'cc-exp-month',
  'cc-exp-year',
  'cc-number',
  'cc-name',
  'cc-given-name',
  'cc-middle-name',
  'cc-family-name',
  'cc-type',
  'country',
  'current-password',
  'email',
  'email-otp',
  'flight-confirmation-code',
  'flight-number',
  'family-name',
  'gender',
  'gift-card-number',
  'gift-card-pin',
  'given-name',
  'honorific-prefix',
  'honorific-suffix',
  'loyalty-account-number',
  'name',
  'name-family',
  'name-given',
  'name-middle',
  'name-middle-initial',
  'name-prefix',
  'name-suffix',
  'new-password',
  'nickname',
  'one-time-code',
  'organization',
  'organization-title',
  'password',
  'password-new',
  'postal-address',
  'postal-address-country',
  'postal-address-dependent-locality',
  'postal-address-extended',
  'postal-address-extended-postal-code',
  'postal-address-locality',
  'postal-address-region',
  'postal-address-unit',
  'postal-code',
  'promo-code',
  'street-address',
  'sms-otp',
  'tel',
  'tel-country-code',
  'tel-national',
  'tel-device',
  'upi-vpa',
  'url',
  'wifi-password',
  'username',
  'username-new',
  'off',
])

/** The autofill hint of the web as a phone takes it: the same when the phone knows it, else none. */
export const phoneAutoComplete = (hint: string | undefined): string | undefined =>
  hint !== undefined && PHONE_AUTOCOMPLETE.has(hint) ? hint : undefined
