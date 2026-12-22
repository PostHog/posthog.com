import React, { useState } from 'react'
import LearnPage from 'components/Learn/LearnPage'
import Link from 'components/Link'
import OSButton from 'components/OSButton'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'

const steps = [
    {
        title: 'Pick the right moment',
        situation:
            'Edgar and another guest both click “Book stay” on Twig. Edgar’s booking goes through, and the other guest’s request fails.',
        question: 'When should Twig ask PostHog to send a confirmation?',
        options: [
            {
                value: 'click',
                label: 'On click',
                explanation:
                    'Both guests would get a confirmation, but only Edgar has a booking. The other guest might pack a bag for a stay that doesn’t exist. Try the other option.',
            },
            {
                value: 'saved',
                label: 'After the booking is saved',
                explanation:
                    'Only Edgar gets the email, because only his booking exists. Twig sends it from its backend as soon as the booking is saved.',
            },
        ],
        next: 'Send confirmation',
    },
    {
        title: 'Handle a timeout',
        situation:
            'Twig asks PostHog to send Edgar’s confirmation, with the idempotency key booking-confirmation-B17. The request times out, so nobody knows whether PostHog got it.',
        question: 'Edgar’s inbox is empty. What would you do next?',
        options: [
            {
                value: 'lookup',
                label: 'Look up the key',
                explanation:
                    'This time you find the message, so PostHog did get the request. It isn’t a safe test, though. In the first few seconds a lookup can return a 404 for an email that was sent. Retrying with the same key works either way.',
            },
            {
                value: 'retry',
                label: 'Retry with the same key',
                explanation:
                    'This is the one to pick. PostHog already has an email with this key, so it sends nothing new and returns the first message ID. If the first request had never arrived, this one would have sent the email.',
            },
            {
                value: 'duplicate',
                label: 'Retry with a new key',
                explanation:
                    'PostHog did get the first request, and the new key makes this one look like a different email. Edgar gets two confirmations and wonders whether he paid twice.',
            },
        ],
        next: 'Check delivery',
    },
    {
        title: 'Read the status',
        situation:
            'A minute later, Edgar still can’t find a confirmation, so you look at the Transactional Log in PostHog.',
        question: 'What can you tell Edgar about the email?',
        options: [
            {
                value: 'inbox',
                label: 'It reached the inbox',
                explanation:
                    'The status can’t tell you that. Edgar’s mail server accepted the email and then put it in his spam folder.',
            },
            {
                value: 'server',
                label: 'The mail server accepted it',
                explanation:
                    'That’s all “delivered” means. It doesn’t say which folder the email went to, so you ask Edgar to check his spam, and there it is.',
            },
        ],
        next: 'Next booking',
    },
    {
        title: 'Send the next confirmation',
        situation:
            'The next day, Edgar books a second stay, B18. He’s unsubscribed from Twig’s marketing, and someone wants to add an offer to his confirmation.',
        question: 'Which request should Twig send?',
        options: [
            {
                value: 'reuse',
                label: 'Reuse the B17 key',
                explanation:
                    'PostHog still knows the B17 key, and the email that comes with it is different now. It returns a 422 error and sends nothing.',
            },
            {
                value: 'offer',
                label: 'New key and an offer',
                explanation: 'The new key is right, but the offer is marketing, and Edgar unsubscribed from that.',
            },
            {
                value: 'confirmation',
                label: 'New key, confirmation only',
                explanation:
                    'A new booking gets a new key, booking-confirmation-B18. Edgar’s unsubscribe only covers marketing, so his confirmation still goes out.',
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
            title="Find a missing email – Workflows playground – PostHog"
            description="Send a booking confirmation, lose the response, and decide what to do next. A simulation of transactional email with PostHog."
        >
            <div className="not-prose max-w-3xl">
                <h1 className="mt-0 mb-2 text-2xl font-bold">Find a missing email</h1>
                <p>
                    Edgar booked a stay on Twig, and his confirmation never showed up. Decide what Twig’s engineers
                    should do. No real email gets sent.
                </p>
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
                    Read about marketing email
                </Link>
            </div>
        </LearnPage>
    )
}
