import fs from 'node:fs'
import path from 'node:path'
import { parentPort, workerData } from 'node:worker_threads'
import { convertHtmlToAgentMarkdown, extractTitleFromHtml } from './turndownService.ts'

const { slugs, publicPath, signpost, docsSignpost } = workerData
const pages: Array<[string, string]> = []

for (const slug of slugs) {
    let html: string
    try {
        html = fs.readFileSync(path.join(publicPath, slug, 'index.html'), 'utf8')
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue
        throw error
    }

    const title = extractTitleFromHtml(html)
    const header = slug.startsWith('/docs/') ? docsSignpost : signpost
    const markdown = convertHtmlToAgentMarkdown(html, title, slug)
    fs.writeFileSync(path.join(publicPath, `${slug}.md`), header + markdown)
    pages.push([slug, structuredClone(title)])
}

parentPort!.postMessage(pages)
