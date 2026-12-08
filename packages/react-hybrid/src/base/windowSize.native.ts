import { useEffect, useState } from 'react'
import { Dimensions } from 'react-native'
import type { UseWindowSize, WindowSize } from './windowSize.types'

const read = (): WindowSize => {
  const { width, height } = Dimensions.get('window')
  return { width, height }
}

/** The size of the window on a phone, in points, followed as it changes (a turn of the device, a split screen). */
export const useWindowSize: UseWindowSize = () => {
  const [size, setSize] = useState(read)
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', () => setSize(read()))
    return () => subscription.remove()
  }, [])
  return size
}
