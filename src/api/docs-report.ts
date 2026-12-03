import { createHmac } from 'crypto'
import { GatsbyFunctionRequest, GatsbyFunctionResponse } from 'gatsby'
import { isValidDocsReportComment, isValidDocsReportId, reportableDocsPathOf } from '../lib/docsReport'

const DELIVERY_TIMEOUT_MS = 8000

const readReport = (body: unknown) => {
    const { path, comment, reportId } = (body ?? {}) as { path?: unknown; comment?: unknown; reportId?: unknown }
    if (typeof path !== 'string' || reportableDocsPathOf(path) !== path) return null
    if (typeof comment !== 'string' || !isValidDocsReportComment(comment.trim())) return null
    if (!isValidDocsReportId(reportId)) return null
    return { reportId, payload: { page_url: `https://posthog.com${path}`, comment: comment.trim() } }
}

const signingKeyOf = (secret: string): Buffer | null => {
    const signingKey = Buffer.from(secret, 'base64')
    return signingKey.length > 0 && signingKey.toString('base64') === secret ? signingKey : null
}

const handler = async (req: GatsbyFunctionRequest, res: GatsbyFunctionResponse) => {
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

    const report = readReport(req.body)
    if (!report) return res.status(400).json({ error: 'Invalid report' })

    const { DOCS_REPORT_URL, DOCS_REPORT_SECRET } = process.env
    const signingKey = signingKeyOf(DOCS_REPORT_SECRET ?? '')
    if (!DOCS_REPORT_URL || !signingKey) {
        console.error('Docs reports need DOCS_REPORT_URL and a base64 DOCS_REPORT_SECRET')
        return res.status(503).json({ error: 'Reports are not configured' })
    }

    const body = JSON.stringify({ type: 'docs_report', ...report.payload })
    const timestampSeconds = Math.floor(Date.now() / 1000)
    const signature = createHmac('sha256', signingKey)
        .update(`${report.reportId}.${timestampSeconds}.${body}`)
        .digest('base64')

    try {
        const delivery = await fetch(DOCS_REPORT_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'webhook-id': report.reportId,
                'webhook-timestamp': String(timestampSeconds),
                'webhook-signature': `v1,${signature}`,
            },
            body,
            signal: AbortSignal.timeout(DELIVERY_TIMEOUT_MS),
        })
        if (!delivery.ok) {
            console.error('Docs report refused with status', delivery.status)
            return res.status(502).json({ error: 'Report was not accepted' })
        }
        return res.status(202).json({ accepted: true })
    } catch (error) {
        console.error('Docs report delivery failed:', error)
        return res.status(502).json({ error: 'Report was not accepted' })
    }
}

export default handler
