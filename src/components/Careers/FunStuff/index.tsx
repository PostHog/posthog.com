import React, { useRef } from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import { IconArrowLeft, IconArrowRight } from '@posthog/icons'
import Link from 'components/Link'
import { FloatingIconButton } from 'components/UI/FloatingButton'
import { ScrollArea } from 'components/UI/ScrollArea'
import { rand } from 'components/PostsIndex/utils'
import {
    SideProject,
    SideProjectGraphic,
    SideProjectThumbnail,
    findCreatorProfile,
    toGitHubUsername,
    useCreatorProfiles,
} from 'components/SideProjects'
import { usePinnedCardSwing } from 'hooks/usePinnedCardSwing'
import { cn } from '../../../utils'
import { pinBlue, pinLemon, pinTangerine } from '../pins'

const PHOTO_ANGLES = [-2, 1.5, -1, 2.2, -1.6, 1, -2.4, 1.8]

const PINS = [pinTangerine, pinBlue, pinLemon]

const Pin = ({ src, style }: { src: string; style: React.CSSProperties }) => (
    <img src={src} alt="" className="pointer-events-none absolute left-1/2 top-0 z-20 h-9 w-auto" style={style} />
)

const Polaroid = ({ index, children }: { index: number; children: React.ReactNode }) => {
    const pinAngle = (rand(index, 7) - 0.5) * 16
    return (
        <div className="relative w-64 shrink-0 snap-start px-1 pt-3" data-card-index={index}>
            <Pin
                src={PINS[index % PINS.length]}
                style={{ transform: `translateX(-50%) rotate(${pinAngle.toFixed(1)}deg)`, transformOrigin: '47% 66%' }}
            />
            <div
                className="will-change-transform"
                style={{
                    transform: `rotate(calc(${
                        PHOTO_ANGLES[index % PHOTO_ANGLES.length]
                    }deg + var(--tilt-${index}, 0deg)))`,
                    transformOrigin: '50% 12px',
                }}
            >
                <div className="rounded-[3px] bg-white p-3 pb-4 text-black shadow-[0_14px_24px_-10px_rgb(0_0_0/0.4),0_0_0_1px_rgb(0_0_0/0.06)]">
                    {children}
                </div>
            </div>
        </div>
    )
}

const ProjectPolaroid = ({ project, index }: { project: SideProject; index: number }) => {
    const profiles = useCreatorProfiles()
    const { title, description, projectAuthor, authorGitHub, githubUrl, liveUrl, projectThumbnail } = project
    const profile = findCreatorProfile(profiles, { projectAuthor, authorGitHub })
    const projectUrl = liveUrl || githubUrl || '/side-projects'
    const identity = {
        title,
        creatorName: projectAuthor,
        creatorRole: profile?.companyRole,
        avatarUrl:
            profile?.avatar?.formats?.thumbnail?.url ||
            profile?.avatar?.url ||
            (authorGitHub ? `https://github.com/${toGitHubUsername(authorGitHub)}.png?size=256` : undefined),
    }

    return (
        <Polaroid index={index}>
            <Link
                to={projectUrl}
                externalNoIcon
                state={projectUrl.startsWith('/') ? { newWindow: true } : undefined}
                className="group block text-black no-underline"
            >
                <div className="overflow-hidden rounded-[2px]">
                    {projectThumbnail ? (
                        <SideProjectThumbnail src={projectThumbnail} {...identity} />
                    ) : (
                        <SideProjectGraphic {...identity} color={profile?.color} />
                    )}
                </div>
                {description && (
                    <p className="m-0 mt-3 text-sm font-semibold leading-snug line-clamp-2 underline decoration-transparent transition-colors group-hover:decoration-current">
                        {description}
                    </p>
                )}
            </Link>
        </Polaroid>
    )
}

const FunStuff: React.FC = () => {
    const viewport = useRef<HTMLDivElement>(null)
    const recent: SideProject[] = useStaticQuery(graphql`
        {
            allSqueakSideProject(sort: { fields: sortDate, order: DESC }, limit: 10) {
                nodes {
                    title
                    description
                    projectThumbnail
                    projectAuthor
                    authorGitHub
                    githubUrl
                    liveUrl
                }
            }
        }
    `).allSqueakSideProject.nodes
    usePinnedCardSwing(viewport, recent.length)

    const scrollByPage = (direction: -1 | 1) =>
        viewport.current?.scrollBy({ left: direction * viewport.current.clientWidth * 0.75, behavior: 'smooth' })

    if (!recent.length) return null

    return (
        <section id="fun-stuff" className="not-prose @container">
            <h2 className="m-0 text-4xl font-bold leading-tight">
                Live, Laugh, LEquip every developer to build successful products
            </h2>
            <p className="mb-0 mt-3 max-w-xl text-base text-secondary">
                Our jobs are zero fun. Here are some recent{' '}
                <Link to="/side-projects" state={{ newWindow: true }} className="underline">
                    side projects
                </Link>{' '}
                that have made it a little less insufferable.
            </p>
            <ScrollArea.Root className="group/row -mx-4 mt-6">
                <ScrollArea.Viewport ref={viewport} edgeFades className="snap-x scroll-px-4">
                    <div className="flex w-max gap-5 px-4 pb-8 pt-2">
                        {recent.map((project, index) => (
                            <ProjectPolaroid key={project.title} project={project} index={index} />
                        ))}
                    </div>
                </ScrollArea.Viewport>
                {([-1, 1] as const).map((direction) => (
                    <FloatingIconButton
                        key={direction}
                        type="button"
                        aria-label={direction < 0 ? 'Previous side projects' : 'More side projects'}
                        onClick={() => scrollByPage(direction)}
                        icon={direction < 0 ? <IconArrowLeft /> : <IconArrowRight />}
                        className={cn(
                            'pointer-events-none absolute top-1/2 z-30 -translate-y-1/2 opacity-0 backdrop-filter-none transition-opacity focus-visible:pointer-events-auto focus-visible:opacity-100',
                            direction < 0
                                ? 'left-2 group-data-[overflow-x-start]/row:pointer-events-auto group-data-[overflow-x-start]/row:opacity-100'
                                : 'right-2 group-data-[overflow-x-end]/row:pointer-events-auto group-data-[overflow-x-end]/row:opacity-100'
                        )}
                    />
                ))}
            </ScrollArea.Root>
        </section>
    )
}

export default FunStuff
