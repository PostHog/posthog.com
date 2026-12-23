import React from 'react'
import { Radio as BaseRadio } from '@base-ui/react/radio'
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group'
import { cn } from '../../../utils'
import { disabledControl, focusRing, roundControlSurface } from '../styles'
import { toOption, withClassName } from '../utils'
import type { Option } from '../utils'
import { inGroupField, labeledControl } from '../Field'
import type { FieldText } from '../Field'

const StyledRadioGroup = withClassName(BaseRadioGroup, 'flex flex-col gap-2')

const Root = withClassName(
    BaseRadio.Root,
    cn(
        'group flex size-5 shrink-0 items-center justify-center rounded-full',
        roundControlSurface,
        'transition-[border-color] duration-150 ease-out hover:border-orange data-[checked]:border-orange motion-reduce:transition-none',
        disabledControl,
        'data-[disabled]:hover:border-primary',
        focusRing
    )
)

const Indicator = withClassName(
    BaseRadio.Indicator,
    cn(
        'block size-3 scale-50 rounded-full bg-orange opacity-0 forced-colors:border-[6px] forced-colors:border-solid forced-colors:border-[color:Highlight]',
        'transition-[transform,opacity] duration-100 ease-out motion-reduce:transition-none',
        'group-data-[checked]:scale-100 group-data-[checked]:opacity-100 group-data-[checked]:duration-200 group-data-[checked]:ease-[cubic-bezier(0.34,1.56,0.64,1)]'
    ),
    { keepMounted: true }
)

export const Radio = Object.assign(labeledControl(Root, <Indicator />), { Root, Indicator })

export type RadioGroupProps = BaseRadioGroup.Props<string> & FieldText & { options?: readonly (string | Option)[] }

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
    { options, label, description, error, validate, children, ...props },
    ref
) {
    return inGroupField(
        { label, description, error, validate, name: props.name },
        <StyledRadioGroup ref={ref} {...props} />,
        options ? options.map(toOption).map((option) => <Radio key={option.value} {...option} />) : children
    )
})
