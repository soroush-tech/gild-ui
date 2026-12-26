import { describe, expect, it } from 'vitest'
import type { Change, MigrationApp } from '#src/migrate/step'
import { FIXTURE_PM } from '#src/migrate/testFixtures'
import { TAB_CODE, planTab, reportTab } from './tab'

/** An app of `files`. */
function appOf(files: Record<string, string>): MigrationApp {
  const tree: Record<string, string> = { 'package.json': '{}', ...files }
  return {
    packageJson: {},
    packageManager: FIXTURE_PM,
    readFile: (path) => tree[path],
    listFiles: () => Object.keys(tree).sort(),
  }
}

const placesOf = (changes: Change[]) =>
  changes.flatMap((change) =>
    change.kind === 'report' ? [{ line: change.line, code: change.code }] : []
  )

describe('reportTab', () => {
  it('reports a Tab of every platform given secondaryAction, by any local name, and nothing else', () => {
    const text = [
      "import { Tab as RowTab, Tabs } from '@gild-ui/react'",
      "import { Tab as PhoneTab } from '@gild-ui/react-native/Tabs'",
      "import { Tab as HybridTab } from '@gild-ui/react-hybrid/Tabs'",
      "import { Tab as Other } from 'elsewhere'",
      "import type { TabProps } from '@gild-ui/react/Tabs'",
      "import { type Tab as TypeTab } from '@gild-ui/react/Tabs'",
      "import Default from '@gild-ui/react/Tabs'",
      'const view = (',
      '  <Tabs>',
      '    <RowTab secondaryAction={<b />} />',
      '    <PhoneTab label="b" secondaryAction="x" />',
      '    <HybridTab {...props} secondaryAction={null} />',
      '    <Other secondaryAction={<b />} />',
      '    <RowTab label="c" />',
      '    <Tabs.Item secondaryAction={<b />} />',
      '  </Tabs>',
      ')',
      'const props: TabProps = { secondaryAction: 1 }',
    ].join('\n')
    expect(placesOf(reportTab('src/view.tsx', text))).toEqual([
      { line: 10, code: TAB_CODE },
      { line: 11, code: TAB_CODE },
      { line: 12, code: TAB_CODE },
    ])
    const [first] = reportTab('src/view.tsx', text)
    expect(first.kind === 'report' && first.message).toMatch(
      /^\[TAB-001\] `<RowTab>` is given `secondaryAction` here\. .*contextMenuItems.*The guide: /
    )
  })

  it("reports the slot of Vue's render function, given to an imported Tab alone", () => {
    const text = [
      "import { h as render } from 'vue'",
      "import { Tab } from '@gild-ui/vue/Tabs'",
      "import { Other } from './other'",
      'const slots = {}',
      "render(Tab, { value: 'a' }, { secondaryAction: () => 'x' })",
      "render(Tab, null, { 'secondaryAction': () => 'x', ...slots })",
      'render(Tab, null, { secondaryAction() { return null } })',
      "render(Tab, { value: 'b' }, { icon: () => 'i' })",
      "render(Tab, { secondaryAction: 'prop' })",
      "render(Tab, null, () => 'x')",
      'render(Other, null, { secondaryAction: () => null })',
      "render('div', null, { secondaryAction: () => null })",
      'render()',
      'other(Tab, null, { secondaryAction: () => null })',
    ].join('\n')
    expect(placesOf(reportTab('src/render.ts', text)).map(({ line }) => line)).toEqual([5, 6, 7])
  })

  it('reports the slot in the template of a Vue component, through each spelling, past comments', () => {
    const text = [
      '<script setup lang="ts">',
      "import { Tab as FileTab } from '@gild-ui/vue'",
      '</script>',
      '<script lang="js">',
      'export default {}',
      '</script>',
      '<template>',
      '  <!-- <FileTab><template #secondaryAction /></FileTab> -->',
      '  <FileTab><template #secondaryAction>x</template></FileTab>',
      '  <file-tab>',
      '    <template v-slot:secondary-action="{ close }">x</template>',
      '  </file-tab>',
      '  <FileTab label="a" />',
      '  <FileTabs #secondaryAction />',
      '  <FileTab><template #secondaryActionBar>x</template></FileTab>',
      '  <FileTab>',
      '    <template #secondary-action/>',
    ].join('\n')
    expect(placesOf(reportTab('src/Files.vue', text)).map(({ line }) => line)).toEqual([9, 11, 17])
  })

  it('reads no template of a Vue component that imports no Tab, or has no template', () => {
    const imported =
      "<script setup>\nimport { Tab } from '@gild-ui/vue'\n// no secondaryAction here\n</script>\n"
    expect(reportTab('src/A.vue', imported)).toEqual([])
    const none =
      "<script setup>\nimport '@gild-ui/vue'\n</script>\n<template><Tab #secondaryAction /></template>"
    expect(reportTab('src/B.vue', none)).toEqual([])
  })

  it('reads only source files and Vue components that name the slot and Gild UI', () => {
    const tab = "import { Tab } from '@gild-ui/react'\nconst a = <Tab secondaryAction={1} />"
    expect(reportTab('src/notes.md', tab)).toEqual([])
    expect(reportTab('src/a.tsx', "import { Tab } from 'x'\n<Tab secondaryAction />")).toEqual([])
    expect(reportTab('src/a.tsx', "import { Tab } from '@gild-ui/react'\n<Tab />")).toEqual([])
    expect(placesOf(reportTab('src/a.jsx', tab))).toHaveLength(1)
  })

  it('reports a file it cannot read, at the script that does not parse', () => {
    const broken = "import { Tab } from '@gild-ui/react'\n<Tab secondaryAction={"
    expect(reportTab('src/a.tsx', broken)).toEqual([
      expect.objectContaining({ kind: 'report', line: 1, code: 'PARSE' }),
    ])
    const component = [
      '<template><Tab #secondary-action /></template>',
      '',
      '<script setup lang="ts">',
      "import { Tab } from '@gild-ui/vue'",
      'const = ',
      '</script>',
    ].join('\n')
    const [report] = reportTab('src/A.vue', component)
    expect(report).toMatchObject({ kind: 'report', line: 3, code: 'PARSE' })
    expect(report.kind === 'report' && report.message).toMatch(/^\[PARSE\] src\/A\.vue could not/)
  })
})

describe('planTab', () => {
  it('reports every file of the app, sorted by line, and nothing in an app that has none', () => {
    const app = appOf({
      'src/b.tsx': "import { Tab } from '@gild-ui/react'\n\n<Tab secondaryAction={1} />",
      'src/a.tsx': "import { Tab } from '@gild-ui/react'\n<Tab secondaryAction={1} />",
    })
    expect(planTab(app).map((change) => change.kind === 'report' && change.path)).toEqual([
      'src/a.tsx',
      'src/b.tsx',
    ])
    expect(planTab(appOf({}))).toEqual([])
  })
})
