import React, { useState, useEffect, useMemo } from 'react'
import { BaseIcon, type IconProps } from './Icons'
import Link from 'components/Link'
import { useRef } from 'react'
import useTheme from '../../hooks/useTheme'
import { useAppSettings } from '../../context/App'
import usePostHog from 'hooks/usePostHog'

// App icon mapping for different skins
type AppIconVariants = {
    classic?: string
    modern?: string
    default: string
}

// Single source of truth: keys of this map define available app icon names
const PRODUCT_ICON_MAP = {
    doc: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/doc_classic_7f14381c43.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/doc_2fa451a8e4.png',
    },
    folder: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/folder_classic_d2fdf96f82.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/folder_af7d0524aa.png',
    },
    hedgehog_mode: {
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/hedgehog_mode_eaf3d50472.png',
    },
    hogwars: {
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/hogwars_2af56b2949.png',
    },
    hogpaint: {
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/arthog_ed871b96df.png',
    },
    presentation: {
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/presentation_f329e94fe5.png',
    },
    pricing: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/pricing_b461c2e5dd.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/pricing_04a97aa301.png',
    },
    notebook: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/document_bb8267664e.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/document_001e7ec29a.png',
    },
    compass: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/tour_8ae29710fc.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/tour_2994e40ea9.png',
    },
    map: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/roadmap_3691544cec.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/roadmap_ac25f48fe0.png',
    },
    spreadsheet: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/spreadsheet_classic_8ea2ebdb10.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/spreadsheet_2d556ac08a.png',
    },
    forums: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/forums_a48a37683e.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/forums_b1926ec5fa.png',
    },
    games: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/games_6931a0e3a5.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/games_96649d6774.png',
    },
    photobooth: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/photobooth_db172dc28e.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/photobooth_f46836ce68.png',
    },
    contact: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/contact_4af3eed18f.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/contact_5331716a3a.png',
    },
    posthog: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/posthog_95648ff771.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/posthog_bdd451f4e8.png',
    },
    trash: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/trash_classic_20ed394a8d.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/trash_modern_b4f09eff8f.png',
    },
    video: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/video_classic_beadf43e4b.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/video_4159554b6d.png',
    },
    page: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/page_classic_0100e05522.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/page_modern_e1fe37aea9.png',
    },
    pdf: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/pdf_classic_069acad91b.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/pdf_64c653db35.png',
    },
    pdf_locked: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/pdf_locked_classic_395a6801c4.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/pdf_locked_20a3464430.png',
    },
    canvas: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/canvas_classic_28b592aed7.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/canvas_d05d4932e0.png',
    },
    report: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/report_classic_84c2e01c55.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/report_096e46a740.png',
    },
    invite: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/invite_classic_e9486b8295.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/invite_8454a37bed.png',
    },
    script: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/script_classic_84c2e01c55.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/script_8454a37bed.png',
    },
    ga: {
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/ga3_1651ec493f.png',
    },
    ai: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/sparkles_classic_7a709c1532.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/sparkles_modern_025a083949.png',
    },
    aiMax: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_AI_Max_Style_Classic_a0cd524bfa.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_AI_Max_Style_Modern_9f8861dbe7.png',
    },
    aiRaquel: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_AI_Raquel_Style_Classic_7221f83f53.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_AI_Raquel_Style_Modern_855fde6b8c.png',
    },
    aiAnnika: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_AI_Annika_Style_Classic_329d288881.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_AI_Annika_Style_Modern_bc9041eaa2.png',
    },
    aiMarius: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_AI_Marius_Style_Classic_fbbbab893a.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_AI_Marius_Style_Modern_44be9d2af2.png',
    },
    shoppingBag: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_Shopping_Bag_Style_Classic_89fbc3ebcf.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Icon_Shopping_Bag_Style_Modern_cd937c7872.png',
    },
    spreadsheetSearch: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Spreadsheet_Search_Classic_e8d1d6eb40.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Spreadsheet_Search_Modern_617622de0d.png',
    },
    documentCanvas: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Document_Canvas_Classic_c3eddc70af.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Document_Canvas_Default_8f086dde22.png',
    },
    dataBlender: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Data_Blender_Classic_ea3737691d.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Data_Blender_Modern_bfec81580c.png',
    },
    SQL: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/SQL_Classic_638e548261.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/SQL_Modern_c78fa1805c.png',
    },
    dataIn: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Data_In_Classic_b58bd17dbf.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Data_In_Modern_cf968580e4.png',
    },
    dataWarehouse: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/data_warehouse_classic_224c4dcd25.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/data_warehouse_modern_493f5463e7.png',
    },
    dataOut: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/Data_Out_Classic_9ed0e7c3dc.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/Data_Out_Modern_b3a6093647.png',
    },
    typewriter: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/typewriter_classic_3e6454d7f6.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/typewriter_modern_ac5baf1493.png',
    },
    envelope: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/envelope_classic_8ccd5e8abc.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/envelope_modern_f1c74ae9dd.png',
    },
    bookmark: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/bookmark_classic_925f7242d3.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/bookmark_modern_fdeca8567b.png',
    },
    postIt: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/post_it_classic_c0c129d5b5.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/post_it_modern_4af52ddd13.png',
    },
    blueScreen: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/blue_screen_classic_a1f6489f34.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/blue_screen_modern_ee31731c1f.png',
    },
    handbook: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/handbook_classic_b7cd7f26f7.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/handbook_modern_cf862d2ae6.png',
    },
    computerCoffee: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/computer_coffee_classic_66d12712d9.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/computer_coffee_modern_41959ceb31.png',
    },
    switch: {
        classic: 'https://res.cloudinary.com/dmukukwp6/image/upload/switch_classic_91ff9ab635.png',
        default: 'https://res.cloudinary.com/dmukukwp6/image/upload/switch_modern_5aa70666d1.png',
    },
} as const satisfies Record<string, AppIconVariants>

