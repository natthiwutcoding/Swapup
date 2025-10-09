// src/pages/UpdatePassword.js

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';

function UpdatePassword() {
  const navigate = useNavigate();
  // ✅ 1. เปลี่ยน state ให้อยู่ใน object เดียวกันเพื่อจัดการง่ายขึ้น
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [hasSession, setHasSession] = useState(false);

  // ✅ 2. สร้างฟังก์ชัน handleChange เพื่ออัปเดต state
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  useEffect(() => {
  (async () => {
    try {
      const url = new URL(window.location.href);

      // ✅ กรณี PKCE: ?code=...
      const code = url.searchParams.get('code');
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          console.error('exchangeCodeForSession error:', error);
          setError('ลิงก์หมดอายุหรือใช้ไปแล้ว กรุณาขออีเมลรีเซ็ตใหม่');
        } else {
          setHasSession(true);
          // ล้างพารามิเตอร์ code ออกจาก URL
          url.searchParams.delete('code');
          window.history.replaceState({}, '', url.pathname + url.search);
        }
        return;
      }

      // ✅ กรณี implicit: #access_token=...&refresh_token=...
      if (window.location.hash.includes('access_token')) {
        const h = new URLSearchParams(window.location.hash.slice(1));
        const access_token = h.get('access_token');
        const refresh_token = h.get('refresh_token');
        if (access_token && refresh_token) {
          const { error } = await supabase.auth.setSession({ access_token, refresh_token });
          if (error) {
            console.error('setSession error:', error);
            setError('ยืนยันสิทธิ์ไม่สำเร็จ กรุณาขออีเมลรีเซ็ตใหม่');
          } else {
            setHasSession(true);
            window.history.replaceState({}, '', window.location.pathname);
          }
        }
        return;
      }

      // ไม่มีโค้ด/โทเคนใน URL → เช็ก session ปกติ
      const { data: { session } } = await supabase.auth.getSession();
      setHasSession(!!session);
    } catch (e) {
      console.error(e);
    }
  })();

  // เฝ้าดูการเปลี่ยนแปลง session
  const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
    setHasSession(!!session);
  });
  return () => sub.subscription?.unsubscribe();
}, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    if (!hasSession) {
         setError('ไม่พบสิทธิ์การเข้าใช้งานหน้านี้ โปรดกด “ลืมรหัสผ่าน” ใหม่ แล้วเข้าผ่านลิงก์ในอีเมล');     
         return;
   }

    // ✅ 3. ตรวจสอบว่ารหัสผ่านตรงกันหรือไม่ (ก่อนทำอย่างอื่น)
    if (formData.password !== formData.confirmPassword) {
      setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return; // หยุดการทำงานทันที
    }

    // Supabase กำหนดให้รหัสผ่านต้องยาวอย่างน้อย 6 ตัวอักษร
    if (formData.password.length < 6) {
      setError('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: formData.password, // ✅ 4. ใช้รหัสผ่านจาก state object
    });

    setLoading(false);

    if (error) {
      console.error('Error updating password:', error.message);
      setError('ไม่สามารถอัปเดตรหัสผ่านได้: ' + error.message);
    } else {
      setSuccessMessage('อัปเดตรหัสผ่านสำเร็จ! กำลังนำคุณไปที่หน้าเข้าสู่ระบบ...');
      setTimeout(() => {
        navigate('/signin');
      }, 3000);
    }
  };

  

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-6">ตั้งรหัสผ่านใหม่</h2>
        
        {successMessage ? (
          <p className="text-green-600 text-center">{successMessage}</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="password"
              name="password" // ✅ 5. เพิ่ม name attribute
              placeholder="กรอกรหัสผ่านใหม่ของคุณ"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-cyan-500"
            />
            
            {/* ✅ 6. เพิ่มช่องยืนยันรหัสผ่าน */}
            <input
              type="password"
              name="confirmPassword"
              placeholder="ยืนยันรหัสผ่านใหม่อีกครั้ง"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-cyan-500"
            />

            {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            
            <button
              type="submit"
              disabled={loading || !hasSession} className={`w-full text-white font-semibold py-3 rounded-lg transition ${
                loading ? 'bg-gray-500' : 'bg-black hover:bg-gray-800'
              }`}
            >
              {loading ? 'กำลังบันทึก...' : 'บันทึกรหัสผ่านใหม่'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default UpdatePassword;