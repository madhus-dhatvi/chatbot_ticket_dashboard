# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server with HMR
npm run build      # Production build
npm run lint       # ESLint check
npm run preview    # Preview production build locally
```

## Stack

- **React 19** with JSX (no TypeScript)
- **Vite 8** as build tool and dev server
- **React Router 7** for client-side routing (using `createBrowserRouter`)
- **Tailwind CSS 3** for styling (configured via PostCSS; imported in `src/index.css`)
- **Axios** for HTTP requests

## Architecture

This is an early-stage React SPA. Currently only a single route (`/`) exists, rendering `App.jsx`. Routing is set up in `src/main.jsx` via `createBrowserRouter` / `RouterProvider` — add new routes there.

Tailwind is the sole styling mechanism; there are no CSS modules or styled-components. ESLint is configured with `react-hooks` and `react-refresh` plugins enforcing hooks rules and fast-refresh compatibility.
