import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

let firebaseAdminInstance: typeof admin | null = null;

export function getAdmin(): typeof admin {
  if (firebaseAdminInstance) {
    return firebaseAdminInstance;
  }

  const serviceAccountPath = path.join(__dirname, '../../src/notification/studiffy-server-key.json');
  if (!fs.existsSync(serviceAccountPath)) {
    throw new Error(`The service account JSON file was not found at the path: ${serviceAccountPath}`);
  }

  try {
    const serviceAccount = require(serviceAccountPath);

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });

    firebaseAdminInstance = admin;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Error initializing Firebase: ${error.message}`);
    } else {
      throw new Error('Unknown error initializing Firebase');
    }
  }

  return firebaseAdminInstance;
}
