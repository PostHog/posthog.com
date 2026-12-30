import { useSyncExternalStore } from 'components/UI/utils'

const TIM_RUNNER_STORAGE_KEY = 'tim-runner-mode-enabled'
const listeners = new Set<() => void>()
let unsavedTimRunnerMode: boolean | null = null

function readStoredTimRunnerMode(): boolean {
    try {
        return window.localStorage.getItem(TIM_RUNNER_STORAGE_KEY) === 'true'
    } catch {
        return false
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

const getTimRunnerMode = (): boolean => unsavedTimRunnerMode ?? readStoredTimRunnerMode()

const setTimRunnerMode = (isEnabled: boolean): void => {
    unsavedTimRunnerMode = didStoreTimRunnerMode(isEnabled) ? null : isEnabled
    listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

export function useTimRunnerMode(): [boolean, (isEnabled: boolean) => void] {
    return [useSyncExternalStore(subscribe, getTimRunnerMode, () => false), setTimRunnerMode]
}
