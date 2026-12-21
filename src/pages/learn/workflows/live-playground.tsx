import React, { useState } from 'react'
import LearnPage from 'components/Learn/LearnPage'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'

const steps = [
    {
        title: 'Two guests, one stay',
        situation:
            'Edgar and another guest both click “Book stay” on Twig for the same dates. Only Edgar gets the booking.',
        question: 'When should Twig ask PostHog to send a confirmation?',
        options: [
            {
                value: 'click',
                label: 'On click',
                explanation:
                    'Both clicks would trigger an email. That’s two confirmations for one stay. Imagine meeting the other guest at the front door. Try the other trigger.',
            },
            {
                value: 'saved',
                label: 'After the booking is saved',
                explanation:
                    'Only Edgar has a confirmed booking. Twig can send the email from its backend as soon as it saves that booking.',
            },
        ],
        next: 'Send confirmation',
    },
    {
        title: 'Booking B17',
        situation:
            'Twig tried to send Edgar’s confirmation, but the request timed out. The request included an idempotency key, booking-confirmation-B17, so PostHog can recognize a retry.',
        question: 'Edgar’s inbox is empty. What would you do next?',
        options: [
            {
                value: 'lookup',
                label: 'Look up the key',
                explanation:
                    'One confirmation. The original request reached PostHog. Looking up the key finds the message ID. An early lookup can return 404 while the status is still updating.',
            },
            {
                value: 'retry',
                label: 'Retry with the same key',
                explanation:
                    'Same message ID. PostHog recognized the same key and identical email. For seven days after acceptance, that retry returns the original result.',
            },
            {
                value: 'duplicate',
                label: 'Retry with a new key',
                explanation:
                    'Two confirmations. PostHog had already queued the first email. The new key made the retry look like a different email. Edgar might think he booked twice.',
            },
        ],
        next: 'Check delivery',
    },
    {
        title: 'The Transactional Log',
        situation: 'A minute later, Edgar still can’t find a confirmation. You check the message status in PostHog.',
        question: 'What can you tell Edgar about the email?',
        options: [
            {
                value: 'inbox',
                label: 'It reached the inbox',
                explanation: 'The receiving server decides where the email goes. In this case, Edgar finds it in spam.',
            },
            {
                value: 'server',
                label: 'The mail server accepted it',
                explanation:
                    'Exactly. Delivery can’t tell you which folder the email landed in or whether Edgar read it. He finds it in spam.',
            },
        ],
        next: 'Next booking',
    },
    {
        title: 'Booking B18',
        situation:
            'Tomorrow Edgar books a second stay. He’s unsubscribed from all marketing. Twig has a confirmation and an offer for his next trip.',
        question: 'Which request should Twig send?',
        options: [
            {
                value: 'reuse',
                label: 'Reuse the B17 key',
                explanation:
                    'Different booking, different email. The B17 key is still valid. PostHog returns a 422 error because the email changed.',
            },
            {
                value: 'offer',
                label: 'New key and an offer',
                explanation:
                    'The new key is right, but the offer is marketing. Leave it out. Edgar opted out of promotions.',
            },
            {
                value: 'confirmation',
                label: 'New key, confirmation only',
                explanation:
                    'Use booking-confirmation-B18. Edgar still needs this transactional email. A marketing opt-out allows it, though a hard bounce would block it.',
            },
        ],
    },
]

export default function WorkflowsPlayground(): JSX.Element {
    const [step, setStep] = useState(0)
    const [answers, setAnswers] = useState<string[]>([])
    const { title, situation, question, options, next } = steps[step]
    const choice = options.find(({ value }) => value === answers[step])
    const status = step === 2 ? 'delivered' : 'queued'

    function reset() {
        setStep(0)
        setAnswers([])
    }

    return (
        <LearnPage
            productHandle="workflows_emails"
            title="Would you send it again? – Workflows playground – PostHog"
            description="Try three ways to handle a timeout when sending a transactional email with PostHog."
        >
            <div className="not-prose max-w-3xl">
                <h1 className="mt-0 mb-2 text-2xl font-bold">Would you send it again?</h1>
                <p>Simulate a booking confirmation with PostHog Workflows. No email leaves this page.</p>
                <div className="my-5 rounded-lg border border-primary bg-primary p-4 @lg/reader-content:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-sm text-secondary">
                            Step {step + 1} of {steps.length}
                        </span>
                        <OSButton size="sm" onClick={reset}>
                            Reset
                        </OSButton>
                    </div>
                    <div aria-live="polite">
                        <h2 className="mt-3 mb-2 text-xl font-bold">{title}</h2>
                        <p className="break-words">{situation}</p>
                        {((step === 1 && choice) || step === 2) && (
                            <div className="mb-3 rounded border border-primary bg-accent p-3 font-code text-sm">
                                <div>Message A · {status}</div>
                                {answers[1] === 'duplicate' && <div>Message B · {status}</div>}
                            </div>
                        )}
                        <h3 className="mt-5 mb-2 text-base font-semibold">{question}</h3>
                    </div>
                    <ToggleGroup
                        title={question}
                        hideTitle
                        className="flex-col gap-1 @2xl/reader-content:flex-row"
                        options={options}
                        value={answers[step] ?? ''}
                        onValueChange={(value) => setAnswers([...answers.slice(0, step), value])}
                    />
                    <div aria-live="polite">
                        {choice && <p className="mt-4 mb-3 break-words">{choice.explanation}</p>}
                    </div>
                    {choice && choice.value !== 'click' && next && (
                        <OSButton size="md" variant="primary" onClick={() => setStep(step + 1)}>
                            {next}
                        </OSButton>
                    )}
                </div>
                <Link className="font-semibold underline" to="/docs/workflows/tutorials/first-transactional-email">
                    Send your first transactional email to yourself
                </Link>
                {' · '}
                <Link className="font-semibold underline" to="/learn/workflows/pocket-guide/reminders">
                    Try a marketing campaign
                </Link>
            </div>
        </LearnPage>
    )
}
