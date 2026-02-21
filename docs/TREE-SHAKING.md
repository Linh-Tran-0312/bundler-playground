# Tree Shaking – Idea Only (not implemented)

## What is tree shaking?

**Tree shaking** (dead code elimination) removes unused exports from the bundle. If `math.js` exports `add`, `subtract`, `multiply`, `divide`, `power` but the app only imports `add` and `multiply`, a tree-shaking bundler can omit `subtract`, `divide`, and `power` (and any code only they use) from the final bundle.

## Why our bundler doesn’t do it

We follow every `import` and include **whole modules**. We never look at *which* names were imported or used, so every exported name stays in the bundle.

## What you’d need to support it (idea)

1. **Track what’s imported and used**
   - For each module, know which names other modules import from it (from the `import { a, b } from '...'` specifiers).
   - For each importer, see which of those names are **actually used** in the code (not just imported). That means a pass over the importer’s AST (e.g. find identifier references).

2. **Compute “used exports” per module**
   - For each module M: collect every importer, then for each importer take the names it imported from M and keep only those that appear in the importer’s body. Union those names → that’s the set of **used exports** for M.
   - The **entry** module has no importers → treat it as “all exports used”.

3. **Prune each module**
   - For each module (except entry), take its **original AST** and remove any **ExportNamedDeclaration** whose exported name is **not** in the used-exports set (e.g. remove the whole `export function subtract(...)` if `subtract` is unused).
   - Then run the **same Babel transform** on the pruned AST and use that as the module’s code in the bundle.

4. **Side effects**
   - A minimal version only removes unused named exports; top-level code (e.g. `console.log('Math module loaded')`) stays. A full implementation could use `"sideEffects": false` in package.json and strip unused top-level code too.

## What a full implementation would also handle

- **Default exports** and **re-exports** (`export { x } from 'y'`).
- **Namespace imports** (`import * as m from '...'`) — “any name from m” is used.
- **Dynamic usage** (e.g. `obj[name]()` at runtime) is hard; often “assume used” if not statically known.
- **Package-level `"sideEffects": false`** and removing unused top-level statements.
- **Inter-module DCE:** e.g. if `add` called a helper only used by `add`, remove that helper too (reachability from used exports).
