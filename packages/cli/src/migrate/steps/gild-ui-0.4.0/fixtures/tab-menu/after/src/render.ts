import { h } from 'vue'
import { Tab } from '@gild-ui/vue'

export const tab = () =>
  h(Tab, { value: 'a', label: 'A' }, { secondaryAction: () => h('span', '*') })
