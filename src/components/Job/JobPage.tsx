import React, { useRef, useState } from 'react'
import ReaderView from 'components/ReaderView'
import Link from 'components/Link'
import TeamPatch from 'components/TeamPatch'
import InterviewProcess from './InterviewProcess'
import Apply from './Apply'
import JobHero from './JobHero'
import { PaySlip } from 'components/Careers/Compensation'
import { Avatar } from 'components/UI/Avatar'
import { Collapsible } from 'components/UI/Collapsible'
import { HEIGHT_CHANGE_MS, prefersReducedMotion } from 'components/UI/utils'
import { PersonPreview, PineappleBadge, PreviewLink } from 'components/Careers/ProfilePreviews'
import { companyMenu } from '../../navs'
import {
    AboutPostHog,
    AccommodationNote,
    BenefitsList,
    CompanyValues,
    JobPageProps,
    RoleDescription,
    TeamObjectives,
    TypicalTasks,
    pineappleVerdict,
    teamMembersOf,
} from './JobSections'

type RowProps = {
    id: string
    label: string
    fullWidth?: boolean
    open?: boolean
    onOpenChange?: (open: boolean) => void
    children: React.ReactNode
}

const isScrolledPastStart = (section: HTMLElement) => {
    const viewport = section.closest('[data-radix-scroll-area-viewport]')
    return !!viewport && section.getBoundingClientRect().top < viewport.getBoundingClientRect().top
}

const Row = ({ id, label, fullWidth = false, open, onOpenChange, children }: RowProps) => {
    const sectionRef = useRef<HTMLDivElement>(null)

    const handleOpenChange = (nextOpen: boolean) => {
        const section = sectionRef.current
        if (!nextOpen && section && isScrolledPastStart(section)) section.scrollIntoView({ block: 'start' })
        onOpenChange?.(nextOpen)
    }

    return (
        <Collapsible.Root
            ref={sectionRef}
            id={id}
            defaultOpen
            open={open}
            onOpenChange={handleOpenChange}
            render={<section />}
            className={`grid gap-x-10 border-t border-primary py-6 ${
                fullWidth ? '' : '@2xl:grid-cols-[13rem_minmax(0,1fr)] @4xl:grid-cols-[15rem_minmax(0,1fr)]'
            }`}
        >
            <h2 className={`m-0 self-start ${fullWidth ? '' : '@2xl:sticky @2xl:top-6'}`}>
                <Collapsible.Trigger className="w-full items-start gap-2 py-0 text-xl font-bold leading-snug [&>svg]:mt-1.5">
                    {label}
                </Collapsible.Trigger>
            </h2>
            <Collapsible.Panel
                hiddenUntilFound
                className={`-mx-2 min-w-0 text-[length:inherit] [&>div]:px-2 [&>div]:pb-2 [&>div]:pt-4 ${
                    fullWidth ? '' : 'max-w-2xl @2xl:[&>div]:pt-0'
                }`}
            >
                <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&>ul:first-child>li:first-child]:mt-0">
                    {children}
                </div>
            </Collapsible.Panel>
        </Collapsible.Root>
    )
}

