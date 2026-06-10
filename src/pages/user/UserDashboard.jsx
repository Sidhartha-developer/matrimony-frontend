import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";

// 🔥 ICONS
import { Heart, Phone, Eye, Image, Sparkles } from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();

  const [planData, setPlanData] = useState(null);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlan();
    fetchUsage(); // 🔥 YOU MISSED THIS
  }, []);

  const fetchPlan = async () => {
    try {
      const res = await API.get("/payments/my-plan");
      setPlanData(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsage = async () => {
    try {
      const res = await API.get("/users/usage");
      setUsage(res.data.usage);
    } catch (err) {
      console.log(err);
    }
  };

const limits = planData?.plan?.features?.limits ?? {
  interests_per_day: 0,
  contact_limit: -1,
  profile_views_per_day: 0,
  photo_upload_limit: 0,
};

const access = planData?.plan?.features?.access ?? {
  contact_access: false,
  image_access: false,
};

const boosts = planData?.plan?.features?.boosts ?? {
  highlight: false,
  priority: false,
  verified_badge: false,
  top_search: false,
  personal_assistance: false,
  video_profile: false,
};

const getValue = (limit, used) => {
  if (limit === undefined || limit === null) return "-";
  if (limit === -1) return "🔒";
  if (limit === 0) return "∞";

  if (used === undefined || used === null) return `0 / ${limit}`;

  return `${used} / ${limit}`;
};

  // 🔥 LOADING FIX
  if (loading) {
    return <p className="p-6">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-8 animate-fade-in">

      {/* 🔥 LIMIT STATS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card
          title="Interests / Day"
          value={getValue(limits.interests_per_day, usage?.interestsUsed)}
          icon={Heart}
        />

        <Card
          title="Contact Unlocks"
          value={
            access.contact_access
              ? getValue(limits.contact_limit, usage?.contactViewsUsed)
              : "🔒"
          }
          icon={Phone}
        />

        <Card
          title="Profile Views"
          value={getValue(limits.profile_views_per_day, usage?.profileViewsUsed)}
          icon={Eye}
        />

        <Card
          title="Photo Limit"
          value={
            limits.photo_upload_limit === 0
              ? "∞"
              : `${usage?.imageCount || 0} / ${limits.photo_upload_limit || "-"}`
          }
          icon={Image}
        />

        {usage?.profileViewsUsed >= limits.profile_views_per_day && (
  <div className="bg-red-50 border border-red-200 p-4 rounded-lg text-center">
    <p className="text-red-600 text-sm font-medium">
      You have reached your daily profile view limit
    </p>
    <button
      onClick={() => navigate("/user/plans")}
      className="mt-2 text-sm text-white bg-red-500 px-4 py-2 rounded"
    >
      Upgrade Plan
    </button>
  </div>
)}
      </div>

      {/* 💎 PLAN CARD */}
      <div className="relative bg-gradient-to-r from-pink-500 to-red-400 text-white p-6 rounded-xl shadow-xl overflow-hidden">

        <div className="absolute inset-0 bg-white/10 blur-2xl opacity-20"></div>

        <div className="relative z-10 flex justify-between items-center">

          <div>
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Sparkles size={18} />
              {planData?.isPremium
                ? `${planData?.plan?.name} Plan`
                : "Free Plan"}
            </h3>

            <p className="text-sm text-white/80 mt-1">
              {planData?.isPremium
                ? `Expires in ${planData?.daysRemaining} day(s)`
                : "Upgrade to unlock premium features"}
            </p>

            {planData?.isPremium && planData?.daysRemaining <= 5 && (
              <p className="text-xs mt-2 bg-white/20 px-2 py-1 rounded">
                ⚠️ Expiring soon
              </p>
            )}
          </div>

          <button
            onClick={() => navigate("/user/plans")}
            className="bg-white text-pink-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-100 transition"
          >
            {planData?.isPremium ? "Upgrade Plan" : "Upgrade"}
          </button>

        </div>
      </div>

      {/* 📊 FEATURE ACCESS */}
      <div className="bg-white p-6 rounded-xl shadow-md border">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">
          Feature Access
        </h3>

        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <Feature label="View Images" enabled={access.image_access} />
          <Feature label="View Contact" enabled={access.contact_access} />
          <Feature label="Priority Listing" enabled={boosts.priority} />
          <Feature label="Profile Highlight" enabled={boosts.highlight} />
          <Feature label="Verified Badge" enabled={boosts.verified_badge} />
          <Feature label="Top Search" enabled={boosts.top_search} />
          <Feature label="Personal Assistance" enabled={boosts.personal_assistance} />
          <Feature label="Video Profile" enabled={boosts.video_profile} />
        </div>
      </div>

      {/* ⚡ QUICK ACTIONS */}
      <div className="grid md:grid-cols-3 gap-4">
        <ActionCard title="Complete Profile" onClick={() => navigate("/user/profile")} />
        <ActionCard title="Upload Photos" onClick={() => navigate("/user/profile")} />
        <ActionCard title="Find Matches" onClick={() => navigate("/user/browse")} />
      </div>

    </div>
  );
};

export default Dashboard;

//////////////////////////////////////////////////////

const Card = ({ title, value, icon: Icon }) => {
  const isLimit = typeof value === "string" && value.includes("/");
  
  let percent = 0;
  if (isLimit) {
    const [used, total] = value.split("/").map(Number);
    if (total > 0) percent = (used / total) * 100;
  }

  const isWarning = percent >= 80 && percent < 100;
  const isMax = percent >= 100;

  return (
    <div className={`bg-white p-5 rounded-xl shadow-md border flex items-center justify-between transition ${
      isMax ? "border-red-400 bg-red-50" :
      isWarning ? "border-yellow-400 bg-yellow-50" :
      ""
    }`}>
      
      <div>
        <p className="text-xs text-gray-500">{title}</p>

        <h3 className={`text-2xl font-bold mt-1 ${
          isMax ? "text-red-600" :
          isWarning ? "text-yellow-600" :
          "text-gray-800"
        }`}>
          {value}
        </h3>

        {/* 🔥 STATUS TEXT */}
        {isMax && (
          <p className="text-xs text-red-500 mt-1">
            Limit reached
          </p>
        )}

        {isWarning && !isMax && (
          <p className="text-xs text-yellow-600 mt-1">
            Almost used
          </p>
        )}
      </div>

      <div className={`p-3 rounded-full ${
        isMax
          ? "bg-red-100 text-red-500"
          : isWarning
          ? "bg-yellow-100 text-yellow-500"
          : "bg-pink-100 text-pink-500"
      }`}>
        <Icon size={20} />
      </div>

    </div>
  );
};

const Feature = ({ label, enabled }) => (
  <div
    className={`p-3 rounded-lg border text-center ${
      enabled
        ? "bg-green-50 text-green-600 border-green-200"
        : "bg-gray-50 text-gray-400 border-gray-200"
    }`}
  >
    {enabled ? "✅" : "🔒"} {label}
  </div>
);

const ActionCard = ({ title, onClick }) => (
  <div
    onClick={onClick}
    className="bg-white p-5 rounded-xl shadow-sm border hover:shadow-lg transition cursor-pointer"
  >
    <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
  </div>
);
