#!/usr/bin/env node
'use strict';
const path = require('path');
// Load server from this package so deps resolve from great's node_modules
let serverPath;
try {
  serverPath = require.resolve('great/server.js');
} catch {
  serverPath = path.join(__dirname, '..', 'server.js');
}
require(serverPath);
