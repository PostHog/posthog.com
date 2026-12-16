import { createContext } from 'react'

/** False while the demo's window is behind another in the stack. Demos hold their first frame until true. */
export const DemoActive = createContext(true)
