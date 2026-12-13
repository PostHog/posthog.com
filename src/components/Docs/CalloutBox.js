import React from 'react'
import * as Icons from '@posthog/icons'

const typeStyles = {
    action: 'bg-yellow/15 border-yellow',
    fyi: 'bg-accent border-primary',
    caution: 'bg-red/15 border-red',
}

export const CalloutBox = ({ icon, title, type, children }) => {
    const Icon = Icons[icon] || Icons.IconInfo
    const styles = typeStyles[type] || typeStyles.action

    const iconElement = (
        <div className="shrink-0 opacity-75">
            <Icon className="size-6" />
        </div>
    )

    return (
        <div className={`ph-callout mt-4 mb-6 p-4 border rounded ${styles} ${title ? '' : 'flex gap-2'}`}>
            {title ? (
                <div className="flex items-center gap-2 mb-0.5">
                    {iconElement}
                    <strong className="text-lg">{title}</strong>
                </div>
            ) : (
                iconElement
            )}
            <div
                className={`ph-text ${
                    title ? 'pl-8' : ''
                } text-[15px] [&_p]:text-[15px] [&_*]:text-[15px] [&>*:last-child]:mb-0 [&_code]:text-[13px] [&_pre]:text-[13px] [&_code]:bg-primary [&_pre]:bg-primary !leading-relaxed`}
            >
                {children}
            </div>
        </div>
    )
}

export default CalloutBox
