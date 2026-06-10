import { useEffect, useState } from "react";
import API from "../../api/axios";
import { useNavigate } from "react-router-dom";

const Interests = () => {
  const [tab, setTab] = useState("sent");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [access, setAccess] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
    fetchUsage();
  }, [tab]);

  const fetchData = async () => {
    try {
      setLoading(true);

      const endpoint =
        tab === "sent"
          ? "/interests/sent"
          : "/interests/received";

      const res = await API.get(endpoint);
      setData(res.data.interests);

    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsage = async () => {
    try {
      const res = await API.get("/users/usage");
      setAccess(res.data.access || {});
    } catch (err) {
      console.log(err);
    }
  };

  const handleAction = async (id, status) => {
    try {
      await API.put(`/interests/${id}`, { status });
      fetchData();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800">
          Interests ❤️
        </h2>
        <p className="text-sm text-gray-500">
          Manage your connection requests
        </p>
      </div>

      {/* TABS */}
      <div className="flex gap-3">
        {["sent", "received"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm ${
              tab === t
                ? "bg-pink-500 text-white"
                : "bg-gray-100"
            }`}
          >
            {t === "sent" ? "Sent" : "Requests"}
          </button>
        ))}
      </div>

      {/* CONTENT */}
      {loading ? (
        <p className="text-center text-gray-500">Loading...</p>
      ) : data.length === 0 ? (
        <div className="text-center py-10 text-gray-400">
          No interests found
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">

          {data.map((item) => {
            const user =
              tab === "sent" ? item.toUser : item.fromUser;

            const isAccepted = item.status === "accepted";

            return (
              <div
                key={item._id}
                className="bg-white p-5 rounded-xl shadow-md"
              >

                {/* USER */}
                <div className="flex items-center gap-3 mb-4">

                  <div className="relative">
                    <img
                      src={
                        user?.images?.[0]?.url ||
                        "https://via.placeholder.com/60"
                      }
                      className={`w-14 h-14 rounded-full object-cover ${
                        !access.image_access ? "blur-sm" : ""
                      }`}
                    />

                    {!access.image_access && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-[10px] bg-black/70 text-white px-1 rounded">
                          🔒
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {user?.name || "User"}
                    </h3>

                    <p className="text-xs text-gray-500">
                      {user?.basicInfo?.age || "--"} yrs
                    </p>
                  </div>

                </div>

                {/* STATUS */}
                <div className="mb-3">
                  <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                    {item.status}
                  </span>
                </div>

                {/* 🔥 CONTACT LOCK (MAIN FEATURE) */}
                {isAccepted && (
                  <div className="mb-3">

                    {access.contact_access ? (
                      <p className="text-sm text-gray-700">
                        📞 {user?.mobile || "Contact not available"}
                      </p>
                    ) : (
                      <button
                        onClick={() => navigate("/user/plans")}
                        className="text-xs bg-pink-500 text-white px-3 py-1 rounded"
                      >
                        🔒 Unlock Contact
                      </button>
                    )}

                  </div>
                )}

                {/* ACTIONS */}
                {tab === "received" &&
                item.status === "pending" ? (
                  <div className="flex gap-2">

                    <button
                      onClick={() =>
                        handleAction(item._id, "accepted")
                      }
                      className="flex-1 bg-green-500 text-white py-2 rounded text-sm"
                    >
                      Accept
                    </button>

                    <button
                      onClick={() =>
                        handleAction(item._id, "rejected")
                      }
                      className="flex-1 bg-red-500 text-white py-2 rounded text-sm"
                    >
                      Reject
                    </button>

                  </div>
                ) : (
                  <div className="text-xs text-gray-400">
                    {tab === "sent"
                      ? "Waiting for response"
                      : ""}
                  </div>
                )}

              </div>
            );
          })}

        </div>
      )}
    </div>
  );
};

export default Interests;