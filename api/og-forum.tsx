import fs from 'fs'
import path from 'path'
import React from 'react'
import type { Renderer } from 'takumi-js/node'
import { createTakumiRenderer, renderOgJpeg } from '../gatsby/og/takumi'
import { ForumOg } from '../src/templates/OG/forum'

// Forum posts are not built as pages: every post is served from one shell page, so link previews
// all said "Forum". vercel.json sends link-preview bots to ?format=html, which returns the post's
// own title and description tags. Those tags point at this function again for the image.

const DEFAULT_IMAGE = '/images/og/default.png'
const imagesDir = path.join(__dirname, '../src/templates/OG/images')

// vercel.json includes these files and the fonts in the function bundle. Vercel cannot find them by itself.
const images = [
    { src: 'grass', data: fs.readFileSync(path.join(imagesDir, 'grass.jpg')) },
    { src: 'detective-hog', data: fs.readFileSync(path.join(imagesDir, 'detective-hog.png')) },
    { src: 'logo', data: fs.readFileSync(path.join(__dirname, '../static/brand/posthog-logo.svg')) },
]

// One renderer per warm instance.
let renderer: Promise<Renderer> | undefined
const getRenderer = () => (renderer ??= createTakumiRenderer())

type Post = { subject: string; body?: string }

const STRAPI_TIMEOUT_MS = 4000

const getPost = async (permalink: string): Promise<Post | null> => {
    const host = process.env.GATSBY_SQUEAK_API_HOST
    if (!host) throw new Error('GATSBY_SQUEAK_API_HOST is not set')
    const url = new URL('/api/questions', host)
    url.searchParams.set('filters[permalink][$eq]', permalink)
    url.searchParams.set('fields[0]', 'subject')
    url.searchParams.set('fields[1]', 'body')
    // Stop waiting before the bot or Vercel gives up, so the handler can still send its fallback.
    const response = await fetch(url, { signal: AbortSignal.timeout(STRAPI_TIMEOUT_MS) })
    if (!response.ok) throw new Error(`Question request failed: ${response.status}`)
    const json = await response.json()
    const post = json?.data?.[0]?.attributes
    return post?.subject ? post : null
}

const DESCRIPTION_LENGTH = 200

// The post body is Markdown. A preview needs a short line of plain text.
const plainExcerpt = (markdown = '') => {
    const text = markdown
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/<[^>]+>/g, ' ')
        .replace(/[#>*_`~|]/g, '')
        .replace(/\s+/g, ' ')
        .trim()
    if (text.length <= DESCRIPTION_LENGTH) return text
    const cut = text.slice(0, DESCRIPTION_LENGTH)
    return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : DESCRIPTION_LENGTH)}…`
}

const escapeHtml = (text: string) =>
    text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')

// The tags a link preview reads. Browsers never get this page: vercel.json sends only link-preview bots here.
const previewHtml = (origin: string, permalink: string, post: Post) => {
    const pageUrl = `${origin}/forum/p/${encodeURIComponent(permalink)}`
    const image = `${origin}/api/og-forum?permalink=${encodeURIComponent(permalink)}`
    const title = escapeHtml(post.subject)
    const description = escapeHtml(plainExcerpt(post.body))
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title} - PostHog</title>
<link rel="canonical" href="${pageUrl}">
<meta name="description" content="${description}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="PostHog">
<meta property="og:url" content="${pageUrl}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@posthog">
<meta name="twitter:image" content="${image}">
</head>
<body><h1>${title}</h1><p>${description}</p><a href="${pageUrl}">Read on the PostHog forum</a></body>
</html>`
}

export default async function handler(req: any, res: any) {
    const permalink = typeof req.query.permalink === 'string' ? req.query.permalink : ''
    const wantsHtml = req.query.format === 'html'
    try {
        const post = permalink ? await getPost(permalink) : null
        if (!post) {
            if (wantsHtml) return res.status(404).send('Not found')
            return res.redirect(302, DEFAULT_IMAGE)
        }

        if (wantsHtml) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
            res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400')
            return res.end(previewHtml(`https://${req.headers.host}`, permalink, post))
        }

        const bytes = await renderOgJpeg(await getRenderer(), <ForumOg title={post.subject} />, images)
        res.setHeader('Content-Type', 'image/jpeg')
        // Post titles rarely change. Link previews cache the image on their side anyway.
        res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400')
        return res.end(bytes)
    } catch (error) {
        console.error('Forum link preview failed', error)
        if (wantsHtml) return res.status(500).send('Error')
        return res.redirect(302, DEFAULT_IMAGE)
    }
}
