# Bundler Presentation - Interactive Exercises & Q&A

## Interactive Exercises

### Exercise 1: Understanding Module Resolution (5 minutes)

**Scenario:** Given this file structure:

```
src/
├── index.js
├── components/
│   ├── Header.js
│   └── Footer.js
└── utils/
    ├── format.js
    └── validate.js
```

**index.js:**
```javascript
import Header from './components/Header.js';
import { formatDate } from './utils/format.js';
```

**Header.js:**
```javascript
import { validateEmail } from '../utils/validate.js';
```

**Questions:**
1. Draw the dependency graph
2. What order will modules be processed?
3. Which module gets ID 0? ID 1? ID 2?

**Solution:**
```
index.js (ID: 0)
├── components/Header.js (ID: 1)
│   └── utils/validate.js (ID: 3)
└── utils/format.js (ID: 2)
```

Processing order: index.js → Header.js → format.js → validate.js

---

### Exercise 2: Loader Configuration (10 minutes)

**Challenge:** Configure Webpack to handle:
1. TypeScript files (.ts, .tsx)
2. SASS files (.scss)
3. Images (.jpg, .png)
4. Fonts (.woff, .woff2)

**Your Turn - Write the config:**

```javascript
module.exports = {
  module: {
    rules: [
      // TODO: Add TypeScript rule
      // TODO: Add SASS rule
      // TODO: Add image rule
      // TODO: Add font rule
    ]
  }
};
```

**Solution:**

```javascript
module.exports = {
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: ['babel-loader', 'ts-loader'],
        exclude: /node_modules/
      },
      {
        test: /\.scss$/,
        use: ['style-loader', 'css-loader', 'sass-loader']
      },
      {
        test: /\.(jpg|png)$/,
        type: 'asset/resource'
      },
      {
        test: /\.(woff|woff2)$/,
        type: 'asset/resource'
      }
    ]
  }
};
```

---

### Exercise 3: HMR Implementation (15 minutes)

**Challenge:** Add HMR support to this counter app

**counter.js (Before):**
```javascript
let count = 0;

export function increment() {
  count++;
  render();
}

function render() {
  document.getElementById('count').textContent = count;
}

render();
```

**Task:** Modify the code to:
1. Preserve the count when the module updates
2. Clean up event listeners
3. Re-render with new code

**Your Solution:**

```javascript
// TODO: Add HMR code here
```

**Solution:**

```javascript
let count = 0;

// Restore state from previous version
if (module.hot && module.hot.data) {
  count = module.hot.data.count || 0;
}

export function increment() {
  count++;
  render();
}

function render() {
  document.getElementById('count').textContent = count;
}

// Save state before disposal
if (module.hot) {
  module.hot.dispose((data) => {
    data.count = count;
  });
  
  module.hot.accept(() => {
    console.log('Counter module updated!');
    render(); // Re-render with new code
  });
}

render();
```

---

### Exercise 4: Bundle Size Optimization (10 minutes)

**Scenario:** Your bundle is 2MB! Find the issues:

```javascript
// app.js
import _ from 'lodash'; // 70KB
import moment from 'moment'; // 290KB
import * as rxjs from 'rxjs'; // 200KB

export function formatDate(date) {
  return moment(date).format('YYYY-MM-DD');
}

export function debounce(fn, delay) {
  return _.debounce(fn, delay);
}

export function createObservable() {
  return new rxjs.Observable();
}
```

**Questions:**
1. What's wrong with these imports?
2. How can we reduce bundle size?
3. What tools can help identify large dependencies?

**Solutions:**

```javascript
// ✅ Optimized version

// Instead of entire lodash, import specific function
import debounce from 'lodash/debounce'; // 5KB instead of 70KB

// Use smaller alternative
import dayjs from 'dayjs'; // 2KB instead of 290KB
export function formatDate(date) {
  return dayjs(date).format('YYYY-MM-DD');
}

// Import specific operators
import { Observable } from 'rxjs'; // 20KB instead of 200KB
export function createObservable() {
  return new Observable();
}

// Bundle size reduction: 2MB → 500KB! 🎉
```

**Tools to help:**
- webpack-bundle-analyzer
- source-map-explorer
- bundlephobia.com

---

### Exercise 5: Debugging Build Issues (15 minutes)

**Problem:** Your Webpack build fails with this error:

```
ERROR in ./src/App.tsx
Module not found: Error: Can't resolve './components/Button'
```

**Questions:**
1. What could cause this error?
2. How would you debug it?
3. What should you check?

**Debugging Checklist:**

```bash
# 1. Check if file exists
ls src/components/Button.tsx
ls src/components/Button.js
ls src/components/Button/index.tsx

# 2. Check import statement
cat src/App.tsx | grep Button

# 3. Check webpack resolve config
# webpack.config.js should have:
resolve: {
  extensions: ['.tsx', '.ts', '.jsx', '.js']
}

# 4. Check case sensitivity (Button vs button)
# macOS is case-insensitive, Linux is case-sensitive!

# 5. Check for typos
# Button.tsx exists but importing from ./components/Buttons
```

