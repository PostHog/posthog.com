import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { graphql, navigate } from 'gatsby'
import SEO from 'components/seo'
import { sfBenchmark } from 'components/CompensationCalculator/compensation_data/sf_benchmark'
import OSButton from 'components/OSButton'
import ScrollArea from 'components/RadixUI/ScrollArea'
import Mark from 'mark.js'
import { formatTeamName } from 'lib/utils'
import JobPage from 'components/Job/JobPage'
import type { GitHubIssue } from 'components/Job/JobSections'
import { parseJobDescription } from 'components/Job/parseJobDescription'

// Add custom ordering for role groupings - same as careers page
const roleGroupingOrder = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'Operations']

const hideTeamsByJob = ['Technical ex-founder', 'Speculative application']

interface JobProps {
    data: {
        teams: any
        objectives: any
        mission: any
        allJobPostings: any
        ashbyJobPosting: {
            info: any
            id: string
            parent: any
            fields: {
                html: string
                title: string
                slug: string
                locations: any
            }
        }
    }
    pageContext: {
        gitHubIssues: GitHubIssue[]
    }
}

// Separate component for left sidebar to prevent re-renders
const LeftSidebarContent = React.memo(
    ({
        searchQuery,
        setSearchQuery,
        filteredJobs,
        jobGroups,
        slug,
        navigate,
    }: {
        searchQuery: string
        setSearchQuery: (value: string) => void
        filteredJobs: any[]
        jobGroups: any[]
        slug: string
        navigate: any
    }) => {
        const jobListRef = useRef<HTMLDivElement>(null)
        const markedRef = useRef<Mark | null>(null)

        // Handle search input
        const handleSearchChange = useCallback(
            (e: React.ChangeEvent<HTMLInputElement>) => {
                const value = e.target.value
                setSearchQuery(value)
            },
            [setSearchQuery]
        )

        // Apply highlighting when search query changes
        useEffect(() => {
            if (jobListRef.current && searchQuery.trim()) {
                if (markedRef.current) {
                    markedRef.current.unmark()
                }
                // Only highlight job titles, not team names or other text
                const jobTitleElements = jobListRef.current.querySelectorAll('[data-job-title]')
                if (jobTitleElements.length > 0) {
                    // Convert NodeListOf<Element> to HTMLElement array
                    const elements = Array.from(jobTitleElements) as HTMLElement[]
                    markedRef.current = new Mark(elements)
                    markedRef.current.mark(searchQuery, {
                        separateWordSearch: false,
                        accuracy: 'partially',
                    })
                }
            } else if (markedRef.current) {
                markedRef.current.unmark()
            }
        }, [searchQuery])

        // Handle ESC key to clear search
        const handleSearchKeyDown = useCallback(
            (e: React.KeyboardEvent) => {
                if (e.key === 'Escape') {
                    setSearchQuery('')
                    if (markedRef.current) {
                        markedRef.current.unmark()
                    }
                }
            },
            [setSearchQuery]
        )

        // Handle clear search button
        const handleClearSearch = useCallback(() => {
            setSearchQuery('')
            if (markedRef.current) {
                markedRef.current.unmark()
            }
        }, [setSearchQuery])

        // Cleanup highlighting on unmount
        useEffect(() => {
            return () => {
                if (markedRef.current) {
                    markedRef.current.unmark()
                }
            }
        }, [])

        return (
            <ScrollArea className="h-full">
                {/* Job list */}
                <div ref={jobListRef} data-sidebar-label>
                    {searchQuery.trim() ? (
                        // Show search results
                        <>
                            <h3 className="text-sm font-normal px-1.5 text-secondary pb-1 mt-0 mb-1 border-b border-primary tracking-normal">
                                {filteredJobs.length} search result{filteredJobs.length !== 1 ? 's' : ''}
                            </h3>
                            {filteredJobs.length > 0 ? (
                                <ul className="list-none p-0 space-y-px">
                                    {filteredJobs.map((job: any) => {
                                        const isCurrentJob = job.fields.slug === slug
                                        return (
                                            <li key={job.fields.title} className="p-0">
                                                <OSButton
                                                    size="sm"
                                                    align="left"
                                                    width="full"
                                                    active={isCurrentJob}
                                                    onClick={() => navigate(job.fields.slug)}
                                                >
                                                    <div className="flex flex-col w-full items-start">
                                                        <span data-job-title className="font-semibold text-[14px]">
                                                            {job.fields.title.split(' - ')[0]}
                                                        </span>
                                                        {!hideTeamsByJob.includes(job.fields?.title) && (
                                                            <span className="text-[12px] text-secondary !font-normal">
                                                                {(() => {
                                                                    const teamsField = job.parent?.customFields?.find(
                                                                        (field: { title: string }) =>
                                                                            field.title === 'Teams'
                                                                    )
                                                                    const teams = teamsField
                                                                        ? JSON.parse(teamsField.value)
                                                                        : []
                                                                    return teams.length > 1
                                                                        ? 'Multiple teams'
                                                                        : teams.length === 1 && formatTeamName(teams[0])
                                                                })()}
                                                            </span>
                                                        )}
                                                    </div>
                                                </OSButton>
                                            </li>
                                        )
                                    })}
                                </ul>
                            ) : (
                                <p className="text-secondary text-sm px-1.5 py-2 italic">
                                    No roles found matching "{searchQuery}"
                                </p>
                            )}
                        </>
                    ) : (
                        // Show grouped results
                        jobGroups.map((group) => (
                            <div key={group.name} className="mb-2 last:mb-0">
                                <h3 className="text-sm font-normal px-1.5 text-secondary pb-1 mt-0 mb-1 border-b border-primary tracking-normal">
                                    {group.name}
                                </h3>
                                <ul className="list-none p-0 space-y-px">
                                    {group.jobs.map((job: any) => {
                                        const isCurrentJob = job.fields.slug === slug
                                        return (
                                            <li key={job.fields.title} className="p-0">
                                                <OSButton
                                                    size="sm"
                                                    align="left"
                                                    width="full"
                                                    active={isCurrentJob}
                                                    onClick={() => navigate(job.fields.slug)}
                                                >
                                                    <div className="flex flex-col w-full items-start">
                                                        <span data-job-title className="font-semibold text-[14px]">
                                                            {job.fields.title.split(' - ')[0]}
                                                        </span>
                                                        {!hideTeamsByJob.includes(job.fields?.title) && (
                                                            <span className="text-[12px] text-secondary !font-normal">
                                                                {(() => {
                                                                    const teamsField = job.parent?.customFields?.find(
                                                                        (field: { title: string }) =>
                                                                            field.title === 'Teams'
                                                                    )
                                                                    const teams = teamsField
                                                                        ? JSON.parse(teamsField.value)
                                                                        : []
                                                                    return teams.length > 1
                                                                        ? 'Multiple teams'
                                                                        : teams.length === 1 && formatTeamName(teams[0])
                                                                })()}
                                                            </span>
                                                        )}
                                                    </div>
                                                </OSButton>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                        ))
                    )}
                </div>
            </ScrollArea>
        )
    }
)

LeftSidebarContent.displayName = 'LeftSidebarContent'

export default function Job({
    data: {
        teams,
        objectives,
        mission,
        allJobPostings,
        ashbyJobPosting: {
            info,
            id,
            parent,
            fields: { html, title, slug, locations },
        },
    },
    pageContext: { gitHubIssues },
}: JobProps) {
    // State variables
    const [searchQuery, setSearchQuery] = useState('')

    // Extract data from props
    const timezone = parent?.customFields?.find(({ title }: { title: string }) => title === 'Timezone(s)')?.value
    const salaryRole = parent?.customFields?.find(({ title }: { title: string }) => title === 'Salary')?.value || title
    const missionAndObjectives = parent?.customFields?.find(
        ({ title }: { title: string }) => title === 'Mission & objectives'
    )?.value
    const showObjectives = missionAndObjectives !== 'false'
    // Group jobs by role grouping
    const jobGroups = useMemo(() => {
        const groups: { [key: string]: any[] } = {}

        allJobPostings.nodes.forEach((job: any) => {
            const roleGroupingField = job.parent?.customFields?.find(
                (field: { title: string }) => field.title === 'Role grouping'
            )
            const groupName = roleGroupingField?.value || 'Other'

            if (!groups[groupName]) {
                groups[groupName] = []
            }
            groups[groupName].push(job)
        })

        // Sort groups according to custom order
        const sortedGroupNames = Object.keys(groups).sort((a, b) => {
            if (a === 'Other') return 1
            if (b === 'Other') return -1

            const aIndex = roleGroupingOrder.indexOf(a)
            const bIndex = roleGroupingOrder.indexOf(b)

            if (aIndex !== -1 && bIndex !== -1) {
                return aIndex - bIndex
            }
            if (aIndex !== -1) return -1
            if (bIndex !== -1) return 1
            return a.localeCompare(b)
        })

        // Apply custom sorting within each group
        sortedGroupNames.forEach((groupName) => {
            const groupJobs = groups[groupName]

            // Move Product Engineer to the front
            const productEngineerIndex = groupJobs.findIndex((job) => job.fields.title === 'Product Engineer')
            if (productEngineerIndex !== -1) {
                const [productEngineerJob] = groupJobs.splice(productEngineerIndex, 1)
                groupJobs.unshift(productEngineerJob)
            }

            // Move Speculative application to the end
            const speculativeIndex = groupJobs.findIndex((job) => job.fields.title === 'Speculative application')
            if (speculativeIndex !== -1) {
                const [speculativeJob] = groupJobs.splice(speculativeIndex, 1)
                groupJobs.push(speculativeJob)
            }
        })

        return sortedGroupNames.map((groupName) => ({
            name: groupName,
            jobs: groups[groupName],
        }))
    }, [allJobPostings.nodes])

    // Get all jobs in a flat array
    const allJobs = useMemo(() => {
        return jobGroups.flatMap((group) => group.jobs)
    }, [jobGroups])

    // Filter jobs based on search query - only search job titles
    const filteredJobs = useMemo(() => {
        if (!searchQuery.trim()) return []

        const query = searchQuery.toLowerCase()
        return allJobs.filter((job: any) => {
            // Only search in job title
            return job.fields.title.toLowerCase().includes(query)
        })
    }, [searchQuery, allJobs])

    const multipleTeams = teams?.nodes?.length > 1

    const leftSidebar = (
        <LeftSidebarContent
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filteredJobs={filteredJobs}
            jobGroups={jobGroups}
            slug={slug}
            navigate={navigate}
        />
    )

    return (
        <>
            <SEO
                title={`${title} - PostHog`}
                image={`${process.env.GATSBY_CLOUDFRONT_OG_URL}/${slug.replace(/\//g, '')}.jpeg`}
                imageType="absolute"
            />
            <JobPage
                title={title}
                teams={teams?.nodes || []}
                location={`Remote${locations?.length > 0 ? ` (${locations.join(', ')})` : ''}`}
                timezone={timezone}
                salaryRole={sfBenchmark[salaryRole] ? salaryRole : undefined}
                sections={parseJobDescription(html ?? '')}
                gitHubIssues={gitHubIssues}
                mission={mission?.body}
                objectives={!multipleTeams && showObjectives ? objectives?.body : undefined}
                applicationId={id}
                applicationInfo={info}
                leftSidebar={leftSidebar}
            />
        </>
    )
}

export const query = graphql`
    query JobQuery($id: String!, $objectives: String!, $mission: String!, $teams: [String]) {
        ashbyJobPosting(id: { eq: $id }) {
            id
            fields {
                html
                title
                slug
                locations
            }
            parent {
                ... on AshbyJob {
                    customFields {
                        value
                        title
                    }
                }
            }
            info {
                applicationFormDefinition {
                    sections {
                        fields {
                            isRequired
                            descriptionPlain
                            field {
                                type
                                title
                                isNullable
                                path
                                selectableValues {
                                    label
                                    value
                                }
                            }
                        }
                    }
                }
            }
        }
        allJobPostings: allAshbyJobPosting {
            nodes {
                fields {
                    title
                    slug
                }
                parent {
                    ... on AshbyJob {
                        customFields {
                            value
                            title
                        }
                    }
                }
            }
        }
        objectives: mdx(fields: { slug: { eq: $objectives } }) {
            body
        }
        mission: mdx(fields: { slug: { eq: $mission } }) {
            body
        }
        teams: allSqueakTeam(filter: { name: { in: $teams } }) {
            nodes {
                id
                name
                slug
                description
                crest {
                    data {
                        attributes {
                            url
                        }
                    }
                }
                crestOptions {
                    textColor
                    textShadow
                    fontSize
                    frame
                    frameColor
                    plaque
                    plaqueColor
                    imageScale
                    imageXOffset
                    imageYOffset
                }
                profiles {
                    data {
                        id
                        attributes {
                            firstName
                            lastName
                            pineappleOnPizza
                            location
                            country
                            color
                            companyRole
                            avatar {
                                data {
                                    attributes {
                                        url
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
`
