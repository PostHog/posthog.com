import React from 'react'
import useProducts from 'hooks/useProducts'
import { NonLinearSlider, nonLinearCurve, reverseNonLinearCurve } from '../PricingSlider/Slider'
import { formatUSD } from '../PricingSlider/pricingSliderLogic'
import { PricingTiers } from '../Plans'
import { NumericFormat } from 'react-number-format'
import AutosizeInput from 'react-input-autosize'
import Audience from 'components/Docs/Audience'
import { tierRows } from './tierRows'
import type { BillingPlan, BillingProduct } from './calculatorLogic'

const AgentPricing = ({ billingData }: { billingData?: BillingProduct }): JSX.Element | null => {
    const paidPlan = billingData?.plans?.find((plan: BillingPlan) => plan.tiers)
    const tiers = paidPlan?.tiers
    if (!billingData || !paidPlan || !tiers?.length) return null

    const unit: string = paidPlan.unit || billingData.unit
    const units = unit === 'GB' ? unit : `${unit}s`
    const freeTier = tiers.find((tier) => parseFloat(tier.unit_amount_usd) === 0 && tier.up_to !== null)
    const paidPrices = new Set(
        tiers.filter((tier) => parseFloat(tier.unit_amount_usd) > 0).map((tier) => tier.unit_amount_usd)
    )
    const { volumeHeader, rows } = tierRows(tiers, unit)

    return (
        <Audience.Agents>
            <p>
                {billingData.name} bills per {unit}.
                {freeTier && ` The first ${freeTier.up_to?.toLocaleString('en-US')} ${units} each month are free.`}
                {paidPrices.size > 1 && ` The price per ${unit} drops as volume grows.`} Prices for every product are in{' '}
                <a href="/pricing.md">pricing.md</a>.
            </p>
            <table>
                <thead>
                    <tr>
                        <th>{volumeHeader}</th>
                        <th>Price per {unit}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(({ volume, price }) => (
                        <tr key={volume}>
                            <td>{volume}</td>
                            <td>{price}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Audience.Agents>
    )
}

export default function SingleProductPricing({ productType }: { productType: string }) {
    const { products, setVolume } = useProducts()
    const activeProduct = products.find((product) => product.type === productType) || products[0]
    const { type, cost, volume, billingData, slider, costByTier } = activeProduct

    return (
        <>
            <Audience.Humans>
                <div className="w-full flex-1 max-w-4xl pb-2 px-8 rounded-md border-primary border">
                    <div className="mb-6">
                        <div className="grid grid-cols-8">
                            <div className="col-span-6">
                                <p className="mb-2">
                                    <NumericFormat
                                        inputClassName="bg-transparent text-center focus:ring-0 focus:border-red dark:focus:border-yellow focus:bg-white dark:focus:bg-accent-dark font-code max-w-[103px] text-sm border border-light hover:border-button dark:border-dark rounded-sm py-1 px-0 min-w-[25px] px-1"
                                        value={volume}
                                        thousandSeparator=","
                                        onValueChange={({ floatValue }) => setVolume(type, floatValue || 0)}
                                        customInput={AutosizeInput}
                                    />{' '}
                                    <span className="opacity-70 text-sm">{billingData.unit}s/month</span>
                                </p>
                            </div>
                            <div className="col-span-2 text-right pr-3">
                                <p className="font-semibold mb-0">{formatUSD(cost)}</p>
                            </div>
                            {slider && (
                                <div className="col-span-full pr-1.5">
                                    <NonLinearSlider
                                        stepsInRange={100}
                                        marks={slider.marks}
                                        min={slider.min}
                                        max={slider.max}
                                        onChange={(value) => setVolume(type, reverseNonLinearCurve(value))}
                                        value={nonLinearCurve(volume || 0)}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="mt-8 p-1 border border-border dark:border-dark rounded-md hidden @md:block">
                            <PricingTiers
                                plans={[{ tiers: costByTier }]}
                                unit={billingData.unit}
                                type={type}
                                showSubtotal
                            />
                        </div>
                    </div>
                </div>
            </Audience.Humans>
            <AgentPricing billingData={billingData} />
        </>
    )
}
