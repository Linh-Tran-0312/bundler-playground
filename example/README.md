# Great Bundler – Example Project

This project demonstrates the **great** bundler: it bundles JavaScript from `src/index.js` (and its dependencies) into `dist/bundle.js`.

## Quick start

```bash
npm install
npm run build    # → dist/bundle.js + dist/index.html (great bundler)
npm run dev      # dev server (serves from project root)
npm run preview  # build then serve from dist only
```

### Build with Vite (see tree-shaking)

You can also build with **Vite** to compare output and see **tree-shaking** in action:

```bash
npm run vite-build   # → dist-vite/ (Vite production build)
npm run vite-preview # serve dist-vite
```

`src/index.js` imports only `add` and `multiply` from `src/math.js`. The `divide`, `subtract`, and `power` functions are never used. Vite’s production build (Rollup) tree-shakes them out: **`dist-vite` does not include the `divide` function**. To verify, run `npm run vite-build` and search for `divide` in `dist-vite/` — you won’t find it. The great bundler’s `dist/bundle.js` includes the whole `math.js` module (no tree-shaking).

## CSS module: what our bundler does *not* do

This example includes a **CSS module** (`src/styles.css`) to show a limitation of our minimal bundler.

- **In dev mode:** The HTML links to `src/styles.css` with a `<link>` tag, so the browser loads it and you see the “CSS Module” section styled.
- **Our bundler does not bundle CSS:**
  - If you add `import './styles.css'` in `src/index.js` and run `npm run build`, the build **fails** (the bundler only resolves `.js` files and only parses JavaScript).
  - The generated `dist/index.html` only rewrites the script tag to `bundle.js`; it does not add or process `<link>` tags, so in **preview mode** the CSS is not loaded unless you add the link manually.

### Why Webpack (and similar) can bundle CSS

Bundlers like **Webpack** handle CSS by **turning it into JavaScript** during the build. For example:

- **css-loader** reads the CSS file and returns it as a string (or a JS module that exports that string).
- **style-loader** (or MiniCssExtractPlugin) then either:
  - injects a `<style>` tag at runtime (style-loader), or  
  - emits a separate CSS file and a small JS runtime that loads it.

So in the Webpack dependency graph, a `import './styles.css'` is just another module—but that module is generated from the CSS content and runs as JS. That’s why “Webpack converts CSS to JS while bundling”: so CSS can be part of the same bundle pipeline as your JavaScript.

## Try it yourself

1. **See the CSS in dev:** Run `npm run dev`, open http://localhost:3000 — the “CSS Module” section uses `src/styles.css`.
2. **See the build fail on CSS import:** In `src/index.js`, uncomment the line `// import './styles.css';`, then run `npm run build`. The build will fail (file not found as `.css.js` or parse error). Comment the line again to restore a working build.
3. **See CSS missing in preview:** Run `npm run build` and `npm run preview`. The bundled page loads `dist/bundle.js` but does not load the CSS, so the CSS-module section loses its orange styling.
