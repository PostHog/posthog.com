# AgentBrief

The page parts for an agent brief: a plain Markdown version of a page for AI agents. `/mcp` and `/slack` use them.

- `AgentLink`: the "Are you an agent? Read the plain version" text. A click calls `onClick`. Without JavaScript, the link opens `mdPath`.
- `AgentView`: shows `brief` in a `<pre>`, with a link to `mdPath` and a back button that calls `onBack`.

```tsx
const [reader, setReader] = useState<'human' | 'agent'>('human')

reader === 'agent' ? (
    <AgentView brief={buildSlackBrief()} mdPath="/slack.md" onBack={() => setReader('human')} />
) : (
    <AgentLink mdPath="/slack.md" onClick={() => setReader('agent')} />
)
```

## Add a brief to a page

1. Write a `build<Page>Brief()` function that returns Markdown. Keep it factual, and link details that change often. See `components/MCPPage/agentBrief.ts` and `components/SlackApp/agentBrief.ts`.
2. Write the file at build time: add a `generate<Page>Md` function in `gatsby/rawMarkdownUtils.ts` and call it in `gatsby/onPostBuild.ts`.
3. Add the page path to the matcher in `middleware.ts`, so an agent that asks for Markdown gets the `.md` file. Add a test in `middleware.test.ts`.
4. On the page, add `<link rel="alternate" type="text/markdown" href="https://posthog.com/<page>.md" />` in `Helmet`, and use `AgentLink` and `AgentView`.
5. Add a test that checks the brief against the docs, and add it to `pnpm test:agent-briefs`.
