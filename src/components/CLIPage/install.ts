// One source for the install commands. The page shows them, and the agent brief (/cli.md) lists them.
// agentBrief.test.ts fails when a command is no longer in the docs (contents/docs/error-tracking/_snippets/cli/hog-install.mdx).

export const INSTALL_OPTIONS = [
    { file: 'macOS/Linux', language: 'bash', code: 'curl -fsSL https://posthog.com/install.sh | sh' },
    { file: 'Windows', language: 'bash', code: 'irm https://posthog.com/install.ps1 | iex' },
    { file: 'Homebrew', language: 'bash', code: 'brew install posthog/tap/hog' },
    { file: 'npm', language: 'bash', code: 'npm install -g hog' },
]

// The prompt that a person pastes into a coding agent. The script tells the agent to install hog and run `hog setup`.
export const AGENT_PROMPT = 'Set up PostHog with https://posthog.com/install.sh'
