import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

// 🔐 REQUEST INTERCEPTOR
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    // 🚫 Don't attach token for auth routes
    if (
      token &&
      !config.url.includes("/auth/login") &&
      !config.url.includes("/auth/register")
    ) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// 🚨 RESPONSE INTERCEPTOR
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // Only redirect on protected pages
    const protectedRoutes = ["/user", "/admin"];

    const isProtectedPage = protectedRoutes.some((route) =>
      window.location.pathname.startsWith(route)
    );
    

    if (status === 401 && isProtectedPage) {
      console.log("Session expired. Logging out...");

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      const loginPath = window.location.pathname.startsWith("/admin")
        ? "/admin/login"
        : "/login";

      if (window.location.pathname !== loginPath) {
        window.location.href = loginPath;
      }
    }

    return Promise.reject(error);
  }
);
export default API;
