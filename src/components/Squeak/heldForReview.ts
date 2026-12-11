export class HeldForReviewError extends Error {}

export const throwIfHeldForReview = (response?: { held?: boolean; message?: string }): void => {
    if (response?.held) throw new HeldForReviewError(response.message)
}
