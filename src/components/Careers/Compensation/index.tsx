import React, { useState } from 'react'
import Link from 'components/Link'
import { Logo } from '@posthog/brand/logo'
import { regionsFor, useCompensation } from 'components/CompensationCalculator'
import { sfBenchmark } from 'components/CompensationCalculator/compensation_data/sf_benchmark'
import { levelModifier } from 'components/CompensationCalculator/compensation_data/level_modifier'
import { stepModifier } from 'components/CompensationCalculator/compensation_data/step_modifier'
import { Button } from 'components/UI/Button'
import { Card } from 'components/UI/Card'
import { Select } from 'components/UI/Select'
import { Combobox } from 'components/UI/Combobox'
import { Emphasis } from 'components/UI/Emphasis'
import { hiringRestrictionLabels, hiringRestrictions } from '../../../data/hiringRestrictions'
import { allCountries } from '../../../data/countries'

type OptionNote = { label: string; disabled: boolean }

const NO_PAY_DATA = 'No pay data yet'

const equityTerms = [
    {
        title: '10 years to exercise your options',
        subtitle: '(if you leave)',
        description: 'Most companies give you 90 days.',
    },
    {
        title: 'Double-trigger acceleration',
        description: "You receive all your options in the event you're let go due to the company being acquired.",
    },
    {
        title: 'Employee secondaries',
        subtitle: '(when offered)',
        description:
            'In 2024, we held our first secondary for early employees to sell some of their shares. We executed our first tender offer in 2025, and plan to do more.',
    },
]

const slipLine = 'border-[rgb(var(--text-primary)/0.75)]'

const SlipHeader = ({ children, note }: { children: React.ReactNode; note?: string }) => (
    <div className={`flex items-baseline gap-3 border-b-2 ${slipLine} bg-accent px-4 py-1`}>
        <span className="text-xs font-bold uppercase tracking-wide">{children}</span>
        {note && <span className="text-xs text-secondary">{note}</span>}
    </div>
)

const SlipRow = ({ children }: { children: React.ReactNode }) => (
    <div
        className={`grid auto-cols-fr grid-flow-col border-b-2 ${slipLine} [&>*+*]:border-l-2 [&>*]:border-[rgb(var(--text-primary)/0.75)]`}
    >
        {children}
    </div>
)

const SlipSelect = ({
    label,
    value,
    options,
    onChange,
    display = (option) => option,
}: {
    label: string
    value: string | null
    options: string[]
    onChange: (value: string | null) => void
    display?: (option: string) => string
}) => (
    <Select.Root
        appearance="line"
        items={options.map((option) => ({ value: option, label: display(option) }))}
        value={value}
        onValueChange={onChange}
    >
        <Select.Trigger
            aria-label={label}
            className={`h-10 w-full min-w-0 rounded-none border-0 bg-transparent px-4 text-[15px] shadow-none hover:bg-accent ${slipLine}`}
        >
            <Select.Value />
            <Select.Icon />
        </Select.Trigger>
        <Select.Popup>
            {options.map((option) => (
                <Select.Item key={option} value={option}>
                    {display(option)}
                </Select.Item>
            ))}
        </Select.Popup>
    </Select.Root>
)

const countryNotes = (countriesWithPayData: string[]): { [country: string]: OptionNote } =>
    Object.fromEntries(
        allCountries.flatMap((country) => {
            const restriction = hiringRestrictions[country]
            if (restriction) {
                return [
                    [
                        country,
                        {
                            label: hiringRestrictionLabels[restriction.reason],
                            disabled: restriction.reason !== 'contractors' || !countriesWithPayData.includes(country),
                        },
                    ],
                ]
            }
            return countriesWithPayData.includes(country) ? [] : [[country, { label: NO_PAY_DATA, disabled: true }]]
        })
    )

const SlipCombobox = ({
    label,
    value,
    options,
    onChange,
    notes = {},
}: {
    label: string
    value: string | null
    options: string[]
    onChange: (value: string | null) => void
    notes?: { [option: string]: OptionNote }
}) => {
    const [searching, setSearching] = useState(false)
    const items = searching ? options : options.filter((option) => !notes[option]?.disabled)
    return (
        <Combobox.Root
            items={items}
            value={value}
            onValueChange={(next: string | null) => next && onChange(next)}
            onInputValueChange={(_, { reason }) => setSearching(reason === 'input-change')}
        >
            <Combobox.InputGroup
                appearance="line"
                className={`h-10 w-full min-w-0 rounded-none border-0 bg-transparent px-4 shadow-none hover:bg-accent has-[:focus-visible]:border-[rgb(var(--text-primary)/0.75)] has-[:focus-visible]:bg-accent has-[:focus-visible]:shadow-none ${slipLine}`}
            >
                <Combobox.Input aria-label={label} className="text-[15px]" />
            </Combobox.InputGroup>
            <Combobox.Popup>
                <Combobox.Empty>No matches</Combobox.Empty>
                <Combobox.List>
                    {(option: string) => {
                        const note = notes[option]
                        return (
                            <Combobox.Item key={option} value={option} disabled={note?.disabled}>
                                {option}
                                {note && <span className="ml-2 text-xs text-secondary">{note.label}</span>}
                            </Combobox.Item>
                        )
                    }}
                </Combobox.List>
            </Combobox.Popup>
        </Combobox.Root>
    )
}

