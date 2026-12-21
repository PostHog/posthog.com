import React from 'react'
import { Autocomplete as BaseAutocomplete } from '@base-ui/react/autocomplete'
import { Combobox } from '../Combobox'
import type { ComboboxInputGroupProps, ComboboxPopupProps } from '../Combobox'
import { inField } from '../Field'
import type { FieldText } from '../Field'
import { listItem, menuGroupLabel, menuSeparator } from '../styles'
import { iconSlot, mergeClassName, withClassName } from '../utils'
import { truncateTextChildren } from '../truncation'

export type AutocompletePopupProps = ComboboxPopupProps

const InputGroup = Combobox.InputGroup

const Item = React.forwardRef<HTMLDivElement, BaseAutocomplete.Item.Props>(function AutocompleteItem(
    { className, children, ...props },
    ref
) {
    return (
        <BaseAutocomplete.Item ref={ref} className={mergeClassName(`flex px-2.5 ${listItem}`, className)} {...props}>
            {truncateTextChildren(children)}
        </BaseAutocomplete.Item>
    )
})

const GroupLabel = withClassName(BaseAutocomplete.GroupLabel, menuGroupLabel)

const Separator = withClassName(BaseAutocomplete.Separator, menuSeparator)

export type AutocompleteOptionGroup = { label: string; options: readonly string[] }

export type AutocompleteProps = FieldText &
    Pick<ComboboxInputGroupProps, 'size' | 'appearance'> & {
        options: readonly string[] | readonly AutocompleteOptionGroup[]
        value?: string
        defaultValue?: string
        onValueChange?: (value: string) => void
        placeholder?: string
        emptyText?: React.ReactNode
        icon?: React.ReactNode
        className?: string
        disabled?: boolean
        required?: boolean
        name?: string
        'aria-label'?: string
    }

function OptionsAutocomplete({
    options,
    label,
    description,
    error,
    validate,
    placeholder,
    emptyText = 'No results',
    icon,
    size,
    appearance,
    className,
    'aria-label': ariaLabel,
    ...rootProps
}: AutocompleteProps): JSX.Element {
    const itemOf = (option: string): JSX.Element => (
        <Item key={option} value={option}>
            {option}
        </Item>
    )
    const grouped = typeof options[0] === 'object'
    const items = grouped
        ? (options as readonly AutocompleteOptionGroup[]).map((group) => ({ value: group.label, items: group.options }))
        : options
    return inField(
        { label, description, error, validate },
        <BaseAutocomplete.Root items={items as readonly string[]} {...rootProps}>
            <InputGroup size={size} appearance={appearance} className={className}>
                {iconSlot(icon, 'ml-1.5 self-center text-secondary')}
                <Combobox.Input placeholder={placeholder} aria-label={ariaLabel} />
                <Combobox.Clear />
            </InputGroup>
            <Combobox.Popup>
                <Combobox.Empty>{emptyText}</Combobox.Empty>
                <Combobox.List>
                    {grouped
                        ? (group: { value: string; items: readonly string[] }) => (
                              <BaseAutocomplete.Group key={group.value} items={group.items}>
                                  <GroupLabel>{group.value}</GroupLabel>
                                  <BaseAutocomplete.Collection>{itemOf}</BaseAutocomplete.Collection>
                              </BaseAutocomplete.Group>
                          )
                        : itemOf}
                </Combobox.List>
            </Combobox.Popup>
        </BaseAutocomplete.Root>
    )
}

export const Autocomplete = Object.assign(OptionsAutocomplete, {
    Root: BaseAutocomplete.Root,
    InputGroup,
    Input: Combobox.Input,
    Clear: Combobox.Clear,
    Value: BaseAutocomplete.Value,
    Popup: Combobox.Popup,
    List: Combobox.List,
    Status: Combobox.Status,
    Empty: Combobox.Empty,
    Item,
    Group: BaseAutocomplete.Group,
    GroupLabel,
    Separator,
    Row: BaseAutocomplete.Row,
    Collection: BaseAutocomplete.Collection,
    useFilter: BaseAutocomplete.useFilter,
    useFilteredItems: BaseAutocomplete.useFilteredItems,
})
