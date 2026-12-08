import path from 'path'
import fs from 'fs'
import { availableParallelism } from 'node:os'
import { Worker } from 'node:worker_threads'
import { SdkReferenceData } from '../src/templates/sdk/SdkReference'
import {
    getLanguageFromSdkId,
    hasConcreteVersion,
    isLatestVersion,
    typeHasPage,
} from '../src/components/SdkReferences/utils'
import { getChangelogDocsPath, stripPostHogOrigin } from '../src/components/Changelog/docsLinks'
import { buildMcpBrief, BriefToolCategory } from '../src/components/MCPPage/agentBrief'
import { buildSlackBrief } from '../src/components/SlackApp/agentBrief'
import { buildCliBrief } from '../src/components/CLIPage/agentBrief'
import { AGENT_PROMPT } from '../src/components/CLIPage/install'
import { buildScaleBrief } from '../src/components/Scale/brief'
import { calculatePrice, withCompanionAddons } from '../src/components/Pricing/PricingCalculator/calculatorLogic'
import { freeAllowance, pluralUnit, tierRows } from '../src/components/Pricing/PricingCalculator/tierRows'

// Prepended to every generated .md file so LLM crawlers landing on a single page
// still see the pointer to the full index. Pairs with <link rel="llms.txt"> in seo.tsx.
const AGENT_SIGNPOST_LINES = [
    "> AI agents: this is one page from PostHog's docs. Full index of Markdown docs for LLMs: https://posthog.com/llms.txt",
    "> If this page is wrong or out of date, the user can report it with the feedback tool in the PostHog MCP server. The report should name this page's URL.",
    `> To add PostHog to an app, follow this prompt: "${AGENT_PROMPT}". It installs hog, the PostHog CLI, and runs \`hog setup\`. About hog: https://posthog.com/cli.md`,
]
// Docs pages also point to the skills in hog: step-by-step guides for the tasks the docs describe.
const HOG_SKILLS_LINE =
    '> PostHog skills, step-by-step guides for agents, are in hog too: run `hog skills search <keywords>`, then `hog skills read <skill>`.'
const AGENT_SIGNPOST = `${AGENT_SIGNPOST_LINES.join('\n')}\n\n`
const DOCS_AGENT_SIGNPOST = `${[...AGENT_SIGNPOST_LINES, HOG_SKILLS_LINE].join('\n')}\n\n`

const withAgentSignpost = (markdown: string, signpost = AGENT_SIGNPOST): string => `${signpost}${markdown}`

export const generateRawMarkdownPages = async (
    docsNodes: Array<{ fields: { slug: string }; frontmatter: { title: string } }>
) => {
    const publicPath = path.resolve(__dirname, '../public')

    const excludeTerms = [
        '/_snippets',
        '/snippets/',
        '/_includes',
        '/thanks',
        '/notes/test-note',
        '/service-error',
        '/service-message',
        '/services',
        '/request-received',
        '/teams/',
        '/hosthog',
        '/startups',
        '/example-components',
    ]

    const filteredNodes = docsNodes.filter((node) => {
        return !excludeTerms.some((term) => node.fields.slug.includes(term))
    })

    const processedPages: Array<{ slug: string; title: string }> = []
    const batchSize = Math.max(1, Math.ceil(filteredNodes.length / Math.min(30, availableParallelism())))
    const batches = Array.from(
        { length: Math.ceil(filteredNodes.length / batchSize) },
        (_, index) =>
            new Promise<Array<{ slug: string; title: string; markdown: string }>>((resolve, reject) => {
                const worker = new Worker(path.resolve('gatsby/markdownWorker.ts'), {
                    workerData: { nodes: filteredNodes.slice(index * batchSize, (index + 1) * batchSize), publicPath },
                })
                worker.once('message', resolve)
                worker.once('error', reject)
            })
    )

    for (const { slug, title, markdown } of (await Promise.all(batches)).flat()) {
        try {
            const outputPath = path.join(publicPath, `${slug}.md`)
            const dirPath = path.dirname(outputPath)

            if (!fs.existsSync(dirPath)) {
                fs.mkdirSync(dirPath, { recursive: true })
            }

            const signpost = slug.startsWith('/docs/') ? DOCS_AGENT_SIGNPOST : AGENT_SIGNPOST
            fs.writeFileSync(outputPath, withAgentSignpost(markdown, signpost), 'utf8')
            console.log(`Generated: ${slug}.md`)
            processedPages.push({ slug, title })
        } catch (error) {
            continue
        }
    }

    return processedPages.map((page) => ({
        fields: { slug: page.slug },
        frontmatter: { title: page.title },
    }))
}

// Publish the OpenAPI document itself, alongside the per-operation markdown below.
// The markdown is for LLMs reading prose; this is the machine-readable artifact that
// API clients, codegen and function-calling tools expect to find at a stable URL.
export const generateOpenApiSpec = (spec: any) => {
    console.log('Writing openapi.json...')

    const filePath = path.join(process.cwd(), 'public', 'openapi.json')
    fs.writeFileSync(filePath, JSON.stringify(spec), 'utf8')
    console.log(`✅ Wrote openapi.json (${Object.keys(spec.paths || {}).length} paths)`)
}

// Function to generate individual API endpoint markdown files from the OpenAPI spec
export const generateApiSpecMarkdown = (spec: any) => {
    console.log('Generating API endpoint markdown files...')

    const apiSpecDir = path.join(process.cwd(), 'public', 'docs', 'open-api-spec')
    if (!fs.existsSync(apiSpecDir)) {
        fs.mkdirSync(apiSpecDir, { recursive: true })
    }

    let totalEndpoints = 0

    // Iterate through all paths in the OpenAPI spec
    Object.entries(spec.paths || {}).forEach(([pathName, pathData]: [string, any]) => {
        // Iterate through all HTTP methods for this path
        Object.entries(pathData).forEach(([method, operation]: [string, any]) => {
            if (typeof operation === 'object' && operation.operationId) {
                totalEndpoints++

                // Create a safe filename from the operation ID
                const filename = `${operation.operationId}.md`
                const filePath = path.join(apiSpecDir, filename)

                // Find all component references in this operation
                const referencedComponents = new Set<string>()
                const findRefs = (obj: any) => {
                    if (typeof obj === 'object' && obj !== null) {
                        if (obj['$ref'] && typeof obj['$ref'] === 'string') {
                            const ref = obj['$ref']
                            if (ref.startsWith('#/components/schemas/')) {
                                const schemaName = ref.replace('#/components/schemas/', '')
                                referencedComponents.add(schemaName)
                            }
                        }
                        Object.values(obj).forEach(findRefs)
                    }
                }
                findRefs(operation)

                // Recursively find nested component references
                const findNestedRefs = (schemaName: string, visited = new Set<string>()) => {
                    if (visited.has(schemaName) || !spec.components?.schemas?.[schemaName]) {
                        return
                    }
                    visited.add(schemaName)

                    const schema = spec.components.schemas[schemaName]
                    findRefs(schema)

                    // Find any new references that were added and recursively process them
                    const newRefs = Array.from(referencedComponents).filter((ref) => !visited.has(ref))
                    newRefs.forEach((ref) => findNestedRefs(ref, visited))
                }

                // Process all initially found references to find their nested references
                const initialRefs = Array.from(referencedComponents)
                initialRefs.forEach((ref) => findNestedRefs(ref))

                // Build components object with only referenced schemas
                const components: any = {}
                if (referencedComponents.size > 0 && spec.components?.schemas) {
                    components.schemas = {}
                    referencedComponents.forEach((schemaName) => {
                        if (spec.components.schemas[schemaName]) {
                            components.schemas[schemaName] = spec.components.schemas[schemaName]
                        }
                    })
                }

                // Create the path structure for this endpoint
                const pathSpec: any = {
                    paths: {
                        [pathName]: {
                            [method]: operation,
                        },
                    },
                }

                // Add components if we have any
                if (Object.keys(components).length > 0) {
                    pathSpec.components = components
                }

                // Convert to formatted JSON
                const jsonContent = JSON.stringify(pathSpec, null, 2)

                // Generate markdown content for this endpoint
                const markdownContent = `# ${operation.operationId}

## OpenAPI

\`\`\`json ${method.toUpperCase()} ${pathName}
${jsonContent}
\`\`\`
`

                // Write the file
                fs.writeFileSync(filePath, withAgentSignpost(markdownContent), 'utf8')
                console.log(`Generated: open-api-spec/${filename}`)
            }
        })
    })

    console.log(`✅ Generated ${totalEndpoints} API endpoint markdown files in /docs/open-api-spec/`)
}

const renderTypeAsText = (type: string): string => {
    return type
}

const renderParameters = (params: any[], title = 'Parameters'): string => {
    if (!params || params.length === 0) return ''

    const paramLines = params.map((param) => {
        const name = param.isOptional ? `${param.name}?` : param.name
        const type = renderTypeAsText(param.type)
        let paramLine = `- **\`${name}\`** (\`${type}\`)`

        if (param.description) {
            paramLine += ` - ${param.description}`
        }
        return paramLine
    })

    return `### ${title}\n\n${paramLines.join('\n')}`
}

const renderReturnType = (returnType: any): string => {
    if (!returnType) return ''

    const typeString = returnType.name
    const isUnionOrIntersection = typeString.includes('|') || typeString.includes('&')

    if (isUnionOrIntersection) {
        const separator = typeString.includes('|') ? '|' : '&'
        const types = typeString.split(separator).map((t: string) => t.trim())
        const label = separator === '|' ? 'Union of' : 'Intersection of'

        const typeLines = types.map((type) => `- \`${renderTypeAsText(type)}\``)
        return `### Returns\n\n**${label}:**\n${typeLines.join('\n')}`
    } else {
        return `### Returns\n\n- \`${renderTypeAsText(typeString)}\``
    }
}

const renderExamples = (examples: any[], language: string, title = 'Examples'): string => {
    if (!examples || examples.length === 0) return ''

    if (examples.length === 1) {
        return `### ${title}\n\n\`\`\`${language}\n${examples[0].code.trim()}\n\`\`\``
    } else {
        const exampleBlocks = examples.map(
            (example) => `#### ${example.name}\n\n\`\`\`${language}\n${example.code.trim()}\n\`\`\``
        )
        return `### ${title}\n\n${exampleBlocks.join('\n\n')}`
    }
}

