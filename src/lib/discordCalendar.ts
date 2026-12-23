export const SESSION_LENGTH_MS = 60 * 60 * 1000

export const toCalendarTimestamp = (timeMs: number): string =>
    new Date(timeMs).toISOString().replace(/[-:]|\.\d{3}/g, '')
