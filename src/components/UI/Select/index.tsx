import React from 'react'
import { Select as BaseSelect } from '@base-ui/react/select'
import { IconCheck, IconChevronDown } from '@posthog/icons'
import {
    anchoredFieldPopup,
    fieldChevronSizes,
    fieldListItemSizes,
    fieldSizes,
    checkListItem,
    controlLabel,
    fieldAppearanceShape,
    fieldTriggerSurface,
    menuGroupLabel,
    menuSeparator,
    positionerLayer,
} from '../styles'
import type { FieldAppearance, FieldSize } from '../styles'
import { mergeClassName, positionerPropNames, splitProps, toOption, withClassName } from '../utils'
import type { Option, PositionerPropName } from '../utils'
import { inField } from '../Field'
import type { FieldText } from '../Field'
import { TruncatedText } from '../truncation'

const selectPositionerPropNames = [...positionerPropNames, 'alignItemWithTrigger'] as const

const SizeContext = React.createContext<FieldSize>('md')
const AppearanceContext = React.createContext<FieldAppearance>('inset')

export type SelectRootProps<Value, Multiple extends boolean | undefined = false> = BaseSelect.Root.Props<
    Value,
    Multiple
> & {
    size?: FieldSize
    appearance?: FieldAppearance
}

function Root<Value, Multiple extends boolean | undefined = false>({
    size = 'md',
    appearance = 'inset',
    ...props
}: SelectRootProps<Value, Multiple>): JSX.Element {
    return (
        <SizeContext.Provider value={size}>
            <AppearanceContext.Provider value={appearance}>
                <BaseSelect.Root<Value, Multiple> {...props} />
            </AppearanceContext.Provider>
        </SizeContext.Provider>
    )
}

const Label = withClassName(BaseSelect.Label, `cursor-default ${controlLabel}`)

export type SelectTriggerProps = Omit<BaseSelect.Trigger.Props, 'size'> & { size?: FieldSize }

const Trigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(function SelectTrigger(
    { size: ownSize, className, ...props },
    ref
) {
    const contextSize = React.useContext(SizeContext)
    const appearance = React.useContext(AppearanceContext)
    const size = ownSize ?? contextSize
    return (
        <BaseSelect.Trigger
            ref={ref}
            className={mergeClassName(
                `${fieldTriggerSurface(
                    appearance
                )} flex min-w-32 select-none items-center justify-between gap-2 leading-none text-primary outline-none data-[popup-open]:border-[rgb(var(--text-primary)/0.6)] ${
                    fieldSizes[size]
                } ${fieldAppearanceShape[appearance]}`,
                className
            )}
            {...props}
        />
    )
})

const Value = withClassName(
    BaseSelect.Value,
    'truncate data-[placeholder]:text-muted dark:data-[placeholder]:text-[rgb(var(--text-primary)/0.5)]'
)

const Icon = React.forwardRef<HTMLSpanElement, BaseSelect.Icon.Props>(function SelectIcon(
    { className, children, ...props },
    ref
) {
    const size = React.useContext(SizeContext)
    return (
        <BaseSelect.Icon ref={ref} className={mergeClassName('flex shrink-0 text-secondary', className)} {...props}>
            {children ?? <IconChevronDown className={fieldChevronSizes[size]} />}
        </BaseSelect.Icon>
    )
})

const selectPopup = `${anchoredFieldPopup} group data-[side=none]:min-w-[calc(var(--anchor-width)+2rem)]`

const scrollArrow =
    'z-[1] flex h-4 w-full cursor-default items-center justify-center rounded-md bg-primary text-secondary'

export type SelectPopupProps = BaseSelect.Popup.Props &
    Pick<BaseSelect.Positioner.Props, PositionerPropName | 'alignItemWithTrigger'> & {
        container?: BaseSelect.Portal.Props['container']
    }