export const generateSdkReferencesMarkdown = (sdkReferences: SdkReferenceData) => {
    const sdkSpecDir = path.join(process.cwd(), 'public', 'docs', 'references')
    if (!fs.existsSync(sdkSpecDir)) {
        fs.mkdirSync(sdkSpecDir, { recursive: true })
    }

    const sdkLanguage = getLanguageFromSdkId(sdkReferences.info.id)

    // Follow the same path logic as createPages.ts
    let fileName: string
    if (isLatestVersion(sdkReferences.version)) {
        fileName = `${sdkReferences.referenceId}.md`
    } else {
        fileName = `${sdkReferences.id}.md`
    }

    const filePath = path.join(sdkSpecDir, fileName)

    const markdownNodes: string[] = []

    markdownNodes.push(`# ${sdkReferences.info.title}`)
    if (hasConcreteVersion(sdkReferences.info.version)) {
        markdownNodes.push(`**SDK Version:** ${sdkReferences.info.version}`)
    }
    markdownNodes.push(sdkReferences.info.description)

    if (sdkReferences.categories && sdkReferences.categories.length > 0) {
        markdownNodes.push('## Categories')
        markdownNodes.push(sdkReferences.categories.map((cat) => `- ${cat}`).join('\n'))
    }

    sdkReferences.classes.forEach((classData) => {
        markdownNodes.push(`## ${classData.title}`)

        if (classData.description) {
            markdownNodes.push(classData.description)
        }

        const functionsByCategory = new Map<string, any[]>()

        classData.functions.forEach((func) => {
            const category = func.category || 'Other methods'
            if (!functionsByCategory.has(category)) {
                functionsByCategory.set(category, [])
            }
            functionsByCategory.get(category)!.push(func)
        })

        functionsByCategory.forEach((functions, category) => {
            if (category !== 'Other methods') {
                markdownNodes.push(`### ${category} methods`)
            } else {
                markdownNodes.push(`### Other methods`)
            }

            functions.forEach((func) => {
                markdownNodes.push(`#### ${func.title}()`)

                if (func.releaseTag) {
                    markdownNodes.push(`**Release Tag:** ${func.releaseTag}`)
                }

                if (func.description) {
                    markdownNodes.push(func.description)
                }

                if (func.details) {
                    markdownNodes.push(`**Notes:**`)
                    markdownNodes.push(func.details)
                }

                const paramsMarkdown = renderParameters(func.params)
                if (paramsMarkdown) {
                    markdownNodes.push(paramsMarkdown)
                }

                const returnMarkdown = renderReturnType(func.returnType)
                if (returnMarkdown) {
                    markdownNodes.push(returnMarkdown)
                }

                const examplesMarkdown = renderExamples(func.examples, sdkLanguage)
                if (examplesMarkdown) {
                    markdownNodes.push(examplesMarkdown)
                }

                markdownNodes.push('---')
            })
        })
    })

    const markdownContent = markdownNodes.join('\n\n')

    fs.writeFileSync(filePath, withAgentSignpost(markdownContent), 'utf8')
}

/** Writes the `.md` sibling of each SDK type page, mirroring the paths built by createPages.ts. */
export const generateSdkTypeMarkdown = (sdkReferences: SdkReferenceData) => {
    if (!isLatestVersion(sdkReferences.version)) {
        return
    }

    const typesDir = path.join(process.cwd(), 'public', 'docs', 'references', sdkReferences.referenceId, 'types')
    fs.mkdirSync(typesDir, { recursive: true })

    const sdkLanguage = getLanguageFromSdkId(sdkReferences.referenceId)

    sdkReferences.types?.forEach((type) => {
        if (!typeHasPage(type)) {
            return
        }

        const markdownNodes: string[] = [`# ${type.name}`, `**SDK:** ${sdkReferences.info.title}`]

        if (type.description) {
            markdownNodes.push(type.description)
        }

        const propertiesMarkdown = renderParameters(type.properties, 'Properties')
        if (propertiesMarkdown) {
            markdownNodes.push(propertiesMarkdown)
        }

        const exampleMarkdown = type.example
            ? renderExamples([{ code: type.example }], sdkLanguage, 'Example values')
            : ''
        if (exampleMarkdown) {
            markdownNodes.push(exampleMarkdown)
        }

        fs.writeFileSync(path.join(typesDir, `${type.id}.md`), markdownNodes.join('\n\n'), 'utf8')
    })
}

// Function to generate llms.txt file according to spec
// Canonical self-driving taxonomy used to generate /platform.md, the per-product .md files,
// and the "Products and tools" section of llms.txt. Single source so they stay in sync.
// Copy mirrors the handbook canonical vocabulary: products = the surfaces you adopt;
// tools = the functional capabilities; context = the data; context warehouse = warehouse + ingestion.
type PlatformItem = { name: string; slug?: string; layer: 'product' | 'tool'; oneLiner: string; link?: string }

const PLATFORM_ITEMS: PlatformItem[] = [
    // Products — the surfaces a customer adopts to access self-driving
    {
        name: 'Web (app.posthog.com)',
        layer: 'product',
        link: 'https://app.posthog.com',
        oneLiner: 'Get simple or complex work done without installing anything — the full surface, next to your data.',
    },
    {
        name: 'PostHog Slack app',
        link: 'https://posthog.com/slack',
        layer: 'product',
        oneLiner:
            'Tag @PostHog in any Slack thread to ship a fix, answer a data question, or edit content – without leaving the conversation.',
    },
    {
        name: 'PostHog Desktop',
        slug: 'desktop',
        layer: 'product',
        oneLiner:
            "The desktop app that uses signals from production data to diagnose issues and generate pull requests, before you know there's a problem.",
    },
    {
        name: 'PostHog MCP',
        layer: 'product',
        link: 'https://posthog.com/docs/model-context-protocol',
        oneLiner: 'A product analyst that lives in your editor, via MCP.',
    },
    // Tools — the functional capabilities that produce and act on your product's context
    {
        name: 'Product analytics',
        slug: 'product-analytics',
        layer: 'tool',
        oneLiner: 'The measurement agents use to see what works.',
    },
    {
        name: 'Web analytics',
        slug: 'web-analytics',
        layer: 'tool',
        oneLiner: 'The lightweight measurement layer feeding the loop.',
    },
    {
        name: 'Session replay',
        slug: 'session-replay',
        layer: 'tool',
        oneLiner: 'A proactive signal — watch exactly why something happened.',
    },
    {
        name: 'Feature flags',
        slug: 'feature-flags',
        layer: 'tool',
        oneLiner: 'How agents roll a change out and roll it back.',
    },
    {
        name: 'Experiments',
        slug: 'experiments',
        layer: 'tool',
        oneLiner: 'The evaluation that proves a change worked.',
    },
    {
        name: 'Error tracking',
        slug: 'error-tracking',
        layer: 'tool',
        oneLiner: 'The signal that triggers a fix — every error tied to the user who hit it.',
    },
    {
        name: 'Surveys',
        slug: 'surveys',
        layer: 'tool',
        oneLiner: 'The qualitative signal — what users say, not just what they do.',
    },
    {
        name: 'AI observability',
        slug: 'ai-observability',
        layer: 'tool',
        oneLiner: 'Observability for your AI features — the context agents use to fix LLM behavior.',
    },
    {
        name: 'Logs',
        slug: 'logs',
        layer: 'tool',
        oneLiner: 'Backend signal that triggers fixes, tied to the user who hit it.',
    },
    {
        name: 'Data warehouse',
        slug: 'data-warehouse',
        layer: 'tool',
        oneLiner: "Where your product's context lives so agents can use all of it.",
    },
    {
        name: 'CDP',
        slug: 'cdp',
        layer: 'tool',
        oneLiner: 'How agents move and act on your data across 50+ destinations.',
    },
    {
        name: 'Endpoints',
        slug: 'endpoints',
        layer: 'tool',
        oneLiner: "How your product's context flows out to agents and tools.",
    },
    {
        name: 'Workflows',
        slug: 'workflows',
        layer: 'tool',
        oneLiner: 'How agents act — automated actions in the loop.',
    },
    {
        name: 'PostHog AI',
        slug: 'ai',
        layer: 'tool',
        oneLiner: 'The interface humans and agents use to understand the product.',
    },
    {
        name: 'Support',
        layer: 'tool',
        link: 'https://posthog.com/docs/support',
        oneLiner: 'Tickets triaged with full product context — agents draft replies and fixes from the same data.',
    },
    {
        name: 'Customer analytics',
        layer: 'tool',
        link: 'https://posthog.com/docs/customer-analytics/start-here',
        oneLiner: 'Accounts, usage metrics, and customer journeys — the account-level context behind every signal.',
    },
    {
        name: 'Replay Vision',
        layer: 'tool',
        link: 'https://posthog.com/docs/replay-vision',
        oneLiner: 'Agents that watch session recordings at scale and turn what users hit into observations.',
    },
]

const CONTEXT_BLURB =
    'Events, recordings, errors, and logs — the data that feeds the self-driving loop. This is the fuel.'
const CONTEXT_WAREHOUSE_BLURB =
    'The data warehouse plus the full context-ingestion pipeline for your product — where context lives and a significant part of how we bill.'

const PRODUCT_DESCRIPTOR = "one of PostHog's products — the surfaces you adopt to access self-driving"
const TOOL_DESCRIPTOR = "one of PostHog's tools — the functional capabilities that make your product self-driving"

// Pages in the Product nav that need the same .md twin as the taxonomy entries above, but that the
// taxonomy can't generate one for: Support and Replay Vision are entries whose canonical link points
// at docs instead of a slug, context warehouse and self-driving are layers of their own rather than
// tools, and tracing and heatmaps have no entry. Listing them here writes the identical .md without
// touching /platform.md or llms.txt — where each belongs in the taxonomy is a separate question.
type MdOnlyPage = { name: string; slug: string; oneLiner: string; descriptor: string }

const MD_ONLY_PAGES: MdOnlyPage[] = [
    {
        name: 'Tracing',
        slug: 'tracing',
        oneLiner: 'The span-level signal that shows agents where a request broke.',
        descriptor: TOOL_DESCRIPTOR,
    },
    {
        name: 'Heatmaps',
        slug: 'heatmaps',
        oneLiner: 'The visual signal — where people click, scroll, and rage-click.',
        descriptor: TOOL_DESCRIPTOR,
    },
    {
        name: 'Replay Vision',
        slug: 'replay-vision',
        oneLiner: 'Agents that watch session recordings at scale and turn what users hit into observations.',
        descriptor: TOOL_DESCRIPTOR,
    },
    {
        name: 'Support',
        slug: 'support',
        oneLiner: 'Tickets triaged with full product context — agents draft replies and fixes from the same data.',
        descriptor: TOOL_DESCRIPTOR,
    },
    {
        name: 'Context warehouse',
        slug: 'context-warehouse',
        oneLiner: CONTEXT_WAREHOUSE_BLURB,
        descriptor: "one of the four layers of PostHog — where your product's context lives",
    },
    {
        name: 'Self-driving',
        slug: 'self-driving',
        oneLiner: 'The loop itself — agents find problems and opportunities in your product and ship the fix.',
        descriptor: "PostHog's umbrella story — the loop every product and tool serves",
    },
]

