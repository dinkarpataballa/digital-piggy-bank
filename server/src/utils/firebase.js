import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serviceAccountPath = path.resolve(__dirname, '../../firebase-service-account.json');

let firebaseApp = null;

if (fs.existsSync(serviceAccountPath)) {
  const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf-8'));
  firebaseApp = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
  console.log('Firebase Admin initialized');
} else {
  console.warn('Firebase service account not found — Google Sign-In will be unavailable');
}

export async function verifyFirebaseToken(idToken) {
  if (!firebaseApp) {
    throw new Error('Firebase is not configured. Place firebase-service-account.json in the server directory.');
  }
  return admin.auth().verifyIdToken(idToken);
}
