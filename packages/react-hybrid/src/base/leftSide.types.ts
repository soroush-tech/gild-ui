// The declaration of the seam that follows the side the platform lays a `left` out from: its web file
// and its `.native` file are both annotated with this type.

/**
 * `fromLeft`, or `fromRight` where the platform lays a `left` out from the right: a phone in a
 * right-to-left app that swaps left and right (the platform's default); never the web, whose `left` is
 * the left in either direction. A move by a transform, which no direction turns, follows it.
 */
export type ByLeftSide = <T>(fromLeft: T, fromRight: T) => T
