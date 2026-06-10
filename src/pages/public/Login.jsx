import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { token, user, loading, error } = useSelector(
    (state) => state.auth
  );

  // 🔥 NEW STATES
  const [mode, setMode] = useState("mobile"); // default OTP
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
    mobile: "",
    otp: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (mode === "email") {
      dispatch(loginUser({ email: form.email, password: form.password }));
    } else {
      if (!otpSent) {
        if (!form.mobile) return alert("Enter mobile number");
        console.log("📩 Sending OTP to:", form.mobile);
        setOtpSent(true);
      } else {
        if (!form.otp) return alert("Enter OTP");
        console.log("✅ OTP Verified:", form);
        navigate("/user/dashboard");
      }
    }
  };

  useEffect(() => {
    if (token && user?.role) {
      navigate(user.role === "admin" ? "/admin/dashboard" : "/user/dashboard");
    }
  }, [token, user, navigate]);

  return (
    <div className="min-h-screen flex flex-col">

      <Navbar />

      {/* HERO */}
      <div
        className="py-12 md:py-16 bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/login-background.jpg')",
        }}
      >
        <div className="container mx-auto px-4">
          <div className="flex justify-center">

            <div className="w-full max-w-md md:max-w-lg">

              <form
                onSubmit={handleSubmit}
                className="bg-white rounded shadow p-6 md:p-8"
              >

                {/* TITLE */}
                <div className="mb-6 text-center">
                  <h1 className="text-2xl font-semibold text-pink-500">
                    Login to your Account
                  </h1>
                </div>

                {/* 🔥 OTP LOGIN (PRIMARY) */}
                {mode === "mobile" && (
                  <>
                    <div className="mb-4">
                      <label className="block text-sm mb-1">
                        Mobile Number
                      </label>
                      <input
                        type="text"
                        placeholder="Enter mobile number"
                        className="w-full border px-3 py-2 rounded focus:outline-none"
                        onChange={(e) =>
                          setForm({ ...form, mobile: e.target.value })
                        }
                      />
                    </div>

                    {otpSent && (
                      <div className="mb-4">
                        <label className="block text-sm mb-1">
                          OTP
                        </label>
                        <input
                          type="text"
                          placeholder="Enter OTP"
                          className="w-full border px-3 py-2 rounded focus:outline-none"
                          onChange={(e) =>
                            setForm({ ...form, otp: e.target.value })
                          }
                        />
                      </div>
                    )}

                    <div className="mb-5">
                      <button className="w-full bg-pink-500 text-white py-2 rounded">
                        {otpSent ? "Verify OTP" : "Send OTP"}
                      </button>
                    </div>

                    <p className="text-sm text-center text-gray-600">
                      Try email login?{" "}
                      <span
                        onClick={() => setMode("email")}
                        className="text-pink-500 cursor-pointer"
                      >
                        Click here
                      </span>
                    </p>
                  </>
                )}

                {/* 🔥 EMAIL LOGIN (SECONDARY) */}
                {mode === "email" && (
                  <>
                    <div className="mb-4">
                      <label className="block text-sm mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        placeholder="Email"
                        required
                        value={form.email}
                        className="w-full border px-3 py-2 rounded focus:outline-none"
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                      />
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm mb-1">
                        Password
                      </label>

                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="********"
                          required
                          value={form.password}
                          className="w-full border px-3 py-2 pr-10 rounded focus:outline-none"
                          onChange={(e) =>
                            setForm({ ...form, password: e.target.value })
                          }
                        />

                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-pink-500"
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <div className="mb-5">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-pink-500 text-white py-2 rounded"
                      >
                        {loading ? "Signing in..." : "Login to your Account"}
                      </button>
                    </div>

                    <p className="text-sm text-center text-gray-600">
                      Prefer OTP login?{" "}
                      <span
                        onClick={() => setMode("mobile")}
                        className="text-pink-500 cursor-pointer"
                      >
                        Go back
                      </span>
                    </p>
                  </>
                )}

                {/* ERROR */}
                {error && (
                  <p className="text-red-500 text-sm text-center mb-3">
                    {error?.message || "Login failed"}
                  </p>
                )}

                {/* REGISTER */}
                <div className="text-center">
                  <p className="text-gray-600 text-sm mb-1">
                    Don’t have an account?
                  </p>
                  <span
                    onClick={() => navigate("/register")}
                    className="text-pink-500 cursor-pointer"
                  >
                    Create an account
                  </span>
                </div>

              </form>

            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Login;