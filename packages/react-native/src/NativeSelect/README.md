# NativeSelect

Not in `@gild-ui/react-native`: on a phone, choose from a list with [`Select`](../../../react/src/Select/README.md).

`NativeSelect` of `@gild-ui/react` is the browser's own `<select>`, styled: its value, its list and the way it opens are the browser's. A phone has no `<select>`, and React Native no picker of its own: the platform pickers of iOS and Android left React Native's core for a package of the community, which this package would have to depend on (a native module an app must link) for one component. The form a phone gives a choice from a list - a field that opens the list over the screen, to touch an option - is what `Select` draws on React Native (it measures its field and opens its list over the screen), so a second component of the same form would be the same component twice.

So `@gild-ui/react-native/NativeSelect` is no entry: a screen shared by the web and a phone chooses with `Select`, which takes the same field state of a `FormControl` on both, and renders this component on the web with `<Select native>`.
