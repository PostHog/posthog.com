const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'reverb.md'),
    'utf8'
)

// Mirrors the SellerSales endpoint in products/warehouse_sources/sources/reverb/settings.py in PostHog/posthog-private.
// It reads GET /api/sales/seller and has no `incremental_fields`, so it syncs with full refresh.
const section = (heading) => DOC.split(`## ${heading}`)[1].split('\n## ')[0]

test('Reverb doc overview names promotional sales', () => {
    const overview = DOC.split('## Prerequisites')[0]
    assert.match(overview, /promotional sales/)
})

test('Reverb doc explains that SellerSales is a full refresh table from the seller sales endpoint', () => {
    const tables = section('Supported tables')
    assert.match(tables, /`SellerSales`/)
    assert.match(tables, /full refresh/)
    assert.match(tables, /\/api\/sales\/seller/)
})