type AppIconName = keyof typeof PRODUCT_ICON_MAP

export const isAppIconName = (value: string): value is AppIconName => value in PRODUCT_ICON_MAP

export interface AppIconProps extends IconProps {
    name: AppIconName
    className?: string
}

export interface IconImageProps extends IconProps {
    url: string
    className?: string
}

export const IconImage = ({ url, className }: IconImageProps) => (
    <BaseIcon viewBox="0 0 40 40" width="100%" height="100%" className={`size-10 ${className ? className : ''}`}>
        <image width="40" height="40" href={url} />
    </BaseIcon>
)

export const AppIcon = ({ name, className, ...props }: AppIconProps) => {
    const [currentSkin, setCurrentSkin] = useState<'modern' | 'classic'>('modern')

    useEffect(() => {
        const updateSkin = () => {
            if (typeof document !== 'undefined') {
                const skin = document.body.getAttribute('data-skin')
                setCurrentSkin(skin === 'classic' ? 'classic' : 'modern')
            }
        }

        // Initial update
        updateSkin()

        // Watch for changes using MutationObserver
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'attributes' && mutation.attributeName === 'data-skin') {
                    updateSkin()
                }
            })
        })

        if (typeof document !== 'undefined') {
            observer.observe(document.body, {
                attributes: true,
                attributeFilter: ['data-skin'],
            })
        }

        return () => {
            observer.disconnect()
        }
    }, [])

    const getIconUrl = (iconName: AppIconName): string => {
        const iconVariants = PRODUCT_ICON_MAP[iconName] as AppIconVariants
        if (!iconVariants) {
            console.warn(`AppIcon: Unknown icon name "${iconName}"`)
            return ''
        }

        // Prefer skin-specific variant if available, else fall back to default
        if (currentSkin === 'modern' && iconVariants.modern) {
            return iconVariants.modern
        }
        if (currentSkin === 'classic' && iconVariants.classic) {
            return iconVariants.classic
        }
        return iconVariants.default
    }

    const iconUrl = getIconUrl(name)

    return <IconImage url={iconUrl} className={className} {...props} />
}

export type { AppIconName }

export interface AppItem {
    Icon?: React.ElementType | React.ReactElement | string
    parentIcon?: React.ElementType | React.ReactElement | string | AppIconName
    type?: string
    color?: string
    background?: string
    label: string
    url?: string
    onClick?: () => void
    className?: string
    extension?: string
    children?: React.ReactNode
    hasDragged?: boolean
    orientation?: 'row' | 'column'
    source?: string
    external?: boolean
    badge?: React.ReactNode
    /** Whether this links to the page being viewed. Leave unset where that doesn't apply. */
    isActive?: boolean
}

