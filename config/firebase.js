"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.admin = exports.unsubscribeFromTopic = exports.subscribeToTopic = exports.sendTopicNotification = exports.sendMulticastNotification = exports.sendPushNotification = exports.initializeFirebase = void 0;
const admin = __importStar(require("firebase-admin"));
exports.admin = admin;
// Configuración de Firebase Admin
const initializeFirebase = () => {
    var _a;
    try {
        if (!admin.apps.length) {
            const serviceAccount = {
                type: "service_account",
                project_id: process.env.FIREBASE_PROJECT_ID,
                private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
                private_key: (_a = process.env.FIREBASE_PRIVATE_KEY) === null || _a === void 0 ? void 0 : _a.replace(/\\n/g, '\n'),
                client_email: process.env.FIREBASE_CLIENT_EMAIL,
                client_id: process.env.FIREBASE_CLIENT_ID,
                auth_uri: process.env.FIREBASE_AUTH_URI,
                token_uri: process.env.FIREBASE_TOKEN_URI,
                auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_CERT_URL,
                client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL
            };
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount)
            });
            console.log('🔥 Firebase Admin SDK inicializado correctamente');
        }
    }
    catch (error) {
        console.error('❌ Error al inicializar Firebase:', error instanceof Error ? error.message : error);
        throw error;
    }
};
exports.initializeFirebase = initializeFirebase;
// Función para enviar notificación push
const sendPushNotification = async (token, title, body, data = {}) => {
    try {
        const message = {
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
    }
    catch (error) {
        console.error('❌ Error al enviar notificación:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
    }
};
exports.sendPushNotification = sendPushNotification;
// Función para enviar notificación a múltiples dispositivos
const sendMulticastNotification = async (tokens, title, body, data = {}) => {
    try {
        const message = {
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
    }
    catch (error) {
        console.error('❌ Error al enviar notificaciones multicast:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
    }
};
exports.sendMulticastNotification = sendMulticastNotification;
// Función para enviar notificación a un topic
const sendTopicNotification = async (topic, title, body, data = {}) => {
    try {
        const message = {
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
    }
    catch (error) {
        console.error('❌ Error al enviar notificación de topic:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
    }
};
exports.sendTopicNotification = sendTopicNotification;
// Función para suscribir tokens a un topic
const subscribeToTopic = async (tokens, topic) => {
    try {
        const response = await admin.messaging().subscribeToTopic(tokens, topic);
        console.log('✅ Tokens suscritos al topic:', response);
        return { success: true, response };
    }
    catch (error) {
        console.error('❌ Error al suscribir al topic:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
    }
};
exports.subscribeToTopic = subscribeToTopic;
// Función para desuscribir tokens de un topic
const unsubscribeFromTopic = async (tokens, topic) => {
    try {
        const response = await admin.messaging().unsubscribeFromTopic(tokens, topic);
        console.log('✅ Tokens desuscritos del topic:', response);
        return { success: true, response };
    }
    catch (error) {
        console.error('❌ Error al desuscribir del topic:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error desconocido' };
    }
};
exports.unsubscribeFromTopic = unsubscribeFromTopic;
