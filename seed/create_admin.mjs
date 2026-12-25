// Provisions a VELORA Admin account in Firebase Auth + Firestore users/{uid} (role: 'admin').
// Usage:
//   ADMIN_EMAIL=admin@velorapure.com ADMIN_PASSWORD='YourStrongPassword!' node seed/create_admin.mjs
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import admin from 'firebase-admin';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../backend-api/.env') });

const email = process.env.ADMIN_EMAIL || process.argv[2];
const password = process.env.ADMIN_PASSWORD || process.argv[3];
const name = process.env.ADMIN_NAME || 'VELORA Platform Admin';

if (!email || !password || password.length < 8) {
  console.error('Provide ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) via env or CLI arguments.');
  process.exit(1);
}

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!projectId || !clientEmail || !privateKey) {
  console.error('Missing Firebase Admin credentials in backend-api/.env.');
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
});

async function run() {
  let userRecord;
  try {
    userRecord = await admin.auth().getUserByEmail(email);
    await admin.auth().updateUser(userRecord.uid, { password, displayName: name });
    console.log(`Updated existing Firebase Auth user: ${userRecord.uid}`);
  } catch {
    userRecord = await admin.auth().createUser({ email, password, displayName: name });
    console.log(`Created new Firebase Auth admin user: ${userRecord.uid}`);
  }

  await admin.firestore().collection('users').doc(userRecord.uid).set(
    {
      uid: userRecord.uid,
      name,
      email,
      phone: process.env.ADMIN_PHONE || '',
      role: 'admin',
      isActive: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  console.log(`Assigned role="admin" in Firestore users/${userRecord.uid}.`);
}

run().catch((err) => {
  console.error('Failed to create admin:', err.message);
  process.exit(1);
});
