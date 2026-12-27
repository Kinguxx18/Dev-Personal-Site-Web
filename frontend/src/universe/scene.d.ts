export const Scene: {
  // Starts drawing on a canvas and returns a function that stops it.
  attach: (canvas: HTMLCanvasElement) => () => void
  // Resolves with false when the browser has no WebGL2.
  ready: Promise<boolean>
}
