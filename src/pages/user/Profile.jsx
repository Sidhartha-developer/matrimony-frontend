import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import API from "../../api/axios";

const sectionsConfig = [
  {
    key: "basicInfo",
    title: "Basic Info",
    fields: [
      { key: "firstName", label: "First Name", type: "text" },
      { key: "lastName", label: "Last Name", type: "text" },
      {
        key: "gender",
        label: "Gender",
        type: "select",
        options: ["male", "female", "other"],
      },
      {
        key: "maritalStatus",
        label: "Marital Status",
        type: "select",
        options: ["single", "divorced", "widowed"],
      },
      { key: "dateOfBirth", label: "DOB", type: "date" },
    ],
  },
  {
    key: "religionInfo",
    title: "Religion",
    fields: [
      { key: "religion", label: "Religion", type: "text" },
      { key: "caste", label: "Caste", type: "text" },
    ],
  },
  {
    key: "professional",
    title: "Professional",
    fields: [
      { key: "profession", label: "Profession", type: "text" },
      { key: "education", label: "Education", type: "text" },
      { key: "annualIncome", label: "Income", type: "text" },
    ],
  },
  {
    key: "presentAddress",
    title: "Present Address",
    fields: [
      { key: "country", label: "Country", type: "text" },
      { key: "state", label: "State", type: "text" },
      { key: "city", label: "City", type: "text" },
    ],
  },
  {
    key: "permanentAddress",
    title: "Permanent Address",
    fields: [
      { key: "country", label: "Country", type: "text" },
      { key: "state", label: "State", type: "text" },
      { key: "city", label: "City", type: "text" },
    ],
  },
  {
    key: "lifestyle",
    title: "Lifestyle",
    fields: [
      {
        key: "diet",
        label: "Diet",
        type: "select",
        options: ["veg", "non-veg", "eggetarian"],
      },
      {
        key: "drink",
        label: "Drinking",
        type: "select",
        options: ["no", "occasionally", "yes"],
      },
      {
        key: "smoke",
        label: "Smoking",
        type: "select",
        options: ["no", "occasionally", "yes"],
      },
    ],
  },
  {
    key: "physical",
    title: "Physical",
    fields: [
      { key: "height", label: "Height", type: "text" },
      { key: "weight", label: "Weight", type: "number" },
      {
        key: "bodyType",
        label: "Body Type",
        type: "select",
        options: ["slim", "average", "athletic", "heavy"],
      },
    ],
  },
];

