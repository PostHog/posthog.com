// Knowledge Writer's DocsReport contract (products/knowledge_writer/backend/facade/contracts.py) refuses anything else after a 202.
const REPORTABLE_DOCS_PATH = /^\/docs(\/[a-z0-9_-][a-z0-9._-]*)+$/
const REPORT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export const MAX_DOCS_REPORT_COMMENT_LENGTH = 1000

export const reportableDocsPathOf = (path?: string): string | null => {
    const pathname = (path ?? '').split(/[?#]/)[0].replace(/\/$/, '')
    return REPORTABLE_DOCS_PATH.test(pathname) ? pathname : null
}

export const isValidDocsReportComment = (comment: string): boolean =>
    comment.length > 0 && comment.length <= MAX_DOCS_REPORT_COMMENT_LENGTH && !comment.includes('\u0000')

export const isValidDocsReportId = (reportId: unknown): reportId is string =>
    typeof reportId === 'string' && REPORT_ID.test(reportId)
