// Entry point of our application
// // import './styles.css';  // Uncomment to see the build FAIL — our bundler only resolves .js and can't parse CSS. Webpack converts CSS to JS so it can be bundled.
import { greet, displayMessage } from './utils.js';
import { add, multiply } from './math.js';

console.log('🚀 Application started!');
console.log('📦 Our bundler successfully resolved all dependencies');

// Display initial message
const output = document.getElementById('output');
if (output) {
  const welcomeMessage = greet('Developer');
  output.innerHTML = `
    <strong>✅ Bundle loaded successfully!</strong><br/>
    <span style="color: #667eea;">${welcomeMessage}</span>
  `;
}

// Setup interactive buttons
const calculateBtn = document.getElementById('calculateBtn');
const greetBtn = document.getElementById('greetBtn');
const infoBtn = document.getElementById('infoBtn');
const interactiveOutput = document.getElementById('interactiveOutput');

if (calculateBtn) {
  calculateBtn.addEventListener('click', () => {
    const result = add(10, 5);
    const product = multiply(10, 5);
    interactiveOutput.innerHTML = `
      <strong>Math Module Results:</strong><br/>
      10 + 5 = ${result}<br/>
      10 × 5 = ${product}
    `;
  });
}

if (greetBtn) {
  greetBtn.addEventListener('click', () => {
    const name = prompt('Enter your name:', 'Friend');
    if (name) {
      const greeting = greet(name);
      displayMessage(interactiveOutput, greeting);
    }
  });
}

if (infoBtn) {
  infoBtn.addEventListener('click', () => {
    interactiveOutput.innerHTML = `
      <strong>📊 Bundle Information:</strong><br/>
      <br/>
      <strong>Modules Loaded:</strong><br/>
      • index.js (entry point)<br/>
      • utils.js (utility functions)<br/>
      • math.js (math operations)<br/>
      <br/>
      <strong>Features:</strong><br/>
      ✅ Dependency resolution<br/>
      ✅ ES6+ to ES5 transformation<br/>
      ✅ Custom module system<br/>
      ✅ Single bundle output
    `;
  });
}

// Export for potential use
export { add, multiply, greet };
