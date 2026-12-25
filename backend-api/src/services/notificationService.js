import { getDb, getFirebaseAdmin } from '../firebaseAdmin.js';

/**
 * Dispatches multi-channel free-tier notifications:
 * 1. Firestore notifications/{id} (in-app real-time bell)
 * 2. Firebase Cloud Messaging (FCM push notification)
 * 3. EmailJS REST API (transactional email)
 * 4. TextBee REST API (free Android SMS gateway)
 */
export async function dispatchNotification({
  userId,
  email,
  phone,
  fcmToken,
  title,
  body,
  type,
  orderId = null,
}) {
  const results = {
    inApp: false,
    push: { sent: false, reason: null },
    email: { sent: false, reason: null },
    sms: { sent: false, reason: null },
  };

  // 1. In-app Firestore record
  try {
    const db = getDb();
    const ref = db.collection('notifications').doc();
    await ref.set({
      id: ref.id,
      userId,
      title,
      body,
      type,
      orderId,
      read: false,
      createdAt: getFirebaseAdmin().firestore.FieldValue.serverTimestamp(),
    });
    results.inApp = true;
  } catch (err) {
    console.error('Firestore notification write error:', err.message);
  }

  // 2. FCM Push
  if (fcmToken) {
    try {
      await getFirebaseAdmin().messaging().send({
        token: fcmToken,
        notification: { title, body },
        data: { type: String(type || 'GENERAL'), orderId: String(orderId || '') },
      });
      results.push = { sent: true, reason: null };
    } catch (err) {
      results.push = { sent: false, reason: err.message };
    }
  } else {
    results.push = { sent: false, reason: 'No FCM device token registered for user.' };
  }

  // 3. EmailJS REST API
  const { EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY, EMAILJS_PRIVATE_KEY } =
    process.env;
  if (email && EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY) {
    try {
      const resp = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          accessToken: EMAILJS_PRIVATE_KEY || undefined,
          template_params: {
            to_email: email,
            subject: title,
            message: body,
            order_id: orderId || 'N/A',
            brand_name: 'Velora Water Systems',
          },
        }),
      });
      results.email = resp.ok
        ? { sent: true, reason: null }
        : { sent: false, reason: `EmailJS HTTP ${resp.status}` };
    } catch (err) {
      results.email = { sent: false, reason: err.message };
    }
  } else {
    results.email = { sent: false, reason: 'EmailJS credentials or recipient email not configured.' };
  }

  // 4. TextBee SMS Gateway (Free Tier)
  const { TEXTBEE_API_KEY, TEXTBEE_DEVICE_ID } = process.env;
  if (phone && TEXTBEE_API_KEY && TEXTBEE_DEVICE_ID) {
    try {
      const resp = await fetch(
        `https://api.textbee.dev/api/v1/gateway/devices/${TEXTBEE_DEVICE_ID}/send-sms`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': TEXTBEE_API_KEY,
          },
          body: JSON.stringify({
            recipients: [phone],
            message: `[Velora] ${title}: ${body}`,
          }),
        }
      );
      results.sms = resp.ok
        ? { sent: true, reason: null }
        : { sent: false, reason: `TextBee HTTP ${resp.status}` };
    } catch (err) {
      results.sms = { sent: false, reason: err.message };
    }
  } else {
    results.sms = { sent: false, reason: 'TextBee credentials or recipient phone not configured.' };
  }

  return results;
}
