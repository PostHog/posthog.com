The `website` team owns all code in posthog.com, a Gatsby site with a desktop-style UI where pages open as windows that people can drag and resize. Four people maintain it, and most pull requests do not need them. For this repository, cut `website` unless the change does one or more of the five things below. This replaces the default rule that keeps an owner whenever what a user sees changes: most changes on this site change what a user sees, and only these need the team.

1. **It significantly changes how the site behaves.** Examples: how buttons, menus, dropdowns, windows, forms, search, or navigation work; routing; what happens on load or on scroll; new client-side tracking or experiments. A one-line fix inside a single page is not significant.
2. **It changes a shared component.** A shared component is one that more than one page or app uses. Changing its props, markup, styles, or behavior changes every page that uses it. Adding a new component that only one page uses is not a shared change.
3. **It makes a significant style or taste decision.** Examples: a new marketing or product page, a new page layout or template, a redesign of an existing page or section, new colors, fonts, or global styles, or a visual change that shows on more than one page.
4. **It changes how the site builds or runs.** Examples: Gatsby config, Gatsby plugins, build scripts, Tailwind config, CI files, or `vercel.json` changes other than redirects.
5. **It adds a dependency, a developer tool, a script, or a `package.json` command,** even when it does not change the site.

Cut `website` for everything else, including:

- Data that a page reads, such as page details, product data, and pricing numbers.
- Menu, sidebar, and nav entries, even when they add, remove, or move an item or change where it links. These live in files such as `src/navs/index.js`, `src/components/TaskBarMenu/menuData.tsx`, and `src/constants/productNavigation.ts`.
- Redirects in `vercel.json`. Other `vercel.json` changes, such as rewrites, headers, and build settings, are case 4.
- Images and other binary files. With no patch to read, do not guess what they change.
- A small fix that stays inside one page or one component that only that page uses.
- Tests, and changes to an existing script that only developers run.
- Repo docs other than `AGENTS.md` and the guides in `agents/`.

When both seem to fit, keep `website`. In the reason, say which of the five cases applies and name the file that shows it, or say in one sentence why none applies.
