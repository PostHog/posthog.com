import React, { useState } from 'react'
import ReactCountryFlag from 'react-country-flag'
import { IconThumbsDownFilled, IconThumbsUpFilled } from '@posthog/icons'
import Link from 'components/Link'
import { PreviewCard } from 'components/UI/PreviewCard'

type PineappleOpinion = boolean | null

export const PineappleBadge = ({ likesPineapple }: { likesPineapple?: PineappleOpinion }) => {
    if (typeof likesPineapple !== 'boolean') return null
    const Icon = likesPineapple ? IconThumbsUpFilled : IconThumbsDownFilled
    return (
        <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full border border-primary bg-primary">
            <Icon className={`size-3 ${likesPineapple ? 'text-green' : 'text-red'}`} />
            <span className="sr-only">{pineappleOpinionText(likesPineapple)}</span>
        </span>
    )
}

const pineappleOpinionText = (likesPineapple: boolean) =>
    likesPineapple ? 'Likes pineapple on pizza' : 'No pineapple on pizza'

type PersonLocationProps = { location?: string | null; country?: string | null }

export const PersonLocation = ({ location, country }: PersonLocationProps) => {
    if (country === 'world') return <>🌎 Planet Earth</>
    return (
        <>
            {country && <ReactCountryFlag svg countryCode={country} aria-hidden className="mr-1" />}
            {location || country}
        </>
    )
}

type PersonPreviewProps = PersonLocationProps & {
    name: string
    avatar?: string
    color?: string | null
    role?: string
    likesPineapple?: PineappleOpinion
}

export const PersonPreview = ({ name, avatar, color, role, location, country, likesPineapple }: PersonPreviewProps) => (
    <div className="flex items-center gap-3">
        {avatar && (
            <img src={avatar} alt="" className={`size-12 shrink-0 rounded-full object-cover bg-${color || 'accent'}`} />
        )}
        <div className="min-w-0">
            <div className="text-15 font-semibold leading-snug text-primary">{name}</div>
            <div className="text-13 text-secondary">{role}</div>
            <div className="text-13 text-secondary">
                <PersonLocation location={location} country={country} />
            </div>
            {typeof likesPineapple === 'boolean' && (
                <div className="text-13 text-secondary">{pineappleOpinionText(likesPineapple)}</div>
            )}
        </div>
    </div>
)

export const TeamPreview = ({ name, crest, tagline }: { name: string; crest?: string; tagline?: string }) => (
    <div className="flex items-center gap-3">
        {crest && <img src={crest} alt="" className="size-12 shrink-0 object-contain" />}
        <div className="min-w-0">
            <div className="text-15 font-semibold leading-snug text-primary">{name} Team</div>
            <div className="text-13 text-secondary">{tagline}</div>
        </div>
    </div>
)

export const PreviewLink = ({
    to,
    preview,
    className,
    children,
    tabIndex,
}: {
    to: string
    preview: React.ReactNode
    className?: string
    children: React.ReactNode
    tabIndex?: number
}) => (
    <PreviewCard.Root>
        <PreviewCard.Trigger appearance="none" render={<span className="inline-flex" />}>
            <Link to={to} state={{ newWindow: true }} className={className} tabIndex={tabIndex}>
                {children}
            </Link>
        </PreviewCard.Trigger>
        <PreviewCard.Popup className="w-64">
            <PreviewCard.Arrow />
            {preview}
        </PreviewCard.Popup>
    </PreviewCard.Root>
)

export type TeamMemberProfile = {
    id: string
    attributes: {
        firstName: string
        lastName?: string | null
        companyRole?: string | null
        location?: string | null
        country?: string | null
        color?: string | null
        startDate?: string | null
        avatar?: { data: { attributes: { url: string } } | null } | null
    }
}

export const startedMembers = <T extends { attributes: { startDate?: string | null } }>(profiles: T[]) => {
    const today = new Date().toISOString().slice(0, 10)
    return profiles.filter(({ attributes: { startDate } }) => !!startDate && startDate.slice(0, 10) <= today)
}

const avatarThumbnail = (url?: string) => url?.replace('/upload/', '/upload/w_80,h_80,c_fill,q_auto,f_auto/')

export const TeamMemberAvatars = ({ profiles, max }: { profiles: TeamMemberProfile[]; max?: number }) => {
    const [preview] = useState(() => PreviewCard.createHandle<PersonPreviewProps>())
    if (!profiles.length) return null
    const shown = max ? profiles.slice(0, max) : profiles
    const extra = profiles.length - shown.length
    return (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <div className="flex flex-wrap -space-x-2">
                {shown.map(
                    ({ id, attributes: { firstName, lastName, companyRole, location, country, color, avatar } }) => {
                        const name = [firstName, lastName].filter(Boolean).join(' ')
                        const image = avatarThumbnail(avatar?.data?.attributes?.url)
                        return (
                            <PreviewCard.Trigger
                                key={id}
                                handle={preview}
                                payload={{
                                    name,
                                    avatar: image,
                                    role: companyRole ?? undefined,
                                    location,
                                    country,
                                    color,
                                }}
                                appearance="none"
                                render={<span className="inline-flex" />}
                            >
                                <Link
                                    to={`/community/profiles/${id}`}
                                    state={{ newWindow: true }}
                                    className="relative block rounded-full transition-transform hover:z-10 hover:scale-110"
                                >
                                    <img
                                        src={image}
                                        alt={name}
                                        loading="lazy"
                                        className="size-8 rounded-full border-2 border-primary bg-accent object-cover"
                                    />
                                </Link>
                            </PreviewCard.Trigger>
                        )
                    }
                )}
            </div>
            <span className="text-sm text-secondary">
                {extra > 0 ? `+${extra} more` : `${profiles.length} ${profiles.length === 1 ? 'member' : 'members'}`}
            </span>
            <PreviewCard.Root handle={preview}>
                {({ payload }) => (
                    <PreviewCard.Popup className="w-64">
                        <PreviewCard.Arrow />
                        {payload && <PersonPreview {...payload} />}
                    </PreviewCard.Popup>
                )}
            </PreviewCard.Root>
        </div>
    )
}
