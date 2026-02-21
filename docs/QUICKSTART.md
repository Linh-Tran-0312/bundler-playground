# Simple Bundler - Quick Start Guide

## Setup Instructions

### 1. Install Dependencies

```bash
cd simple-bundler
npm install
```

This will install:
- `@babel/parser` - Parse JavaScript into AST
- `@babel/traverse` - Walk through the AST
- `@babel/core` - Transform code
- `@babel/preset-env` - Convert ES6+ to ES5
- `express` - Development server

### 2. Build the Bundle

```bash
npm run build
```

Expected output:
```
🚀 Starting build process...
📊 Building dependency graph...
✅ Found 3 modules:
   - /path/to/example/src/index.js (ID: 0)
   - /path/to/example/src/utils.js (ID: 1)
   - /path/to/example/src/math.js (ID: 2)
📦 Generating bundle...
✅ Bundle created: /path/to/example/dist/bundle.js
📁 Size: X.XX KB
🎉 Build complete!
```

### 3. Start the Development Server

```bash
npm run serve
```

Expected output:
```
🚀 Simple Bundler Development Server
=====================================
📡 Server running at: http://localhost:3000
📂 Serving files from: /path/to/example
```

### 4. Open in Browser

Navigate to `http://localhost:3000` and you should see:
- Welcome message showing the bundle loaded
- Interactive buttons demonstrating module imports
- Bundle information display

## Understanding the Code Flow

### Step 1: Entry Point (`index.js`)

```javascript
import { greet, displayMessage } from './utils.js';
import { add, multiply } from './math.js';
```

The bundler starts here and discovers two dependencies.

### Step 2: Dependency Resolution

```
index.js (ID: 0)
├── utils.js (ID: 1)
└── math.js (ID: 2)
```

Each module gets a unique ID.

### Step 3: Code Transformation

Original code (ES6+):
```javascript
import { greet } from './utils.js';
const message = greet('World');
```

Transformed code (ES5):
```javascript
var _utils = require('./utils.js');
var message = _utils.greet('World');
```

### Step 4: Bundle Generation

All modules are wrapped in functions and included in a single file:

```javascript
(function(modules) {
  function require(id) {
    // Custom require implementation
  }
  require(0); // Start from entry point
})({
  0: [function(require, module, exports) { /* index.js code */ }, {}],
  1: [function(require, module, exports) { /* utils.js code */ }, {}],
  2: [function(require, module, exports) { /* math.js code */ }, {}]
})
```

## Experiment with the Bundler

### Add a New Module

1. Create `example/src/string.js`:

```javascript
export function uppercase(str) {
  return str.toUpperCase();
}

export function lowercase(str) {
  return str.toLowerCase();
}
```

2. Import it in `index.js`:

```javascript
import { uppercase } from './string.js';
console.log(uppercase('hello bundler'));
```

3. Rebuild:

```bash
npm run build
```

4. Check the output - you should now see 4 modules!

### Visualize the Module Graph

Add this to `bundler.js` after `createGraph()`:

```javascript
function visualizeGraph(graph) {
  console.log('\n📊 Dependency Graph:');
  graph.forEach((asset) => {
    console.log(`\nModule ${asset.id}: ${path.basename(asset.filename)}`);
    console.log(`  Dependencies:`);
    Object.entries(asset.mapping).forEach(([dep, id]) => {
      console.log(`    - ${dep} → Module ${id}`);
    });
  });
}
```

Call it in the `build()` function:
```javascript
visualizeGraph(graph);
```

### Add Watch Mode

Create `bundler-watch.js`:

```javascript
const fs = require('fs');
const path = require('path');
const { build } = require('./bundler');

const srcDir = path.join(__dirname, 'example/src');

console.log('👀 Watching for changes...');

fs.watch(srcDir, { recursive: true }, (eventType, filename) => {
  if (filename && filename.endsWith('.js')) {
    console.log(`\n🔄 File changed: ${filename}`);
    try {
      build();
      console.log('✅ Rebuild successful!');
    } catch (error) {
      console.error('❌ Build failed:', error.message);
    }
  }
});
```

