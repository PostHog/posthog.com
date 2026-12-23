# ReportDocsIssue

A "Feedback" popover for docs pages, shown left of Copy page by `ReaderView`. Anyone can use it, signed in or not.

```tsx
<ReportDocsIssue path={appWindow?.path ?? pathname} />
```

It renders only on `/docs/` paths. It captures the same `docs_page_review` and `docs_page_feedback` events as `DocsPageSurvey`, with `source: 'top_button'` where the survey sends `source: 'page_survey'`. Knowledge Writer reads "Could be better" feedback from these events to check the page and fix it.

## Experiment

On docs pages that have the survey, `ReaderView` shows `DocsPageSurvey` to every reader. The `docs-feedback-placement` flag decides if this button shows too:

| Variant | Shows |
| --- | --- |
| `control`, flag off, or flags blocked | `DocsPageSurvey` at the bottom of the page only |
| `test` | This button at the top of the page and `DocsPageSurvey` |

- **Questions:** which control readers use more when both show, and if the button adds feedback or only moves it from the survey.
- **Exposure:** `$feature_flag_called` for `docs-feedback-placement`. Both arms read the flag at the same point on page load.
- **Primary metric:** `docs_page_feedback` count per exposed user, test against control.
- **Usage split:** in the `test` arm, `docs_page_feedback` count broken down by `source`.
- **Audience:** PostHog app users stay in both arms. Most docs readers are app users, and the metric is feedback, not signups.

When the experiment ends, remove the flag check and the control the team does not keep, remove the `source` property if nothing reads it, then archive the flag.
