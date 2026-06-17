import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { User, UserWithoutPassword, UserModel } from '../models/user.model';
import logger from './logger';

// Load environment variables
dotenv.config();

// Get JWT secret from environment variables
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

interface TokenPayload {
  userId: number;
  email: string;
  role: string;
}

/**
 * Generate a JWT token for a user
 */
export const generateToken = (user: User): string => {
  try {
    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role?.name || 'customer'
    };

    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN
    });
  } catch (error) {
    logger.error(`Error generating token: ${error instanceof Error ? error.message : 'Unknown error'}`);
    throw error;
  }
};

/**
 * Generate a random token for sync operations
 */
export const generateSyncToken = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Verify and decode a JWT token
 */
export const verifyToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    logger.error(`Error verifying token: ${error instanceof Error ? error.message : 'Unknown error'}`);
    throw error;
  }
};

/**
 * Create a user response object with token
 */
export const createUserAuthResponse = (user: User, token: string): { token: string; user: UserWithoutPassword } => {
  const userWithoutPassword = UserModel.excludePassword(user);

  return {
    token,
    user: userWithoutPassword
  };
};

