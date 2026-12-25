import React from 'react'
import { SEO } from 'components/seo'
import ResourceItem from 'components/Docs/ResourceItem'
import Intro from 'components/Docs/Intro'
import ReaderView from 'components/ReaderView'
import Link from 'components/Link'
import useProduct from 'hooks/useProduct'
import { buildProductMenuTabs, ProductSwitcher } from 'components/Products/ReaderViewProduct'

export const Content = () => {
    return (
        <>
            <section className="mb-8">
                <h2 className="mb-4">Overview</h2>
                <div>
                    <p>
                        PostHog Distributed Tracing works with the OpenTelemetry Protocol (OTLP). Use standard
                        OpenTelemetry libraries to send spans to PostHog using your project token. On Node.js and
                        Python, the PostHog SDK can also create and export spans itself, with no OpenTelemetry
                        dependency. See the <Link to="/docs/distributed-tracing/installation/nodejs">Node.js</Link> and{' '}
                        <Link to="/docs/distributed-tracing/installation/python">Python</Link> guides.
                    </p>
                </div>
            </section>

            <section className="mb-8">
                <h2 className="mb-4 mt-0">Why use PostHog Distributed Tracing?</h2>
                <div>
                    <ul>
                        <li>
                            <b>OpenTelemetry-compatible.</b> Use standard OpenTelemetry SDKs, no PostHog packages
                            required. Works with any compatible client, or with the span API in{' '}
                            <code>posthog-node</code> and <code>posthog</code> for Python.
                        </li>
                        <li>
                            <b>Part of the observability suite.</b> Traces use the same OpenTelemetry ingestion as{' '}
                            <Link to="/docs/logs">Logs</Link>, in the same PostHog project as session replays, errors,
                            and analytics.
                        </li>
                        <li>
                            <b>No vendor lock-in.</b> Works with your existing OpenTelemetry setup.
                        </li>
                    </ul>
                </div>
            </section>

            <section className="mb-8">
                <h2 className="mb-4 mt-0">How it works</h2>
                <div>
                    <p>Distributed tracing acts as a generic OTLP receiver built by PostHog. Here's how it works:</p>
                    <ol>
                        <li>Use standard OpenTelemetry tracing APIs in your application</li>
                        <li>Include your project token in the Authorization header or as a query parameter</li>
                        <li>Configure your OpenTelemetry client to send spans to PostHog's HTTP endpoint</li>
                        <li>Search and explore your traces in the PostHog interface</li>
                    </ol>
                </div>
            </section>

            <section className="mb-8">
                <h2 className="mb-4">Next steps</h2>
                <ul className="m-0 mb-3 p-0 flex flex-col gap-4 md:grid grid-cols-1 @md:grid-cols-2">
                    <ResourceItem
                        type="Getting started"
                        title="Start here"
                        description="Set up an OpenTelemetry exporter or PostHog SDK and send your first spans"
                        url="/docs/distributed-tracing/start-here"
                    />
                    <ResourceItem
                        type="Getting started"
                        title="Installation"
                        description="Language-specific guides for exporting OpenTelemetry traces to PostHog"
                        url="/docs/distributed-tracing/installation"
                    />
                    <ResourceItem
                        type="Concepts"
                        title="Why distributed tracing"
                        description="What a trace is, what it shows you that nothing else does, and when it saves you"
                        url="/docs/distributed-tracing/basics"
                    />
                    <ResourceItem
                        type="Concepts"
                        title="Linking to other data"
                        description="How spans connect to persons, Session Replay, Logs, Error Tracking, and AI Observability"
                        url="/docs/distributed-tracing/correlate-data"
                    />
                    <ResourceItem
                        type="Concepts"
                        title="Data schema"
                        description="Columns, base64 hex conversions, duration units, and cluster limits for posthog.trace_spans"
                        url="/docs/distributed-tracing/sql"
                    />
                    <ResourceItem
                        type="Concepts"
                        title="Data retention"
                        description="14-day default span retention, environment settings, and the 24-hour update cooldown"
                        url="/docs/distributed-tracing/data-retention"
                    />
                    <ResourceItem
                        type="Use cases"
                        title="Search and filter traces"
                        description="Filter spans by service, status, duration, and attributes across Web, MCP, API, and SQL"
                        url="/docs/distributed-tracing/search"
                    />
                    <ResourceItem
                        type="Use cases"
                        title="Inspect traces and spans"
                        description="Read waterfalls, flame graphs, MCP trace summaries, and correlated logs or errors"
                        url="/docs/distributed-tracing/inspect-traces"
                    />
                    <ResourceItem
                        type="Use cases"
                        title="Operations and comparisons"
                        description="Rank operations by p95 latency and diff performance across deploy windows"
                        url="/docs/distributed-tracing/operations-and-compare"
                    />
                    <ResourceItem
                        type="Use cases"
                        title="Correlate across PostHog"
                        description="Follow requests across Session Replay, Logs, Error Tracking, and SQL queries"
                        url="/docs/distributed-tracing/correlate-across-posthog"
                    />
                    <ResourceItem
                        type="Use cases"
                        title="Link traces to AI Observability"
                        description="Connect OpenTelemetry spans with LLM generations across PostHog SDKs and SQL"
                        url="/docs/distributed-tracing/link-ai-observability"
                    />
                    <ResourceItem
                        type="Reference"
                        title="Tracing API"
                        description="Query spans, aggregates, and service health programmatically over REST"
                        url="/docs/api/tracing"
                    />
                </ul>
            </section>
        </>
    )
}

const DistributedTracing: React.FC = () => {
    // Same Product / Pricing / Docs tab strip and product switcher as /tracing,
    // so the sidebar stays put when you move between the product and its docs.
    const productData = useProduct({ handle: 'traces' }) as any
    const menuTabs = buildProductMenuTabs({
        productData,
        activeSurface: 'docs',
        currentPath: '/docs/distributed-tracing',
    })

    return (
        <ReaderView
            menuTabs={menuTabs}
            productSelect={
                productData ? <ProductSwitcher activeHandle={productData.handle} surface="docs" /> : undefined
            }
        >
            <SEO title="Distributed tracing - Docs - PostHog" />

            <div className="mx-auto max-w-4xl">
                <section className="mb-6">
                    <Intro
                        subheader="Getting started"
                        title="Distributed tracing"
                        description="Capture and explore distributed traces with PostHog and OpenTelemetry."
                        buttonText="Get started!"
                        buttonLink="/docs/distributed-tracing/start-here"
                    />
                </section>

                <Content />
            </div>
        </ReaderView>
    )
}

export default DistributedTracing
