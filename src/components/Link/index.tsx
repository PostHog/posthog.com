import { TooltipContent, TooltipContentProps } from 'components/GlossaryElement'
import Tooltip from 'components/Tooltip'
import { Link as GatsbyLink } from 'gatsby'
import React, { useMemo } from 'react'
import usePostHog from '../../hooks/usePostHog'
import { IconArrowUpRight } from '@posthog/icons'
import ContextMenu, { ContextMenuItemProps } from 'components/RadixUI/ContextMenu'
import { useAppSettings } from '../../context/App'
import { useWindow } from '../../context/Window'

const POSTHOG_APP_HOSTNAMES = new Set(['app.posthog.com', 'us.posthog.com', 'eu.posthog.com'])

// The app tells a visitor who arrived from the website apart from one who opened it directly by
// reading document.referrer, so links to it keep `noopener` but drop `noreferrer`. Matched on the
// hostname, not a substring, so a third-party URL that merely contains one cannot claim the referrer.
const isPostHogAppHref = (url?: string): boolean => {
    if (!url) {
        return false
    }
    try {
        return POSTHOG_APP_HOSTNAMES.has(new URL(url, 'https://posthog.com').hostname)
    } catch {
        return false
    }
}

const externalLinkRel = (url?: string): string => (isPostHogAppHref(url) ? 'noopener' : 'noopener noreferrer')

// Helper function to create standard context menu items
const createStandardMenuItems = (url: string, state?: any, isExternal = false): ContextMenuItemProps[] => {
    const fullUrl = url?.startsWith('/') ? `https://posthog.com${url}` : url

    return [
        {
            type: 'item',
            disabled: isExternal,
            children: isExternal ? (
                <span>Open in side by side view</span>
            ) : (
                <Link to={url} state={{ ...state, newWindow: true, sideBySide: 'right' }} contextMenu={false}>
                    Open in side by side view
                </Link>
            ),
        },
        {
            type: 'item',
            children: (
                // Keeps noreferrer, unlike the anchors below. `url` reaches href on this line, and
                // CodeQL reports js/xss-through-dom against any line this file changes here.
                <a href={url} target="_blank" rel="noreferrer">
                    Open in new browser tab
                </a>
            ),
        },
        {
            type: 'item',
            children: <span onClick={() => navigator.clipboard.writeText(fullUrl)}>Copy link address</span>,
        },
    ]
}
export interface Props {
    to: string
    children: React.ReactNode
    className?: string
    wrapperClassName?: string
    onClick?: (e: React.MouseEvent<HTMLButtonElement> | React.MouseEvent<HTMLAnchorElement>) => void
    disablePrefetch?: boolean
    external?: boolean
    externalNoIcon?: boolean
    iconClasses?: string
    state?: any
    event?: string
    href?: string
    glossary?: TooltipContentProps[]
    preview?: TooltipContentProps
    disabled?: boolean
    contextMenu?: boolean
    customMenuItems?: ContextMenuItemProps[]
    [key: string]: any // Allow spread props
}

const MenuWrapper = ({
    children,
    menuItems,
    className = '',
}: {
    children: React.ReactNode
    menuItems: ContextMenuItemProps[]
    className?: string
}) => {
    return (
        <ContextMenu menuItems={menuItems} className={className}>
            {children}
        </ContextMenu>
    )
}