const Profile = () => {
  const [user, setUser] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [usageData, setUsageData] = useState(null);
  const [activeSection, setActiveSection] = useState(null);
  const [formData, setFormData] = useState({});
  const [selectedImages, setSelectedImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      const [profileRes, usageRes] = await Promise.all([
        API.get("/users/profile"),
        API.get("/users/usage"),
      ]);

      setUser(profileRes.data.user);
      setCompletion(profileRes.data.completion || null);
      setUsageData(usageRes.data);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const imageCount = user?.images?.length || 0;
  const photoLimit = usageData?.limits?.photo_upload_limit;
  const isPhotoLocked = photoLimit === undefined || photoLimit === -1;
  const isPhotoUnlimited = photoLimit === 0;
  const remainingPhotos = isPhotoUnlimited
    ? Infinity
    : Math.max((photoLimit || 0) - imageCount, 0);

  const localCompletion = useMemo(() => {
    if (!user) return { percentage: 0, total: 0, filled: 0, missing: [] };

    let total = 0;
    let filled = 0;
    const missing = [];

    sectionsConfig.forEach((section) => {
      section.fields.forEach((field) => {
        total += 1;
        const value = user?.[section.key]?.[field.key];

        if (hasValue(value)) {
          filled += 1;
        } else {
          missing.push(`${section.title}: ${field.label}`);
        }
      });
    });

    return {
      total,
      filled,
      missing,
      percentage: total === 0 ? 0 : Math.round((filled / total) * 100),
    };
  }, [user]);

  const profileCompletion = completion?.percentage ?? localCompletion.percentage;
  const missingFields = completion?.missing?.length
    ? completion.missing.map(formatMissingField)
    : localCompletion.missing;

  const openModal = (sectionKey) => {
    setActiveSection(sectionKey);
    setFormData(normalizeSectionForForm(user?.[sectionKey] || {}));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await API.put("/users/profile", {
        [activeSection]: formData,
      });

      setUser(res.data.user);
      setCompletion(res.data.completion || null);
      setActiveSection(null);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleImageSelect = (event) => {
    const files = Array.from(event.target.files || []);

    if (files.length === 0) {
      setSelectedImages([]);
      return;
    }

    if (isPhotoLocked) {
      toast.error("Upgrade your plan to upload photos");
      event.target.value = "";
      return;
    }

    if (!isPhotoUnlimited && files.length > remainingPhotos) {
      toast.error(`You can upload ${remainingPhotos} more photo(s).`);
      event.target.value = "";
      return;
    }

    setSelectedImages(files);
  };

  const handleUploadImages = async () => {
    if (selectedImages.length === 0) {
      toast.error("Select at least one image");
      return;
    }

    try {
      setUploading(true);
      const data = new FormData();
      selectedImages.forEach((file) => data.append("images", file));

      const res = await API.post("/users/images", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setUser((prev) => ({ ...prev, images: res.data.images || [] }));
      setUsageData((prev) => ({
        ...prev,
        usage: {
          ...(prev?.usage || {}),
          imageCount: res.data.images?.length || 0,
        },
      }));
      setSelectedImages([]);
      toast.success(res.data.message || "Images uploaded");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload images");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async (publicId) => {
    if (!publicId) return;

    try {
      const res = await API.delete(`/users/images/${encodeURIComponent(publicId)}`);
      setUser((prev) => ({ ...prev, images: res.data.images || [] }));
      setUsageData((prev) => ({
        ...prev,
        usage: {
          ...(prev?.usage || {}),
          imageCount: res.data.images?.length || 0,
        },
      }));
      toast.success("Image deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete image");
    }
  };

  if (loading) return <p>Loading profile...</p>;
  if (!user) return <p>Profile not found.</p>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-pink-500 to-red-400 text-white p-6 rounded-xl">
        <h2 className="text-xl font-semibold">Complete Your Profile</h2>
        <p className="text-sm opacity-80">More details = better matches</p>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <div className="flex justify-between mb-2">
          <span>Profile Completion</span>
          <span>{profileCompletion}%</span>
        </div>

        <div className="w-full bg-gray-200 h-3 rounded-full">
          <div
            className="bg-pink-500 h-3 rounded-full transition-all"
            style={{ width: `${profileCompletion}%` }}
          />
        </div>

        <p className="text-xs text-gray-500 mt-3">
          {localCompletion.filled} of {localCompletion.total} required fields completed.
        </p>

        {missingFields.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {missingFields.slice(0, 8).map((field) => (
              <span key={field} className="text-xs bg-pink-50 text-pink-600 px-2 py-1 rounded-full">
                {field}
              </span>
            ))}
            {missingFields.length > 8 && (
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
                +{missingFields.length - 8} more
              </span>
            )}
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-xl shadow border space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold">Profile Photos</h3>
            <p className="text-sm text-gray-500">
              {getPhotoLimitText(photoLimit, imageCount)}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              multiple
              disabled={isPhotoLocked || (!isPhotoUnlimited && remainingPhotos <= 0)}
              onChange={handleImageSelect}
              className="text-sm"
            />
            <button
              onClick={handleUploadImages}
              disabled={
                uploading ||
                selectedImages.length === 0 ||
                isPhotoLocked ||
                (!isPhotoUnlimited && remainingPhotos <= 0)
              }
              className="bg-pink-500 disabled:bg-gray-300 text-white px-4 py-2 rounded text-sm"
            >
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
        </div>

        {isPhotoLocked && (
          <p className="text-sm bg-yellow-50 text-yellow-700 p-3 rounded">
            Your current plan does not allow photo uploads. Upgrade to add photos.
          </p>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(user.images || []).map((image) => (
            <div key={image.publicId || image.url} className="relative group rounded-xl overflow-hidden border">
              <img src={image.url} alt="Profile" className="w-full h-36 object-cover" />
              {image.publicId && (
                <button
                  onClick={() => handleDeleteImage(image.publicId)}
                  className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded opacity-100 md:opacity-0 group-hover:opacity-100 transition"
                >
                  Delete
                </button>
              )}
            </div>
          ))}

          {imageCount === 0 && (
            <div className="col-span-full text-sm text-gray-400 border border-dashed rounded-xl p-8 text-center">
              No photos uploaded yet.
            </div>
          )}
        </div>
      </div>

      {sectionsConfig.map((section) => (
        <div key={section.key} className="bg-white p-6 rounded-xl shadow border">
          <div className="flex justify-between mb-4">
            <h3 className="font-semibold">{section.title}</h3>

            <button
              onClick={() => openModal(section.key)}
              className="bg-pink-500 text-white px-3 py-1 rounded text-xs"
            >
              {section.fields.some((field) => hasValue(user?.[section.key]?.[field.key]))
                ? "Edit"
                : "Add Details"}
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {section.fields.map((field) => (
              <div key={field.key} className="bg-gray-50 border p-3 rounded">
                <p className="text-xs text-gray-500">{field.label}</p>
                <p className="text-sm font-medium">
                  {formatDisplayValue(user?.[section.key]?.[field.key])}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}

      {activeSection && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setActiveSection(null)}
          />

          <div className="relative flex items-center justify-center min-h-screen p-4 overflow-y-auto">
            <div className="bg-white w-full max-w-lg p-6 rounded-xl">
              <h3 className="mb-4 font-semibold">
                Edit {sectionsConfig.find((section) => section.key === activeSection)?.title}
              </h3>

              <div className="grid md:grid-cols-2 gap-4">
                {sectionsConfig
                  .find((section) => section.key === activeSection)
                  .fields.map((field) => (
                    <div key={field.key}>
                      <label className="text-xs text-gray-500">{field.label}</label>

                      {field.type === "select" ? (
                        <select
                          value={formData[field.key] || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, [field.key]: e.target.value })
                          }
                          className="w-full p-2 border rounded bg-gray-50"
                        >
                          <option value="">Select</option>
                          {field.options.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type || "text"}
                          value={formData[field.key] || ""}
                          onChange={(e) =>
                            setFormData({ ...formData, [field.key]: e.target.value })
                          }
                          className="w-full p-2 border rounded bg-gray-50"
                        />
                      )}
                    </div>
                  ))}
              </div>

              <div className="flex justify-end mt-6 gap-3">
                <button onClick={() => setActiveSection(null)}>Cancel</button>

                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-pink-500 disabled:bg-gray-300 text-white px-4 py-2 rounded"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const hasValue = (value) => {
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined && String(value).trim() !== "";
};

const normalizeSectionForForm = (section) => {
  const normalized = { ...section };

  if (normalized.dateOfBirth) {
    normalized.dateOfBirth = String(normalized.dateOfBirth).slice(0, 10);
  }

  return normalized;
};

const formatDisplayValue = (value) => {
  if (!hasValue(value)) return "Not added";

  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }

  return String(value);
};

const formatMissingField = (path) => {
  const [sectionKey, fieldKey] = path.split(".");
  const section = sectionsConfig.find((item) => item.key === sectionKey);
  const field = section?.fields.find((item) => item.key === fieldKey);

  return `${section?.title || sectionKey}: ${field?.label || fieldKey}`;
};

const getPhotoLimitText = (limit, used) => {
  if (limit === undefined) return "Checking your photo upload allowance...";
  if (limit === -1) return "Photo uploads are locked on your current plan.";
  if (limit === 0) return `${used} uploaded. Your plan allows unlimited photos.`;

  return `${used} / ${limit} photos used. ${Math.max(limit - used, 0)} remaining.`;
};

export default Profile;
