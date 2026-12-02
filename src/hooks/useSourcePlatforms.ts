import { useMemo } from 'react'
import { useStaticQuery, graphql } from 'gatsby'
import { getSourceDocsPath } from '../lib/sourceDocs'

export default function useSourcePlatforms({ includeUnreleased = false }: { includeUnreleased?: boolean } = {}) {
    const { allPostHogSource } = useStaticQuery(graphql`
        query SourcePlatforms {
            allPostHogSource(sort: { fields: name, order: ASC }) {
                nodes {
                    name
                    slug
                    category
                    unreleased
                    mdx {
                        fields {
                            slug
                        }
                    }
                    icon_url
                }
            }
        }
    `)

    return useMemo(
        () =>
            allPostHogSource.nodes
                .filter((node: { unreleased?: boolean | null }) => includeUnreleased || node.unreleased !== true)
                .map((node: any) => ({
                    label: node.name,
                    url: getSourceDocsPath(node),
                    image: node.icon_url,
                    category: node.category as string | null,
                })),
        [allPostHogSource, includeUnreleased]
    )
}
