const Footer = () => {
  return (
    <footer className="bg-[#0A1929] text-gray-400 pt-16 text-lg">

      <div className="max-w-7xl mx-auto px-6">

        {/* TOP LOGO + TEXT */}
        <div className="text-center mb-12">
          {/* LOGO PLACEHOLDER */}
<div className="flex justify-center mb-4">
  <img
    src="/images/logo2.jpg"
    alt="Logo"
    className="h-10 object-contain"
  />
</div>

          <p className="max-w-xl mx-auto text-gray-400 leading-relaxed text-xs">
            Royals Matrimony is a premier matrimonial platform designed to help you find your ideal life partner with ease, trust, and respect for traditional values. Whether you're looking for a match within your community, caste, or across different cultures, we are committed to bringing together compatible individuals seeking meaningful and lifelong relationships.
          </p>
        </div>

        {/* CONTACT SECTION */}
        <div className="border-t border-pink-500/30 pt-6 pb-8">
          <p className="text-pink-500 text-xs mb-4 uppercase tracking-wide">
            Contacts
          </p>

          <div className="grid md:grid-cols-4 gap-6 text-xs">
            <div>
              <p className="text-gray-500 mb-1">Address</p>
              <p></p>
            </div>

            <div>
              <p className="text-gray-500 mb-1">Website</p>
              <p>www.royalsmatrimony.com</p>
            </div>

            <div>
              <p className="text-gray-500 mb-1">Email</p>
              <p>info@royalsmatrimony.com</p>
            </div>

            <div>
              <p className="text-gray-500 mb-1">Phone</p>
              <p>+91 8106534144</p>
            </div>
          </div>
        </div>

        {/* LINKS */}
        <div className="border-t border-pink-500/30 pt-8 pb-10 grid md:grid-cols-3 gap-10 text-xs">

          {/* MAIN MENU */}
          <div>
            <h3 className="text-pink-500 mb-4 uppercase tracking-wide text-xs">
              Main Menu
            </h3>
            <ul className="space-y-2">
              <li className="hover:text-white cursor-pointer">Home</li>
              <li className="hover:text-white cursor-pointer">How It Works</li>
              <li className="hover:text-white cursor-pointer">Premium Members</li>
              <li className="hover:text-white cursor-pointer">Packages</li>
              <li className="hover:text-white cursor-pointer">Real Reviews</li>
            </ul>
          </div>

          {/* QUICK SEARCH */}
          <div>
            <h3 className="text-pink-500 mb-4 uppercase tracking-wide text-xs">
              Quick Search
            </h3>
            <ul className="space-y-2">
              <li className="hover:text-white cursor-pointer">All Members</li>
              <li className="hover:text-white cursor-pointer">Premium Members</li>
              <li className="hover:text-white cursor-pointer">Free Members</li>
              <li className="hover:text-white cursor-pointer">Search</li>
            </ul>
          </div>

          {/* USEFUL LINKS */}
          <div>
            <h3 className="text-pink-500 mb-4 uppercase tracking-wide text-xs">
              Useful Links
            </h3>
            <ul className="space-y-2">
              <li className="hover:text-white cursor-pointer">FAQ</li>
              <li className="hover:text-white cursor-pointer">Terms & Conditions</li>
              <li className="hover:text-white cursor-pointer">Privacy Policy</li>
              <li className="hover:text-white cursor-pointer">Request a Refund</li>
            </ul>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="border-t border-pink-500/30 py-5 flex flex-col md:flex-row items-center justify-between text-xs">

          <p className="text-gray-500">
            © Royalsmatrimony 2024. All rights are reserved Designed and Developed by InfoSoft
          </p>

          {/* SOCIAL */}
          <div className="flex gap-3 mt-4 md:mt-0">
            <div className="w-7 h-7 bg-[#1DA1F2] rounded-full flex items-center justify-center text-[10px] text-white">
              f
            </div>
            <div className="w-7 h-7 bg-[#1877F2] rounded-full flex items-center justify-center text-[10px] text-white">
              t
            </div>
            <div className="w-7 h-7 bg-[#E1306C] rounded-full flex items-center justify-center text-[10px] text-white">
              i
            </div>
            <div className="w-7 h-7 bg-[#FF0000] rounded-full flex items-center justify-center text-[10px] text-white">
              y
            </div>
          </div>

        </div>

      </div>
    </footer>
  );
};

export default Footer;