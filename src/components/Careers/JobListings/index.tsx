import React, { useState, useEffect, useMemo, useRef } from 'react'
import { useStaticQuery, graphql } from 'gatsby'
import { Location, Timezone } from 'components/NotProductIcons'
import { formatTeamName } from 'lib/utils'
import { Card } from 'components/UI/Card'
import { Emphasis } from 'components/UI/Emphasis'
import { Select } from 'components/UI/Select'
import { StickerPineapple, StickerPineappleNo, StickerPineappleYes } from 'components/Stickers/Stickers'
import CloudinaryImage from 'components/CloudinaryImage'
import { ScrollArea } from 'components/UI/ScrollArea'
import { Button, ButtonLink } from 'components/UI/Button'
import { PreviewLink, startedMembers, TeamMemberAvatars, TeamPreview } from '../ProfilePreviews'
import type { TeamMemberProfile } from '../ProfilePreviews'
import { prefersReducedMotion } from 'components/UI/utils'

export const SELECT_TEAM_ROLE_EVENT = 'careers:select-team-role'

export type JobCustomFields = { parent: { customFields: { title: string; value: string }[] } }

export const jobTeamNames = (job: JobCustomFields): string[] => {
    const teamsField = job.parent.customFields.find((field) => field.title === 'Teams')
    return teamsField ? JSON.parse(teamsField.value) : []
}

const query = graphql`
    query JobListings {
        allAshbyJobPosting(filter: { isListed: { eq: true } }) {
            jobs: nodes {
                fields {
                    title
                    slug
                    html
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
                externalLink
                departmentName
            }
        }
        allTeams: allSqueakTeam {
            nodes {
                id
                name
                slug
                tagline
                spiritAnimal {
                    animal
                }
                teamImage {
                    publicId
                    caption
                }
                crest {
                    data {
                        attributes {
                            url
                        }
                    }
                }
                profiles {
                    data {
                        id
                        attributes {
                            pineappleOnPizza
                            firstName
                            lastName
                            companyRole
                            location
                            startDate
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

const Detail = ({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) => {
    return (
        <li className="flex gap-1.5">
            <span className="size-5 text-secondary flex-shrink-0">{icon}</span>
            <span className="grid">
                <span className="text-sm text-secondary leading-5">{title}</span>
                <strong className="text-[15px] text-primary">{value}</strong>
            </span>
        </li>
    )
}

const JobTitle = ({ title, teamName }: { title: string; teamName: string | null }) => {
    const start = teamName ? title.toLowerCase().indexOf(teamName.toLowerCase()) : -1
    if (!teamName || start === -1) return <>{title}</>
    const end = start + teamName.length
    return (
        <>
            {title.slice(0, start)}
            <Emphasis color="purple">{title.slice(start, end)}</Emphasis>
            {title.slice(end)}
        </>
    )
}

const PineappleVerdict = ({ percentage }: { percentage: number }) => {
    if (percentage === 50) return <>This team is evenly split. You could break the tie!</>
    if (percentage > 50)
        return (
            <>
                Shockingly, {percentage}% of this team said <strong className="text-green">yes</strong>!
            </>
        )
    return (
        <>
            {100 - percentage}% of this team correctly said <strong className="text-red">no</strong>!
        </>
    )
}

const parseSpiritAnimal = (animal?: string | null) => {
    const match = animal?.match(/^(\S+)\s+(.+)$/)
    return match ? { emoji: match[1], name: match[2] } : null
}

const TeamSummary = ({ team, teamPicker }: { team: any; teamPicker?: React.ReactNode }) => {
    const spiritAnimal = parseSpiritAnimal(team.spiritAnimal?.animal)
    const members = startedMembers<TeamMemberProfile>(team.profiles?.data ?? [])
    const pineapplePercentage = members.length
        ? Math.round(
              (members.filter((profile: any) => profile.attributes.pineappleOnPizza).length / members.length) * 100
          )
        : null
    const PineappleSticker =
        pineapplePercentage === null || pineapplePercentage === 50
            ? StickerPineapple
            : pineapplePercentage > 50
            ? StickerPineappleYes
            : StickerPineappleNo

    return (
        <div className="grid gap-6 @md:grid-cols-[1fr_minmax(0,1.2fr)] items-start">
            <div className="grid gap-4">
                {teamPicker}
                <div>
                    <h3 className="m-0 text-lg">
                        <PreviewLink
                            to={`/teams/${team.slug}`}
                            preview={
                                <TeamPreview
                                    name={team.name}
                                    crest={team.crest?.data?.attributes?.url}
                                    tagline={team.tagline}
                                />
                            }
                        >
                            {team.name} Team
                        </PreviewLink>
                    </h3>
                    {team.tagline && <p className="m-0 mt-1 text-[15px] italic text-secondary">{team.tagline}</p>}
                </div>
                {spiritAnimal && (
                    <div className="flex items-center gap-3">
                        <span aria-hidden className="w-10 shrink-0 text-center text-3xl leading-none">
                            {spiritAnimal.emoji}
                        </span>
                        <p className="m-0 text-[15px] font-semibold">Spirit animal: {spiritAnimal.name}</p>
                    </div>
                )}
                {pineapplePercentage !== null && (
                    <div className="flex items-center gap-3">
                        <PineappleSticker className="size-10 shrink-0" />
                        <div>
                            <p className="m-0 text-[15px] font-semibold">Pineapple on pizza?</p>
                            <p className="m-0 text-[15px] italic text-secondary">
                                <PineappleVerdict percentage={pineapplePercentage} />
                            </p>
                        </div>
                    </div>
                )}
                {members.length > 0 && <TeamMemberAvatars profiles={members} />}
            </div>
            {team.teamImage?.publicId && (
                <figure className="relative m-0 flex aspect-[4/3] rotate-2 overflow-hidden rounded-sm shadow-xl @md:-mt-20">
                    <CloudinaryImage
                        src={`https://res.cloudinary.com/${process.env.GATSBY_CLOUDINARY_CLOUD_NAME}/image/upload/${team.teamImage.publicId}`}
                        width={720}
                        alt={team.teamImage.caption || `The ${team.name} Team`}
                        className="size-full"
                        imgClassName="block size-full object-cover"
                    />
                </figure>
            )}
        </div>
    )
}

