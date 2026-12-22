import React, { useState } from 'react'
import { IconCheckCircle, IconLetter, IconPlay, IconWarning } from '@posthog/icons'
import OSButton from 'components/OSButton'
import { useId } from 'components/UI/utils'
import Figure from './Figure'
import { SectionIntro } from './LivePlaygroundPage'

/**
 * The Workflows playground: three short exercises about one missing booking confirmation.
 * The first two run every choice in two situations at once, because the lesson is that only one choice works in both.
 * `TimeoutExercise` also sits in the "Retries and delivery" chapter and on the Workflows hub.
 */

interface Email {
    /** The idempotency key it was sent with. */
    key: string
    /** Which stay it confirms, when there's more than one. */
    stay?: string
}

interface Outcome {
    /** The emails that Edgar gets. */
    emails: Email[]
    /** Shown in place of an email that Edgar should get and doesn't. */
    missing?: string
    isGood: boolean
    text: string
}

interface Choice {
    id: string
    label: string
    /** One outcome per situation, in the order of the exercise's `situations`. */
    outcomes: [Outcome, Outcome]
}

const B17 = 'booking-confirmation-B17'

const captureChoice = (exercise: string, choice: string): void => {
    window.posthog?.capture('learn_playground_interaction', { action: 'email_choice', exercise, choice })
}

const TIMEOUT_CHOICES: Choice[] = [
    {
        id: 'nothing',
        label: 'Do nothing',
        outcomes: [
            { emails: [], missing: 'No email arrives.', isGood: false, text: 'Edgar never gets his confirmation.' },
            { emails: [{ key: B17 }], isGood: true, text: 'Edgar gets his confirmation.' },
        ],
    },
    {
        id: 'new-key',
        label: 'Send it again with a new key',
        outcomes: [
            { emails: [{ key: `${B17}-retry` }], isGood: true, text: 'Edgar gets his confirmation.' },
            {
                emails: [{ key: B17 }, { key: `${B17}-retry` }],
                isGood: false,
                text: 'PostHog has never seen the new key, so it sends a second confirmation.',
            },
        ],
    },
    {
        id: 'same-key',
        label: 'Send it again with the same key',
        outcomes: [
            { emails: [{ key: B17 }], isGood: true, text: 'Edgar gets his confirmation.' },
            {
                emails: [{ key: B17 }],
                isGood: true,
                text: 'PostHog already has an email with this key, so it sends nothing new.',
            },
        ],
    },
]

const KEY_CHOICES: Choice[] = [
    {
        id: 'time',
        label: 'The time of the request',
        outcomes: [
            {
                emails: [{ key: 'booking-confirmation-18:04:11' }, { key: 'booking-confirmation-18:04:26' }],
                isGood: false,
                text: 'The retry has a later time, so it looks like a different email. Edgar gets both.',
            },
            {
                emails: [
                    { key: 'booking-confirmation-18:04:11', stay: 'First stay' },
                    { key: 'booking-confirmation-09:30:52', stay: 'Second stay' },
                ],
                isGood: true,
                text: 'Each booking gets its own confirmation.',
            },
        ],
    },
    {
        id: 'account',
        label: "Edgar's account ID",
        outcomes: [
            {
                emails: [{ key: 'booking-confirmation-user_812' }],
                isGood: true,
                text: 'PostHog knows the key and sends nothing new.',
            },
            {
                emails: [{ key: 'booking-confirmation-user_812', stay: 'First stay' }],
                missing: 'No email for the second stay.',
                isGood: false,
                text: 'PostHog knows this key from yesterday, but the request is different, so it returns a 422 error.',
            },
        ],
    },
    {
        id: 'booking',
        label: 'The booking ID',
        outcomes: [
            { emails: [{ key: B17 }], isGood: true, text: 'PostHog knows the key and sends nothing new.' },
            {
                emails: [
                    { key: B17, stay: 'First stay' },
                    { key: 'booking-confirmation-B18', stay: 'Second stay' },
                ],
                isGood: true,
                text: 'Each booking gets its own confirmation.',
            },
        ],
    },
]

const CARD = 'rounded border border-primary bg-primary'

/** What happened, with an icon and words, so the color isn't the only sign. */
function Result({
    isGood,
    verdicts = ['Works.', "Doesn't work."],
    children,
}: {
    isGood: boolean
    verdicts?: [good: string, bad: string]
    children: React.ReactNode
}): JSX.Element {
    const Icon = isGood ? IconCheckCircle : IconWarning
    return (
        <p className="m-0 flex items-start gap-2 text-sm leading-relaxed">
            <Icon className={`mt-0.5 size-5 shrink-0 ${isGood ? 'text-green' : 'text-red'}`} aria-hidden="true" />
            <span>
                <strong>{verdicts[isGood ? 0 : 1]}</strong> {children}
            </span>
        </p>
    )
}

