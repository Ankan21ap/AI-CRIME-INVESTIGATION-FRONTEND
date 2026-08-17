import { Routes, Route } from "react-router-dom";
import Landing from "../pages/landing.jsx";
import Dashboard from "../pages/dashbord.jsx";
import Fir from "../pages/fir.jsx";
import Case from "../pages/case.jsx";
import Login from "../pages/login.jsx";
import Signup from "../pages/signup.jsx";
import EmergencySMS from "../pages/EmergencySMS.jsx";
import Chatbot from "../pages/chartbot.jsx";
import ReportSummary from "../pages/ReportSummary.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import AuthorizerRoute from "../components/AuthorizerRoute.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public routes — accessible without login */}
      <Route path="/" element={<Landing />} />
      <Route path="/signin" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected routes — any authenticated user (user or authorizer) */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/emergency-sms" element={<EmergencySMS />} />
        <Route path="/chatbot" element={<Chatbot />} />
        <Route path="/chartbot" element={<Chatbot />} />
        <Route path="/report-summary" element={<ReportSummary />} />
      </Route>

      {/* Authorizer-only routes */}
      <Route element={<AuthorizerRoute />}>
        <Route path="/fir" element={<Fir />} />
        <Route path="/case" element={<Case />} />
      </Route>
    </Routes>
  );
}

