import assert from 'node:assert/strict'
import { once } from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { Worker } from 'node:worker_threads'

test('Markdown export skips missing HTML and reports write failures', async (t) => {
    const publicPath = fs.mkdtempSync(path.join(os.tmpdir(), 'markdown-'))
    t.after(() => fs.rmSync(publicPath, { recursive: true, force: true }))
    const page = path.join(publicPath, 'docs/example')
    fs.mkdirSync(page, { recursive: true })
    fs.writeFileSync(path.join(page, 'index.html'), '<main><h1>Example</h1><p>Body</p></main>')

    const exportPages = async () => {
        const slugs = ['/docs/example', '/missing']
        const worker = new Worker(new URL('./markdownWorker.ts', import.meta.url), {
            workerData: { slugs, publicPath, signpost: 'Site', docsSignpost: 'Docs' },
        })
        const [pages] = await once(worker, 'message')
        return pages
    }

    assert.deepEqual(await exportPages(), [['/docs/example', 'Example']])
    const output = page + '.md'
    assert.match(fs.readFileSync(output, 'utf8'), /^Docs[\s\S]*Body/)
    fs.unlinkSync(output)
    fs.mkdirSync(output)
    await assert.rejects(exportPages(), { code: 'EISDIR' })
})
