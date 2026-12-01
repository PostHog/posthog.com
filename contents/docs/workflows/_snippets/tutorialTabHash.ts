export function decodeFragmentId(hash: string): string | null {
    const raw = hash.startsWith('#') ? hash.slice(1) : hash
    if (!raw) {
        return null
    }
    try {
        return decodeURIComponent(raw)
    } catch {
        return raw
    }
}

export type ResolveTabIndexInput = {
    tabs: readonly string[]
    search: string
    hash: string
    findPanelIndexById: (id: string) => number
}

export function resolveTabIndexFromUrl({ tabs, search, hash, findPanelIndexById }: ResolveTabIndexInput): {
    index: number
    targetId: string | null
} {
    const targetId = decodeFragmentId(hash)
    if (targetId) {
        const panelIndex = findPanelIndexById(targetId)
        if (panelIndex >= 0 && panelIndex < tabs.length) {
            return { index: panelIndex, targetId }
        }
    }

    const tabParam = new URLSearchParams(search).get('tab')
    if (tabParam) {
        const paramIndex = tabs.indexOf(tabParam)
        if (paramIndex >= 0) {
            return { index: paramIndex, targetId: null }
        }
    }

    return { index: 0, targetId: null }
}
