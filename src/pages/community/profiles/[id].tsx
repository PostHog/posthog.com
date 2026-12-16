import React, { ChangeEventHandler, useEffect, useMemo, useRef, useState } from 'react'
import { PageProps, navigate } from 'gatsby'
import SEO from 'components/seo'
import { GitHub, LinkedIn, Twitter } from 'components/Icons'
import Link from 'components/Link'
import Markdown from 'components/Squeak/components/Markdown'
import { Questions } from 'components/Squeak'
import { useUser } from 'hooks/useUser'
import useSWR from 'swr'
import { ProfileData, StrapiRecord } from 'lib/strapi'
import getAvatarURL from '../../../components/Squeak/util/getAvatar'
import qs from 'qs'
import usePostHog from 'hooks/usePostHog'
import { usePosts } from 'components/Edition/hooks/usePosts'
import PostsTable from 'components/Edition/PostsTable'
import { sortOptions } from 'components/Edition/Posts'
import NotFoundPage from 'components/NotFoundPage'
import ScrollArea from 'components/RadixUI/ScrollArea'
import { Popover } from 'components/RadixUI/Popover'
import Stickers from 'components/Stickers/Index'
import Tooltip from 'components/RadixUI/Tooltip'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import OSTabs from 'components/OSTabs'
import { TeamMember } from 'components/People'
import { PROFILE_COLORS } from 'constants/profileColors'
import {
    IconThumbsUpFilled,
    IconThumbsDownFilled,
    IconArrowUpRight,
    IconUpload,
    IconX,
    IconCheck,
    IconExternal,
    IconPresent,
    IconSparkles,
    IconShieldLock,
} from '@posthog/icons'
import { Fieldset } from 'components/OSFieldset'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { ToggleGroup } from 'components/RadixUI/ToggleGroup'
import RichText from 'components/Squeak/components/RichText'
import transformValues from 'components/Squeak/util/transformValues'
import { profileBackgrounds } from '../../../data/profileBackgrounds'
import { Select } from 'components/RadixUI/Select'
import OSInput from 'components/OSForm/input'
import { useToast } from '../../../context/Toast'
import HeaderBar from 'components/OSChrome/HeaderBar'
import LevelBadge from 'components/Squeak/components/LevelBadge'
import OSButton from 'components/OSButton'
import { IconDiscord, IconNoEntry, IconStrapi } from 'components/OSIcons'
import Points from 'components/Points'
import ConnectedAccounts from 'components/Squeak/components/ConnectedAccounts'
import { useWindow } from '../../../context/Window'
import { useApp } from '../../../context/App'
import { LearnLayout, useHasLearnSidebar } from 'components/Learn/Home/LearnSidebar'
import ProfileActivity from 'components/Learn/Home/ProfileActivity'

dayjs.extend(relativeTime)

const WebsiteIcon = () => {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-6 h-6 opacity-80 hover:opacity-100 transition-opacity"
        >
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418"
            />
        </svg>
    )
}

const stripUrlPrefix = (url: string) => {
    return url.replace(/^https?:\/\/(www\.)?/, '')
}

const BackgroundImageField = ({
    setFieldValue,
    values,
}: {
    setFieldValue: (field: string, value: any) => void
    values: any
}) => {
    const currentBg = values.backgroundImage
    return (
        <Block title="Fun things">
            <label className="text-sm font-bold">Choose a background for your profile</label>
            <div className="grid grid-cols-2 gap-2 mt-2">
                {profileBackgrounds.map((bg) => {
                    const isSelected = currentBg?.id === bg.id
                    return (
                        <button
                            key={bg.id}
                            type="button"
                            onClick={() =>
                                setFieldValue('backgroundImage', {
                                    id: bg.id,
                                    url: bg.url,
                                    backgroundSize: bg.backgroundSize,
                                    backgroundRepeat: bg.backgroundRepeat,
                                    backgroundPosition: bg.backgroundPosition,
                                })
                            }
                            className={`relative overflow-hidden rounded-md border-2 ${
                                isSelected ? 'border-red dark:border-yellow' : 'border-input'
                            } transition-all hover:scale-105`}
                        >
                            <div
                                className="aspect-video w-full"
                                style={{
                                    backgroundImage: `url(${bg.url})`,
                                    backgroundSize: bg.backgroundSize || 'auto',
                                    backgroundRepeat: bg.backgroundRepeat || 'no-repeat',
                                    backgroundPosition: bg.backgroundPosition || 'center',
                                }}
                            />
                            <span className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs p-1">
                                {bg.name}
                            </span>
                        </button>
                    )
                })}

                <button
                    type="button"
                    onClick={() => setFieldValue('backgroundImage', null)}
                    className={`relative overflow-hidden rounded-md border-2 ${
                        !currentBg ? 'border-red dark:border-yellow' : 'border-input'
                    } transition-all hover:scale-105 aspect-video`}
                >
                    <span className="text-sm font-bold">No background</span>
                </button>
            </div>
        </Block>
    )
}

const Links = ({
    profile,
    isEditing,
    setFieldValue,
    formValues,
    errors,
}: {
    profile: ProfileData
    isEditing: boolean
    setFieldValue: (field: string, value: string) => void
    formValues: any
    errors: any
}) => {
    return (
        <ul className={`flex m-0 p-0 list-none ${isEditing ? 'flex-col space-y-3' : 'space-x-3'}`}>
            {isEditing ? (
                <li>
                    <Input
                        error={errors.github}
                        label="GitHub"
                        name="github"
                        placeholder="https://github.com/{username}"
                        value={formValues.github}
                        onChange={(e) => setFieldValue('github', e.target.value)}
                    />
                </li>
            ) : (
                profile.github && (
                    <li>
                        <Tooltip
                            delay={0}
                            trigger={
                                <Link to={profile.github} externalNoIcon>
                                    <GitHub className="w-6 h-6 opacity-80 hover:opacity-100 transition-opacity" />
                                </Link>
                            }
                        >
                            {stripUrlPrefix(profile.github)}
                        </Tooltip>
                    </li>
                )
            )}
            {isEditing ? (
                <li>
                    <Input
                        error={errors.twitter}
                        label="X"
                        name="twitter"
                        placeholder="https://x.com/{username}"
                        value={formValues.twitter}
                        onChange={(e) => setFieldValue('twitter', e.target.value)}
                    />
                </li>
            ) : (
                profile.twitter && (
                    <li>
                        <Tooltip
                            delay={0}
                            trigger={
                                <Link to={profile.twitter} externalNoIcon>
                                    <Twitter className="w-6 h-6 opacity-80 hover:opacity-100 transition-opacity" />
                                </Link>
                            }
                        >
                            {stripUrlPrefix(profile.twitter)}
                        </Tooltip>
                    </li>
                )
            )}
            {isEditing ? (
                <li>
                    <Input
                        error={errors.linkedin}
                        label="LinkedIn"
                        name="linkedin"
                        placeholder="https://linkedin.com/in/{username}"
                        value={formValues.linkedin}
                        onChange={(e) => setFieldValue('linkedin', e.target.value)}
                    />
                </li>
            ) : (
                profile.linkedin && (
                    <li>
                        <Tooltip
                            delay={0}
                            trigger={
                                <Link to={profile.linkedin} externalNoIcon>
                                    <LinkedIn className="w-6 h-6 opacity-80 hover:opacity-100 transition-opacity" />
                                </Link>
                            }
                        >
                            {stripUrlPrefix(profile.linkedin)}
                        </Tooltip>
                    </li>
                )
            )}
            {isEditing ? (
                <li>
                    <Input
                        error={errors.website}
                        label="Website"
                        name="website"
                        value={formValues.website}
                        onChange={(e) => setFieldValue('website', e.target.value)}
                    />
                </li>
            ) : (
                profile.website && (
                    <li>
                        <Tooltip
                            delay={0}
                            trigger={
                                <Link to={profile.website} externalNoIcon>
                                    <WebsiteIcon />
                                </Link>
                            }
                        >
                            {stripUrlPrefix(profile.website)}
                        </Tooltip>
                    </li>
                )
            )}
            {!isEditing && profile.discordId && profile.discord && (
                <li>
                    <Tooltip
                        delay={0}
                        trigger={
                            <Link to={profile.discord} externalNoIcon>
                                <IconDiscord className="w-6 h-6 opacity-80 hover:opacity-100 transition-opacity" />
                            </Link>
                        }
                    >
                        Discord
                    </Tooltip>
                </li>
            )}
        </ul>
    )
}

const Input = ({
    label,
    name,
    value,
    onChange,
    error,
    dataScheme,
    tooltip,
    placeholder,
}: {
    label: string
    name: string
    value: any
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
    error?: string
    tooltip?: string | React.ReactNode
    dataScheme?: 'primary' | 'secondary' | 'tertiary'
    placeholder?: string
}) => {
    return (
        <OSInput
            label={label}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder ?? label}
            direction="column"
            error={error}
            touched={!!error}
            showLabel={true}
            dataScheme="primary"
            tooltip={tooltip}
        />
    )
}

