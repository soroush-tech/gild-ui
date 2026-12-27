# The testing entry

`@gild-ui/react/testing` holds helpers for the unit tests of an app that uses the library.

```ts
import { installPopover } from '@gild-ui/react/testing'
```

## `installPopover()`

jsdom implements none of the HTML Popover API, so a component built on a popover (`Drawer`) does not open there. `installPopover()` installs a stand-in on the test document: the open state is a data attribute, a closed popover is hidden the way the browser hides it, Escape closes the open `auto` popovers, and a `popovertarget` button acts on its target. It fires `toggle` events with the old and the new state. It does nothing where the real API exists, and returns a function that removes it again.

```ts
let remove: () => void
beforeEach(() => {
  remove = installPopover()
})
afterEach(() => remove())
```

The top layer, clicks outside a popover and focus stay with a real browser: test those in one.

## Configure the engine, and use a current jsdom

Import the setup module of your app (the module that calls `configure`, and `setup()` at its end) first in the setup file of your tests, and in the `preview` of Storybook if you use it, or the engine warns that `configure` was never called, and renders its own defaults.

The styles are in cascade layers (`@layer`) and the theme is CSS variables. `getComputedStyle` and `toHaveStyle` read them in jsdom 31 or later; an older jsdom does not apply a rule inside a layer, so a test that asserts on a style fails there. jsdom also keeps its own viewport of 1024px for media queries, whatever `window.innerWidth` says: `@media (max-width: 1024px)` always matches, and a component hidden by it is hidden for a query by role (`{ hidden: true }`).
