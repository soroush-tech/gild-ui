// Neutral stand-ins for the pictures of examples - the catalog's, the stories', a tool's - as data
// URLs, so they show wherever an example renders, with no file for an app to serve. Their greys are
// CSS colour keywords: hex values are the theme's alone.

const svg = (viewBox: string, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`
  )}`

/** A picture: a framed landscape, two mountains under a sun, small in the middle of light grey, so a
 * wide crop (`objectFit="cover"`) still shows all of it. */
export const placeholderImage = svg(
  '0 0 96 72',
  '<rect width="96" height="72" fill="gainsboro"/>' +
    '<rect x="31" y="23" width="34" height="26" rx="4" fill="none" stroke="gray" stroke-width="2"/>' +
    '<circle cx="56" cy="31" r="3" fill="gray"/>' +
    '<path d="M35 47 44 33.5 52 47Z" fill="gray"/>' +
    '<path d="M49 47 56 39 62 47Z" fill="gray"/>'
)

/** A person: head and shoulders, on light grey. */
export const placeholderAvatar = svg(
  '0 0 64 64',
  '<rect width="64" height="64" fill="lightgray"/>' +
    '<path d="M17 38c0-14 6-23 15-23s15 9 15 23v8H17z" fill="gray"/>' +
    '<ellipse cx="32" cy="29" rx="9" ry="11" fill="whitesmoke"/>' +
    '<rect x="28" y="37" width="8" height="9" fill="gainsboro"/>' +
    '<path d="M11 64c0-11 9-18 21-18s21 7 21 18z" fill="dimgray"/>'
)
