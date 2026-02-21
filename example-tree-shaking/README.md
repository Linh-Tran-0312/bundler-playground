# Tree-shaking / code-splitting repro

Minimal **Webpack** + React app that reproduces **cross-chunk static import**: a child of Page A imports a string from the Page B module.

## Setup

```bash
npm install
```

## Build with both bundlers

- **Webpack:** `npm run build` → output in `dist/`. Preview: `npm run preview`.
- **Vite:** `npm run vite-build` → output in `dist-vite/`. Preview: `npm run vite-preview`.

Compare the two `dist*` folders to see how each bundler splits chunks (e.g. Webpack inlines the Page B module into the Page A chunk; Vite keeps a separate Page B chunk).

## Reproduce the issue

1. **Build:**
   ```bash
   npm run build
   ```

2. **Preview production build:**
   ```bash
   npm run preview
   ```

3. Open the app (e.g. http://localhost:4173). Go to **Page A** (route `/`).

4. Open DevTools → **Network** tab. Filter by **JS**.

**Why you don’t see the Page B chunk when on Page A (Webpack):**  
`ChildOfA` does a **static** import from the Page B module:

```js
import { PAGE_B_LABEL } from '../pages/PageB';
```

So Page A’s tree depends on the Page B module. **Webpack** inlines that module into the **Page A chunk** (it does not create a separate request for `PageB-xxx.js`). So when you open Page A you only see `main-xxx.js` and `PageA-xxx.js`; the `PageB-xxx.js` chunk is requested only when you navigate to Page B (lazy route). The app still works—the Page B code runs inside the Page A chunk—but there is no separate “Page B” network request until you go to `/b`.

**Contrast with Vite:** With Vite, the same app would load a separate Page B chunk when you load Page A, because Vite keeps the Page B module in its own chunk and both the Page A tree and the lazy route depend on it.

## Verify the fix

If you **remove** the import from Page B in `src/components/ChildOfA.jsx` (e.g. hardcode the string or move it to a shared file that is not the Page B entry):

- Rebuild and open Page A again.
- In the Network tab, the Page B chunk should **not** be requested until you navigate to Page B.

## Fix options in real apps

- **Move the shared string** to a small shared module (e.g. `src/constants/pageLabels.js`). Page A’s chunk will depend on that small module; Page B can also import it. Then only that small module is loaded with Page A, not the whole Page B chunk.
- **Lazy-initialize the value** (e.g. pass it as a prop from a parent that only renders when needed, or load it via a dynamic import in the child so it’s in a separate chunk).
- Avoid **static** imports from a lazy route module in components that are part of another route’s tree.
