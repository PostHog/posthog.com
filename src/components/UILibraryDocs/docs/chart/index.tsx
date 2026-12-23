import React from 'react'
import { Snippet } from 'components/UI/Snippet'
import Link from 'components/Link'
import type { ComponentDoc } from '../../types'
import Line from './Line'
import lineSource from '!!../../rawSourceLoader!./Line.tsx?raw'
import Bar from './Bar'
import barSource from '!!../../rawSourceLoader!./Bar.tsx?raw'
import Sparklines from './Sparklines'
import sparklinesSource from '!!../../rawSourceLoader!./Sparklines.tsx?raw'
import Share from './Share'
import shareSource from '!!../../rawSourceLoader!./Share.tsx?raw'

export const doc: ComponentDoc = {
    slug: 'chart',
    importPath: 'components/UI/Chart',
    importNames: ['LineChart', 'BarChart', 'Sparkline', 'PieChart', 'BarList'],
    sourcePath: 'src/components/UI/Chart',
    apiNote:
        'Charts come from @posthog/quill-charts, the PostHog app chart library. The wrapper uses the site theme by default and provides separate classes for the frame and chart. All other props go to the Quill chart.',
    examples: [
        {
            id: 'line',
            title: 'Line chart',
            description:
                'Use a line chart for change over time. Each series is one line. Hover to see the values for a point.',
            Component: Line,
            source: lineSource,
        },
        {
            id: 'bar',
            title: 'Bar chart',
            description: 'Use a bar chart to compare values across categories.',
            Component: Bar,
            source: barSource,
        },
        {
            id: 'sparklines',
            title: 'Sparklines',
            description: 'Use a sparkline for a small trend line next to a number, such as in a stat card.',
            Component: Sparklines,
            source: sparklinesSource,
        },
        {
            id: 'share',
            title: 'Share of a total',
            description: 'Use BarList for a ranked share of a total. Use PieChart only for a few parts of one whole.',
            Component: Share,
            source: shareSource,
        },
    ],
    notes: [
        <>
            The wrapper uses a 16rem frame by default for LineChart, BarChart, ComboChart, TimeSeriesLineChart,
            TimeSeriesBarChart, and PieChart. Pass a height class, such as <Snippet.Inline>{'h-56'}</Snippet.Inline>, to
            change it. Sparkline and BarList have no wrapper height class. A numeric{' '}
            <Snippet.Inline>{'height'}</Snippet.Inline> reserves space when <Snippet.Inline>{'fill'}</Snippet.Inline> is
            not true.
        </>,
        <>
            Series colors come from the site palette in order. Pass <Snippet.Inline>{'color'}</Snippet.Inline> on a
            series only when a color must mean something specific.
        </>,
        <>
            For other charts and props, see the <Link to="https://quill-storybook.pages.dev">Quill Storybook</Link>.
        </>,
    ],
    props: [
        {
            component: 'All charts',
            rows: [
                {
                    name: 'theme',
                    type: 'ChartTheme',
                    defaultValue: 'The site theme',
                    description: 'Overrides the theme that the wrapper reads from the site.',
                },
                { name: 'className', type: 'string', description: 'Adds classes to the outer chart frame.' },
                { name: 'chartClassName', type: 'string', description: 'Adds classes to the chart inside the frame.' },
                {
                    name: '...props',
                    type: 'Quill chart props',
                    description: 'All other props go to the Quill chart of that type.',
                },
            ],
        },
    ],
}
