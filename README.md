# Learning Next.js

A hands-on training project for interns. You solve three real-world scenarios and learn the frontend fundamentals of the Next.js 16 App Router:

- project structure, layouts, route groups and dynamic routes
- navigation and prefetching
- error handling and not-found pages
- image and metadata optimization
- Server and Client Components, and lazy loading
- forms, modals and validation
- data fetching, Suspense and streaming
- rendering strategies: CSR, SSG, SSR and ISR
- `fetch` caching

Server Actions, Route Handlers and authentication are covered in the next track.

## Start here

**Read [PROJECT-OVERVIEW.md](PROJECT-OVERVIEW.md) first.** It describes what you will build: three scenarios (an admin dashboard, a blog and a licenses page) and the concepts they cover.

## Run the app

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build (shows the rendering strategy of each route) |
| `npm start` | Run the production build. Use it to test prefetching, caching and streaming. |
| `npm run lint` | Run ESLint |

## Tech stack

- Next.js 16.4 (App Router, Turbopack)
- React 19.3
- TypeScript
- Tailwind CSS 4
- Data: [DummyJSON](https://dummyjson.com/docs) (public, no API key)

The Next.js docs for this exact version are in `node_modules/next/dist/docs/`.
