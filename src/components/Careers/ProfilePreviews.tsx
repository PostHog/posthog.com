import React from 'react'
import Link from 'components/Link'
import { PreviewCard } from 'components/UI/PreviewCard'

export const PersonPreview = ({
    name,
    avatar,
    role,
    location,
}: {
    name: string
    avatar?: string
    role?: string
    location?: string
}) => (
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
