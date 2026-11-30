# FaqAccordion

Two small MDX components that turn an FAQ written in MDX into the shared site accordion (the same one
the `/mcp` FAQ uses). The Plain template (`src/templates/Plain.js`) exposes them to MDX.

```mdx
<FaqGroup>
<FaqQuestion question="Is PostHog free?">

Yes, for most teams. Every product has a free allowance that resets every month.

</FaqQuestion>
</FaqGroup>
```

Keep a blank line after the opening `<FaqQuestion>` tag and before the closing one, or MDX does not
parse the answer as Markdown.

## Components

| Component | Props | What it does |
| --- | --- | --- |
| `FaqGroup` | `children` | A Radix accordion root (`type="multiple"`). On load, it opens the row that matches the URL hash. |
| `FaqQuestion` | `question`, `children` | One row. The question is the trigger, the children are the answer. |

`faqQuestionId(question)` gives the row id that links use, for example `/faq#is-posthog-free`.

## Crawlers and agents

`AccordionContent` force-mounts every answer, so closed answers are in the HTML, and the `.md` export
includes them. Pages that set `faqSchema: true` in frontmatter also get `FAQPage` structured data,
built from the `FaqQuestion` tags in the raw MDX by `src/lib/faqStructuredData.ts`.
