const path = require('path');

module.exports = {
  // Entry point (relative to this config file's directory)
  input: 'src/index.js',

  // Output options
  output: {
    path: 'dist',
    filename: 'bundle.js',
  },

  // Development server options
  devServer: {
    port: 3000,
    // Optional: open browser on start
    open: false,
    // Optional: path to HTML entry (relative to project root)
    htmlEntry: 'index.html',
  },
};
