import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import Spinner from "../components/common/Spinner";
import AdminRoute from "./AdminRoute";
import ClientRoute from "./ClientRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import ClientLayout from "../layouts/ClientLayout";
import PublicRoute from "./PublicRoute";
import { logStage } from "../utils/logger";

function lazyRoute(importer, route) {
  return lazy(() =>
    importer().catch((error) => {
      logStage("lazy route import", error, { route });
      throw error;
    }),
  );
}

const LandingPage = lazyRoute(() => import("../pages/Landing/LandingPage"), "landing");
const AboutPage = lazyRoute(() => import("../pages/About/AboutPage"), "about");
const ServicesPage = lazyRoute(() => import("../pages/Services/ServicesPage"), "services");
const ContactPage = lazyRoute(() => import("../pages/Contact/ContactPage"), "contact");
const PricingPage = lazyRoute(() => import("../pages/Pricing/PricingPage"), "pricing");
const ResetPasswordPage = lazyRoute(
  () => import("../pages/Login/ResetPasswordPage"),
  "reset-password",
);
const AccountVerifiedPage = lazyRoute(
  () => import("../pages/Signup/AccountVerifiedPage"),
  "account-verified",
);
const NotFoundPage = lazyRoute(() => import("../pages/NotFound/NotFoundPage"), "not-found");
const ClientsPage = lazyRoute(
  () => import("../pages/Dashboard/Clients/ClientsPage"),
  "clients",
);
const ClientDetailsPage = lazyRoute(
  () => import("../pages/Dashboard/Clients/ClientDetailsPage"),
  "client-details",
);
const TenantBillingPage = lazyRoute(
  () => import("../pages/Dashboard/Billing/TenantBillingPage"),
  "tenant-billing",
);
const ServersPage = lazyRoute(
  () => import("../pages/Dashboard/Servers/ServersPage"),
  "servers",
);
const ClientSetupPage = lazyRoute(
  () => import("../pages/Dashboard/POS/ClientSetupPage"),
  "client-setup",
);
// Self-service signup and checkout are turned off: Ximo creates client accounts.
// Those pages stay in the codebase so they can be turned on again.
const LoginPage = lazyRoute(() => import("../pages/Login/LoginPage"), "login");
const ClientHomePage = lazyRoute(() => import("../pages/Client/ClientHomePage"), "client-home");
const ClientPlaceholderPage = lazyRoute(
  () => import("../pages/Client/ClientPlaceholderPage"),
  "client-placeholder",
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
          <Route
            path="/settings/billing"
            element={<Navigate to="/client/billing" replace />}
          />
          <Route
            path="/billing"
            element={<Navigate to="/client/billing" replace />}
          />
        </Route>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>
        <Route path="/account-verified" element={<AccountVerifiedPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route element={<ClientRoute />}>
          <Route path="/client" element={<ClientLayout />}>
            <Route index element={<ClientHomePage />} />
            <Route
              path="reports"
              element={<ClientPlaceholderPage section="reports" />}
            />
            <Route
              path="branches"
              element={<ClientPlaceholderPage section="branches" />}
            />
            <Route
              path="inventory"
              element={<ClientPlaceholderPage section="inventory" />}
            />
            <Route
              path="customers"
              element={<ClientPlaceholderPage section="customers" />}
            />
            <Route
              path="settings"
              element={<ClientPlaceholderPage section="settings" />}
            />
            <Route
              path="billing"
              element={<TenantBillingPage />}
            />
          </Route>
        </Route>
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