**Common Causes:**
- ❌ File doesn't exist
- ❌ Wrong file extension
- ❌ Case sensitivity issue
- ❌ Missing resolve.extensions in config
- ❌ Typo in path

---

## Rapid Fire Q&A

### Easy Questions (Warm-up)

**Q1: What does a bundler do?**

<details>
<summary>Answer</summary>

A bundler takes multiple source files (JS, CSS, images) and combines them into optimized bundles that browsers can load efficiently. It handles:
- Module resolution
- Code transformation
- Optimization
- Asset management
</details>

**Q2: What's the difference between a loader and a plugin in Webpack?**

<details>
<summary>Answer</summary>

- **Loaders:** Transform specific file types (e.g., TypeScript → JavaScript)
- **Plugins:** Extend Webpack's functionality at the build process level (e.g., generate HTML, optimize bundles)

Loaders work at the file level, plugins work at the build level.
</details>

**Q3: What is tree shaking?**

<details>
<summary>Answer</summary>

Tree shaking is dead code elimination for ES modules. It removes unused exports from the final bundle.

Example:
```javascript
// utils.js - exports 10 functions
export function add() { ... }
export function multiply() { ... }
// ... 8 more functions

// app.js - only uses one
import { add } from './utils';

// Bundle only includes add(), others are "shaken off"
```
</details>

---

### Medium Questions (Core Concepts)

**Q4: Why do loaders execute right-to-left?**

<details>
<summary>Answer</summary>

It's based on function composition in mathematics/programming:

```javascript
// In JavaScript
compose(f, g, h)(x) === f(g(h(x)))

// In Webpack
use: ['style-loader', 'css-loader', 'sass-loader']
// Executes as: style(css(sass(content)))
```

Each loader's output becomes the next loader's input, flowing right to left.
</details>

**Q5: What is code splitting and why is it important?**

<details>
<summary>Answer</summary>

**Code splitting** divides your bundle into smaller chunks that can be loaded on demand.

**Benefits:**
- Faster initial page load (smaller bundles)
- Better caching (vendor code separate from app code)
- Load only what's needed (lazy loading)

**Strategies:**
1. Entry point splitting (multiple entry points)
2. Dynamic imports (load on demand)
3. SplitChunks (extract common dependencies)
</details>

**Q6: How does HMR preserve application state?**

<details>
<summary>Answer</summary>

HMR preserves state through:

1. **Module disposal:** Save state before replacement
2. **Module acceptance:** Restore state after replacement

```javascript
if (module.hot) {
  // Before update: save state
  module.hot.dispose((data) => {
    data.myState = currentState;
  });
  
  // After update: restore state
  module.hot.accept(() => {
    restoreState(module.hot.data.myState);
  });
}
```

Framework-specific solutions (React Refresh, Vue HMR) handle this automatically.
</details>

---

### Hard Questions (Deep Understanding)

**Q7: Explain the difference between development and production builds**

<details>
<summary>Answer</summary>

**Development Build:**
- Unminified code (readable)
- Source maps enabled (debugging)
- Fast rebuild times
- Hot Module Replacement
- Larger bundle size
- More helpful error messages

**Production Build:**
- Minified/uglified code
- Optimized bundle size
- Tree shaking enabled
- Dead code elimination
- Scope hoisting
- Long-term caching (content hashes)
- Environment variables optimized

```javascript
// webpack.config.js
module.exports = (env) => ({
  mode: env.production ? 'production' : 'development',
  devtool: env.production ? 'source-map' : 'eval-source-map',
  optimization: {
    minimize: env.production,
  },
});
```
</details>

**Q8: What happens when you have circular dependencies?**

<details>
<summary>Answer</summary>

**Example:**
```javascript
// a.js
import { b } from './b.js';
export const a = 'A';
console.log(b); // undefined!

// b.js
import { a } from './a.js';
export const b = 'B';
console.log(a); // undefined!
```

**What happens:**
1. Start loading a.js
2. a.js imports b.js
3. Start loading b.js
4. b.js imports a.js (already loading, return incomplete exports)
5. b.js sees `a` as `undefined`
6. b.js finishes
7. a.js continues, sees `b` properly

**Solutions:**
- Refactor to remove circular dependency
- Use dynamic imports
- Restructure your modules
- Create a third module for shared code
</details>

**Q9: How do you optimize bundle size for a large application?**

<details>
<summary>Answer</summary>

**Strategies:**

1. **Code Splitting:**
   ```javascript
   const Chart = lazy(() => import('./Chart'));
   ```

2. **Tree Shaking:**
   ```javascript
   // Use ES modules, not CommonJS
   import { specific } from 'library'; // ✅
   const lib = require('library'); // ❌
   ```

3. **Dynamic Imports:**
   ```javascript
   button.onclick = () => import('./modal.js');
   ```

4. **Bundle Analysis:**
   ```bash
   npm install --save-dev webpack-bundle-analyzer
   ```

5. **Use Smaller Alternatives:**
   - dayjs instead of moment (2KB vs 290KB)
   - lodash/es with tree shaking
   - preact instead of react (3KB vs 40KB)

6. **Externalize Large Dependencies:**
   ```javascript
   externals: {
     react: 'React', // Load from CDN
   }
   ```

