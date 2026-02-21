#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const babel = require('@babel/core');

let ID = 0;

/**
 * Resolve config file path from CLI or cwd
 * Usage: node bundler.js [--config path/to/great.config.js]
 */
function getConfigPath() {
  const args = process.argv.slice(2);
  const configIndex = args.indexOf('--config');
  if (configIndex !== -1 && args[configIndex + 1]) {
    return path.resolve(process.cwd(), args[configIndex + 1]);
  }
  return path.resolve(process.cwd(), 'great.config.js');
}

/**
 * Load great.config.js from the given path
 * Returns config with resolved root (directory of config file)
 */
function loadConfig(configPath) {
  if (!fs.existsSync(configPath)) {
    return null;
  }
  const config = require(configPath);
  const root = path.dirname(path.resolve(configPath));
  return {
    ...config,
    root,
    input: config.input != null ? config.input : 'src/index.js',
    output: {
      path: (config.output && config.output.path) || 'dist',
      filename: (config.output && config.output.filename) || 'bundle.js',
      ...config.output,
    },
    devServer: {
      port: 3000,
      open: false,
      htmlEntry: 'index.html',
      ...(config.devServer || {}),
    },
  };
}

/**
 * Phase 1: Create an asset (module) from a file
 * - Read the file content
 * - Parse it into an AST (Abstract Syntax Tree)
 * - Extract dependencies (import statements)
 * - Transform the code using Babel
 */
function createAsset(filename) {
  // Read the file content
  const content = fs.readFileSync(filename, 'utf-8');

  // Parse the content to get the AST
  const ast = parser.parse(content, {
    sourceType: 'module', // Support ES6 imports
  });

  // Array to store dependencies (imported files)
  const dependencies = [];

  // Traverse the AST to find import declarations
  traverse(ast, {
    ImportDeclaration: ({ node }) => {
      // node.source.value contains the path: './utils.js'
      dependencies.push(node.source.value);
    },
  });

  // Transform ES6+ code to ES5 using Babel (use require so preset resolves from this package's node_modules)
  const { code } = babel.transformFromAstSync(ast, null, {
    presets: [require('@babel/preset-env')],
  });

  // Create and return the asset
  const id = ID++;
  return {
    id,
    filename,
    dependencies,
    code,
  };
}

/**
 * Phase 2: Build the dependency graph
 * - Start from the entry file
 * - Recursively process all dependencies
 * - Create a graph of all modules
 */
function createGraph(entry) {
  // Start with the entry point
  const mainAsset = createAsset(entry);

  // Queue to process dependencies breadth-first
  const queue = [mainAsset];

  // Process each asset in the queue
  for (const asset of queue) {
    // Get the directory of the current file
    const dirname = path.dirname(asset.filename);

    // Create a mapping object for this module's dependencies
    // This maps relative paths to module IDs
    asset.mapping = {};

    // Process each dependency
    asset.dependencies.forEach((relativePath) => {
      // Resolve the absolute path
      let absolutePath = path.join(dirname, relativePath);

      // Add .js extension if not present
      if (!absolutePath.endsWith('.js')) {
        absolutePath += '.js';
      }

      // Check if we've already processed this file
      const existingAsset = queue.find((a) => a.filename === absolutePath);

      if (existingAsset) {
        // Reuse existing asset
        asset.mapping[relativePath] = existingAsset.id;
      } else {
        // Create new asset for this dependency
        const childAsset = createAsset(absolutePath);

        // Map the relative path to the child's ID
        asset.mapping[relativePath] = childAsset.id;

        // Add to queue to process its dependencies
        queue.push(childAsset);
      }
    });
  }

  return queue;
}

/**
 * Phase 3: Generate the bundle
 * - Take the dependency graph
 * - Create a self-contained bundle
 * - Implement a custom require() function
 * - Wrap everything in an IIFE (Immediately Invoked Function Expression)
 */
