import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../../api/axios";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

const Home = () => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [users, setUsers] = useState([]);
  const [successMsg, setSuccessMsg] = useState("");
  const [packages, setPackages] = useState([]);
  const [showAll, setShowAll] = useState(false);

useEffect(() => {
  const interval = setInterval(() => {
    setCurrent((prev) => (prev + 1) % 2); // ✅ FIXED
  }, 3000);

  return () => clearInterval(interval);
}, []);

useEffect(() => {
  fetchUsers();
  fetchPackages();
}, []);

const fetchUsers = async () => {
  try {
    const res = await API.get("/users/featured");
    setUsers(res.data.users);
  } catch (err) {
    console.log(err);
  }
};

const fetchPackages = async () => {
  try {
    const res = await API.get("/packages");
    const sorted = (res.data.packages || []).sort(
      (a, b) => Number(a.price) - Number(b.price)
    );
    setPackages(sorted);
  } catch (err) {
    console.log(err);
  }
};

const [blogs, setBlogs] = useState([]);

useEffect(() => {
  fetchBlogs();
}, []);

const fetchBlogs = async () => {
  try {
    const res = await API.get("/blogs");
    setBlogs(res.data.blogs || []);
  } catch (err) {
    console.log(err);
  }
};

const formatPackageLimit = (value) => {
  if (value === 0) return "Unlimited";
  if (value === -1 || value === undefined || value === null) return "Locked";
  return value;
};

  return (
    <div className="bg-[#0F172A] text-white">

      {/* 🔝 NAVBAR */}
      <Navbar />

{/* 💘 HERO SECTION (2 IMAGES FULL SCREEN) */}
<section className="w-full relative overflow-hidden h-screen">

  <div className="relative w-full h-full">

    {[
      "/images/hero1.jpg",
      "/images/hero2.jpg"
    ].map((slide, index) => (
      <div
        key={index}
        className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
          index === current
            ? "opacity-100 z-20"
            : "opacity-0 z-10"
        }`}
      >
        {/* 🖼️ IMAGE */}
        <img
          src={slide}
          alt="matrimony banner"
          className="w-full h-full object-cover"
        />

        {/* 🌑 OVERLAY */}
        {/* <div className="absolute inset-0 bg-black/20"></div> */}
      </div>
    ))}

  </div>

</section>

{/* 💞 PROMO SECTION (BIGGER VERSION) */}
<section className="pt-20 bg-white">

  <div className="max-w-[1400px] mx-auto px-6">

    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">

      {/* CARD 1 */}
      <div className="mb-4">
        <a href="#" className="block overflow-hidden">
          <img
            src="/images/banner1.png"
            alt="banner"
            className="w-full h-auto object-cover transition duration-500 hover:scale-105"
          />
        </a>
      </div>

      {/* CARD 2 */}
      <div className="mb-4">
        <a href="#" className="block overflow-hidden">
          <img
            src="/images/banner2.png"
            alt="banner"
            className="w-full h-auto object-cover transition duration-500 hover:scale-105"
          />
        </a>
      </div>

      {/* CARD 3 */}
      <div className="mb-4">
        <a href="#" className="block overflow-hidden">
          <img
            src="/images/banner3.png"
            alt="banner"
            className="w-full h-auto object-cover transition duration-500 hover:scale-105"
          />
        </a>
      </div>

    </div>

  </div>

</section>

{/* 💡 HOW IT WORKS (SLIGHTLY BIGGER CARDS) */}
<section className="py-20 bg-white">

  <div className="max-w-[1400px] mx-auto px-5">

    {/* TITLE */}
    <div className="text-center mb-12 max-w-[720px] mx-auto">
      <h2 className="text-[34px] font-semibold text-[#1b1b28] mb-3">
        How It Works
      </h2>
      <p className="text-[16px] text-[#6d6e6f] opacity-70 leading-relaxed">
        When you realize you want to spend the rest of your life with somebody,
        you want the rest of your life to start as soon as possible.
      </p>
    </div>

    {/* STEPS */}
    <div className="grid md:grid-cols-3 gap-6">

      {[
        {
          num: "1",
          title: "Sign up",
          desc: "Register for free & put up your Profile",
          img: "/images/howitworks1.png",
        },
        {
          num: "2",
          title: "Connect",
          desc: "Select & Connect with Matches you like",
          img: "/images/howitworks2.png",
        },
        {
          num: "3",
          title: "Interact",
          desc: "Become a Premium Member & Start a Conversation",
          img: "/images/howitworks3.png",
        },
      ].map((item, i) => (

        <div
          key={i}
          className="border border-gray-300 px-6 py-5 flex items-center justify-between hover:shadow-sm transition"
        >

          {/* LEFT */}
          <div className="w-[65%]">

            <div className="text-[#FD2C79] text-[38px] font-bold leading-none mb-2">
              {item.num}
            </div>

            <div className="text-[20px] font-semibold text-[#1b1b28] mb-2">
              {item.title}
            </div>

            <div className="text-[15px] text-[#6d6e6f] opacity-70 leading-snug">
              {item.desc}
            </div>

          </div>

          {/* RIGHT */}
          <div className="w-[35%] flex justify-end">
            <img
              src={item.img}
              alt=""
              className="h-[85px] object-contain"
            />
          </div>

        </div>

      ))}

    </div>

  </div>

</section>

{/* 🔥 TRUSTED BY MILLIONS (PARALLAX FIXED BG) */}
<section
  className="relative min-h-screen flex items-center text-white bg-center bg-cover bg-fixed"
  style={{
    backgroundImage: "url('/images/trusted-bg.jpg')", // 👈 your image
  }}
>

  {/* DARK OVERLAY */}
  {/* <div className="absolute inset-0 bg-black/60"></div> */}

  {/* CONTENT */}
  <div className="relative max-w-[1140px] mx-auto px-6 w-full py-20">

    {/* TEXT */}
    <div className="text-center max-w-3xl mx-auto mb-12">
      <h2 className="text-[32px] md:text-[36px] font-semibold mb-4">
        Trusted by Millions
      </h2>

      <p className="text-[15px] md:text-[16px] opacity-90 leading-relaxed">
        "Love doesn't make the world go around. Love is what makes the ride worthwhile."
        Millions of Active Matrimonial users around the world find their true love and partners
        from this site. We are always there to help and find you the suitable match for yourself.
      </p>
    </div>

    {/* CARDS */}
    <div className="grid md:grid-cols-3 gap-6">

      {/* CARD */}
      <div className="border border-gray-400 rounded overflow-hidden">
        <div className="bg-black/60 flex items-center justify-center gap-3 py-6">
          <img src="/images/Trusted1.png" className="h-[20px]" />
          <span className="text-[17px]">Best Matches</span>
        </div>
      </div>

      <div className="border border-gray-400 rounded overflow-hidden">
        <div className="bg-black/60 flex items-center justify-center gap-3 py-6">
          <img src="/images/Trusted2.png" className="h-[20px]" />
          <span className="text-[17px]">Verified Profiles</span>
        </div>
      </div>

      <div className="border border-gray-400 rounded overflow-hidden">
        <div className="bg-black/60 flex items-center justify-center gap-3 py-6">
          <img src="/images/Trusted3.png" className="h-[20px]" />
          <span className="text-[17px]">100% Privacy</span>
        </div>
      </div>

    </div>

  </div>
</section>

{/* New MEMBERS */}
<section id="active-members" className="bg-[#f5f5f5] py-20 px-6">

  {/* TITLE */}
  <div className="text-center mb-12">
    <h2 className="text-4xl font-semibold text-gray-800">
      New Members
    </h2>
    <p className="text-gray-500 text-lg mt-3 max-w-xl mx-auto">
      Every user registered on Active Matrimonial is verified via photo and mobile phone so you don’t have to worry how real or fake anyone is..
    </p>
  </div>

  {/* 🔥 SCROLL CONTAINER */}
  <div className="max-w-7xl mx-auto overflow-x-auto scrollbar-hide">
    <div className="flex gap-6">

      {users.map((user) => (
        <div
          key={user._id}
          className="min-w-[200px] bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition"
        >
          {/* IMAGE */}
          <div className="h-64 w-full">
            <img
              src={user?.images?.[0]?.url}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* INFO */}
          <div className="bg-gray-100 text-center py-4">
            <h3 className="text-pink-500 font-semibold">
              {user.name}
            </h3>
            <p className="text-xs text-gray-500">
              Member ID:{" "}
              <span className="text-pink-500 font-medium">
                {user.userId}
              </span>
            </p>
          </div>
        </div>
      ))}

    </div>
  </div>

</section>

{/* 💙 HAPPY STORIES */}
<section id="happy-stories" className="bg-[#0B1A2A] py-20 px-6">

  {/* 🔥 STATE + LOGIC */}
  {(() => {
    const [stories, setStories] = useState([]);
    const [selected, setSelected] = useState(null);
    const [openForm, setOpenForm] = useState(false);

    const [form, setForm] = useState({
      title: "",
      description: "",
      coupleName: "",
      location: "",
      images: [],
      previews: [],
    });

    useEffect(() => {
      fetchStories();
    }, []);

    const fetchStories = async () => {
      try {
        const res = await API.get("/happy-stories");
        setStories(res.data.stories);
      } catch (err) {
        console.log(err);
      }
    };

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleImages = (e) => {
      const files = Array.from(e.target.files);

      setForm({
        ...form,
        images: files,
        previews: files.map((file) => URL.createObjectURL(file)),
      });
    };

const submitStory = async () => {
  try {
    const data = new FormData();

    Object.keys(form).forEach((key) => {
      if (key !== "images" && key !== "previews") {
        data.append(key, form[key]);
      }
    });

    form.images.forEach((img) => {
      data.append("images", img);
    });

    await API.post("/happy-stories", data);

    // ✅ CLOSE MODAL
    setOpenForm(false);

    // ✅ SHOW SUCCESS IN SECTION
    setSuccessMsg("Your story has been submitted for approval ❤️");

    // RESET FORM
    setForm({
      title: "",
      description: "",
      coupleName: "",
      location: "",
      images: [],
      previews: [],
    });

    // auto hide after 4 sec
    setTimeout(() => setSuccessMsg(""), 4000);

  } catch (err) {
    console.log(err);
  }
};

    return (
      <>
        {/* TITLE */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-semibold text-white">
            Happy Stories
          </h2>
        </div>

        {/* GRID */}
        <div className="max-w-7xl mx-auto columns-1 sm:columns-2 lg:columns-4 gap-6 space-y-6">

          {stories.map((story) => (
            <div
              key={story._id}
              onClick={() => setSelected(story)}
              className="relative rounded-xl overflow-hidden group break-inside-avoid cursor-pointer"
            >
              <img
                src={story.images?.[0]?.url}
                className="w-full h-full object-cover rounded-xl group-hover:scale-105 transition duration-500"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>

              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-pink-400 text-sm font-semibold">
                  {story.coupleName}
                </h3>

                <p className="text-white text-xs mt-1">
                  {story.description?.length > 60
                    ? story.description.substring(0, 60) + "..."
                    : story.description}
                </p>
              </div>
            </div>
          ))}

        </div>

                {successMsg && (
  <div className="max-w-xl mx-auto mb-6 text-center bg-green-100 text-green-700 py-2 px-4 rounded-lg text-sm">
    {successMsg}
  </div>
)}

        {/* BUTTON */}
        <div className="text-center mt-12">
          <button
            onClick={() => setOpenForm(true)}
            className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-full"
          >
            Share Your Story 💖
          </button>
        </div>

{selected && (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">

    <div className="bg-white w-full max-w-2xl rounded-xl overflow-hidden flex flex-col">

      {/* IMAGE (ADAPTIVE) */}
      <div className="bg-black flex items-center justify-center">
        <img
          src={selected.images?.[0]?.url}
          className="max-h-[50vh] w-auto object-contain"
        />
      </div>

      {/* CONTENT */}
      <div className="p-5 max-h-[40vh] overflow-y-auto space-y-3">

        <h3 className="text-lg font-semibold">
          {selected.coupleName}
        </h3>

        <p className="text-sm text-gray-500">
          {selected.location}
        </p>

        <p className="text-gray-700 text-sm leading-relaxed">
          {selected.description}
        </p>

      </div>

      {/* CLOSE */}
      <button
        onClick={() => setSelected(null)}
        className="bg-gray-800 text-white py-2"
      >
        Close
      </button>

    </div>

  </div>
)}

{/* 📝 SHARE STORY MODAL */}
{openForm && (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">

    <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl p-6 space-y-4">

      <h3 className="text-lg font-semibold text-gray-800">
        Share Your Story 💖
      </h3>

      <input
        name="title"
        placeholder="Title"
        onChange={handleChange}
        className="w-full border border-gray-300 text-gray-800 placeholder-gray-400 p-2 rounded focus:outline-none focus:ring-2 focus:ring-pink-400"
      />

      <input
        name="coupleName"
        placeholder="Couple Name"
        onChange={handleChange}
        className="w-full border border-gray-300 text-gray-800 placeholder-gray-400 p-2 rounded focus:outline-none focus:ring-2 focus:ring-pink-400"
      />

      <textarea
        name="description"
        placeholder="Your story..."
        onChange={handleChange}
        className="w-full border border-gray-300 text-gray-800 placeholder-gray-400 p-2 rounded focus:outline-none focus:ring-2 focus:ring-pink-400"
      />

      <input
        name="location"
        placeholder="Location"
        onChange={handleChange}
        className="w-full border border-gray-300 text-gray-800 placeholder-gray-400 p-2 rounded focus:outline-none focus:ring-2 focus:ring-pink-400"
      />

      <input type="file" multiple onChange={handleImages} className="text-sm text-gray-600" />

      {/* PREVIEW */}
      <div className="grid grid-cols-3 gap-2">
        {form.previews.map((img, i) => (
          <img key={i} src={img} className="h-20 object-cover rounded" />
        ))}
      </div>

      {/* ACTIONS */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={submitStory}
          className="flex-1 bg-pink-500 hover:bg-pink-600 text-white py-2 rounded-lg"
        >
          Submit
        </button>

        <button
          onClick={() => setOpenForm(false)}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 rounded-lg"
        >
          Cancel
        </button>
      </div>

    </div>

  </div>
)}
      </>
    );
  })()}

</section>

{/* 💰 PACKAGES */}
<section id="packages" className="bg-white py-[110px]">

  <div className="max-w-6xl mx-auto px-6">

    {/* TITLE */}
    <div className="text-center mb-16 max-w-xl mx-auto">
      <h2 className="text-[30px] md:text-[34px] font-semibold text-[#1b1b28]">
        Packages
      </h2>
      <p className="text-[16px] text-[#6d6e6f] mt-3 leading-relaxed">
        Choose any of our packages as per your need. You'll get your money back anytime if we're unable to satisfy your need.
      </p>
    </div>

{/* CARDS */}
<div className="grid md:grid-cols-3">

  {(showAll ? packages : packages.slice(0, 3)).map((plan, i) => {
    const limits = plan.features?.limits || {};
    const access = plan.features?.access || {};
    const boosts = plan.features?.boosts || {};
    const packageImages = [
      "/images/packages1.png",
      "/images/packages2.png",
      "/images/packages3.png",
    ];

    const features = [
      `Interests: ${formatPackageLimit(limits.interests_per_day)}`,
      `Photos: ${formatPackageLimit(limits.photo_upload_limit)}`,
      `Contacts: ${formatPackageLimit(limits.contact_limit)}`,
      access.contact_access ? "Contact details access" : null,
      access.image_access ? "Image access" : null,
      boosts.verified_badge ? "Verified badge" : null,
      boosts.top_search ? "Top search placement" : null,
      boosts.personal_assistance ? "Personal assistance" : null,
      boosts.video_profile ? "Video profile" : null,
    ].filter(Boolean).slice(0, 5);

    return (
      <div
        key={plan._id || i}
        className={`text-center px-6 py-8 ${
          i % 3 !== 2 ? "border-r border-gray-200" : ""
        }`}
      >

        {/* IMAGE */}
        <div className="flex justify-center mb-8 mt-3">
          <img
            src={packageImages[i % packageImages.length]}
            alt={plan.name}
            className="h-[120px] object-contain"
          />
        </div>

        {/* TITLE */}
        <h5 className="text-[20px] font-semibold text-[#1b1b28] mb-5">
          {plan.name}
        </h5>

        {/* FEATURES */}
        <ul className="text-[16px] text-[#6d6e6f] space-y-3 mb-8">
          {features.map((feature) => (
            <li key={feature} className="flex justify-center gap-2">
              <span className="text-purple-500">+</span> {feature}
            </li>
          ))}
        </ul>

        {/* PRICE */}
        <div className="mb-8">
          <div className="text-[44px] md:text-[48px] font-semibold text-[#1b1b28] leading-none">
            Rs. {Number(plan.price).toLocaleString("en-IN")}
          </div>
          <div className="text-[15px] text-[#6d6e6f] mt-2">
            {plan.duration} Days
          </div>
        </div>

        {/* BUTTON */}
        <button
          onClick={() => navigate("/user/plans")}
          className="bg-gradient-to-r from-[#ff512f] to-[#dd2476] text-white text-[15px] px-7 py-3"
        >
          Purchase This Package
        </button>

      </div>
    );
  })}

</div>

{/* SEE MORE BUTTON */}
{packages.length > 3 && (
  <div className="text-center mt-12">
    <button
      onClick={() => setShowAll(!showAll)}
      className="inline-flex items-center gap-2 bg-gradient-to-r from-[#ff512f] to-[#dd2476] text-white px-6 py-3 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
    >
      {showAll ? "Show Less" : "Explore More Plans"}

      <span className="text-lg">
        {showAll ? "↑" : "↓"}
      </span>
    </button>
  </div>
)}

  </div>

</section>


{/* 💬 REVIEWS */}
<section className="relative py-20 px-6 text-white">

  {(() => {
    const [reviews, setReviews] = useState([]);
    const [index, setIndex] = useState(0);
    const [open, setOpen] = useState(false);
    const [success, setSuccess] = useState("");

    const [form, setForm] = useState({
      name: "",
      reviewText: "",
      rating: 5,
      image: null,
      preview: null,
    });

    useEffect(() => {
      fetchReviews();
    }, []);

    const fetchReviews = async () => {
      try {
        const res = await API.get("/reviews");
        setReviews(res.data.reviews || []);
      } catch (err) {
        console.log(err);
      }
    };

    const next = () => {
      setIndex((prev) => (prev + 1) % reviews.length);
    };

    const prev = () => {
      setIndex((prev) =>
        prev === 0 ? reviews.length - 1 : prev - 1
      );
    };

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleImage = (e) => {
      const file = e.target.files[0];
      setForm({
        ...form,
        image: file,
        preview: URL.createObjectURL(file),
      });
    };

    const submitReview = async () => {
      try {
        const data = new FormData();

        data.append("name", form.name);
        data.append("reviewText", form.reviewText);
        data.append("rating", form.rating);
        if (form.image) data.append("image", form.image);

        await API.post("/reviews", data);

        setOpen(false);
        setSuccess("Review submitted! Awaiting approval ⭐");

        setTimeout(() => setSuccess(""), 4000);

        setForm({
          name: "",
          reviewText: "",
          rating: 5,
          image: null,
          preview: null,
        });

      } catch (err) {
        console.log(err);
      }
    };

    const review = reviews[index];

    return (
      <>
        {/* BACKGROUND */}
        <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-red-400"></div>
        <div className="absolute inset-0 bg-black/10"></div>

        <div className="relative max-w-4xl mx-auto text-center">

          {/* TITLE */}
          <h2 className="text-3xl font-semibold mb-6">
            Reviews of Members
          </h2>

          {/* SUCCESS */}
          {success && (
            <div className="mb-6 bg-white/20 text-white py-2 px-4 rounded">
              {success}
            </div>
          )}

          {/* ARROWS */}
          {reviews.length > 0 && (
            <>
              <div
                onClick={prev}
                className="absolute left-0 top-1/2 -translate-y-1/2 text-3xl opacity-70 cursor-pointer hover:opacity-100"
              >
                ←
              </div>

              <div
                onClick={next}
                className="absolute right-0 top-1/2 -translate-y-1/2 text-3xl opacity-70 cursor-pointer hover:opacity-100"
              >
                →
              </div>
            </>
          )}

          {/* CONTENT */}
          {review ? (
            <>
              <div className="flex justify-center mb-6">
                <img
                  src={
                    review.image?.url ||
                    `https://ui-avatars.com/api/?name=${review.name}`
                  }
                  className="w-24 h-24 rounded-full border-4 border-white object-cover shadow-lg"
                />
              </div>

              <p className="text-sm md:text-base leading-relaxed opacity-90 mb-4">
                {review.reviewText}
              </p>

              <div className="text-yellow-300 mb-3">
                {"★".repeat(review.rating)}
              </div>

              <div className="text-sm opacity-80">
                — {review.name}
              </div>

              <div className="text-5xl opacity-40 mt-4">”</div>
            </>
          ) : (
            <div className="py-10 opacity-70">
              No reviews yet
            </div>
          )}

          {/* BUTTON */}
          <div className="mt-10">
            <button
              onClick={() => setOpen(true)}
              className="bg-white text-pink-500 px-6 py-2 rounded-full font-medium hover:bg-gray-100"
            >
              Leave Your Review
            </button>
          </div>

        </div>

        {/* MODAL */}
        {open && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

            <div className="bg-white text-gray-800 w-full max-w-md rounded-xl p-6 space-y-3">

              <h3 className="font-semibold text-lg">
                Leave a Review ⭐
              </h3>

              <input
                name="name"
                placeholder="Your Name"
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />

              <textarea
                name="reviewText"
                placeholder="Your review..."
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />

              <select
                name="rating"
                onChange={handleChange}
                className="w-full border p-2 rounded"
              >
                {[5,4,3,2,1].map(r => (
                  <option key={r} value={r}>{r} Stars</option>
                ))}
              </select>

              <input type="file" onChange={handleImage} />

              {form.preview && (
                <img src={form.preview} className="h-20 rounded" />
              )}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={submitReview}
                  className="flex-1 bg-pink-500 text-white py-2 rounded"
                >
                  Submit
                </button>

                <button
                  onClick={() => setOpen(false)}
                  className="flex-1 bg-gray-200 py-2 rounded"
                >
                  Cancel
                </button>
              </div>

            </div>

          </div>
        )}

      </>
    );
  })()}

