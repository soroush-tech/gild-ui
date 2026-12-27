// The `data-*` attributes of the web as a phone takes them, for every package that draws a component of
// the web with React Native's views. A view has no `data-*` props: it takes them as one `dataSet`, which
// react-native-web writes back as `data-*` attributes on the web build of an app, and which a native view
// ignores. `data-testid` is the one with a name of its own on a phone (`testID`), so it stays.

/** `data-source-line` is `sourceLine`, as the `dataset` of an element of the web names it. */
const keyOf = (attribute: string) =>
  attribute
    .slice('data-'.length)
    .replaceAll(/-([a-z])/g, (_, letter: string) => letter.toUpperCase())

const isData = (name: string) => name.startsWith('data-') && name !== 'data-testid'

/** Props that may hold `data-*` attributes and a phone's `dataSet`. */
export type DataSetProps = Record<string, unknown> & { dataSet?: Readonly<Record<string, unknown>> }

/**
 * The props with each `data-*` attribute but `data-testid` moved into `dataSet`, over the `dataSet` given
 * with them. An attribute whose value is `undefined` is left out, and with no attribute to move the props
 * are returned as they are.
 */
export const toDataSet = (props: Readonly<DataSetProps>): DataSetProps => {
  const entries = Object.entries(props)
  if (!entries.some(([name]) => isData(name))) return props
  const moved = entries.filter(([name, value]) => isData(name) && value !== undefined)
  return {
    ...Object.fromEntries(entries.filter(([name]) => !isData(name))),
    dataSet: {
      ...props.dataSet,
      ...Object.fromEntries(moved.map(([name, value]) => [keyOf(name), value])),
    },
  }
}
