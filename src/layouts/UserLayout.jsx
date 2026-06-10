import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { useState } from "react";

const menu = [
  { name: "Dashboard", path: "/user/dashboard", icon: "📊" },
  { name: "Profile", path: "/user/profile", icon: "👤" },
  { name: "Find Partner", path: "/user/browse", icon: "💍" },
  { name: "Interests", path: "/user/interests", icon: "❤️" },
  { name: "Matches", path: "/user/matches", icon: "💞" },
  { name: "Shortlist", path: "/user/shortlist", icon: "⭐" },
  { name: "Plans", path: "/user/plans", icon: "💎" },
];

const UserLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-gray-800">

      {/* 🖥️ SIDEBAR (SAME AS ADMIN STYLE) */}
      <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 p-5 flex-col shadow-sm">
        
        <h2 className="text-xl font-semibold mb-8 text-pink-600">
          💍 My Account
        </h2>

        <nav className="flex flex-col gap-2">
          {menu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-pink-500 text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-100"
                }`
              }
            >
              <span>{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* 🔵 MAIN */}
      <div className="flex-1 flex flex-col">

        {/* 🔝 HEADER (MATCH ADMIN STYLE) */}
        <header className="flex justify-between items-center px-4 md:px-6 py-4 bg-white border-b border-gray-200">
          
          {/* LEFT TEXT */}
          <h2 className="text-sm md:text-base font-medium text-gray-700">
            Hey {user?.name?.split(" ")[0] || "User"} 👋
          </h2>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-4 md:gap-6 relative">

            {/* 🔔 */}
            <button className="text-lg md:text-xl">🔔</button>

            {/* 👤 PROFILE */}
            <div className="relative">
              <div
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <div className="w-8 h-8 bg-pink-500 text-white flex items-center justify-center rounded-full text-sm">
                  {user?.name?.charAt(0) || "U"}
                </div>

                <span className="hidden md:block text-sm">
                  {user?.name || "User"}
                </span>
              </div>

              {/* DROPDOWN */}
              {open && (
                <div className="absolute right-0 mt-2 w-40 bg-white border rounded-lg shadow-md z-50">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* 📦 CONTENT */}
        <main className="p-4 md:p-6 flex-1 overflow-y-auto pb-20 md:pb-6">
          <Outlet />
        </main>

      </div>

      {/* 📱 MOBILE BOTTOM NAV (SAME AS ADMIN) */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t flex justify-around md:hidden z-50">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center py-2 text-xs ${
                isActive
                  ? "text-pink-500"
                  : "text-gray-500"
              }`
            }
          >
            <span className="text-lg">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </div>

    </div>
  );
};

export default UserLayout;