---
category: Documentation
report:
  title: A source guide omits a dataset that the connector already supports
  source: Scout · PostHog docs freshness (custom)
  body: >-
    The source guide listed supported resources but left out the interactions dataset.
    A merged connector change exposed the dataset and kept it off by default.
    The scout compared that change with the guide and identified the missing explanation.
  suggestedAction: >-
    Add interactions to the guide and explain that users must turn it on.
    Keep the existing full-refresh guidance.
inboxExample:
  reportId: df21ad4b-b94b-4d3b-8e74-b24201e492fe
  publishedAt: 2026-12-05
  outcome: >-
    The merged documentation change added interactions, explained why it is off by default,
    and told users where to turn it on. Regression tests check the resource list,
    the default setting, and the full-refresh guidance.
  pullRequest:
    url: https://github.com/PostHog/posthog.com/pull/23318
    title: "docs(folk): document the interactions table"
    mergedAt: 2026-12-04
---
