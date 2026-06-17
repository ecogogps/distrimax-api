const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function setupFirebase() {
  console.log('🔥 Configuración de Firebase para Distrimax Backend\n');
  
  console.log('Para obtener estas credenciales:');
  console.log('1. Ve a Firebase Console (https://console.firebase.google.com)');
  console.log('2. Selecciona tu proyecto');
  console.log('3. Ve a Configuración del proyecto > Cuentas de servicio');
  console.log('4. Haz clic en "Generar nueva clave privada"');
  console.log('5. Descarga el archivo JSON\n');

  const projectId = await question('Ingresa el Project ID de Firebase: ');
  const privateKeyId = await question('Ingresa el Private Key ID: ');
  const privateKey = await question('Ingresa la Private Key (incluye \\n): ');
  const clientEmail = await question('Ingresa el Client Email: ');
  const clientId = await question('Ingresa el Client ID: ');
  const authUri = await question('Ingresa la Auth URI (por defecto: https://accounts.google.com/o/oauth2/auth): ') || 'https://accounts.google.com/o/oauth2/auth';
  const tokenUri = await question('Ingresa la Token URI (por defecto: https://oauth2.googleapis.com/token): ') || 'https://oauth2.googleapis.com/token';
  const authProviderCert = await question('Ingresa la Auth Provider x509 Cert URL (por defecto: https://www.googleapis.com/oauth2/v1/certs): ') || 'https://www.googleapis.com/oauth2/v1/certs';
  const clientCertUrl = await question('Ingresa la Client x509 Cert URL: ');

  console.log('\n📱 Configuración de Firebase Cloud Messaging');
  const serverKey = await question('Ingresa el Server Key de FCM (opcional): ') || '';

  const envPath = path.join(__dirname, '.env');
  const envExamplePath = path.join(__dirname, '.env.example');

  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  // Eliminar configuraciones previas de Firebase si existen
  envContent = envContent.replace(/^FIREBASE_.*$/gm, '').replace(/\n\n+/g, '\n\n');

  // Agregar nuevas configuraciones de Firebase
  const firebaseConfig = `
# Firebase Configuration
FIREBASE_PROJECT_ID=${projectId}
FIREBASE_PRIVATE_KEY_ID=${privateKeyId}
FIREBASE_PRIVATE_KEY="${privateKey.replace(/\\n/g, '\\n')}"
FIREBASE_CLIENT_EMAIL=${clientEmail}
FIREBASE_CLIENT_ID=${clientId}
FIREBASE_AUTH_URI=${authUri}
FIREBASE_TOKEN_URI=${tokenUri}
FIREBASE_AUTH_PROVIDER_CERT_URL=${authProviderCert}
FIREBASE_CLIENT_CERT_URL=${clientCertUrl}
FIREBASE_SERVER_KEY=${serverKey}
`;

  envContent += firebaseConfig;

  // Escribir archivo .env
  fs.writeFileSync(envPath, envContent);

  // Actualizar .env.example si existe
  if (fs.existsSync(envExamplePath)) {
    let envExampleContent = fs.readFileSync(envExamplePath, 'utf8');
    envExampleContent = envExampleContent.replace(/^FIREBASE_.*$/gm, '').replace(/\n\n+/g, '\n\n');
    
    const firebaseExampleConfig = `
# Firebase Configuration
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY_ID=your_private_key_id
FIREBASE_PRIVATE_KEY="your_private_key"
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_CLIENT_ID=your_client_id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_CERT_URL=your_client_cert_url
FIREBASE_SERVER_KEY=your_server_key
`;

    envExampleContent += firebaseExampleConfig;
    fs.writeFileSync(envExamplePath, envExampleContent);
  }

  console.log('\n✅ Configuración de Firebase completada!');
  console.log('📄 Archivo .env actualizado con las credenciales de Firebase');
  console.log('📄 Archivo .env.example actualizado con plantilla');
  
  console.log('\n🚀 Próximos pasos:');
  console.log('1. Ejecuta: npm install firebase-admin');
  console.log('2. Reinicia el servidor de desarrollo');
  console.log('3. Las notificaciones push estarán disponibles en /api/notifications');

  rl.close();
}

setupFirebase().catch(console.error);