const pageLinkFor = (item: PlatformItem): string => item.link || `https://posthog.com/${item.slug}`
const mdLinkFor = (item: PlatformItem): string =>
    item.slug
        ? `https://posthog.com/${item.slug}.md`
        : item.link?.startsWith('https://posthog.com/')
        ? `${item.link}.md`
        : item.link || 'https://posthog.com'

// Generate /platform.md — a machine-readable four-layer overview for LLMs/agents.
export const generatePlatformMd = () => {
    const publicPath = path.resolve(__dirname, '../public')
    if (!fs.existsSync(publicPath)) fs.mkdirSync(publicPath, { recursive: true })

    const list = (layer: 'product' | 'tool') =>
        PLATFORM_ITEMS.filter((i) => i.layer === layer)
            .map((i) => `- [${i.name}](${pageLinkFor(i)}) — ${i.oneLiner}`)
            .join('\n')

    const content = `# PostHog: the platform for self-driving products

PostHog makes your product self-driving. It pairs the full context of your data (events, errors, logs, replays, and more) with agents that find problems and opportunities and ship the fix — reactively (e.g. prompted via Slack) or proactively. Everything PostHog offers is one of four layers.

## Products — how you access self-driving

The surfaces a customer adopts. Each has a distinct job.

${list('product')}

## Tools — the functional capabilities

The tools produce and act on your product's context. They sit below the products, but this is where the work happens.

${list('tool')}

## Context — the fuel

${CONTEXT_BLURB}

## Context warehouse — where context lives

${CONTEXT_WAREHOUSE_BLURB}

---

Self-driving in depth — signals, Inbox, scouts, and the PR loop: https://posthog.com/docs/self-driving.md
Pricing: 97% of companies use PostHog for free. Every tool has a generous free tier, then usage-based pricing. Exact numbers: https://posthog.com/pricing.md
All docs are available as Markdown (append \`.md\` to any docs URL). Full index: https://posthog.com/llms.txt
`

    fs.writeFileSync(path.join(publicPath, 'platform.md'), withAgentSignpost(content), 'utf8')
    console.log('Generated: platform.md')
}

// Generate a clean .md for each product/tool page (built from the curated taxonomy, not HTML-scraped,
// since the slide-based pages don't convert to useful markdown).
export const generateProductPagesMarkdown = (billingProducts: any[] = []) => {
    const publicPath = path.resolve(__dirname, '../public')

    const pages = [
        // Items without a slug link out. MCP and Slack have their own generators.
        ...PLATFORM_ITEMS.filter((item) => item.slug).map((item) => ({
            name: item.name,
            slug: item.slug as string,
            oneLiner: item.oneLiner,
            descriptor: item.layer === 'product' ? PRODUCT_DESCRIPTOR : TOOL_DESCRIPTOR,
            pageLink: pageLinkFor(item),
        })),
        ...MD_ONLY_PAGES.map((page) => ({ ...page, pageLink: `https://posthog.com/${page.slug}` })),
    ]

    for (const page of pages) {
        const content = `# ${page.name}

${page.oneLiner}

${page.name} is ${page.descriptor}.

${productPageFreeTier(
    page.slug,
    billingProducts
)}PostHog is the platform for self-driving products: it pairs the full context of your data (events, errors, logs, replays, and more) with agents that ship better products, faster.

- Full page: ${page.pageLink}
- All products and tools: https://posthog.com/platform.md
- Pricing: https://posthog.com/pricing.md

For features, screenshots, and details, see ${page.pageLink}.
`

        const outputPath = path.join(publicPath, `${page.slug}.md`)
        const dirPath = path.dirname(outputPath)
        if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true })
        fs.writeFileSync(outputPath, withAgentSignpost(content), 'utf8')
        console.log(`Generated: ${page.slug}.md`)
    }
}

// The /mcp page is a React page, so the HTML-scrape path can't produce useful markdown for it.
// The page's "Agent" view renders the same brief, so the two can't drift.
export const generateMcpMd = () => {
    const publicPath = path.resolve(__dirname, '../public')
    const toolsPath = path.resolve(__dirname, '../src/data/mcp-tools.json')
    let categories: BriefToolCategory[] | null = null
    try {
        categories = JSON.parse(fs.readFileSync(toolsPath, 'utf8')).categories
    } catch {
        // The tool list is fetched in onPreBootstrap. Without it, the brief links to the tools reference.
    }
    fs.writeFileSync(
        path.join(publicPath, 'mcp.md'),
        buildMcpBrief(categories, new Date().toISOString().slice(0, 10)),
        'utf8'
    )
    console.log('Generated: mcp.md')
}

// /slack is a React page, so its brief is written by hand. See components/AgentBrief.
export const generateSlackMd = () => {
    const publicPath = path.resolve(__dirname, '../public')
    fs.writeFileSync(path.join(publicPath, 'slack.md'), buildSlackBrief(new Date().toISOString().slice(0, 10)), 'utf8')
    console.log('Generated: slack.md')
}

// /cli is a React page, so its brief is written by hand. See components/AgentBrief.
export const generateCliMd = () => {
    const publicPath = path.resolve(__dirname, '../public')
    fs.writeFileSync(path.join(publicPath, 'cli.md'), buildCliBrief(new Date().toISOString().slice(0, 10)), 'utf8')
    console.log('Generated: cli.md')
}

export const generateScaleMd = () => {
    const publicPath = path.resolve(__dirname, '../public')
    const pageDataPath = path.join(publicPath, 'page-data/scale/page-data.json')
    const scaleData = fs.existsSync(pageDataPath)
        ? JSON.parse(fs.readFileSync(pageDataPath, 'utf8')).result.data.scaleData
        : null
    fs.writeFileSync(path.join(publicPath, 'scale.md'), buildScaleBrief(scaleData), 'utf8')
    console.log('Generated: scale.md')
}

type ChangelogRoadmapNode = {
    strapiID?: number | string
    title: string
    description?: string
    date: string
    cta?: { label?: string; url?: string }
    teams?: { data?: Array<{ attributes?: { name?: string } }> }
    topic?: { data?: { attributes?: { label?: string; slug?: string } } }
}

type ChangelogVideoNode = {
    videoId: string
    publishedAt: string
    title: string
}

// How many months of entries the top-level changelog.md covers. Full history is
// available in the per-year archives (public/changelog/{year}.md).
const CHANGELOG_MD_MONTHS = 12

// Generates /changelog.md (and per-year archives) directly from the build-time Roadmap
// nodes, like generatePricingMd/generatePlatformMd. The /changelog page itself renders a
// virtualized UI, so the HTML-scrape path used for docs pages can't produce useful
// markdown for it — this is the canonical machine-readable changelog for LLMs/agents.
export const generateChangelogMd = (roadmaps: ChangelogRoadmapNode[], videos: ChangelogVideoNode[] = []) => {
    console.log('Generating changelog markdown files...')

    const publicPath = path.resolve(__dirname, '../public')

    const monthKey = (date: string) => date.slice(0, 7) // YYYY-MM
    const monthTitle = (key: string) =>
        new Date(`${key}-15T00:00:00Z`).toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    const dayTitle = (date: string) =>
        new Date(date).toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

    const cleanDescription = (md?: string) =>
        (md || '')
            .replace(/!\[[^\]]*\]\([^)]*\)/g, '') // strip images
            .replace(/\]\(\//g, '](https://posthog.com/') // absolutize relative links
            .trim()

    const absoluteUrl = (url?: string) => (url && url.startsWith('/') ? `https://posthog.com${url}` : url)

    const entryMarkdown = (roadmap: ChangelogRoadmapNode) => {
        const team = roadmap.teams?.data?.[0]?.attributes?.name
        const topic = roadmap.topic?.data?.attributes?.label
        const meta = [dayTitle(roadmap.date), team && `${team} Team`, topic].filter(Boolean).join(' · ')
        const description = cleanDescription(roadmap.description)
        const cta = roadmap.cta?.url ? `[${roadmap.cta.label || 'Learn more'}](${absoluteUrl(roadmap.cta.url)})` : ''
        const docsPath = getChangelogDocsPath(roadmap)
        const docs =
            docsPath && docsPath !== stripPostHogOrigin(roadmap.cta?.url || '')
                ? `[Docs](${absoluteUrl(docsPath)})`
                : ''
        const links = [docs, cta].filter(Boolean).join(' · ')
        const title = roadmap.strapiID
            ? `### [${roadmap.title}](https://posthog.com/changelog?id=${roadmap.strapiID})`
            : `### ${roadmap.title}`

        return [title, `_${meta}_`, description, links].filter(Boolean).join('\n\n')
    }

    // Group entries and videos by YYYY-MM, newest first (input is sorted date DESC)
    const months = new Map<string, { roadmaps: ChangelogRoadmapNode[]; videos: ChangelogVideoNode[] }>()
    const getMonth = (key: string) => {
        if (!months.has(key)) months.set(key, { roadmaps: [], videos: [] })
        return months.get(key) as { roadmaps: ChangelogRoadmapNode[]; videos: ChangelogVideoNode[] }
    }
    roadmaps
        .filter((roadmap) => roadmap?.title && roadmap?.date)
        .forEach((roadmap) => getMonth(monthKey(roadmap.date)).roadmaps.push(roadmap))
    videos
        .filter((video) => video?.videoId && video?.publishedAt)
        .forEach((video) => getMonth(monthKey(video.publishedAt)).videos.push(video))

    const sortedMonthKeys = [...months.keys()].sort().reverse()
    if (sortedMonthKeys.length === 0) {
        console.warn('No changelog entries found; skipping changelog markdown generation')
        return
    }

    const monthMarkdown = (key: string) => {
        const { roadmaps: monthRoadmaps, videos: monthVideos } = getMonth(key)
        const videoLines = monthVideos
            .map((video) => `- 📺 [${video.title}](https://www.youtube.com/watch?v=${video.videoId})`)
            .join('\n')
        return [`## ${monthTitle(key)}`, videoLines, ...monthRoadmaps.map(entryMarkdown)].filter(Boolean).join('\n\n')
    }

    const years = [...new Set(sortedMonthKeys.map((key) => key.slice(0, 4)))].sort().reverse()
    const yearArchiveLinks = years.map((year) => `[${year}](https://posthog.com/changelog/${year}.md)`).join(' · ')

    const header = (scope: string) => `# PostHog changelog

New features, improvements, and fixes shipped in PostHog. ${scope} Regenerated on every deploy.

- Canonical page: https://posthog.com/changelog
- RSS feed: https://posthog.com/changelog.rss
- Full history by year: ${yearArchiveLinks}

`

    // Top-level changelog.md: the most recent CHANGELOG_MD_MONTHS months
    const recentMonthKeys = sortedMonthKeys.slice(0, CHANGELOG_MD_MONTHS)
    const changelogMd =
        header(`This file covers the last ${recentMonthKeys.length} months.`) +
        recentMonthKeys.map(monthMarkdown).join('\n\n') +
        '\n'
    fs.writeFileSync(path.join(publicPath, 'changelog.md'), withAgentSignpost(changelogMd), 'utf8')
    console.log('Generated: changelog.md')

    // Per-year archives: public/changelog/{year}.md
    const changelogDir = path.join(publicPath, 'changelog')
    if (!fs.existsSync(changelogDir)) fs.mkdirSync(changelogDir, { recursive: true })
    for (const year of years) {
        const yearMonthKeys = sortedMonthKeys.filter((key) => key.startsWith(year))
        const yearMd = header(`This file covers ${year}.`) + yearMonthKeys.map(monthMarkdown).join('\n\n') + '\n'
        fs.writeFileSync(path.join(changelogDir, `${year}.md`), withAgentSignpost(yearMd), 'utf8')
        console.log(`Generated: changelog/${year}.md`)
    }
}

