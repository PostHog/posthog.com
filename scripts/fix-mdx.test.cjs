const assert = require('node:assert/strict')
const { test } = require('node:test')
const { enforceSpacingRules } = require('./fix-mdx.js')

test('keeps two blank lines inside a fenced code block', () => {
    const input = [
        'Intro',
        '',
        '```python',
        'RETRYABLE_CODES = {"network_error", "idempotency_key_in_flight", "throttled", "delivery_unavailable"}',
        '',
        '',
        '@shared_task(bind=True, max_retries=5)',
        '```',
        '',
    ].join('\n')

    const output = enforceSpacingRules(input)

    assert.match(
        output,
        /RETRYABLE_CODES = \{"network_error", "idempotency_key_in_flight", "throttled", "delivery_unavailable"\}\n\n\n@shared_task\(bind=True, max_retries=5\)/
    )
})

test('collapses repeated blank lines outside a code block', () => {
    const input = 'A paragraph.\n\n\nNext paragraph.\n'
    const output = enforceSpacingRules(input)

    assert.equal(output, 'A paragraph.\n\nNext paragraph.\n')
})

test('still inserts one blank line after a heading outside a code block', () => {
    const input = '# Title\nA paragraph.\n'
    const output = enforceSpacingRules(input)

    assert.equal(output, '# Title\n\nA paragraph.\n')
})

test('leaves a heading inside a fence unchanged', () => {
    const input = '```markdown\n# Title\nA paragraph.\n```\n'
    const output = enforceSpacingRules(input)

    assert.equal(output, input)
})
