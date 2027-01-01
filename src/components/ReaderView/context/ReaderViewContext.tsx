import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { useWindow } from '../../../context/Window'
import { MenuItem } from '../../../context/App'
import { useApp } from '../../../context/App'

interface ReaderViewContextType {
    isNavVisible: boolean
    isTocVisible: boolean
    isNarrow: boolean
    isWidthMeasured: boolean
    setContainerWidth: (width: number | null) => void
    fullWidthContent: boolean
    setFullWidthContent: (value: boolean) => void
    backgroundImage: string | null
    toggleNav: () => void
    toggleToc: () => void
    setBackgroundImage: (image: string | null) => void
    hasMounted: boolean
}

const ReaderViewContext = createContext<ReaderViewContextType | undefined>(undefined)

const isLabel = (item: any) => !item?.url && item?.name

const SIDEBAR_PINNED_KEY = 'reader-sidebar-pinned'
const NARROW_READER_BREAKPOINT = 672 // 42rem; matches @2xl/app-reader
// Declaring here as a variable lets it survive re-renders - navigating between pages will not reset it.
let persistedPinnedMemory: boolean | null = null

const readPersistedPinned = (): boolean | null => {
    if (typeof window === 'undefined') return null
    if (persistedPinnedMemory !== null) return persistedPinnedMemory
    const raw = localStorage.getItem(SIDEBAR_PINNED_KEY)
    if (raw === 'true') persistedPinnedMemory = true
    if (raw === 'false') persistedPinnedMemory = false
    if (persistedPinnedMemory !== null) return persistedPinnedMemory
    return null
}

export function ReaderViewProvider({
    children,
    defaultNavVisible,
}: {
    children: React.ReactNode
    defaultNavVisible?: boolean
}) {
    const { appWindow } = useWindow()
    // The reader only needs to know which side of the responsive breakpoint it
    // is on. Storing every measured pixel would re-render the whole reader for
    // every ResizeObserver tick while someone drags the window edge.
    const [measuredNarrow, setMeasuredNarrow] = useState<boolean | null>(null)
    const setContainerWidth = useCallback((width: number | null) => {
        setMeasuredNarrow(width === null ? null : width < NARROW_READER_BREAKPOINT)
    }, [])
    const appWindowWidth = appWindow?.size?.width
    // @2xl breakpoint for sidebar visibility (equivalent to @2xl/app-reader used in CSS)
    const isWideEnoughForSidebar =
        measuredNarrow !== null ? !measuredNarrow : !!appWindowWidth && appWindowWidth >= NARROW_READER_BREAKPOINT
    // Below the @2xl threshold the inline sidebar rail eats too much of the
    // reading column, so on mobile we hide it entirely and swap in a floating
    // control cluster + off-canvas drawer. Only treat as narrow once the reader
    // is measured, which happens in a layout effect before the first paint. The
    // window width is 0 on the server and real in the browser, so a fallback to
    // it makes the first client render differ from the server HTML on phones,
    // and React then discards that HTML and renders the full page again.
    const isNarrow = measuredNarrow === true
    const isWidthMeasured = measuredNarrow !== null
    const [isNavVisible, setIsNavVisible] = useState<boolean>(defaultNavVisible ?? persistedPinnedMemory ?? true)
    const [navUserToggled, setNavUserToggled] = useState(persistedPinnedMemory !== null)
    // @6xl breakpoint is 72rem = 1152px
    const isLarge = appWindow?.size?.width && appWindow?.size?.width >= 1152
    const [isTocVisible, setIsTocVisible] = useState(true)
    const [tocUserToggled, setTocUserToggled] = useState(false)
    const [fullWidthContent, setFullWidthContent] = useState(false)
    const [backgroundImage, setBackgroundImage] = useState<string | null>(null)
    const [hasMounted, setHasMounted] = useState(false)
    const [persistedStateLoaded, setPersistedStateLoaded] = useState(persistedPinnedMemory !== null)

    // Hydrate persisted state after mount
    useEffect(() => {
        const persisted = readPersistedPinned()
        if (persisted !== null) {
            setIsNavVisible(persisted)
            setNavUserToggled(true)
        }
        const savedBackground = localStorage.getItem('background-image')
        if (savedBackground) setBackgroundImage(savedBackground)
        setPersistedStateLoaded(true)
    }, [])

    const toggleNav = useCallback(() => {
        setNavUserToggled(true)
        setIsNavVisible((prev) => {
            const next = !prev
            persistedPinnedMemory = next
            if (typeof window !== 'undefined') {
                localStorage.setItem(SIDEBAR_PINNED_KEY, String(next))
            }
            return next
        })
    }, [])

    const toggleToc = useCallback(() => {
        setTocUserToggled(true)
        setIsTocVisible((prev) => !prev)
    }, [])

    // Reset ToC toggle state when path changes (Nav stays sticky — persisted to localStorage)
    useEffect(() => {
        setTocUserToggled(false)
    }, [appWindow?.path])

    const handleBackgroundImageChange = useCallback((image: string | null) => {
        setBackgroundImage(image)
        if (typeof window !== 'undefined') {
            if (image) {
                localStorage.setItem('background-image', image)
            } else {
                localStorage.removeItem('background-image')
            }
        }
    }, [])

    useEffect(() => {
        const storedFullWidthContent = localStorage.getItem('fullWidthContent')
        if (storedFullWidthContent) {
            setFullWidthContent(storedFullWidthContent === 'true')
        }
    }, [])

    useEffect(() => {
        localStorage.setItem('fullWidthContent', fullWidthContent.toString())
    }, [fullWidthContent])

    // Monitor container size and update ToC visibility
    useEffect(() => {
        if (!appWindow?.size?.width) return

        // Only update ToC visibility if user hasn't manually toggled it
        if (!tocUserToggled) {
            setIsTocVisible(!!isLarge)
        }
    }, [isLarge])

    // Monitor container size and update Nav visibility
    useEffect(() => {
        if (!persistedStateLoaded) return
        if (!appWindow?.size?.width) return

        // Only update Nav visibility if user hasn't manually toggled it
        if (!navUserToggled) {
            setIsNavVisible(!!isWideEnoughForSidebar)
        }
    }, [isWideEnoughForSidebar, navUserToggled, persistedStateLoaded])

    // Enable transitions after the initial render has painted.
    useEffect(() => {
        requestAnimationFrame(() => {
            setHasMounted(true)
        })
    }, [])

    const value = {
        isNavVisible,
        isTocVisible,
        isNarrow,
        isWidthMeasured,
        setContainerWidth,
        fullWidthContent,
        setFullWidthContent,
        backgroundImage,
        toggleNav,
        toggleToc,
        setBackgroundImage: handleBackgroundImageChange,
        hasMounted,
    }

    return <ReaderViewContext.Provider value={value}>{children}</ReaderViewContext.Provider>
}

export function useReaderView() {
    const context = useContext(ReaderViewContext)
    if (context === undefined) {
        throw new Error('useReaderView must be used within a ReaderViewProvider')
    }
    return context
}