const AvatarBlock = ({
    profile,
    isEditing,
    name,
    setFieldValue,
    values,
    errors,
    fill = false,
}: {
    profile: ProfileData
    isEditing: boolean
    name: string
    setFieldValue: (field: string, value: string) => void
    values: any
    errors: any
    /** The Learn view: the card grows to the height of its row, and the picture fills the extra height. */
    fill?: boolean
}) => {
    const { isModerator } = useUser()
    const inputRef = useRef<HTMLInputElement>(null)
    const [imageURL, setImageURL] = useState(values?.avatar)

    const handleChange: ChangeEventHandler<HTMLInputElement> = (e) => {
        const file = e.target.files[0]
        setFieldValue('avatar', file)
        const reader = new FileReader()
        reader.onloadend = () => {
            reader?.result && setImageURL(reader.result)
        }

        reader.readAsDataURL(file)
    }

    useEffect(() => {
        if (!values.avatar && inputRef?.current) {
            inputRef.current.value = null
        }

        setImageURL(values.avatar)
    }, [values.avatar])

    return (
        <div
            className={`relative flex flex-col items-center mb-4 bg-primary rounded-md overflow-hidden border border-primary ${
                fill ? 'grow' : ''
            }`}
        >
            {isEditing && (
                <div className="absolute right-0 top-0 flex items-center">
                    <div className="relative p-2 border-l border-b border-primary rounded-bl-md bg-primary overflow-hidden">
                        <IconUpload className="size-5" />
                        <input
                            ref={inputRef}
                            onChange={handleChange}
                            accept=".jpg, .png, .gif, .jpeg"
                            className="opacity-0 absolute w-full h-full top-0 left-0 cursor-pointer z-10"
                            name="avatar"
                            type="file"
                        />
                    </div>
                    {imageURL && !isModerator && (
                        <button
                            onClick={() => setFieldValue('avatar', null)}
                            className="p-2 border-l border-b border-primary bg-primary"
                        >
                            <IconX className="size-5" />
                        </button>
                    )}
                </div>
            )}
            <Avatar
                // Square at least, then taller to fill the card, with the photo cropped to cover it
                className={`w-full border-b border-primary ${
                    fill ? 'relative grow [&>img]:absolute [&>img]:inset-0 [&>img]:h-full [&>img]:object-cover' : ''
                }`}
                src={imageURL}
                color={profile.color}
            />
            {isEditing ? (
                <div className="p-3 w-full space-y-3">
                    <Input
                        label="First name"
                        name="firstName"
                        value={values.firstName}
                        onChange={(e) => setFieldValue('firstName', e.target.value)}
                        error={errors.firstName}
                    />
                    <Input
                        label="Last name"
                        name="lastName"
                        value={values.lastName}
                        onChange={(e) => setFieldValue('lastName', e.target.value)}
                        error={errors.lastName}
                    />
                    <div>
                        <label className="text-[15px]">Favorite color</label>
                        <ul className="list-none m-0 p-0 flex space-x-1 mt-1">
                            {PROFILE_COLORS.map((color) => {
                                const active = values.color === color
                                return (
                                    <li key={color} onClick={() => setFieldValue('color', color)}>
                                        <button
                                            type="button"
                                            className={`size-5 rounded-full bg-${color} border-[1.5px] ${
                                                active ? 'border-black dark:border-white' : 'border-transparent'
                                            }`}
                                        />
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </div>
            ) : (
                <div className="flex items-center space-x-2 my-2">
                    <h2 className="uppercase">{name}</h2>
                    {profile.country && (
                        <Tooltip trigger={<Stickers country={profile.country} className="w-6 h-6" />} delay={0}>
                            {profile.location || profile.country}
                        </Tooltip>
                    )}
                </div>
            )}
            {!isEditing && profile.companyRole && (
                <p className="text-secondary text-sm m-0 mb-2 -mt-2">{profile.companyRole}</p>
            )}
        </div>
    )
}

const getUserRoleId = (profile: any) =>
    profile?.user?.data?.attributes?.role?.data?.id ?? profile?.user?.data?.attributes?.role?.id

const RoleField = ({
    roleId,
    isEditing,
    setFieldValue,
}: {
    roleId?: string | number
    isEditing: boolean
    setFieldValue: (field: string, value: any) => void
}) => {
    const { getJwt } = useUser()
    const { data: roles } = useSWR(`${process.env.GATSBY_SQUEAK_API_HOST}/api/users-permissions/roles`, async (url) => {
        const jwt = await getJwt()
        const res = await fetch(url, { headers: { Authorization: `Bearer ${jwt}` } })
        const json = await res.json()
        return json.roles || []
    })

    const label = roles?.find((role: { id: number }) => role.id === roleId)?.name
    return (
        <p className="flex justify-between m-0 gap-2 items-center">
            <span className="font-semibold inline-flex items-center gap-1 leading-none">
                Role
                <Tooltip
                    delay={0}
                    className="inline-flex items-center text-secondary"
                    trigger={<IconShieldLock className="size-4" />}
                >
                    Only visible to moderators
                </Tooltip>
            </span>
            {isEditing ? (
                <Select
                    value={roleId}
                    onValueChange={(next) => setFieldValue('userRole', next)}
                    groups={[
                        {
                            label: 'Role',
                            items: (roles || [])
                                .filter((role: { type: string }) => role.type !== 'public')
                                .sort((a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name))
                                .map((role: { id: number; name: string }) => ({
                                    label: role.name,
                                    value: role.id,
                                })),
                        },
                    ]}
                />
            ) : (
                <span>{label || '—'}</span>
            )}
        </p>
    )
}

const Details = ({
    profile,
    isEditing,
    setFieldValue,
    values,
    errors,
    isTeamMember,
    isModerator,
    isEditingRole,
    canEditCredit,
}) => {
    const [showPronounsInput, setShowPronounsInput] = useState(!!values.pronouns)
    const email = profile?.user?.data?.attributes?.email

    // Update showPronounsInput when values.pronouns changes
    useEffect(() => {
        setShowPronounsInput(!!values.pronouns)
    }, [values.pronouns])
    return (
        <div className="text-sm space-y-3">
            {isModerator && (
                <RoleField roleId={values.userRole} isEditing={isEditingRole} setFieldValue={setFieldValue} />
            )}
            {isModerator &&
                (canEditCredit ? (
                    <div>
                        <label className="text-[15px] mb-1 inline-flex items-center gap-1 font-semibold">
                            PostHog credit
                            <Tooltip
                                delay={0}
                                className="inline-flex items-center text-secondary"
                                trigger={<IconShieldLock className="size-4" />}
                            >
                                Only visible to moderators
                            </Tooltip>
                        </label>
                        <ToggleGroup
                            title="PostHog credit"
                            hideTitle
                            options={[
                                { label: 'On', value: 'on' },
                                { label: 'Off', value: 'off' },
                            ]}
                            value={values.creditRedemptionEnabled ? 'on' : 'off'}
                            onValueChange={(value) => setFieldValue('creditRedemptionEnabled', value === 'on')}
                        />
                    </div>
                ) : (
                    <p className="flex justify-between m-0 gap-2 items-center">
                        <span className="font-semibold inline-flex items-center gap-1 leading-none">
                            PostHog credit
                            <Tooltip
                                delay={0}
                                className="inline-flex items-center text-secondary"
                                trigger={<IconShieldLock className="size-4" />}
                            >
                                Only visible to moderators
                            </Tooltip>
                        </span>
                        <span>{values.creditRedemptionEnabled ? 'On' : 'Off'}</span>
                    </p>
                ))}
            {isModerator && email && (
                <p className="flex justify-between m-0 gap-2 items-center">
                    <span className="font-semibold inline-flex items-center gap-1 leading-none">
                        Email
                        <Tooltip
                            delay={0}
                            className="inline-flex items-center text-secondary"
                            trigger={<IconShieldLock className="size-4" />}
                        >
                            Only visible to moderators
                        </Tooltip>
                    </span>
                    <a href={`mailto:${email}`} className="truncate text-right underline font-medium">
                        {email}
                    </a>
                </p>
            )}
            {!isEditing && profile.reputation != null && (
                <p className="flex justify-between items-center m-0">
                    <span className="font-semibold">Reputation</span>
                    <LevelBadge points={profile.reputation} />
                </p>
            )}
            {!isEditing && (
                <p className="flex justify-between m-0">
                    {isTeamMember ? (
                        <>
                            <span className="font-semibold">Joined PostHog</span>
                            <span>{dayjs(profile.startDate).fromNow()}</span>
                        </>
                    ) : (
                        <>
                            <span className="font-semibold">Community member since</span>
                            <span>{dayjs(profile.createdAt).format('MMMM D, YYYY')}</span>
                        </>
                    )}
                </p>
            )}
            {isEditing ? (
                <div>
                    <ToggleGroup
                        title="Pineapple on pizza?"
                        options={[
                            {
                                label: 'Yes',
                                value: 'yes',
                            },
                            {
                                label: 'No',
                                value: 'no',
                            },
                        ]}
                        value={values.pineappleOnPizza === null ? undefined : values.pineappleOnPizza ? 'yes' : 'no'}
                        onValueChange={(value) => setFieldValue('pineappleOnPizza', value === 'yes' ? true : false)}
                    />
                </div>
            ) : (
                profile.pineappleOnPizza !== null && (
                    <p className="flex justify-between m-0">
                        <span className="font-semibold">Pineapple on pizza:</span>
                        <span>
                            {profile.pineappleOnPizza ? (
                                <IconThumbsUpFilled className="size-4 text-green" />
                            ) : (
                                <IconThumbsDownFilled className="size-4 text-red" />
                            )}
                        </span>
                    </p>
                )
            )}
            {isEditing ? (
                <Input
                    label="Location"
                    name="location"
                    value={values.location}
                    onChange={(e) => setFieldValue('location', e.target.value)}
                    error={errors.location}
                />
            ) : (
                profile.location && (
                    <p className="flex justify-between m-0">
                        <span className="font-semibold">Location:</span>
                        <span>{profile.location}</span>
                    </p>
                )
            )}
            {isEditing ? (
                showPronounsInput ? (
                    <Input
                        label="Pronouns"
                        name="pronouns"
                        value={values.pronouns}
                        onChange={(e) => setFieldValue('pronouns', e.target.value)}
                        error={errors.pronouns}
                    />
                ) : (
                    <OSButton
                        size="sm"
                        variant="default"
                        onClick={() => {
                            setShowPronounsInput(true)
                            // Focus the input after it renders
                            setTimeout(() => {
                                const input = document.querySelector('input[name="pronouns"]') as HTMLInputElement
                                if (input) {
                                    input.focus()
                                }
                            }, 0)
                        }}
                        className="text-secondary font-medium"
                        hover="background"
                    >
                        add pronouns
                    </OSButton>
                )
            ) : (
                profile.pronouns && (
                    <p className="flex justify-between m-0">
                        <span className="font-semibold">Pronouns:</span>
                        <span>{profile.pronouns}</span>
                    </p>
                )
            )}
        </div>
    )
}

function convertCentimetersToInches(centimeters: number): number {
    return centimeters / 2.54
}

// Also defined in src/pages/team-directory.tsx — update both if changed
const unisexSizes = ['XS', 'S', 'M', 'L', 'XL', '2XL']
const femaleSizes = ['S', 'M', 'L', 'XL', '2XL', '3XL']

const unisexSizeDataIn = {
    sizes: unisexSizes,
    rows: [
        { label: 'Length', values: ['26.25', '27.50', '28.50', '29.50', '30.50', '31.50'] },
        { label: 'Width', values: ['18.00', '19.50', '21.00', '22.50', '24.00', '25.50'] },
        { label: 'Sleeve', values: ['16.00', '16.875', '17.75', '18.625', '19.50', '20.375'] },
    ],
}

const unisexSizeDataCm = {
    sizes: unisexSizes,
    rows: [
        { label: 'Length', values: ['66', '69', '72', '74', '77', '80'] },
        { label: 'Width', values: ['45', '49', '53', '57', '60', '64'] },
        { label: 'Sleeve', values: ['40', '42', '45', '47', '49', '51'] },
    ],
}

const womensSizeDataUS = {
    sizes: femaleSizes,
    rows: [{ label: 'Fits Sizes', values: ['2-6', '6-10', '10-14', '14-18', '18-22', '23-27'] }],
}

const womensSizeDataUK = {
    sizes: femaleSizes,
    rows: [{ label: 'Fits Sizes', values: ['6-10', '10-14', '14-18', '18-22', '22-26', '27-31'] }],
}

const UnisexSizeChart = () => {
    const [unit, setUnit] = useState('in')
    return (
        <div className="w-[380px]">
            <ToggleGroup
                title="Unit"
                hideTitle
                options={[
                    { label: 'in', value: 'in' },
                    { label: 'cm', value: 'cm' },
                ]}
                value={unit}
                onValueChange={(value) => value && setUnit(value)}
                className="mb-2"
            />
            <SizeTable data={unit === 'cm' ? unisexSizeDataCm : unisexSizeDataIn} />
        </div>
    )
}

const WomensSizeChart = () => {
    const [region, setRegion] = useState('US')
    return (
        <div>
            <ToggleGroup
                title="Region"
                hideTitle
                options={[
                    { label: 'US', value: 'US' },
                    { label: 'UK', value: 'UK' },
                ]}
                value={region}
                onValueChange={(value) => value && setRegion(value)}
                className="mb-2"
            />
            <SizeTable data={region === 'UK' ? womensSizeDataUK : womensSizeDataUS} />
        </div>
    )
}

const SizeTable = ({ data }: { data: typeof unisexSizeDataIn }) => (
    <table className="text-xs text-left border-collapse w-full">
        <thead>
            <tr>
                <th className="pr-3 py-1 font-semibold" />
                {data.sizes.map((s) => (
                    <th key={s} className="px-2 py-1 font-semibold text-center">
                        {s}
                    </th>
                ))}
            </tr>
        </thead>
        <tbody>
            {data.rows.map((row) => (
                <tr key={row.label} className="border-t border-primary">
                    <td className="pr-3 py-1 font-semibold whitespace-nowrap">{row.label}</td>
                    {row.values.map((v, i) => (
                        <td key={i} className="px-2 py-1 text-center">
                            {v}
                        </td>
                    ))}
                </tr>
            ))}
        </tbody>
    </table>
)

const ModeratorFields = ({ setFieldValue, values, errors }) => {
    const [heightUnit, setHeightUnit] = useState('in')
    const [height, setHeight] = useState(values.height)
    const tShirt = values.tShirt || { fit: null, size: null, additionalInfo: null }
    const availableSizes = tShirt.fit === 'female' ? femaleSizes : tShirt.fit === 'unisex' ? unisexSizes : []

    useEffect(() => {
        setFieldValue('height', heightUnit === 'cm' ? convertCentimetersToInches(height) : height)
    }, [heightUnit])

    return (
        <div className="space-y-3">
            <Input
                label="Role"
                name="companyRole"
                value={values.companyRole}
                onChange={(e) => setFieldValue('companyRole', e.target.value)}
                error={errors.companyRole}
            />
            <Input
                label="Country (2-char code)"
                tooltip={
                    <Link to="https://countrycode.org/" external>
                        Look this up
                    </Link>
                }
                name="country"
                value={values.country}
                onChange={(e) => setFieldValue('country', e.target.value)}
                error={errors.country}
            />
            <div>
                <label className="text-[15px] block mb-1">Height</label>
                <p className="text-xs text-secondary m-0 mb-2">
                    We use this to <s>estimate how much pizza you can eat</s> find how many hedgehogs long your small
                    team is tall – in aggregate. (Important research.)
                </p>
                <div className="flex items-center space-x-1">
                    <input
                        className="bg-primary text-primary border border-input rounded px-3 py-1.5 text-[15px] placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-orange/50"
                        type="number"
                        name="height"
                        value={height}
                        data-scheme="primary"
                        onChange={(e) => {
                            const value = Number(e.target.value)
                            setHeight(value)
                            setFieldValue('height', heightUnit === 'cm' ? convertCentimetersToInches(value) : value)
                        }}
                        required
                    />
                    <ToggleGroup
                        title="Height unit"
                        hideTitle
                        options={[
                            { label: 'in', value: 'in' },
                            { label: 'cm', value: 'cm' },
                        ]}
                        value={heightUnit}
                        onValueChange={(value) => setHeightUnit(value)}
                    />
                </div>
            </div>
            <div>
                <label className="text-[15px]">Show comments</label>
                <p className="text-xs text-secondary m-0 mb-2">
                    Let visitors comment on your profile. You'll get comment notifications via email.
                </p>
                <ToggleGroup
                    title="Show comments"
                    hideTitle
                    options={[
                        { label: 'Yes', value: 'yes' },
                        { label: 'No', value: 'no' },
                    ]}
                    value={values.amaEnabled === null ? undefined : values.amaEnabled ? 'yes' : 'no'}
                    onValueChange={(value) => setFieldValue('amaEnabled', value === 'yes' ? true : false)}
                />
            </div>
            <div>
                <ToggleGroup
                    title="T-shirt fit"
                    options={[
                        { label: 'Unisex', value: 'unisex' },
                        { label: 'Female', value: 'female' },
                    ]}
                    value={tShirt.fit || undefined}
                    onValueChange={(value) => {
                        if (!value) return
                        const newSizes = value === 'female' ? femaleSizes : unisexSizes
                        setFieldValue('tShirt', {
                            ...tShirt,
                            fit: value,
                            size: newSizes.includes(tShirt.size) ? tShirt.size : null,
                        })
                    }}
                />
            </div>
            {tShirt.fit && (
                <div>
                    <label className="text-[15px] flex items-center gap-2 mb-1">
                        T-shirt size
                        {tShirt.fit === 'unisex' ? (
                            <Tooltip
                                delay={0}
                                side="right"
                                trigger={
                                    <span className="text-xs text-secondary hover:text-primary underline cursor-help">
                                        Unisex size guide
                                    </span>
                                }
                            >
                                <UnisexSizeChart />
                            </Tooltip>
                        ) : (
                            <Tooltip
                                delay={0}
                                side="right"
                                trigger={
                                    <span className="text-xs text-secondary hover:text-primary underline cursor-help">
                                        Women's size guide
                                    </span>
                                }
                            >
                                <WomensSizeChart />
                            </Tooltip>
                        )}
                    </label>
                    <ToggleGroup
                        title="T-shirt size"
                        hideTitle
                        options={availableSizes.map((size) => ({ label: size, value: size }))}
                        value={tShirt.size || undefined}
                        onValueChange={(value) => {
                            if (!value) return
                            setFieldValue('tShirt', { ...tShirt, size: value })
                        }}
                    />
                </div>
            )}
            <div>
                <label className="text-[15px] block mb-1">T-shirt additional info</label>
                <textarea
                    className="bg-primary text-primary border border-input rounded px-3 py-1.5 text-[15px] placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-orange/50 w-full resize-y"
                    name="tShirtAdditionalInfo"
                    value={tShirt.additionalInfo || ''}
                    data-scheme="primary"
                    onChange={(e) => setFieldValue('tShirt', { ...tShirt, additionalInfo: e.target.value })}
                    placeholder="Any additional notes about t-shirt preferences"
                    rows={3}
                />
            </div>
        </div>
    )
}

const ProfileSkeleton = () => {
    return (
        <div data-scheme="secondary" className="h-full bg-primary">
            <ScrollArea>
                <div data-scheme="primary" className="mx-auto max-w-screen-xl px-4 pb-4 @container">
                    <div className="flex flex-col @2xl:flex-row gap-6 p-6">
                        {/* Left sidebar skeleton */}
                        <div className="@2xl:max-w-xs w-full flex-shrink-0 pb-4">
                            {/* Avatar section skeleton */}
                            <div className="flex flex-col items-center mb-6 bg-primary rounded-md overflow-hidden border border-primary">
                                <div className="w-full aspect-square bg-accent animate-pulse border-b border-primary" />
                                <div className="flex items-center space-x-2 my-2">
                                    <div className="h-6 w-32 bg-accent animate-pulse rounded" />
                                </div>
                                <div className="h-4 w-24 bg-accent animate-pulse rounded mb-2" />
                            </div>

                            {/* Details block skeleton */}
                            <Fieldset data-scheme="secondary" className="bg-primary mb-6" legend="Details">
                                <div className="space-y-3">
                                    <div className="flex justify-between">
                                        <div className="h-4 w-24 bg-accent animate-pulse rounded" />
                                        <div className="h-4 w-16 bg-accent animate-pulse rounded" />
                                    </div>
                                    <div className="flex justify-between">
                                        <div className="h-4 w-20 bg-accent animate-pulse rounded" />
                                        <div className="h-4 w-12 bg-accent animate-pulse rounded" />
                                    </div>
                                    <div className="flex justify-between">
                                        <div className="h-4 w-16 bg-accent animate-pulse rounded" />
                                        <div className="h-4 w-20 bg-accent animate-pulse rounded" />
                                    </div>
                                </div>
                            </Fieldset>

                            {/* Links block skeleton */}
                            <Fieldset data-scheme="secondary" className="bg-primary mb-6" legend="Links">
                                <div className="flex space-x-3">
                                    <div className="w-6 h-6 bg-accent animate-pulse rounded" />
                                    <div className="w-6 h-6 bg-accent animate-pulse rounded" />
                                    <div className="w-6 h-6 bg-accent animate-pulse rounded" />
                                </div>
                            </Fieldset>

                            {/* Achievements block skeleton */}
                            <Fieldset data-scheme="secondary" className="bg-primary mb-6" legend="Achievements">
                                <div className="grid grid-cols-7 gap-2">
                                    {Array.from({ length: 7 }).map((_, i) => (
                                        <div key={i} className="aspect-square bg-accent animate-pulse rounded" />
                                    ))}
                                </div>
                            </Fieldset>
                        </div>

                        {/* Right content skeleton */}
                        <div className="flex-grow @container">
                            {/* Tabs skeleton */}
                            <div className="bg-primary rounded-md border border-primary mb-6">
                                <div className="p-6 space-y-4">
                                    <div className="h-4 w-full bg-accent animate-pulse rounded" />
                                    <div className="h-4 w-3/4 bg-accent animate-pulse rounded" />
                                    <div className="h-4 w-1/2 bg-accent animate-pulse rounded" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </ScrollArea>
        </div>
    )
}

const Avatar = (props: { className?: string; src?: string; color?: string }) => {
    return (
        <div className={`overflow-hidden aspect-square bg-${props.color} ${props.className}`}>
            {props.src ? (
                <img className="w-full object-fill" alt="" src={props.src} />
            ) : (
                <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                        d="M20.0782 41.0392H5.42978C4.03134 41.0392 3.1173 40.1642 3.09386 38.7736C3.07823 37.7814 3.07042 36.797 3.10948 35.8048C3.15636 34.6329 3.72668 33.7345 4.74228 33.1798C8.0782 31.3595 11.4299 29.5783 14.7659 27.7658C15.0081 27.633 15.1565 27.758 15.3362 27.8517C18.1878 29.3439 21.0942 29.4689 24.0626 28.2267C24.1485 28.1955 24.2423 28.1721 24.3126 28.1096C24.9298 27.5861 25.4845 27.7971 26.1251 28.1486C29.1173 29.7971 32.1331 31.4143 35.1487 33.0238C36.4534 33.7191 37.094 34.766 37.0706 36.2426C37.0549 37.0785 37.0706 37.9067 37.0706 38.7426C37.0628 40.1254 36.1409 41.0395 34.7659 41.0395H20.0783L20.0782 41.0392Z"
                        fill="#BFBFBC"
                    />
                    <path
                        d="M19.8359 27.0625C17.0859 26.9687 14.8047 25.6094 13.1251 23.1953C10.3751 19.2344 10.7032 13.6093 13.8516 10.0001C17.2735 6.08599 22.9452 6.10943 26.336 10.0469C29.9376 14.2345 29.711 20.8437 25.8126 24.6405C24.2188 26.1952 22.3126 27.0312 19.8362 27.0624L19.8359 27.0625Z"
                        fill="#BFBFBC"
                    />
                </svg>
            )}
        </div>
    )
}

const LikedPosts = ({ profileID }) => {
    const posts = usePosts({
        params: {
            filters: {
                likes: {
                    id: {
                        $eq: profileID,
                    },
                },
            },
        },
    })

    return (
        <ul className="list-none m-0 p-0">
            <PostsTable {...posts} />
        </ul>
    )
}

const Block = ({ title, children, url, className }) => {
    return (
        <Fieldset
            data-scheme="secondary"
            className={`bg-primary ${className}`}
            legend={
                url ? (
                    <Link className="font-semibold group" to={url} state={{ newWindow: true }}>
                        {title}
                        <IconArrowUpRight className="size-4 -mt-px inline-block text-muted group-hover:text-secondary" />
                    </Link>
                ) : (
                    title
                )
            }
        >
            <div>{children}</div>
        </Fieldset>
    )
}

const BodyEditor = ({ values, setFieldValue, bodyKey, initialValue, maxLength }) => {
    return (
        <div className="bg-white dark:bg-accent-dark rounded-md border border-primary overflow-hidden">
            <RichText
                values={values}
                initialValue={initialValue}
                setFieldValue={setFieldValue}
                bodyKey={bodyKey}
                className="h-[400px]"
                maxLength={maxLength}
            />
        </div>
    )
}

const ProfileTabs = ({ profile, firstName, id, isEditing, values, errors, setFieldValue }) => {
    const { appWindow } = useWindow()
    const { user, isModerator } = useUser()
    const isCurrentUser = user?.profile?.id === id
    const [sort, setSort] = useState(sortOptions[0].label)
    const [hasPosts, setHasPosts] = useState(false)
    const posts = usePosts({
        params: {
            sort: sortOptions.find((option) => option.label === sort)?.sort,
            filters: {
                authors: {
                    id: {
                        $eq: id,
                    },
                },
            },
        },
    })

    useEffect(() => {
        if (!hasPosts && posts.posts.length > 0) {
            setHasPosts(true)
        }
    }, [posts])

    const tabs = [
        {
            value: 'bio',
            label: 'Bio',
            content: isEditing ? (
                <BodyEditor
                    values={values}
                    setFieldValue={setFieldValue}
                    bodyKey="biography"
                    initialValue={profile.biography}
                />
            ) : (
                <Markdown className="">{profile.biography || `${firstName} hasn't written a bio yet`}</Markdown>
            ),
        },
        ...((isModerator && isEditing) || profile.readme
            ? [
                  {
                      value: 'readme',
                      label: 'README',
                      content: isEditing ? (
                          <BodyEditor
                              values={values}
                              setFieldValue={setFieldValue}
                              bodyKey="readme"
                              initialValue={profile.readme}
                              maxLength={10000}
                          />
                      ) : (
                          <Markdown className="prose dark:prose-invert prose-sm">{profile.readme}</Markdown>
                      ),
                  },
              ]
            : []),
        {
            value: 'discussions',
            label: 'Discussions',
            content: (
                <>
                    <Questions
                        profileId={id}
                        disclaimer={false}
                        showForm={false}
                        noQuestionsMessage={
                            <p className="prose dark:prose-invert prose-sm max-w-full text-primary m-0">
                                {firstName} hasn't participated in any discussions yet
                            </p>
                        }
                    />
                </>
            ),
        },
        ...(hasPosts
            ? [
                  {
                      value: 'posts',
                      label: 'Posts',
                      content: (
                          <>
                              <div className="flex justify-between items-center mb-4">
                                  <h4 className="text-lg font-bold m-0">All posts</h4>
                                  <Select
                                      groups={[
                                          {
                                              items: sortOptions.map((option) => ({
                                                  label: option.label,
                                                  value: option.label,
                                              })),
                                              label: 'Sort by',
                                          },
                                      ]}
                                      value={sort}
                                      onValueChange={(value) => setSort(value)}
                                  />
                              </div>
                              <PostsTable {...posts} />
                          </>
                      ),
                  },
              ]
            : []),
        ...(isCurrentUser
            ? [
                  {
                      value: 'points',
                      label: 'Points',
                      content: <Points />,
                  },
              ]
            : []),
        // Read-only view of someone else's balance. Mutually exclusive with the block above,
        // so `?tab=points` deep links work for both audiences.
        ...(isModerator && !isCurrentUser
            ? [
                  {
                      value: 'points',
                      label: 'Points',
                      content: (
                          <Points readOnly wallet={profile?.user?.data?.attributes?.wallet} firstName={firstName} />
                      ),
                  },
              ]
            : []),
    ]

    const initialTab = useMemo(() => {
        const params = new URLSearchParams(appWindow?.location?.search)
        return tabs.find((tab) => tab.value === params.get('tab'))?.value || tabs[0].value
    }, [])

    return (
        <div data-scheme="secondary">
            <OSTabs tabs={tabs} defaultValue={initialTab} className="h-auto" triggerDataScheme="primary" />
        </div>
    )
}

const ValidationSchema = Yup.object().shape({
    firstName: Yup.string().required('Required'),
    lastName: Yup.string().required('Required'),
    website: Yup.string().url('Invalid URL').nullable(),
    github: Yup.string().url('Invalid URL').nullable(),
    linkedin: Yup.string().url('Invalid URL').nullable(),
    twitter: Yup.string().url('Invalid URL').nullable(),
    biography: Yup.string().max(3000, 'Please limit your bio to 3,000 characters, you wordsmith!').nullable(),
    country: Yup.string().nullable(),
    location: Yup.string().nullable(),
})

/**
 * The profile's scrolling area, with the full profile (`children`). In the Learn view (your own profile at
 * `?sidenav=learn`), it is the Learn window, with the Learn sidebar, and shows `learnView` instead.
 */
function ProfileFrame({
    isLearnView,
    learnView,
    backgroundImage,
    children,
}: {
    isLearnView: boolean
    learnView: React.ReactNode
    backgroundImage?: { url: string; backgroundSize?: string; backgroundRepeat?: string; backgroundPosition?: string }
    children: React.ReactNode
}) {
    if (isLearnView) {
        return (
            <div className="min-h-0 flex-1">
                <LearnLayout>{learnView}</LearnLayout>
            </div>
        )
    }
    return (
        <ScrollArea
            className="min-h-0 h-full"
            style={
                backgroundImage
                    ? {
                          backgroundImage: `url(${backgroundImage.url})`,
                          backgroundSize: backgroundImage.backgroundSize || 'auto',
                          backgroundRepeat: backgroundImage.backgroundRepeat || 'no-repeat',
                          backgroundPosition: backgroundImage.backgroundPosition || 'center',
                      }
                    : undefined
            }
        >
            {children}
        </ScrollArea>
    )
}

/**
 * Your own profile in the Learn view (`?sidenav=learn`): the picture, Details, Achievements, and Links in a top row,
 * then Activity full width under it, in place of the Bio, Discussions, Posts, and Points tabs. It reuses the full
 * profile's blocks, leaves out the team block, and links to the full profile. See the Learn Home README.
 */
function LearnProfileView({
    id,
    profile,
    name,
    isEditing,
    isCurrentUser,
    isModerator,
    isTeamMember,
    isEditingRole,
    canEditCredit,
    values,
    errors,
    setFieldValue,
    mutate,
}: {
    id: number
    profile: any
    name: string
    isEditing: boolean | undefined
    isCurrentUser: boolean
    isModerator: boolean
    isTeamMember: boolean
    isEditingRole: boolean
    canEditCredit: boolean
    values: any
    errors: any
    setFieldValue: (field: string, value: any) => void
    mutate: () => void
}): JSX.Element {
    return (
        <div data-scheme="primary" className="mx-auto max-w-screen-xl px-4 pb-4 @container">
            <div className="flex flex-col gap-6 p-4">
                <div className="grid gap-x-4 @xl:grid-cols-[12.5rem_1fr] @3xl:grid-cols-[12.5rem_minmax(17rem,1.4fr)_minmax(12rem,1fr)]">
                    {/* A grid item stretches to its row, so the picture grows to the height of Details */}
                    <div className="mx-auto flex w-full max-w-[12.5rem] flex-col">
                        <AvatarBlock
                            profile={profile}
                            isEditing={isEditing}
                            name={name}
                            setFieldValue={setFieldValue}
                            values={values}
                            errors={errors}
                            fill
                        />
                    </div>

                    {(isEditing ||
                        profile.reputation != null ||
                        profile.pineappleOnPizza !== null ||
                        profile.pronouns ||
                        profile.location ||
                        isModerator) && (
                        <Block title="Details">
                            <Details
                                profile={profile}
                                isEditing={isEditing}
                                setFieldValue={setFieldValue}
                                values={values}
                                errors={errors}
                                isTeamMember={isTeamMember}
                                isModerator={isModerator}
                                isEditingRole={isEditingRole}
                                canEditCredit={canEditCredit}
                            />
                        </Block>
                    )}

                    {/* Achievements and Links sit side by side under the picture and Details, and stack in a third
                    column when the window is wide. Achievements comes first there (`order`) */}
                    <div className="grid content-start gap-x-4 @xl:col-span-2 @xl:grid-cols-2 @3xl:col-span-1 @3xl:grid-cols-1">
                        {(isEditing ||
                            profile.github ||
                            profile.twitter ||
                            profile.linkedin ||
                            profile.website ||
                            (profile.discordId && profile.discord)) && (
                            <Block title="Links" className="order-1">
                                <Links
                                    errors={errors}
                                    setFieldValue={setFieldValue}
                                    formValues={values}
                                    profile={profile}
                                    isEditing={isEditing}
                                />
                            </Block>
                        )}

                        {profile.achievements?.length > 0 && (
                            <Block title="Achievements" url={`/community/achievements`}>
                                <AchievementsGrid
                                    achievements={profile.achievements}
                                    profile={profile}
                                    mutate={mutate}
                                />
                            </Block>
                        )}
                        {/* The Learn view leaves out the Bio tabs, so link to the full profile without the Learn sidebar */}
                        <div className="order-2 col-span-full -mt-1">
                            <Link
                                to={`/community/profiles/${id}`}
                                className="inline-flex items-center gap-0.5 text-sm font-semibold text-red dark:text-yellow"
                            >
                                See full profile
                                <IconArrowUpRight className="size-4" />
                            </Link>
                        </div>
                    </div>
                    <div className="col-span-full">
                        {isEditing && <BackgroundImageField setFieldValue={setFieldValue} values={values} />}
                        {isEditing && isCurrentUser && (
                            <Block title="Connected accounts">
                                <ConnectedAccounts hideHeading stacked onDiscordChange={() => mutate()} />
                            </Block>
                        )}
                        {isModerator && isEditing && (
                            <Block title="Special employee things">
                                <ModeratorFields setFieldValue={setFieldValue} values={values} errors={errors} />
                            </Block>
                        )}
                    </div>
                </div>

                <div className="flex-grow @container">
                    <ProfileActivity profileId={id} joinedAt={profile?.createdAt} />
                    {profile.amaEnabled && (
                        <div className="mt-6">
                            <Block title="Comments">
                                <Questions
                                    initialView={'question-form'}
                                    slug={window?.location?.pathname}
                                    profileId={undefined}
                                    showForm
                                    disclaimer={false}
                                    autoFocus={false}
                                />
                            </Block>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default function ProfilePage({ params }: PageProps) {
    const id = parseInt(params.id || params['*'])
    const posthog = usePostHog()
    const { addToast } = useToast()
    const { user, getJwt, isValidating } = useUser()
    const { openSignIn } = useApp()
    const hasLearnSidebar = useHasLearnSidebar()
    const [isEditing, setIsEditing] = useState(false)
    const [giftPopoverOpen, setGiftPopoverOpen] = useState(false)
    const [giftAmount, setGiftAmount] = useState<number>()
    const [giftNote, setGiftNote] = useState('')
    const [giftSubmitting, setGiftSubmitting] = useState(false)
    const [giftConfirming, setGiftConfirming] = useState(false)

    const isCurrentUser = user?.profile?.id === id
    // The Learn view (`?sidenav=learn`) shows only your own profile
    const isLearnView = hasLearnSidebar && isCurrentUser
    const hasAskedToSignIn = useRef(false)
    useEffect(() => {
        if (!hasLearnSidebar || isValidating || isCurrentUser) return
        if (user) {
            // Someone else's profile opens without the Learn sidebar
            navigate(`/community/profiles/${id}`, { replace: true })
        } else if (!hasAskedToSignIn.current) {
            // Signed out: sign in to see your profile in the Learn view
            hasAskedToSignIn.current = true
            openSignIn()
        }
    }, [hasLearnSidebar, isValidating, isCurrentUser, user, id])
    const isModerator = user?.role?.type === 'moderator'
    const canFullyEdit = isCurrentUser || (isModerator && user?.webmaster)
    const canEditRole = isModerator && !isCurrentUser
    const canEditCredit = isEditing && isModerator
    const isEditingProfile = isEditing && canFullyEdit
    const isEditingRole = isEditing && canEditRole

    const profileQuery = qs.stringify(
        {
            populate: {
                avatar: true,
                role: {
                    select: ['type'],
                },
                achievements: {
                    ...(!isCurrentUser
                        ? {
                              filters: {
                                  hidden: {
                                      $ne: true,
                                  },
                              },
                          }
                        : null),
                    populate: {
                        achievement: {
                            populate: {
                                image: true,
                                icon: true,
                                achievement_group: {
                                    populate: {
                                        icon: true,
                                    },
                                },
                            },
                        },
                    },
                },
                teams: {
                    populate: {
                        leadProfiles: true,
                        profiles: {
                            populate: ['avatar', 'teams', 'pronouns'],
                        },
                        crest: true,
                    },
                },
                tShirt: true,
                // Strapi gates the `user` relation to the moderator role, which is what keeps
                // email and the points wallet from leaking to regular members.
                ...(isModerator
                    ? {
                          user: {
                              populate: {
                                  wallet: {
                                      populate: {
                                          transactions: true,
                                      },
                                  },
                                  role: true,
                              },
                          },
                      }
                    : null),
            },
        },
        {
            encodeValuesOnly: true,
        }
    )

    const { data, error, isLoading, mutate } = useSWR<StrapiRecord<ProfileData>>(
        `${process.env.GATSBY_SQUEAK_API_HOST}/api/profiles/${id}?${profileQuery}`,
        async (url) => {
            const jwt = user && (await getJwt())
            const res = await fetch(
                url,
                jwt
                    ? {
                          headers: {
                              Authorization: `Bearer ${jwt}`,
                          },
                      }
                    : undefined
            )
            const { data } = await res.json()
            return data
        }
    )

    if (error) {
        posthog?.capture('squeak error', {
            source: 'ProfilePage',
            error: JSON.stringify(error),
        })
    }

    const handleBlock = async (blockUser: boolean) => {
        if (blockUser) {
            if (confirm('Are you sure you want to block this user and remove all of their posts and replies?')) {
                try {
                    const jwt = await getJwt()
                    const response = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/profile/block/${id}`, {
                        method: 'PUT',
                        headers: {
                            Authorization: `Bearer ${jwt}`,
                        },
                    })

                    if (response.ok) {
                        await mutate()
                        addToast({
                            description: (
                                <>
                                    <IconCheck className="text-green size-4 inline-block mr-1" />
                                    User blocked successfully
                                </>
                            ),
                            duration: 3000,
                        })
                    } else {
                        console.error('Failed to block user:', response.status)
                        addToast({
                            description: 'Failed to block user',
                            error: true,
                            duration: 3000,
                        })
                    }
                } catch (err) {
                    console.error(err)
                    addToast({
                        description: 'Failed to block user',
                        error: true,
                        duration: 3000,
                    })
                }
            } else {
                return
            }
        } else {
            try {
                const jwt = await getJwt()
                const response = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/profile/unblock/${id}`, {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${jwt}`,
                    },
                })

                if (response.ok) {
                    await mutate()
                    addToast({
                        description: (
                            <>
                                <IconCheck className="text-green size-4 inline-block mr-1" />
                                User unblocked successfully
                            </>
                        ),
                        duration: 3000,
                    })
                } else {
                    console.error('Failed to unblock user:', response.status)
                    addToast({
                        description: 'Failed to unblock user',
                        error: true,
                        duration: 3000,
                    })
                }
            } catch (err) {
                console.error(err)
                addToast({
                    description: 'Failed to unblock user',
                    error: true,
                    duration: 3000,
                })
            }
        }
    }

    const { attributes: profile } = data || {}
    const { firstName, lastName } = profile || {}

    const name = [firstName, lastName].filter(Boolean).join(' ')
    const isAI = id === Number(process.env.GATSBY_AI_PROFILE_ID)
    const isTeamMember = profile?.teams?.data?.length > 0
    const team = profile?.teams?.data[0]

    // Create a map of team names to crest data for quick lookup
    const teamCrestMap = team?.attributes?.crest?.data
        ? {
              [team.attributes.name]: team.attributes.crest.data.attributes.url,
          }
        : {}

    const { submitForm, isSubmitting, setFieldValue, values, resetForm, errors } = useFormik({
        validationSchema: canFullyEdit ? ValidationSchema : undefined,
        enableReinitialize: true,
        initialValues: {
            website: profile?.website,
            twitter: profile?.twitter,
            linkedin: profile?.linkedin,
            github: profile?.github,
            avatar: getAvatarURL(data),
            firstName: profile?.firstName,
            lastName: profile?.lastName,
            location: profile?.location,
            country: profile?.country,
            pronouns: profile?.pronouns,
            pineappleOnPizza: profile?.pineappleOnPizza,
            biography: profile?.biography,
            images: [],
            readme: profile?.readme,
            height: profile?.height,
            color: profile?.color,
            backgroundImage: profile?.backgroundImage,
            companyRole: profile?.companyRole,
            amaEnabled: profile?.amaEnabled,
            tShirt: profile?.tShirt || { fit: null, size: null, additionalInfo: null },
            userRole: getUserRoleId(profile),
            creditRedemptionEnabled: Boolean(profile?.user?.data?.attributes?.creditRedemptionEnabled),
        },
        onSubmit: async ({ avatar, images, userRole, creditRedemptionEnabled, ...values }) => {
            try {
                posthog?.capture('squeak profile update start', {
                    profileId: id,
                    ...values,
                })

                const currentRole = getUserRoleId(profile)
                const roleChanged = canEditRole && userRole && userRole !== currentRole
                const creditChanged =
                    canEditCredit &&
                    creditRedemptionEnabled !== Boolean(profile?.user?.data?.attributes?.creditRedemptionEnabled)
                if (roleChanged || creditChanged) {
                    const jwt = await getJwt()
                    const userId = profile?.user?.data?.id
                    if (!userId) {
                        addToast({ description: 'Failed to update user', error: true, duration: 3000 })
                        return
                    }
                    const response = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/users/${userId}`, {
                        method: 'PUT',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${jwt}`,
                        },
                        body: JSON.stringify({
                            ...(roleChanged ? { role: userRole } : {}),
                            ...(creditChanged ? { creditRedemptionEnabled } : {}),
                        }),
                    })
                    if (!response.ok) {
                        addToast({ description: 'Failed to update user', error: true, duration: 3000 })
                        return
                    }
                    await mutate()
                    addToast({
                        description: (
                            <>
                                <IconCheck className="text-green size-4 inline-block mr-1" />
                                {roleChanged && creditChanged
                                    ? 'Role and PostHog credit saved'
                                    : roleChanged
                                    ? 'Role saved successfully'
                                    : 'PostHog credit saved'}
                            </>
                        ),
                        duration: 3000,
                    })
                }

                if (!canFullyEdit) return

                const JWT = await getJwt()
                let image = avatar

                if (avatar && typeof avatar === 'object') {
                    const formData = new FormData()
                    formData.append('files', avatar)

                    const uploadedImage = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/upload`, {
                        method: 'POST',
                        body: formData,
                        headers: {
                            Authorization: `Bearer ${JWT}`,
                        },
                    }).then((res) => res.json())

                    if (uploadedImage?.length > 0) {
                        image = uploadedImage[0]
                    }
                }

                const { body: biography } =
                    values.biography && images.length > 0
                        ? await transformValues({ body: values.biography, images }, id, JWT)
                        : {}

                const { body: readme } =
                    values.readme && images.length > 0
                        ? await transformValues({ body: values.readme, images }, id, JWT)
                        : {}

                const body = {
                    data: {
                        ...values,
                        ...((image && typeof image !== 'string') || image === null
                            ? { avatar: image?.id ?? null }
                            : {}),
                        ...(biography ? { biography } : {}),
                        ...(readme ? { readme } : {}),
                    },
                }

                const { data } = await fetch(
                    `${process.env.GATSBY_SQUEAK_API_HOST}/api/profiles/${id}?populate=avatar`,
                    {
                        method: 'PUT',
                        body: JSON.stringify(body),
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${JWT}`,
                        },
                    }
                ).then((res) => res.json())

                if (data) {
                    await mutate()

                    // Show success toast
                    addToast({
                        description: (
                            <>
                                <IconCheck className="text-green size-4 inline-block mr-1" />
                                Profile saved successfully
                            </>
                        ),
                        duration: 3000,
                    })
                }

                posthog?.capture('squeak profile update', {
                    profileId: id,
                    ...values,
                })
            } catch (error) {
                posthog?.capture('squeak error', {
                    source: 'EditProfile.handleSubmit',
                    error: JSON.stringify(error),
                    profileId: id,
                    ...values,
                })

                throw error
            } finally {
                setIsEditing(false)
            }
        },
    })

    const handleGift = async () => {
        if (!giftAmount || !giftNote?.trim()) {
            addToast({
                description: 'Amount and description are required',
                error: true,
                duration: 3000,
            })
            return
        }

        setGiftSubmitting(true)
        try {
            const jwt = await getJwt()
            const response = await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/points/gift`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${jwt}`,
                },
                body: JSON.stringify({
                    profileId: id,
                    amount: giftAmount,
                    note: giftNote.trim(),
                }),
            })

            if (response.ok) {
                addToast({
                    description: (
                        <>
                            <IconCheck className="text-green size-4 inline-block mr-1" />
                            Gift sent successfully
                        </>
                    ),
                    duration: 3000,
                })
                setGiftPopoverOpen(false)
                setGiftAmount(undefined)
                setGiftNote('')
                setGiftConfirming(false)
                mutate()
            } else {
                const data = await response.json()
                addToast({
                    description: data?.error?.message || 'Failed to send gift',
                    error: true,
                    duration: 3000,
                })
            }
        } catch (err) {
            console.error(err)
            addToast({
                description: 'Failed to send gift',
                error: true,
                duration: 3000,
            })
        } finally {
            setGiftSubmitting(false)
            setGiftConfirming(false)
        }
    }

    if (!profile && isLoading) {
        return <ProfileSkeleton />
    } else if (!profile && !isLoading) {
        // if profile wasn't found after loading, show 404 page
        return <NotFoundPage />
    }

    return (
        // No background in the Learn view, so the window's color shows through the Learn window, as on other Learn pages
        <div
            data-scheme="secondary"
            className={`${isLearnView ? '' : 'pt-4 bg-primary '}h-full text-primary flex flex-col`}
        >
            <SEO title={`${name}'s profile - PostHog`} />

            <ProfileFrame
                isLearnView={isLearnView}
                backgroundImage={values.backgroundImage}
                learnView={
                    <LearnProfileView
                        id={id}
                        profile={profile}
                        name={name}
                        isEditing={isEditingProfile}
                        isCurrentUser={isCurrentUser}
                        isModerator={isModerator}
                        isTeamMember={isTeamMember}
                        isEditingRole={isEditingRole}
                        canEditCredit={canEditCredit}
                        values={values}
                        errors={errors}
                        setFieldValue={setFieldValue}
                        mutate={mutate}
                    />
                }
            >
                <div data-scheme="primary" className="mx-auto max-w-screen-xl px-4 pb-4 @container">
                    <div className="flex flex-col @2xl:flex-row gap-6 p-4">
                        <div className="@2xl:max-w-xs w-full flex-shrink-0 pb-4">
                            <AvatarBlock
                                profile={profile}
                                isEditing={isEditingProfile}
                                name={name}
                                setFieldValue={setFieldValue}
                                values={values}
                                errors={errors}
                            />

                            {(isEditingProfile ||
                                profile.reputation != null ||
                                profile.pineappleOnPizza !== null ||
                                profile.pronouns ||
                                profile.location ||
                                isModerator) && (
                                <Block title="Details">
                                    <Details
                                        profile={profile}
                                        isEditing={isEditingProfile}
                                        setFieldValue={setFieldValue}
                                        values={values}
                                        errors={errors}
                                        isTeamMember={isTeamMember}
                                        isModerator={isModerator}
                                        isEditingRole={isEditingRole}
                                        canEditCredit={canEditCredit}
                                    />
                                </Block>
                            )}

                            {(isEditingProfile ||
                                profile.github ||
                                profile.twitter ||
                                profile.linkedin ||
                                profile.website ||
                                (profile.discordId && profile.discord)) && (
                                <Block title="Links">
                                    <Links
                                        errors={errors}
                                        setFieldValue={setFieldValue}
                                        formValues={values}
                                        profile={profile}
                                        isEditing={isEditingProfile}
                                    />
                                </Block>
                            )}

                            {profile.achievements?.length > 0 && (
                                <Block title="Achievements" url={`/community/achievements`}>
                                    <AchievementsGrid
                                        achievements={profile.achievements}
                                        profile={profile}
                                        mutate={mutate}
                                    />
                                </Block>
                            )}
                            {isEditingProfile && <BackgroundImageField setFieldValue={setFieldValue} values={values} />}
                            {isEditingProfile && isCurrentUser && (
                                <Block title="Connected accounts">
                                    <ConnectedAccounts hideHeading stacked onDiscordChange={() => mutate()} />
                                </Block>
                            )}
                            {isModerator && isEditingProfile && (
                                <Block title="Special employee things">
                                    <ModeratorFields setFieldValue={setFieldValue} values={values} errors={errors} />
                                </Block>
                            )}
                        </div>

                        <div className="flex-grow @container">
                            <ProfileTabs
                                profile={profile}
                                firstName={firstName}
                                id={id}
                                isEditing={isEditingProfile}
                                values={values}
                                errors={errors}
                                setFieldValue={setFieldValue}
                            />
                            {!isAI &&
                                (profile?.teams?.data?.length === 1 ? (
                                    // Single team - use Block (OSFieldset)
                                    <div className="mt-6">
                                        <Block
                                            title={`${profile.teams.data[0].attributes.name} Team`}
                                            url={`/teams/${profile.teams.data[0].attributes.slug}`}
                                            className="pt-6"
                                        >
                                            <div className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @3xl:grid-cols-4 pt-8">
                                                <TeamMembersList self={data} team={profile.teams.data[0]} />
                                            </div>
                                        </Block>
                                    </div>
                                ) : profile?.teams?.data?.length > 1 ? (
                                    // Multiple teams - use OSTabs
                                    <div className="mt-6" data-scheme="secondary">
                                        <OSTabs
                                            tabs={profile.teams.data.map((team) => ({
                                                value: team.attributes.slug,
                                                label: <>{team.attributes.name} Team</>,
                                                content: (
                                                    <div className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @3xl:grid-cols-4">
                                                        <div className="col-span-full border-b border-primary pb-2 mb-10">
                                                            <Link
                                                                to={`/teams/${team.attributes.slug}`}
                                                                state={{ newWindow: true }}
                                                                className="group font-bold flex items-center gap-1 hover:underline"
                                                            >
                                                                {team.attributes.name} Team
                                                                <IconArrowUpRight className="size-3 text-muted group-hover:text-secondary" />
                                                            </Link>
                                                        </div>
                                                        <TeamMembersList self={data} team={team} />
                                                    </div>
                                                ),
                                            }))}
                                            defaultValue={profile.teams.data[0].attributes.slug}
                                            triggerDataScheme="primary"
                                        />
                                    </div>
                                ) : null)}

                            {profile.amaEnabled && (
                                <div className="mt-6">
                                    <Block title="Comments">
                                        <Questions
                                            initialView={'question-form'}
                                            slug={window?.location?.pathname}
                                            profileId={undefined}
                                            showForm
                                            disclaimer={false}
                                            autoFocus={false}
                                        />
                                    </Block>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </ProfileFrame>
            <div className="border-primary sticky border-t bottom-0">
                <HeaderBar
                    showCustomLeft={
                        (isCurrentUser || isModerator) && (
                            <div className="flex gap-2">
                                {isEditing ? (
                                    <>
                                        <OSButton
                                            size="md"
                                            variant="secondary"
                                            onClick={() => {
                                                setIsEditing(false)
                                                resetForm()
                                            }}
                                        >
                                            Cancel
                                        </OSButton>
                                        <OSButton
                                            size="md"
                                            variant="primary"
                                            onClick={submitForm}
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? 'Saving...' : 'Save'}
                                        </OSButton>
                                    </>
                                ) : (
                                    <OSButton size="md" variant="secondary" onClick={() => setIsEditing(true)}>
                                        Edit profile
                                    </OSButton>
                                )}
                            </div>
                        )
                    }
                    rightActionButtons={
                        <>
                            {isModerator && (
                                <div className="flex gap-px">
                                    <Popover
                                        dataScheme="primary"
                                        open={giftPopoverOpen}
                                        onOpenChange={setGiftPopoverOpen}
                                        trigger={
                                            <span>
                                                <OSButton
                                                    asLink
                                                    size="md"
                                                    tooltip={<>Gift this user points</>}
                                                    icon={<IconPresent />}
                                                    iconClassName="size-5"
                                                />
                                            </span>
                                        }
                                        contentClassName="w-80 !p-0 overflow-hidden border border-primary rounded-md"
                                    >
                                        <div className="bg-gradient-to-br from-yellow/20 via-orange/10 to-red/10 p-4 border-b border-primary">
                                            <div className="flex items-center gap-2">
                                                <div className="bg-yellow/30 rounded-full p-2">
                                                    <IconPresent className="size-5 text-orange" />
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold m-0 flex items-center gap-1">
                                                        Gift points to {firstName}
                                                        <IconSparkles className="size-3.5 text-yellow" />
                                                    </h4>
                                                    <p className="text-xs text-secondary m-0">
                                                        Reward great contributions
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-4 pt-2 space-y-2">
                                            <div>
                                                <label
                                                    htmlFor="gift-amount"
                                                    className="text-xs font-semibold text-secondary block mb-1"
                                                >
                                                    Points
                                                </label>
                                                <OSInput
                                                    id="gift-amount"
                                                    direction="column"
                                                    showLabel={false}
                                                    label="Points"
                                                    type="number"
                                                    min={1}
                                                    value={giftAmount}
                                                    onChange={(e) =>
                                                        setGiftAmount(e.target.value ? Number(e.target.value) : '')
                                                    }
                                                    placeholder="How many points?"
                                                />
                                            </div>
                                            <div>
                                                <label
                                                    htmlFor="gift-reason"
                                                    className="text-xs font-semibold  text-secondary block mb-1"
                                                >
                                                    Reason
                                                </label>
                                                <OSInput
                                                    id="gift-reason"
                                                    direction="column"
                                                    showLabel={false}
                                                    label="Reason"
                                                    type="text"
                                                    value={giftNote}
                                                    onChange={(e) => setGiftNote(e.target.value)}
                                                    placeholder="What's this gift for?"
                                                />
                                            </div>
                                            {giftConfirming ? (
                                                <div className="space-y-2">
                                                    <p className="text-sm text-secondary text-center">
                                                        Send{' '}
                                                        <span className="font-bold">
                                                            {giftAmount} point{giftAmount === 1 ? '' : 's'}
                                                        </span>{' '}
                                                        to {profile?.firstName}?
                                                    </p>
                                                    <div className="flex gap-2">
                                                        <OSButton
                                                            size="md"
                                                            variant="secondary"
                                                            onClick={() => setGiftConfirming(false)}
                                                            disabled={giftSubmitting}
                                                            width="full"
                                                        >
                                                            Cancel
                                                        </OSButton>
                                                        <OSButton
                                                            size="md"
                                                            variant="primary"
                                                            onClick={handleGift}
                                                            disabled={giftSubmitting}
                                                            width="full"
                                                        >
                                                            {giftSubmitting ? 'Sending...' : 'Confirm'}
                                                        </OSButton>
                                                    </div>
                                                </div>
                                            ) : (
                                                <OSButton
                                                    size="md"
                                                    variant="primary"
                                                    onClick={() => setGiftConfirming(true)}
                                                    disabled={!giftAmount || !giftNote?.trim()}
                                                    width="full"
                                                >
                                                    Send gift
                                                </OSButton>
                                            )}
                                        </div>
                                    </Popover>
                                    <OSButton
                                        asLink
                                        size="md"
                                        to={`${process.env.GATSBY_SQUEAK_API_HOST}/admin/content-manager/collection-types/plugin::users-permissions.user/${profile?.user?.data?.id}`}
                                        tooltip={
                                            <>
                                                View in Strapi{' '}
                                                <IconExternal className="size-4 text-secondary inline-block relative -top-px" />
                                            </>
                                        }
                                        icon={<IconStrapi />}
                                        iconClassName="size-5"
                                        external
                                    />

                                    <OSButton
                                        size="md"
                                        tooltip={
                                            profile?.user?.data?.attributes?.blocked ? 'Unblock user?' : 'Block user'
                                        }
                                        icon={
                                            profile?.user?.data?.attributes?.blocked ? <IconNoEntry /> : <IconNoEntry />
                                        }
                                        iconClassName="size-5"
                                        className={`${
                                            profile?.user?.data?.attributes?.blocked ? '!bg-red !text-white' : ''
                                        }`}
                                        onClick={() => handleBlock(!profile?.user?.data?.attributes?.blocked)}
                                    />
                                </div>
                            )}
                        </>
                    }
                />
            </div>
        </div>
    )
}

const TeamMembersList = ({ self, team }) => {
    const selfTeammate = team.attributes.profiles.data.find((teammate) => teammate.id === self.id)
    const otherTeammates = team.attributes.profiles.data.filter((teammate) => teammate.id !== self.id)
    const teammates = [selfTeammate, ...otherTeammates].filter(
        (teammate) => teammate?.attributes?.startDate && new Date(teammate.attributes.startDate) <= new Date()
    )

    return (
        <>
            {teammates.map((teammate) => {
                return (
                    <Link key={teammate.id} to={`/community/profiles/${teammate.id}`} state={{ newWindow: true }}>
                        <TeamMember
                            avatar={{
                                url:
                                    teammate.attributes.avatar?.data?.attributes?.url ||
                                    teammate.attributes.avatar?.url,
                            }}
                            firstName={teammate.attributes.firstName}
                            lastName={teammate.attributes.lastName}
                            companyRole={teammate.attributes.companyRole}
                            country={teammate.attributes.country}
                            location={teammate.attributes.location}
                            squeakId={teammate.id}
                            color={teammate.attributes.color || 'yellow'}
                            biography={teammate.attributes.biography || ''}
                            pineappleOnPizza={teammate.attributes.pineappleOnPizza}
                            startDate={teammate.attributes.startDate}
                            isTeamLead={team.attributes?.leadProfiles?.data?.some(
                                ({ id: leadID }) => leadID === teammate.id
                            )}
                        />
                    </Link>
                )
            })}
        </>
    )
}

const AchievementTooltipContent = ({ icon, title, description, iconSize = 'size-16' }) => (
    <>
        <div className="flex justify-center -mx-1.5 -mt-1 mb-2 py-2 bg-accent/50 rounded">
            <img className={iconSize} src={icon} />
        </div>
        <h4 className="text-lg m-0">{title}</h4>
        {description && <p className="m-0 mt-1 text-sm">{description}</p>}
    </>
)

const AchievementGrouped = ({ items, profile, mutate }) => {
    const groupData = items[0].achievement.data.attributes.achievement_group.data.attributes

    if (groupData.tiered && items.length === 1) {
        const { achievement, hidden, id } = items[0]
        return (
            <Achievement {...achievement.data.attributes} id={id} hidden={hidden} profile={profile} mutate={mutate} />
        )
    }

    return (
        <Tooltip
            delay={0}
            side="bottom"
            trigger={
                <span className="relative">
                    <img className="w-full" src={groupData.icon?.data?.attributes?.url} />
                    {items.length > 1 && (
                        <span className="absolute -top-1 -right-1 bg-accent text-primary text-[10px] font-bold rounded-full size-4 flex items-center justify-center border border-primary">
                            x{items.length}
                        </span>
                    )}
                </span>
            }
        >
            <div className="max-w-[220px] text-left">
                <AchievementTooltipContent
                    icon={groupData.icon?.data?.attributes?.url}
                    title={groupData.Title}
                    description={groupData.description}
                    iconSize="size-24"
                />
                <div className="border-t border-primary mt-3 pt-2.5">
                    <p className="text-xs font-semibold opacity-50 m-0 mb-2">Unlocked by</p>
                    <ul className="m-0 p-0 list-none flex flex-col gap-2">
                        {items.map(({ achievement, id }, index) => (
                            <li key={id} className="relative flex items-center gap-2">
                                <div className="size-7 flex-shrink-0 relative">
                                    {index < items.length - 1 && (
                                        <div className="absolute w-px h-full left-1/2 -translate-x-1/2 bg-border dark:bg-border-dark bottom-0 translate-y-1/2" />
                                    )}
                                    <img
                                        className="size-full relative"
                                        src={achievement.data.attributes.icon?.data?.attributes?.url}
                                    />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold m-0 leading-tight">
                                        {achievement.data.attributes.title}
                                    </p>
                                    {achievement.data.attributes.description && (
                                        <p className="text-xs opacity-60 m-0 leading-tight mt-0.5">
                                            {achievement.data.attributes.description}
                                        </p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </Tooltip>
    )
}

const AchievementsGrid = ({ achievements, profile, mutate }) => {
    const groups = useMemo(() => {
        const grouped = achievements.filter((item) => item.achievement?.data?.attributes?.achievement_group?.data)
        return Object.groupBy(grouped, (item) => item.achievement.data.attributes.achievement_group.data.id)
    }, [achievements])

    return (
        <ul className="grid grid-cols-7 gap-2 m-0 p-0 list-none">
            {achievements.map(({ achievement, hidden, id }) => {
                if (!achievement?.data) return null
                const group = achievement.data.attributes?.achievement_group?.data
                if (group) {
                    if (groups[group.id][0].id !== id) return null
                    return (
                        <li key={`group-${group.id}`} className="flex justify-center">
                            <AchievementGrouped items={groups[group.id]} profile={profile} mutate={mutate} />
                        </li>
                    )
                }
                return (
                    <li key={id} className="flex justify-center">
                        <Achievement
                            {...achievement.data.attributes}
                            id={id}
                            hidden={hidden}
                            profile={profile}
                            mutate={mutate}
                        />
                    </li>
                )
            })}
        </ul>
    )
}

const Achievement = ({ title, description, image, icon, id, mutate, profile, ...other }) => {
    const { user, getJwt } = useUser()
    const [hidden, setHidden] = useState(other.hidden)
    const [opacity, setOpacity] = useState(hidden ? 0.6 : 1)
    const isCurrentUser = user?.profile?.id === profile.id
    const handleClick = async (hidden: boolean) => {
        if (isCurrentUser) {
            setHidden(hidden)
            try {
                const jwt = await getJwt()
                const body = {
                    data: {
                        achievements: [
                            ...profile.achievements
                                .filter((achievement) => achievement.id !== id)
                                .map(({ id, hidden }) => ({ id, hidden })),
                            {
                                id,
                                hidden,
                            },
                        ],
                    },
                }
                await fetch(`${process.env.GATSBY_SQUEAK_API_HOST}/api/profiles/${user.profile.id}?populate=avatar`, {
                    method: 'PUT',
                    body: JSON.stringify(body),
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${jwt}`,
                    },
                })
                await mutate()
            } catch (err) {
                console.error(err)
            }
        }
    }

    useEffect(() => {
        setOpacity(hidden ? 0.6 : 1)
    }, [hidden])

    const ImageContainer = isCurrentUser ? 'button' : 'span'

    return (
        <Tooltip
            delay={0}
            side="bottom"
            trigger={
                <ImageContainer
                    onClick={isCurrentUser ? () => handleClick(!hidden) : undefined}
                    onMouseEnter={isCurrentUser ? () => setOpacity(0.8) : undefined}
                    onMouseOut={isCurrentUser ? () => setOpacity(hidden ? 0.6 : 1) : undefined}
                    style={{ opacity }}
                    className={`relative transition-opacity`}
                >
                    <img className="w-full" src={icon?.data?.attributes?.url} />
                </ImageContainer>
            }
        >
            <div className="max-w-[220px] text-left">
                <AchievementTooltipContent icon={icon?.data?.attributes?.url} title={title} description={description} />
            </div>
        </Tooltip>
    )
}
