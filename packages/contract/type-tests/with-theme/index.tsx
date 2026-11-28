// A class component cannot call hooks: `withTheme` hands it the registered theme type.
import { Component } from 'react'
import { withTheme } from '@gild-ui/react/withTheme'
import { themes } from '../shared/themes'

class Chart extends Component<{ title: string; theme: typeof themes.light }> {
  render() {
    const grid: string = this.props.theme.chart.grid
    return `${this.props.title} ${grid}`
  }
}

export const ThemedChart = withTheme(Chart)
export const chart = <ThemedChart title="sales" />

// `withStyle(sheet)` is the same for the entries of a sheet: it hands a class component `styles`.
import { StyleSheet, type StyleOverride } from '@gild-ui/react'
import { withStyle } from '@gild-ui/react/withStyle'

const sheet = StyleSheet.create(() => ({ card: { padding: 8 } }))

class Panel extends Component<{ title: string; styles: { card: StyleOverride } }> {
  render() {
    return `${this.props.title}`
  }
}

export const StyledPanel = withStyle(sheet)(Panel)
export const panel = <StyledPanel title="sales" />

class Wrong extends Component<{ styles: { missing: StyleOverride } }> {
  render() {
    return null
  }
}

// @ts-expect-error -- the sheet has no entry named "missing"
export const wrong = withStyle(sheet)(Wrong)
