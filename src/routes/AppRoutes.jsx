import { Routes, Route, Navigate } from "react-router-dom";

// Public Pages
import Home from "../pages/public/Home";
import Login from "../pages/public/Login";
import Register from "../pages/public/Register";
import Blogs from "../pages/public/Blogs";
import BlogDetail from "../pages/public/BlogDetail";
import AdminLogin from "../pages/admin/AdminLogin";

// Layout
import AdminLayout from "../layouts/AdminLayout";
import UserLayout from "../layouts/UserLayout";

// Pages
import AdminDashboard from "../pages/admin/AdminDashboard";
import UserDashboard from "../pages/user/UserDashboard";
import Members from "../pages/admin/Members";
import Packages from "../pages/admin/Packages";
import Profile from "../pages/user/Profile";
import Interests from "../pages/user/Interests";
import BrowseProfiles from "../pages/user/BrowseProfiles";
import AdminHappyStories from "../pages/admin/AdminHappyStories";
import AdminReviews from "../pages/admin/AdminReviews";
import AdminBlogs from "../pages/admin/AdminBlogs";
import Plans from "../pages/user/Plans";
import Matches from "../pages/user/matches";
import Shortlist from "../pages/user/Shortlist";
import Payments from "../pages/admin/Payments";

// Protected Route
import ProtectedRoute from "./ProtectedRoute";

const AppRoutes = () => {
  return (
    <Routes>
      {/* 🌐 PUBLIC */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/blogs" element={<Blogs />} />
      <Route path="/blog/:slug" element={<BlogDetail />} />
      <Route path="/admin/login" element={<AdminLogin />} />

<Route
  path="/user"
  element={
    <ProtectedRoute allowedRoles={["user"]}>
      <UserLayout />
    </ProtectedRoute>
  }
>
  <Route path="dashboard" element={<UserDashboard />} />
  <Route path="browse" element={<BrowseProfiles />} />
  <Route path="plans" element={<Plans />} />

  {/* future pages */}
  <Route path="profile" element={<Profile />} />
  <Route path="interests" element={<Interests />} />
  <Route path="shortlist" element={<Shortlist />} />
  <Route path="matches" element={<Matches />} />
</Route>

      {/* 👑 ADMIN (NESTED ROUTES) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />

        {/* 🔥 FUTURE PAGES */}
        <Route path="members" element={<Members />} />
        <Route path="packages" element={<Packages />} /> 
        <Route path="payments" element={<Payments />} />
        <Route path="happy-stories" element={<AdminHappyStories />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="blogs" element={<AdminBlogs />} />
        
      </Route>

      {/* ❌ FALLBACK */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRoutes;
