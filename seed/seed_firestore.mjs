// Seeds Firestore with 55 Califnco AquaPure products, coupons, and an optional admin bootstrap account.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import admin from 'firebase-admin';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../backend-api/.env') });

function initAdmin() {
  if (admin.apps.length) return admin.app();
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error('Missing FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, or FIREBASE_PRIVATE_KEY in backend-api/.env');
  }
  return admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
  });
}

async function seed() {
  initAdmin();
  const db = admin.firestore();

  const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8'));
  const coupons = JSON.parse(fs.readFileSync(path.join(__dirname, 'coupons.json'), 'utf8'));

  const batchSize = 400;
  for (let i = 0; i < products.length; i += batchSize) {
    const batch = db.batch();
    const slice = products.slice(i, i + batchSize);
    for (const p of slice) {
      const ref = db.collection('products').doc(p.id);
      batch.set(ref, {
        ...p,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    }
    await batch.commit();
  }
  console.log(`Seeded ${products.length} products.`);

  const couponBatch = db.batch();
  for (const c of coupons) {
    couponBatch.set(db.collection('coupons').doc(c.code), {
      ...c,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
  }
  await couponBatch.commit();
  console.log(`Seeded ${coupons.length} promotional coupons.`);
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
