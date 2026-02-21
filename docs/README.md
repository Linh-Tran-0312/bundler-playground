# Simple Bundler Implementation

A minimal JavaScript bundler built from scratch to demonstrate core bundling concepts.

## Features

- 📦 Module dependency resolution
- 🔄 Code transformation (ES6+ → ES5)
- 🎯 Bundle generation
- 🌐 Local development server
- 📝 Support for CommonJS and ES modules

## Installation

```bash
npm init -y
npm install @babel/parser @babel/traverse @babel/core @babel/preset-env express
```

## Project Structure

```
simple-bundler/
├── bundler.js           # Main bundler implementation
├── server.js            # Development server
├── example/
│   ├── index.html      # HTML entry point
│   ├── src/
│   │   ├── index.js    # JavaScript entry point
│   │   ├── utils.js    # Utility module
│   │   └── math.js     # Math module
│   └── dist/           # Output directory
└── package.json
```

## How to Use

### 1. Build the bundle

```bash
node bundler.js
```

### 2. Start the development server

```bash
node server.js
```

### 3. Open in browser

Navigate to `http://localhost:3000`

## How It Works

### Phase 1: Module Resolution

The bundler starts from an entry file and recursively discovers all dependencies:

```javascript
// Creates an asset (module) with its dependencies
function createAsset(filename) {
  // 1. Read file content
  // 2. Parse to AST (Abstract Syntax Tree)
  // 3. Extract import statements
  // 4. Return asset with unique ID
}
```

### Phase 2: Building Dependency Graph

Creates a graph of all modules and their relationships:

```javascript
function createGraph(entry) {
  // 1. Start with entry file
  // 2. Traverse dependencies
  // 3. Assign unique IDs
  // 4. Build complete module graph
}
```

### Phase 3: Bundle Generation

Combines all modules into a single executable file:

```javascript
function bundle(graph) {
  // 1. Create module map
  // 2. Transform code with Babel
  // 3. Wrap in IIFE (Immediately Invoked Function Expression)
  // 4. Implement custom require() and module system
}
```

### Phase 4: Development Server

Serves the HTML and bundled JavaScript:

```javascript
// Express server with static file serving
// Automatically rebuilds on file changes (optional)
```

## Implementation Details

### Module System

Our bundler creates a custom module system that mimics Node.js:

```javascript
// Each module is wrapped in a function
function(require, module, exports) {
  // Module code here
  const dep = require('./dependency.js');
}
```

### Dependency Mapping

```javascript
// Example dependency map structure
{
  0: {
    code: "transformed code...",
    mapping: {
      './utils.js': 1,
      './math.js': 2
    }
  },
  1: { code: "...", mapping: {} },
  2: { code: "...", mapping: {} }
}
```

## Limitations

This is a **learning tool** - it's simplified and lacks features of production bundlers:

- ❌ No CSS handling
- ❌ No code splitting
- ❌ No tree shaking
- ❌ No minification
- ❌ No hot module replacement
- ❌ No source maps
- ❌ Limited error handling

## Extending the Bundler

Ideas for enhancement:

1. **Add CSS support**: Parse and bundle CSS files
2. **Implement caching**: Speed up rebuilds
3. **Add source maps**: Debug original code
4. **Add watch mode**: Auto-rebuild on changes
5. **Plugin system**: Make it extensible

## Comparison with Production Bundlers

| Feature | Our Bundler | Webpack | esbuild |
|---------|-------------|---------|---------|
| Build Speed | Slow | Medium | Very Fast |
| JS Bundling | ✅ | ✅ | ✅ |
| CSS Bundling | ❌ | ✅ | ✅ |
| Code Splitting | ❌ | ✅ | ✅ |
| HMR | ❌ | ✅ | ❌ |
| Plugin System | ❌ | ✅ | ✅ |
| Learning Curve | Easy | Hard | Easy |

## Learning Resources

- [AST Explorer](https://astexplorer.net/) - Visualize AST
- [Babel Handbook](https://github.com/jamiebuilds/babel-handbook)
- [Webpack Core Concepts](https://webpack.js.org/concepts/)

## Credits

Inspired by:
- [Minipack](https://github.com/ronami/minipack) by Ronen Amiel
- "Modern Frontend Development with Node.js" book
- Webpack architecture documentation
