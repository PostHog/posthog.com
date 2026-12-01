export type CopyStatus = 'idle' | 'copied' | 'failed'

export const COPIED_RESET_MS = 2000

export function formatPromptForClipboard(prompt: string, skill?: string): string {
    return skill ? `Using the PostHog ${skill} skill: ${prompt}` : prompt
}

export function writeClipboardText(
    text: string,
    nav: { clipboard?: { writeText?: (value: string) => Promise<void> } } | undefined = typeof navigator !== 'undefined'
        ? navigator
        : undefined
): Promise<void> {
    if (!nav?.clipboard?.writeText) {
        return Promise.reject(new Error('Clipboard API unavailable'))
    }
    return nav.clipboard.writeText(text)
}

export type CopyControllerOptions = {
    writeText: (text: string) => Promise<void>
    onStatusChange: (status: CopyStatus) => void
    setTimer?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>
    clearTimer?: (id: ReturnType<typeof setTimeout>) => void
    resetMs?: number
}

export type CopyController = {
    copy: (text: string) => void
    dispose: () => void
}

export function createCopyController({
    writeText,
    onStatusChange,
    setTimer = (fn, ms) => setTimeout(fn, ms),
    clearTimer = (id) => clearTimeout(id),
    resetMs = COPIED_RESET_MS,
}: CopyControllerOptions): CopyController {
    let attempt = 0
    let timerId: ReturnType<typeof setTimeout> | null = null

    const scheduleReset = (): void => {
        if (timerId !== null) {
            clearTimer(timerId)
        }
        timerId = setTimer(() => {
            timerId = null
            onStatusChange('idle')
        }, resetMs)
    }

    return {
        copy(text: string): void {
            const currentAttempt = ++attempt
            writeText(text)
                .then(() => {
                    if (currentAttempt !== attempt) {
                        return
                    }
                    onStatusChange('copied')
                    scheduleReset()
                })
                .catch(() => {
                    if (currentAttempt !== attempt) {
                        return
                    }
                    onStatusChange('failed')
                    scheduleReset()
                })
        },
        dispose(): void {
            attempt += 1
            if (timerId !== null) {
                clearTimer(timerId)
                timerId = null
            }
        },
    }
}
