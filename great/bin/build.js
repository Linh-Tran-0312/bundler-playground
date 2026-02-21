#!/usr/bin/env node
'use strict';
const path = require('path');
// Load bundler from this package so @babel/* resolve from great's node_modules
let bundlerPath;
try {
  bundlerPath = require.resolve('great/bundler.js');
} catch {
  bundlerPath = path.join(__dirname, '..', 'bundler.js');
}
const { build } = require(bundlerPath);
build();
