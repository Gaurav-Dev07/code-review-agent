import * as crypto from 'crypto';

const ALGORITHM = process.env.ENCRYPTION_ALGORITHM ?? 'aes-256-cbc';
const ENCRYPTION_KEY =
  process.env.ENCRYPTION_KEY ?? '12345678912345671234567891234567';
const IV_LENGTH = process.env.IV_LENGTH ? parseInt(process.env.IV_LENGTH) : 16; // For AES, this is always 16

console.log('ENCRYPTION_KEY', ENCRYPTION_KEY);
console.log('encryption key in helper.ts', process.env.ENCRYPTION_KEY);
/**
 * Encrypts a given text using AES encryption.
 *
 * @param text - The plain text string to encrypt.
 * @returns The encrypted string in the format: iv:encryptedData
 */
export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

/**
 * Decrypts an AES-encrypted string back to its original text.
 *
 * @param encryptedText - The encrypted string in the format: iv:encryptedData
 * @returns The original plain text string.
 */
export function decrypt(encryptedText: string): string {
  const [ivHex, encrypted] = encryptedText.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
