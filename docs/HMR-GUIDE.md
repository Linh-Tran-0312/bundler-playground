# Hot Module Replacement (HMR) - Deep Dive

## What is HMR?

Hot Module Replacement (HMR) is a feature that allows modules to be updated in the browser **without a full page reload**, preserving application state.

## How HMR Works - Step by Step

### Phase 1: File Change Detection

```
Developer saves file
         ↓
File system watcher detects change
         ↓
Bundler compiles only changed module
         ↓
Generates "hot update" files
```

### Phase 2: Update Notification

```
Webpack Dev Server (via WebSocket)
         ↓
Sends update manifest to browser
         ↓
{
  "hash": "abc123",
  "updated": ["./src/App.js"]
}
```

### Phase 3: Module Update

```
HMR Runtime in Browser
         ↓
Fetches updated module code
         ↓
Replaces old module in module cache
         ↓
Re-executes module
         ↓
Updates UI without full reload
```

## Implementing HMR

### Basic Webpack HMR Setup

**webpack.config.js:**

```javascript
const webpack = require('webpack');

module.exports = {
  mode: 'development',
  entry: './src/index.js',
  devServer: {
    hot: true,           // Enable HMR
    port: 3000,
    open: true,
    liveReload: false,   // Disable fallback to full reload
  },
  plugins: [
    new webpack.HotModuleReplacementPlugin(), // Usually automatic in webpack 5
  ],
};
```

### Accepting Hot Updates in Code

**index.js:**

```javascript
import { render } from './app.js';

render();

// Accept hot updates for this module
if (module.hot) {
  module.hot.accept('./app.js', () => {
    console.log('App module updated!');
    render(); // Re-render with new code
  });
}
```

## HMR API

### module.hot.accept()

Accept updates for a module:

```javascript
// Accept updates for a single dependency
module.hot.accept('./dependency.js', () => {
  // Handle the update
});

// Accept updates for multiple dependencies
module.hot.accept(['./dep1.js', './dep2.js'], () => {
  // Handle the updates
});

// Accept updates for this module itself
module.hot.accept((updatedModule) => {
  // Handle self update
});
```

### module.hot.dispose()

Clean up before update:

```javascript
if (module.hot) {
  module.hot.dispose((data) => {
    // Clean up event listeners
    element.removeEventListener('click', handler);
    
    // Store state to be reused
    data.currentState = getCurrentState();
  });
  
  module.hot.accept(() => {
    // Access stored data
    const previousState = module.hot.data.currentState;
    restoreState(previousState);
  });
}
```

### module.hot.decline()

Reject hot updates:

```javascript
if (module.hot) {
  // Force full reload when this module updates
  module.hot.decline();
  
  // Or decline specific dependencies
  module.hot.decline('./critical-module.js');
}
```

## Real-World HMR Examples

### Example 1: React Component HMR

**Using react-refresh (Modern Approach):**

```bash
npm install @pmmmwh/react-refresh-webpack-plugin react-refresh
```

**webpack.config.js:**

```javascript
const ReactRefreshWebpackPlugin = require('@pmmmwh/react-refresh-webpack-plugin');

module.exports = {
  mode: 'development',
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules/,
        use: [
          {
            loader: 'babel-loader',
            options: {
              plugins: ['react-refresh/babel'],
            },
          },
        ],
      },
    ],
  },
  plugins: [
    new ReactRefreshWebpackPlugin(),
  ],
  devServer: {
    hot: true,
  },
};
```

**Component.jsx:**

```javascript
import React, { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}

// No manual HMR code needed with React Refresh!
// State is preserved automatically
```

### Example 2: CSS HMR

**webpack.config.js:**

```javascript
module.exports = {
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [
          'style-loader', // Injects CSS and handles HMR
          'css-loader',
        ],
      },
      {
        test: /\.scss$/,
        use: [
          'style-loader', // HMR for SASS too!
          'css-loader',
          'sass-loader',
        ],
      },
    ],
  },
};
```

CSS updates are automatically hot-reloaded! No additional code needed.

### Example 3: State Management HMR (Redux)

**store.js:**

```javascript
import { createStore } from 'redux';
import rootReducer from './reducers';

const store = createStore(rootReducer);

if (module.hot) {
  // Accept updates to reducers
  module.hot.accept('./reducers', () => {
    const nextRootReducer = require('./reducers').default;
    store.replaceReducer(nextRootReducer);
    console.log('Reducers updated!');
  });
}

export default store;
```

### Example 4: API Configuration HMR

**apiConfig.js:**

```javascript
export const API_ENDPOINTS = {
  users: '/api/users',
  posts: '/api/posts',
};

export const API_TIMEOUT = 5000;
```

**apiClient.js:**

```javascript
import { API_ENDPOINTS, API_TIMEOUT } from './apiConfig.js';

let currentConfig = { API_ENDPOINTS, API_TIMEOUT };

function createClient(config) {
  return {
    get: (endpoint) => fetch(config.API_ENDPOINTS[endpoint]),
    timeout: config.API_TIMEOUT,
  };
}

let client = createClient(currentConfig);

if (module.hot) {
  module.hot.accept('./apiConfig.js', () => {
    console.log('API config updated!');
    const newConfig = require('./apiConfig.js');
    currentConfig = newConfig;
    client = createClient(newConfig);
  });
}

export default client;
```

## HMR Boundaries

### What is an HMR Boundary?

An HMR boundary is a module that accepts updates for itself or its dependencies.

