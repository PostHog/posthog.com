import React, { useState } from 'react'
import { IconMessage, IconThumbsDown, IconThumbsUp } from '@posthog/icons'
import Audience from 'components/Docs/Audience'
import { Button } from 'components/UI/Button'
import { Field } from 'components/UI/Field'
import { Popover } from 'components/UI/Popover'
import { Textarea } from 'components/UI/Textarea'
import { Toggle, ToggleGroup } from 'components/UI/Toggle'
import usePostHog from '../../hooks/usePostHog'

type ReportState = 'writing' | 'sent'
type Rating = 'helpful' | 'could-be-better'

interface ReportDocsIssueProps {
    path?: string
}

export default function ReportDocsIssue({ path }: ReportDocsIssueProps): JSX.Element | null {
    const [reportState, setReportState] = useState<ReportState>('writing')
    const [comment, setComment] = useState('')
    const [rating, setRating] = useState<Rating | null>(null)
    const posthog = usePostHog()

    if (!path?.startsWith('/docs/')) return null

    const isSent = reportState === 'sent'

    const sendReport = (event: React.FormEvent) => {
        event.preventDefault()
        posthog?.capture('docs_page_feedback', {
            wasHelpful: rating === 'helpful',
            feedback: comment,
            source: 'top_button',
        })
        setComment('')
        setReportState('sent')
    }

    const startNewReportAfterSent = (isOpen: boolean) => {
        if (!isOpen || !isSent) return
        setReportState('writing')
        setRating(null)
    }

    const rate = (values: string[]) => {
        const chosenRating = values[0] as Rating
        setRating(chosenRating)
        setReportState('writing')
        posthog?.capture('docs_page_review', { wasHelpful: chosenRating === 'helpful', source: 'top_button' })
    }

    const isCouldBeBetter = rating === 'could-be-better'

    return (
        <Audience.Humans>
            <Popover.Root onOpenChange={startNewReportAfterSent}>
                <Popover.Trigger
                    render={
                        <Button
                            appearance="flat"
                            icon={<IconMessage className="text-secondary" />}
                            className="px-1.5 py-1 text-sm leading-5"
                        />
                    }
                    aria-label="Feedback"
                >
                    <span className="hidden text-secondary @sm/reader-content:inline">Feedback</span>
                </Popover.Trigger>
                <Popover.Popup align="end" aria-label="Feedback" className="w-80 max-w-[calc(100vw-2rem)]">
                    <form onSubmit={sendReport} className="flex flex-col gap-3">
                        <div className="flex flex-col gap-2">
                            <span className="text-sm font-semibold">Was this page useful?</span>
                            <ToggleGroup value={rating ? [rating] : []} onValueChange={rate} required size="sm">
                                <Toggle value="helpful">
                                    <IconThumbsUp className="size-4" />
                                    Helpful
                                </Toggle>
                                <Toggle value="could-be-better">
                                    <IconThumbsDown className="size-4" />
                                    Could be better
                                </Toggle>
                            </ToggleGroup>
                        </div>
                        {rating && (
                            <>
                                <Field.Root disabled={isSent}>
                                    <Field.Label>
                                        {isCouldBeBetter ? "What's wrong or out of date?" : 'What helped? (optional)'}
                                    </Field.Label>
                                    {isCouldBeBetter && (
                                        <Field.Description>Quote the part that's wrong if you can.</Field.Description>
                                    )}
                                    <Textarea
                                        value={comment}
                                        onChange={(event) => setComment(event.target.value)}
                                        rows={3}
                                        placeholder={
                                            isCouldBeBetter
                                                ? 'The Node.js install command is out of date'
                                                : 'The install steps worked first time'
                                        }
                                    />
                                </Field.Root>
                                <div className="flex items-center gap-2">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="sm"
                                        disabled={isSent || !comment.trim()}
                                    >
                                        Send
                                    </Button>
                                    <span className="text-sm text-secondary" role="status">
                                        {isSent && 'Sent, thank you!'}
                                    </span>
                                </div>
                            </>
                        )}
                    </form>
                </Popover.Popup>
            </Popover.Root>
        </Audience.Humans>
    )
}
