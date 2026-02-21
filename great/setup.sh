#!/bin/bash

# Great Bundler - Setup Script
# Run from the great/ directory to install dependencies

echo "🚀 Great Bundler Setup"
echo "======================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found!"
    echo "Please run this script from the great directory"
    exit 1
fi

echo "📦 Installing dependencies..."
echo ""

# Install dependencies
npm install

if [ $? -ne 0 ]; then
    echo ""
    echo "❌ Installation failed!"
    echo "Try running: npm cache clean --force"
    exit 1
fi

echo ""
echo "✅ Dependencies installed successfully!"
echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "==========="
echo ""
echo "To use great in a project (e.g. ../example):"
echo "  1. In your project: npm install (with \"great\": \"file:../great\" in package.json)"
echo "  2. npm run build   # uses great-build"
echo "  3. npm run dev     # uses great-serve"
echo "  4. npm run preview # build then serve from dist/"
echo ""
echo "To run from this package directory:"
echo "  npm run build   # needs great.config.js in cwd"
echo "  npm run serve"
echo ""
echo "See README.md and INDEX.md for full docs."
echo "Happy bundling! 📦✨"
