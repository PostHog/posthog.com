import React, { useState } from 'react'
import Link from 'components/Link'
import { PreviewCard } from 'components/UI/PreviewCard'

type PersonPreviewProps = { name: string; avatar?: string; role?: string; location?: string }

export const PersonPreview = ({ name, avatar, role, location }: PersonPreviewProps) => (
    <div className="flex items-center gap-3">
        {avatar && <img src={avatar} alt="" className="size-10 shrink-0 rounded-full" />}
        <div className="min-w-0">
            <div className="text-15 font-semibold leading-snug text-primary">{name}</div>
            <div className="text-13 text-secondary">{role}</div>
            <div className="text-13 text-secondary">{location}</div>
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
                {shown.map(({ id, attributes: { firstName, lastName, companyRole, location, avatar } }) => {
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
                                location: location ?? undefined,
                            }}
                            delay={0}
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
                })}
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
