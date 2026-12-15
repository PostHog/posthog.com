import React from 'react'

export const benefits = [
    {
        title: 'Unlimited paid time off (25 days minimum!)',
        details:
            "You're required to take at least 25 days off per year. (If you don't, you will be locked out of Slack. Just kidding.) This doesn't come out of your sick leave or generous parental leave.",
    },
    {
        title: 'Training budget',
        details:
            'Pick up new skills on the job with an annual training budget, plus free books and an Audible subscription.',
    },
    {
        title: 'Retirement matching or pension plan',
        details: 'Up to 4% matching through a 401k in the U.S. or an RRSP in Canada',
    },
    {
        title: 'Open-source sponsorship',
        details: 'A monthly budget to sponsor the open-source projects that help you most. No approval needed.',
    },
    {
        title: 'Home office',
        details: 'Get whatever you need to have an ergonomic setup at home so you can do the best work of your life.',
    },
    {
        title: 'Private health, dental, and vision insurance',
        details: 'US, Canada, & UK only',
    },
]

const printed = 'font-code text-[10px] uppercase tracking-[0.12em] opacity-50'

const Field = ({ label, className = '' }: { label: string; className?: string }) => (
    <div className={`flex min-w-0 items-end gap-2 ${className}`}>
        <span className={`${printed} shrink-0`}>{label}</span>
        <span className="mb-1 h-px flex-1 bg-current opacity-30" />
    </div>
)

const CheckedBox = () => (
    <span
        aria-hidden="true"
        className="mt-0.5 flex size-4 shrink-0 items-center justify-center border border-current font-code text-xs font-bold leading-none"
    >
        ✕
    </span>
)

const BenefitsForm = () => (
    <div className="relative mx-auto w-full max-w-2xl -rotate-1 overflow-hidden rounded-sm bg-white text-black shadow-lg ring-1 ring-black/10 dark:bg-accent-dark dark:text-primary dark:ring-white/10">
        <div className="flex items-baseline justify-between gap-4 border-b border-black/15 px-5 py-2 dark:border-white/15">
            <span className={printed}>Form HR-401(b)</span>
            <span className={`${printed} hidden @lg:inline`}>Rev. 03/1998 · Human Resources</span>
        </div>
        <div className="px-5 pb-5 pt-4">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className={`${printed} m-0`}>PostHog, Inc.</p>
                    <h3 className="m-0 mt-1 text-lg font-bold uppercase tracking-wide opacity-50">
                        Standard benefits enrollment
                    </h3>
                </div>
                <span className="mr-2 mt-2 shrink-0 rotate-[8deg] rounded-sm border-2 border-current px-2 py-0.5 font-code text-sm font-bold uppercase tracking-widest text-brand-coral-darker opacity-80 mix-blend-multiply dark:text-brand-coral dark:mix-blend-normal">
                    Approved
                </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3">
                <Field label="Employee" className="col-span-2 @lg:col-span-1" />
                <Field label="Date" className="col-span-2 @lg:col-span-1" />
            </div>
            <p className={`${printed} m-0 mt-5 border-t border-black/15 pt-3 dark:border-white/15`}>
                Section 2 · Benefits elected (check all that apply)
            </p>
            <ul className="m-0 mt-3 grid list-none gap-x-6 gap-y-3 p-0 @lg:grid-cols-2">
                {benefits.map(({ title, details }) => (
                    <li key={title} className="flex gap-2.5">
                        <CheckedBox />
                        <div className="min-w-0">
                            <div className="text-sm font-bold leading-snug">{title}</div>
                            <div className="text-[13px] leading-snug opacity-80">{details}</div>
                        </div>
                    </li>
                ))}
            </ul>
            <div className="mt-6 grid grid-cols-2 gap-x-6">
                <Field label="Signature" />
                <Field label="For office use only" />
            </div>
        </div>
    </div>
)

const BenefitsUsual: React.FC = () => (
    <section id="benefits" className="not-prose @container">
        <div className="grid items-center gap-x-12 gap-y-8 @4xl:grid-cols-[minmax(0,23rem)_minmax(0,1fr)]">
            <div>
                <h2 className="m-0 text-4xl font-bold leading-tight">
                    The <em>boring</em> benefits
                </h2>
                <p className="mb-0 mt-3 max-w-xl text-base text-secondary">
                    Everybody offers healthcare, paid time off, and a laptop, so we organized our benefits by
                    awesomeness. (Would we even be a tech startup without these?)
                </p>
            </div>
            <BenefitsForm />
        </div>
    </section>
)

export default BenefitsUsual