```
App.js (HMR boundary ✓)
  ├── Header.js (no boundary)
  ├── Content.js (no boundary)
  └── Footer.js (HMR boundary ✓)
      └── FooterLinks.js (no boundary)
```

**Behavior:**
- Change `Header.js` → Updates `App.js` (nearest boundary)
- Change `FooterLinks.js` → Updates `Footer.js` (nearest boundary)
- Change `App.js` → Updates `App.js` (self boundary)
- No boundary found → Full page reload

### Creating Effective Boundaries

**Good Boundary (Root Component):**

```javascript
// App.js
import React from 'react';
import { Home } from './pages/Home';
import { About } from './pages/About';

function App() {
  return (
    <Router>
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />
    </Router>
  );
}

if (module.hot) {
  module.hot.accept(); // Accept updates for App
}

export default App;
```

**Good Boundary (Isolated Feature):**

```javascript
// Chart.js
import { renderChart } from './chartRenderer';

let chartInstance = null;

export function initChart(data) {
  chartInstance = renderChart(data);
}

if (module.hot) {
  module.hot.dispose(() => {
    // Cleanup
    if (chartInstance) {
      chartInstance.destroy();
    }
  });
  
  module.hot.accept((updatedModule) => {
    // Re-render with preserved data
    const currentData = chartInstance.getData();
    chartInstance = updatedModule.renderChart(currentData);
  });
}
```

## Debugging HMR

### Enable HMR Logging

**webpack.config.js:**

```javascript
module.exports = {
  devServer: {
    hot: true,
    client: {
      logging: 'info', // 'none' | 'error' | 'warn' | 'info' | 'log' | 'verbose'
      overlay: {
        errors: true,
        warnings: false,
      },
    },
  },
};
```

### Check HMR Status in Console

```javascript
if (module.hot) {
  console.log('HMR is enabled');
  
  // Check HMR status
  module.hot.status(); // 'idle' | 'check' | 'prepare' | 'ready' | 'dispose' | 'apply'
  
  // Listen to HMR status changes
  module.hot.addStatusHandler((status) => {
    console.log('HMR Status:', status);
  });
}
```

### Common HMR Issues

**Issue 1: Full Page Reload Instead of HMR**

**Cause:** No HMR boundary accepting the update.

**Solution:**
```javascript
// Add this to your entry point or root component
if (module.hot) {
  module.hot.accept();
}
```

**Issue 2: State is Lost on Update**

**Cause:** Component remounts completely.

**Solution:** Use `react-refresh` or implement proper state preservation:

```javascript
if (module.hot) {
  module.hot.dispose((data) => {
    data.state = getCurrentState(); // Preserve state
  });
  
  module.hot.accept(() => {
    if (module.hot.data.state) {
      restoreState(module.hot.data.state); // Restore state
    }
  });
}
```

**Issue 3: Memory Leaks**

**Cause:** Event listeners or timers not cleaned up.

**Solution:**

```javascript
const interval = setInterval(() => {
  console.log('Polling...');
}, 1000);

if (module.hot) {
  module.hot.dispose(() => {
    clearInterval(interval); // Cleanup!
  });
}
```

**Issue 4: CSS Not Updating**

**Cause:** Using `MiniCssExtractPlugin` in development.

**Solution:** Use `style-loader` in dev, `MiniCssExtractPlugin` in production:

```javascript
module.exports = (env) => ({
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [
          env.production 
            ? MiniCssExtractPlugin.loader 
            : 'style-loader',
          'css-loader',
        ],
      },
    ],
  },
});
```

## HMR Performance Tips

### 1. Use Lazy Compilation

```javascript
// webpack.config.js
module.exports = {
  experiments: {
    lazyCompilation: {
      entries: false, // Don't lazy compile entry points
      imports: true,  // Lazy compile dynamic imports
    },
  },
};
```

### 2. Optimize Build Cache

```javascript
module.exports = {
  cache: {
    type: 'filesystem',
    buildDependencies: {
      config: [__filename],
    },
  },
};
```

### 3. Reduce HMR Payload

```javascript
module.exports = {
  optimization: {
    runtimeChunk: 'single', // Extract runtime to reduce update size
  },
};
```

## HMR in Other Bundlers

### Vite HMR

**Vite has HMR built-in and enabled by default:**

```javascript
// No configuration needed!
// Just use Vite's HMR API

if (import.meta.hot) {
  import.meta.hot.accept((newModule) => {
    // Handle update
  });
  
  import.meta.hot.dispose(() => {
    // Cleanup
  });
}
```

### Parcel HMR

**Parcel also has HMR built-in:**

```javascript
if (module.hot) {
  module.hot.accept(() => {
    // Handle update
  });
}
```

## Summary

**Key Concepts:**
1. HMR updates modules without full reload
2. Requires HMR boundaries to work
3. Framework-specific plugins make it seamless
4. CSS HMR works automatically with `style-loader`
5. Proper cleanup prevents memory leaks

**Best Practices:**
- ✅ Use framework-specific HMR solutions (React Refresh, Vue HMR)
- ✅ Create HMR boundaries at feature boundaries
- ✅ Clean up side effects in `dispose()`
- ✅ Preserve state when needed
- ✅ Test full reload scenario too

**When to Use HMR:**
- ✅ Development mode
- ✅ Large applications with slow initial load
- ✅ Complex state that's tedious to recreate
- ✅ Iterating on UI components

**When NOT to Use HMR:**
- ❌ Production builds
- ❌ Very simple apps with fast reloads
- ❌ When debugging requires full reload
