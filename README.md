# Personal Academic Website (Futuristic Hacker Style)

Static website for showcasing:
- Academic papers
- Blog posts
- CV download

## Edit content without touching HTML

Core content is now data-driven:

- `content/site.yml` → profile text, prompt, hero summary, focus chips, mode, and contact links
- `content/papers.yml` → full paper list (meta/title/authors/link/figure)
- `content/highlights.yml` → impact snapshot metrics shown above publications
- `posts/*.md` + `posts/index.json` → blog entries and post body content

After editing YAML files, just refresh the page.

## Catchy UX upgrades

- Global Intel Search filters papers + posts live (`/` keyboard shortcut focuses search box).
- Research Impact Snapshot cards are loaded from `content/highlights.yml`.

## Write blog posts in Markdown

- Add your post files in `posts/*.md`.
- Rebuild the post index file whenever you add/delete/update posts:

```bash
node scripts/build-posts-index.mjs
```

- The site now auto-renders blog cards from `posts/index.json`.
- If `posts/` is empty, the blog section will show “No posts found”.

## Add side images for papers and posts

- Card-side figures are loaded from `assets/*.svg` in `index.html`.
- Replace these files with your own system figures/screenshots, or update each card image `src` directly:
	- `assets/fig-paper-1.svg`, `assets/fig-paper-2.svg`, `assets/fig-paper-3.svg`
	- `assets/fig-blog-1.svg`, `assets/fig-blog-2.svg`

## Preview locally

From this folder, run:

```bash
node scripts/build-posts-index.mjs
npx --yes http-server -p 8080
```

Then open:

- http://localhost:8080

## Publish to GitHub Pages

1. Create a new GitHub repository.
2. Initialize and push this folder to `main`:

```bash
git init
git add .
git commit -m "Initial academic website"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

3. In GitHub repo settings, open **Pages** and set **Source** to **GitHub Actions**.
4. The included workflow at `.github/workflows/deploy-pages.yml` will auto-deploy on each push to `main`.

Note: GitHub Actions now runs `node scripts/build-posts-index.mjs` automatically before deployment, so changes in `posts/` are reflected on the published site.

Your site URL will be:

- `https://<your-username>.github.io/<your-repo>/`

## Content updates

- Edit `index.html` for your papers/blog/CV/contact details.
- Place your CV as `cv.pdf` in the project root.
