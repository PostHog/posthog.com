import fs from 'node:fs'
import path from 'node:path'
import { parentPort, workerData } from 'node:worker_threads'
import { convertHtmlToAgentMarkdown, extractTitleFromHtml } from './turndownService.ts'

const { slugs, publicPath, signpost, docsSignpost } = workerData

const convertPage = (slug: string): [string, string] => {
    const html = fs.readFileSync(path.join(publicPath, slug, 'index.html'), 'utf8')
    const title = extractTitleFromHtml(html)
    const header = slug.startsWith('/docs/') ? docsSignpost : signpost
    const markdown = convertHtmlToAgentMarkdown(html, title, slug)
    fs.writeFileSync(path.join(publicPath, `${slug}.md`), header + markdown)
    return [slug, structuredClone(title)]
}

const convertBatch = (batch: string[] | null) => {
    if (batch === null) return parentPort!.close()
    parentPort!.postMessage(batch.map(convertPage))
}

parentPort!.on('message', convertBatch)
convertBatch(slugs)
