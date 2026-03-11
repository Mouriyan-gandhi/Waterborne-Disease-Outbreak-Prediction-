const admin = require('firebase-admin');

if (!admin.apps.length) {
    admin.initializeApp(); // picks up FIREBASE_CONFIG env var automatically in Cloud Functions
}

exports.db = admin.firestore();
exports.adminAuth = admin.auth();
exports.storage = admin.storage();