const UNASSIGNED_TEAM_DESCRIPTION =
    "This role hasn't been assigned to a team yet. You'll be placed on a team that match your skills and interests."

const hideTeamsByJob = ['Technical ex-founder', 'Speculative application']

// Add custom ordering for role groupings - modify this array to change the order
const roleGroupingOrder = [
    'Engineering',
    'Product',
    'Design',
    'Marketing',
    'Sales',
    'Operations',
    // Add more groupings as needed, or pass this as a prop
]

export const JobListings = ({ embedded = false }: { embedded?: boolean }) => {
    const {
        allAshbyJobPosting: { jobs: originalJobs },
        allTeams: { nodes: allTeams },
    } = useStaticQuery(query)

    const [queryString, setQueryString] = useState('')

    useEffect(() => {
        if (window.location.search) setQueryString(window.location.search)
    }, [])
    const jobGroups = useMemo(() => {
        // Group jobs by "Role grouping" custom field
        const groups: { [key: string]: any[] } = {}

        originalJobs.forEach((job: any) => {
            const roleGroupingField = job.parent.customFields.find(
                (field: { title: string }) => field.title === 'Role grouping'
            )
            const groupName = roleGroupingField?.value || 'Other'

            if (!groups[groupName]) {
                groups[groupName] = []
            }
            groups[groupName].push(job)
        })

        // Sort groups according to custom order, with "Other" always last
        const sortedGroupNames = Object.keys(groups).sort((a, b) => {
            if (a === 'Other') return 1
            if (b === 'Other') return -1

            const aIndex = roleGroupingOrder.indexOf(a)
            const bIndex = roleGroupingOrder.indexOf(b)

            // If both are in the custom order, sort by that order
            if (aIndex !== -1 && bIndex !== -1) {
                return aIndex - bIndex
            }
            // If only one is in the custom order, prioritize it
            if (aIndex !== -1) return -1
            if (bIndex !== -1) return 1
            // If neither is in the custom order, sort alphabetically
            return a.localeCompare(b)
        })

        // Apply custom sorting within each group
        sortedGroupNames.forEach((groupName) => {
            const groupJobs = groups[groupName]

            // Move Product Engineer to the front of its group
            const productEngineerIndex = groupJobs.findIndex((job) => job.fields.title === 'Product Engineer')
            if (productEngineerIndex !== -1) {
                const [productEngineerJob] = groupJobs.splice(productEngineerIndex, 1)
                groupJobs.unshift(productEngineerJob)
            }

            // Move Speculative application to the end of its group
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
    }, [originalJobs])

    // Get all jobs in a flat array for compatibility with existing logic
    const allJobs = useMemo(() => {
        return jobGroups.flatMap((group) => group.jobs)
    }, [jobGroups])

    if (!allJobs?.length) {
        return null
    }

    const [selectedJob, setSelectedJob] = useState(allJobs[0])
    const isSelected = (job: any) => selectedJob.fields.title === job.fields.title
    const [processedHtml, setProcessedHtml] = useState('')
    const [websiteDescription, setWebsiteDescription] = useState('')
    const teamsField = selectedJob.parent.customFields.find((field: { title: string }) => field.title === 'Teams')
    const teams = teamsField
        ? JSON.parse(teamsField.value).filter((teamName: string) =>
              allTeams.some((team: any) => team.name.toLowerCase() === teamName.toLowerCase())
          )
        : []
    const [selectedTeamName, setSelectedTeamName] = useState('')
    const pendingTeamName = useRef('')

    // Compute the current team name - either the selected one or default to first team
    const currentTeamName = selectedTeamName || teams[0] || ''
    const selectedTeam = allTeams.find((team: any) => team.name.toLowerCase() === currentTeamName.toLowerCase())

    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const parser = new DOMParser()
        const doc = parser.parseFromString(selectedJob.fields.html, 'text/html')

        const theRole = doc.querySelector('details:has(h2[id="the-role"])')
        const whoWereLookingFor = doc.querySelector('details:has(h2[id="who-we\'re-looking-for"])')
        const whatYoullBeDoing = doc.querySelector('details:has(h2[id="what-you\'ll-be-doing"])')
        const requirements = doc.querySelector('details:has(h2[id="requirements"])')
        const niceToHave = doc.querySelector('details:has(h2[id="nice-to-have"])')

        let content = ''
        if (theRole) {
            content = theRole.outerHTML
        } else if (whoWereLookingFor) {
            content = whoWereLookingFor.outerHTML
        } else if (whatYoullBeDoing) {
            content = whatYoullBeDoing.outerHTML
        } else if (requirements) {
            content = requirements.outerHTML + (niceToHave ? `<h3>Nice to have</h3>${niceToHave.outerHTML}` : '')
        }

        // Filter out unwanted content
        content = content
            .replace(
                "<p><em>If you have a disability, please let us know if there's any way we can make the interview process better for you - we're happy to accommodate! </em></p>",
                ''
            )
            .replace('<p><em>#LI-DNI</em></p>', '')
            .replace('<p>#LI-DNI</p>', '')

        setProcessedHtml(content)
        setSelectedTeamName(pendingTeamName.current)
        pendingTeamName.current = ''

        const websiteDescField = selectedJob.parent.customFields.find(
            (field: { title: string }) => field.title === 'Website description'
        )
        setWebsiteDescription(websiteDescField ? websiteDescField.value : '')

        setIsLoading(false)
    }, [selectedJob])

    useEffect(() => {
        const selectTeamRole = (event: Event) => {
            const teamName = (event as CustomEvent<string>).detail
            const job = allJobs.find((job) =>
                jobTeamNames(job).some((name) => name.toLowerCase() === teamName.toLowerCase())
            )
            if (!job) return
            pendingTeamName.current = teamName
            setSelectedTeamName(teamName)
            setSelectedJob(job)
            document
                .getElementById('roles')
                ?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
        }
        window.addEventListener(SELECT_TEAM_ROLE_EVENT, selectTeamRole)
        return () => window.removeEventListener(SELECT_TEAM_ROLE_EVENT, selectTeamRole)
    }, [allJobs])

    const selectedTeams = teams
        .map((teamName: string) => allTeams.find((team: any) => team.name.toLowerCase() === teamName.toLowerCase()))
        .filter(Boolean)
    const teamIcon: string | undefined = selectedTeam?.crest?.data?.attributes?.url
    const highlightedTeam = selectedTeams.length === 1 ? selectedTeams[0].name : null

    return (
        <section id={embedded ? undefined : 'roles'}>
            <div className="flex flex-col @2xl:flex-row gap-6">
                <div className="flex flex-col w-full @2xl:w-2/5 @6xl:w-1/3">
                    <h2 className="mt-0 mb-6">Still at large</h2>
                    <div className="mb-14 @xl:mb-16 @2xl:hidden">
                        <Select.Root
                            items={allJobs.map((job: any) => ({ value: job.fields.title, label: job.fields.title }))}
                            value={selectedJob.fields.title}
                            onValueChange={(title: string | null) => {
                                const job = allJobs.find((job: any) => job.fields.title === title)
                                if (job) setSelectedJob(job)
                            }}
                        >
                            <Select.Label>Select a role</Select.Label>
                            <Select.Trigger className="w-full">
                                <Select.Value />
                                <Select.Icon />
                            </Select.Trigger>
                            <Select.Popup>
                                {jobGroups.map((group) => (
                                    <Select.Group key={group.name}>
                                        <Select.GroupLabel>{group.name}</Select.GroupLabel>
                                        {group.jobs.map((job: any) => (
                                            <Select.Item key={job.fields.title} value={job.fields.title}>
                                                {job.fields.title}
                                            </Select.Item>
                                        ))}
                                    </Select.Group>
                                ))}
                            </Select.Popup>
                        </Select.Root>
                    </div>

                    <div data-scheme="primary" className="hidden @2xl:block relative flex-1">
                        <div className="absolute inset-0">
                            <ScrollArea.Root className="h-full">
                                <ScrollArea.Viewport edgeFades>
                                    {jobGroups.map((group) => (
                                        <div key={group.name} className="mb-2 last:mb-0">
                                            <h3 className="text-sm font-normal px-1.5 text-secondary pb-1 mt-0 mb-1 border-b border-primary tracking-normal">
                                                {group.name}
                                            </h3>
                                            <ul className="m-0 list-none p-0 flex flex-col gap-1">
                                                {group.jobs.map((job: any) => (
                                                    <li key={job.fields.title} className="m-0 p-0">
                                                        <Button
                                                            appearance="flat"
                                                            size="lg"
                                                            className="w-full [&>span]:w-full [&>span]:justify-start"
                                                            aria-current={isSelected(job) || undefined}
                                                            data-pressed={isSelected(job) ? '' : undefined}
                                                            onClick={() => setSelectedJob(job)}
                                                        >
                                                            <div className="flex flex-col w-full items-start text-left leading-snug">
                                                                <span className="font-semibold text-[15px]">
                                                                    {job.fields.title}
                                                                </span>
                                                                {!hideTeamsByJob.includes(job.fields?.title) && (
                                                                    <span className="text-[13px] text-secondary !font-normal">
                                                                        {(() => {
                                                                            const teamsField =
                                                                                job.parent.customFields.find(
                                                                                    (field: { title: string }) =>
                                                                                        field.title === 'Teams'
                                                                                )
                                                                            const teams = teamsField
                                                                                ? JSON.parse(teamsField.value)
                                                                                : []
                                                                            return teams.length > 1
                                                                                ? 'Multiple teams'
                                                                                : teams.length === 1 &&
                                                                                      formatTeamName(teams[0])
                                                                        })()}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </Button>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </ScrollArea.Viewport>
                                <ScrollArea.Scrollbar>
                                    <ScrollArea.Thumb />
                                </ScrollArea.Scrollbar>
                            </ScrollArea.Root>
                        </div>
                    </div>
                </div>
                <Card.Root
                    level={2}
                    appearance="glass"
                    padding="none"
                    className="@container flex-1 min-h-[56rem] [--ui-card-radius:8px]"
                >
                    <Card.Root
                        key={selectedJob.fields.title}
                        level={1}
                        appearance="solid"
                        padding="none"
                        className="relative -m-px min-h-[28rem] flex-[1_1_0px] p-6 @3xl:p-8 [&>*]:motion-safe:animate-[hide_250ms_ease-in_reverse]"
                    >
                        {teamIcon && (
                            <CloudinaryImage
                                key={teamIcon}
                                src={teamIcon as `https://res.cloudinary.com/${string}`}
                                width={352}
                                alt=""
                                className="pointer-events-none absolute -top-12 right-4 @xl:-top-16 @xl:right-6"
                                imgClassName="size-28 @xl:size-44 object-contain"
                            />
                        )}
                        <h2 className={`shrink-0 mt-0 mb-4 ${teamIcon ? 'pr-28 @xl:pr-44' : ''}`}>
                            <JobTitle title={selectedJob.fields.title} teamName={highlightedTeam} />
                        </h2>

                        <ul className="shrink-0 list-none m-0 p-0 flex flex-wrap gap-x-8 gap-y-3">
                            <Detail
                                title="Location"
                                value={`Remote${
                                    selectedJob.fields.locations?.length > 0
                                        ? ` (${selectedJob.fields.locations.join(', ')})`
                                        : ''
                                }`}
                                icon={<Location />}
                            />
                            {selectedJob.parent.customFields.find(
                                (field: { title: string }) => field.title === 'Timezone(s)'
                            )?.value && (
                                <Detail
                                    title="Timezone(s)"
                                    value={
                                        selectedJob.parent.customFields.find(
                                            (field: { title: string }) => field.title === 'Timezone(s)'
                                        ).value
                                    }
                                    icon={<Timezone />}
                                />
                            )}
                        </ul>

                        <h3 className="shrink-0 mt-6 mb-3 text-lg">Job summary</h3>
                        <div className="min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,black_0%,black_calc(100%-4rem),transparent_100%)]">
                            {isLoading ? (
                                <div className="space-y-1">
                                    <div className="bg-accent h-5 w-full rounded animate-pulse" />
                                    <div className="bg-accent h-5 w-[calc(100%-3rem)] rounded animate-pulse" />
                                    <div className="bg-accent h-5 w-[calc(100%-1rem)] rounded animate-pulse" />
                                    <div className="bg-accent h-5 w-72 max-w-full rounded animate-pulse" />
                                </div>
                            ) : (
                                <>
                                    {websiteDescription ? (
                                        <p
                                            className="text-[15px]"
                                            dangerouslySetInnerHTML={{ __html: websiteDescription }}
                                        />
                                    ) : (
                                        <div
                                            dangerouslySetInnerHTML={{ __html: processedHtml }}
                                            className="[&_details]:!bg-transparent [&_details]:!border-transparent [&_details_ul]:!pl-4 [&_details_ul]:!pr-0 [&_details]:!p-0 [&_details_p]:!px-0 [&_summary]:hidden [&_p]:text-[15px] [&_p]:mb-2 [&_ul_p]:pb-0 [&_ul_p]:mb-0"
                                        />
                                    )}
                                    {selectedJob.fields.title == 'Speculative application' && (
                                        <>
                                            <p className="text-[15px]">
                                                We take exceptional people when they come along - and we really mean
                                                that!
                                            </p>

                                            <p className="text-[15px]">
                                                Don't see a specific role listed? That doesn't mean we won't have a spot
                                                for you. Send us a speculative application and let us know how you think
                                                you could contribute to PostHog.
                                            </p>
                                        </>
                                    )}
                                </>
                            )}
                        </div>
                        <div className="not-prose shrink-0 mt-4">
                            <ButtonLink
                                variant="primary"
                                to={`${selectedJob.fields.slug}${queryString}`}
                                state={{ newWindow: true }}
                            >
                                Read more
                            </ButtonLink>
                        </div>
                    </Card.Root>
                    <div
                        key={selectedTeam?.name}
                        className="shrink-0 p-6 @3xl:px-8 motion-safe:animate-[hide_250ms_ease-in_reverse]"
                    >
                        {selectedTeams.length > 1 && selectedTeam ? (
                            <TeamSummary
                                team={selectedTeam}
                                teamPicker={
                                    <Select.Root
                                        items={selectedTeams.map((team: any) => ({
                                            value: team.name,
                                            label: team.name,
                                        }))}
                                        value={selectedTeam?.name}
                                        onValueChange={(value) => setSelectedTeamName(value as string)}
                                    >
                                        <Select.Label>
                                            {selectedTeams.length} small teams are hiring for this role
                                        </Select.Label>
                                        <Select.Trigger className="w-full max-w-xs">
                                            <Select.Value />
                                            <Select.Icon />
                                        </Select.Trigger>
                                        <Select.Popup>
                                            {selectedTeams.map((team: any) => (
                                                <Select.Item key={team.id} value={team.name}>
                                                    {team.name}
                                                </Select.Item>
                                            ))}
                                        </Select.Popup>
                                    </Select.Root>
                                }
                            />
                        ) : selectedTeams.length === 1 ? (
                            <TeamSummary team={selectedTeams[0]} />
                        ) : (
                            <p className="m-0 text-[15px] text-secondary">{UNASSIGNED_TEAM_DESCRIPTION}</p>
                        )}
                    </div>
                </Card.Root>
            </div>
        </section>
    )
}
