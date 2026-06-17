import * as admin from 'firebase-admin';
import logger from './logger';
import pool from '../config/database';

// Initialize Firebase Admin SDK
let isFirebaseInitialized = false;

const initializeFirebase = () => {
  if (!isFirebaseInitialized) {
    try {
      logger.info('[PUSH NOTIFICATION] Initializing Firebase Admin SDK...');
      
      // Check if Firebase app already exists
      if (admin.apps.length > 0) {
        isFirebaseInitialized = true;
        return true;
      }
      
      // Initialize Firebase Admin with service account key
      // Check if we have individual Firebase credentials
      if (process.env.FIREBASE_PROJECT_ID && 
          process.env.FIREBASE_PRIVATE_KEY && 
          process.env.FIREBASE_CLIENT_EMAIL) {
        
        // Debug: Check if private key is loaded correctly
        logger.debug("[PUSH NOTIFICATION] Firebase credentials check:");
        logger.debug("[PUSH NOTIFICATION] - Project ID: " + process.env.FIREBASE_PROJECT_ID);
        logger.debug("[PUSH NOTIFICATION] - Client Email: " + process.env.FIREBASE_CLIENT_EMAIL);
        logger.debug("[PUSH NOTIFICATION] - Private Key Length: " + (process.env.FIREBASE_PRIVATE_KEY?.length || 0));
        const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
        logger.debug("[PUSH NOTIFICATION] - Processed Private Key Length: " + (privateKey?.length || 0));
        logger.debug("[PUSH NOTIFICATION] - Private Key Preview: " + (privateKey?.substring(0, 50) || 'N/A'));
        
        // Validate required fields
        if (!privateKey || !privateKey.includes('BEGIN PRIVATE KEY')) {
          throw new Error('Invalid Firebase private key format');
        }
        
        const serviceAccount = {
          type: "service_account",
          project_id: process.env.FIREBASE_PROJECT_ID,
          private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
          private_key: privateKey,
          client_email: process.env.FIREBASE_CLIENT_EMAIL,
          client_id: process.env.FIREBASE_CLIENT_ID,
          auth_uri: process.env.FIREBASE_AUTH_URI || "https://accounts.google.com/o/oauth2/auth",
          token_uri: process.env.FIREBASE_TOKEN_URI || "https://oauth2.googleapis.com/token",
          auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_CERT_URL || "https://www.googleapis.com/oauth2/v1/certs",
          client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL
        };
        
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
          projectId: process.env.FIREBASE_PROJECT_ID,
        });
        
        isFirebaseInitialized = true;
        logger.info('[PUSH NOTIFICATION] Firebase Admin SDK initialized successfully');
        logger.info(`[PUSH NOTIFICATION] Firebase app name: ${admin.app().name}`);
        logger.info(`[PUSH NOTIFICATION] Firebase project ID: ${admin.app().options.projectId}`);
        return true;
        
      } else if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
        // Fallback to full JSON key if provided
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
        
        isFirebaseInitialized = true;
        logger.info('[PUSH NOTIFICATION] Firebase Admin SDK initialized successfully');
        return true;
        
      } else {
        // For development, log that Firebase is in test mode
        logger.warn('[PUSH NOTIFICATION] Firebase service account key not found. Running in test mode.');
        // Don't initialize Firebase in test mode
        return false;
      }
      
    } catch (error) {
      logger.error('[PUSH NOTIFICATION] Failed to initialize Firebase Admin SDK:', error);
      return false;
    }
  }
  return true;
};

// Interface for push notification message
export interface PushNotificationMessage {
  title: string;
  body: string;
  data?: {
    [key: string]: string;
  };
  imageUrl?: string;
}

// Interface for FCM token from database
interface FCMTokenRecord {
  id: number;
  user_id: number;
  token: string;
  device_type: string;
  is_active: boolean;
}

/**
 * Get active FCM tokens for a user
 */
const getUserFCMTokens = async (userId: number): Promise<string[]> => {
  try {
    logger.debug(`[PUSH NOTIFICATION] Getting FCM tokens for user ${userId}`);
    const [result] = await pool.query(
      'SELECT token FROM fcm_tokens WHERE user_id = ? AND is_active = 1',
      [userId]
    );
    
    const tokens = (result as FCMTokenRecord[]).map(row => row.token);
    logger.debug(`[PUSH NOTIFICATION] Found ${tokens.length} active FCM tokens for user ${userId}`);
    return tokens;
  } catch (error) {
    logger.error(`[PUSH NOTIFICATION] Error fetching FCM tokens for user ${userId}:`, error);
    return [];
  }
};


/**
 * Send push notification to a user using Firebase Cloud Messaging
 */
