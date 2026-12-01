import assert from 'node:assert/strict'
import test from 'node:test'

import { decodeFragmentId, resolveTabIndexFromUrl } from './tutorialTabHash.ts'

const TABS = ['With your agent', 'By hand'] as const

test('decodeFragmentId strips leading # and decodes URI components', () => {
    assert.equal(decodeFragmentId('#9-test-it'), '9-test-it')
    assert.equal(decodeFragmentId(''), null)
    assert.equal(decodeFragmentId('#'), null)
    assert.equal(decodeFragmentId('#step%20one'), 'step one')
})

test('fragment hash selects the panel that owns the target heading over the default tab', () => {
    const result = resolveTabIndexFromUrl({
        tabs: TABS,
        search: '',
        hash: '#9-test-it',
        findPanelIndexById: (id) => (id === '9-test-it' ? 1 : -1),
    })

    assert.deepEqual(result, { index: 1, targetId: '9-test-it' })
})

test('tab query param selects the matching tab when no panel owns the hash', () => {
    const result = resolveTabIndexFromUrl({
        tabs: TABS,
        search: '?tab=By+hand',
        hash: '',
        findPanelIndexById: () => -1,
    })

    assert.deepEqual(result, { index: 1, targetId: null })
})

test('falls back to tab 0 when neither hash nor tab param matches', () => {
    const result = resolveTabIndexFromUrl({
        tabs: TABS,
        search: '?tab=Unknown',
        hash: '#nonexistent',
        findPanelIndexById: () => -1,
    })

    assert.deepEqual(result, { index: 0, targetId: null })
})
