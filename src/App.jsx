import { Toaster } from "react-hot-toast";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <>
      {/* 🔔 GLOBAL TOAST */}
      <Toaster position="top-right" />

      {/* 🌐 ROUTES */}
      <AppRoutes />
    </>
  );
}

export default App;