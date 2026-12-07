import React from 'react'
import WizardCTA from 'components/WizardCTA'

const EU_SIGNUP_URL = 'https://eu.posthog.com/signup'
const DEFAULT_TITLE = 'Need your data hosted in the EU?'
const DEFAULT_SUBTITLE =
    'Create your account on PostHog Cloud EU, then run the wizard to install. It uses the region you log in with.'
const DEFAULT_CTA_LABEL = 'Try PostHog Cloud EU for free'

/**
 * EU hosting banner for prose, rendered by the global `<GDPRForm />` MDX shortcode (the name is
 * historical: it has never been a form).
 *
 * It is [`WizardCTA`](../WizardCTA) with EU copy and a signup button, so it keeps the same look as
 * the other install banners. The signup button comes first on purpose: the wizard takes its region
 * from the account you log in with, so a reader who wants EU hosting has to create the account on
 * eu.posthog.com before running the command.
 *
 * Every prop is optional, so a post can retarget the copy inline:
 *
 * <GDPRForm title="Want cookieless analytics hosted in the EU?" />
 */
export const GDPRForm = ({
    title = DEFAULT_TITLE,
    subtitle = DEFAULT_SUBTITLE,
    ctaLabel = DEFAULT_CTA_LABEL,
    className = '',
}: {
    title?: string
    subtitle?: string
    /** Label for the signup button. It always links to EU signup. */
    ctaLabel?: string
    className?: string
}): JSX.Element => (
    <WizardCTA title={title} subtitle={subtitle} ctaLabel={ctaLabel} ctaTo={EU_SIGNUP_URL} className={className} />
)
