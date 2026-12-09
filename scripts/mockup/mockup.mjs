import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const require = createRequire(path.join(repoRoot, 'package.json'))
const esbuild = require('esbuild')
const postcss = require('postcss')
const tailwindcss = require('tailwindcss')
const tailwindNesting = require('tailwindcss/nesting')
const autoprefixer = require('autoprefixer')
const puppeteer = require('puppeteer')

const usage =
    'usage: pnpm mockup <entry.tsx> [--theme light|dark] [--scheme primary|secondary|tertiary] [--width 900] [--out <file.png>]'
const unsupportedHint =
    'The mockup harness renders components without Gatsby. Components that need useStaticQuery data, kea logic, or state from the App provider (useApp, useWindow) do not render here: pass their data as props, or use the dev server (pnpm start).'

const browserHint =
    'puppeteer could not start Chromium. Run pnpm rebuild puppeteer, or set PUPPETEER_EXECUTABLE_PATH to a local Chrome or Chromium (puppeteer 13 has no arm64 build).'

const { values: options, positionals } = parseArgs({
    allowPositionals: true,
    options: {
        theme: { type: 'string', default: 'light' },
        scheme: { type: 'string', default: 'primary' },
        width: { type: 'string', default: '900' },
        out: { type: 'string' },
    },
})
const viewportWidth = Number(options.width)
if (
    positionals.length !== 1 ||
    !['light', 'dark'].includes(options.theme) ||
    !['primary', 'secondary', 'tertiary'].includes(options.scheme) ||
    !Number.isInteger(viewportWidth) ||
    viewportWidth < 1
) {
    console.error(usage)
    process.exit(1)
}

const invocationDirectory = process.env.INIT_CWD || process.cwd()
const entryPath = path.resolve(invocationDirectory, positionals[0])
const entryName = path.basename(entryPath).replace(/\.[jt]sx?$/, '')
const mockupsDirectory = path.join(repoRoot, '.mockups')
const outputPath = path.resolve(
    invocationDirectory,
    options.out || path.join(mockupsDirectory, `${entryName}-${options.theme}-${viewportWidth}.png`)
)
const startedAt = Date.now()

const repoResolution = {
    name: 'posthog-com-resolution',
    setup(build) {
        build.onResolve({ filter: /^(gatsby|@reach\/router)$/ }, () => ({
            path: path.join(repoRoot, 'scripts/mockup/gatsby-stub.mjs'),
        }))
        build.onResolve({ filter: /^~/ }, (args) =>
            build.resolve(args.path.slice(1), { kind: args.kind, resolveDir: args.resolveDir })
        )
        build.onResolve({ filter: /^hoggies\// }, (args) => ({
            path: path.join(
                repoRoot,
                'node_modules/@posthog/brand/dist/generated/hoggies/png',
                args.path.slice('hoggies/'.length)
            ),
        }))
    },
}

function writeAutomaticJsxTsconfig() {
    const tsconfigPath = path.join(buildDirectory, 'tsconfig.json')
    const tsconfig = { extends: path.join(repoRoot, 'tsconfig.json'), compilerOptions: { jsx: 'react-jsx' } }
    fs.writeFileSync(tsconfigPath, JSON.stringify(tsconfig))
    return tsconfigPath
}

async function bundleEntry() {
    const fileLoaders = Object.fromEntries(
        ['.png', '.jpg', '.jpeg', '.svg', '.gif', '.webp', '.woff', '.woff2', '.ttf', '.otf', '.mp4'].map(
            (extension) => [extension, 'file']
        )
    )
    const buildResult = await esbuild.build({
        stdin: {
            contents: [
                "import 'components/Layout/Fonts.css'",
                "import { useContext } from 'react'",
                "import { createRoot } from 'react-dom/client'",
                "import { SettingsContext } from 'context/App'",
                `import Mock from ${JSON.stringify(entryPath)}`,
                'const theme = document.documentElement.className',
                'function PageTheme({ children }) {',
                '    const settings = useContext(SettingsContext)',
                '    const siteSettings = { ...settings.siteSettings, theme, colorMode: theme }',
                '    return <SettingsContext.Provider value={{ ...settings, siteSettings }}>{children}</SettingsContext.Provider>',
                '}',
                "createRoot(document.getElementById('root')).render(<PageTheme><Mock /></PageTheme>)",
            ].join('\n'),
            resolveDir: repoRoot,
            sourcefile: 'mockup-root.jsx',
            loader: 'jsx',
        },
        bundle: true,
        outfile: path.join(buildDirectory, 'entry.js'),
        absWorkingDir: repoRoot,
        tsconfig: writeAutomaticJsxTsconfig(),
        loader: fileLoaders,
        define: { 'process.env.NODE_ENV': '"development"', global: 'window' },
        banner: { js: 'window.process = window.process || { env: {} };' },
        publicPath: '/build',
        external: ['/fonts/*', '/images/*'],
        plugins: [repoResolution],
        logLevel: 'error',
        metafile: true,
    })
    return Object.keys(buildResult.metafile.inputs)
        .filter((input) => !input.includes('node_modules') && /\.[jt]sx?$/.test(input))
        .map((input) => path.resolve(repoRoot, input))
}

