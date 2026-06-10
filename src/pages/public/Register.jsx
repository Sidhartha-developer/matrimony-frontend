import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import API from "../../api/axios";
import { setCredentials } from "../../features/auth/authSlice";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [form, setForm] = useState({
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
    basicInfo: {
      firstName: "",
      lastName: "",
      gender: "",
      dateOfBirth: "",
      onBehalf: "self",
    },
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState("");

  const checkPasswordStrength = (password) => {
    let strength = "Weak";

    if (password.length >= 8) strength = "Medium";
    if (
      password.match(/[A-Z]/) &&
      password.match(/[a-z]/) &&
      password.match(/[0-9]/)
    ) {
      strength = "Strong";
    }

    setPasswordStrength(strength);
  };

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value });

    if (field === "password") {
      checkPasswordStrength(value);
    }
  };

  const handleBasicChange = (field, value) => {
    setForm({
      ...form,
      basicInfo: {
        ...form.basicInfo,
        [field]: value,
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!accepted) {
      setIsError(true);
      return setMessage("Please accept terms and conditions");
    }

    if (form.password !== form.confirmPassword) {
      setIsError(true);
      return setMessage("Passwords do not match");
    }

    try {
      setLoading(true);
      setMessage("");
      setIsError(false);

      const payload = {
        name: `${form.basicInfo.firstName} ${form.basicInfo.lastName}`.trim(),
        mobile: form.mobile.trim(),
        email: form.email.trim(),
        password: form.password,
        basicInfo: form.basicInfo,
      };

      const res = await API.post("/auth/register", payload);

      if (res.data.success) {
        dispatch(setCredentials({ token: res.data.token, user: res.data.user }));
        setMessage("Account created successfully");

        setTimeout(() => {
          navigate("/user/dashboard");
        }, 500);
      }
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div
        className="py-12 md:py-16 bg-cover bg-center"
        style={{ backgroundImage: "url('/images/login-background.jpg')" }}
      >
        <div className="container mx-auto px-4">
          <div className="flex justify-center">
            <div className="w-full max-w-2xl">
              <form
                onSubmit={handleSubmit}
                className="bg-white rounded shadow p-6 md:p-8"
              >
                <div className="mb-6 text-center">
                  <h2 className="text-2xl font-semibold text-pink-500">
                    Create Your Account
                  </h2>
                </div>

                {message && (
                  <div
                    className={`text-sm mb-4 p-3 rounded ${
                      isError
                        ? "bg-red-100 text-red-600"
                        : "bg-green-100 text-green-600"
                    }`}
                  >
                    {message}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <select
                      className="w-full border px-3 py-2 rounded"
                      value={form.basicInfo.onBehalf}
                      onChange={(e) =>
                        handleBasicChange("onBehalf", e.target.value)
                      }
                    >
                      <option value="self">On Behalf - Self</option>
                      <option value="parent">Parent</option>
                      <option value="friend">Friend</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="First Name"
                    className="border px-3 py-2 rounded"
                    value={form.basicInfo.firstName}
                    onChange={(e) =>
                      handleBasicChange("firstName", e.target.value)
                    }
                  />

                  <input
                    type="text"
                    placeholder="Last Name"
                    className="border px-3 py-2 rounded"
                    value={form.basicInfo.lastName}
                    onChange={(e) =>
                      handleBasicChange("lastName", e.target.value)
                    }
                  />

                  <select
                    required
                    className="border px-3 py-2 rounded"
                    value={form.basicInfo.gender}
                    onChange={(e) =>
                      handleBasicChange("gender", e.target.value)
                    }
                  >
                    <option value="">Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>

                  <input
                    type="date"
                    required
                    className="border px-3 py-2 rounded"
                    value={form.basicInfo.dateOfBirth}
                    onChange={(e) =>
                      handleBasicChange("dateOfBirth", e.target.value)
                    }
                  />

                  <input
                    type="tel"
                    required
                    pattern="[6-9][0-9]{9}"
                    placeholder="Mobile Number"
                    className="border px-3 py-2 rounded"
                    value={form.mobile}
                    onChange={(e) => handleChange("mobile", e.target.value)}
                  />

                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    className="border px-3 py-2 rounded"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                  />

                  <div>
                    <input
                      type="password"
                      required
                      minLength={8}
                      placeholder="Password"
                      className="w-full border px-3 py-2 rounded"
                      value={form.password}
                      onChange={(e) => handleChange("password", e.target.value)}
                    />

                    {form.password && (
                      <p
                        className={`text-xs mt-1 ${
                          passwordStrength === "Strong"
                            ? "text-green-500"
                            : passwordStrength === "Medium"
                            ? "text-yellow-500"
                            : "text-red-500"
                        }`}
                      >
                        Strength: {passwordStrength}
                      </p>
                    )}

                    <p className="text-xs text-gray-400">
                      Min 8 chars, 1 uppercase, 1 lowercase, 1 number
                    </p>
                  </div>

                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Confirm Password"
                    className="border px-3 py-2 rounded"
                    value={form.confirmPassword}
                    onChange={(e) =>
                      handleChange("confirmPassword", e.target.value)
                    }
                  />
                </div>

                <div className="mt-4 text-sm text-gray-600">
                  <button
                    type="button"
                    onClick={() => setShowTerms(true)}
                    className="text-pink-500"
                  >
                    View Terms & Conditions
                  </button>

                  <label className="mt-2 flex items-center">
                    <input
                      type="checkbox"
                      checked={accepted}
                      onChange={(e) => setAccepted(e.target.checked)}
                      className="mr-2"
                    />
                    I accept terms
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-5 bg-pink-500 hover:bg-pink-600 text-white py-2 rounded disabled:opacity-70"
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </button>

                <p className="text-sm mt-5 text-center text-gray-600">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="text-pink-500"
                  >
                    Login
                  </button>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {showTerms && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-[400px] max-w-[92vw] shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Terms & Conditions</h3>

            <ul className="text-sm text-gray-600 space-y-2">
              <li>Profiles must be genuine.</li>
              <li>Misuse leads to account suspension.</li>
              <li>Respect user privacy.</li>
              <li>Payments follow the active package policy.</li>
            </ul>

            <button
              type="button"
              onClick={() => setShowTerms(false)}
              className="mt-4 w-full bg-pink-500 text-white py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Register;
