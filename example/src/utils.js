// Utility functions module

/**
 * Greets a user with a personalized message
 * @param {string} name - The name to greet
 * @returns {string} Greeting message
 */
export function greet(name) {
  return `Hello, ${name}! Welcome to our simple bundler demo.`;
}

/**
 * Displays a message in a DOM element
 * @param {HTMLElement} element - The element to display the message in
 * @param {string} message - The message to display
 */
export function displayMessage(element, message) {
  if (element) {
    element.innerHTML = `<strong>Message:</strong><br/>${message}`;
  }
}

/**
 * Formats a number as currency
 * @param {number} amount - The amount to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
  return `$${amount.toFixed(2)}`;
}

/**
 * Gets the current timestamp
 * @returns {string} Current timestamp
 */
export function getCurrentTime() {
  return new Date().toLocaleString();
}

console.log('📝 Utils module loaded');
