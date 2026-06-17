import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const TAG_LENGTH = 16;

// Derivar clave desde la clave maestra
function deriveKey(masterKey: string): Buffer {
  return crypto.scryptSync(masterKey, 'sync-mysql-salt', KEY_LENGTH);
}

/**
 * Encripta una contraseña MySQL
 */
export function encryptPassword(password: string): string {
  const masterKey = process.env.MYSQL_ENCRYPTION_KEY || 'default-master-key-change-in-production';
  const key = deriveKey(masterKey);
  
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipher(ALGORITHM, key);
  cipher.setAAD(Buffer.from('mysql-password', 'utf8'));
  
  let encrypted = cipher.update(password, 'utf8');
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  
  const tag = cipher.getAuthTag();
  
  // Combinar IV + tag + datos encriptados
  const result = Buffer.concat([iv, tag, encrypted]);
  return result.toString('base64');
}

/**
 * Desencripta una contraseña MySQL
 */
export function decryptPassword(encryptedPassword: string): string {
  const masterKey = process.env.MYSQL_ENCRYPTION_KEY || 'default-master-key-change-in-production';
  const key = deriveKey(masterKey);
  
  const buffer = Buffer.from(encryptedPassword, 'base64');
  
  // Extraer IV, tag y datos encriptados
  const iv = buffer.subarray(0, IV_LENGTH);
  const tag = buffer.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const encrypted = buffer.subarray(IV_LENGTH + TAG_LENGTH);
  
  const decipher = crypto.createDecipher(ALGORITHM, key);
  decipher.setAAD(Buffer.from('mysql-password', 'utf8'));
  decipher.setAuthTag(tag);
  
  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  
  return decrypted.toString('utf8');
}

/**
 * Genera una clave maestra segura
 */
export function generateMasterKey(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Valida si una contraseña encriptada puede ser desencriptada
 */
export function validateEncryptedPassword(encryptedPassword: string): boolean {
  try {
    decryptPassword(encryptedPassword);
    return true;
  } catch (error) {
    return false;
  }
}