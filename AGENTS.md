# AGENTS.md

Personal website. SvelteKit 3 + Svelte 5 + Tailwind 4, SSR. Single package, no monorepo despite `pnpm-workspace.yaml`.

## Toolchain

- Node + pnpm versions are pinned by `.mise.toml` (`mise install` to match CI). `package.json#engines` requires `>=22.17` (SvelteKit 3); CI matrix tests Node 24/25/26 alpine.
- `pnpm` is required (`.npmrc` sets `engine-strict=true`, `packageManager: pnpm@12.14.0`). Do not introduce npm/yarn lockfiles.
- Secrets for local dev come from `gopass` via `.envrc` (`direnv allow`). The repository ships its own age-backed gopass store in `passwords/`, selected through the `GOPASS_CONFIG_*` variables in `.mise.toml`. All runtime env vars are prefixed `PERSONAL_WEBSITE_MINIO_*`. Without them, the `/notes/*` route is disabled (redirects to `/`).

## Commands

| Task       | Command                                                                   |
| ---------- | ------------------------------------------------------------------------- |
| Dev server | `pnpm dev` (binds `0.0.0.0`, see `vite.config.ts`)                        |
| Typecheck  | `pnpm check` — runs `svelte-kit sync` first, required after route changes |
| Lint (CI)  | `pnpm lint` = `prettier --check .` + `eslint .`                           |
| Auto-fix   | `pnpm format`                                                             |
| Build      | `pnpm build`                                                              |

CI (`.github/workflows/main.yml`) runs `pnpm check` then `pnpm lint`. There are no tests in this repo — do not invent a test command.

**Every change must pass `pnpm check` and `pnpm lint` before being considered done.** Run `pnpm format` to auto-fix Prettier + ESLint issues; anything left over must be fixed manually. Do not commit code that fails either gate — CI will reject it.

Prettier rules (`.prettierrc`): no semicolons, single quotes, no tabs, `printWidth: 100`. ESLint uses flat config and reads `.gitignore` via `includeIgnoreFile`.

## Dependencies

`.github/dependabot.yml` covers pnpm, workflow actions and both container base images, weekly.

`pnpm-workspace.yaml` sets `pmOnFail: ignore` deliberately. pnpm 12 prefixes `pnpm-lock.yaml` with an environment document, and GitHub's dependency graph parses only that first document: it then reports 0 dependencies, Dependabot alerts stay silent and existing ones get closed as fixed ([dependabot-core#15904](https://github.com/dependabot/dependabot-core/issues/15904)). The setting keeps the lockfile single-document; pnpm stays pinned by `.mise.toml`, `pnpm/action-setup` and the Dockerfile instead. A `pnpm` command or a lockfile regeneration that restores the two-document form re-breaks scanning without any visible error — `grep -c '^---$' pnpm-lock.yaml` must print `0`.

`pnpm audit --audit-level high` runs in CI, so a new high or critical advisory fails the build until it is fixed or explicitly downgraded.

`overrides.tar` in `pnpm-workspace.yaml` forces tar 8 under `@sveltejs/adapter-vercel` → `@vercel/nft` → `@mapbox/node-pre-gyp`, which still declares `tar@^7` while 7.x carries a high advisory. Drop it once `@mapbox/node-pre-gyp` depends on tar 8.

## Architecture quirks an agent will get wrong

- **Config lives in `vite.config.ts`** (SvelteKit 3 dropped `svelte.config.js`; do not recreate it): `sveltekit({...})` options, preprocessors and the adapter. `$lib` no longer exists — use `#lib/...` with the file extension (`package.json#imports`).
- **Adapter is conditional** (`vite.config.ts`): `VERCEL` env → `@sveltejs/adapter-vercel`, otherwise `@sveltejs/adapter-node`. The Dockerfile uses the node build (`build/index.js`).
- **Tailwind 4** is wired through `@tailwindcss/vite` only — there is no `tailwind.config.js` and there must not be one. Theme/customization belongs in `src/app.css`.
- **One markdown pipeline** for the blog and the notes: `renderMarkdown()` in `src/lib/markdown.ts` (`unified`: remark-parse, remark-gfm, remark-rehype, rehype-sanitize, rehype-slug, Shiki via `rehypeShikiFromHighlighter`, rehype-stringify) turns a markdown body into HTML — callers split the frontmatter off with gray-matter first — and `src/lib/MarkdownArticle.svelte` renders it through `{@html}`. Code blocks are highlighted by a single Shiki highlighter (`src/lib/highlighter.ts`), preloaded in `hooks.server.ts#init`, theme `dracula`. Reuse `getHighlighter()` — don't create new highlighters. There is no mdsvex: `.md` files are read as raw text with `import.meta.glob(..., { query: '?raw', import: 'default' })` and the HTML is prerendered.
- **Blog routing trick** (`src/routes/blog/[...slug]/+page.server.ts`): the slug is the path under `src/routes/blog/articles/` without `.md`, with underscores turned into slashes, so subfolders and underscores both nest. `sub_sub.md` is served at `/blog/sub/sub`, `fr_why-use-git-correctly.md` at `/blog/fr/why-use-git-correctly`, `fr/why-use-git-correctly.md` would be too — don't create both. The route is `prerender = true` and its `entries()` lists the published articles, so a new article is prerendered without being linked. The prerender crawler follows links in article bodies, so a relative link that does not resolve fails the build — write external links with their scheme. When adding articles, name files accordingly and include full frontmatter (`title`, `description`, `publishDate`, `lastUpdateDate`, `published`) — articles missing any field or with `published: false` are dropped from the index and return 404.
- **Notes route** (`src/routes/notes/[...slug]/+page.server.ts`) fetches markdown from MinIO/S3 at request time and renders it with the same `renderMarkdown()`. Only notes whose frontmatter has `public: true` are served; an optional `password` field requires `?password=...` in the URL.
- **i18n** via `sveltekit-i18n` v3 (`src/lib/translations/index.ts`, built with `defineI18n` from `sveltekit-i18n/kit`). `handle` is re-exported in `hooks.server.ts`, `load` in the root `+layout.server.ts` and `+layout.ts`, and `use(() => data)` is called in the root `+layout.svelte`. Components call `const i18n = get()` then `i18n.t(...)` / `i18n.locale` — never destructure reactive properties. The locale is negotiated per request: `?queryLanguage` → `lang` cookie → `Accept-Language` → `initLocale` (`en`). `<html lang dir>` is filled from `%lang%`/`%dir%` in `app.html`. Root `/` redirects to `/{locale}/` (`src/routes/+page.server.ts`). Currently `en`/`fr`. Adding a locale needs: a `locales/<code>.json`, the code added to the loader's `locale` list in `src/lib/translations/index.ts`, and a `src/routes/<code>/+page.svelte`.

## Conventions

- **Never run `git commit`, `git push`, or any history-writing git command.** The repo owner commits manually; agents only stage/edit files unless the user explicitly says "commit it" (or equivalent) for that specific change.
- Match `.prettierrc` exactly (no semis, single quotes).
- TypeScript is strict (`noImplicitAny`, `strict`). Path aliases: `#lib` comes from `package.json#imports`, `$types`/`$app/*` from SvelteKit; do not add `paths` to `tsconfig.json`.
- Static assets in `static/` are served from `/`.

## Release

Pushes to `master` on `Its-Alex/personal-website` build and push `itsalex/personal-website:stable` via the `release` job. Dockerfile is multi-stage: `node:26.12-alpine` builder → `gcr.io/distroless/nodejs26-debian13:nonroot` runtime; `node` is the entrypoint, `CMD` is `/build/index.js`.
