import CloudinaryImage from 'components/CloudinaryImage'
import { CallToAction, TrackedCTA } from 'components/CallToAction'
import { Check2 } from 'components/Icons/Icons'
import Link from 'components/Link'
import { AnimatePresence, motion } from 'framer-motion'
import React, { useState, useCallback, useEffect, useRef } from 'react'
import { NewsletterForm } from 'components/NewsletterForm'
import usePostHog from '../../hooks/usePostHog'
import { RenderInClient } from 'components/RenderInClient'
import { useApp } from '../../context/App'
import { useToast } from '../../context/Toast'
import { useWindow } from '../../context/Window'
import ScrollArea from 'components/RadixUI/ScrollArea'
import { AlertDialog } from 'components/UI/AlertDialog'
import { Button } from 'components/UI/Button'
import { Form } from 'components/UI/Form'
import type { FormSubmit } from 'components/UI/Form'
import { Note } from 'components/UI/Note'
import ApplicationField, { pairShortFields } from './ApplicationField'
import type { AshbyField } from './ApplicationField'
import { clearDraft, DRAFT_LIFETIME_DAYS, loadDraft, saveDraftAnswer } from './applicationDraft'
import type { DraftAnswers } from './applicationDraft'

const ERROR_TOAST_DURATION_MS = 10000
const GENERIC_FAILURE_MESSAGE = 'Something went wrong. Please try again.'

interface AshbySubmissionResponse {
    success: boolean
    errors?: Array<{ message?: string }>
    results?: {
        formMessages?: {
            blocked?: boolean
            blockMessageForCandidateHtml?: string
        }
    }
}

// A failure we expect: the message is safe to show to the candidate, and `reason` is safe to capture.
// Anything else is a bug or a network failure, and the candidate must not see its raw message.
class ApplicationError extends Error {
    reason: string

    constructor(reason: string, message: string) {
        super(message)
        this.reason = reason
    }
}

