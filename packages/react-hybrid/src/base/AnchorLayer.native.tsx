import { createElement } from 'react'
import { View } from 'react-native'
import { styled } from '@umber-style/react-native'
import type { AnchorLayerComponent } from './anchoredLayout.types'

// Over the whole of where it is, taking no touch of its own: what is in it does. Not collapsed away
// (Android leaves out a view that only lays out), so it can be measured.
const Layer = styled(View, { label: 'AnchorLayer' })({
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
  pointerEvents: 'box-none',
})

/** The view a phone places the surface in: over the whole of its parent, measured in the window. */
export const AnchorLayer: AnchorLayerComponent = ({ children, layerRef, onLayout }) =>
  createElement(Layer, { ref: layerRef, onLayout, collapsable: false } as never, children)
