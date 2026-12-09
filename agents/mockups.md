# Component mockups

`pnpm mockup` renders real components to a PNG in about 3 seconds, with no Gatsby server. Use it to see a component or a design option while you work. On a 16-core devbox, `GATSBY_MINIMAL=true pnpm start` takes 776 seconds from a cold cache and 213 seconds from a warm one before you can see anything.

## Mockup or dev server

| Use `pnpm mockup` | Use `pnpm start` |
| --- | --- |
| A component, or a group of components, that renders from props | A full page, a window, or a component that reads GraphQL data or kea logic |
| Design options that you compare in light and dark, at narrow and wide widths | Hover, menus, drag, scroll, and motion |
| A mockup for a discussion or a plan | The before/after screenshots that a visual PR must have (see [browser screenshots](browser-screenshots.md)) |

A mockup does not replace PR screenshots. Only the dev server shows the component inside its window and page.

## Steps

1. Copy `scripts/mockup/example.tsx` to `.mockups/<name>.tsx`. Git ignores the `.mockups/` folder.
2. In the default export, import the real components (`components/...`, `@posthog/icons`) and give them the props for the state you want to see. Do not copy their markup or classes into the mock.
3. Render each state you need:

    ```bash
    pnpm mockup .mockups/<name>.tsx --theme light --width 640
    pnpm mockup .mockups/<name>.tsx --theme dark --width 1440
    ```

    Add `--scheme secondary` or `--scheme tertiary` when the component sits in a window with that `data-scheme`. Tokens such as `bg-primary` change with the scheme. A page with no app template opens in a `tertiary` window.

4. Open the PNG path that the command prints. The default is `.mockups/<name>-<theme>-<width>.png`. Use `--out <file.png>` to write it somewhere else.

If the command exits with an error, read the message that it prints:

- A page error or an empty render shows the error from the page and the known causes: no `useStaticQuery` data, kea logic, or App provider state. Pass the data as props, or use the dev server (`pnpm start`).
- If Chromium does not start, set `PUPPETEER_EXECUTABLE_PATH` to a local Chrome or Chromium. puppeteer 13 has no arm64 build.
- A build error shows only the esbuild message, for example an import that does not resolve.

The harness gives the App provider's settings only the page theme. All other App state keeps the `createContext` defaults in `src/context/App.tsx`.