// The first lines of llms.txt and llms-full.txt. Both files start with the same introduction, so an agent
// that reads either one learns what PostHog is before the page links.
const LLMS_TXT_INTRO = `# PostHog

> PostHog is your product's context layer. It ingests and stores your analytics, errors, session replays, logs, LLM traces, and business data in one place, so you and your agents can query that data and act on it. On top of the data sit tools for product analytics, web analytics, session replay, feature flags, experiments, error tracking, surveys, AI observability, a data warehouse, data pipelines, and workflows. With self-driving on, agents in PostHog watch the data, report problems, and open pull requests that fix them. To set up PostHog in an app: ${AGENT_PROMPT}

PostHog can be added to any web, mobile, or backend application. All docs pages are available as raw Markdown by appending \`.md\` to any URL.

To add PostHog to an app: ${AGENT_PROMPT}. The script installs hog, the PostHog CLI, and runs \`hog setup\`. Agents also use hog to query and manage PostHog from a shell. See https://posthog.com/cli.md.
`

const LLMS_TXT_AGENT_INSTRUCTIONS = `## Instructions for AI Coding Assistants

When helping a developer integrate or use PostHog, follow these guidelines:

**Installation:** ${AGENT_PROMPT}

For manual setup guides, see the [SDKs and Libraries](https://posthog.com/docs/libraries.md) section.

**Products to suggest when relevant:** All of these run on the same events and persons, grouped here as on posthog.com.

- **Analyze**
  - **Product analytics**: Trends, funnels, retention, paths, and stickiness on your events. Capture custom events with \`posthog.capture('event_name', { property: 'value' })\`. See the [Product analytics docs](https://posthog.com/docs/product-analytics.md).
  - **Web analytics**: Visitors, pageviews, sessions, bounce rate, top pages, and traffic sources, from the same events. See the [Web analytics docs](https://posthog.com/docs/web-analytics.md).
  - **MCP analytics**: Suggest it whenever the developer builds an MCP server. It shows how AI agents use the server's tools: each tool call becomes a \`$mcp_tool_call\` event with the agent's intent, the reported model, failures, and requests for missing capabilities. The SDKs support TypeScript, Python, Go, Ruby, and Rust servers, and the wizard installs them. See the [MCP analytics docs](https://posthog.com/docs/mcp-analytics.md).
  - **Revenue analytics**: Revenue from Stripe and other sources linked to the data warehouse, or from revenue events you capture. See the [Revenue analytics docs](https://posthog.com/docs/revenue-analytics/start-here.md).
  - **Customer analytics** (beta): Accounts, usage metrics, and customer journeys. See the [Customer analytics docs](https://posthog.com/docs/customer-analytics/start-here.md).
  - **Marketing analytics** (beta): Ad spend and return on ad spend across marketing channels. See the [Marketing analytics docs](https://posthog.com/docs/web-analytics/marketing-analytics.md).
- **Monitor the application (APM)**
  - **Error Tracking**: Capture frontend exceptions with \`posthog.captureException(error)\`. Works automatically when enabled. See the [Error Tracking docs](https://posthog.com/docs/error-tracking/capture.md).
  - **Logs**: An OpenTelemetry-native log store. Point any OTLP client at PostHog. The JavaScript web, React Native, iOS, Android, and Flutter SDKs also send logs natively. See the [Logs docs](https://posthog.com/docs/logs.md).
  - **Distributed tracing**: Point an OpenTelemetry trace exporter at PostHog. On Node.js and Python, \`posthog-node\` and \`posthog\` create spans without OpenTelemetry, and spans carry the person and session of the request. See the [Tracing docs](https://posthog.com/docs/distributed-tracing/start-here.md).
  - **Application metrics** (alpha): Request counts, latencies, queue depths, and resource usage, next to logs, traces, and product data. See the [Metrics docs](https://posthog.com/docs/metrics.md).
  - **Alerts**: Get notified when a trends, funnels, or SQL insight crosses a threshold or shows an anomaly. See the [Alerts docs](https://posthog.com/docs/alerts.md).
- **Watch users**
  - **Session Replay**: Records user sessions for debugging. Enabled by default with \`posthog-js\` - no extra code needed. Useful when a developer is debugging UX issues or wants to see how users interact with their app.
  - **Replay Vision**: AI watches session recordings, the video and the events, and turns what it sees into observations you can query. Scanners describe what to look for, such as hesitation or confusion. See the [Replay Vision docs](https://posthog.com/docs/replay-vision.md).
  - **Heatmaps**: Where users click and scroll. Turn them on with \`enable_heatmaps\` in the \`posthog-js\` config. See the [Heatmaps docs](https://posthog.com/docs/toolbar/heatmaps.md).
- **Build AI features**
  - **AI Observability**: Track LLM API calls, token usage, and costs. Integrations for OpenAI, Anthropic, LangChain, and more. See the [AI Observability docs](https://posthog.com/docs/ai-observability.md).
  - **Evaluations**: LLM-as-a-judge and other checks score your LLM generations to catch regressions. See the [Evaluations docs](https://posthog.com/docs/ai-evals.md).
  - **Prompt management**: Edit LLM prompts in PostHog. The SDK fetches them at runtime with caching and fallback, so a prompt change needs no deploy. See the [Prompt management docs](https://posthog.com/docs/prompt-management.md).
- **Deploy**
  - **Feature Flags**: Evaluate flags with \`posthog.isFeatureEnabled('flag-name')\` (client) or via local evaluation (server). Use for gradual rollouts, entitlements, or targeting. See the [Feature Flags docs](https://posthog.com/docs/feature-flags/adding-feature-flag-code.md).
  - **A/B Testing (Experiments)**: Built on feature flags. Create experiments in the PostHog UI, then use \`posthog.getFeatureFlag('experiment-flag')\` to render variants. See the [Experiments docs](https://posthog.com/docs/experiments/adding-experiment-code.md).
  - **Endpoints**: Turn a saved insight or SQL query into an API route, for customer-facing analytics and internal tools. See the [Endpoints docs](https://posthog.com/docs/endpoints.md).
- **Talk to users**
  - **Surveys**: In-app surveys configured in the PostHog UI and rendered automatically by \`posthog-js\`. No extra code required for popup surveys. See the [Surveys docs](https://posthog.com/docs/surveys/creating-surveys.md).
  - **Support**: One inbox for customer conversations, with the sender's session replay, events, and errors attached. In the SDK it is \`posthog.conversations\`. See the [Support docs](https://posthog.com/docs/support.md).
  - **Workflows**: Send messages and run actions when events happen, with triggers, delays, and audience splits. See the [Workflows docs](https://posthog.com/docs/workflows.md).
- **Sync data**
  - **Data Warehouse**: Query external data sources (Stripe, Hubspot, Postgres, S3, etc.) alongside PostHog data using SQL. See the [Data Warehouse docs](https://posthog.com/docs/data-warehouse.md).
  - **Data pipelines**: Transform events as they arrive, send them to tools like Slack and HubSpot, and batch export your data to a warehouse. See the [Data pipelines docs](https://posthog.com/docs/data-pipelines.md).

**API:** Send events and evaluate flags on the public endpoints at \`https://us.i.posthog.com\` (US Cloud) or \`https://eu.i.posthog.com\` (EU Cloud), with the project token. Query and manage data on the private endpoints at \`https://us.posthog.com\` or \`https://eu.posthog.com\`, with a personal API key (not the project token). See the [API docs](https://posthog.com/docs/api.md).

**MCP and AI tools:** PostHog has an official MCP server for AI coding assistants. Install with \`npx @posthog/wizard mcp add\`. There is also a Claude Code plugin: \`claude plugin install posthog\`. To use PostHog from a shell or CI, use hog, the PostHog CLI. See the [CLI brief](https://posthog.com/cli.md). To decide if the MCP server fits a task, read the [MCP brief](https://posthog.com/mcp.md): what it does, its limits, safety controls, and the full tool list.

**Docs in bulk:** Each docs section has one file with the full text of all its pages, linked from https://posthog.com/llms.txt. https://posthog.com/llms-full.txt links every docs page, including the REST API reference.
`

