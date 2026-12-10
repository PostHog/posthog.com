import React from 'react'
import { graphql, useStaticQuery } from 'gatsby'
import { StickerPineapple, StickerPineappleYes, StickerPineappleNo } from 'components/Stickers/Index'
import { colors } from '@posthog/brand/colors'
import { DefaultTooltip } from '@posthog/quill-charts'
import { LineChart } from 'components/UI/Chart'
import { Card } from 'components/UI/Card'
import { Emphasis } from 'components/UI/Emphasis'
import { RoughAnnotation } from 'components/UI/RoughAnnotation'

type PineappleProfile = { startDate: string | null; pineappleOnPizza: boolean | null }

const FIRST_YEAR = 2020

const formatPercent = (value: number) => `${Math.round(value)}%`

const quarterEnd = (year: number, quarter: number) => new Date(Date.UTC(year, quarter * 3, 1))

const pineappleTrend = (profiles: PineappleProfile[]) => {
    const voters = profiles
        .filter((profile) => profile.startDate && profile.pineappleOnPizza !== null)
        .map((profile) => ({ joined: new Date(profile.startDate as string), yes: profile.pineappleOnPizza }))
    const now = new Date()
    const labels: string[] = []
    const agree: number[] = []
    const disagree: number[] = []
    for (let year = FIRST_YEAR; year <= now.getUTCFullYear(); year++) {
        for (let quarter = 1; quarter <= 4; quarter++) {
            const end = quarterEnd(year, quarter)
            const start = quarterEnd(year, quarter - 1)
            if (start > now) break
            const team = voters.filter((voter) => voter.joined < end)
            if (!team.length) continue
            const yes = Math.round((team.filter((voter) => voter.yes).length / team.length) * 100)
            labels.push(`Q${quarter} ${year}`)
            agree.push(yes)
            disagree.push(100 - yes)
        }
    }
    return { labels, agree, disagree }
}

export const Pizza = () => {
    const {
        allSqueakProfile: { nodes: profiles },
    } = useStaticQuery(graphql`
        {
            allSqueakProfile(filter: { teams: { data: { elemMatch: { id: { ne: null } } } } }) {
                nodes {
                    startDate
                    pineappleOnPizza
                }
            }
        }
    `)

    const trend = pineappleTrend(profiles)
    const agreeSeries = { key: 'agree', label: 'Shockingly agree', data: trend.agree, color: colors.green.core }
    const disagreeSeries = {
        key: 'disagree',
        label: 'Correctly disagree',
        data: trend.disagree,
        color: colors.coral.core,
    }
    const agreeNow = trend.agree[trend.agree.length - 1]
    const disagreeNow = trend.disagree[trend.disagree.length - 1]
    const orderHolds = disagreeNow >= 50

    return (
        <section id="pizza" className="@container mt-16">
            <h2 className="text-4xl font-bold mt-0 mb-2 flex items-center gap-2 flex-wrap leading-tight">
                <StickerPineapple className="inline-block size-10" />
                Pineapple on pizza:{' '}
                <span className="whitespace-nowrap">
                    a house <Emphasis color="tangerine">divided</Emphasis>
                </span>
            </h2>
            <p className="max-w-2xl">
                Everyone at PostHog has an opinion about whether pineapple belongs on pizza (no matter how wrong they
                may be.) If you join, we'll fully expect you to take a stance.
            </p>
            <div className="not-prose mt-4 grid @4xl:grid-cols-[auto_1fr] gap-x-10 gap-y-6 items-center">
                <div>
                    <h3 className="m-0 mb-4 max-w-xs text-lg font-bold">
                        As of today, PostHog{' '}
                        {agreeNow > disagreeNow
                            ? '(sadly) LOVES to defile pizza with fruit.'
                            : 'believes in the true, historical purity of pizza.'}
                    </h3>
                    <div className="flex flex-wrap @4xl:flex-col gap-x-10 gap-y-4">
                        <div className="flex items-center gap-2">
                            <StickerPineappleYes className="size-12" />
                            <div>
                                <p className="m-0 text-2xl font-bold">{agreeNow}%</p>
                                <p className="m-0 text-[15px]">
                                    <strong className="text-green">shockingly AGREE</strong> pineapple belongs on pizza
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <StickerPineappleNo className="size-12" />
                            <div>
                                <p className="m-0 text-2xl font-bold">{disagreeNow}%</p>
                                <p className="m-0 text-[15px]">
                                    <strong className="text-red">CORRECTLY disagree</strong> pineapple belongs on pizza
                                </p>
                            </div>
                        </div>
                    </div>
                    <p className="m-0 mt-6 text-[15px] text-secondary">
                        {orderHolds ? 'Order is holding.' : 'The pineapple people are winning.'} We need{' '}
                        <RoughAnnotation type="underline" color="gray" animateOnScroll>
                            YOU
                        </RoughAnnotation>{' '}
                        {orderHolds ? 'to keep it that way.' : 'to restore order.'}
                    </p>
                </div>
                <Card.Root appearance="solid" className="min-w-0">
                    <LineChart
                        className="h-72"
                        labels={trend.labels}
                        series={[agreeSeries]}
                        tooltip={(context) => (
                            <DefaultTooltip
                                {...context}
                                seriesData={[
                                    ...context.seriesData,
                                    {
                                        series: disagreeSeries,
                                        value: disagreeSeries.data[context.dataIndex],
                                        color: disagreeSeries.color,
                                    },
                                ]}
                                valueFormatter={formatPercent}
                            />
                        )}
                        config={{
                            valueDomain: { min: 0, max: 100 },
                            yTickFormatter: formatPercent,
                            curve: 'linear',
                        }}
                    />
                </Card.Root>
            </div>
        </section>
    )
}
