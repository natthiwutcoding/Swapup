import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { supabase } from "../supabase"; // 👈 1. Import supabase
import logo from "../assets/logo.png";

function SignUp() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [isConfirmFocused, setIsConfirmFocused] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // 👇 2. แก้ไข handleSubmit ให้เรียกใช้ Supabase
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.agree) {
      setError("กรุณายอมรับเงื่อนไขและนโยบายความเป็นส่วนตัว");
      return;
    }
    if (formData.password.length < 6) {
      setError("รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            display_name: formData.firstName,
          },
        },
      });

      if (error) throw error;

      alert("สมัครสมาชิกสำเร็จ! กรุณาตรวจสอบอีเมลเพื่อยืนยันบัญชีของคุณ");
      navigate("/signin");
    } catch (err) {
      console.error("Sign up error:", err);
      if (err.message.includes("User already registered")) {
        setError("อีเมลนี้ถูกใช้งานแล้ว");
      } else {
        setError("เกิดข้อผิดพลาดในการสมัครสมาชิก");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-blue-300 via-purple-300 to-yellow-200 relative">
      <img
        src={logo}
        alt="SwapUp Logo"
        className="absolute top-5 left-5 w-24 h-24 object-contain"
      />
      <button
        onClick={() => navigate("/signin")}
        className="absolute top-5 right-5 border border-black px-4 py-2 rounded hover:bg-black hover:text-white transition"
      >
        SIGN IN
      </button>

      <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold text-center mb-2">
          Sign up to SwapUp
        </h2>
        <p className="text-center text-sm text-gray-500 mb-6">
          Quick & Simple way to Automate your payment
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="w-full p-2 border rounded"
            placeholder="ชื่อ นามสกุล"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            required
          />
          <input
            className="w-full p-2 border rounded"
            placeholder="อีเมล"
            name="email"
            value={formData.email}
            onChange={handleChange}
            type="email"
            required
          />
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full p-2 pr-10 border rounded"
              autoComplete="new-password"
              onFocus={() => setIsPasswordFocused(true)}
              onBlur={() => setIsPasswordFocused(false)}
            />

            {(isPasswordFocused || formData.password) && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-3 my-auto flex items-center"
                aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
                title={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
              >
                <img
                  src={
                    showPassword
                      ? "https://cdn-icons-png.flaticon.com/128/15861/15861869.png"
                      : "https://cdn-icons-png.flaticon.com/128/159/159604.png"
                  }
                  alt="toggle password visibility"
                  className="w-5 h-5 opacity-70 hover:opacity-100 transition"
                />
              </button>
            )}
          </div>

          <div className="relative">
            <input
              type={showConfirm ? "text" : "password"}
              name="confirmPassword"
              placeholder="ยืนยันรหัสผ่าน"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className="w-full p-2 pr-10 border rounded"
              autoComplete="new-password"
              onFocus={() => setIsConfirmFocused(true)}
              onBlur={() => setIsConfirmFocused(false)}
            />

            {(isConfirmFocused || formData.confirmPassword) && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute inset-y-0 right-3 my-auto flex items-center"
                aria-label={
                  showConfirm ? "ซ่อนยืนยันรหัสผ่าน" : "แสดงยืนยันรหัสผ่าน"
                }
                title={
                  showConfirm ? "ซ่อนยืนยันรหัสผ่าน" : "แสดงยืนยันรหัสผ่าน"
                }
              >
                <img
                  src={
                    showConfirm
                      ? "https://cdn-icons-png.flaticon.com/128/15861/15861869.png"
                      : "https://cdn-icons-png.flaticon.com/128/159/159604.png"
                  }
                  alt="toggle confirm password visibility"
                  className="w-5 h-5 opacity-70 hover:opacity-100 transition"
                />
              </button>
            )}
          </div>

          {/* 👇 7. แสดงข้อความ Error ถ้ามี */}
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <label className="flex items-center space-x-2 text-sm">
            <input
              type="checkbox"
              name="agree"
              checked={formData.agree}
              onChange={handleChange}
            />
            <span>
              I agree to the{" "}
              <button
                type="button"
                onClick={() =>
                  window.alert("Terms of Service will be shown here")
                }
                className="text-blue-600 underline hover:text-blue-800"
              >
                Terms of Service
              </button>{" "}
              and{" "}
              <button
                type="button"
                onClick={() =>
                  window.alert("Privacy Policy will be shown here")
                }
                className="text-blue-600 underline hover:text-blue-800"
              >
                Privacy Policy
              </button>
              .
            </span>
          </label>

          {/* 👇 8. ปรับปรุงปุ่มให้แสดงสถานะ Loading */}
          <button
            type="submit"
            disabled={loading}
            className={`bg-black text-white w-full py-2 rounded transition ${
              loading ? "bg-gray-500" : "bg-black hover:bg-gray-800"
            }`}
          >
            {loading ? "กำลังสร้างบัญชี..." : "สมัครสมาชิก"}
          </button>
        </form>

        <div className="my-4 text-center text-gray-500">หรือ</div>

        <div className="flex justify-center gap-6">
          <button className="border p-2 rounded-full hover:bg-gray-100 transition">
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-6 h-6"
            />
          </button>
          <button className="border p-2 rounded-full hover:bg-gray-100 transition">
            <img
              src="https://www.svgrepo.com/show/448224/facebook.svg"
              alt="Facebook"
              className="w-6 h-6"
            />
          </button>
        </div>
      </div>
      <footer className="text-xs text-gray-600 absolute bottom-5 text-center">
        © 2021 - 2025 All Rights Reserved. SwapUp
      </footer>
    </div>
  );
}

export default SignUp;
