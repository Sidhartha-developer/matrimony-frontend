import { useEffect, useState } from "react";
import API from "../../api/axios";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { setUser } from "../../features/auth/authSlice";

const labels = {
  interests_per_day: "Interests",
  contact_limit: "Contacts",
  profile_views_per_day: "Profile views",
  shortlist_limit: "Shortlists",
  photo_upload_limit: "Photos",
  contact_access: "Contact access",
  image_access: "Image access",
  highlight: "Profile highlight",
  priority: "Priority listing",
  verified_badge: "Verified badge",
  top_search: "Top search",
  personal_assistance: "Personal assistance",
  video_profile: "Video profile",
};

const Plans = () => {
  const dispatch = useDispatch();

  const [plans, setPlans] = useState([]);
  const [myPayment, setMyPayment] = useState(null);
  const [activePlan, setActivePlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [payingId, setPayingId] = useState(null);
  const [activeTab, setActiveTab] = useState("my");
  const [selectedPayment, setSelectedPayment] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [plansRes, paymentRes, planRes] = await Promise.all([
        API.get("/packages"),
        API.get("/payments/my-payments"),
        API.get("/payments/my-plan"),
      ]);

      const sorted = (plansRes.data.packages || []).sort(
        (a, b) => Number(a.price) - Number(b.price)
      );

      setPlans(sorted);
      setActivePlan(planRes.data || null);

      const latestPayment = paymentRes.data.payments
        ?.filter((payment) => payment.status === "paid")
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];

      setMyPayment(latestPayment || null);
    } catch {
      toast.error("Failed to load plans");
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async (planId) => {
    try {
      setPayingId(planId);

      const { data } = await API.post("/payments/create-order", {
        packageId: planId,
      });

      if (!data.order) {
        toast.success(data.message || "Plan activated");
        await refreshUserPlan();
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        order_id: data.order.id,
        name: "Royals Matrimony",
        description: "Upgrade Membership",
        prefill: data.prefill,
        handler: async function (response) {
          await API.post("/payments/verify", response);
          await refreshUserPlan();
          toast.success("Payment successful");
        },
      };

      new window.Razorpay(options).open();
    } catch {
      toast.error("Payment failed");
    } finally {
      setPayingId(null);
    }
  };

  const refreshUserPlan = async () => {
    await fetchData();
    const res = await API.get("/users/profile");
    dispatch(setUser(res.data.user));
  };

  const currentPlan = activePlan?.plan;

  const getPlanState = (plan) => {
    if (!activePlan?.isPremium || !currentPlan) return "buy";
    if (plan._id === currentPlan._id) return "current";
    if (Number(plan.price) < Number(currentPlan.price)) return "lower";
    return "upgrade";
  };

  const getPlanButtonText = (state, price) => {
    if (state === "current") return "Active Plan";
    if (state === "upgrade") return "Upgrade";
    if (state === "buy") return Number(price) === 0 ? "Activate Free Plan" : "Buy Plan";
    return "Not Available";
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Plans</h1>

      <div className="flex gap-4">
        {["my", "all"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg ${
              activeTab === tab ? "bg-pink-500 text-white" : "bg-gray-200"
            }`}
          >
            {tab === "my" ? "My Plan" : "All Plans"}
          </button>
        ))}
      </div>

      {loading && <p>Loading...</p>}

      {!loading && activeTab === "my" && (
        <div className="bg-white p-6 rounded-xl shadow border space-y-4">
          <h2 className="text-lg font-semibold">
            {currentPlan ? `${currentPlan.name} Plan` : "No Active Plan"}
          </h2>

          {currentPlan ? (
            <div className="p-4 border border-green-500 bg-green-50 rounded-lg">
              <p className="font-semibold text-green-700">Active Plan</p>
              <p className="text-sm">
                Expires on {new Date(activePlan.expiresAt).toLocaleDateString()}
              </p>

              {activePlan.daysRemaining <= 5 && (
                <p className="text-red-500 text-sm">
                  Expiring in {activePlan.daysRemaining} days
                </p>
              )}
            </div>
          ) : (
            <div className="p-4 bg-gray-100 rounded">
              Choose a package to unlock more features.
            </div>
          )}

          {currentPlan && <PlanFeatures plan={currentPlan} />}

          {myPayment && (
            <button
              onClick={() => setSelectedPayment(myPayment)}
              className="text-sm underline text-pink-500"
            >
              View Payment Details
            </button>
          )}
        </div>
      )}

      {!loading && activeTab === "all" && (
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const state = getPlanState(plan);

            return (
              <div
                key={plan._id}
                className={`p-6 rounded-xl shadow-md border transition ${
                  state === "current" ? "border-green-500 scale-105" : "bg-white"
                }`}
              >
                {state === "current" && (
                  <span className="text-xs bg-green-500 text-white px-2 py-1 rounded">
                    Active Plan
                  </span>
                )}

                <h2 className="text-lg font-semibold mt-2">{plan.name}</h2>

                <p className="text-2xl font-bold text-pink-500">
                  Rs. {plan.price}
                </p>
                <p className="text-xs text-gray-500">{plan.duration} days</p>

                <PlanFeatures plan={plan} />

                <button
                  onClick={() => handleBuy(plan._id)}
                  disabled={
                    (state !== "upgrade" && state !== "buy") ||
                    payingId === plan._id
                  }
                  className={`w-full mt-4 py-2 rounded-lg text-white ${
                    state === "current"
                      ? "bg-green-500"
                      : state === "upgrade" || state === "buy"
                      ? "bg-pink-500 hover:bg-pink-600"
                      : "bg-gray-400"
                  }`}
                >
                  {payingId === plan._id
                    ? "Processing..."
                    : getPlanButtonText(state, plan.price)}
                </button>

                {state === "lower" && (
                  <p className="text-xs text-gray-400 mt-2 text-center">
                    Already on a higher plan
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Payment Details</h2>

            <div className="space-y-2 text-sm">
              <p>
                <b>Plan:</b> {selectedPayment.packageId?.name}
              </p>
              <p>
                <b>Amount:</b> Rs. {selectedPayment.amount / 100}
              </p>
              <p>
                <b>Status:</b> {selectedPayment.status}
              </p>
              <p>
                <b>Payment ID:</b> {selectedPayment.razorpayPaymentId}
              </p>
              <p>
                <b>Order ID:</b> {selectedPayment.razorpayOrderId}
              </p>
              <p>
                <b>Purchased:</b>{" "}
                {new Date(selectedPayment.paidAt).toLocaleString()}
              </p>
              <p>
                <b>Expires:</b>{" "}
                {new Date(selectedPayment.expiresAt).toLocaleDateString()}
              </p>
            </div>

            <button
              onClick={() => setSelectedPayment(null)}
              className="mt-4 w-full bg-gray-200 py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const PlanFeatures = ({ plan }) => {
  const limits = plan.features?.limits || {};
  const access = plan.features?.access || {};
  const boosts = plan.features?.boosts || {};

  return (
    <ul className="text-sm mt-3 space-y-1">
      {Object.entries(limits).map(([key, value]) => (
        <li key={key}>
          {labels[key] || labelFor(key)}: {formatLimit(value)}
        </li>
      ))}

      {Object.entries(access).map(([key, value]) => (
        <li key={key}>
          {value ? "Yes" : "Locked"} - {labels[key] || labelFor(key)}
        </li>
      ))}

      {Object.entries(boosts).map(([key, value]) => (
        <li key={key}>
          {value ? "Yes" : "Locked"} - {labels[key] || labelFor(key)}
        </li>
      ))}
    </ul>
  );
};

const formatLimit = (value) => {
  if (value === 0) return "Unlimited";
  if (value === -1) return "Locked";
  return value;
};

const labelFor = (key) => key.replaceAll("_", " ");

export default Plans;
