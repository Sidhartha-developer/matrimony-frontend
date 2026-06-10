import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

const Navbar = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
  {
    label: "HOME",
    action: () =>
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      }),
  },
  {
    label: "ACTIVE MEMBERS",
    action: () =>
      document
        .getElementById("active-members")
        ?.scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "PREMIUM PLANS",
    action: () =>
      document
        .getElementById("packages")
        ?.scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "HAPPY STORIES",
    action: () =>
      document
        .getElementById("happy-stories")
        ?.scrollIntoView({ behavior: "smooth" }),
  },
  {
    label: "CONTACT US",
    action: () =>
      document
        .getElementById("footer")
        ?.scrollIntoView({ behavior: "smooth" }),
  },
];

  return (
    <header className="sticky top-0 z-50 w-full bg-white">

      {/* 🔹 TOP BAR */}
      <div className="bg-[#f5f5f5] text-[13px] text-gray-500 border-b">
        <div className="max-w-7xl mx-auto px-6 py-2 flex justify-between items-center font-medium">

          <p>Contact : +91 8106534144</p>

          <div className="hidden md:flex items-center gap-4">
            <span>Help Line +91 8106534144</span>

            <span className="text-gray-300">|</span>

            <span
              onClick={() => navigate("/login")}
              className="cursor-pointer hover:text-pink-500"
            >
              Log In
            </span>

            <button
              onClick={() => navigate("/register")}
              className="bg-gradient-to-r from-red-500 to-purple-500 text-white px-4 py-[6px] rounded text-[13px] font-medium"
            >
              Registration
            </button>
          </div>

        </div>
      </div>

      {/* 🔹 MAIN NAV */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between font-medium">

          {/* LOGO */}
          <div
            onClick={() => navigate("/")}
            className="cursor-pointer flex items-center"
          >
            <img
              src="/images/logo1.jpg"
              alt="logo"
              className="h-10 md:h-14 object-contain"
            />
          </div>

<nav className="hidden md:flex items-center gap-8 text-[14px] font-bold tracking-wide">

  {navLinks.map((item) => (
    <button
      key={item.label}
      onClick={item.action}
      className="bg-gradient-to-r from-red-500 to-purple-500 bg-clip-text text-transparent hover:opacity-80 transition"
    >
      {item.label}
    </button>
  ))}

</nav>
<button
  onClick={() => setMobileOpen(!mobileOpen)}
  className="md:hidden text-gray-800"
>
  {mobileOpen ? <X size={26} /> : <Menu size={26} />}
</button>

        </div>
      </div>

      {mobileOpen && (
  <div className="md:hidden bg-white border-t shadow-xl">

    {navLinks.map((item) => (
      <button
        key={item.label}
        onClick={() => {
          item.action();
          setMobileOpen(false);
        }}
        className="block w-full text-left px-6 py-4 border-b text-gray-800 font-semibold hover:bg-gray-50 hover:text-pink-500 transition"
      >
        {item.label}
      </button>
    ))}

  </div>
)}

    </header>
  );
};

export default Navbar;



