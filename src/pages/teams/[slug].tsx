import React, { useState, useRef, useMemo, useEffect } from 'react'
import { graphql, useStaticQuery, navigate } from 'gatsby'
import { useUser } from 'hooks/useUser'
import { IconPencil, IconInfo, IconX, IconCrown, IconShieldLock, IconArchive } from '@posthog/icons'
import dayjs from 'dayjs'
import OSButton from 'components/OSButton'
import ReaderView from 'components/ReaderView'
import { TreeMenu } from 'components/TreeMenu'
import SEO from 'components/seo'
import { MDXProvider } from '@mdx-js/react'
import { MDXRenderer } from 'gatsby-plugin-mdx'
import { useFormik } from 'formik'
import * as yup from 'yup'
import useTeam from 'hooks/useTeam'
import useTeamUpdates from 'hooks/useTeamUpdates'
import usePostHog from 'hooks/usePostHog'
import uploadImage from 'components/Squeak/util/uploadImage'
import { Question } from 'components/Squeak'
import { InProgress } from 'components/Roadmap/InProgress'
import { useToast } from '../../context/Toast'
import SideModal from 'components/Modal/SideModal'
import TeamUpdate from 'components/TeamUpdate'
import { PrivateLink } from 'components/PrivateLink'
import TeamMemberComponent, { FutureTeamMember } from 'components/TeamMember'
import { TeamMember } from 'components/People'
import { AddTeamMember } from 'components/TeamMembers'
import Tooltip from 'components/RadixUI/Tooltip'
import { Fieldset } from 'components/OSFieldset'
import ZoomHover from 'components/ZoomHover'
import Link from 'components/Link'
import Header from 'components/Team/Header'
import Profile, { ProfileData } from 'components/Team/Profile'
import Roadmap from 'components/Team/Roadmap'
import TeamImage from 'components/Team/TeamImage'
import CloudinaryImage from 'components/CloudinaryImage'
import {
    StickerPineappleYes,
    StickerPineappleNo,
    StickerPineappleUnknown,
    StickerPineapple,
} from 'components/Stickers/Index'
import TeamFeatures from 'components/TeamFeatures'
import SpiritAnimal from 'components/Team/SpiritAnimal'
import EmojiPicker, { useSlackEmojis } from 'components/Team/EmojiPicker'
import SmallTeam from 'components/SmallTeam'
import { normalizeSlug } from 'components/Team/utils'
import NotFoundPage from 'components/NotFoundPage'

const hedgehogImageWidth = 30
const hedgehogLengthInches = 7

const Hedgehog = ({ className = '' }) => {
    return (
        <img
            style={{ width: hedgehogImageWidth, height: hedgehogImageWidth }}
            className={className}
            src="/images/hedgehog.svg"
        />
    )
}

const PineapplePieChart = ({ percentage }: { percentage: number | false }) => {
    if (percentage === undefined) {
        return (
            <div className="flex flex-col items-center space-y-3">
                <p className="text-sm opacity-75">No data available</p>
                <div className="w-32 h-32 border-2 border-dashed border-primary rounded-full flex items-center justify-center">
                    <StickerPineappleUnknown className="w-12 h-12 opacity-50" />
                </div>
            </div>
        )
    }

    return (
        <div className="w-full flex gap-4">
            <div className="w-12">
                {percentage > 50 ? (
                    <StickerPineappleYes className="w-12 h-12" />
                ) : percentage == 50 ? (
                    <StickerPineapple className="w-12 h-12" />
                ) : (
                    <StickerPineappleNo className="w-12 h-12" />
                )}
            </div>
            <div className="flex-1 leading-tight">
                <p className="text-sm text-secondary mb-1">Does pineapple belong on pizza?</p>
                {percentage > 50 ? (
                    <>
                        <strong>{percentage}%</strong> of this team say <strong className="text-green">yes</strong>!
                    </>
                ) : percentage == 50 ? (
                    <>This team is evenly split.</>
                ) : (
                    <>
                        Shockingly, <strong>{100 - percentage}%</strong> of this team say{' '}
                        <strong className="text-red">no</strong>!
                    </>
                )}
            </div>
        </div>
    )
}

