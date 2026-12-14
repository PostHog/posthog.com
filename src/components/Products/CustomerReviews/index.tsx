import React, { useEffect, useState } from 'react'
import { IconCheckCircle, IconStarFilled } from '@posthog/icons'
import Link from 'components/Link'
import CustomerLogo from 'components/CustomerLogo'
import { CallToAction } from 'components/CallToAction'
import { useCustomers } from 'hooks/useCustomers'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { PRODUCT_PANEL, SectionHeading } from 'components/Products/ReaderViewProduct/helpers'

const G2_URL = 'https://www.g2.com/products/posthog/reviews'
const STAR_COUNT = 11
const FILLED_STARS = 5
const MAX_REVIEWS = 3

function useGitHubStars(): number | undefined {
    const [stars, setStars] = useState<number>()
    useEffect(() => {
        fetch('https://api.github.com/repos/PostHog/posthog')
            .then((response) => response.json())
            .then(({ stargazers_count }) => typeof stargazers_count === 'number' && setStars(stargazers_count))
            .catch(() => undefined)
    }, [])
    return stars
}

export default function CustomerReviews(): JSX.Element | null {
    const { handle } = useCurrentProduct() ?? {}
    const { customers } = useCustomers()
    const stars = useGitHubStars()

    const items = Object.values(customers)
        .flatMap((customer) =>
            Object.values(customer.quotes ?? {}).flatMap((person) => {
                const quote = person.products?.[handle]
                return quote ? [{ customer, person, quote }] : []
            })
        )
        .slice(0, MAX_REVIEWS)
    if (items.length === 0) return null

    console.log(items)

    return (
        <div className={PRODUCT_PANEL}>
            <div className="grid gap-10 @3xl:grid-cols-5">
                <div className="@3xl:col-span-2">
                    <SectionHeading>Customer reviews</SectionHeading>
                    <div className="flex gap-1 text-orange" aria-hidden>
                        {Array.from({ length: STAR_COUNT }, (_, index) => (
                            <IconStarFilled
                                key={index}
                                className="size-4"
                                style={{ opacity: Math.max(0.1, 1 - Math.max(0, index - FILLED_STARS + 1) / 6) }}
                            />
                        ))}
                    </div>
                    <p className="m-0 mt-2 min-h-7 text-xl font-semibold">
                        {stars !== undefined && (
                            <>
                                {stars.toLocaleString('en-US')} <span className="text-muted">(GitHub)</span> stars
                            </>
                        )}
                    </p>

                    <div className="my-6 border-t border-primary" />

                    <p className="m-0 text-xl font-semibold">
                        11 out of 10 rating<span className="text-red">*</span>
                    </p>
                    <p className="m-0 mt-2 text-xs leading-relaxed text-muted">
                        *We think we’re an 11/10.
                        <br />
                        <Link to={G2_URL} externalNoIcon className="font-semibold text-red">
                            Our official rating is 4.5/5 on G2
                        </Link>{' '}
                        which we’re choosing to read as ‘room to grow’.
                    </p>

                    <div className="my-6 border-t border-primary" />

                    <p className="m-0 text-base font-semibold">Review this product</p>
                    <p className="m-0 mt-1 text-xs text-muted">Used PostHog? Tell everyone what you think</p>
                    <CallToAction to={G2_URL} externalNoIcon size="md" className="mt-4">
                        Write a review
                    </CallToAction>
                </div>

                <div className="@3xl:col-span-3">
                    <div className="flex items-center justify-between gap-4 border-b border-primary pb-3 text-xs text-muted">
                        <span>
                            {items.length} reviews from our{' '}
                            <Link to="/customers" state={{ newWindow: true }} className="font-semibold underline">
                                customer stories
                            </Link>
                        </span>
                        <span>
                            Sort: <strong className="font-semibold text-secondary">Most helpful</strong>
                        </span>
                    </div>
                    <ul className="m-0 list-none divide-y divide-primary p-0">
                        {items.map(({ customer, person, quote }) => (
                            <li key={`${customer.slug}-${person.name}`} className="py-6">
                                <div className="flex items-start gap-4">
                                    {person.image?.thumb && (
                                        <img
                                            src={person.image.thumb}
                                            alt=""
                                            className="size-14 shrink-0 rounded-full object-cover"
                                        />
                                    )}
                                    <div className="min-w-0 flex-1">
                                        <p className="m-0 text-base font-semibold">{person.name}</p>
                                        <p className="m-0 text-xs text-muted">
                                            {person.role}, {customer.name}
                                        </p>
                                        <p className="m-0 mt-1.5 flex items-center gap-1.5 text-xs text-green">
                                            <IconCheckCircle className="size-4" />
                                            Verified customer
                                        </p>
                                    </div>
                                    <CustomerLogo customer={customer} className="h-6 max-w-32 shrink-0" />
                                </div>
                                <p className="m-0 mt-4 text-sm leading-relaxed text-secondary">{quote}</p>
                                {customer.hasCaseStudy && (
                                    <Link
                                        to={`/customers/${customer.slug}`}
                                        state={{ newWindow: true }}
                                        className="mt-3 inline-block text-xs text-muted underline"
                                    >
                                        Read the full story
                                    </Link>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    )
}