export const sendPushNotification = async (
  userId: number,
  message: PushNotificationMessage
): Promise<void> => {
  try {
    logger.info(`[PUSH NOTIFICATION] Attempting to send notification to user ${userId}`);
    logger.debug(`[PUSH NOTIFICATION] Message: ${message.title} - ${message.body}`);
    
    // Initialize Firebase if not already done
    const firebaseReady = initializeFirebase();
    
    if (!firebaseReady) {
      // In test mode, just log the notification
      logger.info(`[PUSH NOTIFICATION - TEST MODE] To user #${userId}: ${message.title} - ${message.body}`);
      logger.debug(`[PUSH NOTIFICATION DATA] ${JSON.stringify(message.data || {})}`);
      return;
    }

    // Get user's FCM tokens
    const tokens = await getUserFCMTokens(userId);
    
    if (tokens.length === 0) {
      logger.warn(`[PUSH NOTIFICATION] No FCM tokens found for user ${userId}`);
      return;
    }

    // Prepare the message
    const fcmMessage: admin.messaging.MulticastMessage = {
      notification: {
        title: message.title,
        body: message.body,
        imageUrl: message.imageUrl,
      },
      data: message.data || {},
      tokens: tokens,
      android: {
        notification: {
          channelId: 'distrimax_orders',
          priority: 'high' as const,
          defaultSound: true,
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    // Send the message
    logger.info(`[PUSH NOTIFICATION] Sending notification to ${tokens.length} tokens for user ${userId}`);
    logger.debug(`[PUSH NOTIFICATION] Firebase app project ID: ${admin.app().options.projectId}`);
    logger.debug(`[PUSH NOTIFICATION] FCM token preview: ${tokens[0].substring(0, 20)}...`);
    
    try {
      let response;
      
      // Test single message first for better error handling
      if (tokens.length === 1) {
        logger.debug(`[PUSH NOTIFICATION] Using single message send for 1 token`);
        const singleMessage = {
          token: tokens[0],
          notification: fcmMessage.notification,
          data: fcmMessage.data,
          android: fcmMessage.android,
          apns: fcmMessage.apns
        };
        
        const singleResponse = await admin.messaging().send(singleMessage);
        logger.info(`[PUSH NOTIFICATION] Single message sent successfully: ${singleResponse}`);
        
        // Convert to multicast format for consistency
        response = {
          successCount: 1,
          failureCount: 0,
          responses: [{ success: true, messageId: singleResponse }]
        };
      } else {
        response = await admin.messaging().sendMulticast(fcmMessage);
      }
      
      // Log results
      logger.info(`[PUSH NOTIFICATION] Successfully sent ${response.successCount}/${tokens.length} notifications to user ${userId}`);
      
      if (response.failureCount > 0) {
        logger.warn(`[PUSH NOTIFICATION] Failed to send ${response.failureCount} notifications to user ${userId}`);
        
        // Handle failed tokens (remove invalid ones)
        const failedTokens: string[] = [];
        response.responses.forEach((resp, idx) => {
          if (!resp.success) {
            const error = resp.error;
            logger.error(`[PUSH NOTIFICATION] Failed to send to token ${tokens[idx].substring(0, 20)}...: ${error?.message}`);
            
            // Remove invalid tokens
            if (error?.code === 'messaging/invalid-registration-token' || 
                error?.code === 'messaging/registration-token-not-registered') {
              failedTokens.push(tokens[idx]);
            }
          }
        });
        
        // Remove invalid tokens from database
        if (failedTokens.length > 0) {
          await removeInvalidTokens(failedTokens);
        }
      }
    } catch (messagingError: any) {
      logger.error(`[PUSH NOTIFICATION] Firebase messaging error for user ${userId}:`, messagingError);
      
      // Check for specific Firebase errors
      if (messagingError.code === 'messaging/authentication-error') {
        logger.error('[PUSH NOTIFICATION] Firebase authentication error - check service account credentials');
      } else if (messagingError.code === 'messaging/project-not-found') {
        logger.error('[PUSH NOTIFICATION] Firebase project not found - check project ID');
      } else if (messagingError.message && messagingError.message.includes('404')) {
        logger.error('[PUSH NOTIFICATION] Firebase 404 error - likely invalid project ID or FCM not enabled');
      }
      
      throw messagingError;
    }
    
  } catch (error) {
    logger.error(`[PUSH NOTIFICATION] Error sending push notification to user ${userId}:`, error);
    throw error;
  }
};

/**
 * Send push notification to multiple users
 */
export const sendPushNotificationToMultipleUsers = async (
  userIds: number[],
  message: PushNotificationMessage
): Promise<void> => {
  try {
    // Send notifications in parallel
    const promises = userIds.map(userId => sendPushNotification(userId, message));
    await Promise.allSettled(promises);
    
    logger.info(`[PUSH NOTIFICATION] Sent push notifications to ${userIds.length} users`);
  } catch (error) {
    logger.error('[PUSH NOTIFICATION] Error sending push notifications to multiple users:', error);
    throw error;
  }
};

/**
 * Remove invalid FCM tokens from database
 */
const removeInvalidTokens = async (tokens: string[]): Promise<void> => {
  try {
    if (tokens.length === 0) return;
    
    const placeholders = tokens.map(() => '?').join(',');
    await pool.query(
      `UPDATE fcm_tokens SET is_active = 0 WHERE token IN (${placeholders})`,
      tokens
    );
    
    logger.info(`[PUSH NOTIFICATION] Deactivated ${tokens.length} invalid FCM tokens`);
  } catch (error) {
    logger.error('[PUSH NOTIFICATION] Error removing invalid FCM tokens:', error);
  }
};

/**
 * Test Firebase connection and configuration
 */
export const testFirebaseConnection = async (): Promise<boolean> => {
  try {
    logger.info('[PUSH NOTIFICATION] Testing Firebase connection...');
    
    const firebaseReady = initializeFirebase();
    if (!firebaseReady) {
      logger.warn('[PUSH NOTIFICATION] Firebase not initialized - running in test mode');
      return false;
    }
    
    // Try to get Firebase project info
    const app = admin.app();
    logger.info(`[PUSH NOTIFICATION] Firebase app initialized with project: ${app.options.projectId}`);
    
    // Try to access Firebase services
    const messaging = admin.messaging();
    logger.info('[PUSH NOTIFICATION] Firebase messaging service accessible');
    
    logger.info('[PUSH NOTIFICATION] Firebase connection test passed');
    return true;
    
  } catch (error) {
    logger.error('[PUSH NOTIFICATION] Firebase connection test failed:', error);
    return false;
  }
};

/**
 * Save FCM token for a user with duplicate prevention
 */
export const saveFCMToken = async (
  userId: number,
  token: string,
  deviceType: 'android' | 'ios' | 'web',
  deviceId?: string
): Promise<void> => {
  try {
    logger.info(`[PUSH NOTIFICATION] Saving FCM token for user ${userId}`);
    logger.debug(`[PUSH NOTIFICATION] Device type: ${deviceType}, Device ID: ${deviceId || 'not provided'}`);
    
    // First, deactivate any existing tokens with the same token value (prevent duplicates across users)
    const [duplicateTokens] = await pool.query(
      'SELECT id, user_id FROM fcm_tokens WHERE token = ? AND is_active = 1 AND user_id != ?',
      [token, userId]
    );
    
    if ((duplicateTokens as any[]).length > 0) {
      logger.warn(`[PUSH NOTIFICATION] Found ${(duplicateTokens as any[]).length} duplicate tokens from other users. Deactivating them.`);
      const duplicateIds = (duplicateTokens as any[]).map(row => row.id);
      const placeholders = duplicateIds.map(() => '?').join(',');
      await pool.query(
        `UPDATE fcm_tokens SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id IN (${placeholders})`,
        duplicateIds
      );
      
      (duplicateTokens as any[]).forEach(row => {
        logger.info(`[PUSH NOTIFICATION] Deactivated duplicate token for user ${row.user_id}`);
      });
    }
    
    // Check if token already exists for this user and device
    const [existingToken] = await pool.query(
      'SELECT id FROM fcm_tokens WHERE user_id = ? AND device_id = ? AND device_type = ?',
      [userId, deviceId || '', deviceType]
    );
    
    if ((existingToken as any[]).length > 0) {
      // Update existing token
      logger.info(`[PUSH NOTIFICATION] Updating existing FCM token for user ${userId}`);
      await pool.query(
        'UPDATE fcm_tokens SET token = ?, is_active = 1, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND device_id = ? AND device_type = ?',
        [token, userId, deviceId || '', deviceType]
      );
    } else {
      // Insert new token
      logger.info(`[PUSH NOTIFICATION] Inserting new FCM token for user ${userId}`);
      await pool.query(
        'INSERT INTO fcm_tokens (user_id, token, device_type, device_id, is_active) VALUES (?, ?, ?, ?, 1)',
        [userId, token, deviceType, deviceId || '']
      );
    }
    
    logger.info(`[PUSH NOTIFICATION] FCM token saved successfully for user ${userId} on ${deviceType}`);
  } catch (error) {
    logger.error(`[PUSH NOTIFICATION] Error saving FCM token for user ${userId}:`, error);
    logger.error(`[PUSH NOTIFICATION] Token preview: ${token.substring(0, 20)}...`);
    logger.error(`[PUSH NOTIFICATION] Error details:`, error);
    throw error;
  }
};
