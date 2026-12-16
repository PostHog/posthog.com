import useSourcePlatforms from 'hooks/useSourcePlatforms'

const SOURCE_COUNT_ROUNDING = 100

export const SOURCES_URL = '/data-pipelines/sources'

export const useSourceCountLabel = (): string => {
    const count = useSourcePlatforms({ includeUnreleased: true }).length
    const rounded = Math.round(count / SOURCE_COUNT_ROUNDING) * SOURCE_COUNT_ROUNDING
    return `${rounded.toLocaleString('en-US')}+`
}
