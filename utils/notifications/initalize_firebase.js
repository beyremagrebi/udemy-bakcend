// firebase.js
const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

// Initialize Firebase only once using a closure
const initializeFirebase = (() => {
  let firebaseAdminInstance = null;

  return () => {
    if (firebaseAdminInstance) {
      return firebaseAdminInstance;
    }

    const serviceAccountPath = path.join(__dirname, 'studiffy-server-key.json');

    // Check if the service account file exists
    if (!fs.existsSync(serviceAccountPath)) {
      throw new Error(`The service account JSON file was not found at the path: ${serviceAccountPath}`);
    }

    try {
      // Initialize Firebase
      admin.initializeApp({
        credential: admin.credential.cert(require(serviceAccountPath)),
      });

      firebaseAdminInstance = admin;
    } catch (error) {
      throw new Error(`Error initializing Firebase: ${error.message}`);
    }

    return firebaseAdminInstance;
  };
})();

module.exports = {
  getAdmin: () => initializeFirebase(),
};
