// Math operations module

/**
 * Adds two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Sum of a and b
 */
export function add(a, b) {
  console.log('add');
  return a + b;
}

/**
 * Subtracts two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Difference of a and b
 */
export function subtract(a, b) {
  console.log('subtract');
  return a - b;
}

/**
 * Multiplies two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Product of a and b
 */
export function multiply(a, b) {
  console.log('multiply');
  return a * b;
}

/**
 * Divides two numbers
 * @param {number} a - First number
 * @param {number} b - Second number
 * @returns {number} Quotient of a and b
 */
export function divide(a, b) {
  console.log('divide');
  if (b === 0) {
    throw new Error('Cannot divide by zero');
  }
  return a / b;
}

/**
 * Calculates the power of a number
 * @param {number} base - The base number
 * @param {number} exponent - The exponent
 * @returns {number} Result of base^exponent
 */
export function power(base, exponent) {
  return Math.pow(base, exponent);
}

console.log('🔢 Math module loaded');
