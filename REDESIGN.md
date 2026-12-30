# Luma Dental frontend review

Serve the built site over HTTP, using the contents of dist at the root. For a local review in the source project, use `npm run build` followed by `npm run preview`. The redesign retains 30 rendered routes and their page titles and descriptions.

## Review path

1. On the homepage, open the cosmetic dentistry hotspot. Switch groups with arrow keys. Pick a treatment, open its sample estimate and use Back to treatment finder to return to the same control.
2. Open a treatment card's Dentists link to see a filtered team. Visit a profile and follow one of the treatments it offers. Open the sample fee on the service page to load that treatment in the planner.
3. Scroll past the director, team and patient needs. Move between the three clinics, reverse direction, select a branch or skip to the map. On short screens the buttons jump to stacked cards. Reduced motion displays all three cards in normal reading order.
4. Try the gallery with the keyboard, switch to paired images, expand the sample reviews and compare sample plans. The calendar opens a local preview only.

## Implementation notes

The director and visit sections use sticky positioning and GSAP ScrollTrigger in src/features/motion.js. React Bits SpotlightCard and CountUp are local registry components. The initial shared, home, gallery and planner JavaScript chunks together grew from 89,665 to 93,685 gzip bytes. The on-demand motion chunk adds about 45 kB gzip. CountUp and Motion add about 25 kB gzip near the treatment finder. These are bundle measurements, not runtime performance scores. The existing video and Three.js module are separate.

The recovery copy of the prior React project is in the sibling migration-backups/before-redesign directory. Its dist folder is the previous static build. The original luma-dental project is separate. The former migration report describes the earlier baseline. The page comparison now allows different heights and section order while checking routes, metadata, prior IDs, image references, link destinations and horizontal overflow. The historical exact comparison is available with the --migration flag on the two comparison scripts.

## Verification

- ESLint, production rendering, 30 HTML pages, 128 estimate combinations and a separate check of 1,353 internal link occurrences including fragments passed.
- The responsive audit covered nine viewport widths from 320 to 1920 pixels in headless Edge. The 30 desktop axe scans using WCAG 2.0 and 2.1 A and AA rule tags with reduced motion reported no violations. This does not establish full accessibility compliance.
- Browser tests covered responsive menus, the two scroll sequences and direct step selection, reduced motion, keyboard focus return, sample booking review and edit, gallery controls, filters, Three.js and the chart fallback. The fallback test intentionally blocks the Three.js request.
- Physical devices, Safari, Firefox and assistive technology were not tested.

## Before launch

Replace fictional clinician profiles, qualifications, illustrative cases, sample reviews, fees and timelines with verified and authorized material. Confirm clinic hours, contact details, access and directions. Keep the local booking notice until a real booking system is connected and tested. No publishing or appointment submission was performed.

