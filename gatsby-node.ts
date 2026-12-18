import path from 'path'
import fs from 'fs/promises'
import { GatsbyNode } from 'gatsby'
import { shouldGenerateEngines } from 'gatsby/dist/utils/engines-helpers'
const axios = require('axios')

export { createPages } from './gatsby/createPages'
export { onCreateNode, onPreInit } from './gatsby/onCreateNode'
export { createSchemaCustomization } from './gatsby/createSchemaCustomization'
export { sourceNodes } from './gatsby/sourceNodes'
export { onPostBuild } from './gatsby/onPostBuild'
export { createResolvers } from './gatsby/createResolvers'
export { onPreBootstrap } from './gatsby/onPreBootstrap'

// Implement the Gatsby API "onCreatePage". This is
// called after every page is created.
export const onCreatePage: GatsbyNode['onCreatePage'] = async ({ page, actions }) => {
    const { createPage, deletePage } = actions

    // Add build time to credits page using environment variable
    if (page.path === '/credits/') {
        // Use Vercel's VERCEL_ENV variable or current time as fallback
        const buildDate = process.env.VERCEL_GIT_COMMIT_SHA
            ? new Date() // This will be the actual build time when deployed
            : new Date()

        const options: Intl.DateTimeFormatOptions = {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
            timeZone: 'America/Los_Angeles',
        }
        const buildTime = buildDate.toLocaleString('en-US', options)

        deletePage(page)
        createPage({
            ...page,
            context: {
                ...page.context,
                buildTime,
                // Also pass the commit SHA if available for debugging
                commitSha: process.env.VERCEL_GIT_COMMIT_SHA?.substring(0, 7) || 'local',
            },
        })
    }

    if (page.path.match(/^\/community\/profiles/) && !page.path.match(/^\/community\/profiles\/me/)) {
        page.matchPath = '/community/profiles/*'
        createPage(page)
    }
    if (page.path.match(/^\/events\//)) {
        page.matchPath = '/events/*'
        createPage(page)
    }
    if (page.path.match(/^\/next\-steps/)) {
        page.matchPath = '/next-steps/*'
        createPage(page)
    }
    // Only the [slug] page needs the wildcard. A static page under /teams (/teams/new, /teams/team-ben)
    // that also claims '/teams/*' loses the tie to [slug] at runtime, and the browser shows that team as missing.
    if (page.path.match(/^\/teams\//) && page.component.match(/teams[\\/]\[slug\]\.tsx$/)) {
        page.matchPath = '/teams/*'
        createPage(page)
    }
    // Add client-side routing for custom presentations
    if (page.path.match(/^\/for\//)) {
        page.matchPath = '/for/*'
        createPage(page)
    }
}

export const onCreateBabelConfig: GatsbyNode['onCreateBabelConfig'] = ({ actions }) => {
    actions.setBabelPlugin({
        name: '@babel/plugin-transform-react-jsx',
        options: {
            runtime: 'automatic',
        },
    })
}

export const onCreateWebpackConfig: GatsbyNode['onCreateWebpackConfig'] = ({ stage, actions, plugins, getConfig }) => {
    actions.setWebpackConfig({
        ...(process.env.GATSBY_MINIMAL === 'true' || stage === 'develop-html'
            ? {
                  devtool: false,
              }
            : null),
        cache: process.env.NODE_ENV === 'development',
        resolve: {
            extensions: ['.js', '.ts', '.tsx'],
            modules: [
                path.resolve(__dirname, '.cache', 'gatsby-source-git', 'posthog-main-repo', 'docs'),
                path.resolve(__dirname, 'contents', 'docs'),
                'node_modules',
            ],
            alias: {
                '~': path.resolve(__dirname, 'src'),
                lib: path.resolve(__dirname, 'src', 'lib'),
                types: path.resolve(__dirname, 'src', 'types'),
                images: path.resolve(__dirname, 'src', 'images'),
                components: path.resolve(__dirname, 'src', 'components'),
                constants: path.resolve(__dirname, 'src', 'constants'),
                logic: path.resolve(__dirname, 'src', 'logic'),
                hooks: path.resolve(__dirname, 'src', 'hooks'),
                // Brand hoggie PNGs as plain files, so Gatsby's image loader returns a bundled URL:
                // import hedgehogStopPng from 'hoggies/stop.png'
                // The package's own `@posthog/brand/hoggies/png/*` modules resolve to a JS module here.
                hoggies: path.resolve(
                    __dirname,
                    'node_modules',
                    '@posthog',
                    'brand',
                    'dist',
                    'generated',
                    'hoggies',
                    'png'
                ),
                // Mapping
                docs: path.resolve(__dirname, '.cache', 'gatsby-source-git', 'posthog-main-repo', 'docs'),
                onboarding: path.resolve(
                    __dirname,
                    '.cache',
                    'gatsby-source-git',
                    'posthog-main-repo',
                    'docs',
                    'onboarding'
                ),
                'scenes/onboarding/shared/OnboardingDocsContentWrapper': path.resolve(
                    __dirname,
                    'src',
                    'components',
                    'Docs',
                    'OnboardingContentWrapper.tsx'
                ),
                'scenes/settings/environment/OnboardingDocsContentWrapper': path.resolve(
                    __dirname,
                    'src',
                    'components',
                    'Docs',
                    'OnboardingContentWrapper.tsx'
                ),
            },
        },
    })

    if (stage === 'build-javascript' && process.env.EMIT_WEBPACK_STATS === 'true') {
        const { EmitWebpackGraphPlugin } = require('./gatsby/emitWebpackGraphPlugin')
        actions.setWebpackConfig({
            plugins: [new EmitWebpackGraphPlugin(path.resolve(__dirname, 'bundle-report', 'webpack-graph.json'))],
        })
    }

    if (stage === 'develop' && process.env.GATSBY_MINIMAL !== 'true') {
        actions.setWebpackConfig({
            devtool: false,
            plugins: [
                plugins.evalSourceMapDevTool({
                    module: true,
                    columns: false,
                    exclude: /node_modules/,
                    moduleFilenameTemplate: getConfig().output.devtoolModuleFilenameTemplate,
                }),
            ],
        })
    }

    if (stage === 'build-javascript' || stage === 'build-html') {
        const config = getConfig()
        const typescriptRule = config.module.rules.find(
            (rule: { test?: RegExp }) => rule.test?.source === /\.tsx?$/.source
        )
        typescriptRule.include = /node_modules/
        if (stage === 'build-javascript' && process.env.GATSBY_MINIMAL === 'true') {
            config.optimization.realContentHash = false
        }

        const cpus = module.require('node:os').availableParallelism()
        const workers = Math.min(10, cpus, Number(process.env.GATSBY_CPU_COUNT) || 4)
        const pool = { loader: 'thread-loader', options: { workers, poolTimeout: 5000, poolRespawn: true } }
        config.module.rules.unshift({ test: /\.[jt]sx?$/, exclude: /node_modules/, ...pool })

        if (stage === 'build-javascript') {
            const { oneOf } = config.module.rules.find((rule: { oneOf?: unknown[] }) => rule.oneOf)
            const cssRule = oneOf.find((rule: { test?: RegExp }) => rule.test?.source === /\.css$/.source)
            const [extract, css, postcss] = cssRule.use
            oneOf.unshift({
                test: /[\\/]global\.css$/,
                use: [extract, css, pool, './gatsby/stripCssAst.js', postcss],
            })
        }

        config.resolve.plugins = config.resolve.plugins.filter(
            (plugin) => plugin.constructor.name !== 'GatsbyThemeComponentShadowingResolverPlugin'
        )
        actions.replaceWebpackConfig(config)
    }

    if (stage === 'build-html') {
        const chunkMap = path.relative(getConfig().output.path, path.resolve('public/chunk-map.json'))
        actions.setWebpackConfig({
            optimization: {
                concatenateModules: false,
                splitChunks: {
                    chunks: 'all',
                    cacheGroups: {
                        default: { minChunks: 2, reuseExistingChunk: true },
                    },
                },
            },
            externals: [
                ...(shouldGenerateEngines() ? [] : [{ '../public/chunk-map.json': `commonjs ${chunkMap}` }]),
                ({ request }: { request?: string }, callback: (err?: Error | null, result?: string) => void) =>
                    request?.startsWith('node:') ? callback(null, `commonjs ${request}`) : callback(),
            ],
        })
    }

    if (stage === 'develop-html') {
        actions.setWebpackConfig({
            plugins: [
                plugins.normalModuleReplacement(
                    /^\$virtual\/async-requires$/,
                    path.resolve(__dirname, 'gatsby', 'developHtmlAsyncRequires.js')
                ),
            ],
        })
    }
}

exports.createPages = async ({ actions }) => {
    const { createPage } = actions

    try {
        const response = await axios.get('https://jobs.ashbyhq.com/supabase')
        const jobData = JSON.parse(response.data)
        const jobs = jobData?.jobBoard?.jobPostings || []

        // Create the jobs page with the data
        createPage({
            path: '/jobs',
            component: require.resolve('./src/templates/jobs.tsx'),
            context: {
                jobs: jobs,
            },
        })
    } catch (error) {
        console.error('Error fetching jobs:', error)
    }
}
