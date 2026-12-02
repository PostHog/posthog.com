/**
 * The agent brief (/slack.md) copies a few facts from the Slack docs. These tests fail when the docs
 * change and the brief doesn't: every `code` token in the brief must still appear in the docs, and
 * every docs page it links to must still exist.
 *
 * Run: node --test src/components/SlackApp/agentBrief.test.ts
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, test } from 'node:test'

import { buildSlackBrief } from './agentBrief.ts'

const root = path.resolve(import.meta.dirname, '../../..')
const docsDir = path.join(root, 'contents/docs')
const slackDocsDir = path.join(docsDir, 'slack')

const sources = fs
    .readdirSync(slackDocsDir)
    .map((name) => fs.readFileSync(path.join(slackDocsDir, name), 'utf8'))
    .join('\n')

const brief = buildSlackBrief('2026-01-01')
const prose = brief.replace(/```[\s\S]*?```/g, '')

describe('Slack agent brief', () => {
    test('every inline code token appears in the Slack docs', () => {
        const tokens = [...prose.matchAll(/`([^`]+)`/g)].map((match) => match[1])
        assert.ok(tokens.length > 0)
        const missing = tokens.filter((token) => !sources.includes(token))
        assert.deepEqual(missing, [], `not in the docs any more: ${missing.join(', ')}`)
    })

    test('every example prompt appears in the Slack docs', () => {
        const prompts = [...brief.matchAll(/```\n([\s\S]*?)```/g)].map((match) => match[1].trim())
        assert.ok(prompts.length > 0)
        const missing = prompts.filter((prompt) => !sources.includes(prompt))
        assert.deepEqual(missing, [], `not in the docs any more: ${missing.join(', ')}`)
    })

    test('every linked docs page exists', () => {
        const slugs = [...brief.matchAll(/https:\/\/posthog\.com\/docs\/([\w/-]+?)(?:\.md)?(?=[\s)#]|$)/gm)].map(
            (match) => match[1]
        )
        assert.ok(slugs.length > 0)
        const missing = slugs.filter(
            (slug) =>
                !['.mdx', '.md', '/index.mdx', '/index.md'].some((ext) => fs.existsSync(path.join(docsDir, slug + ext)))
        )
        assert.deepEqual(missing, [], `linked docs pages that do not exist: ${missing.join(', ')}`)
    })
})
