# Fail. Learn. Repeat.

Source for [faillearnrepeat.net](https://faillearnrepeat.net/) — a
[Hugo](https://gohugo.io/) blog using the
[hugo-bearblog](https://github.com/janraasch/hugo-bearblog) theme.

## Develop

The theme is a git submodule, so clone with submodules (or init them after cloning):

```bash
git clone --recurse-submodules <repo-url>
# or, in an existing clone:
git submodule update --init
```

Run a local preview (Google Analytics is disabled in the development environment):

```bash
hugo server
```

Production build (what Cloudflare Pages runs):

```bash
hugo --gc --minify
```

Cloudflare Pages is configured with:

- Build command: `hugo --gc --minify`
- Build output directory: `public`
- Environment variable: `HUGO_VERSION=0.156.0`

## Structure

- `hugo.yaml` — site config (theme, Google Analytics, params).
- `content/_index.md` — home page intro; Selected Publications, News, and Blog
  sections are rendered below it.
- `data/publications.yaml` — structured list of Selected Publications shown on
  the home page (supports `url`, `links`, and inline Markdown links).
- `data/news.yaml` — dated News items shown on the home page (supports inline
  Markdown links in `text`).
- `content/blog/<slug>/index.md` — one page bundle per post (`title`, `date`,
  `description`, optional `hideFromHome: true`); post URLs are `/blog/<slug>/`.
- `layouts/` — overrides: `index.html` (home = intro, Selected Publications,
  News, filtered Blog list + link to `/blog/`), `blog/list.html` (dedicated
  `/blog/` page showing all posts), `partials/post_item.html` (shared post row),
  `partials/custom_head.html` (canonical, custom styles, Analytics in
  production), `partials/footer.html` (CC BY-NC-SA + RSS).
- `static/_redirects` — path redirects applied by Cloudflare Pages.

## Writing a post

Create `content/blog/my-post/index.md`:

```yaml
---
title: My post title
date: 2026-07-07
description: One-line summary used for the meta description.
hideFromHome: false # optional; set to true to show only on /blog/
---
```

Put images alongside it in the same folder and reference them by filename.

## License

Content is licensed under
[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