export const AppLink = ({
    Icon,
    parentIcon,
    color,
    background,
    label,
    url: initialUrl,
    onClick,
    className,
    extension,
    children,
    hasDragged,
    orientation = 'column',
    source,
    external,
    badge,
    isActive,
}: AppItem) => {
    const posthog = usePostHog()
    const { posthogInstance } = useAppSettings()
    const ref = useRef<HTMLSpanElement>(null)
    const { getThemeSpecificBackgroundColors } = useTheme()

    const url = useMemo(() => {
        if (!initialUrl) return initialUrl
        if (/(eu|us|app)\.posthog\.com/.test(initialUrl)) {
            try {
                const urlObj = new URL(initialUrl)
                return `${
                    posthogInstance
                        ? posthogInstance.replace(/"/g, '')
                        : posthog?.isFeatureEnabled?.('direct-to-eu-cloud')
                        ? `https://eu.posthog.com`
                        : posthog?.isFeatureEnabled?.('direct-to-us-cloud') === false
                        ? `https://us.posthog.com`
                        : `https://app.posthog.com`
                }${urlObj.pathname}`
            } catch {
                return initialUrl
            }
        }
        return initialUrl
    }, [initialUrl, posthogInstance, posthog])

    // Helper function to get conditional child icon classes based on parentIcon type
    const getChildIconClasses = () => {
        if (typeof parentIcon === 'string' && parentIcon === 'page') {
            // Custom classes for page parentIcon
            return `size-5 text-white absolute bottom-1 right-1 border-[1.5px] border-black rotate-1 mt-[-.125rem] ${
                color ? `bg-${color}` : ''
            }`
        }
        // Default fallback classes
        return `size-5 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-[-.125rem]`
    }

    const renderIcon = () => {
        const iconToRender = parentIcon || Icon

        // If no icon to render at all, return null
        if (!iconToRender) return null

        // Check if it's an AppIconName string (for AppIcon component)
        if (typeof iconToRender === 'string') {
            // Check if it's a valid AppIconName
            const validAppIconName = isAppIconName(iconToRender)
            if (validAppIconName && parentIcon) {
                return <AppIcon name={iconToRender} className={className} />
            }
            // Otherwise treat as URL
            return <IconImage url={iconToRender} className={`${parentIcon ? '' : `text-${color}`} ${className}`} />
        }

        if (React.isValidElement(iconToRender)) {
            const existingClassName = (iconToRender as React.ReactElement<any>).props.className || ''
            return React.cloneElement(iconToRender as React.ReactElement<any>, {
                className: `${existingClassName} ${parentIcon ? '' : `text-${color}`} ${className || ''}`.trim(),
            })
        }

        // Icon is a ComponentType
        const IconComponent = iconToRender as React.ComponentType<any>
        return <IconComponent className={`${parentIcon ? '' : `text-${color}`} ${className}`} />
    }

    const renderChildIcon = () => {
        if (!parentIcon || !Icon) return null
        // if parentIcon is a PRODUCT_ICON_MAP key, it's a complete icon, no child overlay needed
        if (typeof parentIcon === 'string' && isAppIconName(parentIcon)) return null

        if (typeof Icon === 'string') {
            return <IconImage url={Icon} className={getChildIconClasses()} />
        }

        if (React.isValidElement(Icon)) {
            return React.cloneElement(Icon as React.ReactElement<any>, {
                className: getChildIconClasses(),
            })
        }

        // Icon is a ComponentType
        const IconComponent = Icon as React.ComponentType<any>

        return <IconComponent className={getChildIconClasses()} />
    }

    const baseBackgroundColors = `
        
    `

    const themeSpecificColors = getThemeSpecificBackgroundColors()
    const backgroundMatchedColors = `${baseBackgroundColors} ${themeSpecificColors}`

    // Only apply theme-specific background colors if source is "desktop"
    const defaultBackground = background || (source === 'desktop' ? backgroundMatchedColors : '')
    // Solid on the wallpapers that already put a translucent background behind every label.
    const activeBackground = 'bg-black/50 wallpaper-hogzilla:bg-black wallpaper-startup-monopoly:bg-black'
    const finalBackground = isActive ? activeBackground : defaultBackground

    const content = (
        <>
            {/* inline-flex only when badged: an inline wrapper anchors the absolutely
                positioned badge to the text line box instead of the icon's own box. */}
            <span className={`relative ${badge ? 'inline-flex' : ''}`}>
                {renderIcon()}
                {renderChildIcon()}
                {children}
                {badge}
            </span>
            <figcaption
                className={`text-[13px] font-medium leading-tight [overflow-wrap:anywhere] ${
                    source === 'desktop' ? 'text-white' : 'text-primary'
                } ${orientation === 'row' ? 'text-left' : 'text-center text-balance'}`}
            >
                <span className={`inline-block leading-tight`}>
                    <span
                        className={`skin-classic:underline decoration-dotted decoration-primary underline-offset-[3px] ${finalBackground}  rounded-[2px] px-0.5 py-0 ${
                            source === 'desktop' ? 'text-shadow-desktop' : ''
                        } font-medium`}
                    >
                        {label}
                        {extension && <span className="opacity-75">.{extension}</span>}
                    </span>
                </span>
            </figcaption>
        </>
    )

    const commonClassName = 'group items-center select-none text-white font-medium'

    const orientationClassName =
        orientation === 'row'
            ? 'flex w-full gap-2'
            : 'inline-flex flex-col justify-center w-auto space-y-0.5 max-w-28 text-center'

    const shadowClassName = source === 'desktop' ? 'drop-shadow-lg' : ''

    return (
        <figure ref={ref}>
            {url ? (
                <Link
                    to={url}
                    {...(external ? { externalNoIcon: true } : { state: { newWindow: true } })}
                    // An explicit "false" overrides the value Gatsby's Link derives from the URL.
                    {...(isActive === undefined ? {} : { 'aria-current': isActive ? 'page' : 'false' })}
                    className={`${commonClassName} ${orientationClassName} ${shadowClassName}`}
                    onClick={(e) => {
                        if (hasDragged) {
                            e.preventDefault()
                            e.stopPropagation()
                        }
                    }}
                >
                    {content}
                </Link>
            ) : onClick ? (
                <button
                    onClick={(e) => {
                        if (hasDragged) {
                            e.preventDefault()
                            e.stopPropagation()
                        } else {
                            onClick()
                        }
                    }}
                    className={`${commonClassName} ${orientationClassName} ${shadowClassName}`}
                >
                    {content}
                </button>
            ) : (
                <span className={`${commonClassName} ${orientationClassName} cursor-not-allowed opacity-75`}>
                    {content}
                </span>
            )}
        </figure>
    )
}
