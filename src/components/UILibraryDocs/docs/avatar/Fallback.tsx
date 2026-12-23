import React from 'react'
import { Avatar } from 'components/UI/Avatar'
import { DemoLabel } from 'components/UILibraryDocs/DemoLayout'
import hedgehogSleepyPng from 'hoggies/sleepy.png'

const nightHogImage = hedgehogSleepyPng

const cases = [
    { label: 'Image loads', src: nightHogImage, name: 'Night hog' },
    { label: 'Image fails', src: '/missing-avatar.png', name: 'Max Hedgehog' },
    { label: 'No image', name: 'Jane Jones' },
]

export default function AvatarFallbacks(): JSX.Element {
    return (
        <div className="flex flex-wrap items-end gap-8">
            {cases.map(({ label, src, name }) => (
                <div key={label} className="flex flex-col items-center gap-2">
                    <Avatar size="lg" src={src} name={name} />
                    <DemoLabel>{label}</DemoLabel>
                </div>
            ))}
        </div>
    )
}
