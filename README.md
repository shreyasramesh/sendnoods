# Send Noods

Send Noods opens as an illustrated cookbook at `/`. The book and interactive recipe cards read the same built-in and cloud recipes.

- Open a spread at `/book/:slug` or its card at `/recipe/:slug`. The Book and Cards switch keeps the selected recipe.
- Drag near the top or bottom to lift that corner. Flick to turn quickly, pause to hold the curl, or pull back to cancel. The arrow keys also turn pages. Below 640 CSS pixels the book shows one page at a time. Each page scrolls independently for longer recipes.
- Forward and backward turns have separate sounds mixed from CC0 book recordings by [jephwallace](https://freesound.org/people/jephwallace/sounds/318615/) and [vartian](https://freesound.org/people/vartian/sounds/425467/). The rustle follows swipe speed and fades when the sheet stops. Use **Menu → Sound** to mute sound and vibration on this device.
- Find a dish in the recipe index, save it in this browser with the heart ribbon, or open the card library at `/library`. The weekly menu lives at `/home`.
- The book uses original WebP artwork in `src/assets/book/`. To illustrate a new recipe, add a file named for its slug and rebuild. Until then, a drawing matching a preparation step appears. Method and ingredient drawings are shared between recipes.

Run `npm ci` and `npm run dev` for local development or `npm run build` to type-check and build for Vercel.

Run `npx playwright install chromium` once, then `npm run test:book` to check page turns, touch gestures, folding during a turn, and reduced motion. To use an existing Chrome installation, run `PLAYWRIGHT_CHANNEL=chrome npm run test:book`. The tests start their own local server and use the bundled recipes.

## Original card project

- `docs/card-first-app-design.md` — the full app design, built on the one card idea: Today, Library, and Plan tabs; shopping as a merged card; what the app deliberately leaves out; the pilot scope.
- `docs/cook-mode-spec-section-21.md` — Section 21 of the App Build Spec: cells and selection, tracks and the merge, animations, timers, state, and the data source.
- `pilot/` — the working pilot web app. All 134 recipes from the Notion cookbook "Shrey the Cook" as live interactive cards: Library grid with search and collection filters, Shopping mode, Cook mode with tappable cells, locked merge cells, timers, and progress saved in the browser. Serve the folder over HTTP (`python3 -m http.server`) and open `index.html`.
- `ui-concepts/` — a UI concept page for the card: Airbnb-style line icons, spring cell fills with drawn check marks, a streak and points system, segmented stage pills, a dissolving divider at the merge, and a haze-scrub animation on serving-size changes.
- `recipes/recipes.json` — the structured data for all 134 recipes: ingredient groups, rows, cells, tracks, merges, and timers, generated from the Notion pages.
- `recipes/cards/` — the printable flowchart card for every recipe, as SVG (the same artwork attached to each Notion page).

## Data source

The source of truth is the Notion cookbook "Shrey the Cook" (134 recipe pages). The card generator in `pilot/gen_data.py` reuses the parsing that produced the printed cards, so the app's cells match the printed cards exactly.
