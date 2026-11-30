import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { buildFaqStructuredData, parseFaqEntries } from './faqStructuredData.ts'

test('turns each ### heading into a question with a plain-text answer', () => {
    const mdx = `---
title: FAQ
---

Intro text that is not an answer.

## Pricing

### Is it free?

Yes, **mostly**. Put it in your \`<head>\`. See [pricing](/pricing).

- One
- Two

### Empty question?

<p className="x"><Widget /></p>

## Company

### Who founded it?

James and Tim.
`
    assert.deepEqual(parseFaqEntries(mdx), [
        { question: 'Is it free?', answer: 'Yes, mostly. Put it in your head. See pricing. One Two' },
        { question: 'Who founded it?', answer: 'James and Tim.' },
    ])
})

test('reads the summary of each details block as a question', () => {
    const mdx = `## Pricing

<details id="does-posthog-charge-per-seat">
  <summary>Does PostHog charge per seat?</summary>

No. Your **whole team** can use [PostHog](/pricing).

</details>

<details id="is-there-a-startup-program">
  <summary>Is there a startup program?</summary>

Yes.

</details>

<details id="how-do-i-install-it">
  <summary>How do I install it?</summary>

Run this:

\`\`\`bash
npx -y @posthog/wizard@latest
\`\`\`

</details>

## Company
`
    assert.deepEqual(parseFaqEntries(mdx), [
        { question: 'Does PostHog charge per seat?', answer: 'No. Your whole team can use PostHog.' },
        { question: 'Is there a startup program?', answer: 'Yes.' },
        { question: 'How do I install it?', answer: 'Run this: npx -y @posthog/wizard@latest' },
    ])
})

test('returns no structured data when there are no questions', () => {
    assert.equal(buildFaqStructuredData('Just a paragraph.'), undefined)
})

test('every question on /faq has an answer in the structured data', () => {
    const mdx = fs.readFileSync(new URL('../../contents/faq.mdx', import.meta.url), 'utf8')
    const questions = mdx.split('\n').filter((line) => /^\s*<summary>/.test(line) || line.startsWith('### '))
    const data = buildFaqStructuredData(mdx) as {
        mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }>
    }

    assert.equal(data.mainEntity.length, questions.length)
    for (const entity of data.mainEntity) {
        assert.ok(entity.acceptedAnswer.text.length > 20, entity.name)
        assert.ok(!/[<>]|\]\(/.test(entity.acceptedAnswer.text), entity.name)
    }
})
