import { useEffect, useRef, useState } from 'react'

/** The size of an element, kept up to date as it resizes. */
export function useSize<T extends HTMLElement>(fallback: { width: number; height: number }) {
    const ref = useRef<T>(null)
    const [size, setSize] = useState(fallback)
    useEffect(() => {
        const element = ref.current
        if (!element || typeof ResizeObserver === 'undefined') return
        const observer = new ResizeObserver(([entry]) =>
            setSize({ width: Math.round(entry.contentRect.width), height: Math.round(entry.contentRect.height) })
        )
        observer.observe(element)
        return () => observer.disconnect()
    }, [])
    return [ref, size] as const
}
