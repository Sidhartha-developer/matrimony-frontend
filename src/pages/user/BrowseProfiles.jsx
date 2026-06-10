import { useEffect, useState } from "react";
import API from "../../api/axios";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Eye, Phone, Heart, Lock } from "lucide-react";

const BrowseProfiles = () => {
  const [users, setUsers] = useState([]);
  const [sentIds, setSentIds] = useState([]);
  const [loadingId, setLoadingId] = useState(null);

  const [limits, setLimits] = useState({});
  const [usage, setUsage] = useState({});
  const [access, setAccess] = useState({});

  const [selectedUser, setSelectedUser] = useState(null);
  const [contactData, setContactData] = useState(null);
  const [modalType, setModalType] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchUsers();
    fetchSent();
    fetchUsage();
  }, []);

  const fetchUsers = async () => {
    const res = await API.get("/users");
    setUsers((res.data.users || []).filter((u) => u.role !== "admin"));
  };

  const fetchSent = async () => {
    const res = await API.get("/interests/sent");
    setSentIds(res.data.interests.map((i) => i.toUser._id));
  };

  const fetchUsage = async () => {
    const res = await API.get("/users/usage");
    setLimits(res.data.limits || {});
    setUsage(res.data.usage || {});
    setAccess(res.data.access || {});
  };

  const isInterestLocked = () =>
    limits.interests_per_day !== 0 &&
    limits.interests_per_day !== -1 &&
    (usage.interestsUsed || 0) >= limits.interests_per_day;

  const isProfileLocked = () =>
    limits.profile_views_per_day !== 0 &&
    limits.profile_views_per_day !== -1 &&
    (usage.profileViewsUsed || 0) >= limits.profile_views_per_day;

  const isContactLocked = () =>
    !access.contact_access ||
    (limits.contact_limit !== 0 &&
      limits.contact_limit !== -1 &&
      (usage.contactViewsUsed || 0) >= limits.contact_limit);

  const sendInterest = async (id) => {
    if (isInterestLocked()) {
      toast.error("Interest limit reached");
      return navigate("/user/plans");
    }

    setLoadingId(id);

    try {
      await API.post("/interests/send", { toUserId: id });

      setSentIds((prev) => [...prev, id]);
      setUsage((prev) => ({
        ...prev,
        interestsUsed: (prev.interestsUsed || 0) + 1,
      }));

      toast.success("Interest sent ❤️");
    } finally {
      setLoadingId(null);
    }
  };

  const viewProfile = async (id) => {
    if (isProfileLocked()) {
      toast.error("Profile view limit reached");
      return navigate("/user/plans");
    }

    const res = await API.get(`/users/view-profile/${id}`);

    setUsage((prev) => ({
      ...prev,
      profileViewsUsed: (prev.profileViewsUsed || 0) + 1,
    }));

    setSelectedUser(res.data.user);
    setModalType("profile");
  };

  const viewContact = async (id) => {
    if (isContactLocked()) {
      toast.error("Contact limit reached");
      return navigate("/user/plans");
    }

    const res = await API.get(`/users/view-contact/${id}`);

    setUsage((prev) => ({
      ...prev,
      contactViewsUsed: (prev.contactViewsUsed || 0) + 1,
    }));

    setContactData(res.data);
    setModalType("contact");
  };

  return (
    <div className="space-y-8">

      {/* HEADER */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">
          Find Your Partner 💍
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Discover matches tailored for you
        </p>
      </div>

      {/* GRID */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

        {users.map((u) => {
          const isSent = sentIds.includes(u._id);

          return (
            <div
              key={u._id}
              className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition duration-300 overflow-hidden"
            >

              {/* IMAGE */}
              <div className="relative overflow-hidden">
                <img
                  src={u?.images?.[0]?.url || "https://via.placeholder.com/300"}
                  className={`w-full h-52 object-cover transition duration-300 group-hover:scale-105 ${
                    !access.image_access ? "blur-sm" : ""
                  }`}
                />

                {!access.image_access && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button
                      onClick={() => navigate("/user/plans")}
                      className="bg-black/70 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2"
                    >
                      <Lock size={14} /> Unlock Photos
                    </button>
                  </div>
                )}
              </div>

              {/* DETAILS */}
              <div className="p-5 space-y-3">

                <h3 className="font-semibold text-lg text-gray-800">
                  {u.name}
                </h3>

                <p className="text-sm text-gray-500">
                  {u?.basicInfo?.age || "--"} yrs •{" "}
                  {u?.presentAddress?.city || "Unknown"}
                </p>

{/* ACTION GRID */}
<div className="mt-4 space-y-3">

  {/* TOP GRID (2 buttons) */}
  <div className="grid grid-cols-2 gap-2">

    {/* VIEW PROFILE */}
    <button
      onClick={() => viewProfile(u._id)}
      className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition ${
        isProfileLocked()
          ? "bg-gray-200 text-gray-500"
          : "bg-blue-50 text-blue-600 hover:bg-blue-100"
      }`}
    >
      {isProfileLocked() ? <Lock size={14} /> : <Eye size={16} />}
      Profile
    </button>

    {/* VIEW CONTACT */}
    <button
      onClick={() => viewContact(u._id)}
      className={`flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition ${
        isContactLocked()
          ? "bg-gray-200 text-gray-500"
          : "bg-green-50 text-green-600 hover:bg-green-100"
      }`}
    >
      {isContactLocked() ? <Lock size={14} /> : <Phone size={16} />}
      Contact
    </button>

  </div>

  {/* FULL WIDTH INTEREST */}
  <button
    disabled={isSent || loadingId === u._id || isInterestLocked()}
    onClick={() => sendInterest(u._id)}
    className={`w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition ${
      isSent
        ? "bg-gray-200 text-gray-500"
        : isInterestLocked()
        ? "bg-gray-300 text-white"
        : "bg-gradient-to-r from-pink-500 to-red-400 text-white hover:scale-[1.02]"
    }`}
  >
    <Heart size={16} />
    {isSent ? "Pending" : "Send Interest"}
  </button>

</div>

              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL */}
      {modalType && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/20 backdrop-blur-sm">

          <div className="bg-white w-[90%] max-w-md rounded-2xl shadow-2xl p-6 relative animate-fade-in">

            <button
              onClick={() => {
                setModalType(null);
                setSelectedUser(null);
                setContactData(null);
              }}
              className="absolute top-3 right-3 text-gray-400 hover:text-black"
            >
              ✕
            </button>

            {modalType === "profile" && selectedUser && (
              <div className="text-center">

                <img
                  src={selectedUser?.images?.[0]?.url || "https://via.placeholder.com/100"}
                  className="w-24 h-24 mx-auto rounded-full object-cover mb-4 border"
                />

                <h3 className="text-lg font-semibold">{selectedUser.name}</h3>

                <p className="text-sm text-gray-500">
                  {selectedUser?.basicInfo?.age} yrs • {selectedUser?.presentAddress?.city}
                </p>

                <div className="mt-4 text-sm text-gray-600 space-y-1">
                  <p>{selectedUser?.career?.occupation}</p>
                  <p>{selectedUser?.career?.education}</p>
                </div>

              </div>
            )}

            {modalType === "contact" && contactData && (
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-4">Contact Details</h3>

                <div className="space-y-2 text-gray-700">
                  <p>📞 {contactData.mobile}</p>
                  {contactData.email && <p>📧 {contactData.email}</p>}
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default BrowseProfiles;