import { useEffect, useState } from "react";
import API from "../../api/axios";
import toast from "react-hot-toast";

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await API.get("/payments/admin/all");
      setPayments(res.data.payments || []);
    } catch (err) {
      console.log(err);
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">

      <h1 className="text-2xl font-semibold">
        Payments
      </h1>

      {loading ? (
        <p>Loading...</p>
      ) : payments.length === 0 ? (
        <p>No payments found</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow border">
          <table className="w-full text-sm">

            <thead className="bg-gray-100 text-left">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Plan</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                <th className="p-3">Date</th>
                <th className="p-3">Expiry</th>
              </tr>
            </thead>

            <tbody>
              {payments.map((p) => (
                <tr key={p._id} className="border-t">

                  <td className="p-3">
                    <div className="font-medium">
                      {p.userId?.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {p.userId?.email}
                    </div>
                  </td>

                  <td className="p-3">
                    {p.packageId?.name}
                  </td>

                  <td className="p-3">
                    ₹{p.amount / 100}
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        p.status === "paid"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>

                  <td className="p-3">
                    {new Date(p.createdAt).toLocaleDateString()}
                  </td>

                  <td className="p-3">
                    {p.expiresAt
                      ? new Date(p.expiresAt).toLocaleDateString()
                      : "-"}
                  </td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>
      )}
    </div>
  );
};

export default Payments;