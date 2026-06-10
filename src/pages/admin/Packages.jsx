import { useEffect, useState } from "react";
import API from "../../api/axios";
import toast from "react-hot-toast";

const defaultForm = {
  name: "",
  price: "",
  duration: "",
  limits: {
    interests_per_day: 0,
    contact_limit: -1,
    profile_views_per_day: 0,
    shortlist_limit: 0,
    photo_upload_limit: 0,
  },
  access: {
    image_access: false,
    contact_access: false,
  },
  boosts: {
    highlight: false,
    priority: false,
    verified_badge: false,
    top_search: false,
    personal_assistance: false,
    video_profile: false,
  },
};

const limitHelp = {
  interests_per_day: "Daily interest limit",
  contact_limit: "Total contact views allowed",
  profile_views_per_day: "Daily profile views",
  shortlist_limit: "Total shortlist profiles",
  photo_upload_limit: "Max photos allowed",
};

const labelFor = (key) => key.replaceAll("_", " ");

const cloneDefaultForm = () => ({
  ...defaultForm,
  limits: { ...defaultForm.limits },
  access: { ...defaultForm.access },
  boosts: { ...defaultForm.boosts },
});

const mergeFeatures = (features = {}) => ({
  limits: { ...defaultForm.limits, ...(features.limits || {}) },
  access: { ...defaultForm.access, ...(features.access || {}) },
  boosts: { ...defaultForm.boosts, ...(features.boosts || {}) },
});

const formatLimit = (value) => {
  if (value === 0) return "Unlimited";
  if (value === -1) return "Locked";
  return value;
};

