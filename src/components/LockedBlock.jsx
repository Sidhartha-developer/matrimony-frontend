import { useNavigate } from "react-router-dom";

const LockedBlock = ({ text = "Upgrade to unlock" }) => {
  const navigate = useNavigate();

  return (
    <div className="relative">

      {/* BLUR */}
      <div className="blur-sm bg-gray-100 p-3 rounded">
        **********
      </div>

      {/* OVERLAY */}
      <div className="absolute inset-0 flex items-center justify-center">
        <button
          onClick={() => navigate("/user/plans")}
          className="bg-pink-500 text-white px-3 py-1 rounded text-xs"
        >
          🔒 {text}
        </button>
      </div>

    </div>
  );
};

export default LockedBlock;