const Popup = React.forwardRef<HTMLDivElement, SelectPopupProps>(function SelectPopup(
    { className, children, container, ...props },
    ref
) {
    const [positionerProps, popupProps] = splitProps(props, selectPositionerPropNames)

    return (
        <BaseSelect.Portal container={container}>
            <BaseSelect.Positioner sideOffset={4} {...positionerProps} className={positionerLayer}>
                <BaseSelect.Popup
                    ref={ref}
                    data-scheme="primary"
                    className={mergeClassName(selectPopup, className)}
                    {...popupProps}
                >
                    <BaseSelect.ScrollUpArrow className={`${scrollArrow} top-0`}>
                        <IconChevronDown className="size-4 rotate-180" />
                    </BaseSelect.ScrollUpArrow>
                    <BaseSelect.List className="max-h-[var(--available-height)] scroll-py-6 overflow-y-auto p-1">
                        {children}
                    </BaseSelect.List>
                    <BaseSelect.ScrollDownArrow className={`${scrollArrow} bottom-0`}>
                        <IconChevronDown className="size-4" />
                    </BaseSelect.ScrollDownArrow>
                </BaseSelect.Popup>
            </BaseSelect.Positioner>
        </BaseSelect.Portal>
    )
})

const Item = React.forwardRef<HTMLDivElement, BaseSelect.Item.Props>(function SelectItem(
    { className, children, ...props },
    ref
) {
    const size = React.useContext(SizeContext)
    return (
        <BaseSelect.Item
            ref={ref}
            className={mergeClassName(`${checkListItem} ${fieldListItemSizes[size]}`, className)}
            {...props}
        >
            <BaseSelect.ItemIndicator className="col-start-1 flex">
                <IconCheck className="size-4" />
            </BaseSelect.ItemIndicator>
            <BaseSelect.ItemText className="col-start-2 min-w-0">
                <TruncatedText>{children}</TruncatedText>
            </BaseSelect.ItemText>
        </BaseSelect.Item>
    )
})

const GroupLabel = withClassName(BaseSelect.GroupLabel, `${menuGroupLabel} pl-8`)

const Separator = withClassName(BaseSelect.Separator, menuSeparator)

export type SelectOption<Value> = Option<Value>

export type SelectOptionGroup<Value> = { label: React.ReactNode; options: readonly (Value | Option<Value>)[] }

type SelectEntry<Value> = Value | Option<Value> | SelectOptionGroup<Value> | 'separator'

function isOptionGroup<Value>(option: SelectEntry<Value>): option is SelectOptionGroup<Value> {
    return typeof option === 'object' && option !== null && 'options' in option
}

export type SelectProps<Value> = Omit<SelectRootProps<Value>, 'items' | 'children'> &
    FieldText & {
        options: readonly SelectEntry<Value>[]
        placeholder?: React.ReactNode
        className?: string
        'aria-label'?: string
    }

function OptionsSelect<Value>({
    options,
    label,
    description,
    error,
    validate,
    placeholder,
    className,
    'aria-label': ariaLabel,
    ...props
}: SelectProps<Value>): JSX.Element {
    const { groups, items } = React.useMemo(() => {
        const groups = options.map((option) => {
            if (option === 'separator') return { separator: true, label: undefined, items: [] }
            return isOptionGroup(option)
                ? { separator: false, label: option.label, items: option.options.map(toOption) }
                : { separator: false, label: undefined, items: [toOption(option as Value | Option<Value>)] }
        })
        return { groups, items: groups.flatMap((group) => group.items) }
    }, [options])
    const itemOf = (item: Option<Value>): JSX.Element => (
        <Item key={String(item.value)} value={item.value} disabled={item.disabled}>
            {item.label}
        </Item>
    )
    return inField(
        { label, description, error, validate },
        <Root<Value> items={items} {...props}>
            <div className="flex flex-col items-start gap-1">
                {label && <Label>{label}</Label>}
                <Trigger className={className} aria-label={ariaLabel}>
                    <Value placeholder={placeholder} />
                    <Icon />
                </Trigger>
            </div>
            <Popup>
                {groups.map((group, index) =>
                    group.separator ? (
                        <Separator key={index} />
                    ) : group.label === undefined ? (
                        group.items.map(itemOf)
                    ) : (
                        <BaseSelect.Group key={index}>
                            <GroupLabel>{group.label}</GroupLabel>
                            {group.items.map(itemOf)}
                        </BaseSelect.Group>
                    )
                )}
            </Popup>
        </Root>,
        true
    )
}

export const Select = Object.assign(OptionsSelect, {
    Root,
    Label,
    Trigger,
    Value,
    Icon,
    Popup,
    Item,
    Group: BaseSelect.Group,
    GroupLabel,
    Separator,
})
