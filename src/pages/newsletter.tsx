import React from 'react'
import { graphql } from 'gatsby'
import SEO from 'components/seo'
import ReaderView from 'components/ReaderView'
import { useLearnSidebar } from 'components/Learn/Home/LearnSidebar'
import FeaturedPost from 'components/PostsIndex/FeaturedPost'
import Hero, { HeroHeader } from 'components/BuildMode/Hero'
import PostsGallery from 'components/PostsIndex/PostsGallery'
import { PostSummary } from 'components/PostsIndex/types'

export default function NewsletterPage({ data }: { data: { posts: { nodes: PostSummary[] } } }): JSX.Element {
    const posts = data.posts.nodes.filter((post) => post.frontmatter?.title)
    const featured = posts[0]
    // Shows the Learn sidebar on /newsletter?sidenav=learn
    const learnSidebar = useLearnSidebar()

    return (
        <>
            <SEO
                title="build mode – PostHog"
                description="Tools, tactics, and taste for product builders. Advice on building great products, lessons (and mistakes) from building PostHog, and deep dives into the strategies of top startups."
            />
            <ReaderView
                leftSidebar={learnSidebar}
                hideLeftSidebar={!learnSidebar}
                hideSidebarSearch
                hideRightSidebar
                showQuestions={false}
                hideMarkdownActions
            >
                <div className="@container not-prose text-pretty text-primary">
                    <div className="relative mx-auto w-full max-w-6xl px-4 pb-12 @2xl:pb-20 @xl:px-8">
                        <HeroHeader />
                        <Hero className="mt-2 @2xl:mt-4" placement="build-mode-header" />
                        {featured && (
                            <header className="mt-8 @2xl:mt-16">
                                <FeaturedPost post={featured} />
                            </header>
                        )}
                        <div className="mt-8 @2xl:mt-16">
                            <PostsGallery posts={posts.slice(1)} searchName="build-mode-search" />
                        </div>
                        <hr className="my-10 h-px border-none bg-red/40 @2xl:my-16" />
                        <HeroHeader placement="build-mode-footer" />
                    </div>
                </div>
            </ReaderView>
        </>
    )
}

export const query = graphql`
    {
        posts: allMdx(
            filter: {
                isFuture: { eq: false }
                fields: { slug: { regex: "/^/newsletter/" } }
                frontmatter: { date: { ne: null } }
            }
            sort: { order: DESC, fields: [frontmatter___date] }
        ) {
            nodes {
                id
                fields {
                    slug
                    wordCount
                    pageViews
                }
                excerpt(pruneLength: 200)
                frontmatter {
                    title
                    shortDate: date(formatString: "MMM D")
                    fullDate: date(formatString: "MMM D, YYYY")
                    tags
                    seo {
                        metaDescription
                    }
                    featuredImage {
                        publicURL
                        childImageSharp {
                            gatsbyImageData(width: 1600)
                        }
                    }
                    authors: authorData {
                        name
                    }
                }
            }
        }
    }
`
