import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import esbuild from 'esbuild'
import postcss from 'postcss'
import puppeteer from 'puppeteer'
import tailwindcss from 'tailwindcss'
import tailwindNesting from 'tailwindcss/nesting/index.js'
import repoTailwindConfig from '../../tailwind.config.js'

const scriptPath = fileURLToPath(import.meta.url)
const repoRoot = path.resolve(path.dirname(scriptPath), '../..')
const staticDirectory = path.join(repoRoot, 'static')

const [entryArgument, state = 'after'] = process.argv.slice(2)
if (!entryArgument || !['before', 'after'].includes(state)) {
    console.error('usage: pnpm mockup <entry.tsx> [before|after]')
    process.exit(1)
}
const invocationDirectory = process.env.INIT_CWD || process.cwd()
const entryPath = path.resolve(invocationDirectory, entryArgument)
const area = path.basename(entryPath).replace(/\.[jt]sx?$/, '')

const gatsbyStub = `
import React from 'react'
export const Link = React.forwardRef(({ to, activeClassName, partiallyActive, state, ...props }, ref) => <a ref={ref} href={to} {...props} />)
export const navigate = () => {}
export const useLocation = () => window.location
export const Script = () => null
export const graphql = () => null
export const useStaticQuery = () => { throw new Error('useStaticQuery has no data in pnpm mockup: pass the data as props, or use pnpm start') }
`

const mockupRoot = `
import 'components/Layout/Fonts.css'
import { useContext } from 'react'
import { createRoot } from 'react-dom/client'
import { SettingsContext } from 'context/App'
import Mockup from ${JSON.stringify(entryPath)}
function PageTheme({ children }) {
    const settings = useContext(SettingsContext)
    const theme = document.documentElement.className
    return <SettingsContext.Provider value={{ ...settings, siteSettings: { ...settings.siteSettings, theme, colorMode: theme } }}>{children}</SettingsContext.Provider>
}
createRoot(document.getElementById('root')).render(<PageTheme><Mockup /></PageTheme>)
`

const repoResolution = {
    name: 'posthog-com-resolution',
    setup(build) {
        build.onResolve({ filter: /^(gatsby|@reach\/router)$/ }, () => ({ path: 'gatsby', namespace: 'stub' }))
        build.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
            contents: gatsbyStub,
            loader: 'jsx',
            resolveDir: repoRoot,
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

const bundle = await esbuild
    .build({
        stdin: { contents: mockupRoot, resolveDir: repoRoot, loader: 'jsx' },
        bundle: true,
        write: false,
        outdir: 'build',
        absWorkingDir: repoRoot,
        nodePaths: [path.join(repoRoot, 'src')],
        tsconfigRaw: { compilerOptions: { jsx: 'react-jsx' } },
        loader: Object.fromEntries(
            ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.mp4', '.woff', '.woff2', '.ttf', '.otf'].map(
                (extension) => [extension, 'dataurl']
            )
        ),
        define: { 'process.env.NODE_ENV': '"development"', global: 'window' },
        banner: { js: 'window.process = { env: {} };' },
        external: ['/fonts/*', '/images/*'],
        plugins: [repoResolution],
        metafile: true,
        logLevel: 'error',
    })
    .catch(() => process.exit(1))

const importedSourceFiles = Object.keys(bundle.metafile.inputs)
    .filter((input) => /\.[jt]sx?$/.test(input) && !input.includes('node_modules'))
    .map((input) => path.resolve(repoRoot, input))
const tailwindConfig = {
    ...repoTailwindConfig,
    content: [
        ...importedSourceFiles,
        scriptPath,
        ...repoTailwindConfig.content
            .filter((glob) => !/^\.\/(src|contents)\//.test(glob))
            .map((glob) => path.join(repoRoot, glob)),
    ],
}
const globalCssPath = path.join(repoRoot, 'src/styles/global.css')
const { css: tailwindCss } = await postcss([tailwindNesting, tailwindcss(tailwindConfig)]).process(
    fs.readFileSync(globalCssPath, 'utf8'),
    { from: globalCssPath }
)
const [script, componentCss] = ['.js', '.css'].map(
    (extension) => bundle.outputFiles.find((file) => file.path.endsWith(extension))?.text ?? ''
)

function pageHtml(theme) {
    return `<!doctype html><html class="${theme}"><head><style>${tailwindCss}${componentCss}</style></head><body class="${theme}"><div data-scheme="primary" class="@container bg-primary text-primary min-h-screen"><div id="root"></div></div><script>${script}</script></body></html>`
}

function respondFromStatic(request, theme) {
    const { origin, pathname: urlPath } = new URL(request.url())
    if (origin !== 'http://mockup.localhost') return request.continue()
    if (urlPath === '/') return request.respond({ contentType: 'text/html', body: pageHtml(theme) })
    const filePath = path.join(staticDirectory, urlPath)
    const isStaticFile =
        filePath.startsWith(staticDirectory + path.sep) && fs.statSync(filePath, { throwIfNoEntry: false })?.isFile()
    if (!isStaticFile) return request.respond({ status: 404 })
    request.respond({ body: fs.readFileSync(filePath) })
}

async function screenshot(browser, theme, widthName, width) {
    const page = await browser.newPage()
    const pageErrors = []
    page.on('pageerror', (error) => pageErrors.push(error.message.split('\n')[0]))
    await page.setRequestInterception(true)
    page.on('request', (request) => respondFromStatic(request, theme))
    await page.setViewport({ width, height: 200, deviceScaleFactor: 2 })
    await page.goto('http://mockup.localhost/', { waitUntil: 'networkidle0' })
    await page.evaluate(() => document.fonts.ready)
    const failures = [...new Set(pageErrors)]
    if (!(await page.$('#root > *'))) failures.push(`${entryArgument} rendered nothing`)
    if (failures.length > 0) throw new Error(failures.join('\n'))
    const outputPath = path.join(repoRoot, '.mockups', `${state}-${area}-${theme}-${widthName}.png`)
    fs.mkdirSync(path.dirname(outputPath), { recursive: true })
    await page.screenshot({ path: outputPath, fullPage: true })
    return path.relative(invocationDirectory, outputPath)
}

const browser = await puppeteer.launch({ args: ['--no-sandbox'] })
try {
    const writtenFiles = []
    for (const theme of ['light', 'dark']) {
        for (const [widthName, width] of [
            ['narrow', 640],
            ['wide', 1440],
        ]) {
            writtenFiles.push(await screenshot(browser, theme, widthName, width))
        }
    }
    console.log(writtenFiles.join(' '))
} catch (error) {
    console.error(error.message)
    process.exitCode = 1
} finally {
    await browser.close()
}
