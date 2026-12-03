# ReportDocsIssue

A "Feedback" popover for docs pages, shown left of Copy page by `ReaderView`. Anyone can use it, signed in or not.

```tsx
<ReportDocsIssue path={appWindow?.path ?? pathname} />
```

It renders only on `/docs/` paths. It captures the same `docs_page_review` and `docs_page_feedback` events as `DocsPageSurvey`, with the same properties, so anything that reads the survey reads this too. Knowledge Writer reads "Could be better" feedback from these events to check the page and fix it.
