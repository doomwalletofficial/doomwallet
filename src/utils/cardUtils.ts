/**
 * Generates a random 16-digit card number
 * @returns A string representing a valid card number
 */
export const generateCardNumber = (): string => {
  const numbers = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10));
  return numbers.join('');
};

/**
 * Generates an expiry date 3 years from now
 * @returns A string in MM/YY format
 */
export const generateExpiryDate = (): string => {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 3);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  return `${month}/${year}`;
};

/**
 * Generates a random 3-digit CVV
 * @returns A string representing a valid CVV
 */
export const generateCVV = (): string => {
  return String(Math.floor(Math.random() * 900) + 100);
};