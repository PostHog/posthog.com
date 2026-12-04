import React, { useEffect, useRef, useState } from 'react'
import SEO from 'components/seo'
import { CallToAction } from 'components/CallToAction'
import { IconSpinner } from '@posthog/icons'
import { useUser } from 'hooks/useUser'
import { useToast } from '../../../context/Toast'
import PostHogDisambiguation from 'components/Squeak/components/Classic/PostHogDisambiguation'
import Wizard from 'components/Wizard'
import { useWindow } from '../../../context/Window'
import { useApp } from '../../../context/App'
import { navigate } from 'gatsby'
import usePostHog from 'hooks/usePostHog'
import { consumePostHogOAuthReturnPath, peekPostHogOAuthReturnPath } from 'lib/posthogOAuth'
import { normalizeOAuthCallbackError, STRAPI_UNAVAILABLE_MESSAGE } from 'lib/strapiAuth'

// Landing page for the PostHog OAuth flow. Strapi finishes the PKCE exchange
// with oauth.posthog.com server-side, then redirects the browser here with
// `#access_token=<PostHog provider token>`. Keep the token out of the query
// string: the fragment is never sent to a server. We hand that token to
// `/api/auth/posthog/resolve`, which keys off the durable OIDC `sub` and returns
// either a session (JWT), a "needs disambiguation" state, or an error. A `link`
// intent (set when connecting from account settings) instead links the identity
// to the already-logged-in account.
export default function PostHogRedirect(): JSX.Element {
    const { appWindow } = useWindow()
    const { closeWindow, openSignIn } = useApp()
    const { loginWithProvider, linkCurrent, getJwt } = useUser()
    const { addToast } = useToast()
    const posthog = usePostHog()
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [pending, setPending] = useState<{ pendingToken: string; emailInUse: boolean } | null>(null)
    const [slow, setSlow] = useState(false)
    const [hasReturnPath, setHasReturnPath] = useState(false)
    const hasRun = useRef(false)

    // Tell the user the spinner is still working once the resolve call runs long,
    // so a slow sign-in does not read as a hang.
    useEffect(() => {
        const timer = setTimeout(() => setSlow(true), 8000)
        return () => clearTimeout(timer)
    }, [])

    useEffect(() => {
        setHasReturnPath(Boolean(peekPostHogOAuthReturnPath()))
    }, [])

    const returnToStartingPage = () => {
        const returnPath = consumePostHogOAuthReturnPath()
        if (returnPath) {
            navigate(returnPath, { replace: true })
        } else if (appWindow) {
            closeWindow(appWindow)
        } else {
            navigate('/community', { replace: true })
        }
    }

    const handleSuccess = () => {
        addToast({ title: 'Successfully signed in to PostHog.com', description: 'Welcome!' })
        returnToStartingPage()
    }

    useEffect(() => {
        if (hasRun.current) return
        hasRun.current = true

        // Strapi puts the access token in the URL fragment, which the browser never
        // sends to a server. Errors carry no secret and stay in the query string.
        const hashParams = new URLSearchParams(window.location.hash.slice(1))
        const params = new URLSearchParams(window.location.search)
        const accessToken = hashParams.get('access_token')
        const oauthError = params.get('error')
        const oauthErrorDescription = params.get('error_description')

        // Drop the provider access_token from the address bar/history right away
        // so it isn't retained in browser history.
        if (window.location.search || window.location.hash) {
            window.history.replaceState({}, '', window.location.pathname)
        }

        // Always consume any pending "connect from settings" intent up front, so a
        // flow that was abandoned mid-OAuth can't leak it into a later sign-in.
        const intent = localStorage.getItem('posthog_oauth_intent')
        localStorage.removeItem('posthog_oauth_intent')

        // The OAuth provider or Strapi callback can redirect back with an error
        // and no access_token, so sanitize server errors and emit diagnostics.
        if (oauthError) {
            const normalized = normalizeOAuthCallbackError(oauthError, oauthErrorDescription)
            posthog?.capture('squeak error', {
                source: 'connect.posthog.redirect',
                provider: 'posthog',
                oauth_error: oauthError,
                fallback: normalized.isStrapiUnavailable,
                strapi_unavailable: normalized.isStrapiUnavailable,
                error: normalized.message,
            })
            setErrorMessage(normalized.message)
            return
        }

        if (!accessToken) {
            posthog?.capture('squeak error', {
                source: 'connect.posthog.redirect',
                provider: 'posthog',
                reason: 'missing_access_token',
                fallback: true,
                strapi_unavailable: true,
                error: STRAPI_UNAVAILABLE_MESSAGE,
            })
            setErrorMessage(STRAPI_UNAVAILABLE_MESSAGE)
            return
        }

        const run = async () => {
            // Proactive link from account settings — only when actually signed in.
            // (A stale intent on a logged-out sign-in falls through to normal login.)
            if (intent === 'link' && (await getJwt())) {
                const linkRes = await linkCurrent({ accessToken })
                if ('error' in linkRes) {
                    setErrorMessage(linkRes.error || 'Could not connect PostHog.')
                    return
                }
                addToast({ title: 'PostHog login connected' })
                returnToStartingPage()
                return
            }

            const result = await loginWithProvider({ provider: 'posthog', accessToken })

            if (result && 'status' in result && result.status === 'needs_disambiguation') {
                setPending({ pendingToken: result.pendingToken, emailInUse: result.emailInUse })
                return
            }

            if (!result || 'error' in result) {
                setErrorMessage((result && 'error' in result && result.error) || STRAPI_UNAVAILABLE_MESSAGE)
                return
            }

            addToast({
                title: 'Successfully signed in to PostHog.com',
                description: 'Welcome back!',
            })
            returnToStartingPage()
        }

        run()
    }, [])

    const handleTryAgain = () => {
        if (appWindow) {
            closeWindow(appWindow)
        }
        openSignIn()
    }

    const handleReturnToPage = () => {
        addToast({
            title: "Couldn't sign you in",
            description: errorMessage || STRAPI_UNAVAILABLE_MESSAGE,
            error: true,
            duration: 6000,
        })
        returnToStartingPage()
    }

    return (
        <>
            <SEO title="Signing in" noindex />
            {errorMessage ? (
                <Wizard
                    leftNavigation={
                        hasReturnPath ? (
                            <button
                                type="button"
                                className="text-sm text-red dark:text-yellow font-semibold"
                                onClick={handleReturnToPage}
                            >
                                Back to previous page
                            </button>
                        ) : undefined
                    }
                    rightNavigation={
                        <CallToAction type="primary" size="sm" onClick={handleTryAgain}>
                            Try again
                        </CallToAction>
                    }
                >
                    <div className="bg-accent px-6 py-5 flex-1">
                        <div data-scheme="primary">
                            <h3 className="text-base font-semibold leading-tight mb-2">Couldn&apos;t sign you in</h3>
                            <p className="text-sm text-red dark:text-yellow font-semibold mb-0">{errorMessage}</p>
                        </div>
                    </div>
                </Wizard>
            ) : pending ? (
                <PostHogDisambiguation
                    pendingToken={pending.pendingToken}
                    emailInUse={pending.emailInUse}
                    onSuccess={handleSuccess}
                />
            ) : (
                <Wizard>
                    <div className="bg-accent px-6 py-5 flex-1">
                        <div data-scheme="primary" className="flex items-center gap-2">
                            <IconSpinner className="size-5 animate-spin flex-shrink-0" />
                            <p className="text-sm m-0">
                                {slow ? 'Still signing you in. This is taking longer than usual.' : 'Signing you in…'}
                            </p>
                        </div>
                    </div>
                </Wizard>
            )}
        </>
    )
}
