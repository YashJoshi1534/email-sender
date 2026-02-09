import { Routes, Route, Navigate } from "react-router-dom";
import EmailCampaign from "../pages/EmailCampaign";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/email" replace />} />
      <Route path="/email" element={<EmailCampaign />} />
      <Route path="*" element={<h1>Page Not Found</h1>} />
    </Routes>
  );
};

export default AppRoutes;
