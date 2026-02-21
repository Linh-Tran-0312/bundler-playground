#!/usr/bin/env node
const express = require('express');
const path = require('path');
const { build, getConfigPath, loadConfig } = require('./bundler');

// Load config (from cwd or --config)
const configPath = getConfigPath();
const config = loadConfig(configPath);

if (!config) {
  console.error('❌ Config not found:', configPath);
  console.log('💡 Run the server from your project directory (where great.config.js lives)');
  console.log('   Or: node server.js --config path/to/great.config.js');
  process.exit(1);
}

const isPreview = process.argv.includes('--preview');
const { root, output, devServer } = config;
const PORT = devServer.port || 3000;
const htmlEntry = devServer.htmlEntry || 'index.html';
const outputDir = path.join(root, output.path);

const app = express();

if (isPreview) {
  // Preview mode: serve only from dist (bundled index.html + bundle.js)
  app.use(express.static(outputDir));
  app.get('/', (req, res) => {
    res.sendFile(path.join(outputDir, path.basename(htmlEntry)));
  });
} else {
  // Dev mode: serve from project root, HTML loads src files
  app.use(express.static(root));
  app.use(`/${output.path}`, express.static(outputDir));
  app.get('/', (req, res) => {
    res.sendFile(path.join(root, htmlEntry));
  });
}

// API endpoint to trigger rebuild
app.post('/rebuild', (req, res) => {
  try {
    console.log('🔄 Rebuilding bundle...');
    build(config);
    res.json({ success: true, message: 'Bundle rebuilt successfully' });
  } catch (error) {
    console.error('❌ Build failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log('');
  console.log(isPreview ? '📦 Great Bundler Preview (dist)' : '🚀 Great Bundler Development Server');
  console.log('=====================================');
  console.log(`📡 Server running at: http://localhost:${PORT}`);
  console.log(`📂 Serving from: ${isPreview ? outputDir : root}`);
  console.log(`📦 Output: ${output.path}/${output.filename}`);
  console.log('');
  if (!isPreview) {
    console.log('💡 Tips:');
    console.log('   - Edit your source files and run build to rebuild');
    console.log('   - Refresh the browser to see changes');
    console.log('');
  }
  console.log('Press Ctrl+C to stop the server');
  console.log('');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});
