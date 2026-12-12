# Fossil & Facet

A portrait web prototype combining fossil hunting and gem cutting. Tap or drag
across the sand to uncover eight tiles per expedition. Fossils go straight to
the museum; bring rough stones to the wheel and cut three facets by timing the
moving marker. Sell the stone for coins and spend them on new sites in the
museum map. Start a new expedition when your energy runs out. Progress is
saved in this browser.

```sh
npm ci
npm run dev
npm test
npm run build
```

Use Node.js 22.12+ or 24. Vite builds to `dist/` with relative asset URLs.
For GitHub Pages, set **Settings → Pages → Source** to **GitHub Actions**. The
Pages workflow tests and deploys the build on updates to `main`.
