import { createContext } from 'react'

/** The text of an Alert on a phone, which a text in it takes: a phone's text inherits only from a text around it. */
export interface AlertTone {
  color: string
  fontSize: number
  lineHeight: number
}

/** The text of the Alert a part sits in, or `null` outside one. */
export const AlertToneContext = createContext<AlertTone | null>(null)
