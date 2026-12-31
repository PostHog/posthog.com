import React from 'react'
import { IconCopy, IconDownload, IconShare } from '@posthog/icons'
import { Button, ButtonGroup } from 'components/UI/Button'
import { DemoRow, DemoRows } from 'components/UILibraryDocs/DemoLayout'

export default function ButtonGroups(): JSX.Element {
    return (
        <DemoRows>
            <DemoRow label="raised · default">
                <ButtonGroup aria-label="Date range">
                    <Button>Day</Button>
                    <Button>Week</Button>
                    <Button>Month</Button>
                </ButtonGroup>
                <ButtonGroup aria-label="Export" variant="primary">
                    <Button aria-label="Copy" icon={<IconCopy />} />
                    <Button aria-label="Download" icon={<IconDownload />} />
                    <Button aria-label="Share" icon={<IconShare />} />
                </ButtonGroup>
            </DemoRow>
            <DemoRow label="flat · toolbars">
                <ButtonGroup aria-label="Date range" appearance="flat">
                    <Button>Day</Button>
                    <Button>Week</Button>
                    <Button>Month</Button>
                </ButtonGroup>
                <ButtonGroup aria-label="File actions" appearance="flat">
                    <Button aria-label="Copy" icon={<IconCopy />} />
                    <Button aria-label="Download" icon={<IconDownload />} />
                    <Button aria-label="Share" icon={<IconShare />} />
                </ButtonGroup>
            </DemoRow>
            <DemoRow label="vertical">
                <ButtonGroup aria-label="Date range" orientation="vertical">
                    <Button>Day</Button>
                    <Button>Week</Button>
                    <Button>Month</Button>
                </ButtonGroup>
            </DemoRow>
        </DemoRows>
    )
}