Run it:
```bash
node bundler-watch.js
```

## Common Issues and Solutions

### Issue: "Cannot find module '@babel/parser'"

**Solution:**
```bash
npm install
```

### Issue: "Entry file not found"

**Solution:** Ensure `example/src/index.js` exists.

### Issue: Bundle not updating

**Solution:** 
1. Stop the server (Ctrl+C)
2. Run `npm run build`
3. Restart server with `npm run serve`
4. Hard refresh browser (Cmd+Shift+R or Ctrl+Shift+R)

### Issue: Port 3000 already in use

**Solution:** Change port in `server.js`:
```javascript
const PORT = 3001; // Change to any available port
```

## Next Steps

### 1. Add Source Maps

Modify the Babel transform to include source maps:

```javascript
const { code, map } = babel.transformFromAstSync(ast, null, {
  presets: ['@babel/preset-env'],
  sourceMaps: true,
  sourceFileName: filename,
});
```

### 2. Add Minification

Install terser:
```bash
npm install terser
```

In `bundle()` function:
```javascript
const { minify } = require('terser');
const minified = await minify(result);
return minified.code;
```

### 3. Add Plugin System

Create a plugin interface:

```javascript
class BundlerPlugin {
  apply(compiler) {
    compiler.hooks.beforeBuild.tap('MyPlugin', () => {
      // Do something before build
    });
  }
}
```

### 4. Handle CSS Files

Add CSS parsing:

```javascript
function createAsset(filename) {
  if (filename.endsWith('.css')) {
    const content = fs.readFileSync(filename, 'utf-8');
    return {
      id: ID++,
      filename,
      dependencies: [],
      code: `const style = document.createElement('style');
             style.textContent = ${JSON.stringify(content)};
             document.head.appendChild(style);`
    };
  }
  // ... existing JS handling
}
```

## Performance Tips

### 1. Enable Caching

Create a cache for parsed modules:

```javascript
const moduleCache = new Map();

function createAsset(filename) {
  if (moduleCache.has(filename)) {
    return moduleCache.get(filename);
  }
  // ... parse and create asset
  moduleCache.set(filename, asset);
  return asset;
}
```

### 2. Parallel Processing

Use worker threads for transformation:

```javascript
const { Worker } = require('worker_threads');

function transformInParallel(assets) {
  return Promise.all(
    assets.map(asset => 
      new Promise((resolve) => {
        const worker = new Worker('./transform-worker.js');
        worker.postMessage(asset);
        worker.on('message', resolve);
      })
    )
  );
}
```

## Learning Resources

### Recommended Reading Order:

1. **AST Explorer** (https://astexplorer.net/)
   - Paste your code and see the AST
   - Understand how parsers see your code

2. **Babel Handbook**
   - Learn about transformations
   - Understand preset-env

3. **Minipack Tutorial**
   - Similar project with detailed explanations
   - Great for understanding module bundling

4. **Webpack Documentation**
   - See how production bundlers work
   - Compare features

### Debugging Tips:

1. **Print the AST:**
   ```javascript
   console.log(JSON.stringify(ast, null, 2));
   ```

2. **Inspect transformed code:**
   ```javascript
   console.log('Transformed:', code);
   ```

3. **Check the mapping:**
   ```javascript
   console.log('Mapping:', asset.mapping);
   ```

## Quiz Yourself

Test your understanding:

1. What are the 4 phases of bundling?
2. Why do we need to transform ES6+ to ES5?
3. What is the purpose of the module mapping object?
4. How does the custom `require()` function work?
5. What would break if we removed the IIFE wrapper?

## Congratulations!

You now understand how bundlers work at a fundamental level. This knowledge will help you:
- Debug build issues
- Configure Webpack more effectively
- Understand error messages
- Optimize build performance
- Appreciate modern bundler features

Keep experimenting and building! 🚀
