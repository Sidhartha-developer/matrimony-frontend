import { useEffect, useState } from "react";
import API from "../../api/axios";
import toast from "react-hot-toast";

// 🔥 DEBOUNCE
const useDebounce = (value, delay) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value]);
  return debounced;
};

// ✅ FIXED TABS
const tabs = [
  { label: "All", value: "" },
  { label: "Approved", value: "approved" },
  { label: "Pending", value: "pending" },
  { label: "Blocked", value: "blocked" },
];

const Members = () => {
  const [activeTab, setActiveTab] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedUser, setSelectedUser] = useState(null);

  // ✅ FILTERS
  const [filters, setFilters] = useState({
    membership: "",
    gender: "",
    isActive: "",
  });

  // ✅ SORT
  const [sort, setSort] = useState("");

  // 🔥 FETCH USERS
  const fetchUsers = async () => {
    try {
      setLoading(true);

      let query = `/admin/users?page=${page}&limit=10`;

      if (activeTab) query += `&status=${activeTab}`;
      if (debouncedSearch) query += `&search=${debouncedSearch}`;

      // filters
      if (filters.membership === "premium") query += `&isPremium=true`;
      if (filters.membership === "free") query += `&isPremium=false`;

      if (filters.gender) query += `&gender=${filters.gender}`;
      if (filters.isActive !== "") query += `&isActive=${filters.isActive}`;

      // sorting
      if (sort === "name_asc") query += `&sort=name`;
      if (sort === "name_desc") query += `&sort=-name`;
      if (sort === "newest") query += `&sort=-createdAt`;
      if (sort === "oldest") query += `&sort=createdAt`;

      const res = await API.get(query);

      setUsers(res.data.users || []);
      setTotalPages(res.data.meta?.totalPages || 1);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [activeTab, debouncedSearch, page, filters, sort]);

  useEffect(() => {
    setPage(1);
  }, [activeTab, debouncedSearch, filters, sort]);

  // 🔥 ACTIONS
  const handleApprove = async (id) => {
    await API.patch(`/admin/users/${id}/approve`);
    toast.success("Approved");
    fetchUsers();
  };

  const handleToggleActive = async (id) => {
    await API.patch(`/admin/users/${id}/toggle-status`);
    toast.success("Updated");
    fetchUsers();
  };

  return (
    <div>

      {/* 🔝 HEADER */}
      <div className="flex flex-col md:flex-row md:justify-between gap-3 mb-6">
        <h1 className="text-2xl font-semibold">Members</h1>

        <input
          type="text"
          placeholder="Search users..."
          className="px-4 py-2 border rounded-lg text-sm w-full md:w-64"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* 🔥 FILTER BAR */}
      <div className="flex flex-wrap gap-3 mb-6">

        <select
          className="px-3 py-2 border rounded-lg text-sm"
          value={filters.membership}
          onChange={(e) =>
            setFilters({ ...filters, membership: e.target.value })
          }
        >
          <option value="">All Membership</option>
          <option value="free">Free</option>
          <option value="premium">Premium</option>
        </select>

        <select
          className="px-3 py-2 border rounded-lg text-sm"
          value={filters.gender}
          onChange={(e) =>
            setFilters({ ...filters, gender: e.target.value })
          }
        >
          <option value="">All Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>

        <select
          className="px-3 py-2 border rounded-lg text-sm"
          value={filters.isActive}
          onChange={(e) =>
            setFilters({ ...filters, isActive: e.target.value })
          }
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Blocked</option>
        </select>

        {/* SORT */}
        <select
          className="px-3 py-2 border rounded-lg text-sm"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="">Sort</option>
          <option value="name_asc">Name A-Z</option>
          <option value="name_desc">Name Z-A</option>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>

        <button
          onClick={() =>
            setFilters({ membership: "", gender: "", isActive: "" })
          }
          className="px-4 py-2 bg-gray-200 rounded-lg text-sm"
        >
          Clear
        </button>
      </div>

      {/* 🧠 TABS */}
      {loading && <p className="text-sm text-gray-500 mb-3">Loading users...</p>}

      <div className="flex gap-2 flex-wrap mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`px-4 py-2 rounded-lg text-sm ${
              activeTab === tab.value
                ? "bg-pink-500 text-white"
                : "bg-white border"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 📱 MOBILE CARDS */}
{/* 📱 MOBILE CARDS (WITH ACTIONS) */}
<div className="md:hidden space-y-3">
  {users.map((user) => (
    <div
      key={user._id}
      className="p-4 border rounded-lg bg-white space-y-2"
    >
      <div onClick={() => setSelectedUser(user)} className="cursor-pointer">
        <p className="font-medium">{user.name}</p>
        <p className="text-sm text-gray-500">{user.email}</p>

        <p className="text-xs">
          Status: {user.isApproved ? "Approved" : "Pending"}
        </p>

        <p className="text-xs">
          Plan: {user.isPremium ? "Premium" : "Free"}
        </p>
      </div>

      {/* 🔥 ACTIONS */}
      <div className="flex gap-2 pt-2">

        {!user.isApproved && (
          <button
            onClick={() => handleApprove(user._id)}
            className="flex-1 bg-green-500 text-white py-1 rounded text-xs"
          >
            Approve
          </button>
        )}

        <button
          onClick={() => handleToggleActive(user._id)}
          className={`flex-1 py-1 rounded text-xs text-white ${
            user.isActive
              ? "bg-red-400"
              : "bg-blue-500"
          }`}
        >
          {user.isActive ? "Block" : "Unblock"}
        </button>

      </div>
    </div>
  ))}
</div>

      {/* 💻 TABLE (DESKTOP ONLY) */}
      <div className="hidden md:block bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-left">Plan</th>
              <th className="p-4 text-left">Actions</th>
            </tr>
          </thead>

          <tbody>
            {users.map((user) => (
              <tr key={user._id} className="border-t hover:bg-gray-50">
                <td className="p-4">{user.name}</td>
                <td>{user.email}</td>

                <td>
                  {user.isApproved ? "Approved" : "Pending"}
                </td>

                <td>
                  {user.isPremium ? "Premium" : "Free"}
                </td>

                <td className="space-x-2">
                  {!user.isApproved && (
                    <button
                      onClick={() => handleApprove(user._id)}
                      className="bg-green-500 text-white px-2 py-1 rounded"
                    >
                      Approve
                    </button>
                  )}

                  <button
                    onClick={() => handleToggleActive(user._id)}
                    className="bg-red-400 text-white px-2 py-1 rounded"
                  >
                    {user.isActive ? "Block" : "Unblock"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 📄 PAGINATION */}
      <div className="flex justify-between mt-6">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Prev
        </button>

        <span>{page} / {totalPages}</span>

        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>

      {/* 👤 MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-xl w-[90%] md:w-[400px]">
            <h2 className="text-xl">{selectedUser.name}</h2>
            <p>{selectedUser.email}</p>

            <button
              onClick={() => setSelectedUser(null)}
              className="mt-4 bg-pink-500 text-white px-4 py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Members;
