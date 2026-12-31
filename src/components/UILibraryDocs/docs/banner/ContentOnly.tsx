import React from 'react'
import { Banner } from 'components/UI/Banner'
export default function ContentOnly(): JSX.Element {
    return (
        <div className="space-y-3">
            <Banner color="success">Your data export is ready.</Banner>
            <Banner color="neutral" icon={false}>
                A short notice without a title or icon.
            </Banner>
        </div>
    )
}
