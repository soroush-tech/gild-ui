import { space } from '@soroush.tech/styled-system'
import {
  autocompleteInputShouldForwardProp,
  autocompleteOptionShouldForwardProp,
  autocompletePopupShouldForwardProp,
  autocompleteRootShouldForwardProp,
  autocompleteWidthStyles,
} from '../styles/Autocomplete'

/**
 * What each styled element of `Autocomplete` gives the theme - its `theme.components` name, its slot
 * and its label, the props it keeps from the element and its style props - written once for every
 * platform's `styled`.
 */
export const autocompleteElements = {
  root: {
    name: 'Autocomplete',
    label: 'Autocomplete',
    shouldForwardProp: autocompleteRootShouldForwardProp,
    systemProps: [space, autocompleteWidthStyles],
  },
  tags: { name: 'Autocomplete', slot: 'tags', label: 'AutocompleteTags' },
  input: {
    name: 'Autocomplete',
    slot: 'input',
    label: 'AutocompleteInput',
    shouldForwardProp: autocompleteInputShouldForwardProp,
  },
  clearIndicator: {
    name: 'Autocomplete',
    slot: 'clearIndicator',
    label: 'AutocompleteClearIndicator',
  },
  popupIndicator: {
    name: 'Autocomplete',
    slot: 'popupIndicator',
    label: 'AutocompletePopupIndicator',
  },
  popup: {
    name: 'Autocomplete',
    slot: 'popup',
    label: 'AutocompletePopup',
    shouldForwardProp: autocompletePopupShouldForwardProp,
  },
  listbox: { name: 'Autocomplete', slot: 'listbox', label: 'AutocompleteListbox' },
  group: { name: 'Autocomplete', slot: 'group', label: 'AutocompleteGroup' },
  groupLabel: { name: 'Autocomplete', slot: 'groupLabel', label: 'AutocompleteGroupLabel' },
  groupItems: { name: 'Autocomplete', slot: 'groupItems', label: 'AutocompleteGroupItems' },
  option: {
    name: 'Autocomplete',
    slot: 'option',
    label: 'AutocompleteOption',
    shouldForwardProp: autocompleteOptionShouldForwardProp,
  },
  status: { name: 'Autocomplete', slot: 'status', label: 'AutocompleteStatus' },
} as const
