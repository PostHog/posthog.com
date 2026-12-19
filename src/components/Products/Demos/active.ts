import { createContext } from 'react'

/** False while the demo's window is behind another in the stack. Demos hold their first frame until true. */
export const DemoActive = createContext(true)

/** True for a preview of a demo, such as a slide beside the current one in the carousel. Demos show their last frame. */
export const DemoResting = createContext(false)