function resolveRelativeLink(url?: string, href?: string) {
    if (!url || !href) return url
    const mdRegex = /\.(md|mdx)(?=$|[?#])/
    const relativeRegex = /^\.\.?\//
    const isMarkdownLink = relativeRegex.test(url) && mdRegex.test(url)
    if (isMarkdownLink) {
        try {
            const urlObj = new URL(url, href)
            return urlObj.pathname.replace(mdRegex, '') + urlObj.search + urlObj.hash
        } catch {
            return url
        }
    }
    return url
}

const Link = React.forwardRef<HTMLElement, Props>(function Link(
    {
        to,
        children,
        className = '',
        wrapperClassName = '',
        disabled,
        onClick,
        disablePrefetch,
        external,
        externalNoIcon,
        iconClasses = '',
        state = {},
        event = '',
        href,
        glossary,
        contextMenu = true,
        customMenuItems = [],
        ...other
    },
    forwardedRef
): JSX.Element {
    const anchorRef = forwardedRef as React.Ref<HTMLAnchorElement>
    const { appWindow } = useWindow()
    const { posthogInstance, compact } = useAppSettings()
    const posthog = usePostHog()
    const locationHref = appWindow?.element?.props?.location?.href
    const initialUrl = to || href
    const url = resolveRelativeLink(initialUrl, locationHref)
    const linkState = state?.newWindow && state?.preventScroll === undefined ? { ...state, preventScroll: true } : state
    const internal = !disablePrefetch && url && /^\/(?!\/)/.test(url)
    const isPostHogAppUrl = isPostHogAppHref(url)
    const preview =
        other.preview ||
        glossary?.find((glossaryItem) => {
            return glossaryItem?.slug === url?.replace(/https:\/\/posthog.com/gi, '')
        })
    const isSignupUrl = useMemo(() => {
        if (!url) return false
        try {
            const urlObj = new URL(url)
            return isPostHogAppUrl && urlObj.pathname === '/signup'
        } catch {
            return false
        }
    }, [url, isPostHogAppUrl])

    const handleClick = async (e: React.MouseEvent<HTMLButtonElement> | React.MouseEvent<HTMLAnchorElement>) => {
        if (isPostHogAppUrl && !posthogInstance) {
            posthog?.createPersonProfile?.()
        }
        if (event && posthog) {
            posthog.capture(event)
        }
        onClick && onClick(e)
        if (e.defaultPrevented) return
        if (compact && url && !internal) {
            e.preventDefault()
            if (isPostHogAppUrl) {
                // nosemgrep: javascript.browser.security.wildcard-postmessage-configuration.wildcard-postmessage-configuration - intentional for docs embedding, parent origin unknown, non-sensitive navigation URL
                window.parent.postMessage(
                    {
                        type: 'external-navigation',
                        url,
                    },
                    '*'
                )
            } else {
                window.open(url, '_blank', 'noopener,noreferrer')
            }
        }
    }

    // Determine if link is external
    const isExternal = Boolean(
        !internal || !!external || !!externalNoIcon || (url && !url.startsWith('/') && !url.includes('posthog.com'))
    )

    // Create context menu items
    const menuItems =
        contextMenu && url
            ? [
                  ...createStandardMenuItems(url, state, isExternal),
                  ...(customMenuItems.length > 0 ? [{ type: 'separator' as const }, ...customMenuItems] : []),
              ]
            : []

    return !contextMenu || !url ? (
        <>
            {onClick && !url ? (
                <button
                    ref={forwardedRef as React.Ref<HTMLButtonElement>}
                    onClick={handleClick}
                    className={className}
                    disabled={disabled}
                >
                    {children}
                </button>
            ) : internal ? (
                preview ? (
                    <Tooltip
                        tooltipClassName={compact ? 'hidden' : ''}
                        offset={[0, 0]}
                        placement="left-start"
                        content={(setOpen) => (
                            <TooltipContent
                                setOpen={setOpen}
                                title={preview.title}
                                slug={url}
                                description={preview.description}
                                video={preview.video}
                                ctaLabel={preview.ctaLabel}
                            />
                        )}
                    >
                        <GatsbyLink
                            {...other}
                            ref={anchorRef as never}
                            to={url}
                            className={className}
                            state={linkState}
                            onClick={handleClick}
                        >
                            {children || null}
                        </GatsbyLink>
                    </Tooltip>
                ) : (
                    <GatsbyLink
                        {...other}
                        ref={anchorRef as never}
                        to={url}
                        className={className}
                        state={linkState}
                        onClick={handleClick}
                    >
                        {children}
                    </GatsbyLink>
                )
            ) : (
                // eslint-disable-next-line react/jsx-no-target-blank -- externalLinkRel always sets noopener; the rule cannot read a computed rel
                <a
                    ref={anchorRef}
                    rel={externalLinkRel(url)}
                    onClick={handleClick}
                    {...other}
                    href={url}
                    className={`${className} group`}
                    target={isSignupUrl || external || externalNoIcon ? '_blank' : ''}
                >
                    {external ? (
                        <span className="inline-flex justify-center items-center group">
                            <span className="font-semibold underline">{children}</span>
                            <IconArrowUpRight
                                className={`size-4 text-muted group-hover:text-secondary relative ${iconClasses}`}
                            />
                        </span>
                    ) : (
                        children
                    )}
                </a>
            )}
        </>
    ) : (
        <MenuWrapper menuItems={menuItems} className={wrapperClassName}>
            {onClick && !url ? (
                <button
                    ref={forwardedRef as React.Ref<HTMLButtonElement>}
                    onClick={handleClick}
                    className={className}
                    disabled={disabled}
                >
                    {children}
                </button>
            ) : internal ? (
                preview ? (
                    <Tooltip
                        tooltipClassName={compact ? 'hidden' : ''}
                        offset={[0, 0]}
                        placement="left-start"
                        content={(setOpen) => (
                            <TooltipContent
                                setOpen={setOpen}
                                title={preview.title}
                                slug={url}
                                description={preview.description}
                                video={preview.video}
                                ctaLabel={preview.ctaLabel}
                            />
                        )}
                    >
                        <GatsbyLink
                            {...other}
                            ref={anchorRef as never}
                            to={url}
                            className={className}
                            state={linkState}
                            onClick={handleClick}
                        >
                            {children || null}
                        </GatsbyLink>
                    </Tooltip>
                ) : (
                    <GatsbyLink
                        {...other}
                        ref={anchorRef as never}
                        to={url}
                        className={className}
                        state={linkState}
                        onClick={handleClick}
                    >
                        {children}
                    </GatsbyLink>
                )
            ) : (
                // eslint-disable-next-line react/jsx-no-target-blank -- externalLinkRel always sets noopener; the rule cannot read a computed rel
                <a
                    ref={anchorRef}
                    rel={externalLinkRel(url)}
                    onClick={handleClick}
                    {...other}
                    href={url}
                    className={`${className} group`}
                    target={isSignupUrl || external || externalNoIcon ? '_blank' : ''}
                >
                    {external ? (
                        <span className="inline-flex justify-center items-center group">
                            <span className="font-semibold underline">{children}</span>
                            <IconArrowUpRight
                                className={`size-4 text-muted group-hover:text-secondary relative ${iconClasses}`}
                            />
                        </span>
                    ) : (
                        children
                    )}
                </a>
            )}
        </MenuWrapper>
    )
}) as React.ForwardRefExoticComponent<Props & React.RefAttributes<HTMLElement>>

export default Link
