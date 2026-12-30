# AGENTS.md

A one-page infographic of the CYSTAT report "Cyprus in Figures", 2026 edition. It has 35 sections and compares the latest year with 2024 or 2020.

- Live: https://cyprus.nonicorp.com
- Code: https://github.com/nionis/cyprus-in-figures (public, branch `main`)

## Stack

| Part | What we use |
|---|---|
| Page | One hand-written `public/index.html`, no framework |
| Styles | Plain CSS in `public/styles.css`, with container queries for layout |
| Code | Browser-native JavaScript modules in `public/js/` |
| Charts | SVG built from template strings, no chart library |
| Font | Commissioner, self-hosted in `public/assets/` |
| Hosting | Cloudflare Workers static assets, set up in `wrangler.jsonc`, with no Worker script |
| Tools | Python 3 (preview), Node 22 or later (checks, and `npx wrangler`) |

There is no build step, `package.json`, dependency, environment variable, test suite or CI. What is in `public/` is exactly what goes live. Keep it that way: solve problems with the platform before reaching for a package.

## Where things are

| File in `public/` | Holds |
|---|---|
| `index.html` | All headlines, text, source links and the section navigation |
| `js/tables.js` | Rows extracted from the PDF by a one-off script (not kept) |
| `js/data.js` | Numbers for the large charts, typed from the PDF |
| `js/charts.js` | Large charts |
| `js/pictures.js` | Small charts made of repeated icons |
| `js/lib.js` | Shared helpers: number formats, tables, SVG, and `span()`, which picks the two years |
| `js/map.js` | Generated island outline and district borders; the formula from longitude and latitude is in its header |
| `js/main.js` | Connects each figure `id` to its render function, plus the year switch and navigation |

`source/` is gitignored and exists only on the owner's machine. It holds the report PDF and the press release.

## Making an update

1. **Edit** files in `public/`. The recipes below list what has to change together.
2. **Preview** at http://localhost:8931 and reload after each edit:

   ```sh
   python3 -m http.server 8931 -d public
   ```

3. **Check** (see "Checks").
4. **Commit** to `main` with a short imperative subject, such as "Add X handle to the top bar", then `git push`. GitHub only stores the code: **a push does not update the live site**.
5. **Deploy** from a clean, pushed `main`, so the live site matches the repository:

   ```sh
   npx wrangler deploy
   ```

   Changes outside `public/` and `wrangler.jsonc` need no deploy.
6. **Confirm** that the live page is the one you deployed. No output from `diff` means it is:

   ```sh
   curl -s https://cyprus.nonicorp.com/ | diff - public/index.html
   ```

To undo a bad deploy, run `npx wrangler rollback`, then fix or revert the commit too.

Wrangler uses the owner's login (`npx wrangler whoami`). If it has expired, ask the owner to run `npx wrangler login`. The Cloudflare MCP server can read the DNS zone but had no permission for Workers when this was set up. The `cyprus` DNS record is managed by the `custom_domain` route in `wrangler.jsonc`, so change it there.

## Recipes

### Change a number

The report PDF is the authority. Numbers appear in several places, so update all of them:

1. `js/tables.js` and `js/data.js`. Some figures are in both.
2. The headline and paragraph in `index.html`, in both year versions, and the `.fallback` sentence.
3. Percentages and rankings in the text that were calculated from the number.

Search for the old value across `public/` to find them. Every list of values follows the order of its section's `years`. `null` means the report gives no figure. `page` is the printed page number, and the PDF page in source links is `page + 2`.

### Change text

Text that depends on the comparison year has two versions, `class="y2024"` and `class="y2020"`. Edit both. Where the report lacks a year, the section says so in a `.fixed` note.

### Add a section

1. A `<section>` in `index.html` with an `id`, `tabindex="-1"`, both year versions of the text, a `<figure id="f-...">` with a `.fallback` sentence, and a source link. Copy `#homes` as the pattern.
2. A link in the `#sections` navigation, in page order.
3. A render function in `pictures.js` or `charts.js`. It takes `(figure, from)`. If the drawing depends on width, return a `draw(width)` function and `main.js` will call it on resize.
4. An entry in `main.js`: in `comparing` if it follows the year switch, otherwise with the figures drawn once.
5. The totals typed in `index.html`: `/35`, `of 35 sections`, and "34 more pictures" in two `<meta>` tags. The first line of this file has the count too.

### Move to a new edition

1. Save the new PDF in `source/` and read it with `pdftotext -layout`.
2. Replace the values and `years` in `tables.js` and `data.js`. Check page numbers, because they can shift between editions.
3. Update the PDF address in `data.js` and in every source link in `index.html`, and the press release link in the footer.
4. Update the edition and years in the title, `<meta>` tags, top bar, footer and README. If the comparison years change, also update the radio buttons, `data-from`, and the `y2024` and `y2020` classes in HTML and CSS.
5. Rewrite the headlines from the new numbers. Do not assume that last year's story still holds.
6. Remake `assets/og.png`, the 1200 x 630 link preview. It is a still image of the opening headline and dot map.

## Checks

Syntax, then imports. Both print nothing when all is well:

```sh
for f in public/js/*.js; do node --input-type=module --check < "$f"; done
node --input-type=module -e "globalThis.document = { body: { insertAdjacentHTML() {} } }; await import('./public/js/charts.js'); await import('./public/js/pictures.js')"
```

Use these forms: plain `node --check file.js` passes broken module files, because there is no `package.json` to mark them as modules.

Then look at the page in a browser, with **both** 2024 and 2020 selected:

- At 1440, 768, 390 and 360 px wide, nothing scrolls sideways and no labels overlap. The top bar has almost no spare room on phones, so check it down to 320 px after any change to it.
- The console is empty, and no figure still shows its fallback sentence.
- Changed numbers match the PDF row and year.

## Conventions

- **Pictures:** each one is made of countable things (dots, coins, houses) with a key saying what one stands for. Exact figures go under "Show the numbers", built from the same data as the picture.
- **Copy:** plain words, sentence case, straight quotes, no em dashes, English number format (`1,234.5`).
- **Look:** flat colour bands using the variables at the top of `styles.css`. No cards, shadows or decorative gradients.
- **Accessibility:** each chart SVG has `role="img"` and an `aria-label` stating the finding. Meaning never depends on colour alone.
- **Addresses:** relative, except the canonical and share-preview tags, which need the full `https://cyprus.nonicorp.com/` address.
- **Map:** always the whole island, including Akrotiri and Dhekelia, which belong to no district. Population figures cover the government-controlled area only.
- **Rights:** CYSTAT allows reuse with credit but excludes its logo. Keep the footer credits for CYSTAT, OpenStreetMap and geoBoundaries.
