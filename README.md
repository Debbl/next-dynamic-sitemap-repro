# Repro: dynamic `sitemap.js` under a dynamic segment is collapsed to `/-/sitemap.xml`

Since Next.js 16.3, a **dynamic** `sitemap.js` (a code file, not a static
`sitemap.xml` asset) placed under a dynamic segment with
`generateStaticParams` is no longer prerendered once per param. Instead it is
collapsed into a single canonical path with the dynamic segment replaced by
the `-` placeholder.

This looks like fallout from #93873 ("Prerender static metadata under dynamic
segments to canonical pathname"): the optimization is meant for *static*
metadata files (e.g. `/[id]/apple-icon.png`), whose bytes don't depend on
params — but `getStaticMetadataPrerenderPathname()` matches by pathname shape
only, so it also catches `sitemap.js` routes whose output *does* depend on
params and which explicitly enumerate them via `generateStaticParams`.

## Setup

```
app/
  layout.js
  [lang]/
    page.js       # generateStaticParams → en, zh
    sitemap.js    # generateStaticParams → en, zh; force-static
next.config.js    # output: 'export'
```

## Steps

```bash
pnpm install
pnpm build
find out -name 'sitemap*'
```

## Actual (next 16.3.4)

```
└   /-/sitemap.xml
  └ ● /-/sitemap.xml

out/-/sitemap.xml
```

`out/en/sitemap.xml` and `out/zh/sitemap.xml` are not emitted. Any
`robots.txt` pointing at `/{lang}/sitemap.xml` (the URLs that previous
versions produced, and that search consoles have indexed) now 404s.

## Expected (behavior of next 16.2.3)

```
└ ● /[lang]/sitemap.xml
  ├ /en/sitemap.xml
  └ /zh/sitemap.xml

out/en/sitemap.xml
out/zh/sitemap.xml
```

To verify the old behavior: `pnpm add next@16.2.3 && rm -rf .next out && pnpm build`.

## Notes

- Reproduces with and without `output: 'export'` (the export just makes the
  missing files obvious; with a server build the routes land in
  `prerenderManifest.routes` under `/-/sitemap.xml` as well).
- One-liner showing the collapse:

  ```bash
  node -e "const{getStaticMetadataPrerenderPathname:f}=require('next/dist/lib/metadata/get-metadata-route.js');console.log(f('/[lang]/sitemap.xml'))"
  # → /-/sitemap.xml
  ```
