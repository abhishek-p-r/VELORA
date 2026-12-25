import { auth } from './firebase';

const API_URL = import.meta.env.VITE_BACKEND_API_URL || 'http://localhost:4000';

export async function dispatchAdminNotification({ userId, title, body, type, orderId = null }) {
  if (!auth?.currentUser || !userId) return { skipped: true };
  try {
    const token = await auth.currentUser.getIdToken();
    const res = await fetch(`${API_URL}/api/notifications/dispatch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ userId, title, body, type, orderId }),
    });
    return await res.json();
  } catch (err) {
    console.warn('Notification dispatch skipped/failed:', err.message);
    return { error: err.message };
  }
}

export async function uploadToCloudinary(file) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !preset) {
    throw new Error('Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in .env');
  }
  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', preset);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Cloudinary upload failed');
  return data.secure_url;
}