const Packages = () => {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModal, setViewModal] = useState(null);
  const [editData, setEditData] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState(cloneDefaultForm);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const res = await API.get("/packages/admin/all");
      const sorted = (res.data.packages || []).sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
      setPackages(sorted);
    } catch {
      toast.error("Failed to load packages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const handleToggle = async (id) => {
    try {
      await API.patch(`/packages/admin/${id}/toggle-status`);
      fetchPackages();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/admin/packages/${deleteId}`);
      toast.success("Deleted");
      setDeleteId(null);
      fetchPackages();
    } catch {
      toast.error("Failed to delete package");
    }
  };

  const openModal = (pkg = null) => {
    setEditData(pkg);

    if (pkg) {
      setForm({
        name: pkg.name,
        price: pkg.price,
        duration: pkg.duration,
        ...mergeFeatures(pkg.features),
      });
    } else {
      setForm(cloneDefaultForm());
    }

    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      duration: Number(form.duration),
      features: {
        limits: form.limits,
        access: form.access,
        boosts: form.boosts,
      },
    };

    try {
      if (editData) {
        await API.put(`/admin/packages/${editData._id}`, payload);
        toast.success("Updated");
      } else {
        await API.post("/admin/packages", payload);
        toast.success("Created");
      }

      setModalOpen(false);
      fetchPackages();
    } catch (error) {
      toast.error(error.response?.data?.message || "Error saving package");
    }
  };

  return (
    <div>
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-semibold">Packages</h1>

        <button
          onClick={() => openModal()}
          className="bg-pink-500 text-white px-4 py-2 rounded"
        >
          + Add Package
        </button>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        {loading ? (
          <p className="p-6">Loading...</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-center">Price</th>
                <th className="p-4 text-center">Duration</th>
                <th className="p-4 text-center">Features</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {packages.map((pkg) => (
                <tr key={pkg._id} className="border-t">
                  <td className="p-4 font-medium">{pkg.name}</td>
                  <td className="p-4 text-center">Rs. {pkg.price}</td>
                  <td className="p-4 text-center">{pkg.duration} days</td>

                  <td className="p-4 text-center">
                    <button
                      onClick={() => setViewModal(pkg)}
                      className="text-blue-500 underline text-xs"
                    >
                      View
                    </button>
                  </td>

                  <td className="p-4 text-center">
                    <div
                      onClick={() => handleToggle(pkg._id)}
                      className={`w-10 h-5 flex items-center rounded-full cursor-pointer ${
                        pkg.isActive ? "bg-green-500" : "bg-gray-400"
                      }`}
                    >
                      <div
                        className={`h-4 w-4 bg-white rounded-full transform ${
                          pkg.isActive ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </div>
                  </td>

                  <td className="p-4 text-center space-x-2">
                    <button
                      onClick={() => openModal(pkg)}
                      className="bg-blue-500 text-white px-2 py-1 rounded text-xs"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => setDeleteId(pkg._id)}
                      className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {viewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="relative bg-white rounded-xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setViewModal(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-black text-lg"
            >
              x
            </button>

            <h2 className="font-semibold text-lg mb-4">
              {viewModal.name} Features
            </h2>

            <FeatureList
              title="Limits"
              items={viewModal.features?.limits || {}}
              formatter={formatLimit}
            />
            <FeatureList
              title="Access"
              items={viewModal.features?.access || {}}
              formatter={(value) => (value ? "Yes" : "No")}
            />
            <FeatureList
              title="Boosts"
              items={viewModal.features?.boosts || {}}
              formatter={(value) => (value ? "Yes" : "No")}
            />
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-xl w-full max-w-lg text-center">
            <p className="mb-4">Delete this package?</p>

            <div className="flex justify-center gap-3">
              <button onClick={() => setDeleteId(null)}>Cancel</button>
              <button
                onClick={handleDelete}
                className="bg-red-500 text-white px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="relative bg-white rounded-xl w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-xl"
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-black text-lg"
            >
              x
            </button>

            <h2 className="text-lg font-semibold">
              {editData ? "Edit Package" : "Add Package"}
            </h2>

            <div className="space-y-3">
              <input
                placeholder="Package Name (e.g. Silver)"
                className="w-full border p-2 rounded"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <input
                placeholder="Price (Rs.)"
                type="number"
                className="w-full border p-2 rounded"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />

              <input
                placeholder="Duration (days)"
                type="number"
                className="w-full border p-2 rounded"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
              />
            </div>

            <div>
              <h3 className="font-semibold text-sm mb-2">Limits</h3>
              <div className="grid grid-cols-2 gap-3">
                {Object.keys(form.limits).map((key) => (
                  <div key={key} className="space-y-1">
                    <label className="text-xs text-gray-500 capitalize">
                      {labelFor(key)}
                    </label>

                    <input
                      type="number"
                      className="w-full border p-2 rounded"
                      placeholder="Enter value"
                      value={form.limits[key] ?? ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          limits: {
                            ...form.limits,
                            [key]:
                              e.target.value === ""
                                ? ""
                                : Number(e.target.value),
                          },
                        })
                      }
                    />

                    <p className="text-[11px] text-gray-400">
                      {limitHelp[key]}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-xs text-gray-400 mt-2">
                Leave empty = default | 0 = Unlimited | -1 = Locked
              </p>
            </div>

            <CheckboxGroup
              title="Access"
              values={form.access}
              onChange={(key, checked) =>
                setForm({
                  ...form,
                  access: { ...form.access, [key]: checked },
                })
              }
            />

            <CheckboxGroup
              title="Boosts"
              values={form.boosts}
              onChange={(key, checked) =>
                setForm({
                  ...form,
                  boosts: { ...form.boosts, [key]: checked },
                })
              }
            />

            <button className="w-full bg-pink-500 text-white py-2 rounded-lg hover:bg-pink-600 transition">
              Save Package
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

const FeatureList = ({ title, items, formatter }) => (
  <div className="mb-4">
    <h3 className="font-medium text-sm text-gray-600 mb-2">{title}</h3>
    <div className="space-y-1 text-sm">
      {Object.entries(items).map(([key, value]) => (
        <p key={key}>
          {labelFor(key)}: <span className="font-medium">{formatter(value)}</span>
        </p>
      ))}
    </div>
  </div>
);

const CheckboxGroup = ({ title, values, onChange }) => (
  <div>
    <h3 className="font-semibold text-sm mb-2">{title}</h3>
    <div className="grid grid-cols-2 gap-2 text-sm">
      {Object.keys(values).map((key) => (
        <label
          key={key}
          className="flex items-center gap-2 border p-2 rounded cursor-pointer hover:bg-gray-50"
        >
          <input
            type="checkbox"
            checked={values[key]}
            onChange={(e) => onChange(key, e.target.checked)}
          />
          {labelFor(key)}
        </label>
      ))}
    </div>
  </div>
);

export default Packages;
