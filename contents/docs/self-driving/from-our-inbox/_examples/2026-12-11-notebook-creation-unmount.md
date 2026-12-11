---
category: "Error tracking"
report:
  title: "Notebook creators hit a state error after navigation"
  source: "Error tracking"
  body: >-
    Error tracking caught a state error while opening a newly created notebook.
    The notebook was saved, but opening its editor could close the page that
    started creation before the client finished updating its notebook list.
    The report traced the error to a state read after the editor's asynchronous import.
  suggestedAction: >-
    Read the notebook list before the asynchronous work, and add a regression
    test that closes the original page while the editor loads.
inboxExample:
  reportId: 01a1bcbb-39c1-75a3-af10-6d65e7f8a8a0
  publishedAt: 2026-12-11
  outcome: >-
    The fix captures the notebook list before the asynchronous work and keeps
    the lazy editor import. A regression test covers creation after the model
    unmounts and checks that existing notebooks and Markdown content are preserved.
  pullRequest:
    url: https://github.com/PostHog/posthog/pull/131522
    title: "fix(notebooks): avoid state reads after creation unmounts model"
    mergedAt: 2026-11-10
---
