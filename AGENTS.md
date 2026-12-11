<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Keep every supported language in sync

- Treat `app/i18n/languages.json` as the source of truth for supported languages. All translation, SEO, sharing and validation rules apply to every language listed there, including any added in the future. Read the list for each change and derive coverage from its keys. Never assume a fixed list or language count.
- Apply every visitor-facing text change to every supported language in the same change, even when the request mentions only one language. Keep wording in `app/i18n/<code>.json` with the same keys as `app/i18n/en.json`. Translate page titles, descriptions, buttons, image captions and alt text, screen reader labels, booking dialogs, 3D controls, room information and fallback messages. Keep the property name and booking brands unchanged.
- When adding a language, register its native name in `app/i18n/languages.json`, add its complete dictionary in `app/i18n/dictionaries.ts` and map its sharing locale in `app/site.ts`. Translate all existing pages and both availability variants before release. Verify plural forms, the language menu, browser matching, exported URLs, reciprocal language links, sitemap entries, structured data and sharing previews for the new language.
- Preserve the meaning of dates, numbers, availability and house rules. Keep placeholders such as `{count}`, `{guests}`, `{area}` and the heading emphasis marker `*` in the grammatically appropriate position. Review both the current copy and the `expanded` variants.
- Keep English first and Bulgarian second in `app/i18n/languages.json`. Explicit language URLs always win. On the unprefixed homepage match the browser's ordered language list, then fall back to English. Keep this feature free of saved preferences, geolocation and third-party services.
- Run `npm run check:translations`, `npm run typecheck` and `npm run build`. Review the affected messages for meaning and check that the header, dialogs and controls fit on mobile and desktop. Automated checks cannot judge the quality of a translation.

## Search, sharing and availability

- Publish each public page in every supported language. Each version must have a localized title and summary, one visible H1, meaningful headings and links, a canonical HTTPS URL, reciprocal language links and a suitable sharing image. Keep essential information in the exported HTML.
- List every canonical, indexable page in `app/sitemap.ts` and link the generated sitemap from `app/robots.ts`. Use the URLs from `app/site.ts`. Keep `/` as the language selector and `x-default`, with `/en/` as its canonical English version.
- Give each informative image a descriptive filename, intrinsic dimensions and localized alternative text. Keep all full-size gallery photos in the image sitemap and structured data. Use empty alt text only for decorative images or thumbnails inside controls with accessible names.
- Keep occupancy, floor area, beds, address and the second bedroom switch in `app/property.json`. Bedroom 2 and Balcony 2 open together. Never infer capacity from room count. Check the translated text, 3D availability, metadata, booking links and `app/structured-data.ts` whenever details change. Include only confirmed facts.
- The static build must pass `npm run check:seo` before publication. It runs automatically after export. Extend the validation for new page types and check the generated HTML, sitemap, social card and images. Preserve the checks in the GitHub Pages workflow.
