import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Spinner from "../components/common/Spinner";
import AdminRoute from "./AdminRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import PublicRoute from "./PublicRoute";

const LandingPage = lazy(() => import("../pages/Landing/LandingPage"));
const AboutPage = lazy(() => import("../pages/About/AboutPage"));
const ServicesPage = lazy(() => import("../pages/Services/ServicesPage"));
const ContactPage = lazy(() => import("../pages/Contact/ContactPage"));
const PricingPage = lazy(() => import("../pages/Pricing/PricingPage"));
// Self-service signup and checkout are turned off: Ximo creates client accounts.
// The Signup and Checkout pages are kept in the codebase so they can be re-enabled.
const LoginPage = lazy(() => import("../pages/Login/LoginPage"));
const ResetPasswordPage = lazy(
  () => import("../pages/Login/ResetPasswordPage"),
);
const NotFoundPage = lazy(() => import("../pages/NotFound/NotFoundPage"));
const ClientsPage = lazy(
  () => import("../pages/Dashboard/Clients/ClientsPage"),
);
const ClientDetailsPage = lazy(
  () => import("../pages/Dashboard/Clients/ClientDetailsPage"),
);
const ServersPage = lazy(
  () => import("../pages/Dashboard/Servers/ServersPage"),
);
const ClientSetupPage = lazy(
  () => import("../pages/Dashboard/POS/ClientSetupPage"),
);

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/signup" element={<Navigate to="/contact" replace />} />
          <Route path="/checkout/*" element={<Navigate to="/contact" replace />} />
          <Route path="/settings/billing" element={<Navigate to="/contact" replace />} />
          <Route path="/billing" element={<Navigate to="/contact" replace />} />
        </Route>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/admin/clients" replace />} />
            <Route path="clients" element={<ClientsPage />} />
            <Route path="clients/new" element={<ClientSetupPage />} />
            <Route path="clients/:clientId" element={<ClientDetailsPage />} />
            <Route path="servers" element={<ServersPage />} />
            <Route path="pos/:organizationId" element={<ClientDetailsPage />} />
            <Route
              path="pos/:organizationId/setup"
              element={<ClientSetupPage />}
            />
            {/* Old bookmarks: systems, billing, and plans are now on the client pages. */}
            <Route path="*" element={<Navigate to="/admin/clients" replace />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
