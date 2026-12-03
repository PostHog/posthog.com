import React, { useState } from 'react'
import { IconWarning } from '@posthog/icons'
import Audience from 'components/Docs/Audience'
import { Button } from 'components/UI/Button'
import { Field } from 'components/UI/Field'
import { Popover } from 'components/UI/Popover'
import { Spinner } from 'components/UI/Spinner'
import { Textarea } from 'components/UI/Textarea'
import { MAX_DOCS_REPORT_COMMENT_LENGTH, reportableDocsPathOf } from 'lib/docsReport'

type ReportState = 'writing' | 'sending' | 'sent' | 'failed'

interface ReportDocsIssueProps {
    /** Current page path, e.g. `/docs/feature-flags/installation` */
    path?: string
}

/** "Something wrong?" popover that sends what a reader says is wrong with a docs page for checking. */
export default function ReportDocsIssue({ path }: ReportDocsIssueProps): JSX.Element | null {
    const [reportState, setReportState] = useState<ReportState>('writing')
    const [comment, setComment] = useState('')
    const [pendingReportId, setPendingReportId] = useState<string | null>(null)
    const docsPath = reportableDocsPathOf(path)

    if (!docsPath) return null

    const isSending = reportState === 'sending'
    const isSent = reportState === 'sent'

    const sendReport = async (event: React.FormEvent) => {
        event.preventDefault()
        const reportId = pendingReportId ?? crypto.randomUUID()
        setPendingReportId(reportId)
        setReportState('sending')
        try {
            const response = await fetch('/api/docs-report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ path: docsPath, comment, reportId }),
            })
            if (!response.ok) throw new Error(`Report failed with ${response.status}`)
            setComment('')
            setPendingReportId(null)
            setReportState('sent')
        } catch {
            setReportState('failed')
        }
    }

    const startNewReportAfterSent = (isOpen: boolean) => {
        if (isOpen && isSent) setReportState('writing')
    }

    return (
        <Audience.Humans>
            <Popover.Root onOpenChange={startNewReportAfterSent}>
                <Popover.Trigger
                    render={
                        <Button
                            appearance="flat"
                            icon={<IconWarning className="text-secondary" />}
                            className="px-1.5 py-1 text-sm leading-5"
                        />
                    }
                    aria-label="Something wrong?"
                >
                    <span className="hidden text-secondary @sm/reader-content:inline">Something wrong?</span>
                </Popover.Trigger>
                <Popover.Popup align="end" aria-label="Something wrong?" className="w-80 max-w-[calc(100vw-2rem)]">
                    <form onSubmit={sendReport} className="flex flex-col gap-2">
                        <Field.Root disabled={isSending || isSent}>
                            <Field.Label>What's wrong with this page?</Field.Label>
                            <Textarea
                                value={comment}
                                onChange={(event) => {
                                    setComment(event.target.value)
                                    setPendingReportId(null)
                                }}
                                maxLength={MAX_DOCS_REPORT_COMMENT_LENGTH}
                                rows={4}
                                required
                                placeholder="The Node.js install command is out of date"
                            />
                        </Field.Root>
                        <div className="flex items-center gap-2">
                            <Button
                                type="submit"
                                variant="primary"
                                size="sm"
                                disabled={isSending || isSent || !comment.trim()}
                            >
                                Send
                            </Button>
                            <span className="text-sm text-secondary" role="status">
                                {isSending && <Spinner className="align-middle" />}
                                {isSent && 'Sent, thank you!'}
                                {reportState === 'failed' && (
                                    <span className="text-red dark:text-yellow">Couldn't send. Try again.</span>
                                )}
                            </span>
                        </div>
                    </form>
                </Popover.Popup>
            </Popover.Root>
        </Audience.Humans>
    )
}
