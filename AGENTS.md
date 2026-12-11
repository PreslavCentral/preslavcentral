<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Keep all eight languages in sync

- Every visitor-facing text change must be reflected in English, Bulgarian, German, Russian, Romanian, Ukrainian, Polish and Turkish in the same change. Review all versions even when the request arrives in just one language.
- Keep wording in `app/i18n/{en,bg,de,ru,ro,uk,pl,tr}.json`. Use the same keys in each file. Translate page titles, descriptions, buttons, image captions and alt text, screen reader labels, booking dialogs, 3D controls, room information and fallback messages. Keep the property name and booking brands unchanged.
- Preserve the meaning of dates, numbers, availability and house rules. Keep placeholders such as `{count}` and the heading emphasis marker `*` in the grammatically appropriate position. When changing a property fact, check the structured data in `app/[[...lang]]/page.tsx` too.
- Keep English first and Bulgarian second in `app/i18n/languages.json`. Explicit language URLs always win. On the unprefixed homepage match the browser's ordered language list, then fall back to English. Keep this feature free of saved preferences, geolocation and third-party services.
- Run `npm run check:translations`, `npm run typecheck` and `npm run build`. Review the affected messages for meaning and check that the header, dialogs and controls fit on mobile and desktop. Automated checks cannot judge the quality of a translation.