7. **Compression:**
   ```javascript
   plugins: [
     new CompressionPlugin({
       algorithm: 'gzip',
     })
   ]
   ```
</details>

**Q10: Explain module federation and when to use it**

<details>
<summary>Answer</summary>

**Module Federation** allows separate builds to share code at runtime (introduced in Webpack 5).

**Use Case:** Micro-frontends

**Example:**

```javascript
// app1/webpack.config.js (Host)
new ModuleFederationPlugin({
  name: 'app1',
  remotes: {
    app2: 'app2@http://localhost:3002/remoteEntry.js',
  },
});

// app2/webpack.config.js (Remote)
new ModuleFederationPlugin({
  name: 'app2',
  exposes: {
    './Button': './src/Button',
  },
});

// app1/src/App.js
const RemoteButton = lazy(() => import('app2/Button'));
```

**Benefits:**
- Independent deployments
- Shared dependencies (no duplication)
- Runtime composition
- Better for large teams

**When to use:**
- Micro-frontend architecture
- Multiple teams/apps
- Independent deployment needs
- Shared component libraries
</details>

---

## Live Coding Challenges

### Challenge 1: Fix This Webpack Config (5 mins)

**Broken config - find 5 errors:**

```javascript
module.exports = {
  entry: 'src/index.js', // Error 1
  output: {
    filename: 'bundle.js',
  },
  modules: { // Error 2
    rules: [
      {
        test: /\.js$/,
        use: 'babel-loader',
        include: 'node_modules', // Error 3
      },
      {
        test: /\.css/i, // Error 4
        use: ['css-loader', 'style-loader'], // Error 5
      },
    ],
  },
};
```

<details>
<summary>Solution</summary>

```javascript
module.exports = {
  entry: './src/index.js', // ✅ Need relative path
  output: {
    filename: 'bundle.js',
  },
  module: { // ✅ 'module' not 'modules'
    rules: [
      {
        test: /\.js$/,
        use: 'babel-loader',
        exclude: /node_modules/, // ✅ Should exclude, not include
      },
      {
        test: /\.css$/i, // ✅ Missing $ at end
        use: ['style-loader', 'css-loader'], // ✅ Wrong order (should be L→R execution)
      },
    ],
  },
};
```
</details>

---

### Challenge 2: Implement a Simple Plugin (10 mins)

**Task:** Create a plugin that logs bundle size after build

```javascript
class BundleSizePlugin {
  apply(compiler) {
    // TODO: Implement
  }
}

module.exports = BundleSizePlugin;
```

<details>
<summary>Solution</summary>

```javascript
class BundleSizePlugin {
  apply(compiler) {
    compiler.hooks.done.tap('BundleSizePlugin', (stats) => {
      const assets = stats.compilation.assets;
      
      console.log('\n📊 Bundle Sizes:');
      console.log('================');
      
      Object.keys(assets).forEach((filename) => {
        const size = assets[filename].size();
        const sizeKB = (size / 1024).toFixed(2);
        console.log(`${filename}: ${sizeKB} KB`);
      });
      
      console.log('================\n');
    });
  }
}

module.exports = BundleSizePlugin;

// Usage:
// plugins: [new BundleSizePlugin()]
```
</details>

---

## Discussion Topics

### Topic 1: Webpack vs Vite - When to Choose What?

**Prompt:** You're starting a new project. How do you decide between Webpack and Vite?

**Discussion Points:**
- Team experience
- Project requirements
- Build speed importance
- Plugin ecosystem needs
- Legacy browser support

---

### Topic 2: The Future of Bundlers

**Prompt:** Native ES modules are supported in all modern browsers. Do we still need bundlers?

**Discussion Points:**
- Development experience
- Production optimization
- Backwards compatibility
- Build-time transformations
- Emerging tools (esbuild, SWC, Turbopack)

---

### Topic 3: Micro-frontends and Module Federation

**Prompt:** Should you use module federation for your next project?

**Discussion Points:**
- Team structure
- Deployment complexity
- Shared dependencies
- Runtime overhead
- Alternatives (iframe, single-spa)

---

## Bonus: Create Your Own Mini Exercise

**Template for creating exercises for your team:**

```markdown
## Exercise: [Title]

**Objective:** [What should participants learn?]

**Scenario:** [Set up the problem]

**Task:** [What should they do?]

**Starter Code:**
```javascript
// Provide starting point
```

**Hints:**
1. [Hint 1]
2. [Hint 2]

**Solution:**
```javascript
// Provide solution
```

**Discussion:**
- [Key takeaway 1]
- [Key takeaway 2]
```

---

## Wrap-up Quiz (Optional)

Use these for a fun end-of-session quiz:

1. What's faster for dev builds: Webpack or Vite?
2. Which way do loaders execute: left-to-right or right-to-left?
3. What does HMR stand for?
4. Name one tool to analyze bundle size
5. What's the main advantage of code splitting?

**Answers:** 1. Vite, 2. Right-to-left, 3. Hot Module Replacement, 4. webpack-bundle-analyzer (or similar), 5. Faster initial load / better caching
