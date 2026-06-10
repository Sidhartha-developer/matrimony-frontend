import { useEffect, useState } from "react";
import API from "../../api/axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const Shortlist = () => {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);

  const [limits, setLimits] = useState({});
  const [usage, setUsage] = useState({});
  const [access, setAccess] = useState({});

  const navigate = useNavigate();

  // 🔥 Remove modal
  const [showModal, setShowModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  // 🔥 Profile modal
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchShortlist();
    fetchUsage();
  }, []);

  const fetchShortlist = async () => {
    try {
      setLoading(true);
      const res = await API.get("/shortlist");
      setList(res.data.shortlist || []);
    } catch {
      toast.error("Failed to load shortlist");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsage = async () => {
    try {
      const res = await API.get("/users/usage");
      setLimits(res.data.limits || {});
      setUsage(res.data.usage || {});
      setAccess(res.data.access || {});
    } catch {
      setLimits({});
    }
  };

  // 🔒 CHECKS
  const isContactLocked = () => {
    if (!access.contact_access) return true;

    if (limits.contact_limit === undefined) return true;
    if (limits.contact_limit === -1) return true;
    if (limits.contact_limit === 0) return false;

    return (usage.contactViewsUsed || 0) >= limits.contact_limit;
  };

  // ❌ REMOVE
  const handleRemove = async () => {
    try {
      await API.delete(`/shortlist/${selectedUserId}`);

      setList((prev) => prev.filter((u) => u._id !== selectedUserId));

      toast.success("Removed from shortlist");

      setShowModal(false);
      setSelectedUserId(null);
    } catch {
      toast.error("Failed to remove");
    }
  };

  // 📞 CONTACT
  const handleContact = async (userId) => {
    if (isContactLocked()) {
      toast.error("Upgrade to view contact");
      navigate("/user/plans");
      return;
    }

    try {
      const res = await API.get(`/users/view-contact/${userId}`);
      const { mobile, email } = res.data.contact;

      fetchUsage();

      toast.success(`📞 ${mobile} | ✉️ ${email}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  return (
    <div className="space-y-6">

      <h1 className="text-2xl font-semibold">Your Shortlist ⭐</h1>

      {loading ? (
        <div className="grid md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white p-4 rounded-xl animate-pulse h-60" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="bg-white p-6 rounded-xl border text-center">
          <p className="text-gray-500 mb-3">
            No shortlisted profiles yet ⭐
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">

          {list.map((user) => (
            <div
              key={user._id}
              className="bg-white rounded-xl shadow-md border hover:shadow-xl transition overflow-hidden"
            >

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
              <div className="p-4 space-y-2">

                <h2 className="text-lg font-semibold">
                  {user.basicInfo?.firstName || user.name}
                </h2>

                <p className="text-sm text-gray-500">
                  {user.basicInfo?.age || "N/A"} yrs •{" "}
                  {user.presentAddress?.city || "Unknown"}
                </p>

                <div className="flex flex-col gap-2 pt-2">

                  {/* VIEW PROFILE */}
                  <button
                    onClick={() => {
                      setSelectedUser(user);
                      setShowProfileModal(true);
                    }}
                    className="bg-pink-500 text-white py-1.5 rounded text-sm"
                  >
                    View Profile
                  </button>

                  {/* 🔒 CONTACT */}
                  <button
                    onClick={() => handleContact(user._id)}
                    className={`py-1.5 rounded text-sm ${
                      isContactLocked()
                        ? "bg-gray-300 text-gray-600"
                        : "border hover:bg-gray-100"
                    }`}
                  >
                    {isContactLocked()
                      ? "🔒 Unlock Contact"
                      : "Contact"}
                  </button>

                  {/* REMOVE */}
                  <button
                    onClick={() => {
                      setSelectedUserId(user._id);
                      setShowModal(true);
                    }}
                    className="border border-red-400 text-red-500 py-1.5 rounded text-xs"
                  >
                    🗑 Remove
                  </button>

                </div>

              </div>
            </div>
          ))}

        </div>
      )}

      {/* REMOVE MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[90%] max-w-sm">
            <h2 className="text-lg font-semibold mb-2">Remove?</h2>
            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to remove this profile?
            </p>

            <div className="flex justify-end gap-3">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">
                Cancel
              </button>
              <button onClick={handleRemove} className="px-4 py-2 bg-red-500 text-white rounded">
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROFILE MODAL */}
      {showProfileModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

          <div className="bg-white rounded-xl p-6 w-[95%] max-w-md relative">

            <button
              onClick={() => setShowProfileModal(false)}
              className="absolute top-2 right-3"
            >
              ✕
            </button>

            <img
              src={selectedUser.images?.[0]?.url || "/default-user.png"}
              className={`w-full h-48 object-cover rounded mb-4 ${
                !access.image_access ? "blur-sm" : ""
              }`}
            />

            <h2 className="text-xl font-semibold">
              {selectedUser.basicInfo?.firstName}
            </h2>

            <p className="text-sm text-gray-500">
              {selectedUser.basicInfo?.age} yrs • {selectedUser.presentAddress?.city}
            </p>

            <button
              onClick={() => handleContact(selectedUser._id)}
              className="mt-4 w-full bg-pink-500 text-white py-2 rounded"
            >
              {isContactLocked()
                ? "🔒 Unlock Contact"
                : "Contact"}
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default Shortlist;

