import { describe, expect, it } from 'vitest'
import { CODE, reportTransferList } from './transferList'

/** The lines reported in `text`, as `line kind`, the kind read from the message. */
const places = (path: string, text: string) =>
  reportTransferList(path, text).map((change) => {
    if (change.kind !== 'report') throw new Error('a report only')
    const kind = /\] (?:TransferList is (\w+) here|.* could not be read)/.exec(change.message)![1]
    return `${change.line} ${change.code === CODE ? kind : change.code}`
  })

describe('reportTransferList', () => {
  it('says where the lists lost their padding, what to do, and where the guide is', () => {
    const [item] = reportTransferList(
      'src/a.tsx',
      "import { TransferList } from '@gild-ui/react/TransferList'\n<TransferList />\n"
    )
    expect(item).toEqual({
      kind: 'report',
      path: 'src/a.tsx',
      line: 2,
      code: 'CMP-012',
      message:
        "[CMP-012] TransferList is used here. TransferList's lists have no padding or shadow of their own any more: if the app relied on the 16px padding inside the lists, add it with `slotProps.list` or `theme.components.TransferList.styleOverrides.list`. The guide: https://github.com/soroush-tech/gild-ui/blob/main/packages/react/src/TransferList/README.md#overriding-the-css",
    })
  })

  it('reads every package and its root, under any alias, and every place that uses it', () => {
    const text = [
      "import { TransferList as List } from '@gild-ui/react-native/TransferList'",
      "import { TransferList } from '@gild-ui/vue'",
      'const a = <List><x.List /></List>',
      'const b = h(TransferList, {})',
      'const c = { TransferList, other: List, [List]: 1 }',
      'const d = { List: 1, inner: { TransferList: 2 } }.List',
      'const e = list.TransferList ?? list?.List ?? list[List]',
      "const f = import('@gild-ui/vue/TransferList')",
      "const g = import('@gild-ui/vue') && import(name)",
    ].join('\n')
    expect(places('src/a.tsx', text)).toEqual([
      '3 used',
      '4 used',
      '5 used',
      '7 used',
      '8 imported',
    ])
  })

  it('reports an import that nothing in the file uses, a default or namespace import, and an export', () => {
    const text = [
      "import { TransferList } from '@gild-ui/react/TransferList'",
      "import * as Lists from '@gild-ui/react/TransferList'",
      "import Default from '@gild-ui/vue/TransferList'",
      "import * as Gild from '@gild-ui/react'",
      "export { TransferList as Picker } from '@gild-ui/react/TransferList'",
      "export * from '@gild-ui/vue/TransferList'",
      "export * from '@gild-ui/vue'",
      "export { Button, 'TransferList' as Other } from '@gild-ui/react'",
      "export { TransferList } from './local'",
      'export const local = 1',
      "export * as All from '@gild-ui/react/TransferList'",
      "export * as Gild from '@gild-ui/react'",
    ].join('\n')
    expect(places('src/a.ts', text)).toEqual([
      '1 imported',
      '2 imported',
      '3 imported',
      '5 exported',
      '6 exported',
      '8 exported',
      '11 exported',
    ])
  })

  it('leaves what is not TransferList of Gild UI: types, other names and other modules', () => {
    const text = [
      "import type { TransferList } from '@gild-ui/react/TransferList'",
      "import { type TransferList as T, TransferListProps } from '@gild-ui/react/TransferList'",
      "import { TransferList as Mine } from './TransferList'",
      "export type { TransferList } from '@gild-ui/react/TransferList'",
      "// <TransferList /> of '@gild-ui/react'",
      'const a = <Mine />',
    ].join('\n')
    expect(places('src/a.tsx', text)).toEqual([])
  })

  it('reads only a source file or a Vue component that names it and a package of Gild UI', () => {
    const text = "import { TransferList } from '@gild-ui/react/TransferList'\n"
    expect(places('README.md', text)).toEqual([])
    expect(places('src/a.ts', "import { Button } from '@gild-ui/react/Button'\n")).toEqual([])
    expect(places('src/a.ts', "import { TransferList } from './TransferList'\n")).toEqual([])
    expect(places('src/a.mjs', text)).toEqual(['1 imported'])
  })

  it('reads the scripts of a Vue component and the tags of its template, comments left out', () => {
    const text = [
      '<template>',
      '  <!-- <TransferList> was here',
      '  -->',
      '  <TransferList v-model="team" :items="people" />',
      '  <transfer-list',
      '    :items="people"></transfer-list>',
      '  <TransferListHeader />',
      '  <Picker/>',
      '</template>',
      '',
      '<script setup lang="ts">',
      "import { TransferList } from '@gild-ui/vue/TransferList'",
      "import { TransferList as Picker } from '@gild-ui/vue'",
      'const cast = <string>name',
      '</script>',
      '<script>',
      "import { TransferList as Unused } from '@gild-ui/vue/TransferList'",
      'export default { components: { Inner: <div /> } }',
      '</script>',
    ].join('\n')
    expect(places('src/Team.vue', text)).toEqual(['4 used', '5 used', '8 used', '17 imported'])
  })

  it('reads a Vue component with a script before its template, or with no template', () => {
    const before = [
      '<script setup>',
      "import { TransferList } from '@gild-ui/vue/TransferList'",
      '</script>',
      '<template><TransferList/></template>',
    ].join('\n')
    expect(places('src/A.vue', before)).toEqual(['4 used'])
    const render = [
      '<script lang="tsx">',
      "import { TransferList } from '@gild-ui/vue/TransferList'",
      'export default () => <TransferList />',
      '</script>',
    ].join('\n')
    expect(places('src/B.vue', render)).toEqual(['3 used'])
    expect(
      places('src/C.vue', "<template><TransferList/></template>\n<!-- '@gild-ui/vue' -->")
    ).toEqual([])
  })

  it('reports a file it cannot read, at its top, or at the script of a component that does not parse', () => {
    expect(
      places('src/a.tsx', "import { TransferList } from '@gild-ui/react/TransferList'\n<<")
    ).toEqual(['1 PARSE'])
    const [item] = reportTransferList('src/a.tsx', "'@gild-ui/react' TransferList <<")
    expect(item).toMatchObject({
      code: 'PARSE',
      message: expect.stringMatching(
        /^\[PARSE\] src\/a\.tsx could not be read as TypeScript or JavaScript, so its uses of TransferList were not looked for: find them by hand\. TransferList's lists .*\.$/
      ),
    })
    const component = [
      '<template><TransferList/></template>',
      '<script setup lang="ts">',
      "import { TransferList } from '@gild-ui/vue/TransferList'",
      '</script>',
      '<script>',
      'export default {',
      '</script>',
    ].join('\n')
    expect(places('src/A.vue', component)).toEqual(['5 PARSE'])
  })
})
