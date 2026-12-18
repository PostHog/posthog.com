import useSourcePlatforms from 'hooks/useSourcePlatforms'

const SOURCE_COUNT_ROUNDING = 100

export const SOURCES_URL = '/data-pipelines/sources'

export const useSourceCountLabel = (): string => {
    const count = useSourcePlatforms({ includeUnreleased: true }).length
    // Round down, so the "+" is always true.
    const rounded = Math.floor(count / SOURCE_COUNT_ROUNDING) * SOURCE_COUNT_ROUNDING
    return `${rounded.toLocaleString('en-US')}+`
}
