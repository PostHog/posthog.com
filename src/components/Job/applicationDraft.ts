export type DraftAnswers = Record<string, string>

type StoredDraft = { savedAt: number; answers: DraftAnswers }

export const DRAFT_LIFETIME_DAYS = 30
const DRAFT_LIFETIME_MS = DRAFT_LIFETIME_DAYS * 24 * 60 * 60 * 1000
const KEY_PREFIX = 'job-application-draft-'

function readAnswers(key: string): DraftAnswers | null {
    try {
        const draft: StoredDraft | null = JSON.parse(window.localStorage.getItem(key) ?? 'null')
        return draft && draft.savedAt > Date.now() - DRAFT_LIFETIME_MS ? draft.answers : null
    } catch {
        return null
    }
}

function removeExpiredDrafts(): void {
    try {
        Object.keys(window.localStorage)
            .filter((key) => key.startsWith(KEY_PREFIX) && !readAnswers(key))
            .forEach((key) => window.localStorage.removeItem(key))
    } catch {
        return
    }
}

export function loadDraft(jobPostingId: string): DraftAnswers | null {
    removeExpiredDrafts()
    return readAnswers(KEY_PREFIX + jobPostingId)
}

export function saveDraftAnswer(jobPostingId: string, path: string, answer: string): boolean {
    const key = KEY_PREFIX + jobPostingId
    const draft: StoredDraft = { savedAt: Date.now(), answers: { ...readAnswers(key), [path]: answer } }
    try {
        window.localStorage.setItem(key, JSON.stringify(draft))
        return true
    } catch {
        return false
    }
}

export function clearDraft(jobPostingId: string): void {
    try {
        window.localStorage.removeItem(KEY_PREFIX + jobPostingId)
    } catch {
        return
    }
}