const Roster = ({ team }: { team: any }) => {
    const members = teamMembersOf(team)
    const verdict = pineappleVerdict(members)
    return (
        <div className="not-prose">
            <div className="flex items-center gap-4">
                <Link to={`/teams/${team.slug}`} state={{ newWindow: true }} className="block w-20 shrink-0">
                    <TeamPatch
                        name={team.name}
                        imageUrl={team.crest?.data?.attributes?.url}
                        {...team.crestOptions}
                        className="w-full"
                    />
                </Link>
                <div>
                    <Link
                        to={`/teams/${team.slug}`}
                        state={{ newWindow: true }}
                        className="text-lg font-bold text-primary hover:underline"
                    >
                        {team.name} Team
                    </Link>
                    {team.description && (
                        <p
                            className="m-0 mt-1 line-clamp-2 text-15"
                            dangerouslySetInnerHTML={{ __html: team.description }}
                        />
                    )}
                    {verdict && <p className="m-0 mt-1 text-sm text-secondary">{verdict}</p>}
                </div>
            </div>
            <ul className="m-0 mt-4 grid list-none gap-x-6 gap-y-3 p-0 @lg:grid-cols-2">
                {members.map(({ id, ...person }) => (
                    <li key={id} className="m-0 p-0">
                        <PreviewLink
                            to={`/community/profiles/${id}`}
                            preview={<PersonPreview {...person} />}
                            className="group flex items-center gap-3 text-primary"
                        >
                            <span className="relative shrink-0">
                                <Avatar src={person.avatar} name={person.name} size="lg" />
                                <PineappleBadge likesPineapple={person.likesPineapple} />
                            </span>
                            <span className="min-w-0 leading-tight">
                                <span className="block text-15 font-semibold group-hover:underline">{person.name}</span>
                                {person.role && <span className="block text-13 text-secondary">{person.role}</span>}
                            </span>
                        </PreviewLink>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default function JobPage({
    title,
    teams,
    location,
    timezone,
    salaryRole,
    sections,
    gitHubIssues,
    mission,
    objectives,
    applicationId,
    applicationInfo,
    leftSidebar,
}: JobPageProps) {
    const [applyOpen, setApplyOpen] = useState(true)
    const applyRef = useRef<HTMLDivElement>(null)
    const showApplication = () => {
        applyRef.current?.querySelector('button')?.focus({ preventScroll: true })
        applyRef.current?.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
        })
    }
    const goToApplication = () => {
        if (applyOpen) return showApplication()
        setApplyOpen(true)
        window.setTimeout(showApplication, HEIGHT_CHANGE_MS)
    }

    const facts = [
        { label: teams.length > 1 ? 'Teams' : 'Team', value: teams.map(({ name }) => name).join(', ') },
        { label: 'Location', value: location },
        { label: 'Timezone', value: timezone },
    ].filter(({ value }) => value)

    return (
        <ReaderView
            title={title}
            hideTitle
            header={<JobHero title={title} facts={facts} onApply={goToApplication} />}
            tableOfContents={[]}
            leftSidebar={leftSidebar}
            parent={companyMenu}
            showQuestions={false}
            proseSize="base"
        >
            <div className="@container mx-auto max-w-5xl text-primary [&>section:first-child]:border-t-0 [&>section:first-child]:pt-0">
                <Row id="about-posthog" label="About PostHog">
                    <AboutPostHog />
                </Row>

                <Row id="values" label="Things we care about">
                    <CompanyValues />
                </Row>

                {sections.map(({ id, title, html }) => (
                    <Row key={id} id={id} label={title}>
                        <RoleDescription html={html} />
                    </Row>
                ))}

                {gitHubIssues.length > 0 && (
                    <Row id="typical-tasks" label="Typical tasks">
                        <TypicalTasks issues={gitHubIssues} />
                    </Row>
                )}

                {teams.length > 0 && (
                    <Row id="team" label="Teams you can work with">
                        <div className="grid gap-8">
                            {teams.map((team) => (
                                <Roster key={team.id} team={team} />
                            ))}
                        </div>
                    </Row>
                )}

                {objectives && (
                    <Row id="mission-objectives" label="What the team is working on">
                        <TeamObjectives mission={mission} objectives={objectives} />
                    </Row>
                )}

                {salaryRole && (
                    <Row id="pay" label="Pay">
                        <div className="not-prose">
                            <PaySlip role={salaryRole} className="shadow-none" />
                        </div>
                    </Row>
                )}

                <Row id="benefits" label="Benefits">
                    <BenefitsList />
                </Row>

                <Row id="interview-process" label="Interview process">
                    <p>We do 2-3 short interviews, then pay you to do some real-life (or close to real-life) work.</p>
                    <InterviewProcess role={title} inApplicationProcess />
                    <AccommodationNote />
                </Row>

                <div ref={applyRef}>
                    <Row id="apply" label="Apply" fullWidth open={applyOpen} onOpenChange={setApplyOpen}>
                        <Apply key={applicationId} id={applicationId} info={applicationInfo} />
                    </Row>
                </div>
            </div>
        </ReaderView>
    )
}
