import { space } from '@soroush.tech/styled-system'
import {
  transferListListShouldForwardProp,
  transferListRootShouldForwardProp,
} from '../styles/TransferList'

/**
 * What each styled element of `TransferList` gives the theme - its `theme.components` name, its slot
 * and its label, the props it keeps from the element and its style props - written once for every
 * platform's `styled`.
 */
export const transferListElements = {
  root: {
    name: 'TransferList',
    label: 'TransferList',
    shouldForwardProp: transferListRootShouldForwardProp,
    systemProps: [space],
  },
  list: {
    name: 'TransferList',
    slot: 'list',
    label: 'TransferListList',
    shouldForwardProp: transferListListShouldForwardProp,
  },
  header: { name: 'TransferList', slot: 'header', label: 'TransferListHeader' },
  title: { name: 'TransferList', slot: 'title', label: 'TransferListTitle' },
  count: { name: 'TransferList', slot: 'count', label: 'TransferListCount' },
  items: { name: 'TransferList', slot: 'items', label: 'TransferListItems' },
  item: { name: 'TransferList', slot: 'item', label: 'TransferListItem' },
  controls: { name: 'TransferList', slot: 'controls', label: 'TransferListControls' },
  icon: { name: 'TransferList', slot: 'icon', label: 'TransferListIcon' },
} as const
