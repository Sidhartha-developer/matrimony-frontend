import { useState } from "react";
import { useDispatch } from "react-redux";
import { loginUser, logout } from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";

const AdminLogin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await dispatch(loginUser(form));
    setLoading(false);

    if (res?.payload?.user?.role === "admin") {
      navigate("/admin/dashboard");
    } else {
      dispatch(logout());
      setError(res?.payload?.message || "Not authorized as admin");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F172A]">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl w-[350px]"
      >
        <h2 className="text-xl mb-6 text-center">Admin Login</h2>

        <input
          type="email"
          required
          placeholder="Email"
          value={form.email}
          className="w-full mb-3 p-3 border rounded"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          type="password"
          required
          placeholder="Password"
          value={form.password}
          className="w-full mb-4 p-3 border rounded"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <button
          disabled={loading}
          className="w-full bg-black text-white p-3 rounded disabled:opacity-70"
        >
          {loading ? "Signing in..." : "Login as Admin"}
        </button>
      </form>
    </div>
  );
};

export default AdminLogin;
