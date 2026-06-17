import * as admin from 'firebase-admin';

// Configuración de Firebase Admin
export const initializeFirebase = (): void => {
  try {
    if (!admin.apps.length) {
      const serviceAccount = {
        type: "service_account",
        project_id: process.env.FIREBASE_PROJECT_ID,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
        private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        client_id: process.env.FIREBASE_CLIENT_ID,
        auth_uri: process.env.FIREBASE_AUTH_URI,
        token_uri: process.env.FIREBASE_TOKEN_URI,
        auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_CERT_URL,
        client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL
      };

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount as admin.ServiceAccount)
      });

      console.log('🔥 Firebase Admin SDK inicializado correctamente');
    }
  } catch (error) {
    console.error('❌ Error al inicializar Firebase:', error instanceof Error ? error.message : error);
    throw error;
  }
};

interface NotificationResponse {
  success: boolean;
  messageId?: string;
  error?: string;
}

interface MulticastResponse {
  success: boolean;
  successCount?: number;
  failureCount?: number;
  responses?: admin.messaging.SendResponse[];
  error?: string;
}

interface TopicResponse {
  success: boolean;
  response?: admin.messaging.TopicManagementResponse;
  error?: string;
}

// Función para enviar notificación push
export const sendPushNotification = async (
  token: string, 
  title: string, 
  body: string, 
  data: Record<string, string> = {}
): Promise<NotificationResponse> => {
  try {
    const message: admin.messaging.Message = {
      notification: {
        title,
        body
      },
      data: {
        ...data,
        timestamp: new Date().toISOString()
      },
      token
    };

    const response = await admin.messaging().send(message);
    console.log('✅ Notificación enviada exitosamente:', response);
    return { success: true, messageId: response };
  } catch (error) {
    console.error('❌ Error al enviar notificación:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
  }
};

// Función para enviar notificación a múltiples dispositivos
export const sendMulticastNotification = async (
  tokens: string[], 
  title: string, 
  body: string, 
  data: Record<string, string> = {}
): Promise<MulticastResponse> => {
  try {
    const message: admin.messaging.MulticastMessage = {
      notification: {
        title,
        body
      },
      data: {
        ...data,
        timestamp: new Date().toISOString()
      },
      tokens
    };

    const response = await admin.messaging().sendMulticast(message);
    console.log('✅ Notificaciones multicast enviadas:', response);
    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
      responses: response.responses
    };
  } catch (error) {
    console.error('❌ Error al enviar notificaciones multicast:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
  }
};

// Función para enviar notificación a un topic
export const sendTopicNotification = async (
  topic: string, 
  title: string, 
  body: string, 
  data: Record<string, string> = {}
): Promise<NotificationResponse> => {
  try {
    const message: admin.messaging.Message = {
      notification: {
        title,
        body
      },
      data: {
        ...data,
        timestamp: new Date().toISOString()
      },
      topic
    };

    const response = await admin.messaging().send(message);
    console.log('✅ Notificación de topic enviada:', response);
    return { success: true, messageId: response };
  } catch (error) {
    console.error('❌ Error al enviar notificación de topic:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
  }
};

// Función para suscribir tokens a un topic
export const subscribeToTopic = async (tokens: string[], topic: string): Promise<TopicResponse> => {
  try {
    const response = await admin.messaging().subscribeToTopic(tokens, topic);
    console.log('✅ Tokens suscritos al topic:', response);
    return { success: true, response };
  } catch (error) {
    console.error('❌ Error al suscribir al topic:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
  }
};

// Función para desuscribir tokens de un topic
export const unsubscribeFromTopic = async (tokens: string[], topic: string): Promise<TopicResponse> => {
  try {
    const response = await admin.messaging().unsubscribeFromTopic(tokens, topic);
    console.log('✅ Tokens desuscritos del topic:', response);
    return { success: true, response };
  } catch (error) {
    console.error('❌ Error al desuscribir del topic:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
  }
};

export { admin };