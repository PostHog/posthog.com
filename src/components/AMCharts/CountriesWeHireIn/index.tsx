import React, { useLayoutEffect, useEffect, useRef, useState } from 'react'
import { hiringRestrictions, hiringRestrictionLabels } from '../../../data/hiringRestrictions'
import type { HiringRestriction, HiringRestrictionReason } from '../../../data/hiringRestrictions'

const reasonColors: { [key in HiringRestrictionReason]: number } = {
    sanctions: 0xf35454, // Red
    'high-cost': 0xb62ad9, // Purple
    contractors: 0xf7a501, // Orange (will have pattern)
    timezone: 0xaaaaaa, // Light gray
}

export default function CountriesWeHireIn({ children }: { children?: JSX.Element }): JSX.Element {
    const chartRef = useRef<HTMLDivElement>(null)
    // amCharts5 is ~1 MiB; load it on demand so it stays out of the always-loaded bundle.
    const [amcharts, setAmcharts] = useState<any>(null)

    useEffect(() => {
        let cancelled = false
        Promise.all([
            import('@amcharts/amcharts5'),
            import('@amcharts/amcharts5/map'),
            import('@amcharts/amcharts5-geodata/worldLow'),
            import('@amcharts/amcharts5/themes/Animated'),
        ]).then(([am5, am5map, worldLow, animated]) => {
            if (!cancelled) {
                setAmcharts({
                    am5,
                    am5map,
                    am5geodata_worldLow: (worldLow as any).default,
                    am5themes_Animated: (animated as any).default,
                })
            }
        })
        return () => {
            cancelled = true
        }
    }, [])

    useLayoutEffect(() => {
        if (!chartRef.current || !amcharts) return
        const { am5, am5map, am5geodata_worldLow, am5themes_Animated } = amcharts

        am5.addLicense('AM5M-1930-8548-3690-4255')

        const root = am5.Root.new(chartRef.current, { renderer: am5.SVGRenderer })
        root.setThemes([am5themes_Animated.new(root)])

        const chart = root.container.children.push(
            am5map.MapChart.new(root, {
                projection: am5map.geoEqualEarth(),
                panX: 'rotateX',
                panY: 'translateY',
                wheelY: 'zoom',
                homeGeoPoint: { latitude: 20, longitude: 0 },
                zoomLevel: 1.2,
            })
        )

        // Add zoom control
        chart.set(
            'zoomControl',
            am5map.ZoomControl.new(root, {
                position: 'absolute',
            })
        )

        // Add background series with rounded edges
        const backgroundSeries = chart.series.unshift(am5map.MapPolygonSeries.new(root, {}))

        backgroundSeries.mapPolygons.template.setAll({
            fill: am5.color(0xf5f5f5),
            stroke: am5.color(0xcccccc),
            strokeWidth: 1,
        })

        backgroundSeries.data.push({
            geometry: am5map.getGeoRectangle(90, 180, -90, -180),
        })

        // Add graticule (grid lines)
        const graticuleSeries = chart.series.push(am5map.GraticuleSeries.new(root, {}))

        graticuleSeries.mapLines.template.setAll({
            stroke: am5.color(0x000000),
            strokeOpacity: 0.1,
        })

        const polygonSeries = chart.series.push(
            am5map.MapPolygonSeries.new(root, {
                geoJSON: am5geodata_worldLow,
                exclude: ['AQ'],
            })
        )

        // Build a map of country codes to restrictions
        const restrictionMap = new Map<string, HiringRestriction>(
            Object.values(hiringRestrictions).map((restriction) => [restriction.code, restriction])
        )

        polygonSeries.mapPolygons.template.setAll({
            toggleKey: 'active',
            interactive: true,
        })

        // Style tooltip with white background and black text
        const tooltip = am5.Tooltip.new(root, {
            getFillFromSprite: false,
            getStrokeFromSprite: false,
            autoTextColor: false,
            pointerOrientation: 'vertical',
        })
        tooltip.get('background')?.setAll({
            fill: am5.color(0xffffff),
            fillOpacity: 1,
            stroke: am5.color(0xcccccc),
            strokeWidth: 1,
        })
        tooltip.label.setAll({
            fill: am5.color(0x000000),
        })
        polygonSeries.set('tooltip', tooltip)

        // Set fill color and pattern based on exclusion reason
        polygonSeries.mapPolygons.template.adapters.add('fill', (_fill, target) => {
            const dataItem = target.dataItem as any
            const id = (dataItem?.dataContext as any)?.id

            const restriction = restrictionMap.get(id)
            if (restriction) {
                return am5.color(reasonColors[restriction.reason])
            }
            return am5.color(0x2f80fa) // Blue for hiring countries
        })

        // Set tooltip based on exclusion reason
        polygonSeries.mapPolygons.template.adapters.add('tooltipHTML', (_html, target) => {
            const dataItem = target.dataItem as any
            const id = (dataItem?.dataContext as any)?.id
            const name = (dataItem?.dataContext as any)?.name

            const checkIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 4px; color: #22c55e;"><polyline points="20 6 9 17 4 12"></polyline></svg>`
            const xIcon = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block; vertical-align: middle; margin-right: 4px; color: #ef4444;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`

            const restriction = restrictionMap.get(id)
            if (restriction) {
                const icon = restriction.reason === 'contractors' ? '' : xIcon
                const marginStyle = restriction.reason === 'contractors' ? '' : 'margin-left: 28px;'
                return `<div class="not-prose" style="color: #000;">${icon}<strong>${name}</strong><br/><span style="${marginStyle}">${
                    restriction.reasonLabel ?? hiringRestrictionLabels[restriction.reason]
                }</span></div>`
            }
            return `<div class="not-prose" style="color: #000;">${checkIcon} We hire from ${name}!</div>`
        })

        polygonSeries.mapPolygons.template.states.create('hover', {
            fill: am5.color(0xff6a00), // PostHog orange on hover
        })

        return () => {
            root.dispose()
        }
    }, [amcharts])

    return (
        <div>
            <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
            <div className="flex flex-wrap gap-2 mt-4 text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue rounded-sm" />
                    <span>Countries we hire from</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow rounded-sm" />
                    <span>Hired as contractors</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red rounded-sm" />
                    <span>US sanctions</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-purple rounded-sm" />
                    <span>High employer costs</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray rounded-sm" />
                    <span>Outside hiring timezone range</span>
                </div>
            </div>
            {children}
        </div>
    )
}
