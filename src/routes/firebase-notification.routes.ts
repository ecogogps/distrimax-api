import { Router } from 'express';
import {
  sendNotification,
  sendMulticastNotifications,
  sendTopicNotifications,
  subscribeDevicesToTopic,
  unsubscribeDevicesFromTopic
} from '../controllers/firebase-notification.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router: Router = Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

/**
 * @route POST /api/firebase-notifications/send
 * @desc Enviar notificación push a un dispositivo específico
 * @access Private
 * @body {string} token - Token FCM del dispositivo
 * @body {string} title - Título de la notificación
 * @body {string} body - Cuerpo de la notificación
 * @body {object} data - Datos adicionales (opcional)
 */
router.post('/send', sendNotification);

/**
 * @route POST /api/firebase-notifications/multicast
 * @desc Enviar notificación push a múltiples dispositivos
 * @access Private
 * @body {array} tokens - Array de tokens FCM
 * @body {string} title - Título de la notificación
 * @body {string} body - Cuerpo de la notificación
 * @body {object} data - Datos adicionales (opcional)
 */
router.post('/multicast', sendMulticastNotifications);

/**
 * @route POST /api/firebase-notifications/topic
 * @desc Enviar notificación push a un topic
 * @access Private
 * @body {string} topic - Nombre del topic
 * @body {string} title - Título de la notificación
 * @body {string} body - Cuerpo de la notificación
 * @body {object} data - Datos adicionales (opcional)
 */
router.post('/topic', sendTopicNotifications);

/**
 * @route POST /api/firebase-notifications/subscribe
 * @desc Suscribir dispositivos a un topic
 * @access Private
 * @body {array} tokens - Array de tokens FCM
 * @body {string} topic - Nombre del topic
 */
router.post('/subscribe', subscribeDevicesToTopic);

/**
 * @route POST /api/firebase-notifications/unsubscribe
 * @desc Desuscribir dispositivos de un topic
 * @access Private
 * @body {array} tokens - Array de tokens FCM
 * @body {string} topic - Nombre del topic
 */
router.post('/unsubscribe', unsubscribeDevicesFromTopic);

export default router;