export const PaySlip = ({ role, className = 'shadow-2xl' }: { role?: string; className?: string }) => {
    const { job, country, region, level, step, setItem, countries, salaryRange, compactSalaryRange } = useCompensation(
        role || 'Product Engineer'
    )

    return (
        <Card.Root appearance="solid" padding="none" className={`ph-no-capture @container p-5 @xl:p-7 ${className}`}>
            <div className="flex items-start justify-between gap-4">
                <h3 className="m-0 text-2xl font-bold leading-tight @xl:text-3xl">
                    <span className="text-secondary">Calculate your</span> pay slip
                </h3>
                <Logo layout="logomark" variant="mono" className="h-8 w-auto shrink-0" />
            </div>
            {!role && (
                <p className="mb-4 mt-3 text-sm text-secondary">
                    Use our{' '}
                    <Link
                        to="/handbook/people/compensation"
                        state={{ newWindow: true }}
                        className="text-primary underline"
                    >
                        full salary calculator
                    </Link>{' '}
                    to see what you'll make here. Know your approximate starting salary before you even apply.
                </p>
            )}
            <div className={`border-2 border-b-0 ${slipLine} ${role ? 'mt-4' : ''}`}>
                {!role && (
                    <>
                        <SlipHeader>Role</SlipHeader>
                        <SlipRow>
                            <SlipCombobox
                                label="Role"
                                value={job}
                                options={Object.keys(sfBenchmark)}
                                onChange={setItem('job')}
                            />
                        </SlipRow>
                    </>
                )}
                <SlipHeader note="(based on market rates)">Location</SlipHeader>
                <SlipRow>
                    <SlipCombobox
                        label="Country"
                        value={country}
                        options={allCountries}
                        onChange={setItem('country')}
                        notes={countryNotes(countries)}
                    />
                    <SlipCombobox
                        label="Region"
                        value={region}
                        options={country ? regionsFor(country) : []}
                        onChange={setItem('region')}
                    />
                </SlipRow>
                <SlipHeader>Level</SlipHeader>
                <SlipRow>
                    <SlipSelect
                        label="Level"
                        value={level}
                        options={Object.keys(levelModifier)}
                        onChange={setItem('level')}
                        display={(option) => `${option} (${levelModifier[option]})`}
                    />
                    <SlipSelect
                        label="Step"
                        value={step}
                        options={Object.keys(stepModifier)}
                        onChange={setItem('step')}
                        display={(option) => `${option} (${stepModifier[option][0]} - ${stepModifier[option][1]})`}
                    />
                </SlipRow>
                <SlipHeader>Add ons</SlipHeader>
                <SlipRow>
                    <p className="m-0 px-4 py-2 text-[15px]">Significant equity</p>
                </SlipRow>
                <SlipRow>
                    <p className="m-0 flex items-center bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wide">
                        Total salary estimate
                    </p>
                    <p className="m-0 flex items-center justify-end whitespace-nowrap px-4 py-2 text-right text-base font-bold">
                        <span className="hidden @md:inline">{salaryRange?.join('–')}</span>
                        <span className="@md:hidden">{compactSalaryRange?.join('–')}</span>
                    </p>
                </SlipRow>
            </div>
            <p className="mb-0 mt-4 text-sm text-secondary">
                We are open to paying well beyond these ranges for exceptional talent. So if this is you, please apply.
            </p>
        </Card.Root>
    )
}

const Compensation: React.FC = () => (
    <section id="compensation" className="not-prose @container">
        <div className="grid items-center gap-x-10 gap-y-10 @4xl:grid-cols-[1.25fr_1fr]">
            <div>
                <h2 className="m-0 text-4xl font-bold leading-tight">
                    Let's talk <Emphasis color="green">money</Emphasis>{' '}
                    <span className="whitespace-nowrap text-secondary">(+ equity)</span>
                </h2>
                <p className="mb-6 mt-3 text-base text-secondary">
                    We hire the best talent and pay accordingly. We want everyone to feel invested in the company's
                    success, so we offer equity with very employee-friendly terms.
                </p>
                <h3 className="m-0 mb-4 text-lg font-bold">Really employee-friendly equity terms</h3>
                <ul className="m-0 mb-6 grid list-none gap-4 p-0">
                    {equityTerms.map((term) => (
                        <li key={term.title} className="relative m-0 pl-5">
                            <span
                                aria-hidden="true"
                                className="absolute left-1 top-[0.6em] size-1.5 rounded-full bg-[rgb(var(--text-secondary))]"
                            />
                            <p className="m-0 text-base font-medium">
                                {term.title} {term.subtitle && <span className="text-secondary">{term.subtitle}</span>}
                            </p>
                            <p className="m-0 mt-0.5 text-sm text-secondary">{term.description}</p>
                        </li>
                    ))}
                </ul>
                <Button to="/handbook/people/share-options" state={{ newWindow: true }} size="md">
                    Learn more about share options
                </Button>
            </div>
            <div className="@4xl:order-first">
                <PaySlip />
            </div>
        </div>
    </section>
)

export default Compensation
