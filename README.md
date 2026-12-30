# Cyprus in Figures, 2026 edition, an infographic

A static infographic of the Statistical Service of Cyprus publication
[Cyprus in Figures 2026](https://library.cystat.gov.cy/NEW/CYPRUS_IN_FIGURES-2026-EN-291226.pdf).

No build step and no dependencies. To preview:

    python3 -m http.server

The bar at the top compares the latest year with 2024 or 2020. Text that depends on that choice has a `y2024` and a `y2020` version in `index.html`.

Every number the figures use is in `js/data.js`; headlines and prose are in `index.html`.

## Credits

- Data: Statistical Service of Cyprus (CYSTAT), Cyprus in Figures 2026. This is an independent site, not run by CYSTAT.
- District map: © OpenStreetMap contributors, via [geoBoundaries](https://www.geoboundaries.org/), ODbL.
- Typeface: Commissioner, SIL Open Font License 1.1 (`assets/OFL.txt`).
