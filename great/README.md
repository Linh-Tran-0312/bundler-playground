# Great

A minimal JavaScript bundler built from scratch for learning purposes. It resolves ES module imports, transforms code with Babel, and outputs a single bundle plus an optional HTML entry for preview.

## Package overview

- **Name:** `great`
- **Entry:** `index.js` (programmatic API); CLI via `great-build` and `great-serve`
- **Config:** `great.config.js` in the project that uses great (see below)

## Installation

### Install great in your project

From a project that lives next to the `great` folder:

```json
{
  "dependencies": {
    "great": "file:../great"
  },
  "scripts": {
    "build": "great-build",
    "dev": "great-serve",
    "preview": "npm run build && great-serve --preview"
  }
}
```

Then run `npm install`.

### Install great’s own dependencies (when developing great)

From the `great` directory:

```bash
./setup.sh
# or: npm install
```

## Usage

### CLI (from a project that depends on great)

- **`great-build`** – Builds using `great.config.js` in the current directory. Writes `dist/bundle.js` and, if `devServer.htmlEntry` is set, `dist/index.html` (with the script tag pointing at the bundle).
- **`great-serve`** – Starts the dev server (serves from project root; your HTML can load source files).
- **`great-serve --preview`** – Serves only from `dist/` (the built `index.html` and `bundle.js`). Use after a build to test the production-like output.

Typical npm scripts in the consuming project:

- `npm run build` → `great-build`
- `npm run dev` → `great-serve`
- `npm run preview` → `npm run build && great-serve --preview`

### Programmatic API

```javascript
const { build, loadConfig, getConfigPath } = require('great');

// Build using great.config.js in process.cwd()
build();

// Or with explicit config
const config = loadConfig(getConfigPath());
build(config);
```

### Running from the great package directory

If you run commands from inside the `great` folder, you still need a project with a `great.config.js` (e.g. the `example` project). From that project:

```bash
cd path/to/example
npm run build
npm run dev
# or
npm run preview
```

## Configuration: `great.config.js`

Create this file in the **project that uses great** (e.g. your app or the example app), not inside the great package:

```javascript
module.exports = {
  input: 'src/index.js',
  output: {
    path: 'dist',
    filename: 'bundle.js',
  },
  devServer: {
    port: 3000,
    htmlEntry: 'index.html',
  },
};
```

- **`input`** – Entry JS file (relative to the config file’s directory).
- **`output.path`** – Output directory (e.g. `dist`).
- **`output.filename`** – Bundle filename (e.g. `bundle.js`).
- **`devServer.htmlEntry`** – Path to the HTML file (e.g. `index.html`). If set, the build also writes `dist/index.html` with the script `src` updated from the entry file to the bundle file (for preview mode).

## Build output

- **`dist/bundle.js`** – Single bundled file (IIFE with a small module runtime).
- **`dist/index.html`** – Only when `devServer.htmlEntry` is set. Copy of the HTML entry with the script tag changed to load `output.filename` (e.g. `bundle.js`) so that `great-serve --preview` serves the bundled app.

## Server modes

- **Dev (`great-serve`)** – Serves static files from the project root. Your root `index.html` can reference `src/index.js` or other source files for development.
- **Preview (`great-serve --preview`)** – Serves only from `dist/`. Uses `dist/index.html` and `dist/bundle.js` so you can test the bundled output.

## Requirements

- Node.js >= 14
- A project with `great.config.js` and a dependency on `great` (e.g. `"great": "file:../great"`)

For more navigation and presentation material, see **INDEX.md** in this folder.
