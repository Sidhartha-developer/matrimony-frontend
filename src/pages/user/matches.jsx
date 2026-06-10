import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import toast from "react-hot-toast";
import { Eye, Phone, Heart, Lock, Star, Trash2 } from "lucide-react";

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [shortlistedIds, setShortlistedIds] = useState([]);

  const [limits, setLimits] = useState({});
  const [usage, setUsage] = useState({});
  const [access, setAccess] = useState({});

  // 🔥 MODAL STATE
  const [selectedUser, setSelectedUser] = useState(null);
  const [contactData, setContactData] = useState(null);
  const [modalType, setModalType] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchMatches();
    fetchUsage();
  }, []);

  const fetchMatches = async () => {
    try {
      setLoading(true);
      const res = await API.get("/interests/matches");
      setMatches(res.data.matches || []);
    } catch {
      toast.error("Failed to load matches");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsage = async () => {
    const res = await API.get("/users/usage");
    setLimits(res.data.limits || {});
    setUsage(res.data.usage || {});
    setAccess(res.data.access || {});
  };

  // 🔒 LOCKS
  const isProfileLocked = () =>
    limits.profile_views_per_day !== 0 &&
    limits.profile_views_per_day !== -1 &&
    (usage.profileViewsUsed || 0) >= limits.profile_views_per_day;

  const isContactLocked = () =>
    !access.contact_access ||
    (limits.contact_limit !== 0 &&
      limits.contact_limit !== -1 &&
      (usage.contactViewsUsed || 0) >= limits.contact_limit);

  const isShortlistLocked = () =>
    limits.shortlist_limit !== 0 &&
    limits.shortlist_limit !== -1 &&
    (usage.shortlistUsed || 0) >= limits.shortlist_limit;

  // 👁️ PROFILE VIEW
  const handleViewProfile = async (userId) => {
    if (isProfileLocked()) {
      toast.error("Profile view limit reached");
      return navigate("/user/plans");
    }

    try {
      const res = await API.get(`/users/view-profile/${userId}`);

      setUsage((prev) => ({
        ...prev,
        profileViewsUsed: (prev.profileViewsUsed || 0) + 1,
      }));

      setSelectedUser(res.data.user);
      setModalType("profile");
    } catch (err) {
      toast.error("Unable to view profile");
    }
  };

  // 📞 CONTACT
  const handleContact = async (userId) => {
    if (isContactLocked()) {
      toast.error("Upgrade to view contact");
      return navigate("/user/plans");
    }

    try {
      const res = await API.get(`/users/view-contact/${userId}`);

      setUsage((prev) => ({
        ...prev,
        contactViewsUsed: (prev.contactViewsUsed || 0) + 1,
      }));

      setContactData(res.data);
      setModalType("contact");
    } catch (err) {
      toast.error("Failed to fetch contact");
    }
  };

  // ⭐ SHORTLIST
  const handleShortlist = async (userId) => {
    if (isShortlistLocked()) {
      toast.error("Shortlist limit reached");
      return navigate("/user/plans");
    }

    try {
      await API.post(`/shortlist/add/${userId}`);

      setShortlistedIds((prev) => [...prev, userId]);
      fetchUsage();

      toast.success("Added to shortlist ⭐");
    } catch {
      toast.error("Failed to shortlist");
    }
  };

  // 🗑 REMOVE
  const handleRemove = (userId) => {
    if (!window.confirm("Remove this match?")) return;

    setMatches((prev) => prev.filter((u) => u._id !== userId));
    toast.success("Removed from matches");
  };

  return (
    <div className="space-y-6">

      <h1 className="text-2xl font-semibold">Your Matches 💞</h1>

      {loading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white p-4 rounded-xl animate-pulse h-60" />
          ))}
        </div>
      ) : matches.length === 0 ? (
        <div className="bg-white p-6 rounded-xl border text-center">
          <p className="text-gray-500 mb-3">
            No matches yet. Start sending interests 💌
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">

          {matches.map((user) => {
            const isShortlisted = shortlistedIds.includes(user._id);

            return (
              <div key={user._id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition">

                {/* IMAGE */}
                <div className="relative">
                  <img
                    src={user.images?.[0]?.url || "/default-user.png"}
                    className={`w-full h-48 object-cover ${
                      !access.image_access ? "blur-sm" : ""
                    }`}
                  />

                  {!access.image_access && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button
                        onClick={() => navigate("/user/plans")}
                        className="bg-black/70 text-white px-3 py-1 rounded text-xs"
                      >
                        🔒 Unlock Photos
                      </button>
                    </div>
                  )}
                </div>

                {/* INFO */}
                <div className="p-4 space-y-3">

                  <h2 className="font-semibold">
                    {user.basicInfo?.firstName || user.name}
                  </h2>

                  <p className="text-sm text-gray-500">
                    {user.basicInfo?.age || "N/A"} yrs •{" "}
                    {user.presentAddress?.city || "Unknown"}
                  </p>

                  {/* 🔥 GRID ACTIONS */}
                  <div className="space-y-2">

                    <div className="grid grid-cols-2 gap-2">

                      <button
                        onClick={() => handleViewProfile(user._id)}
                        className={`py-2 rounded text-sm flex justify-center items-center gap-1 ${
                          isProfileLocked()
                            ? "bg-gray-200 text-gray-500"
                            : "bg-blue-50 text-blue-600"
                        }`}
                      >
                        {isProfileLocked() ? <Lock size={14} /> : <Eye size={16} />}
                        Profile
                      </button>

                      <button
                        onClick={() => handleContact(user._id)}
                        className={`py-2 rounded text-sm flex justify-center items-center gap-1 ${
                          isContactLocked()
                            ? "bg-gray-200 text-gray-500"
                            : "bg-green-50 text-green-600"
                        }`}
                      >
                        {isContactLocked() ? <Lock size={14} /> : <Phone size={16} />}
                        Contact
                      </button>

                    </div>

                    <button
                      disabled={isShortlisted || isShortlistLocked()}
                      onClick={() => handleShortlist(user._id)}
                      className={`w-full py-2 rounded text-sm ${
                        isShortlisted
                          ? "bg-yellow-200 text-yellow-700"
                          : isShortlistLocked()
                          ? "bg-gray-200 text-gray-500"
                          : "bg-gradient-to-r from-pink-500 to-red-400 text-white"
                      }`}
                    >
                      <Star size={14} className="inline mr-1" />
                      {isShortlisted ? "Shortlisted" : "Shortlist"}
                    </button>

                    <button
                      onClick={() => handleRemove(user._id)}
                      className="w-full border border-red-400 text-red-500 py-2 rounded text-sm"
                    >
                      <Trash2 size={14} className="inline mr-1" />
                      Remove
                    </button>

                  </div>

                </div>
              </div>
            );
          })}

        </div>
      )}

      {/* 🔥 MODAL */}
      {modalType && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 z-50">

          <div className="bg-white p-6 rounded-xl w-[90%] max-w-md relative">

            <button
              onClick={() => setModalType(null)}
              className="absolute top-2 right-2"
            >
              ✕
            </button>

            {modalType === "profile" && selectedUser && (
              <div className="text-center">
                <img
                  src={selectedUser.images?.[0]?.url}
                  className="w-24 h-24 rounded-full mx-auto mb-3"
                />
                <h3 className="font-semibold">{selectedUser.name}</h3>
                <p>{selectedUser.basicInfo?.age} yrs</p>
              </div>
            )}

            {modalType === "contact" && contactData && (
              <div className="text-center">
                <h3 className="font-semibold mb-2">Contact</h3>
                <p>{contactData.mobile}</p>
                <p>{contactData.email}</p>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default Matches;