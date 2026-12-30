import { useSyncExternalStore } from 'components/UI/utils'

const TIM_RUNNER_STORAGE_KEY = 'tim-runner-mode-enabled'
const listeners = new Set<() => void>()
let unsavedTimRunnerMode: boolean | null = null

function readStoredTimRunnerMode(): boolean | null {
    try {
        const storedMode = window.localStorage.getItem(TIM_RUNNER_STORAGE_KEY)
        return storedMode === null ? null : storedMode === 'true'
    } catch {
        return null
    }
}

function didStoreTimRunnerMode(isEnabled: boolean): boolean {
    try {
        window.localStorage.setItem(TIM_RUNNER_STORAGE_KEY, isEnabled.toString())
        return true
    } catch {
        return false
    }
}

const getTimRunnerMode = (): boolean | null => unsavedTimRunnerMode ?? readStoredTimRunnerMode()

const setTimRunnerMode = (isEnabled: boolean): void => {
    unsavedTimRunnerMode = didStoreTimRunnerMode(isEnabled) ? null : isEnabled
    listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export function useTimRunnerMode(): {
    isTimRunnerOn: boolean
    hasSetTimRunnerMode: boolean
    setTimRunnerMode: (isEnabled: boolean) => void
} {
    const timRunnerMode = useSyncExternalStore(subscribe, getTimRunnerMode, () => null)
    return { isTimRunnerOn: timRunnerMode === true, hasSetTimRunnerMode: timRunnerMode !== null, setTimRunnerMode }
}
