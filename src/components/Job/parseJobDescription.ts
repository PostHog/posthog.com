export interface JobDescriptionSection {
    id: string
    title: string
    html: string
}

const COMPANY_SECTION_TITLES = ['about posthog', 'things we care about']

const SECTION = /<details[^>]*>\s*<summary>\s*<h2[^>]*>([\s\S]*?)<\/h2>\s*<\/summary>([\s\S]*?)<\/details>/g

const LINKEDIN_TAG = /<p>(?:<em>)?#LI-DNI(?:<\/em>)?<\/p>/g
const ACCOMMODATION_NOTE =
    /<p>(?:<em>)?(?:If you have a disability|We are committed to ensuring a fair and accessible interview process)(?:(?!<\/p>)[\s\S])*<\/p>/g
const BLANK_BLOCK = /<(p|div)[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/\1>/g

const cleanHtml = (html: string) =>
    [LINKEDIN_TAG, ACCOMMODATION_NOTE, BLANK_BLOCK].reduce((result, pattern) => result.replace(pattern, ''), html)

const cleanTitle = (html: string) =>
    html
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .trim()
        .replace(/:$/, '')

const isCompanySection = (title: string) => COMPANY_SECTION_TITLES.includes(title.toLowerCase())

export const parseJobDescription = (html: string): JobDescriptionSection[] => {
    const sections = Array.from(html.matchAll(SECTION)).map(([, heading, body]) => ({
        title: cleanTitle(heading),
        html: cleanHtml(body),
    }))
    const roleSections =
        sections.length > 0
            ? sections.filter(({ title }) => !isCompanySection(title))
            : [{ title: 'About the role', html: cleanHtml(html) }]

    return roleSections.map((section, index) => ({ id: `role-${index}`, ...section }))
}