const ApplicationForm = ({
    onSubmit,
    info,
    id,
    isInExcludedCountry,
}: {
    onSubmit: () => void
    info: any
    id: string
    isInExcludedCountry?: boolean
}) => {
    const { setConfetti } = useApp()
    const posthog = usePostHog()
    const { addToast } = useToast()
    const [confirming, setConfirming] = useState(false)
    const [answers, setAnswers] = useState<Parameters<FormSubmit>[0]>({})
    const [draft, setDraft] = useState<DraftAnswers | null>(null)
    const [hasDraft, setHasDraft] = useState(false)
    const [formVersion, setFormVersion] = useState(0)
    const formRef = useRef<HTMLFormElement>(null)
    const fields: AshbyField[] =
        info?.applicationFormDefinition?.sections?.flatMap(({ fields }: { fields: AshbyField[] }) => fields) ?? []

    const resetFormTo = (nextDraft: DraftAnswers | null) => {
        setDraft(nextDraft)
        setHasDraft(!!nextDraft)
        setFormVersion((version) => version + 1)
    }

    useEffect(() => {
        const savedDraft = loadDraft(id)
        if (savedDraft) resetFormTo(savedDraft)
    }, [id])

    const saveAnswer = (path: string, answer: string) => {
        setHasDraft(saveDraftAnswer(id, path, answer))
    }

    const discardDraft = () => {
        clearDraft(id)
        resetFormTo(null)
    }

    const preventEnterSubmit = (e: React.KeyboardEvent<HTMLFormElement>) => {
        if (e.key === 'Enter' && e.target instanceof HTMLInputElement && e.target.type !== 'file') {
            e.preventDefault()
        }
    }

    const confirmSubmit: FormSubmit = (values) => {
        setAnswers(values)
        setConfirming(true)
    }

    const submitApplication = async () => {
        try {
            const form = new FormData()

            for (const { field } of fields) {
                const { path, title, type } = field
                if (type.toLowerCase() === 'file') {
                    const file = new FormData(formRef.current as HTMLFormElement).get(path)
                    form.append(title, file as File)
                    form.append(path, title)
                } else if (answers[path] != null) {
                    form.append(path, answers[path])
                }
            }

            form.append('jobPostingId', id)

            const res = await fetch('/api/apply', {
                method: 'POST',
                body: form,
            })

            if (!res.ok) {
                if (res.status === 413) {
                    throw new ApplicationError(
                        'file_too_large',
                        'Your resume is a little too impressive to upload. Please reduce the file size and try again.'
                    )
                }
                const { ashbyStatus } = await res.json().catch(() => ({}))
                const ashbyRejectedSubmission = ashbyStatus >= 400 && ashbyStatus < 500
                if (ashbyRejectedSubmission) {
                    throw new ApplicationError(
                        `ashby_${ashbyStatus}`,
                        'Please reach out to careers@posthog.com for help.'
                    )
                }
                throw new ApplicationError(
                    ashbyStatus ? `ashby_${ashbyStatus}` : `http_${res.status}`,
                    GENERIC_FAILURE_MESSAGE
                )
            }

            const submission: AshbySubmissionResponse = await res.json()
            const { blocked, blockMessageForCandidateHtml } = submission.results?.formMessages || {}

            if (blocked) {
                if (blockMessageForCandidateHtml) {
                    throw new ApplicationError(
                        'blocked_by_limit',
                        'You reached one of our application limits. Please wait before you apply again.'
                    )
                }
                throw new ApplicationError('blocked', GENERIC_FAILURE_MESSAGE)
            }

            if (!submission.success) {
                const message = submission.errors
                    ?.map((error) => error.message)
                    .filter(Boolean)
                    .join(' ')
                throw new ApplicationError('rejected', message || GENERIC_FAILURE_MESSAGE)
            }

            posthog?.capture('job application submitted', { jobPostingId: id })
            clearDraft(id)
            onSubmit()
            setConfetti(true)
        } catch (err) {
            const expected = err instanceof ApplicationError
            // A raw browser message ("Failed to fetch") means nothing to a candidate, so only show our own.
            addToast({
                title: 'Application not submitted',
                description: expected ? err.message : 'Please try again, or email us at careers@posthog.com.',
                error: true,
                duration: ERROR_TOAST_DURATION_MS,
            })
            // Ashby error text can quote what the candidate typed, so capture the reason and not the message.
            posthog?.capture('job application failed', {
                jobPostingId: id,
                reason: expected ? err.reason : 'unexpected_error',
            })
            if (!expected) {
                posthog?.captureException?.(err)
            }
        }
    }
    return (
        <>
            <h4 className="!text-lg mb-0">(Now for the fun part...)</h4>
            <p>Just fill out this painless form and we'll get back to you within a few days. Thanks in advance!</p>
            {isInExcludedCountry && (
                <Note color="warning" title="Heads up!" className="mb-6">
                    It looks like you're applying from a country we don't hire in (yet!). You can learn more about where
                    we hire in our{' '}
                    <Link to="/handbook/people/hiring-process" state={{ newWindow: true }}>
                        handbook
                    </Link>
                    .
                </Note>
            )}
            <Form
                key={formVersion}
                ref={formRef}
                validationMode="onBlur"
                onFormSubmit={confirmSubmit}
                onKeyDown={preventEnterSubmit}
                className="gap-6 rounded-md border border-primary p-5 @container"
            >
                {pairShortFields(fields).map((row) => (
                    <div
                        key={row[0].field.path}
                        className={`grid gap-x-4 gap-y-6 ${row.length > 1 ? '@md:grid-cols-2' : ''}`}
                    >
                        {row.map((props) => (
                            <ApplicationField
                                key={props.field.path}
                                {...props}
                                draftAnswer={draft?.[props.field.path]}
                                onAnswer={(answer) => saveAnswer(props.field.path, answer)}
                            />
                        ))}
                    </div>
                ))}
                <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                        <Form.Submit>Submit</Form.Submit>
                        {hasDraft && (
                            <Button
                                appearance="flat"
                                confirm={{
                                    title: 'Clear your draft?',
                                    description: 'This deletes your answers for this role.',
                                    confirmLabel: 'Clear draft',
                                }}
                                onClick={discardDraft}
                            >
                                Clear draft
                            </Button>
                        )}
                    </div>
                    {hasDraft && (
                        <p className="m-0 text-13 text-secondary">
                            Everything but your resume is saved in this browser for {DRAFT_LIFETIME_DAYS} days.
                        </p>
                    )}
                </div>
            </Form>
            <AlertDialog
                open={confirming}
                onOpenChange={setConfirming}
                title="Submit your application?"
                description="You cannot edit your answers after you submit. Check them before you continue."
                cancelLabel="Keep editing"
                confirmLabel="Submit application"
                onConfirm={submitApplication}
            />
        </>
    )
}