const JobCard = ({ job }: { job: any }) => {
    const locationField = job.parent.customFields.find((field: any) => field.title === 'Location(s)')
    const timezoneField = job.parent.customFields.find((field: any) => field.title === 'Timezone(s)')

    return (
        <ZoomHover size="lg" className="!flex h-full w-full aspect-[3/4]">
            <div className="group container-size not-prose aspect-[3/4] border border-primary bg-teal block rounded max-w-96 relative hover:z-20">
                <Link
                    to={`${job.fields.slug}`}
                    state={{ newWindow: true }}
                    className="h-full w-full p-4 flex flex-col justify-between"
                >
                    <div className="flex flex-col h-full">
                        <div className="mb-auto">
                            <div className="mb-2">
                                <span className="inline-block px-2 py-1 text-xs font-semibold bg-black/10 text-black rounded">
                                    Open role
                                </span>
                            </div>
                            <h3 className="text-black font-squeak uppercase text-xl leading-tight mb-1 line-clamp-4 @2xs:line-clamp-none">
                                {job.fields.title}
                            </h3>
                            <div className="text-black/80 text-sm space-y-1">
                                {locationField?.value && <p className="m-0">📍 {locationField.value}</p>}
                                {timezoneField?.value && (
                                    <p className="m-0 text-xs @2xs:text-sm">🕒 {timezoneField.value}</p>
                                )}
                            </div>
                        </div>
                        <div className="mt-auto">
                            <span className="text-black font-semibold text-sm">Read description</span>
                        </div>
                    </div>
                </Link>
            </div>
        </ZoomHover>
    )
}

type TeamPageProps = {
    params: {
        slug: string
    }
    pageContext: {
        slug?: string
    }
}

