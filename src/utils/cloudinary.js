// src/utils/cloudinary.js
export async function uploadFileToCloudinary(
  file,
  { folder = 'swapup', cloudName, uploadPreset } = {}
) {
  // ใช้ค่าที่ส่งเข้ามาก่อน แล้วค่อย fallback ไป ENV (CRA/Next/Vite)
  const viteEnv = (typeof import.meta !== 'undefined' && import.meta.env) ? import.meta.env : {};
  const cn =
    cloudName ||
    process.env.REACT_APP_CLOUDINARY_CLOUD_NAME ||
    viteEnv.VITE_CLOUDINARY_CLOUD_NAME ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  const up =
    uploadPreset ||
    process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET ||
    viteEnv.VITE_CLOUDINARY_UPLOAD_PRESET ||
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  console.log('Cloudinary params (util)', { cn, up });

  if (!cn || !up) {
    console.error('⛔ Cloudinary ENV missing', { cn, up });
    throw new Error('Cloudinary configuration is missing. Please set CLOUDINARY_CLOUD_NAME & UPLOAD_PRESET env vars.');
  }

  const url = `https://api.cloudinary.com/v1_1/${cn}/auto/upload`;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', up);
  if (folder) formData.append('folder', folder);

  const res = await fetch(url, { method: 'POST', body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message || 'Cloudinary upload failed');
  return data.secure_url;
}