const code = process.env.GATSBY_SHOPIFY_STICKER_CODE
if (!code) {
    throw new Error('GATSBY_SHOPIFY_STICKER_CODE is not set')
}

const ApplicationSuccess = ({ isInUnitedStates }: { isInUnitedStates?: boolean }) => {
    const { setWindowTitle } = useApp()
    const { appWindow } = useWindow()
    const posthog = usePostHog()
    const [copyTooltip, setCopyTooltip] = useState(false)
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        if (appWindow) {
            setWindowTitle(appWindow, 'Application received!')
        }
    }, [])

    const handleCopy = () => {
        navigator.clipboard.writeText(code)
        setCopyTooltip(true)
        setCopied(true)
        setTimeout(() => {
            setCopyTooltip(false)
        }, 1000)
        setTimeout(() => {
            setCopied(false)
        }, 3000)
    }

    return (
        <>
            <ScrollArea className="bg-primary">
                <div data-scheme="secondary" className="w-full text-primary rounded-md relative max-h-[80vh]">
                    <div className="px-8 text-center">
                        <CloudinaryImage
                            className=""
                            objectFit="contain"
                            placeholder="blurred"
                            width={296}
                            src="https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/src/components/Job/images/newsletter-signup.png"
                        />
                    </div>
                    <div className="bg-blue/10 py-8 px-6 md:px-12 mb-8">
                        <div className="flex items-center space-x-2">
                            <svg
                                width="36"
                                height="36"
                                viewBox="0 0 36 36"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <rect width="36" height="36" rx="18" fill="#1D4AFF" fillOpacity="0.2" />
                                <path
                                    fillRule="evenodd"
                                    clipRule="evenodd"
                                    d="M11.3827 16.8177L15.3008 20.7359L24.6072 11.4295C25.1799 10.8568 26.1144 10.8568 26.6871 11.4295L27.5705 12.3129C28.1432 12.8856 28.1432 13.8201 27.5705 14.3928L16.4268 25.5365C15.8567 26.1066 14.9302 26.1101 14.3557 25.5453L8.43956 19.7282C8.14305 19.4378 7.99569 19.0787 8.0001 18.6639C8.00451 18.2492 8.15982 17.8935 8.46163 17.6094L9.3335 16.7887C9.9124 16.2442 10.8204 16.2574 11.3826 16.8196L11.3827 16.8177Z"
                                    fill="#1D4AFF"
                                />
                            </svg>
                            <h2 className="text-blue m-0 text-2xl">Application received!</h2>
                        </div>
                        <p className="text-base mt-2 mb-0">
                            Our mailhog has delivered your information to the hiring manager.{' '}
                            <strong>You can expect to get a response within a few days.</strong>
                        </p>
                    </div>

                    {isInUnitedStates && (
                        <div className="px-6 md:px-12 mb-8">
                            <CloudinaryImage
                                src="https://res.cloudinary.com/dmukukwp6/image/upload/posthog_sticker_f57f258a6d.png"
                                width={140}
                                className="float-right ml-4 -mt-2 rotate-3"
                            />

                            <h3 className="m-0 text-base">Here's a laptop sticker, on us!</h3>
                            <p className="m-0 mb-3 text-sm">
                                This code is our token of appreciation for taking the time to apply. (Available for
                                shipping to addresses in the United States only.)
                            </p>
                            <div className="rounded-md bg-tan dark:bg-accent-dark border border-primary  py-2 px-3 flex justify-between items-center mb-4 md:max-w-[210px] w-full">
                                <p className="font-semibold font-code m-0">{code}</p>
                                <button
                                    disabled={copied}
                                    className={`${
                                        copied ? '' : 'active:top-[0.5px] active:scale-[.90]'
                                    } relative outline-none`}
                                    onClick={handleCopy}
                                >
                                    <AnimatePresence>
                                        {copyTooltip && (
                                            <motion.div
                                                className="left-1/2"
                                                initial={{
                                                    position: 'absolute',
                                                    translateY: '-50%',
                                                    translateX: '-50%',
                                                    opacity: 0,
                                                }}
                                                animate={{ translateY: '-150%', opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                            >
                                                <span className="text-sm bg-primary rounded-md py-1 px-2 text-white">
                                                    Copied!
                                                </span>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                    {copied ? (
                                        <Check2 className="w-[18px] h-[18px] text-green" />
                                    ) : (
                                        <svg
                                            width="18"
                                            height="18"
                                            viewBox="0 0 18 18"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                d="M3.07961 5.84348H5.18261V2.41948C5.18261 1.83948 5.41861 1.31348 5.80061 0.932477C5.99554 0.736517 6.22723 0.580966 6.4824 0.474744C6.73758 0.368522 7.01121 0.313719 7.28761 0.313477H14.9216C15.5016 0.313477 16.0276 0.550477 16.4086 0.932477C16.6044 1.12749 16.7598 1.35922 16.8658 1.61439C16.9719 1.86956 17.0265 2.14315 17.0266 2.41948V10.0525C17.0266 10.329 16.972 10.6028 16.866 10.8581C16.7599 11.1135 16.6045 11.3453 16.4086 11.5405C16.2136 11.7363 15.9819 11.8916 15.7267 11.9977C15.4715 12.1037 15.1979 12.1584 14.9216 12.1585H12.8186V15.5825C12.8186 16.1625 12.5826 16.6885 12.2006 17.0695C12.0056 17.2653 11.7739 17.4206 11.5187 17.5267C11.2635 17.6327 10.9899 17.6874 10.7136 17.6875H3.07961C2.49961 17.6875 1.97361 17.4515 1.59261 17.0695C1.39683 16.8745 1.24146 16.6427 1.13542 16.3876C1.02937 16.1324 0.97472 15.8588 0.974609 15.5825V7.94848C0.974609 7.36848 1.21061 6.84248 1.59261 6.46148C1.78762 6.2657 2.01935 6.11033 2.27452 6.00428C2.52969 5.89823 2.80328 5.84359 3.07961 5.84348ZM6.35961 5.84348H10.7136C11.2936 5.84348 11.8196 6.07948 12.2006 6.46148C12.3964 6.65649 12.5518 6.88822 12.6578 7.14339C12.7639 7.39856 12.8185 7.67215 12.8186 7.94848V10.9815H14.9216C15.0434 10.9813 15.1639 10.9571 15.2763 10.9103C15.3887 10.8634 15.4908 10.7949 15.5766 10.7085C15.6631 10.6227 15.7319 10.5207 15.7789 10.4083C15.8259 10.2959 15.8503 10.1753 15.8506 10.0535V2.41848C15.8505 2.29646 15.8262 2.17569 15.7792 2.0631C15.7321 1.95052 15.6633 1.84835 15.5766 1.76248C15.4907 1.67614 15.3887 1.60759 15.2763 1.56074C15.1639 1.5139 15.0434 1.48968 14.9216 1.48948H7.28761C7.16583 1.48957 7.04527 1.51374 6.93286 1.56059C6.82045 1.60744 6.71841 1.67605 6.63261 1.76248C6.54616 1.84846 6.47754 1.95068 6.43069 2.06325C6.38384 2.17582 6.35968 2.29654 6.35961 2.41848V5.84248V5.84348ZM5.77361 7.01948H3.07761C2.95576 7.0197 2.83515 7.04403 2.72274 7.09105C2.61033 7.13808 2.50833 7.20687 2.42261 7.29348C2.33627 7.37934 2.26772 7.48139 2.22088 7.59379C2.17403 7.70618 2.14981 7.82671 2.14961 7.94848V15.5825C2.14961 15.8365 2.25361 16.0695 2.42261 16.2375C2.59161 16.4065 2.82361 16.5115 3.07761 16.5115H10.7116C10.8336 16.5114 10.9544 16.4871 11.067 16.4401C11.1796 16.3931 11.2818 16.3242 11.3676 16.2375C11.4539 16.1516 11.5225 16.0496 11.5693 15.9372C11.6162 15.8248 11.6404 15.7042 11.6406 15.5825V7.94848C11.6405 7.8267 11.6163 7.70616 11.5694 7.59376C11.5226 7.48135 11.454 7.37931 11.3676 7.29348C11.2817 7.20684 11.1795 7.13804 11.067 7.09101C10.9544 7.04399 10.8336 7.01968 10.7116 7.01948H5.77161H5.77361Z"
                                                fill="#F54E00"
                                            />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            <CallToAction
                                to={`/merch?product=posthog-sticker&coupon=${code}`}
                                size="sm"
                                className="!w-full"
                                state={{ newWindow: true }}
                            >
                                <span>Open merch store</span>
                            </CallToAction>
                        </div>
                    )}

                    <div className={`mx-6 md:mx-12 pb-2  ${!isInUnitedStates ? '' : 'border-t border-primary pt-6'}`}>
                        <h4 className="mb-0">More cool tech jobs</h4>
                        <p className="text-sm mb-4">
                            While you're waiting to hear back, you might also be interested in exploring our{' '}
                            <Link
                                to="/cool-tech-jobs"
                                state={{ newWindow: true }}
                                className="text-red dark:text-yellow font-semibold"
                            >
                                cool tech job board
                            </Link>{' '}
                            – it's where we highlight other companies with similar vibes to PostHog.
                        </p>

                        <CallToAction to="/cool-tech-jobs" size="sm" className="" state={{ newWindow: true }}>
                            <span>Browse cool tech jobs</span>
                        </CallToAction>
                    </div>

                    <div className="mx-6 md:mx-12 py-2 ">
                        <NewsletterForm className="!py-0 !pt-6" />
                    </div>

                    <div className="mx-6 md:mx-12 py-2 ">
                        <h4 className="mb-0">Install PostHog on a side project</h4>
                        <p className="text-[15px] mb-3">
                            Feel free to give PostHog a whirl - we'd love to hear your feedback!
                        </p>
                        <RenderInClient
                            placeholder={
                                <TrackedCTA
                                    className="mt-auto"
                                    to={`https://us.posthog.com/signup`}
                                    size="sm"
                                    event={{ name: `clicked Continue`, type: 'cloud' }}
                                >
                                    Get started - free
                                </TrackedCTA>
                            }
                            render={() => (
                                <TrackedCTA
                                    className="mt-auto"
                                    to={`https://${
                                        posthog?.isFeatureEnabled && posthog?.isFeatureEnabled('direct-to-eu-cloud')
                                            ? 'eu'
                                            : 'us'
                                    }.posthog.com/signup`}
                                    event={{ name: `clicked Continue`, type: 'cloud' }}
                                >
                                    Get started - free
                                </TrackedCTA>
                            )}
                        />
                    </div>
                </div>
            </ScrollArea>
        </>
    )
}

export default function Apply({ id, info }: { id: string; info: any }) {
    const posthog = usePostHog()
    const { addWindow } = useApp()
    const [submitted, setSubmitted] = useState(false)
    const [isInExcludedCountry, setIsInExcludedCountry] = useState()
    const [isInUnitedStates, setIsInUnitedStates] = useState()

    const handleSubmit = useCallback(() => {
        setSubmitted(true)
        addWindow(
            <ApplicationSuccess
                key="application-success"
                location={{ pathname: 'application-success' }}
                newWindow
                isInUnitedStates={isInUnitedStates}
            />
        )
    }, [isInUnitedStates])

    useEffect(() => {
        posthog?.onFeatureFlags?.(() => {
            setIsInExcludedCountry(posthog?.isFeatureEnabled?.('is-in-excluded-hiring-country'))
            setIsInUnitedStates(posthog?.isFeatureEnabled?.('are-you-in-the-us'))
        })
    }, [posthog])

    // preview confirmation window
    // useEffect(() => {
    //     addWindow(
    //         <ApplicationSuccess key="application-success" location={{ pathname: 'application-success' }} newWindow />
    //     )
    // }, [])

    return submitted ? (
        <>
            <h3>Thanks for your interest in joining PostHog!</h3>
            <p>We will review your application as soon as possible and get back to you.</p>
        </>
    ) : (
        <ApplicationForm info={info} id={id} onSubmit={handleSubmit} isInExcludedCountry={isInExcludedCountry} />
    )
}
