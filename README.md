# Luma Dental

The React site uses JavaScript, Vite, and build-time HTML rendering. It produces 30 standalone HTML pages. No Node server is required in production. The original site and its hosting configuration remain separate.

## Run locally

Use Node.js and npm. The migration was built with Node 26.15.0. From a fresh source archive run `npm ci` once. The working project already has dependencies installed.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Develop with Vite and React Fast Refresh |
| `npm run lint` | Check React hooks and JavaScript rules |
| `npm run build` | Build client bundles and server renderer, then generate 30 HTML files in dist |
| `npm test` | Check the static build, links, image references, headings, and 128 price calculations |
| `npm run preview` | Serve the production build locally |
| `npm run test:browser` | Exercise key flows and the registry example using headless Microsoft Edge |
| `npm run test:explorer` | Check hero controls, keyboard search, comparisons, booking handoff, fee links and the smile reveal |
| `npm run test:design` | Check motion, resizing, review expansion, clinician and fee links, and planner navigation |
| `npm run test:audit` | Compare production layouts and accessibility with the sibling migration backup |
| `./tests/visual.ps1` | Compare screenshot samples on Windows after the audit |

Use the preview server to review the build. The site uses root-relative URLs and should be served over HTTP. Build output is disposable inside this project only. Never point the build at the legacy directory.

## Architecture and editing

- **Routes and metadata.** Edit src/data/routes.js for page titles, descriptions and template keys. Keep trailing slashes. A new route needs an entry and a matching page in src/pages. Update test counts when intentionally adding pages.
- **Rendering.** src/server.jsx renders the selected page into the shared shell. scripts/render.js emits directory indexes. src/client.jsx loads the matching template and hydrates the rendered tree. Development uses client rendering. Keep initial markup deterministic. Read browser preferences, query strings and dates after mount or during an interaction.
- **Content.** src/data/catalog.js holds treatment records, specialist assignments, groups and price ranges. The numbers are in thousands of PKR. Keep the treatment array order stable because historic query strings and illustrations use its indexes. Cross-check changes against src/pages/Home.jsx, Treatments.jsx, Team.jsx and src/components/Shared.jsx, which preserve their own editorial text and cards. Dentist biographies are in DentistProfile.jsx. Edit gallery stories in src/data/stories.js and estimates in src/data/estimates.js.
- **Shared UI.** App.jsx coordinates the navigation, main area, footer and dialogs. Header.jsx handles the responsive catalog. Booking.jsx keeps preview data in memory. No details are sent. The site retains fictional profile, price and gallery disclosures.
- **3D.** The hero uses the supplied 1207 × 1303 PNG as both poster and texture. Run `node scripts/sculpt.mjs` to rebuild the two-root mesh from the cross sections measured from that image. The hidden surfaces are artistic approximations. Molar.jsx controls drag, keyboard rotation, pause and rendering. iceModel.js shades the mesh. A separate model in dentalArch.js shares selection state with the planner chart. Both use the local Three.js r170 module. Keep its license with it.
- **Motion.** features/hero.js and effects.js retain the original browser animation logic. lifecycle.js coordinates listener and observer cleanup. Check reduced motion, touch, video pause and keyboard behavior after edits.
- **Treatment explorer.** The header search button and Ctrl or Cmd + K open the catalog on every page. Buttons with `data-explore` open a treatment by catalog index, or search when the value is empty. The comparison lives in memory and uses the same sample pricing and dentist assignments as the treatment pages.
- **Styles.** Keep the CSS files in public in their current cascade order. Shared typography and colors live in light.css. The final layer in aurora.css covers the hero, treatment explorer, gallery controls and interactive accents. DM Sans and Instrument Serif italic were downloaded from Google Fonts and served locally. Local fonts, media and licenses live in public/assets. Do not edit generated files in dist.

## React Bits

The official registry in components.json uses the @react-bits namespace and JavaScript with CSS. Use the [installation guide](https://www.reactbits.dev/get-started/installation). Review each component's dependencies and destination first. For a new component, use the following pattern, substituting its name.

```sh
npx shadcn@latest add @react-bits/ComponentName-JS-CSS --path src/components/react-bits
```

Finder.jsx uses the registry components SpotlightCard and CountUp. CountUp loads near the finder when motion is enabled. GSAP and ScrollTrigger load on phones and desktops when motion is enabled. features/motion.js controls the director portrait and three-stage visit tour. The portrait releases into the biography on smaller screens. The visit slides stack when they cannot fit or reduced motion is enabled. Verify the transitions with `node tests/mobileMotion.js`. The local development demo at /tests/bits.html remains available.

Use public/luma.css for the redesign and src/data/finder.js for the group introductions. Keep the sample profile, gallery, review, fee and booking disclosures until real clinic content and booking are approved. The pre-redesign React snapshot is in ../migration-backups/before-redesign. Its dist directory contains the previous static build.

## Release and rollback

Publish only the **contents of dist** at the site root with directory index support. Preserve the current hosting project until release approval. Check deep links, cache headers and 404 behavior in the target environment. Cache hashed JS as immutable and revalidate HTML and assets with stable filenames.

The sibling migration-backups folder holds original-source, original-production and corresponding SHA-256 manifests. To revert a future release, serve the verified original-production tree again. The existing luma-dental directory is unchanged. No hosting credentials or backup history are required in the release archive.

## Repeating the comparison

The full comparison depends on the sibling backup. Recreate its browser captures with `node tests/browser.js --baseline` only when intentionally refreshing the baseline. The browser tests use Edge on Windows. The fallback test deliberately blocks three.js and can print an expected network error. See MIGRATION.md for test coverage and limitations.

## Mobile and desktop checks

Run `node tests/scroll.js` after the build to scroll all routes at 365 × 541 and 1440 × 900 and recheck the homepage and costs on a taller screen. The results are saved in reports/scroll.json. Run `node tests/touch.js` for touch interaction checks on the GPU and software rendering paths. WebGL uses a smaller mesh and capped pixel ratio on phones. When WebGL is unavailable, softwareArch.js rasterizes the same 3D geometry using Canvas 2D. The numbered chart remains available independently.