async function buildTailwind(importedSourceFiles) {
    const repoTailwindConfig = require(path.join(repoRoot, 'tailwind.config.js'))
    const tailwindConfig = {
        ...repoTailwindConfig,
        content: [...importedSourceFiles, fileURLToPath(import.meta.url), path.join(repoRoot, 'safelist.txt')],
    }
    const globalCssPath = path.join(repoRoot, 'src/styles/global.css')
    const processed = await postcss([tailwindNesting, tailwindcss(tailwindConfig), autoprefixer]).process(
        fs.readFileSync(globalCssPath, 'utf8'),
        { from: globalCssPath }
    )
    fs.writeFileSync(path.join(buildDirectory, 'app.css'), processed.css)
}

function pageHtml(theme, scheme) {
    return `<!doctype html><html class="${theme}"><head><meta charset="utf-8"><link rel="stylesheet" href="/build/app.css"><link rel="stylesheet" href="/build/entry.css"></head><body class="${theme}"><div data-scheme="${scheme}" class="bg-primary text-primary min-h-screen"><div id="root"></div></div><script src="/build/entry.js"></script></body></html>`
}

const mimeByExtension = {
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
}

function serveMockup(theme, scheme) {
    const staticDirectory = path.join(repoRoot, 'static')
    return http.createServer((request, response) => {
        const urlPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
        if (urlPath === '/') {
            response.writeHead(200, { 'content-type': 'text/html' }).end(pageHtml(theme, scheme))
            return
        }
        const filePath = urlPath.startsWith('/build/')
            ? path.join(buildDirectory, urlPath.slice('/build/'.length))
            : path.join(staticDirectory, urlPath)
        const isInsideServedFolder = [buildDirectory, staticDirectory].some((folder) =>
            filePath.startsWith(folder + path.sep)
        )
        if (!isInsideServedFolder || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
            response.writeHead(404).end()
            return
        }
        response.writeHead(200, {
            'content-type': mimeByExtension[path.extname(filePath)] || 'application/octet-stream',
        })
        fs.createReadStream(filePath).pipe(response)
    })
}

async function screenshot() {
    const server = serveMockup(options.theme, options.scheme)
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
    const browser = await puppeteer.launch({ args: ['--no-sandbox'] }).catch((error) => {
        console.error(error.message.split('\n')[0])
        console.error(browserHint)
        process.exit(1)
    })
    const pageErrors = []
    const consoleErrors = []
    try {
        const page = await browser.newPage()
        page.on('pageerror', (error) => pageErrors.push(error.message.split('\n')[0]))
        page.on('console', (message) => message.type() === 'error' && consoleErrors.push(message.text()))
        await page.setViewport({ width: viewportWidth, height: 200, deviceScaleFactor: 2 })
        await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'networkidle0' })
        const hasRendered = await page
            .waitForSelector('#root > *', { timeout: 5000 })
            .then(() => true)
            .catch(() => false)
        if (pageErrors.length > 0 || !hasRendered) return { pageErrors, consoleErrors, hasRendered }
        await page.evaluate(() => document.fonts.ready)
        const isStillRendered = await page.$('#root > *').then(Boolean)
        if (pageErrors.length > 0 || !isStillRendered)
            return { pageErrors, consoleErrors, hasRendered: isStillRendered }
        await page.screenshot({ path: outputPath, fullPage: true })
        return { pageErrors, consoleErrors, hasRendered }
    } finally {
        await browser.close()
        server.close()
    }
}

fs.mkdirSync(mockupsDirectory, { recursive: true })
const buildDirectory = fs.mkdtempSync(path.join(mockupsDirectory, '.build-'))
process.on('exit', () => fs.rmSync(buildDirectory, { recursive: true, force: true }))
const importedSourceFiles = await bundleEntry().catch(() => process.exit(1))
await buildTailwind(importedSourceFiles)
const { pageErrors, consoleErrors, hasRendered } = await screenshot()
if (pageErrors.length > 0 || !hasRendered) {
    for (const pageError of new Set(pageErrors)) console.error(`page error: ${pageError}`)
    if (!hasRendered) console.error(`${path.relative(repoRoot, entryPath)} rendered nothing into #root.`)
    console.error(unsupportedHint)
    process.exit(1)
}
for (const consoleError of consoleErrors) console.warn(`console error: ${consoleError}`)
console.log(`${path.relative(invocationDirectory, outputPath)} (${Date.now() - startedAt} ms)`)
