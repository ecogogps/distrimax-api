import { Request, Response } from 'express';
import { 
  sendPushNotification, 
  sendMulticastNotification, 
  sendTopicNotification,
  subscribeToTopic,
  unsubscribeFromTopic 
} from '../../config/firebase';

interface NotificationRequest {
  token?: string;
  tokens?: string[];
  topic?: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

// Enviar notificación a un dispositivo específico
export const sendNotification = async (req: Request<{}, {}, NotificationRequest>, res: Response): Promise<void> => {
  try {
    const { token, title, body, data } = req.body;

    if (!token || !title || !body) {
      res.status(400).json({
        success: false,
        message: 'Token, título y cuerpo son requeridos'
      });
      return;
    }

    const result = await sendPushNotification(token, title, body, data);
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Notificación enviada exitosamente',
        messageId: result.messageId
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error al enviar notificación',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Error en sendNotification:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
};

// Enviar notificación a múltiples dispositivos
export const sendMulticastNotifications = async (req: Request<{}, {}, NotificationRequest>, res: Response): Promise<void> => {
  try {
    const { tokens, title, body, data } = req.body;

    if (!tokens || !Array.isArray(tokens) || tokens.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Array de tokens es requerido'
      });
      return;
    }

    if (!title || !body) {
      res.status(400).json({
        success: false,
        message: 'Título y cuerpo son requeridos'
      });
      return;
    }

    const result = await sendMulticastNotification(tokens, title, body, data);
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Notificaciones enviadas',
        successCount: result.successCount,
        failureCount: result.failureCount,
        responses: result.responses
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error al enviar notificaciones',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Error en sendMulticastNotifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
};

// Enviar notificación a un topic
export const sendTopicNotifications = async (req: Request<{}, {}, NotificationRequest>, res: Response): Promise<void> => {
  try {
    const { topic, title, body, data } = req.body;

    if (!topic || !title || !body) {
      res.status(400).json({
        success: false,
        message: 'Topic, título y cuerpo son requeridos'
      });
      return;
    }

    const result = await sendTopicNotification(topic, title, body, data);
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Notificación de topic enviada exitosamente',
        messageId: result.messageId
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error al enviar notificación de topic',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Error en sendTopicNotifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
};

interface TopicSubscriptionRequest {
  tokens: string[];
  topic: string;
}

// Suscribir dispositivos a un topic
export const subscribeDevicesToTopic = async (req: Request<{}, {}, TopicSubscriptionRequest>, res: Response): Promise<void> => {
  try {
    const { tokens, topic } = req.body;

    if (!tokens || !Array.isArray(tokens) || tokens.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Array de tokens es requerido'
      });
      return;
    }

    if (!topic) {
      res.status(400).json({
        success: false,
        message: 'Topic es requerido'
      });
      return;
    }

    const result = await subscribeToTopic(tokens, topic);
    
    if (result.success) {
      res.json({
        success: true,
        message: `Dispositivos suscritos al topic: ${topic}`,
        response: result.response
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error al suscribir dispositivos',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Error en subscribeDevicesToTopic:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
};

// Desuscribir dispositivos de un topic
export const unsubscribeDevicesFromTopic = async (req: Request<{}, {}, TopicSubscriptionRequest>, res: Response): Promise<void> => {
  try {
    const { tokens, topic } = req.body;

    if (!tokens || !Array.isArray(tokens) || tokens.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Array de tokens es requerido'
      });
      return;
    }

    if (!topic) {
      res.status(400).json({
        success: false,
        message: 'Topic es requerido'
      });
      return;
    }

    const result = await unsubscribeFromTopic(tokens, topic);
    
    if (result.success) {
      res.json({
        success: true,
        message: `Dispositivos desuscritos del topic: ${topic}`,
        response: result.response
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Error al desuscribir dispositivos',
        error: result.error
      });
    }
  } catch (error) {
    console.error('Error en unsubscribeDevicesFromTopic:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
};