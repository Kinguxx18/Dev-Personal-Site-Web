export type Gallery = {
  select: (index: number) => void
  // Scrolls to a body reached with the keyboard (phones and tablets).
  reveal: (index: number) => void
  release: () => void
  step: (offset: number) => void
  destroy: () => void
}

export function createGallery(
  root: HTMLElement,
  onSelect: (index: number | null) => void,
): Gallery
