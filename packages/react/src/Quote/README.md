# Quote

A `View` with a fixed 2px primary border on the side its text starts - the left, and the right in a
right-to-left page - used for terminal readouts and markdown blockquotes.

Server component: it renders in a React Server Component, with no client code.

## Props

Accepts all `ViewProps` - spacing (`p`, `m`, ...), layout, `bg` (→ `theme.background`),
`borderRadius` (→ `theme.radii`), and so on. Only that border is fixed by the component; every
other visual is a passthrough View prop.

```tsx
<Quote bg="terminal" p={3} borderRadius="md">
  <Typography variant="body1" color="secondary">
    Quoted content
  </Typography>
</Quote>
```