function bundle(graph) {
  // Build the modules object
  // Format: { id: [code, mapping] }
  let modules = '';

  graph.forEach((mod) => {
    modules += `${mod.id}: [
      function (require, module, exports) {
        ${mod.code}
      },
      ${JSON.stringify(mod.mapping)},
    ],`;
  });

  // Create the final bundle
  // This creates a self-executing function that:
  // 1. Defines a custom require() function
  // 2. Implements the module system
  // 3. Starts execution from module 0 (entry point)
  const result = `
    (function(modules) {
      // Custom require function
      function require(id) {
        const [fn, mapping] = modules[id];

        // Local require function for this module
        function localRequire(relativePath) {
          // Convert relative path to module ID
          return require(mapping[relativePath]);
        }

        // Module object to store exports
        const module = { exports: {} };

        // Execute the module function
        fn(localRequire, module, module.exports);

        // Return the exports
        return module.exports;
      }

      // Start the application from entry point (module 0)
      require(0);
    })({${modules}})
  `;

  return result;
}

/**
 * Main execution
 * Build the bundle and save it to disk
 * @param {Object} [config] - Optional config. If omitted, loads from great.config.js (cwd or --config)
 */
function build(config) {
  const configPath = getConfigPath();
  const resolvedConfig = config || loadConfig(configPath);

  if (!resolvedConfig) {
    console.error('❌ Config not found:', configPath);
    console.log('💡 Create great.config.js in your project or run with --config path/to/great.config.js');
    process.exit(1);
  }

  const { root, input, output, devServer } = resolvedConfig;
  const entryFile = path.resolve(root, input);
  const outputDir = path.resolve(root, output.path);
  const outputFile = path.join(outputDir, output.filename);
  const htmlEntry = devServer && devServer.htmlEntry;

  console.log('🚀 Starting build process...');
  console.log(`   Config: ${configPath}`);
  console.log(`   Entry: ${entryFile}`);
  console.log(`   Output: ${outputFile}`);

  // Check if entry file exists
  if (!fs.existsSync(entryFile)) {
    console.error('❌ Entry file not found:', entryFile);
    console.log('💡 Set "input" in great.config.js to your entry file');
    process.exit(1);
  }

  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Phase 2: Build the dependency graph
  console.log('📊 Building dependency graph...');
  const graph = createGraph(entryFile);

  console.log(`✅ Found ${graph.length} modules:`);
  graph.forEach((asset) => {
    console.log(`   - ${asset.filename} (ID: ${asset.id})`);
  });

  // Phase 3: Generate the bundle
  console.log('📦 Generating bundle...');
  const bundleCode = bundle(graph);

  // Write to disk
  fs.writeFileSync(outputFile, bundleCode);

  // Emit dist/index.html that references the bundle (for preview mode)
  if (htmlEntry) {
    const srcHtmlPath = path.join(root, htmlEntry);
    if (fs.existsSync(srcHtmlPath)) {
      let html = fs.readFileSync(srcHtmlPath, 'utf-8');
      // Replace script src from entry (e.g. src/index.js) to bundle filename
      const scriptRef = input.replace(/\\/g, '/');
      const scriptRe = new RegExp(
        '(<script\\s+[^>]*src=["\'])' + scriptRef.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(["\'])',
        'i'
      );
      if (scriptRe.test(html)) {
        html = html.replace(scriptRe, `$1${output.filename}$2`);
        const distHtmlPath = path.join(outputDir, path.basename(htmlEntry));
        fs.writeFileSync(distHtmlPath, html);
        console.log(`✅ HTML entry written: ${distHtmlPath}`);
      }
    }
  }

  console.log(`✅ Bundle created: ${outputFile}`);
  console.log(`📁 Size: ${(bundleCode.length / 1024).toFixed(2)} KB`);
  console.log('🎉 Build complete!');

  return resolvedConfig;
}

// Run the build if this file is executed directly
if (require.main === module) {
  build();
}

// Export functions for use in other files
module.exports = {
  createAsset,
  createGraph,
  bundle,
  build,
  getConfigPath,
  loadConfig,
};
