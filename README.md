# Cyprus in Figures, 2026 edition, an infographic

A static infographic of the Statistical Service of Cyprus publication
[Cyprus in Figures 2026](https://library.cystat.gov.cy/NEW/CYPRUS_IN_FIGURES-2026-EN-291226.pdf).

No build step and no dependencies. To preview:

    python3 -m http.server

The bar at the top compares the latest year with 2024 or 2020. Text that depends on that choice has a `y2024` and a `y2020` version in `index.html`.

The numbers are in `js/data.js` and `js/tables.js`. `tables.js` holds rows copied from the PDF by script, and both the simple pictures and the "Show the numbers" tables read it. Headlines and prose are in `index.html`, so change them there if a number changes.

The large charts are drawn in `js/charts.js` and the rows of icons in `js/pictures.js`. A new section needs a `<section>` with an `id`, a link in the `#sections` navigation, a render function listed in `js/main.js`, and a new total in the two section counters.

## Credits

- Data: Statistical Service of Cyprus (CYSTAT), Cyprus in Figures 2026. This is an independent site, not run by CYSTAT.
- Map: © OpenStreetMap contributors, ODbL, with district borders via [geoBoundaries](https://www.geoboundaries.org/).
- Typeface: Commissioner, SIL Open Font License 1.1 (`assets/OFL.txt`).