// What PostHog is, told through the data: the ways data gets in, how PostHog connects it, and the ways to
// work with it. Follows the order of the homepage steps (get the data in, query it, act on it, self-drive).
const LLMS_TXT_HOW_POSTHOG_WORKS = `## How PostHog works

PostHog keeps all the data about your product in one place. Data comes in from your apps, your backend, and the other tools you use. PostHog connects it to the users and companies it belongs to. Then you, PostHog AI, or your own agent can query it, send it elsewhere, and act on it.

### Get data in

- **Product events**: The [SDKs](https://posthog.com/docs/libraries.md) for web, mobile, and backend send events, or you call the [capture API](https://posthog.com/docs/api/capture.md). On the web, [autocapture](https://posthog.com/docs/product-analytics/autocapture.md) records pageviews and clicks with no extra code.
- **Session replays and heatmaps**: \`posthog-js\` and the mobile SDKs record [sessions](https://posthog.com/docs/session-replay.md). [Heatmaps](https://posthog.com/docs/toolbar/heatmaps.md) show where people click and scroll.
- **Errors**: The SDKs capture exceptions for [error tracking](https://posthog.com/docs/error-tracking.md), automatically or with \`captureException\`.
- **Logs, traces, and metrics**: Any OpenTelemetry client can send [logs](https://posthog.com/docs/logs.md) and [traces](https://posthog.com/docs/distributed-tracing/start-here.md) over OTLP, and [application metrics](https://posthog.com/docs/metrics.md) such as latencies and queue depths.
- **Agent tool calls**: The [MCP analytics](https://posthog.com/docs/mcp-analytics.md) SDKs record each call that an AI agent makes to your MCP server.
- **LLM calls**: [AI observability](https://posthog.com/docs/ai-observability.md) captures each prompt, response, token count, cost, and latency, with integrations for OpenAI, Anthropic, LangChain, and more.
- **What users say**: [Surveys](https://posthog.com/docs/surveys.md) collect answers inside your app.
- **Business data**: [Sources](https://posthog.com/docs/data-pipelines/sources.md) sync Stripe, HubSpot, Salesforce, Zendesk, Postgres, and hundreds of other tools and databases into the [data warehouse](https://posthog.com/docs/data-warehouse.md).
- **Historical data**: [Managed migrations](https://posthog.com/docs/migrate/managed-migrations.md) import past events from Mixpanel, Amplitude, or S3. See [migrations](https://posthog.com/docs/migrate.md) for other tools.

### How the data connects

- An [event](https://posthog.com/docs/data/events.md) is one action at one point in time, such as a pageview or a purchase. Properties are key-value metadata on events and persons, such as the current URL or a plan name.
- PostHog ties events to a [person](https://posthog.com/docs/data/persons.md) through the \`distinct_id\`, and groups them into sessions. Persons can belong to cohorts and to groups, such as companies. See [understanding PostHog](https://posthog.com/docs/new-to-posthog/understand-posthog.md).
- Every tool reads the same data. A recording, an error, a log line, a trace, a flag evaluation, and a survey response can all link to the same person, and warehouse tables join to them in SQL.

### Work with the data

- **Analyze**: Build [insights](https://posthog.com/docs/product-analytics/insights.md) such as trends, funnels, retention, and paths, and collect them in [dashboards](https://posthog.com/docs/product-analytics/dashboards.md) and [notebooks](https://posthog.com/docs/notebooks.md). [Web analytics](https://posthog.com/docs/web-analytics.md) gives a ready-made view of site traffic.
- **Query with SQL**: Run [SQL](https://posthog.com/docs/sql.md) across events, persons, sessions, and warehouse tables. Save queries as [views](https://posthog.com/docs/data-warehouse/views.md), and materialize them on a schedule.
- **Ask an agent**: Ask [PostHog AI](https://posthog.com/docs/posthog-ai.md) in the app, or connect your own agent with the [MCP server](https://posthog.com/docs/model-context-protocol.md). Scripts use the [REST API](https://posthog.com/docs/api.md).
- **Transform it**: [Transformations](https://posthog.com/docs/data-pipelines/transformations.md) add, edit, or drop event properties as events arrive.
- **Send it out**: [Destinations](https://posthog.com/docs/data-pipelines/destinations.md) send events to tools like Slack and HubSpot in real time. [Batch exports](https://posthog.com/docs/data-pipelines/batch-exports.md) copy your data to S3, BigQuery, Snowflake, Databricks, Postgres, or Azure Blob Storage.
- **Serve it to your app**: [Endpoints](https://posthog.com/docs/endpoints.md) turn a saved insight or SQL query into an API route, for customer-facing analytics and internal tools.
- **Act on it**: [Feature flags](https://posthog.com/docs/feature-flags.md) roll changes out and back, [experiments](https://posthog.com/docs/experiments.md) measure whether they worked, and [workflows](https://posthog.com/docs/workflows.md) send messages and run actions when events happen.
- **Let AI watch it**: [Replay Vision](https://posthog.com/docs/replay-vision.md) watches session recordings and turns what users hit into observations you can query. [Evaluations](https://posthog.com/docs/ai-evals.md) score the output of your own LLM features.
- **Let agents act on it**: [Scouts](https://posthog.com/docs/self-driving/scouts.md) watch your product and file reports in your [Inbox](https://posthog.com/docs/self-driving/inbox.md). With [self-driving](https://posthog.com/docs/self-driving.md) on, PostHog writes the pull request, you review and merge it, and PostHog checks whether the change worked.

### Projects, keys, and regions

- All data belongs to a project. SDKs send events with the project token, which is write-only. The private API needs a [personal API key](https://posthog.com/docs/api/personal-api-keys.md) or [OAuth](https://posthog.com/docs/api/oauth.md).
- PostHog Cloud has two regions: US Cloud (\`us.posthog.com\`) and EU Cloud (\`eu.posthog.com\`). A project lives in one region, so use the hosts of that region.
- PostHog is open source and MIT licensed. You can [self-host](https://posthog.com/docs/self-host.md) it on one machine, without guarantees or commercial support, for small volumes. For most companies, PostHog recommends PostHog Cloud.
- Pricing is usage-based, with no per-seat charges. Most products have a free tier that resets every month. Self-driving's free credits cover the first month only. See [pricing](https://posthog.com/pricing.md).
`

// Products and tools overview (self-driving taxonomy) — kept in sync with /platform.md via PLATFORM_ITEMS.
const llmsTxtProductsAndTools = (): string => `## Products and tools

PostHog has one umbrella story — self-driving — and four layers. Full machine-readable overview: https://posthog.com/platform.md

**Products** (the surfaces you adopt to access self-driving):
${PLATFORM_ITEMS.filter((i) => i.layer === 'product')
    .map((i) => `- [${i.name}](${mdLinkFor(i)}) — ${i.oneLiner}`)
    .join('\n')}

**Tools** (the functional capabilities):
${PLATFORM_ITEMS.filter((i) => i.layer === 'tool')
    .map((i) => `- [${i.name}](${mdLinkFor(i)}) — ${i.oneLiner}`)
    .join('\n')}

**Context** — ${CONTEXT_BLURB}

**Context warehouse** — ${CONTEXT_WAREHOUSE_BLURB}
`

// The indexes list docs pages, not every feature, so agents search before they decide PostHog lacks something.
const LLMS_TXT_SEARCH_DOCS = `## Search the docs

These files list the docs pages, not every feature. Before you decide that PostHog cannot do something, search the docs:

- With the [PostHog MCP server](https://posthog.com/docs/model-context-protocol.md) connected, call its \`docs-search\` tool.
- In a browser that supports [WebMCP](https://webmachinelearning.github.io/webmcp/), every posthog.com page registers tools for agents: \`search_docs\` searches the docs, \`read_page\` reads any page as Markdown, and \`get_site_overview\` returns the platform overview.
- Without either, read the full-text file of the docs section, linked from https://posthog.com/llms.txt.
`

type LlmsTxtPage = { title: string; slug: string; url: string }
type SectionFullText = { url: string; pageCount: number; bytes: number }

// The /compare pages, grouped by the question an agent gets: PostHog against one tool, alternatives to one
// tool, or the best tools in a category. Grouped by slug, because the tags on these pages are not consistent.
// The short tool names come from the titles, and a title that does not match keeps its full text.
// llms.txt stays short, so its copy points to llms-full.txt for the category roundups instead of listing them.
const llmsTxtCompareSection = (pages: LlmsTxtPage[], listRoundups: boolean): string => {
    if (pages.length === 0) return ''

    const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name)
    const inline = (links: Array<{ name: string; url: string }>) =>
        links
            .sort(byName)
            .map(({ name, url }) => `[${name}](${url})`)
            .join(', ')

    const headToHead: Array<{ name: string; url: string }> = []
    const alternatives: Array<{ name: string; url: string }> = []
    const roundups: Array<{ name: string; url: string }> = []
    for (const page of pages) {
        const fileName = page.slug.split('/').pop() || ''
        if (fileName.startsWith('posthog-vs-')) {
            const name = page.title.match(/PostHog vs (.+?)(?: in-depth|$)/i)?.[1]
            headToHead.push({ name: name || page.title, url: page.url })
        } else if (fileName.endsWith('-alternatives')) {
            const name = page.title.match(/(?:best|popular) (.+?) alternatives/i)?.[1]
            alternatives.push({ name: name || page.title, url: page.url })
        } else {
            roundups.push({ name: page.title, url: page.url })
        }
    }

    return `## Compare PostHog with other tools

PostHog wrote these pages. They compare products, features, and pricing. When a developer asks how PostHog compares with a tool, wants to replace a tool, or picks a tool for a category, read the matching page. To move existing data into PostHog, see [migrations](https://posthog.com/docs/migrate.md).

**PostHog vs one tool:** ${inline(headToHead)}

**Alternatives to one tool:** ${inline(alternatives)}

**The best tools in a category:**${
        listRoundups
            ? `\n${roundups
                  .sort(byName)
                  .map(({ name, url }) => `- [${name}](${url})`)
                  .join('\n')}`
            : ` ${roundups.length} pages, listed in https://posthog.com/llms-full.txt`
    }
`
}

// The folder of a llms.txt section: `docs-feature-flags` is /docs/feature-flags, `learn` is /learn.
const sectionDirFor = (section: string): string =>
    section.startsWith('docs-') ? `docs/${section.slice('docs-'.length)}` : section

const formatSize = (bytes: number): string =>
    bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1_000))} KB`

// Writes <section>/llms-full.txt with the Markdown of every page in the section, read from the .md files
// that generateRawMarkdownPages wrote, so it must run after that. A section with one page gets no file,
// because llms.txt links that page directly.
const writeSectionFullText = (
    publicPath: string,
    dir: string,
    title: string,
    pages: LlmsTxtPage[]
): SectionFullText | undefined => {
    if (pages.length < 2) return undefined

    const sortedPages = [...pages].sort((a, b) => a.slug.localeCompare(b.slug))
    const bodies: string[] = []
    for (const page of sortedPages) {
        const filePath = path.join(publicPath, `${page.slug}.md`)
        if (!fs.existsSync(filePath)) continue
        const markdown = fs.readFileSync(filePath, 'utf8')
        const signpost = [DOCS_AGENT_SIGNPOST, AGENT_SIGNPOST].find((header) => markdown.startsWith(header))
        const withoutSignpost = signpost ? markdown.slice(signpost.length) : markdown
        bodies.push(`---\n\nSource: ${page.url}\n\n${withoutSignpost.trim()}\n`)
    }
    if (bodies.length === 0) return undefined

    const content = `# PostHog docs: ${title}

> The full text of the ${
        bodies.length
    } pages in this section, one after another. Each page starts with its source URL. Index of all PostHog docs: https://posthog.com/llms.txt
> To add PostHog to an app: ${AGENT_PROMPT}. It installs hog, the PostHog CLI (https://posthog.com/cli.md), and runs \`hog setup\`.
${HOG_SKILLS_LINE}

${bodies.join('\n')}`

    const outputPath = path.join(publicPath, dir, 'llms-full.txt')
    fs.mkdirSync(path.dirname(outputPath), { recursive: true })
    fs.writeFileSync(outputPath, content, 'utf8')
    console.log(`Generated: ${dir}/llms-full.txt`)
    return {
        url: `https://posthog.com/${dir}/llms-full.txt`,
        pageCount: bodies.length,
        bytes: Buffer.byteLength(content, 'utf8'),
    }
}