function ChoiceButton({
    isPressed,
    onClick,
    children,
}: {
    isPressed: boolean
    onClick: () => void
    children: React.ReactNode
}): JSX.Element {
    return (
        <button
            type="button"
            aria-pressed={isPressed}
            onClick={onClick}
            className={`rounded border px-3 py-2 text-left text-sm font-semibold leading-snug text-primary hover:border-orange focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange ${
                isPressed ? 'border-orange bg-orange/10' : 'border-primary bg-primary'
            }`}
        >
            {children}
        </button>
    )
}

/** Runs one choice in both situations, side by side. */
function TwoSituations({
    exercise,
    label,
    situations,
    choices,
    conclusion,
}: {
    /** Names the exercise in Learn tracking. */
    exercise: string
    label: string
    situations: [string, string]
    choices: Choice[]
    /** Shown once the reader finds the choice that works in both situations. */
    conclusion: string
}): JSX.Element {
    const [choiceId, setChoiceId] = useState<string>()
    const labelId = useId()
    const choice = choices.find(({ id }) => id === choiceId)
    return (
        <div className="@container">
            <p id={labelId} className="m-0 mb-2 font-semibold">
                {label}
            </p>
            <div role="group" aria-labelledby={labelId} className="grid gap-2 @xl:grid-cols-3">
                {choices.map(({ id, label: choiceLabel }) => (
                    <ChoiceButton
                        key={id}
                        isPressed={id === choiceId}
                        onClick={() => {
                            setChoiceId(id)
                            captureChoice(exercise, id)
                        }}
                    >
                        {choiceLabel}
                    </ChoiceButton>
                ))}
            </div>
            <div aria-live="polite" className="mt-4 grid gap-3 @xl:grid-cols-2">
                {situations.map((situation, index) => {
                    const outcome = choice?.outcomes[index]
                    return (
                        <div key={situation} className={`${CARD} flex flex-col gap-3 p-3`}>
                            <h3 className="m-0 text-sm font-bold">{situation}</h3>
                            {outcome ? (
                                <>
                                    <Emails emails={outcome.emails} missing={outcome.missing} />
                                    <Result isGood={outcome.isGood}>{outcome.text}</Result>
                                </>
                            ) : (
                                <p className="m-0 text-sm text-secondary">Pick one to see what Edgar gets.</p>
                            )}
                        </div>
                    )
                })}
                {choice?.outcomes.every(({ isGood }) => isGood) && (
                    <p className="m-0 leading-relaxed @xl:col-span-2">{conclusion}</p>
                )}
            </div>
        </div>
    )
}

function Emails({ emails, missing }: Pick<Outcome, 'emails' | 'missing'>): JSX.Element {
    return (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {emails.map(({ key, stay }) => (
                <li
                    key={key}
                    className="m-0 flex items-start gap-3 rounded border border-primary bg-accent p-3 dark:bg-accent-dark"
                >
                    <IconLetter className="mt-0.5 size-5 shrink-0 text-secondary" aria-hidden="true" />
                    <div className="min-w-0 text-sm">
                        <div className="font-semibold">Your stay is confirmed</div>
                        {stay && <div>{stay}</div>}
                        <div className="break-all font-code text-xs text-secondary">{key}</div>
                    </div>
                </li>
            ))}
            {missing && (
                <li className="m-0 rounded border border-dashed border-primary p-3 text-sm text-secondary">
                    {missing}
                </li>
            )}
        </ul>
    )
}

export function TimeoutExercise(): JSX.Element {
    return (
        <Figure>
            <TwoSituations
                exercise="timeout"
                label="What should Twig's engineers do?"
                situations={['If PostHog never got the request', 'If only the answer got lost']}
                choices={TIMEOUT_CHOICES}
                conclusion="Either way, Edgar gets one confirmation, and nobody has to find out what happened to the first request."
            />
        </Figure>
    )
}

const REPLIES = [
    { id: 'spam', label: 'Ask about the spam folder' },
    { id: 'address', label: 'Ask if the address is right' },
    { id: 'resend', label: 'Send another copy to the same address' },
] as const

type Reply = (typeof REPLIES)[number]['id']

