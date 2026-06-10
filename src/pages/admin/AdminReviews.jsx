import { useEffect, useState } from "react";
import API from "../../api/axios";

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

const fetchReviews = async () => {
  try {
    setLoading(true);

    const res = await API.get("/reviews/admin");

    console.log("🔥 ADMIN REVIEWS:", res.data);

    setReviews(res.data.reviews || []);

  } catch (err) {
    console.error("❌ FETCH ERROR:", err);
    setReviews([]);
  } finally {
    setLoading(false);
  }
};

  // 🔍 FILTER SAFE
const filteredReviews =
  filter === "all"
    ? reviews
    : (reviews || []).filter(
        (r) => (r.status || "pending") === filter
      );

  // ✅ STATUS UPDATE
const handleStatus = async (id, status) => {
  // optimistic UI
  setReviews((prev) =>
    prev.map((r) => (r._id === id ? { ...r, status } : r))
  );

  try {
    await API.put(`/reviews/admin/${id}/status`, { status });
  } catch (err) {
    console.error(err);
    fetchReviews(); // fallback
  }
};

  // 🗑 DELETE
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this review?")) return;

    setReviews((prev) => prev.filter((r) => r._id !== id));

    try {
      await API.delete(`/reviews/admin/${id}`, {
        withCredentials: true,
      });
    } catch (err) {
      console.error(err);
      fetchReviews();
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">

      {/* HEADER */}
      <h1 className="text-2xl font-semibold">
        Reviews Management ⭐
      </h1>

      {/* DEBUG */}
      <div className="text-sm text-gray-400">
        Total Reviews: {reviews?.length || 0}
      </div>

      {/* TABS */}
      <div className="flex gap-3 flex-wrap">
        {["all", "pending", "approved", "rejected"].map((f) => {
          const count =
            f === "all"
              ? reviews?.length || 0
              : (reviews || []).filter(
  (r) => (r.status || "pending") === f
).length;

          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-sm ${
                filter === f
                  ? "bg-pink-500 text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {f.toUpperCase()} ({count})
            </button>
          );
        })}
      </div>

      {/* LOADING */}
      {loading && (
        <div className="text-center py-10 text-gray-400">
          Loading reviews...
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && reviews.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-10 text-center">
          <div className="text-3xl mb-2">📝</div>
          <p className="text-gray-500">
            No reviews in database yet
          </p>
        </div>
      )}

      {/* LIST */}
      <div className="space-y-4">

        {filteredReviews.map((review) => (
          <div
            key={review._id}
            className="bg-white rounded-xl shadow-sm p-4 flex justify-between items-center"
          >

            {/* LEFT */}
            <div className="flex gap-4 items-center">

              <img
                src={
                  review.image?.url ||
                  `https://ui-avatars.com/api/?name=${review.name}`
                }
                className="w-14 h-14 rounded-full object-cover"
              />

              <div>
                <h3 className="font-semibold text-gray-800">
                  {review.name}
                </h3>

                <p className="text-sm text-gray-500">
                  {review.reviewText || "No content"}
                </p>

                <div className="text-xs text-gray-400 mt-1">
                  ⭐ {review.rating || 0}
                </div>
              </div>

            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-3">

              <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                {review.status || "pending"}
              </span>

              <button
                onClick={() =>
                  handleStatus(review._id, "approved")
                }
                className="px-2 py-1 bg-green-100 text-green-600 text-xs rounded"
              >
                Approve
              </button>

              <button
                onClick={() =>
                  handleStatus(review._id, "rejected")
                }
                className="px-2 py-1 bg-yellow-100 text-yellow-600 text-xs rounded"
              >
                Reject
              </button>

              <button
                onClick={() => handleDelete(review._id)}
                className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded"
              >
                Delete
              </button>

            </div>

          </div>
        ))}

      </div>

    </div>
  );
};

export default AdminReviews;