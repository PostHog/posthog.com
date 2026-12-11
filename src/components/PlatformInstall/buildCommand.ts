/**
 * Single source of truth for how the PostHog wizard command string is assembled.
 *
 * `buildWizardCommand` builds the inline command (the consolidated WizardCommand): the displayed
 * command is always the clean form, while the copied command always pins `-y` and `@latest`.
 * `buildSchemaCommand` handles the schema-driven card, appending an optional subcommand to arbitrary
 * base strings.
 */

// The plain install command for people. hog's wizard does what `@posthog/wizard` does without a subcommand.
// Product subcommands (`mcp add`, `error-tracking`, …) stay on `@posthog/wizard`, because hog wizard has none yet.
export const HOG_WIZARD_COMMAND = 'npx hog wizard'
const HOG_WIZARD_COPY_COMMAND = 'npx -y hog@latest wizard'
// The old plain command. Home still shows it, until the website team moves Home to hog.
export const LEGACY_WIZARD_COMMAND = 'npx @posthog/wizard'
export const LEGACY_WIZARD_COPY_COMMAND = 'npx -y @posthog/wizard@latest'

/**
 * Inline wizard command. Without a subcommand it is `npx hog wizard`. With one, it is `npx @posthog/wizard <subcommand>`.
 * The display is always the clean form; the copy always
 * pins `-y` (auto-confirms the npx prompt) and `@latest` (freshness). There is intentionally no flag
 * to toggle `@latest` — it is always copied, never displayed. The subcommand is appended last, to both.
 *
 * `fullCommand` is the escape hatch for call sites that need to state the whole command themselves
 * (an author writing raw MDX, a non-wizard command). It is shown and copied verbatim — no `-y`, no
 * `@latest`, no subcommand — because the point is that what you typed is what ships. `copyOverride`
 * lets those call sites still copy something different from what they display.
 */
export function buildWizardCommand({
    subcommand,
    fullCommand,
    copyOverride,
}: {
    subcommand?: string
    fullCommand?: string
    copyOverride?: string
}): {
    displayCommand: string
    copyCommand: string
} {
    if (fullCommand) {
        return { displayCommand: fullCommand, copyCommand: copyOverride || fullCommand }
    }
    if (!subcommand) {
        return { displayCommand: HOG_WIZARD_COMMAND, copyCommand: copyOverride || HOG_WIZARD_COPY_COMMAND }
    }
    const tail = ` ${subcommand}`
    return {
        displayCommand: `npx @posthog/wizard${tail}`,
        copyCommand: copyOverride || `npx -y @posthog/wizard@latest${tail}`,
    }
}

/**
 * Schema-based card command: append an optional subcommand to arbitrary base strings
 * (`schema.defaultCommand` / `schema.defaultCopyCommand`). Returns `copyCommand: undefined`
 * when nothing overrides the display so the card copies the displayed text verbatim (preserves the
 * MCP `npx @posthog/wizard mcp add` flow, which has no separate copy string).
 */
export function buildSchemaCommand({
    base,
    copyBase,
    subcommand,
}: {
    base: string
    copyBase?: string
    subcommand?: string
}): { displayCommand: string; copyCommand?: string } {
    const commandSuffix = subcommand ? ` ${subcommand}` : ''
    const displayCommand = `${base}${commandSuffix}`
    const copyCommand = copyBase || subcommand ? `${copyBase ?? base}${commandSuffix}` : undefined
    return { displayCommand, copyCommand }
}