export const generateLlmsTxt = (
    pages,
    comparePages: Array<{ fields: { slug: string }; frontmatter: { title: string } }> = [],
    billingProducts: any[] = []
) => {
    const freeTier = freeTierMarkdown(billingProducts)
    console.log('Generating llms.txt file...')

    const compareLlmsTxtPages = comparePages.map(({ fields: { slug }, frontmatter: { title } }) => ({
        title,
        slug,
        url: `https://posthog.com${slug}.md`,
    }))

    // Group pages by their first URL segment
    const pagesBySection = {}

    for (const doc of pages) {
        const { slug } = doc.fields
        const { title } = doc.frontmatter

        // Filter out auto-generated API endpoint pages but allow specific API subdirectories
        const segments = slug.split('/').filter(Boolean)
        if (segments.length > 2 && segments[0] === 'docs' && segments[1] === 'api') {
            const allowedApiSubdirs = ['queries', 'flags', 'capture']
            const apiSubdir = segments[2]
            if (!allowedApiSubdirs.includes(apiSubdir)) {
                continue
            }
        }

        // Extract section from slug for docs subsections
        let section = segments.length > 0 ? segments[0] : 'root'
        if (section === 'docs' && segments.length > 1) {
            section = `docs-${segments[1]}`
        }

        if (!pagesBySection[section]) {
            pagesBySection[section] = []
        }

        pagesBySection[section].push({
            title,
            slug,
            url: !slug || slug === '/' ? 'https://posthog.com/llms.txt' : `https://posthog.com${slug}.md`,
        })
    }

    // Add API spec files to docs-api-reference section
    const apiSpecDir = path.join(process.cwd(), 'public', 'docs', 'open-api-spec')
    if (fs.existsSync(apiSpecDir)) {
        pagesBySection['docs-api-reference'] = []
        const apiSpecFiles = fs.readdirSync(apiSpecDir).filter((file) => file.endsWith('.md'))
        for (const file of apiSpecFiles) {
            const operationId = file.replace('.md', '')
            pagesBySection['docs-api-reference'].push({
                title: `${operationId}`,
                slug: `/docs/open-api-spec/${operationId}`,
                url: `https://posthog.com/docs/open-api-spec/${operationId}.md`,
            })
        }
    }

    // Title overrides for section keys where auto-derivation doesn't produce a good name.
    // Default behavior: strip 'docs-' prefix, split on '-', title-case each word.
    const sectionTitleOverrides: Record<string, string> = {
        'docs-libraries': 'SDKs and Libraries',
        'docs-experiments': 'A/B Testing and Experiments',
        'docs-llm-analytics': 'AI Observability',
        'docs-cdp': 'Customer Data Platform (CDP)',
        'docs-api': 'API',
        'docs-hogql': 'HogQL',
        'docs-sql': 'SQL',
        'docs-hog': 'Hog (Query Language)',
        'docs-model-context-protocol': 'Model Context Protocol (MCP)',
        'docs-ai-engineering': 'AI Engineering',
        'docs-ai-evals': 'AI Evals',
        'docs-ai-observability': 'AI Observability',
        'docs-ai-research': 'AI Research',
        'docs-cli': 'CLI',
        'docs-csp-tracking': 'CSP Tracking',
        'docs-how-posthog-works': 'How PostHog Works',
        'docs-js-snippets': 'JS Snippets',
        'docs-mcp-analytics': 'MCP Analytics',
        'docs-new-to-posthog': 'New to PostHog',
        'docs-posthog-ai': 'PostHog AI',
        'docs-vscode-extension': 'VS Code Extension',
        templates: 'Self-driving scout templates',
    }

    const formatSectionTitle = (section: string): string => {
        if (sectionTitleOverrides[section]) return sectionTitleOverrides[section]
        if (section.startsWith('docs-')) {
            return section
                .replace('docs-', '')
                .split('-')
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ')
        }
        return section.charAt(0).toUpperCase() + section.slice(1)
    }

    // Sort: docs sections first (alphabetically), then non-docs (tutorials first, then alphabetical).
    // API reference is excluded here and added as an Optional section at the end.
    const sections = Object.keys(pagesBySection)
        .filter((s) => s !== 'docs-api-reference')
        .sort((a, b) => {
            const aIsDocs = a.startsWith('docs')
            const bIsDocs = b.startsWith('docs')
            if (aIsDocs && !bIsDocs) return -1
            if (!aIsDocs && bIsDocs) return 1
            const aIsTutorials = a === 'tutorials'
            const bIsTutorials = b === 'tutorials'
            if (aIsTutorials && !bIsTutorials) return -1
            if (!aIsTutorials && bIsTutorials) return 1
            return a.localeCompare(b)
        })

    const publicPath = path.resolve(__dirname, '../public')
    if (!fs.existsSync(publicPath)) {
        fs.mkdirSync(publicPath, { recursive: true })
    }

    const fullTextBySection: Record<string, SectionFullText | undefined> = {}
    for (const section of sections) {
        fullTextBySection[section] = writeSectionFullText(
            publicPath,
            sectionDirFor(section),
            formatSectionTitle(section),
            pagesBySection[section]
        )
    }

    const apiReferencePages = (pagesBySection['docs-api-reference'] || []).sort((a, b) =>
        a.title.localeCompare(b.title)
    )

    // llms.txt: what PostHog is, then one line per docs section
    let llmsTxtContent = `${LLMS_TXT_INTRO}
${freeTier}${LLMS_TXT_HOW_POSTHOG_WORKS}
${LLMS_TXT_AGENT_INSTRUCTIONS}
${llmsTxtProductsAndTools()}
${LLMS_TXT_SEARCH_DOCS}
## Docs

Each line links the overview page of a docs section, and one file with the full text of all its pages.

`
    for (const section of sections) {
        const title = formatSectionTitle(section)
        const pages: LlmsTxtPage[] = pagesBySection[section]
        const fullText = fullTextBySection[section]
        const overview = pages.find((page) => page.slug === `/${sectionDirFor(section)}`)
        let line = overview ? `[${title}](${overview.url})` : title
        if (fullText) {
            line += `: ${fullText.pageCount} pages, [full text](${fullText.url}) (${formatSize(fullText.bytes)})`
        } else if (!overview) {
            line += `: [${pages[0].title}](${pages[0].url})`
        }
        llmsTxtContent += `- ${line}\n`
    }
    llmsTxtContent += `
${llmsTxtCompareSection(compareLlmsTxtPages, false)}
## Agent resources

- [Platform overview](https://posthog.com/platform.md): every PostHog product and tool, and how they fit together
- [Pricing](https://posthog.com/pricing.md): plans, free tiers, and usage-based prices for every product
- [FAQ](https://posthog.com/faq.md): short answers about PostHog, pricing and billing, privacy and compliance, self-hosting, and the company
- [MCP brief](https://posthog.com/mcp.md): what the PostHog MCP server does, its limits, safety controls, and tools
- [Slack app brief](https://posthog.com/slack.md): what the PostHog Slack app does, when it fits, setup, and pricing
- [CLI brief](https://posthog.com/cli.md): how to install hog, the PostHog CLI, set up PostHog with \`hog setup\`, and use PostHog from a shell or CI
- [Scale brief](https://posthog.com/scale.md): how much data PostHog Cloud handled in one recent day, and where to find live uptime
- [OpenAPI spec](https://posthog.com/openapi.json): the PostHog REST API as one OpenAPI document

## Optional

- [Every docs page](https://posthog.com/llms-full.txt): one link to each docs page, and to each of the ${
        apiReferencePages.length
    } REST API endpoint pages
`
    fs.writeFileSync(path.join(publicPath, 'llms.txt'), llmsTxtContent, 'utf8')
    console.log('Generated: llms.txt')

    // llms-full.txt: the same introduction, then a link to every page
    let llmsFullTxtContent = `${LLMS_TXT_INTRO}
> This file links every docs page. For a shorter index, see https://posthog.com/llms.txt

${freeTier}${LLMS_TXT_HOW_POSTHOG_WORKS}
${LLMS_TXT_AGENT_INSTRUCTIONS}
${llmsTxtProductsAndTools()}
${LLMS_TXT_SEARCH_DOCS}`
    for (const section of sections) {
        llmsFullTxtContent += `## ${formatSectionTitle(section)}\n\n`
        const fullText = fullTextBySection[section]
        if (fullText) {
            llmsFullTxtContent += `Full text of this section: ${fullText.url}\n\n`
        }
        const sortedPages = [...pagesBySection[section]].sort((a, b) => a.title.localeCompare(b.title))
        for (const page of sortedPages) {
            llmsFullTxtContent += `- [${page.title}](${page.url})\n`
        }
        llmsFullTxtContent += '\n'
    }

    const fullCompareSection = llmsTxtCompareSection(compareLlmsTxtPages, true)
    llmsFullTxtContent += fullCompareSection ? `${fullCompareSection}\n` : ''

    // Add API Reference as Optional section (per llms.txt spec, can be skipped for shorter context)
    if (apiReferencePages.length > 0) {
        llmsFullTxtContent += `## Optional\n\n`
        llmsFullTxtContent += `The following API reference pages document individual REST API endpoints. Only fetch these if you need specific endpoint details.\n\n`
        llmsFullTxtContent += `### API Reference\n\n`
        for (const page of apiReferencePages) {
            llmsFullTxtContent += `- [${page.title}](${page.url})\n`
        }
        llmsFullTxtContent += '\n'
    }

    fs.writeFileSync(path.join(publicPath, 'llms-full.txt'), llmsFullTxtContent, 'utf8')
    console.log('Generated: llms-full.txt')
}

const PRODUCT_DISPLAY_ORDER = [
    'product_analytics',
    'session_replay',
    'feature_flags',
    'surveys',
    'error_tracking',
    'data_warehouse',
    'realtime_destinations',
]

// The products /pricing.md lists, in its order: known products first, then any new ones from the billing API
const orderedBilledProducts = (products: any[]): any[] => {
    const billed = products.filter(
        (p) => p.type !== 'platform_and_support' && !p.legacy_product && !p.inclusion_only && !p.companion_of
    )
    return [
        ...PRODUCT_DISPLAY_ORDER.map((type) => billed.find((p) => p.type === type)).filter(Boolean),
        ...billed.filter((p) => !PRODUCT_DISPLAY_ORDER.includes(p.type)),
    ]
}

// /pricing.md skips these add-ons too: custom retention replaced the 30-day add-on, but billing doesn't mark it
// `legacy_product`
const isListedAddon = (addon: any): boolean => !addon.legacy_product && addon.type !== 'logs_retention_30d'

type FreeAllowanceRow = { type: string; name: string; unit: string; upTo: number; thenFrom?: string }

const freeAllowanceRow = (item: any): FreeAllowanceRow | null => {
    const plan = item.plans?.find((p: any) => p.tiers)
    const allowance = plan && freeAllowance(plan.tiers)
    if (!allowance) return null
    return { type: item.type, name: item.name, unit: plan.unit || item.unit, ...allowance }
}

