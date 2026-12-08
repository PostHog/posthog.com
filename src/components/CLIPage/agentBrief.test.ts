// Fails when the CLI docs change and the brief (/cli.md) or the page's install commands don't:
// code tokens, shell commands, install commands, and linked docs pages (not anchors).
// Run: pnpm test:agent-briefs
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, test } from 'node:test'

import { buildCliBrief } from './agentBrief.ts'
import { INSTALL_OPTIONS } from './install.ts'

const root = path.resolve(import.meta.dirname, '../../..')
const docsDir = path.join(root, 'contents/docs')

const docs = fs
    .readdirSync(docsDir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && /\.mdx?$/.test(entry.name))
    .map((entry) => fs.readFileSync(path.join(entry.parentPath, entry.name), 'utf8'))
    .join('\n')
const installSnippet = fs.readFileSync(path.join(docsDir, 'error-tracking/_snippets/cli/hog-install.mdx'), 'utf8')

const brief = buildCliBrief('2026-01-01')
const prose = brief.replace(/```[\s\S]*?```/g, '')

describe('CLI agent brief', () => {
    test('every install command is in the docs install snippet', () => {
        const missing = INSTALL_OPTIONS.filter(({ code }) => !installSnippet.includes(code)).map(({ code }) => code)
        assert.deepEqual(missing, [], `not in hog-install.mdx any more: ${missing.join(', ')}`)
    })

    test('every inline code token appears in the docs', () => {
        const tokens = [...prose.matchAll(/`([^`]+)`/g)].map((match) => match[1])
        assert.ok(tokens.length > 10, 'expected the brief to name its commands')
        const missing = tokens.filter((token) => !docs.includes(token))
        assert.deepEqual(missing, [], `not in the docs any more: ${missing.join(', ')}`)
    })

    test('every shell command appears in the docs', () => {
        const commands = [...brief.matchAll(/```bash\n([\s\S]*?)```/g)].map((match) => match[1].trim())
        assert.ok(commands.length > 0)
        const missing = commands.filter((command) => !docs.includes(command))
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
