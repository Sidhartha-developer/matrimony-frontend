import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#ec4899", "#6366f1", "#22c55e", "#f59e0b"];

const emptyDashboard = {
  totalUsers: 0,
  activeUsers: 0,
  premiumUsers: 0,
  freeUsers: 0,
  pendingApproval: 0,
  newUsersThisMonth: 0,
  newUsersThisWeek: 0,
  activePackages: 0,
  paidPayments: 0,
  totalRevenue: 0,
  genderDistribution: {},
  planDistribution: { free: 0, premium: 0 },
  userGrowth: [],
  recentUsers: [],
};

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [dashboard, setDashboard] = useState(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/admin/dashboard");
      setDashboard({ ...emptyDashboard, ...(res.data.data || {}) });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/admin/login");
  };

  const genderStats = Object.entries(dashboard.genderDistribution || {}).map(
    ([name, value]) => ({
      name: toTitle(name),
      value,
    })
  );

  const planStats = [
    { name: "Free", value: dashboard.planDistribution?.free || 0 },
    { name: "Premium", value: dashboard.planDistribution?.premium || 0 },
  ];

  return (
    <div className="p-6 space-y-6 bg-[#F5F7FA] min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 text-sm">
            Welcome back, {user?.name || "Admin"}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded-lg"
        >
          Logout
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl flex justify-between items-center">
          <span>{error}</span>
          <button onClick={fetchDashboard} className="text-sm underline">
            Retry
          </button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Total Users" value={dashboard.totalUsers} loading={loading} />
        <StatCard title="Active Users" value={dashboard.activeUsers} loading={loading} />
        <StatCard title="Premium Users" value={dashboard.premiumUsers} loading={loading} />
        <StatCard title="Free Users" value={dashboard.freeUsers} loading={loading} />
        <StatCard title="Pending Approval" value={dashboard.pendingApproval} loading={loading} />
        <StatCard title="New This Month" value={dashboard.newUsersThisMonth} loading={loading} />
        <StatCard title="Paid Payments" value={dashboard.paidPayments} loading={loading} />
        <StatCard
          title="Revenue"
          value={`₹${Number(dashboard.totalRevenue || 0).toLocaleString("en-IN")}`}
          loading={loading}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <ChartCard title="User Growth">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={dashboard.userGrowth || []}>
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <CartesianGrid stroke="#eee" />
              <Line type="monotone" dataKey="users" stroke="#ec4899" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Gender Distribution">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={genderStats} dataKey="value" outerRadius={90} label>
                {genderStats.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Plan Distribution">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={planStats}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-lg font-medium">Recent Users</h2>
          <button
            onClick={() => navigate("/admin/members")}
            className="text-sm text-pink-600 hover:underline"
          >
            View all
          </button>
        </div>

        {loading ? (
          <p className="p-6">Loading...</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-4 text-left">Name</th>
                <th className="text-left">Email</th>
                <th className="text-left">Plan</th>
                <th className="text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {(dashboard.recentUsers || []).map((u) => (
                <tr key={u._id} className="border-t">
                  <td className="p-4">{u.name || "-"}</td>
                  <td>{u.email || "-"}</td>
                  <td>{u.isPremium ? "Premium" : "Free"}</td>
                  <td>
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        u.isActive
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {u.isActive ? "Active" : "Blocked"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, loading }) => (
  <div className="bg-white p-4 rounded-xl shadow">
    <p className="text-gray-500 text-sm">{title}</p>
    <h2 className="text-2xl font-semibold">{loading ? "..." : value}</h2>
  </div>
);

const ChartCard = ({ title, children }) => (
  <div className="bg-white p-4 rounded-xl shadow">
    <h3 className="mb-3 font-medium">{title}</h3>
    {children}
  </div>
);

const toTitle = (value) => {
  if (!value || value === "unknown") return "Unknown";
  return value.charAt(0).toUpperCase() + value.slice(1);
};

export default AdminDashboard;
