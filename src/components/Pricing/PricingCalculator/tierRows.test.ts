import assert from 'node:assert/strict'
import { test } from 'node:test'

import { freeAllowance, tierRows } from './tierRows.ts'

const tier = (up_to: number | null, unit_amount_usd: string) => ({ up_to, unit_amount_usd })

test('labels each tier and finds the free allowance agents are told about', () => {
    const tiers = [tier(1_000_000, '0'), tier(2_000_000, '0.0001'), tier(null, '0.000045')]

    assert.deepEqual(tierRows(tiers, 'request'), {
        volumeHeader: 'Monthly volume',
        rows: [
            { volume: 'First 1,000,000', price: 'Free' },
            { volume: '1,000,001 – 2,000,000', price: '$0.0001' },
            { volume: 'Above 2,000,000', price: '$0.000045' },
        ],
    })
    assert.deepEqual(freeAllowance(tiers), { upTo: 1_000_000, thenFrom: '$0.0001' })
})

test('reports no free allowance for a plan that charges from the first unit', () => {
    const flatTiers = [tier(null, '0.01')]

    assert.deepEqual(tierRows(flatTiers, 'credit'), {
        volumeHeader: 'Volume',
        rows: [{ volume: 'Every credit', price: '$0.01' }],
    })
    assert.equal(freeAllowance(flatTiers), null)
    assert.equal(freeAllowance([tier(1_000, '0.01'), tier(null, '0.005')]), null)
})
