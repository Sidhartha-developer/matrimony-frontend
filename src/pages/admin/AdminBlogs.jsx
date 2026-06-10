import { useEffect, useState } from "react";
import API from "../../api/axios";

const AdminBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [tab, setTab] = useState("draft");
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState(null);
  const [deleteId, setDeleteId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    content: "",
    excerpt: "",
    tags: "",
    status: "draft",
    publishAt: "",
    image: null,
    previewImg: "",
  });

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    const res = await API.get("/blogs/admin/all");
    setBlogs(res.data.blogs || []);
  };

  // 🔥 REAL STATUS (FIXED POSITION)
  const getRealStatus = (blog) => {
    if (blog.status === "scheduled" && blog.publishAt) {
      const now = new Date();
      const publishDate = new Date(blog.publishAt);

      if (publishDate <= now) return "published";
    }
    return blog.status;
  };

  // FILTER
  const filtered = blogs.filter((b) => getRealStatus(b) === tab);

  // COUNTS
  const counts = {
    draft: blogs.filter((b) => getRealStatus(b) === "draft").length,
    scheduled: blogs.filter((b) => getRealStatus(b) === "scheduled").length,
    published: blogs.filter((b) => getRealStatus(b) === "published").length,
  };

  // INPUT
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // IMAGE
  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setForm({
      ...form,
      image: file,
      previewImg: URL.createObjectURL(file),
    });
  };

  // SUBMIT
  const submitBlog = async () => {
    const data = new FormData();

    Object.keys(form).forEach((key) => {
      if (form[key]) data.append(key, form[key]);
    });

    try {
      if (editing) {
        await API.put(`/blogs/admin/${editing._id}`, data);
      } else {
        await API.post("/blogs/admin", data);
      }

      setOpenForm(false);
      setEditing(null);
      resetForm();
      fetchBlogs();
    } catch (err) {
      console.log(err);
    }
  };

  const resetForm = () => {
    setForm({
      title: "",
      content: "",
      excerpt: "",
      tags: "",
      status: "draft",
      publishAt: "",
      image: null,
      previewImg: "",
    });
  };

  // EDIT
  const handleEdit = (b) => {
    setEditing(b);
    setForm({
      ...b,
      tags: b.tags?.join(", "),
      previewImg: b.image?.url,
    });
    setOpenForm(true);
  };

  // DELETE
  const confirmDelete = async () => {
    await API.delete(`/blogs/admin/${deleteId}`);
    setDeleteId(null);
    fetchBlogs();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Blogs 📝</h2>

        <button
          onClick={() => {
            resetForm();
            setEditing(null);
            setOpenForm(true);
          }}
          className="bg-pink-500 text-white px-4 py-2 rounded-lg"
        >
          + Add Blog
        </button>
      </div>

      {/* TABS */}
      <div className="flex gap-3">
        {["draft", "scheduled", "published"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-full text-sm flex items-center gap-2 ${
              tab === t
                ? "bg-pink-500 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {t.toUpperCase()}

            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                tab === t
                  ? "bg-white text-pink-500"
                  : "bg-gray-300 text-gray-700"
              }`}
            >
              {counts[t]}
            </span>
          </button>
        ))}
      </div>

      {/* EMPTY */}
      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          No {tab} blogs
        </div>
      )}

      {/* GRID */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((b) => (
          <div key={b._id} className="bg-white rounded-xl shadow">

            <img
              src={b.image?.url}
              className="h-44 w-full object-cover rounded-t-xl"
            />

            <div className="p-4 space-y-2">

              <h3 className="font-semibold">{b.title}</h3>

              <p className="text-sm text-gray-500 line-clamp-2">
                {b.excerpt}
              </p>

              <div className="flex gap-2 mt-3">

                <button
                  onClick={() => setPreview(b)}
                  className="flex-1 bg-gray-200 text-xs py-1 rounded"
                >
                  Preview
                </button>

                <button
                  onClick={() => handleEdit(b)}
                  className="flex-1 bg-blue-500 text-white text-xs py-1 rounded"
                >
                  Edit
                </button>

                <button
                  onClick={() => setDeleteId(b._id)}
                  className="flex-1 bg-red-500 text-white text-xs py-1 rounded"
                >
                  Delete
                </button>

              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ADD / EDIT MODAL */}
      {openForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

          <div className="bg-white rounded-xl w-full max-w-xl p-6 space-y-3 max-h-[90vh] overflow-y-auto">

            <h3 className="font-semibold text-lg">
              {editing ? "Edit Blog" : "Add Blog"}
            </h3>

            <input
              name="title"
              placeholder="Title"
              value={form.title}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />

            <textarea
              name="content"
              placeholder="Content"
              value={form.content}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />

            <textarea
              name="excerpt"
              placeholder="Excerpt"
              value={form.excerpt}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />

            <input
              name="tags"
              placeholder="tags (comma separated)"
              value={form.tags}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            />

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border p-2 rounded"
            >
              <option value="draft">Draft</option>
              <option value="published">Publish Now</option>
              <option value="scheduled">Schedule</option>
            </select>

            {form.status === "scheduled" && (
              <input
                type="datetime-local"
                name="publishAt"
                onChange={handleChange}
                className="w-full border p-2 rounded"
              />
            )}

            <input type="file" onChange={handleImage} />

            {form.previewImg && (
              <img src={form.previewImg} className="h-32 object-cover rounded" />
            )}

            <div className="flex gap-2">
              <button
                onClick={submitBlog}
                className="flex-1 bg-pink-500 text-white py-2 rounded"
              >
                Save
              </button>

              <button
                onClick={() => setOpenForm(false)}
                className="flex-1 bg-gray-200 py-2 rounded"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {preview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

          <div className="bg-white max-w-2xl w-full rounded-xl overflow-hidden">

            <img
              src={preview.image?.url}
              className="w-full max-h-[300px] object-contain bg-black"
            />

            <div className="p-5 space-y-3 max-h-[60vh] overflow-y-auto">
              <h3 className="text-lg font-semibold">{preview.title}</h3>
              <p className="text-gray-500 text-sm">{preview.excerpt}</p>
              <p className="text-gray-700 text-sm">{preview.content}</p>
            </div>

            <button
              onClick={() => setPreview(null)}
              className="w-full bg-gray-800 text-white py-2"
            >
              Close
            </button>

          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

          <div className="bg-white rounded-xl p-5 w-[320px] space-y-3">

            <h3 className="font-semibold text-gray-800">
              Delete Blog?
            </h3>

            <p className="text-sm text-gray-500">
              This cannot be undone
            </p>

            <div className="flex gap-2">
              <button
                onClick={confirmDelete}
                className="flex-1 bg-red-500 text-white py-2 rounded"
              >
                Delete
              </button>

              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 bg-gray-200 py-2 rounded"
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

export default AdminBlogs;