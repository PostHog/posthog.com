import type { BillingTier } from './calculatorLogic.ts'

export interface TierRow {
    volume: string
    price: string
}

const formatVolume = (n: number): string => n.toLocaleString('en-US')

export const formatTierPrice = (usd: string): string => {
    const num = parseFloat(usd)
    if (num === 0) return 'Free'
    if (num >= 1) return `$${num.toFixed(2)}`
    return `$${num}`
}

export const pluralUnit = (unit: string): string => {
    if (unit === 'GB') return unit
    return /(s|x|ch|sh)$/.test(unit) ? `${unit}es` : `${unit}s`
}

/** The free monthly allowance and the first paid price, or null for a plan with no free tier. */
export const freeAllowance = (tiers: BillingTier[]): { upTo: number; thenFrom?: string } | null => {
    const free = tiers.find((tier) => parseFloat(tier.unit_amount_usd) === 0 && tier.up_to !== null)
    if (!free?.up_to) return null
    const firstPaid = tiers.find((tier) => parseFloat(tier.unit_amount_usd) > 0)
    return { upTo: free.up_to, thenFrom: firstPaid && formatTierPrice(firstPaid.unit_amount_usd) }
}

/**
 * The volume bands and prices of a billing plan, labeled for a reader rather than a slider. `/pricing.md` and the
 * agents' copy of each docs price calculator both read these rows, so the two always describe a tier the same way.
 */
export const tierRows = (tiers: BillingTier[], unit: string): { volumeHeader: string; rows: TierRow[] } => {
    // A GB-month already includes the months, and one unbounded tier has no volume bands
    const singleTier = tiers.length === 1 && tiers[0].up_to === null
    const volumeHeader = singleTier || unit.endsWith('-month') ? 'Volume' : 'Monthly volume'

    const rows = tiers.map((tier, i) => {
        const price = formatTierPrice(tier.unit_amount_usd)
        const prevUpTo = i > 0 ? tiers[i - 1].up_to ?? 0 : 0

        if (singleTier) return { volume: `Every ${unit}`, price }
        if (tier.up_to === null) return { volume: `Above ${formatVolume(prevUpTo)}`, price }
        if (parseFloat(tier.unit_amount_usd) === 0) return { volume: `First ${formatVolume(tier.up_to)}`, price }
        return { volume: `${formatVolume(prevUpTo + 1)} – ${formatVolume(tier.up_to)}`, price }
    })

    return { volumeHeader, rows }
}
