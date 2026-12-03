# ReportDocsIssue

A "Something wrong?" popover for docs pages, shown above the title by `ReaderView`. Anyone can use it, signed in or not.

```tsx
<ReportDocsIssue path={appWindow?.path ?? pathname} />
```

It renders nothing on a page Knowledge Writer cannot take a report for: outside `/docs/`, or a path with capitals, such as the SDK type pages. `src/lib/docsReport.ts` holds the rules the form and the function share.

`src/api/docs-report.ts` signs the report and forwards it to Knowledge Writer. It answers 503 until `DOCS_REPORT_URL` and `DOCS_REPORT_SECRET` (a base64 key shared with PostHog) are set, so the form shows a failure instead of dropping a report. It sends the page, the text, and a report id that a retry reuses so Knowledge Writer drops the copy. It sends nothing about the reader.
