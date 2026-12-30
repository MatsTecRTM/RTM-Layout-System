# React + TypeScript + Vite

## Responsive navigation

`LayoutShell` pairs a compact header with a permanent, collapsible sidebar on
desktop. The sidebar highlights the current page; collapsed entries without an
icon display the first character of their label. Below the `sm` breakpoint,
“Seitenmenü öffnen” opens an inset drawer with a close button next to the product
name. Selecting a page or dismissing the drawer closes it without changing the
saved desktop collapse preference. The opener remains available when the header
is hidden. The header, sidebar, and product icon surface still accept custom
background colors.

## Mobile app template

`PhoneLayout` is the package's ready-to-use responsive app shell. On phones
(below MUI's `sm` breakpoint) it shows up to four shortcuts and a **Menü** button
in a fixed bottom bar. The button opens the full drawer. On larger screens the
same pages use the regular desktop sidebar instead.

```tsx
import { PhoneLayout, ThemeProvider, useThemeContext } from "@rtm/layout-system"
import { useState } from "react"

const pages = [
  { id: "home", label: "Übersicht" },
  { id: "calendar", label: "Termine" },
  { id: "help", label: "Hilfe" },
]

function AppLayout() {
  const [page, selectPage] = useState("home")
  const { darkMode, toggleTheme } = useThemeContext()

  return (
    <PhoneLayout
      productTitle="Mein Arbeitsbereich"
      pages={pages}
      mobilePageIds={["home", "calendar"]}
      selectedPage={page}
      onSelectPage={selectPage}
      mode={darkMode ? "dark" : "light"}
      onToggleTheme={toggleTheme}
      showFooter={false}
    >
      <h1>{pages.find(({ id }) => id === page)?.label}</h1>
    </PhoneLayout>
  )
}

export default function App() {
  return <ThemeProvider><AppLayout /></ThemeProvider>
}
```

`mobilePageIds` sets shortcut order and can reference a top-level page or its
direct child. Only distinct IDs in `pages` are shown; if none match, the usual
drawer opener remains available. `productTitle` is also the default header
title unless you set `headerTitle`. The same optional `mobilePageIds` prop
works on `LayoutShell` with `variant="sidebar"`. Connect `selectedPage` and
`onSelectPage` to your own router if needed. Add `viewport-fit=cover` to the app's
viewport meta tag to let the template account for device cutouts and the home
indicator.

In the desktop sidebar, a child with its own `children` becomes a collapsible
group (third level); it opens automatically when it contains `selectedPage`.
Header and sidebar use a subtle translucent, blurred surface over the configured
background colours and fall back to the solid colour where `backdrop-filter` is
unsupported or `prefers-reduced-transparency` is set.

Run `npm run dev` in this package to try the interactive example, including a
drawer-only help page and the light/dark toggle.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