const GUESTS: {
    name: string
    status: string
    clue: React.ReactNode
    replies: Record<Reply, { isGood: boolean; text: string }>
}[] = [
    {
        name: 'Edgar',
        status: 'delivered',
        clue: 'He says the address on his booking is right.',
        replies: {
            spam: { isGood: true, text: 'It was there. His mail server accepted the email and put it in spam.' },
            address: {
                isGood: false,
                text: "He's already checked it, and a mail server accepted the email. Look for it in his mailbox first.",
            },
            resend: {
                isGood: false,
                text: 'The first copy arrived, and a second one would probably land in the same folder.',
            },
        },
    },
    {
        name: 'Another guest',
        status: 'bounced',
        clue: (
            <>
                The reason is <code>hard</code>, which means that the failure is permanent.
            </>
        ),
        replies: {
            spam: { isGood: false, text: "Their mail server refused the email, so it isn't in any folder." },
            address: {
                isGood: true,
                text: 'It had a typo. Twig sends the confirmation to the right address. It needs a new key, because PostHog refuses the old one when the address is different.',
            },
            resend: { isGood: false, text: 'After a hard bounce, PostHog no longer sends to that address.' },
        },
    },
]

function StatusExercise(): JSX.Element {
    const [replies, setReplies] = useState<Record<string, Reply>>({})
    return (
        <div className="@container">
            <div className="grid gap-3 @xl:grid-cols-2">
                {GUESTS.map(({ name, status, clue, replies: outcomes }) => {
                    const reply = replies[name]
                    return (
                        <div key={name} className={`${CARD} flex flex-col gap-3 p-3`}>
                            <h3 className="m-0 flex items-center justify-between gap-2 text-sm font-bold">
                                {name}
                                <span className="rounded border border-primary bg-accent px-1.5 py-0.5 font-code text-xs font-normal dark:bg-accent-dark">
                                    {status}
                                </span>
                            </h3>
                            <p className="m-0 text-sm">{clue}</p>
                            <div role="group" aria-label={`What to do for ${name}`} className="grid gap-2">
                                {REPLIES.map(({ id, label }) => (
                                    <ChoiceButton
                                        key={id}
                                        isPressed={id === reply}
                                        onClick={() => {
                                            setReplies({ ...replies, [name]: id })
                                            captureChoice(`status_${status}`, id)
                                        }}
                                    >
                                        {label}
                                    </ChoiceButton>
                                ))}
                            </div>
                            <div aria-live="polite">
                                {reply && (
                                    <Result
                                        isGood={outcomes[reply].isGood}
                                        verdicts={['That helps.', "That won't help."]}
                                    >
                                        {outcomes[reply].text}
                                    </Result>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default function EmailPlayground(): JSX.Element {
    return (
        <div className="not-prose min-w-0">
            <div className="mb-3 flex items-center gap-3">
                <IconPlay className="size-6 shrink-0 text-orange" />
                <h1 className="m-0 text-2xl font-bold">Find a missing email</h1>
            </div>
            <p className="m-0 leading-relaxed">
                Edgar booked a stay on Twig, our example vacation rental site, and his confirmation never showed up. Try
                each choice and see what happens. No real email gets sent.
            </p>

            <SectionIntro title="The request timed out">
                Twig asked PostHog to send Edgar's confirmation, and no answer came back. PostHog may or may not have
                the request. Twig used <code>{B17}</code> as the key for this email, so PostHog can recognize it if the
                same request comes in again.
            </SectionIntro>
            <TimeoutExercise />

            <SectionIntro title="Choose the key">
                A retry is only safe if it has the same key as the first request. A different email needs a different
                key.
            </SectionIntro>
            <Figure>
                <TwoSituations
                    exercise="key"
                    label="What should Twig build the key from?"
                    situations={['When Twig sends the same email again', 'When Edgar books another stay the next day']}
                    choices={KEY_CHOICES}
                    conclusion="Use the ID of the record that caused the email, like receipt-482 for order 482."
                />
            </Figure>

            <SectionIntro title="Read the status">
                Two guests write in because they can't find their confirmation. Twig's engineers look up both emails in
                the Transactional Log. What should they do for each guest?
            </SectionIntro>
            <Figure>
                <StatusExercise />
            </Figure>

            <SectionIntro title="Now send a real one">
                Send an email to your own inbox with PostHog, then run the same request again and check that only one
                arrives. You don't need a domain for this.
            </SectionIntro>
            <div className="flex flex-wrap gap-3">
                <OSButton asLink to="/docs/workflows/tutorials/first-transactional-email" variant="primary" size="md">
                    Send your first email
                </OSButton>
                <OSButton asLink to="/learn/workflows/pocket-guide/reminders" variant="secondary" size="md">
                    Read about marketing email
                </OSButton>
            </div>
        </div>
    )
}
