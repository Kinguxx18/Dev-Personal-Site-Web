export const Sounds: {
  isOn: () => boolean
  toggle: () => void
  // Turns the sounds on with the music, unless the visitor already chose.
  follow: () => void
}
