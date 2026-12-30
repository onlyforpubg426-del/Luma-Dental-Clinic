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
| `npm run test:foundations` | Check fonts, surfaces, keyboard focus, mobile reviews and live accessibility preferences in Edge |
| `npm run test:controls` | Check presses, cancellation, keyboard navigation, responsive menus, focus return and dialog dismissal |
| `npm run test:choreography` | Check section links, keyboard focus, fast clinic jumps, reversals and reduced motion |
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
- **Styles.** Keep the stylesheet order in `index.html`. Shared tokens start in `public/style.css`. The font faces in `public/light.css` use local files in `public/assets`. Edit the source styles and rebuild to update the embedded homepage CSS.

## Design foundations

Use Luma’s existing typography, color and spacing as the starting point. Apply the Apple Design guidance to feedback, depth and accessible behavior.

- **Type and color.** Use `--sans` for DM Sans headings, copy and controls. Reserve `--italic` for Instrument Serif emphasis. Use the size, weight, leading and tracking tokens for each role. Keep navy `--ink` on light surfaces, `--quiet` for supporting text and blue `--accent` for actions.
- **Layout.** Align sections to `--gutter`. Use `--space` or `--pageGap` for section rhythm and the numbered spacing scale for internal gaps. Keep the hero artwork, hot spots and 3D stages sized relative to their content. Check both sides of the 980px header and 720px spacing breakpoints.
- **Depth.** Match the radius and shadow to the control, menu or dialog. Use paired surface and blur tokens for overlays. Keep captions readable over photography. Retain a visible focus ring and aim for at least `--target` (44px) on touch controls.

### Motion ownership

Give each animated property one owner. If a scroll stage and a control both need transforms, animate separate wrappers.

| Owner | Responsibility |
| --- | --- |
| Browser and React | Native scrolling, focus, pointer handling and immediate state updates. Keep content usable when animation is off. |
| CSS | Simple hover, focus, press and surface feedback. Keep the cross-document transition opt-in in the early document head. |
| Web Animations | Existing disclosure, selection and counter-step feedback. Use `timing` in `src/features/motionPolicy.js` (milliseconds). |
| Motion | Vite converts the zero-bounce `springs` in the same module into CSS curves for press release, the navigation lens and panels. The browser runs the transitions. |
| GSAP and ScrollTrigger | Coordinated scroll stages in `src/features/motion.js`. Revert timelines and pins on teardown or preference changes. |
| Three.js | Model rendering and rotation. Keep the existing poster and fallback paths. |

Read `reducedMotion()` or `motionAllowed()` inside effects or event handlers, after static rendering. Listen for changes during long-running effects and remove listeners during cleanup. With reduced motion, show the end state and keep manual controls available. Handle reduced transparency, increased contrast and forced colors independently in CSS.

Use the shared press rules in `public/style.css` for actionable elements. Keep the individual `scale` property separate from scroll transforms. Use `src/components/Dialog.jsx` for native modal focus, Escape and backdrop dismissal. Opening a dialog never delays interaction and closing returns focus immediately.

After changing shared values, run `npm run build`, `npm test`, `npm run test:foundations`, `npm run test:controls` and `npm run test:design`. Check a phone and desktop layout with keyboard navigation and with motion both enabled and reduced.

## React Bits

The official registry in components.json uses the @react-bits namespace and JavaScript with CSS. Use the [installation guide](https://www.reactbits.dev/get-started/installation). Review each component's dependencies and destination first. For a new component, use the following pattern, substituting its name.

```sh
npx shadcn@latest add @react-bits/ComponentName-JS-CSS --path src/components/react-bits
```

Finder.jsx uses the registry components SpotlightCard and CountUp. CountUp loads near the finder when motion is enabled. The local development demo at /tests/bits.html remains available.

## Scroll choreography

The director portrait and three-clinic track in `src/features/motion.js` follow native scroll position directly. Keep headings, actions, reviews and navigation readable on arrival. The hero flight and treatment model keep their own rendering paths.

The director holds for 20% of a small viewport height on spacious desktops. Compact or overflowing biographies stay in normal flow. The clinic section occupies 240svh on desktop and 220svh at widths up to 980px. At heights of 600px or less, or when the content cannot fit, the cards stack and the clinic buttons jump straight to them. Reduced motion uses a static list. Keep native section links and check the map, treatment finder and focus return when editing the page.

Run `npm run test:choreography`, `node tests/landing.js` and `node tests/mobileMotion.js` against the production build after changing scroll distances.

Use public/luma.css for the redesign and src/data/finder.js for the group introductions. Keep the sample profile, gallery, review, fee and booking disclosures until real clinic content and booking are approved. The pre-redesign React snapshot is in ../migration-backups/before-redesign. Its dist directory contains the previous static build.

## Release and rollback

Publish only the **contents of dist** at the site root with directory index support. Preserve the current hosting project until release approval. Check deep links, cache headers and 404 behavior in the target environment. Cache hashed JS as immutable and revalidate HTML and assets with stable filenames.

The sibling migration-backups folder holds original-source, original-production and corresponding SHA-256 manifests. To revert a future release, serve the verified original-production tree again. The existing luma-dental directory is unchanged. No hosting credentials or backup history are required in the release archive.

## Repeating the comparison

The full comparison depends on the sibling backup. Recreate its browser captures with `node tests/browser.js --baseline` only when intentionally refreshing the baseline. The browser tests use Edge on Windows. The fallback test deliberately blocks three.js and can print an expected network error. See MIGRATION.md for test coverage and limitations.

## Mobile and desktop checks

Run `node tests/scroll.js` after the build to scroll all routes at 365 × 541 and 1440 × 900 and recheck the homepage and costs on a taller screen. The results are saved in reports/scroll.json. Run `node tests/touch.js` for touch interaction checks on the GPU and software rendering paths. WebGL uses a smaller mesh and capped pixel ratio on phones. When WebGL is unavailable, softwareArch.js rasterizes the same 3D geometry using Canvas 2D. The numbered chart remains available independently.
