# Learning Next.js: Project Overview

You will solve three real-world scenarios (an admin dashboard, a blog and a licenses page) using **Next.js 16**.

This document tells you **what** to build, not **how**. It describes three scenarios. You decide the folder structure, the component design and the code. By solving the scenarios, you will practice every frontend fundamental of the Next.js App Router listed below.

> **Out of scope for now:** writing Server Actions, Route Handlers (`route.ts`), databases and real authentication. (Scenario B and Scenario C use an Express API (`server.ts`). It is already written for you.)

---

## 1. Concepts you must cover

| Area                              | Concepts                                                                                                                    |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Project structure and layouts** | `page`, `layout`, nested layouts, the `children` prop, route groups `(name)`, dynamic routes `[id]`                         |
| **Navigation**                    | `<Link>`, `useRouter`, `usePathname` (active links), prefetching                                                            |
| **Error handling**                | `error.tsx`, `global-error.tsx`, `not-found.tsx`, `notFound()`                                                              |
| **Optimization**                  | `next/image` (remote images, `width`/`height` or `fill`, `sizes`), `metadata` and `generateMetadata`                        |
| **Components**                    | Server Components, Client Components (`'use client'`), lazy loading, dynamic import with `next/dynamic`                     |
| **Forms and UI**                  | Form inputs and validation, form submit handling, modal, dropdown menu                                                      |
| **Proxy**                         | `proxy.ts` (called Middleware in older versions), `matcher`, reading cookies, redirects, cookies in the browser             |
| **Data fetching**                 | Server-side fetching, client-side fetching, parallel requests, `loading.tsx`, `<Suspense>` and streaming                    |
| **Rendering**                     | CSR, SSG, SSR, ISR                                                                                                          |
| **Caching**                       | `fetch` caching options: the default (not cached), `cache: 'force-cache'`, `cache: 'no-store'`, `next: { revalidate: 120 }` |

---

## 2. Before you start

**Tech stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS.