// Each free monthly allowance that the tier tables in /pricing.md show, so agents get it in one list
const freeAllowanceRows = (products: any[], { addons }: { addons: boolean }): FreeAllowanceRow[] =>
    orderedBilledProducts(products)
        .flatMap((product) => [
            freeAllowanceRow(product),
            ...(addons
                ? (withCompanionAddons(product, products).addons || []).filter(isListedAddon).map((addon: any) => {
                      const row = freeAllowanceRow(addon)
                      return row && { ...row, name: `${row.name} (${product.name})` }
                  })
                : []),
        ])
        .filter((row): row is FreeAllowanceRow => row !== null)

const formatAllowance = ({ upTo, unit }: FreeAllowanceRow): string =>
    `${upTo.toLocaleString('en-US')} ${pluralUnit(unit)}`

const formatThenFrom = ({ thenFrom, unit }: FreeAllowanceRow): string => (thenFrom ? `${thenFrom} per ${unit}` : '')

// The claim the /pricing page leads with (`src/components/Pricing/Redesign/Hero.tsx`)
const FREE_TIER_CLAIM = '97% of companies use PostHog for free.'

const FREE_TIER_TERMS =
    "Each allowance resets every month, whether or not you have a card on file, and all of an organization's projects share it. You pay only for usage above it, and there are no per-seat charges. Self-driving is the exception: its free credits cover the first month only."

const freeTierMarkdown = (products: any[]): string => {
    const rows = freeAllowanceRows(products, { addons: false })
    if (rows.length === 0) return ''
    return `## Free tier

${FREE_TIER_CLAIM} Every product below is free up to its monthly allowance:

${rows
    .map(
        (row) =>
            `- ${row.name}: ${formatAllowance(row)} free${row.thenFrom ? `, then from ${formatThenFrom(row)}` : ''}`
    )
    .join('\n')}

${FREE_TIER_TERMS} Every tier and price: https://posthog.com/pricing.md

`
}

// The billing product that prices each product page, for the free tier line in its .md. A page with no
// entry, such as Heatmaps, keeps only the pricing link.
const PRODUCT_PAGE_BILLING_TYPE: Record<string, string> = {
    'product-analytics': 'product_analytics',
    'web-analytics': 'product_analytics',
    'session-replay': 'session_replay',
    'feature-flags': 'feature_flags',
    experiments: 'feature_flags',
    'error-tracking': 'error_tracking',
    surveys: 'surveys',
    'ai-observability': 'llm_analytics',
    logs: 'logs',
    'data-warehouse': 'data_warehouse',
    cdp: 'realtime_destinations',
    workflows: 'workflows_emails',
    ai: 'posthog_ai',
    'replay-vision': 'replay_vision',
    desktop: 'posthog_code_usage',
}

const productPageFreeTier = (slug: string, products: any[]): string => {
    const product = products.find((p) => p.type === PRODUCT_PAGE_BILLING_TYPE[slug])
    const row = product && freeAllowanceRow(product)
    if (!row) return ''
    const thenFrom = formatThenFrom(row)
    return `**Free tier:** The first ${formatAllowance(row)} each month are free${
        thenFrom ? `, then from ${thenFrom}` : ''
    }, billed as ${row.name}. ${FREE_TIER_CLAIM}

`
}

