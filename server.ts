import { readFileSync } from "node:fs";
import path from "node:path";
import express from "express";

// -----------------------------------------------------------------------------
// API for the "Learning Next.js" project (Scenario B and C).
//
// Start it in its own terminal:   npm run api   ->   http://localhost:4000
//
//   GET /posts        All posts. Each post has a `cover` image (no gallery).
//   GET /posts/:id    One post with a gallery of 12 `images`. 404 if it does not exist.
//   GET /licenses     All 15 licenses (from data/licenses.json).
//
// TO ADD A NEW POST: add one object to the `posts` array below and save the file.
// The server restarts by itself. The gallery images are generated from the post id.
// -----------------------------------------------------------------------------

type BasePost = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  userId: number; // an author id from https://dummyjson.com/users (1 to 208)
};

type GalleryImage = {
  url: string;
  width: number;
  height: number;
  alt: string;
};

const posts: BasePost[] = [
  {
    id: 1,
    title: "Getting started with the App Router",
    body: "In the App Router, folders are routes. Put a page.tsx inside a folder and it becomes a URL you can visit. Layouts wrap pages and stay in place while you navigate.",
    tags: ["nextjs", "routing"],
    userId: 5,
  },
  {
    id: 2,
    title: "Server Components in plain words",
    body: "A Server Component runs on the server and sends only its result to the browser. It can fetch data directly, and its code never reaches the client.",
    tags: ["react", "server-components"],
    userId: 12,
  },
  {
    id: 3,
    title: "Why your images are too big",
    body: "A phone does not need a 2400 pixel wide photo. The Image component resizes and converts images for each screen, so visitors download far fewer bytes.",
    tags: ["images", "performance"],
    userId: 21,
  },
  {
    id: 4,
    title: "Streaming: show something while you wait",
    body: "Wrap a slow part of the page in Suspense and the rest can appear at once. The slow part shows a fallback first, and its content arrives later.",
    tags: ["streaming", "suspense"],
    userId: 33,
  },
  {
    id: 5,
    title: "Static, dynamic and everything in between",
    body: "Some pages are built once at build time. Others are rendered on every request. Incremental regeneration lets a static page update itself after a set time.",
    tags: ["rendering", "ssg", "isr"],
    userId: 47,
  },
  {
    id: 6,
    title: "A simple guide to caching fetch",
    body: "By default a fetch request is not cached. You can cache it with force-cache, always skip the cache with no-store, or refresh it every few seconds with revalidate.",
    tags: ["caching", "fetch"],
    userId: 58,
  },
  {
    id: 7,
    title: "Forms and validation without surprises",
    body: "Check required fields before you submit, and show the error next to the field that needs fixing. Clear messages save your users a lot of guessing.",
    tags: ["forms", "ux"],
    userId: 64,
  },
  {
    id: 8,
    title: "Layouts that stay put",
    body: "A layout does not re-render when you move between its child pages. That keeps your sidebar, your scroll position and your state exactly where they were.",
    tags: ["layouts", "routing"],
    userId: 72,
  },
  {
    id: 9,
    title: "Handling errors gracefully",
    body: "An error boundary catches a crash inside a part of your app and shows a friendly message instead of a blank page. Add a Try again button to let users recover.",
    tags: ["errors", "ux"],
    userId: 85,
  },
  {
    id: 10,
    title: "Dynamic routes and params",
    body: "A folder named [id] matches any value in that part of the URL. The value arrives in params, which you must await before you can read it.",
    tags: ["routing", "params"],
    userId: 91,
  },
  {
    id: 11,
    title: "Metadata that search engines love",
    body: "A good title and description help people find your page. Use generateMetadata when the title depends on data, such as the name of a post.",
    tags: ["seo", "metadata"],
    userId: 103,
  },
  {
    id: 12,
    title: "Lazy loading what you do not need yet",
    body: "A modal or a chart does not have to be in the first download. Load it with a dynamic import when the user actually asks for it.",
    tags: ["performance", "lazy-loading"],
    userId: 117,
  },
  {
    id: 13,
    title: "Protecting pages with a proxy",
    body: "A proxy runs before a page is rendered. It can check a cookie and redirect visitors who are not logged in, so private pages stay private.",
    tags: ["proxy", "auth"],
    userId: 126,
  },
  {
    id: 14,
    title: "Prefetching: the click that feels instant",
    body: "When a link scrolls into view, Next.js can load its page in the background. By the time the user clicks, most of the work is already done.",
    tags: ["navigation", "performance"],
    userId: 138,
  },
  {
    id: 15,
    title: "Measuring performance with Lighthouse",
    body: "Lighthouse gives your page a score and a list of fixes. Run it on a production build, not in development mode, or the numbers will mislead you.",
    tags: ["performance", "tools"],
    userId: 149,
  },
];

// ---------------------------------------------------------------------------
// Gallery images. They come from picsum.photos and are intentionally large
// (2400 x 1600), so you can see how much image optimization saves.
// Picsum has no photos with id 86 and 97, so those are skipped.
// ---------------------------------------------------------------------------

const PICSUM_IDS = Array.from({ length: 90 }, (_, i) => i + 10).filter(
  id => id !== 86 && id !== 97,
);
const GALLERY_SIZE = 12;

function gallery(post: BasePost): GalleryImage[] {
  return Array.from({ length: GALLERY_SIZE }, (_, i) => {
    const picsumId =
      PICSUM_IDS[(post.id * GALLERY_SIZE + i) % PICSUM_IDS.length];
    const portrait = i % 4 === 3; // every fourth image is a tall one
    const width = portrait ? 1600 : 2400;
    const height = portrait ? 2400 : 1600;
    return {
      url: `https://picsum.photos/id/${picsumId}/${width}/${height}`,
      width,
      height,
      alt: `${post.title}: photo ${i + 1}`,
    };
  });
}

// ---------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------

const app = express();

// Allow requests from the browser too (for example from a Client Component).
app.use((_req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  next();
});

app.get("/posts", (_req, res) => {
  res.json(posts.map(post => ({ ...post, cover: gallery(post)[0] })));
});

app.get("/posts/:id", (req, res) => {
  const post = posts.find(p => String(p.id) === req.params.id);
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }
  res.json({ ...post, images: gallery(post) });
});

// Scenario C: all 15 licenses from data/licenses.json
app.get("/licenses", (_req, res) => {
  const file = path.join(process.cwd(), "data", "licenses.json");
  res.json(JSON.parse(readFileSync(file, "utf-8")));
});

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});
