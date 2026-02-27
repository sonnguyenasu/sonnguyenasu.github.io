# How this site was created

date: 2026-02-26

This post documents how this personal academic website was built through an iterative prompt-and-implementation workflow in one chat session.

## Initial request

The project started with a simple instruction: build a personal academic website that showcases:

- Academic papers
- Blog posts
- CV

And make it look like a **futuristic hacker** interface.

## Phase 1 — Core website scaffold

We created a static site with:

- `index.html` for structure
- `styles.css` for theme and layout
- `script.js` for interactivity

Early UI included terminal-inspired copy, neon accents, matrix-style animated background, and cards for papers/posts.

## Phase 2 — Local preview and deployment setup

We then:

1. Started local preview with a static server.
2. Confirmed pages/assets loaded correctly.
3. Added GitHub Pages deployment workflow via GitHub Actions.

This made the site easy to preview locally and publish without a backend.

## Phase 3 — Markdown-based blog rendering

You requested blog posts in Markdown that auto-render to HTML when a user clicks **Open post**.

We implemented:

- Markdown loading via `fetch()`
- Client-side Markdown to HTML conversion
- In-page post reader panel
- Example post files under `posts/`

This made blog writing much easier than editing HTML directly.

## Phase 4 — Visual upgrades and research branding

We expanded design quality with:

- Side figures for papers and blog cards
- Better motion/interactions (hover tilt, terminal strip, back-to-top)
- Security-focused rebrand for your profile as an **AI security researcher**

Content language shifted from generic AI to secure AI systems, threat modeling, and adversarial research themes.

## Phase 5 — Real publication integration from CV

You uploaded your CV and asked to align paper listings.

We extracted your publication data and updated the paper section with your actual entries (published, submitted, and in preparation), preserving the same visual card format.

## Phase 6 — Why deleting posts did not update UI

You noticed a mismatch: deleting files in `posts/` did not change the blog list.

Root cause:

- Blog cards were still hardcoded in HTML.

Fix:

- Replaced hardcoded blog cards with dynamic rendering from `posts/index.json`
- Added `scripts/build-posts-index.mjs`
- Added deploy-time index rebuild in GitHub Actions

After this, the blog section reflects the actual `posts/` state.

## Phase 7 — Move hardcoded content to YAML

You asked to reduce hardcoded content in `index.html`.

We moved editable data into:

- `content/site.yml` (profile, hero, contact, mode, labels)
- `content/papers.yml` (paper metadata/cards)

`script.js` now loads those files and renders sections dynamically, so future updates are content-first.

## Phase 8 — YAML load failure and resilience

You reported: **Failed to load content yaml file**.

We improved robustness by:

- Keeping CDN `js-yaml` support
- Adding a local fallback YAML parser in `script.js`
- Improving error messages with the exact parse/load failure

Now the site degrades more gracefully when external scripts are unavailable.

## Phase 9 — Local chatbot evolution

We added a client-side chatbot so visitors can ask questions about publications, posts, contact info, and research focus directly on the website.

### What we tried

1. **Simple search-like responses** from local content.
2. **BM25-style retrieval** over profile, papers, and blog metadata.
3. **Hybrid context grounding** that combines retrieval hits with full YAML content.
4. **Local browser model loading** (WebGPU) for on-device generation.

### What went wrong

- Some model IDs were not available in WebLLM’s model registry.
- Browser model loading could be slow or unsupported depending on runtime/GPU.
- A strict multi-step JSON “agent loop” was too brittle for small local models.

### Final chatbot architecture

The final solution favors reliability:

- Deterministic fast-path for direct factual queries (contact/CV/profile links)
- BM25 retrieval fallback when local generation is unavailable
- Single-pass grounded generation when local model is loaded
- Streaming-like UX updates so users can see progress while the assistant is working

This keeps the chatbot responsive while still improving answer quality using local site context.

## Prompt interaction pattern that worked well

What made this collaboration effective:

1. You gave concise outcome-focused prompts.
2. We iterated quickly with visible preview after each change.
3. We converted repeated manual edits into data-driven workflows.
4. We fixed root causes (not just symptoms), especially for post indexing.

## Current architecture summary

- Static hosting compatible (GitHub Pages)
- No backend required
- Markdown-driven blog posts
- YAML-driven profile/papers content
- Scripted indexing for posts
- Security-themed visual and copy design

## Final note

This is a good example of transforming a one-off static page into a maintainable research website where content updates do not require touching layout code.