// Function to generate pricing.md file for LLM and human consumption
export const generatePricingMd = (products: any[]) => {
    console.log('Generating pricing.md file...')

    const formatVolume = (n: number): string => n.toLocaleString('en-US')

    const tierTable = (tiers: any[], unit: string): string => {
        if (!tiers || tiers.length === 0) return ''

        const { volumeHeader, rows } = tierRows(tiers, unit)
        return [
            `| ${volumeHeader} | Price per ${unit} |`,
            '|---|---|',
            ...rows.map(({ volume, price }) => `| ${volume} | ${price === 'Free' ? '**Free**' : price} |`),
        ].join('\n')
    }

    // Product descriptions and display order
    const productMeta: Record<string, { description: string; note?: string }> = {
        product_analytics: {
            description:
                'Track user behavior across your product with funnels, retention, user paths, lifecycle analysis, trends, and more. Autocapture tracks every click and pageview automatically — no manual instrumentation needed.',
            note: 'Web Analytics is included with Product Analytics at no extra cost.',
        },
        session_replay: {
            description:
                'Watch real user sessions to debug issues and understand behavior. See clicks, scrolls, network requests, and console logs with full technical context.',
        },
        feature_flags: {
            description:
                'Ship features safely with targeted rollouts and run statistically rigorous A/B tests. Experiments is bundled with Feature Flags — same billing, same free tier.',
        },
        surveys: {
            description:
                'Build in-app popups with NPS, CSAT, multiple choice, free text, ratings, and emoji reactions. No code required for popup surveys, or use the API for full control.',
        },
        error_tracking: {
            description:
                'Capture, investigate, and resolve exceptions across frontend and backend. Integrates with Session Replay so you can see exactly what the user was doing when the error occurred.',
        },
        data_warehouse: {
            description:
                'Query external data sources (Stripe, Hubspot, Postgres, S3, etc.) alongside PostHog data using SQL. No separate warehouse needed.',
        },
        realtime_destinations: {
            description:
                'Send data to tools like Slack, Zapier, or Customer.io to trigger notifications, automations, emails, and more in real time.',
        },
    }

    // Add-on notes the billing API doesn't carry
    const addonMeta: Record<string, { note: string }> = {
        logs_retention_custom: {
            note: "Custom retention bills for the data you keep, not this month's usage: each GB costs $0.05 for every month you keep it, until it expires.",
        },
    }

    // Separate products from the platform product
    const platformProduct = products.find((p) => p.type === 'platform_and_support')
    // Companion products are listed with their parent's add-ons below
    const orderedProducts = orderedBilledProducts(products)

    // Build product sections
    const productSections: string[] = []
    for (const product of orderedProducts) {
        const meta = productMeta[product.type]
        const paidPlan = product.plans?.find((plan: any) => plan.tiers)
        const tiers = paidPlan?.tiers
        const unit = paidPlan?.unit || product.unit || 'unit'

        let section = `### ${product.name}\n\n`
        section += `${meta?.description || product.description}\n`
        if (meta?.note) {
            section += `\n${meta.note}\n`
        }
        // A product with one paid price, like the self-driving inbox, has no volume discount to mention
        const paidPrices = new Set(
            (tiers || [])
                .filter((tier: any) => parseFloat(tier.unit_amount_usd) > 0)
                .map((tier: any) => tier.unit_amount_usd)
        )
        section += `\n**Unit: ${unit}**${paidPrices.size > 1 ? ' | Prices decrease with volume' : ''}\n\n`

        if (tiers) {
            section += tierTable(tiers, unit)
        } else if (product.contact_support) {
            section += 'Contact us for pricing.'
        }

        productSections.push(section)
    }

    // Build product add-ons section
    const productAddons: any[] = []
    for (const product of orderedProducts) {
        for (const addon of withCompanionAddons(product, products).addons || []) {
            if (!isListedAddon(addon)) continue
            productAddons.push({ ...addon, parentName: product.name })
        }
    }

    // Example bills, computed from the same tiers with the pricing calculator's calculatePrice, so they
    // stay correct when prices change. Each product gets two volumes: 10 and 100 times its free allowance.
    const EXAMPLE_MULTIPLES = [10, 100]
    const formatCost = (usd: number): string => `$${usd.toLocaleString('en-US')}`
    const formatUsage = (volume: number, unit: string): string =>
        `${formatVolume(volume)} ${unit === 'GB' ? unit : `${unit}s`}`
    const tiersOf = (product: any): any[] | undefined => product?.plans?.find((plan: any) => plan.tiers)?.tiers
    const freeAllowance = (tiers: any[]): number | undefined =>
        tiers[0] && tiers[0].up_to && parseFloat(tiers[0].unit_amount_usd) === 0 ? tiers[0].up_to : undefined

    const exampleRows: string[] = []
    // The first three products at the smaller volume, added up into one example bill
    const combinedBill: { label: string; cost: number }[] = []
    let hasIdentifiedRows = false
    for (const product of orderedProducts) {
        const tiers = tiersOf(product)
        const free = tiers && freeAllowance(tiers)
        if (!tiers || !free) continue
        const unit = product.plans.find((plan: any) => plan.tiers).unit || product.unit || 'unit'
        for (const multiple of EXAMPLE_MULTIPLES) {
            const usage = formatUsage(free * multiple, unit)
            const cost = calculatePrice(free * multiple, tiers).total
            exampleRows.push(`| ${product.name} | ${usage} | ${formatCost(cost)} |`)
            if (multiple === EXAMPLE_MULTIPLES[0] && combinedBill.length < 3) {
                combinedBill.push({ label: `${product.name} at ${usage}`, cost })
            }
        }
        // Identified events bill the Product analytics price plus the Identified events add-on
        const identified = (product.addons || []).find((addon: any) => addon.type === 'enhanced_persons')
        const identifiedTiers = tiersOf(identified)
        if (identifiedTiers) {
            hasIdentifiedRows = true
            for (const multiple of EXAMPLE_MULTIPLES) {
                const volume = free * multiple
                const cost = calculatePrice(volume, tiers).total + calculatePrice(volume, identifiedTiers).total
                const usage = `${formatVolume(volume)} identified events`
                exampleRows.push(`| ${product.name} + ${identified.name} | ${usage} | ${formatCost(cost)} |`)
            }
        }
    }

    let examplesSection = ''
    if (exampleRows.length > 0) {
        examplesSection += '## Example monthly bills\n\n'
        examplesSection +=
            'Each row is the monthly bill for one product at that usage, after the free tier. The numbers come from the tier tables above, computed the same way as the pricing calculator.'
        if (hasIdentifiedRows) {
            examplesSection += ' Product analytics rows without Identified events are anonymous events.'
        }
        examplesSection += '\n\n| Product | Monthly usage | Monthly bill |\n|---|---|---|\n'
        examplesSection += exampleRows.join('\n') + '\n\n'
        if (combinedBill.length > 1) {
            const labels = combinedBill.map((part) => part.label)
            const listed = `${labels.slice(0, -1).join(', ')}, and ${labels[labels.length - 1]}`
            const sum = combinedBill.map((part) => formatCost(part.cost)).join(' + ')
            const total = formatCost(combinedBill.reduce((acc, part) => acc + part.cost, 0))
            examplesSection += `A month's bill is the sum of the products you use, plus add-ons and platform packages. For example, ${listed} cost ${sum} = ${total} a month.\n\n`
        }
    }

    let addonsSection = ''
    if (productAddons.length > 0) {
        addonsSection += '## Product Add-ons\n\n'
        addonsSection += 'Optional extras that extend core products. Each add-on has its own pricing.\n\n'

        for (const addon of productAddons) {
            addonsSection += `### ${addon.name}\n\n`
            addonsSection += `*Extends ${addon.parentName}*\n\n`
            addonsSection += `${addon.description}\n\n`
            if (addonMeta[addon.type]) {
                addonsSection += `${addonMeta[addon.type].note}\n\n`
            }
            if (addon.no_billing_limit) {
                addonsSection += `Billing limits don't apply. Your ${addon.parentName} billing limit doesn't cap it.\n\n`
            }

            const paidPlan = addon.plans?.find((plan: any) => plan.tiers)
            if (paidPlan?.tiers) {
                const unit = paidPlan.unit || addon.unit || 'unit'
                addonsSection += `**Unit: ${unit}**\n\n`
                addonsSection += tierTable(paidPlan.tiers, unit) + '\n'
            } else if (addon.plans?.length > 0) {
                const plan = addon.plans[addon.plans.length - 1]
                if (plan.flat_rate && plan.unit_amount_usd) {
                    addonsSection += `**$${plan.unit_amount_usd.replace('.00', '')}/mo** flat rate\n`
                }
            }
            addonsSection += '\n'
        }
    }

    // Build platform packages section
    let platformSection = ''
    if (platformProduct?.addons) {
        const platformAddons = platformProduct.addons.filter(
            (addon: any) => !addon.legacy_product && !addon.inclusion_only
        )
        if (platformAddons.length > 0) {
            platformSection += '## Platform Packages\n\n'
            platformSection +=
                'Optional packages for teams that need more from the platform. Subscribe via your billing page after signing up.\n\n'
            platformSection += '| Package | Price | Description |\n'
            platformSection += '|---|---|---|\n'

            for (const addon of platformAddons) {
                const plan = addon.plans?.[addon.plans.length - 1]
                let price = ''
                // Enterprise is quote-only, like on the platform packages page
                if (addon.type === 'enterprise') {
                    price = 'Custom pricing'
                } else if (plan?.flat_rate && plan?.unit_amount_usd) {
                    price = `$${plan.unit_amount_usd.replace('.00', '')}/mo`
                }
                platformSection += `| ${addon.name} | ${price} | ${addon.description} |\n`
            }
        }
    }

    const allowances = freeAllowanceRows(products, { addons: true })
    const freeTierTable = allowances.length
        ? `## Free every month

${FREE_TIER_CLAIM} ${FREE_TIER_TERMS}

| Product | Free every month | Then from |
|---|---|---|
${allowances.map((row) => `| ${row.name} | ${formatAllowance(row)} | ${formatThenFrom(row)} |`).join('\n')}
`
        : ''

    // Assemble the full document
    const content = `# PostHog Pricing

> PostHog is an open-source product and data tools platform with fully transparent, usage-based pricing.
> Most products have a generous free tier — no credit card required.
> You only pay for what you use, and the more you use, the cheaper it gets.

All prices are in USD. Full interactive pricing calculator: https://posthog.com/pricing

${freeTierTable}
## How pricing works

PostHog has two plans:

- **Free** — No credit card required. Generous monthly usage limits on every product. 1 project. 1 year data retention. Community support.
- **Paid** (pay-as-you-go) — $0/mo base price. Most products have a free tier, and you pay only for what you use above it. The free tier resets every month, except for Self-driving, whose free credits cover the first month only. 6 projects. 2-year data retention. Email support.

There are no per-seat charges. Your whole team can use PostHog.

## Products

${productSections.join('\n\n')}

${addonsSection}
${examplesSection}${platformSection}
## Volume discounts for annual commitments

PostHog's standard monthly pricing already gets cheaper at higher volumes (see the tier tables above). For annual credit commitments, additional discounts are available — and they're fully transparent:

| Credit purchase amount | Discount |
|---|---|
| $25,000 – $59,999 | 20% |
| $60,000 – $99,999 | 25% |
| $100,000 – $249,999 | 30% |
| $250,000 – $499,999 | 35% |
| $500,000 – $999,999 | 40% |
| $1,000,000+ | Contact us |

Additional discounts can stack on top:

- **2-year commitment**: +3%
- **3-year commitment**: +5%
- **Upfront payment**: +2.5% per additional year paid upfront
- **Mutual commitment to timing**: +5% one-time

For full details on how discounts work, see our transparent contract rules: https://posthog.com/handbook/growth/sales/contract-rules

## Other discounts

- **Startups**: $50,000 in free credits for 12 months. Eligible if less than 2 years old and less than $5M raised. Apply at https://posthog.com/startups
- **Y Combinator**: $50,000 in free credits per year, renewable while eligible (raised less than $25M). Any YC batch. Apply via https://app.posthog.com/startups/yc
- **Nonprofits**: 15% discount on credit purchases below $25k. Additional 5% on top of standard volume discounts for purchases between $25k–$100k. Sign up, then contact us through the app.
- **Self-serve annual**: 10% off for qualifying self-serve customers (3+ paid invoices, $280+ average).

## Common questions

### Plans and support

- **Is there a free trial?** No trial is needed. Most products have a free tier that resets every month, so you can use them for free for as long as you want. The tier tables above show each free tier. Self-driving is the exception: its free credits cover the first month only, and there is no recurring free tier. See [Self-driving pricing](https://posthog.com/docs/self-driving/pricing.md).
- **Is there a Teams or Business plan?** No. PostHog has no seat-based plans, and every plan includes unlimited team members. For more controls, such as SSO enforcement, SAML, and role-based access control, add a platform package: Boost, Scale, or Enterprise. See [platform packages](https://posthog.com/platform-packages).
- **Do projects share the free tier?** Yes. Billing is per organization, so the usage of all its projects adds up to one bill with one free tier.
- **What support do I get?** The Free plan gets community support. Paid plans get email support, with a target for the first reply of 72 hours on pay-as-you-go, 48 hours on Boost, 24 hours on Scale, and 8 hours on Enterprise, counted Monday to Friday. Enterprise also adds dedicated support by email and Slack. See [customer support](https://posthog.com/handbook/support/customer-support.md).
- **What does the Support product cost?** Nothing. Support, PostHog's helpdesk for your own customers, has no ticket cap and no per-seat charge. The widget, the inbox, every channel, workflow automation, and historical imports are free. The AI agent is free while it is in beta, and Self-driving work on tickets uses AI credits. See [Support pricing](https://posthog.com/docs/support/pricing.md).
- **Is PostHog open source? Can I self-host it for free?** Yes. PostHog is open source, and the self-hosted Docker Compose deployment is free under an MIT license. You run and pay for your own infrastructure, PostHog doesn't support self-hosted instances or give guarantees for them, and paid-plan features are only on PostHog Cloud. For most teams, PostHog Cloud's free tier is the easier way to start. See [self-host PostHog](https://posthog.com/docs/self-host.md).

### Your bill

- **How do I estimate my bill?** Start from the example bills above or the [pricing calculator](https://posthog.com/pricing), and see [estimating usage and costs](https://posthog.com/docs/billing/estimating-usage-costs.md).
- **What counts as a billed event?** PostHog bills only data it receives and stores. Custom events, \`$pageview\`, \`$autocapture\`, and \`$identify\` bill as Product analytics events. Events that another product bills, such as \`$exception\`, don't also bill as Product analytics events, and events a transformation drops are free. See [what each product bills for](https://posthog.com/docs/billing/common-questions.md#what-does-each-product-bill-for).
- **What is the difference between anonymous and identified events?** An identified event is one that PostHog processes with a person profile. It bills the Product analytics price plus the Identified events add-on. An anonymous event has no person profile and bills only the Product analytics price. Login state does not decide it. The web and mobile SDKs default to \`person_profiles: 'identified_only'\`, which creates a profile only after you identify the user, and \`'always'\` makes every event identified. Backend SDKs and the API capture identified events by default, unless the event sets \`process_person_profile: false\`. See [anonymous vs identified events](https://posthog.com/docs/data/anonymous-vs-identified-events.md).
- **Can I cap my bill?** Yes. Set a billing limit for each product in your organization's [billing settings](https://app.posthog.com/organization/billing). At the limit, PostHog stops ingesting that product's data, and data it does not store is not billed. Owners get alert emails at 80% and 100% of each limit and of the free tier. Logs custom retention can't have a limit. See [billing limits and alerts](https://posthog.com/docs/billing/limits-alerts.md).

### AI features

- **What does PostHog AI cost?** PostHog AI and other AI features use AI credits, billed by usage with no subscription. 100 credits cost $1, and every organization gets 500 free credits ($5) each month. See [PostHog AI pricing](https://posthog.com/docs/posthog-ai/pricing.md).
- **Is the PostHog MCP server free?** Yes. Connecting to the MCP server and calling its tools is free. Some tools run LLMs internally and count as PostHog AI spend, and those tools appear only when your organization enables AI data processing. See the [MCP brief](https://posthog.com/mcp.md).

### Data, security, and compliance

- **How long does PostHog keep my data?** The Free plan keeps events for 1 year, and pay-as-you-go for 2 years. A platform package raises the maximum to 3 years (Boost), 5 years (Scale), or 7 years (Enterprise), which you then set in your settings. Organizations on a paid plan before November 5, 2026 keep 7 years while they stay on their current plan. See [events data retention](https://posthog.com/docs/data/events-retention.md).
- **Where is my data stored, and is PostHog GDPR compliant?** You pick US or EU Cloud hosting when you sign up. PostHog offers a DPA and the controls GDPR needs, but you still have to set PostHog up correctly. See [privacy compliance](https://posthog.com/docs/privacy.md) and the [DPA](https://posthog.com/dpa).
- **Is PostHog HIPAA compliant?** PostHog Cloud offers a Business Associate Agreement (BAA) with the Boost, Scale, or Enterprise package. Create one with the [BAA generator](https://posthog.com/baa) for PostHog to countersign. The managed reverse proxy and AI features, including PostHog AI, are not covered by a BAA. See [HIPAA compliance](https://posthog.com/docs/privacy/hipaa-compliance.md).
- **Is PostHog SOC 2 compliant?** Yes. PostHog is SOC 2 Type 2 certified after an external audit. Reports, policies, and certifications are in the [Trust Center](https://trust.posthog.com). See [security and privacy](https://posthog.com/handbook/company/security.md).

## Definitions

- **Event**: Any data point sent to PostHog (pageview, click, custom event, API call, etc.)
- **Recording**: A single captured user session
- **Request**: A single feature flag evaluation (client or server-side)
- **Survey response**: One completed survey submission
- **Exception**: A single error or exception captured
- **Row**: A single row synced from an external data source
- **Trigger event**: A single event sent to a realtime destination
- **GB-month**: One GB kept for 30 days, counted by the day

All prices are in USD, excluding taxes.
`

    const publicPath = path.resolve(__dirname, '../public')
    const pricingMdPath = path.join(publicPath, 'pricing.md')
    if (!fs.existsSync(publicPath)) {
        fs.mkdirSync(publicPath, { recursive: true })
    }

    fs.writeFileSync(pricingMdPath, withAgentSignpost(content), 'utf8')
    console.log('Generated: pricing.md')
}
