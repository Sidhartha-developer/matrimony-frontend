import { useEffect, useState } from "react";
import API from "../../api/axios";

const AdminHappyStories = () => {
  const [stories, setStories] = useState([]);
  const [open, setOpen] = useState(false);
  const [viewStory, setViewStory] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [tab, setTab] = useState("pending");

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
    const res = await API.get("/happy-stories/admin");
    setStories(res.data.stories);
  };

  // 🔢 COUNTS
  const counts = {
    pending: stories.filter((s) => s.status === "pending").length,
    approved: stories.filter((s) => s.status === "approved").length,
    rejected: stories.filter((s) => s.status === "rejected").length,
  };

  // 🔍 FILTER
  const filteredStories = stories.filter((s) => s.status === tab);

  // ⚡ OPTIMISTIC UPDATE
  const updateStatus = async (id, status) => {
    setStories((prev) =>
      prev.map((s) => (s._id === id ? { ...s, status } : s))
    );

    try {
      await API.put(`/happy-stories/${id}/status`, { status });
    } catch {
      fetchStories();
    }
  };

  // 🗑 DELETE
  const confirmDelete = async () => {
    if (!deleteId) return;

    setStories((prev) => prev.filter((s) => s._id !== deleteId));

    try {
      await API.delete(`/happy-stories/${deleteId}`);
    } catch {
      fetchStories();
    }

    setDeleteId(null);
  };

  // INPUT
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // IMAGE PREVIEW
  const handleImages = (e) => {
    const files = Array.from(e.target.files);

    setForm({
      ...form,
      images: files,
      previews: files.map((file) => URL.createObjectURL(file)),
    });
  };

  // SUBMIT
  const handleSubmit = async () => {
    try {
      const data = new FormData();

      data.append("title", form.title);
      data.append("description", form.description);
      data.append("coupleName", form.coupleName);
      data.append("location", form.location);

      form.images.forEach((img) => {
        data.append("images", img);
      });

      await API.post("/happy-stories/admin", data);

      setOpen(false);
      setForm({
        title: "",
        description: "",
        coupleName: "",
        location: "",
        images: [],
        previews: [],
      });

      fetchStories();
    } catch (err) {
      console.log(err);
    }
  };

  const getStatusColor = (status) => {
    if (status === "approved") return "bg-green-100 text-green-600";
    if (status === "rejected") return "bg-red-100 text-red-600";
    return "bg-yellow-100 text-yellow-600";
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-gray-800">
          Happy Stories 💖
        </h2>

        <button
          onClick={() => setOpen(true)}
          className="bg-pink-500 hover:bg-pink-600 text-white px-5 py-2 rounded-lg shadow"
        >
          + Add Story
        </button>
      </div>

      {/* TABS */}
      <div className="flex gap-3">
        {["pending", "approved", "rejected"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-sm ${
              tab === t
                ? "bg-pink-500 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {t.toUpperCase()} ({counts[t]})
          </button>
        ))}
      </div>

      {/* EMPTY */}
      {filteredStories.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-gray-500">
            No {tab} stories yet
          </p>
        </div>
      )}

      {/* GRID */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

        {filteredStories.map((s) => (
          <div
            key={s._id}
            className="bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden"
          >

            <img
              src={s.images?.[0]?.url || "https://via.placeholder.com/300"}
              className="h-44 w-full object-cover"
            />

            <div className="p-4 space-y-2">

              <h3 className="font-semibold text-gray-800">
                {s.title}
              </h3>

              <p className="text-sm text-gray-500">
                {s.coupleName}
              </p>

              {/* 🔥 TRUNCATED DESCRIPTION */}
              <p className="text-sm text-gray-600">
                {s.description?.length > 100
                  ? s.description.substring(0, 100) + "..."
                  : s.description}
              </p>

              <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(s.status)}`}>
                {s.status}
              </span>

              {/* ACTIONS */}
<div className="grid grid-cols-2 gap-2 mt-3">

  {tab === "pending" && (
    <>
      <button
        onClick={() => updateStatus(s._id, "approved")}
        className="bg-green-500 hover:bg-green-600 text-white text-xs py-2 rounded"
      >
        Approve
      </button>

      <button
        onClick={() => updateStatus(s._id, "rejected")}
        className="bg-yellow-500 hover:bg-yellow-600 text-white text-xs py-2 rounded"
      >
        Reject
      </button>
    </>
  )}

  <button
    onClick={() => setViewStory(s)}
    className="bg-blue-500 hover:bg-blue-600 text-white text-xs py-2 rounded col-span-2"
  >
    👁 Preview Story
  </button>

  <button
  onClick={() => setDeleteId(s._id)}
  className="bg-red-500 hover:bg-red-600 text-white text-xs py-2 rounded"
>
  🗑 Delete Story
</button>

</div>


            </div>
          </div>
        ))}

      </div>

      {/* ADD MODAL */}
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-lg p-6 space-y-4">
            <h3 className="text-lg font-semibold">Add Happy Story</h3>

            <input name="title" placeholder="Title" onChange={handleChange} className="w-full border p-2 rounded" />
            <input name="coupleName" placeholder="Couple Name" onChange={handleChange} className="w-full border p-2 rounded" />
            <textarea name="description" placeholder="Story" onChange={handleChange} className="w-full border p-2 rounded" />
            <input name="location" placeholder="Location" onChange={handleChange} className="w-full border p-2 rounded" />

            <input type="file" multiple onChange={handleImages} />

            <div className="grid grid-cols-3 gap-2">
              {form.previews.map((img, i) => (
                <img key={i} src={img} className="h-20 w-full object-cover rounded" />
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={handleSubmit} className="flex-1 bg-pink-500 text-white py-2 rounded">
                Save
              </button>
              <button onClick={() => setOpen(false)} className="flex-1 bg-gray-200 py-2 rounded">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
{viewStory && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">

    {/* MODAL */}
    <div className="bg-white w-full max-w-3xl rounded-2xl shadow-xl flex flex-col overflow-hidden">

      {/* HEADER */}
      <div className="flex items-center justify-between px-5 py-3 border-b bg-white">

        <button
          onClick={() => setViewStory(null)}
          className="text-sm text-gray-600 hover:text-black"
        >
          ← Back
        </button>

        <h3 className="font-semibold text-gray-800">
          Story Preview
        </h3>

        <div />
      </div>

      {/* IMAGE */}
      <div className="w-full h-52 md:h-60 flex-shrink-0">
        <img
          src={viewStory.images?.[0]?.url}
          className="w-full h-full object-cover"
        />
      </div>

      {/* CONTENT (SCROLLABLE AREA ONLY) */}
      <div className="p-5 overflow-y-auto max-h-[60vh] space-y-3">

        <h3 className="text-lg font-semibold">
          {viewStory.title}
        </h3>

        <p className="text-sm text-gray-500">
          {viewStory.coupleName} • {viewStory.location}
        </p>

        <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">
          {viewStory.description}
        </p>

      </div>

    </div>

  </div>
)}

{deleteId && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

    <div className="bg-white rounded-xl shadow-xl px-6 py-5 w-fit min-w-[280px] max-w-[90%] text-center space-y-4">

      {/* ICON */}
      <div className="text-2xl">⚠️</div>

      {/* TEXT */}
      <div>
        <h3 className="text-base font-semibold text-gray-800">
          Delete Story?
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          This action cannot be undone.
        </p>
      </div>

      {/* BUTTONS */}
      <div className="flex justify-center gap-3 pt-2">

        <button
          onClick={confirmDelete}
          className="px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white text-sm rounded-md"
        >
          Delete
        </button>

        <button
          onClick={() => setDeleteId(null)}
          className="px-4 py-1.5 bg-gray-200 hover:bg-gray-300 text-sm rounded-md"
        >
          Cancel
        </button>

      </div>

    </div>

  </div>
)}

    </div>
  );
};

export default AdminHappyStories;