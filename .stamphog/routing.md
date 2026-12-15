The `website` team owns all code in posthog.com, but only needs to review a subset of all PRs. For this repository, cut `website` unless the change does one or more of the five things below. This replaces the default rule that keeps an owner whenever what a user sees changes: most changes on this site change what a user sees, and only these need the team.

## How to judge

Judge what the change does to the site. Do not judge by the type of a file, its folder, or the size of the diff. Ask these three questions before you look at the five cases.

**Is it one more of something the site already has many of?** The site is full of repeated patterns: customers, authors, logos, cards and links on a page, nav entries, frontmatter fields that a template reads, tests that check a docs page. A change that adds, edits, or removes one entry in a pattern like these is content. It is still content when the entry needs a small file of its own, such as a logo component or a test file, or a few lines in a template or schema to read a new optional field. Cut `website` when the entry uses the behavior and presentation that the other entries already have. The team needs to see a change to the pattern itself, not one more use of it. If the entry, or another part of the diff, does something that one of the five cases covers, that case applies.

**Does it reach a visitor or a developer?** A test does neither. A test that uses the existing test tools and runner is never one of the five cases, whether it is new or it changes what it asserts. A new test tool, runner, or command is case 5.

**Can other pages use it?** You see only the diff, so you cannot count where a file is used. Treat a component, hook, or template as shared when its folder or name does not tie it to one page or one product. Examples: `src/components/ReaderView/`, `src/components/CodeBlock/`, and `src/templates/` are shared; a file in `src/pages/` is not. A change to the markup, styles, props, or behavior of a shared file is case 2, however small. One more entry in a pattern, as described above, is not case 2. This includes the lines in an existing template that read a new optional frontmatter field to show, hide, or fill a part of the page that the template already has.

## The five cases

1. **It significantly changes how the site behaves.** Examples: how buttons, menus, dropdowns, windows, forms, search, or navigation work; routing; what happens on load or on scroll; new client-side tracking or experiments. Judge significance by the effect of the change, not by its line count: a small fix to how one page looks or reads is not significant, but one line that changes where a button goes or what a click does can be.
2. **It changes a shared component.** Changing its props, markup, styles, or behavior changes every page that uses it. Adding a new component that only one page uses is not a shared change.
3. **It makes a significant style or taste decision.** Examples: a new marketing or product page, a new page layout or template, a redesign of an existing page or section, new colors, fonts, or global styles, or a visual change that shows on more than one page. New copy, new links, and items that move between existing groups on a page are not a redesign.
4. **It changes how the site builds or runs.** Examples: Gatsby config, Gatsby plugins, build scripts, Tailwind config, CI files, or `vercel.json` changes other than redirects. A new optional frontmatter field, with the code that reads it into an existing template, is not. A change to how pages are created or which template they use is.
5. **It adds a dependency, a developer tool, a script, or a `package.json` command,** even when it does not change the site.

## Cut `website` for everything else

This includes:

- Data that a page reads, such as page details, product data, pricing numbers, customers, and authors.
- Menu, sidebar, and nav entries, even when they add, remove, or move an item or change where it links. These live in files such as `src/navs/index.js`, `src/components/TaskBarMenu/menuData.tsx`, and `src/constants/productNavigation.ts`.
- Docs pages that are written as components, such as those in `src/pages/docs/`, when the change is to their copy, links, or cards.
- Redirects in `vercel.json`. Other `vercel.json` changes, such as rewrites, headers, and build settings, are case 4.
- Images and other binary files. With no patch to read, do not guess what they change.
- A fix to the copy or appearance of one page, or of a component that only that page uses, when none of the five cases applies.
- Tests that use the existing test tools and runner.
- Changes to an existing script that only developers run, when none of the five cases applies.
- Repo docs other than `AGENTS.md` and the guides in `agents/`.

## When you are not sure

- Not sure if a file is shared: treat it as shared and keep `website`.
- Not sure if a change is significant: it is not. Cut `website`.
- Keep `website` only for a case that you can tie to a named file in the diff. Do not keep the team because a change is large or because it touches code.

In the reason, say which of the five cases applies and name the file that shows it, or say in one sentence why none applies.
