import { useEffect, useState } from 'react'
import { Image } from 'react-native'
import { ImageView } from './parts'

/** The ratio an image shows with until its size is known. */
const WIDESCREEN = 16 / 9

/** An image as wide as its column, with the ratio of the picture once the platform has read it. */
export function MarkdownImage({ src, alt }: Readonly<{ src: string; alt: string }>) {
  const [ratio, setRatio] = useState(WIDESCREEN)
  useEffect(() => {
    Image.getSize(
      src,
      (width, height) => setRatio(width / height),
      () => undefined
    )
  }, [src])
  return <ImageView source={{ uri: src }} alt={alt} ratio={ratio} />
}