**Data:** use the public [DummyJSON](https://dummyjson.com/docs) API, or any other free public API you like. No API key is needed for DummyJSON. Useful tricks:

- add `?delay=2000` to any DummyJSON URL to make it slow (0 to 5000 ms), so you can see your loading states,
- `https://dummyjson.com/http/500` always returns an error, so you can test your error states.

---

## 3. Scenario A: Admin Dashboard

### Story

The store manager opens `/dashboard`. The page shows **four summary cards**, and each card calls a **different API**. Each card loads on its own, with its own loading state. If one card fails, only that card shows an error with a **"Try again"** button. The other cards keep working. The numbers must **always be up to date**. The dashboard is **private**: only a logged-in user can open it.

### Requirements

- `/dashboard` has its own layout with a sidebar. The sidebar links use `<Link>`, and the active link is highlighted (`usePathname`).
- Four summary cards, each with its **own loading state** and its **own error state** with "Try again":

  | Card                                    | Endpoint                                                        |
  | --------------------------------------- | --------------------------------------------------------------- |
  | Total revenue (sum of cart totals)      | `https://dummyjson.com/carts`                                   |
  | Customers (total count)                 | `https://dummyjson.com/users?limit=1`                           |
  | Products (total count and lowest stock) | `https://dummyjson.com/products?sortBy=stock&order=asc&limit=5` |
  | Recent posts                            | `https://dummyjson.com/posts?limit=3`                           |

- The **Products** card also shows a thumbnail of each product (a remote image, with `next/image`).
- Test the error state by pointing one card at `https://dummyjson.com/http/500`.
- Each card has a **"Refresh"** button that fetches its API again, in the browser.
- Add an `app/global-error.tsx` for errors in the root layout.

**Protect the dashboard (Proxy):**

- Use **Proxy** (`proxy.ts`) to protect `/dashboard` and every page under it. A visitor who is not logged in is redirected to `/login`.
- A logged-in visitor who opens `/login` is redirected to `/dashboard`.
- Proxy runs only on the paths it needs, not on every request.
- The `/login` page has a **Login** button. It sets a cookie in the browser and goes to `/dashboard`.
- The dashboard layout has a **Logout** button. It removes the cookie and goes to the home page.
- This is only a simulation. There is **no email and no password**: the Login button just sets the cookie.

---

## 4. Scenario B: Blog

### Story

Marketing wants a blog that loads **instantly** and ranks well on Google. Posts rarely change, so they are built ahead of time. When an editor adds a new post, it appears on the blog within **2 minutes**, without a new build.

### Requirements

**API (already written for you, shared with Scenario C):**

- Start it in its own terminal with `npm run api`. It runs on `http://localhost:4000`.
- It must be **running next.js project when you run `npm run build`**.
- To add a new post, add one object to the `posts` array in `server.ts` and save the file.

**Blog list page `/blog`:**

- Show all posts from `GET http://localhost:4000/posts`.
- Set the page title with the static `metadata` export.

**Post page `/blog/[id]` (a dynamic route):**

- Show one post from `GET http://localhost:4000/posts/{id}`.
- **SSG:** prerender the first 10 posts at build time with `generateStaticParams`.
- **ISR:** a post page updates itself every 2 minutes, with `next: { revalidate: 120 }`.
- An unknown ID shows your own 404 page (`not-found.tsx`) by calling `notFound()`.
- Set the page title and description from the post with `generateMetadata`.
- Show the author (`https://dummyjson.com/users/{userId}`) and the comments (`https://dummyjson.com/posts/{id}/comments`). Each one streams in with its own `<Suspense>` fallback.
- Add a **"Back to blog"** button that uses `useRouter`.

**Image gallery (on the post page):**

- Each post has **12 large images** in its `images` field.
- Show them as a gallery with `next/image`: a responsive grid, the right `sizes`, the first image loads first and the others load lazily.
- The images come from `picsum.photos`, so configure `images.remotePatterns`.

**Layout:**

- The blog list and the post page share one "marketing" layout (header and footer), using a **route group**.

**Try it in production** (`npm run build && npm start`):

- ISR: add a new post to `server.ts`, wait 2 minutes and refresh `/blog`. Does the new post appear?
- Prefetching: in the Network tab, check which `<Link>`s Next.js prefetches.

---

## 5. Scenario C: Professional Licenses

### Story

A professional manages their licenses here: they search and filter the list, add a new license in a modal, and page through the results. The licenses rarely change, but the page must still feel fast. Your page does **not** need to look the same. It needs the same features.

**List page:**

![Professional Licenses list page](public/design/licenses-list.png)

**"Add a license" modal:**

![Add a license modal](public/design/licenses-modal.png)

### Step 1: Draw before you code

Before you write any code, draw the page (Excalidraw, Whimsical, or paper). Draw every part of the page as a box, and mark each box **(S) Server Component** or **(C) Client Component**.

### Step 2: Build it

**Data:** fetch the licenses from this API endpoint. It is part of the same Express API as Scenario B (`npm run api`), already written for you:

```text
GET http://localhost:4000/licenses
```

It returns a JSON array of 15 licenses. Open the URL in your browser to see the response. You decide where to fetch it (server or client), and how to search, filter and paginate. Choose a fetch cache option (the default, `force-cache`, `no-store` or `next: { revalidate }`) and explain your choice in your PR. Each license has:

| Field            | Example                                   |
| ---------------- | ----------------------------------------- |
| `id`             | `1`                                       |
| `title`          | `"Attorney at Law"`                       |
| `authority`      | `"State Bar of California"`               |
| `licenseNumber`  | `"CA-800123"`                             |
| `issueDate`      | `"2021-03-12"`                            |
| `expirationDate` | `"2027-06-30"`, or `null` for "No expiry" |
| `status`         | `"draft"`, `"in_review"` or `"verified"`  |
| `createdAt`      | `"2026-12-01T11:36:00Z"`                  |

**Requirements:**

- A page with a title, a short description and an **"Add License"** button.
- A **table** with these columns: License title, Created date, Authority, License number, Issue date, Expiration date ("No expiry" when `null`), Status badge, Actions.
- **Search** by title, authority or license number.
- **Filter** by status (All, Draft, In review, Verified). Show the count, like "All statuses (15)".
- **Pagination** with Previous and Next, and a page size select (5 or 10). Show "Showing 1-5 of 15".
- An **actions menu** (`...`) on each row with **Edit** and **Delete**. Edit opens the same modal with the values filled in. Delete only writes to the console.
- **"Add a license" modal** with these fields:

  | Field               | Rules                                                                          |
  | ------------------- | ------------------------------------------------------------------------------ |
  | License title       | Required                                                                       |
  | Licensing authority | Required                                                                       |
  | License number      | Required                                                                       |
  | Issue date          | Date                                                                           |
  | Expiration date     | Date. Disabled when "This license does not have an expiration date" is checked |

- On submit: check the required fields and show an error under each empty field. If everything is valid, **`console.log` the data**, close the modal and show a "Saved" message. The data is **not** stored anywhere.
- The modal's code is **not** part of the first page load: load it lazily (`next/dynamic`).
- The list has a **loading state** (`loading.tsx`), an **error state** (`error.tsx`, with a "Try again" button) and an **empty state** ("No licenses found").