</section>

{/* 📝 BLOG SECTION */}
<section className="bg-[#f5f5f5] py-20 px-6">

  {/* TITLE */}
  <div className="text-center mb-16">
    <h2 className="text-3xl font-semibold text-gray-800">
      Blog Section
    </h2>
  </div>

  {/* BLOG CARDS */}
  <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

    {blogs.length > 0 ? (
      blogs.slice(0, 4).map((blog) => (
        <div
          key={blog._id}
          className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
        >

          {/* IMAGE */}
          {blog.image?.url && (
            <div className="h-40 w-full">
              <img
                src={blog.image.url}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* CONTENT */}
          <div className="p-5 flex flex-col flex-grow">

            <p className="text-xs text-gray-400 mb-1">
              {blog.tags?.[0] || "Blog"}
            </p>

            <h3 className="text-sm font-semibold text-gray-800 mb-2">
              {blog.title}
            </h3>

            <p className="text-xs text-gray-500 mb-4 flex-grow line-clamp-3">
              {blog.excerpt || blog.content?.slice(0, 100)}
            </p>

            <button
              onClick={() => navigate(`/blog/${blog.slug}`)}
              className="bg-pink-100 text-pink-500 px-4 py-2 rounded-full text-xs self-start hover:bg-pink-200"
            >
              View More
            </button>

          </div>
        </div>
      ))
    ) : (
      <div className="col-span-full text-center text-gray-400 py-10">
        No blogs available
      </div>
    )}

  </div>

  {/* BOTTOM BUTTON */}
  <div className="text-center mt-12">
    <button
      onClick={() => navigate("/blogs")}
      className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-3 rounded-full"
    >
      View More
    </button>
  </div>

</section>

      {/* 📞 FOOTER */}
      <Footer id="footer" />
    </div>
  );
};


export default Home;
