# Luma Dental migration report

## Deliverables

The parallel project contains React 19, React DOM, Vite 8 and the original Three.js r170 module. It generates eight general pages, 16 treatment pages and six dentist profiles from ten page modules. Static HTML remains available before hydration. The original and production backup manifests cover 470 and 86 files respectively.

## Verification

| Area | Evidence |
| --- | --- |
| Content | Compared normalized static text, titles, metadata, links, image paths and alt text, and existing IDs against all 30 legacy pages. The check separates dynamic regions such as the booking form, gallery and planner. |
| Layout | Compared scroll width, body height and H1 height at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels. |
| Appearance | Captured 60 full-page screenshots per build at 390 and 1440 pixels in reduced motion. The Windows sample check uses 1/8-size thumbnails, every third pixel's green channel and an absolute difference threshold of 24. It is a coarse regression check. |
| Accessibility | Ran axe-core on desktop for WCAG 2.0 and 2.1 A and AA tags. The original circular booking button triggered a label mismatch. The migrated version uses an SVG reference for its lettering and keeps a single accessible name. |
| Interaction | Exercised video playback, hotspots, tabs, treatment details, booking preview and edits, desktop and mobile navigation, ticker, carousel, FAQ, filters, service deep link, gallery switching and keyboard slider. |
| Planner | Exercised both planner instances, model rotation and jaw controls, chart selection, consultation charge, reset, select all and clear. Tested chart fallback with the Three.js request blocked. Checked 128 combinations across 16 treatment records. |
| Assets | Verified original media, fonts, licenses, styles and Three.js runtime by SHA-256. The original video and local CSS files remain unchanged. |
| React Bits | Installed CountUp using the official shadcn registry and verified it reached 30 in an isolated browser entry. |

## Performance and limits

The initial shared script is about 81 KB gzipped. Vite splits page code, planner, gallery and dental rendering into separate chunks. The original video uses a poster and playback controls. Initial resource bytes in reports/audit.json are diagnostic, since same-session caching and lazy media influence them.

Browser verification used headless Edge on Windows, including software WebGL. It does not establish real-device GPU behavior, Safari or Firefox parity, screen-reader usability, formal WCAG conformance, Lighthouse scores or field Core Web Vitals. The original booking flow remains a local preview. No appointment backend, redesign, external messages or deployment were added.

The source and static release archives exclude the original project, private Git history, dependency directories and test screenshots. Keep the migration backups separately.
