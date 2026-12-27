// Portfolio -> Universe: capture() before navigating, open() once it is mounted.
export function capture(): Promise<void>
export function open(): Promise<void>

// Universe -> portfolio: leave() before navigating, close() once it is unmounted.
export function leave(): Promise<void>
export function close(): Promise<void>