export default function TeamPage(props: TeamPageProps) {
    const slug = props?.params?.slug || (props?.params as any)?.['*'] || props?.pageContext?.slug
    const [editing, setEditing] = useState(false)
    const [saving, setSaving] = useState(false)
    const [activeProfile, setActiveProfile] = useState<boolean | ProfileData>(false)
    const { user, getJwt } = useUser()
    const isModerator = user?.role?.type === 'moderator'
    const { addToast } = useToast()
    const onSaveRef = useRef<(() => void) | null>(null)
    const posthog = usePostHog()

    const { team, updateTeam, loading } = useTeam({ slug })
    const {
        name,
        slug: teamSlug,
        crest,
        crestOptions,
        description,
        tagline,
        profiles,
        leadProfiles,
        teamImage,
        miniCrest,
        slackChannel,
        emojis,
    } = (team as any)?.attributes || {}

    const data = useStaticQuery(graphql`
        {
            allTeams: allMdx(filter: { fields: { slug: { regex: "/^/teams/[^/]+$/" } } }) {
                nodes {
                    fields {
                        slug
                    }
                    body
                }
            }
            allObjectives: allMdx(filter: { fields: { slug: { regex: "/^/teams/[^/]+/objectives$/" } } }) {
                nodes {
                    fields {
                        slug
                    }
                    body
                }
            }
            allSqueakTeam(filter: { name: { ne: "Hedgehogs" } }) {
                nodes {
                    id
                    name
                    slug
                    emojis {
                        name
                        localFile {
                            publicURL
                        }
                    }
                    roadmaps {
                        squeakId
                        betaAvailable
                        complete
                        dateCompleted
                        title
                        description
                        media {
                            gatsbyImageData
                            publicId
                            data {
                                attributes {
                                    mime
                                }
                            }
                        }
                        githubPages {
                            title
                            html_url
                            number
                            closed_at
                            reactions {
                                hooray
                                heart
                                eyes
                                plus1
                            }
                        }
                        projectedCompletion
                        cta {
                            label
                            url
                        }
                    }
                }
            }
            allSlackEmoji {
                totalCount
            }
            allTeamsData: allSqueakTeam(filter: { name: { ne: "Hedgehogs" }, crest: { publicId: { ne: null } } }) {
                nodes {
                    id
                    name
                    crest {
                        data {
                            attributes {
                                url
                            }
                        }
                    }
                }
            }
            allAshbyJobPosting(filter: { isListed: { eq: true } }) {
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
        }
    `)

    const body = data?.allTeams?.nodes?.find((node: any) => node?.fields?.slug === `/teams/${slug}`)?.body
    const objectives = data?.allObjectives?.nodes?.find(
        (node: any) => node?.fields?.slug === `/teams/${slug}/objectives`
    )?.body
    const teamData = data?.allSqueakTeam?.nodes?.find((node: any) => node?.slug === slug)
    const { totalCount: totalSlackEmojis } = data?.allSlackEmoji || {}
    const allTeams = data?.allTeamsData || { nodes: [] }
    const allAshbyJobPosting = data?.allAshbyJobPosting || { nodes: [] }
    const hasTeam = Boolean((team as any)?.id || teamData || body || objectives)
    const existingTeamSlugs = useMemo(
        () => new Set((data?.allSqueakTeam?.nodes || []).map((node: any) => node?.slug?.toLowerCase()).filter(Boolean)),
        [data?.allSqueakTeam?.nodes]
    )

    // Form handling
    const { handleChange, handleBlur, values, submitForm, setFieldValue, errors, touched, isValid } = useFormik({
        enableReinitialize: true,
        validateOnMount: true,
        validationSchema: yup.object({
            name: yup.string().required('Name is required'),
            slug: yup
                .string()
                .required('Slug is required')
                .test('valid-slug', 'Slug can only include lowercase letters, numbers, and hyphens', (value) => {
                    if (!value) return false
                    return normalizeSlug(value) === value
                })
                .test('unique-slug', 'Slug is already in use', (value) => {
                    if (!value) return false
                    const normalized = normalizeSlug(value)
                    const currentSlug = (teamSlug || slug || '').toLowerCase()
                    return normalized === currentSlug || !existingTeamSlugs.has(normalized)
                }),
        }),
        initialValues: {
            name,
            slug: teamSlug || slug || '',
            description,
            tagline,
            teamImage: teamImage?.image?.data
                ? { file: null, objectURL: teamImage?.image?.data?.attributes?.url }
                : undefined,
            teamImageCaption: teamImage?.caption,
            crestImage: crest?.data ? { file: null, objectURL: crest?.data?.attributes?.url } : undefined,
            crestOptions: crestOptions || {
                fontSize: 'base',
                textColor: 'black',
                textShadow: 'light',
                frameColor: 'gold',
                plaqueColor: 'pale-blue',
                plaque: 'downward-curve',
                frame: 'half-round',
                imageScale: '50',
                imageXOffset: '0',
                imageYOffset: '0',
            },
            teamMembers: team?.attributes?.profiles?.data || [],
            teamLeads: team?.attributes?.leadProfiles?.data || [],
            miniCrest: miniCrest?.data ? { file: null, objectURL: miniCrest?.data?.attributes?.url } : undefined,
            spiritAnimal: team?.attributes?.spiritAnimal,
            slackChannel: slackChannel ?? '',
            emojis: emojis ?? [],
        },
        onSubmit: async ({
            name,
            slug: submittedSlug,
            description,
            tagline,
            teamImageCaption,
            crestImage,
            crestOptions,
            teamMembers,
            teamLeads,
            miniCrest,
            spiritAnimal,
            slackChannel: submittedSlackChannel,
            emojis: submittedEmojis,
            ...other
        }) => {
            const jwt = await getJwt()
            const profileID = user?.profile?.id
            if (!profileID || !jwt) return
            setSaving(true)
            const uploadedTeamImage =
                other.teamImage?.file &&
                (await uploadImage(other.teamImage.file, jwt, {
                    field: 'images',
                    id: profileID,
                    type: 'api::profile.profile',
                }))
            const uploadedCrestImage =
                crestImage?.file &&
                (await uploadImage(crestImage.file, jwt, {
                    field: 'images',
                    id: profileID,
                    type: 'api::profile.profile',
                }))
            const uploadedMiniCrestImage =
                miniCrest?.file &&
                (await uploadImage(miniCrest.file, jwt, {
                    field: 'images',
                    id: profileID,
                    type: 'api::profile.profile',
                }))
            const normalizedSlug = normalizeSlug(submittedSlug || name)
            const updatedTeam = {
                name,
                slug: normalizedSlug,
                description,
                tagline,
                spiritAnimal,
                teamImage: {
                    image: uploadedTeamImage
                        ? uploadedTeamImage.id
                        : other.teamImage === null
                        ? null
                        : teamImage?.image?.data?.id,
                    caption: teamImageCaption,
                },
                crestOptions,
                ...(uploadedCrestImage ? { crest: uploadedCrestImage.id } : {}),
                ...(teamMembers ? { profiles: teamMembers.map(({ id }: any) => ({ id })) } : {}),
                ...(teamLeads ? { leadProfiles: teamLeads.map(({ id }: any) => ({ id })) } : {}),
                ...(uploadedMiniCrestImage ? { miniCrest: uploadedMiniCrestImage.id } : {}),
                slackChannel: submittedSlackChannel.trim() || null,
                emojis: submittedEmojis,
            }
            if (!team) {
                await createTeam(updatedTeam)
            } else {
                await updateTeam(updatedTeam)
                if (normalizedSlug !== slug) {
                    navigate(`/teams/${normalizedSlug}`)
                }
            }
            setSaving(false)
            setEditing(false)
        },
    })

    // Connect submitForm to parent ref
    useEffect(() => {
        if (onSaveRef) {
            onSaveRef.current = submitForm
        }
    }, [onSaveRef, submitForm])

    const createTeam = async (team: any) => {
        const jwt = await getJwt()
        const body = JSON.stringify({ data: { ...team, slug: team.slug || normalizeSlug(team.name) } })
        const {
            data: {
                attributes: { slug },
            },
        } = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/teams`, {
            headers: {
                Authorization: `Bearer ${jwt}`,
                'content-type': 'application/json',
            },
            method: 'POST',
            body,
        }).then((res) => res.json())

        navigate(`/teams/${slug}`)
    }

    function isTeamLead(id: string) {
        return editing
            ? values.teamLeads?.some(({ id: leadID }: any) => leadID === id)
            : leadProfiles?.data?.some(({ id: leadID }: any) => leadID === id)
    }

    const addTeamMember = (profile: any) => {
        setFieldValue('teamMembers', [...values.teamMembers, { id: profile.id, attributes: profile }])
        if (profile.startDate && dayjs(profile.startDate).isAfter(dayjs())) {
            addToast({
                description: `${profile.firstName} ${profile.lastName}'s start date is ${dayjs(
                    profile.startDate
                ).format('MMMM D, YYYY')}. They will appear on the site on that date.`,
            })
        }
    }

    const removeTeamMember = (profileID: string) => {
        const teamMembers = values.teamMembers.filter((teamMember: any) => teamMember.id !== profileID)
        setFieldValue('teamMembers', teamMembers)
    }

    const handleTeamLead = (profileID: string, isTeamLead: boolean) => {
        if (isTeamLead) {
            // Remove this person as team lead
            setFieldValue(
                'teamLeads',
                values.teamLeads.filter((teamLead: any) => teamLead.id !== profileID)
            )
        } else {
            // Set this person as the only team lead (remove all others first)
            setFieldValue('teamLeads', [{ id: profileID }])
        }
    }

    // Create teams navigation for sidebar
    const teamsNavigation = useMemo(() => {
        const teams = data?.allSqueakTeam?.nodes || []
        return [
            {
                name: 'Teams',
            },
            ...teams
                .filter((t: any) => t.name)
                .sort((a: any, b: any) => a.name.localeCompare(b.name))
                .map((t: any) => ({
                    name: t.name,
                    url: `/teams/${t.slug}`,
                    active: t.slug === slug,
                })),
        ]
    }, [data?.allSqueakTeam?.nodes, slug])

    const handleSave = async () => {
        if (onSaveRef.current) {
            onSaveRef.current()
        }
    }

    const handleCancel = () => {
        setEditing(false)
    }

    const publishedAt = (team as any)?.attributes?.publishedAt

    const handleUnpublishTeam = async () => {
        if (!(team as any)?.id || !publishedAt) return
        const confirmed = window.confirm(
            'Unpublishing will remove this team from the site on the next build. You can republish it later. No data will be lost.'
        )
        if (!confirmed) return

        await updateTeam({ publishedAt: null })
        addToast({
            title: 'Team unpublished',
            description: 'This change will appear on the next build.',
        })
    }

    const handlePublishTeam = async () => {
        if (!(team as any)?.id || publishedAt) return
        await updateTeam({ publishedAt: new Date().toISOString() })
        addToast({
            title: 'Team published',
            description: 'This change will appear on the next build.',
        })
    }

    // Data calculations
    const teamLength = profiles?.data?.length
    const pineapplePercentage =
        teamLength &&
        teamLength > 0 &&
        Math.round(
            (profiles?.data?.filter(({ attributes: { pineappleOnPizza } }) => pineappleOnPizza).length / teamLength) *
                100
        )

    const underConsideration = teamData?.roadmaps?.filter(
        (roadmap) =>
            !roadmap.dateCompleted &&
            !roadmap.projectedCompletion &&
            roadmap.githubPages &&
            roadmap.githubPages.length > 0
    )

    const inProgress = teamData?.roadmaps?.filter((roadmap) => !roadmap.complete && roadmap.projectedCompletion)

    const fifteenDaysAgo = dayjs().subtract(15, 'day')

    const [recentlyShipped] =
        teamData?.roadmaps
            ?.filter((roadmap) => {
                if (!roadmap.complete || !roadmap.dateCompleted) return false
                return dayjs(roadmap.dateCompleted).isAfter(fifteenDaysAgo)
            })
            .sort((a, b) => (dayjs(a.dateCompleted).isAfter(dayjs(b.dateCompleted)) ? -1 : 1)) || []

    const { updates } = useTeamUpdates({
        teamName: name,
        filters: {
            roadmap: {
                id: {
                    $null: true,
                },
            },
        },
    })

    const hasUnderConsideration = false
    const hasInProgress = inProgress?.length > 0
    const hasBody = !!body
    const heightToHedgehogs =
        profiles?.data?.reduce((acc, curr) => acc + (curr?.attributes?.height || 0), 0) / hedgehogLengthInches || 0
    const hedgehogPercentage =
        (heightToHedgehogs % 1 !== 0 &&
            Math.round(hedgehogImageWidth * (heightToHedgehogs - Math.floor(heightToHedgehogs)))) ||
        0

    // Only a moderator who edits the team loads the full Slack emoji list.
    const { emojis: slackEmojis, failed: slackEmojisFailed } = useSlackEmojis(editing)
    // Names come from Strapi, so a saved change shows at once. Images come from the build, or from the Slack
    // emoji list when this session loaded it. Other visitors see a new emoji after the next build.
    const builtEmojiUrls = useMemo(
        () =>
            Object.fromEntries(
                (teamData?.emojis || [])
                    .filter((emoji: any) => emoji?.name && emoji?.localFile?.publicURL)
                    .map((emoji: any) => [emoji.name, emoji.localFile.publicURL])
            ),
        [teamData?.emojis]
    )
    const teamEmojis = ((emojis ?? teamData?.emojis?.map((emoji: any) => emoji?.name) ?? []) as string[])
        .map((name) => ({ name, url: builtEmojiUrls[name] ?? slackEmojis?.[name] }))
        .filter((emoji) => emoji.url)
    // Matches when the column beside the stats shows something; TeamImage renders nothing without a photo.
    const hasTeamImage = loading || editing || slug === 'platform-features' || !!teamImage?.image?.data

    // Create a map of team names to crest data for quick lookup
    const teamCrestMap = allTeams.nodes.reduce((acc: any, team: any) => {
        acc[team.name] = team.crest?.data?.attributes?.url
        return acc
    }, {})

    // Filter jobs that are assigned to this team
    const teamJobs = allAshbyJobPosting.nodes.filter((job: any) => {
        const teamsField = job.parent.customFields.find((field: any) => field.title === 'Teams')
        if (!teamsField) return false
        const teams = JSON.parse(teamsField.value || '[]')
        return teams.includes(name)
    })

    const editButton = isModerator ? (
        <>
            {!editing && (
                <>
                    <OSButton
                        size="md"
                        tooltip={
                            <>
                                <IconShieldLock className="size-5 relative top-[-2px] inline-block text-secondary" />{' '}
                                Edit team details
                            </>
                        }
                        tooltipDelay={0}
                        icon={<IconPencil />}
                        onClick={() => setEditing(true)}
                    />
                    {(team as any)?.id &&
                        (publishedAt ? (
                            <Tooltip
                                trigger={<OSButton size="md" icon={<IconArchive />} onClick={handleUnpublishTeam} />}
                                delay={0}
                            >
                                <IconShieldLock className="size-6 inline-block relative -top-px text-secondary" />{' '}
                                Unpublish team
                            </Tooltip>
                        ) : (
                            <OSButton size="md" variant="primary" onClick={handlePublishTeam}>
                                Publish
                            </OSButton>
                        ))}
                </>
            )}
        </>
    ) : null

    const editActions =
        editing && isModerator ? (
            <>
                <OSButton size="md" variant="secondary" onClick={handleCancel}>
                    Cancel
                </OSButton>
                <OSButton size="md" variant="primary" onClick={handleSave} disabled={saving || !isValid}>
                    Save
                </OSButton>
            </>
        ) : null

    if (!loading && !hasTeam) {
        return <NotFoundPage />
    }

    return (
        <>
            <SEO
                title={`${name || teamData?.name || slug} Team - PostHog`}
                description="We're organized into multi-disciplinary small teams."
                image={`/images/small-teams.png`}
            />
            <SideModal open={!!activeProfile} setOpen={setActiveProfile as any}>
                {activeProfile && <Profile profile={{ ...(activeProfile as ProfileData) }} />}
            </SideModal>
            <ReaderView
                title={`${(team as any)?.name || slug} Team`}
                hideTitle={true}
                leftSidebar={
                    <div className="pb-6">
                        <TreeMenu items={teamsNavigation} />
                    </div>
                }
                proseSize="sm"
                rightActionButtons={editing ? editActions : editButton}
                hideAppOptions
                showQuestions={false}
                {...({
                    header: (
                        <Header
                            loading={loading}
                            teamName={values.name}
                            description={values.description}
                            tagline={values.tagline}
                            teamImage={teamImage}
                            hasInProgress={hasInProgress}
                            handleChange={handleChange}
                            onBlur={handleBlur}
                            values={values}
                            editing={editing}
                            touched={touched}
                            errors={errors}
                            setFieldValue={setFieldValue}
                        />
                    ),
                } as any)}
            >
                {/* <DebugContainerQuery />
                <DebugContainerQuery name="reader-content" /> */}

                {editing && isModerator && (
                    <div className="not-prose mb-8">
                        <Fieldset legend="Community question alerts">
                            <label htmlFor="slackChannel" className="text-sm opacity-75 mb-1">
                                New forum posts in the topics and tags this team follows get posted to this Slack
                                channel. Use the channel ID (in Slack: channel name → About → bottom of the panel), not
                                the #name. You must also add the Community bot app to the channel. If the app is not a
                                member, Slack rejects the post and no alert appears. Leave blank to stop notifications.
                                Manage which topics and tags this team follows on{' '}
                                <Link to="/forum/alerts" state={{ newWindow: true }}>
                                    /forum/alerts
                                </Link>
                                .
                            </label>
                            <input
                                id="slackChannel"
                                name="slackChannel"
                                value={values.slackChannel}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                placeholder="C0123ABCDEF"
                                className="w-full max-w-xs p-2 text-[15px] rounded-md bg-white dark:bg-accent-dark border border-input"
                            />
                        </Fieldset>
                    </div>
                )}

                <div className="not-prose grid @lg/reader-content:grid-cols-2 gap-8 mb-8">
                    {heightToHedgehogs > 0 && (
                        <div className="col-span-2">
                            <Fieldset
                                legend={
                                    (
                                        <span className="flex items-center gap-1">
                                            Team height in hedgehogs{' '}
                                            <Tooltip trigger={<IconInfo className="w-4" />} delay={0}>
                                                The average hedgehog is{' '}
                                                {(posthog as any)?.getFeatureFlag?.('are-you-in-the-us')
                                                    ? '7 inches'
                                                    : '17 centimeters'}{' '}
                                                long
                                            </Tooltip>
                                        </span>
                                    ) as any
                                }
                                className="mb-0"
                            >
                                <ul className="list-none m-0 p-0 flex flex-wrap">
                                    {new Array(Math.floor(heightToHedgehogs)).fill(0).map((_, i) => (
                                        <li className="m-0.5" key={i}>
                                            <Hedgehog />
                                        </li>
                                    ))}
                                    {hedgehogPercentage > 0 && (
                                        <li
                                            style={{
                                                width: hedgehogPercentage,
                                            }}
                                            className="overflow-hidden relative m-0.5"
                                        >
                                            <Hedgehog className="absolute object-none object-left" />
                                        </li>
                                    )}
                                </ul>
                            </Fieldset>
                        </div>
                    )}
                    <div
                        className={`col-span-2 grid gap-4 @2xl/reader-content:gap-8 ${
                            hasTeamImage ? '@lg/reader-content:grid-cols-2' : ''
                        }`}
                    >
                        {/* Each card grows to fill its row, so a card that wraps onto a row of its own spans the
                            row instead of leaving an empty space beside it. content-start keeps the cards from
                            stretching to the height of a taller team photo beside them. */}
                        <div className="flex flex-wrap content-start gap-4 [&>*]:grow [&>*]:basis-56">
                            <Fieldset legend="Pineapple on pizza">
                                <PineapplePieChart percentage={pineapplePercentage} />
                            </Fieldset>

                            <SpiritAnimal
                                spiritAnimal={values.spiritAnimal}
                                editing={editing}
                                setFieldValue={setFieldValue}
                            />

                            {editing ? (
                                <Fieldset legend="Custom emojis">
                                    <p className="text-sm text-secondary mt-0 mb-2">
                                        Pick the team's emojis from the PostHog Slack. Visitors see changes after the
                                        next deploy.
                                    </p>
                                    <EmojiPicker
                                        emojis={slackEmojis}
                                        failed={slackEmojisFailed}
                                        value={values.emojis}
                                        onChange={(next) => setFieldValue('emojis', next)}
                                    />
                                </Fieldset>
                            ) : (
                                teamEmojis.length > 0 && (
                                    <Fieldset legend="Custom emojis">
                                        <ul className="list-none m-0 p-0 mt-2 flex flex-wrap gap-2">
                                            {teamEmojis.map(({ name, url }) => (
                                                <li key={name}>
                                                    <Tooltip
                                                        trigger={<img className="h-8" src={url} alt={`:${name}:`} />}
                                                        delay={0}
                                                    >
                                                        :{name}:
                                                    </Tooltip>
                                                </li>
                                            ))}
                                        </ul>
                                    </Fieldset>
                                )
                            )}
                        </div>

                        {loading ? (
                            <div className="max-w-md w-full aspect-video bg-accent rounded rotate-2" />
                        ) : slug === 'platform-features' ? (
                            <figure className="rotate-2 max-w-md w-full mx-auto @2xl/reader-content:mr-0">
                                <CloudinaryImage src="https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/Polaroid_Restoration_974fb5ccb9.png" />
                            </figure>
                        ) : (
                            <TeamImage
                                values={values}
                                setFieldValue={setFieldValue}
                                teamImage={teamImage}
                                editing={editing}
                            />
                        )}
                    </div>

                    <TeamFeatures teamSlug={slug} className="col-span-2" />
                </div>

                <Fieldset legend="Members">
                    <div className="@container flex-1">
                        <ul className="not-prose list-none mt-12 mx-0 p-0 flex flex-col @xs/reader-content:grid grid-cols-2 @xl/reader-content:grid-cols-3 @4xl/reader-content:grid-cols-4 @5xl/reader-content:grid-cols-5 gap-4 @md/reader-content:gap-x-6 gap-y-12 max-w-screen-2xl">
                            {loading
                                ? new Array(4).fill(0).map((_, i) => (
                                      <li key={i}>
                                          <div className="w-full border border-primary rounded-md bg-accent flex flex-col p-4 relative overflow-hidden h-64 animate-pulse" />
                                      </li>
                                  ))
                                : profiles?.data || values.teamMembers
                                ? [...((editing ? values.teamMembers : profiles?.data) || [])]
                                      .sort((a, b) => isTeamLead(b.id) - isTeamLead(a.id))
                                      .map((profile) => {
                                          const {
                                              id,
                                              attributes: {
                                                  avatar,
                                                  firstName,
                                                  lastName,
                                                  country,
                                                  location,
                                                  companyRole,
                                                  pineappleOnPizza,
                                                  teams,
                                              },
                                          } = profile
                                          // const name = [firstName, lastName].filter(Boolean).join(' ')
                                          return (
                                              <li key={id} className="rounded-md relative">
                                                  <TeamMember
                                                      avatar={{
                                                          url: avatar?.data?.attributes?.url || avatar?.url,
                                                      }}
                                                      firstName={firstName}
                                                      lastName={lastName}
                                                      companyRole={companyRole}
                                                      country={country}
                                                      location={location}
                                                      squeakId={id}
                                                      color={profile.attributes.color || 'yellow'}
                                                      biography={profile.attributes.biography || ''}
                                                      teamCrestMap={teamCrestMap}
                                                      pineappleOnPizza={pineappleOnPizza}
                                                      startDate={profile.attributes.startDate}
                                                      isTeamLead={isTeamLead(id)}
                                                      teams={teams}
                                                      viewingOwnTeam={true}
                                                  />
                                                  {editing && (
                                                      <div className="absolute -top-2 -right-2 z-20 flex flex-col gap-1">
                                                          <button
                                                              onClick={() => removeTeamMember(id)}
                                                              className="w-7 h-7 rounded-full border border-input flex items-center justify-center bg-white text-black"
                                                              title="Remove team member"
                                                          >
                                                              <IconX className="w-4 h-4" />
                                                          </button>
                                                          <Tooltip
                                                              trigger={
                                                                  <button
                                                                      onClick={() => handleTeamLead(id, isTeamLead(id))}
                                                                      className={`w-7 h-7 rounded-full border border-input flex items-center justify-center ${
                                                                          isTeamLead(id)
                                                                              ? 'bg-yellow text-white'
                                                                              : 'bg-accent text-black dark:text-white'
                                                                      }`}
                                                                  >
                                                                      <IconCrown className="w-4 h-4" />
                                                                  </button>
                                                              }
                                                              delay={0}
                                                          >
                                                              <>
                                                                  <IconShieldLock className="size-5 relative -top-px inline-block text-secondary" />{' '}
                                                                  {isTeamLead(id)
                                                                      ? 'Remove as team lead'
                                                                      : 'Set as team lead'}
                                                              </>
                                                          </Tooltip>
                                                      </div>
                                                  )}
                                              </li>
                                          )
                                      })
                                : new Array(4).fill(0).map((_, i) => (
                                      <li key={i}>
                                          <div className="w-full border border-primary rounded-md bg-accent flex flex-col p-4 relative overflow-hidden h-64 animate-pulse" />
                                      </li>
                                  ))}
                            {/* Add job cards for open roles */}
                            {teamJobs.map((job: any) => (
                                <li key={job.fields.slug} className="rounded-md relative">
                                    <JobCard job={job} />
                                </li>
                            ))}
                        </ul>
                        {editing && <AddTeamMember handleChange={(user) => addTeamMember(user.profile)} />}
                    </div>
                </Fieldset>

                {(hasInProgress || hasUnderConsideration || recentlyShipped) && (
                    <>
                        <h2 id="roadmap">Roadmap</h2>

                        {hasInProgress && (
                            <Fieldset legend="What we're building">
                                <div className="">
                                    <ul className="list-none m-0 p-0 flex flex-col gap-4">
                                        {inProgress.map((roadmap) => (
                                            <InProgress key={roadmap.squeakId} {...roadmap} />
                                        ))}
                                    </ul>
                                    {(updates.length > 0 || isModerator) && (
                                        <div className="lg:max-w-[340px] w-full flex-shrink-0">
                                            {isModerator && (
                                                <div
                                                    className={`${updates.length > 0 ? 'mb-8 pb-8 border-input ' : ''}`}
                                                >
                                                    <TeamUpdate teamName={name} hideTeamSelect />
                                                </div>
                                            )}
                                            {updates.length > 0 && (
                                                <Question
                                                    key={(updates[0] as any).question}
                                                    id={(updates[0] as any).question}
                                                />
                                            )}
                                        </div>
                                    )}
                                </div>
                            </Fieldset>
                        )}
                        <Roadmap
                            hasUnderConsideration={hasUnderConsideration}
                            underConsideration={underConsideration}
                            recentlyShipped={recentlyShipped}
                        />
                    </>
                )}

                {objectives && (
                    <>
                        <h2>Goals</h2>
                        <MDXProvider
                            components={{ PrivateLink, TeamMember: TeamMemberComponent, FutureTeamMember, SmallTeam }}
                        >
                            <MDXRenderer>{objectives}</MDXRenderer>
                        </MDXProvider>
                    </>
                )}

                {body && (
                    <>
                        {slug !== 'demand-gen' && <h2>Handbook</h2>}
                        <MDXProvider components={{ PrivateLink, SmallTeam }}>
                            <MDXRenderer>{body}</MDXRenderer>
                        </MDXProvider>
                    </>
                )}
            </ReaderView>
        </>
    )
}
