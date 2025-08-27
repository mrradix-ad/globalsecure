import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./contexts/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import Header from "./components/Header";
import HomePage from "./pages/HomePage";
import CertificateVerification from "./pages/CertificateVerification";
import InternshipProgram from "./pages/InternshipProgram";
import Contact from "./pages/Contact";
import AboutUs from "./pages/AboutUs";
import Blog from "./pages/Blog";
import BlogDetails from "./pages/BlogDetails";
import AdminPanel from "./pages/AdminPanel";
import AdminRegister from "./components/AdminRegister";
import TeamLogin from "./components/TeamLogin";
import TeamRegister from "./components/TeamRegister";
import TeamDashboard from "./components/TeamDashboard";
import Footer from "./components/Footer";
import ScrollProgress from "./components/ScrollProgress";
import WhatsAppButton from "./components/WhatsAppButton";
import { useAuth } from "./contexts/AuthContext";
import TeamResetPassword from "./components/TeamResetPassword";
import InternLogin from "./components/InternLogin";
// Add this import
import InternRegister from "./components/InternRegister";
import InternDashboard from "./components/InternDashboard";
import InternResetPassword from "./components/InternResetPassword";
import Services from "./pages/Services";
// Import OTPVerification component
import OTPVerification from "./components/otpverification";
// Import policy pages
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";

const AppContent = () => {
  const location = useLocation();

  // Protected route component for blogger dashboard
  const ProtectedBloggerRoute = ({
    children,
  }: {
    children: React.ReactNode;
  }) => {
    const { isAuthenticated, userRole } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
      if (!isAuthenticated || userRole !== "blogger") {
        navigate("/blogger/login");
      }
    }, [isAuthenticated, userRole, navigate]);

    return isAuthenticated && userRole === "blogger" ? <>{children}</> : null;
  };

  // Protected route component for team dashboard
  const ProtectedTeamRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated, userRole } = useAuth();
    const navigate = useNavigate();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
      // Add a small delay to allow the authentication state to be properly set
      const timer = setTimeout(() => {
        if (!isAuthenticated || userRole !== "team") {
          navigate("/team/login");
        }
        setIsChecking(false);
      }, 100);

      return () => clearTimeout(timer);
    }, [isAuthenticated, userRole, navigate]);

    // Show nothing while checking to prevent flash of content
    if (isChecking) return null;

    return isAuthenticated && userRole === "team" ? <>{children}</> : null;
  };

  // Protected route component for intern dashboard
  const ProtectedInternRoute = ({
    children,
  }: {
    children: React.ReactNode;
  }) => {
    const { isAuthenticated, userRole } = useAuth();
    const navigate = useNavigate();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
      // Add a small delay to allow the authentication state to be properly set
      const timer = setTimeout(() => {
        if (!isAuthenticated || userRole !== "intern") {
          navigate("/intern/login");
        }
        setIsChecking(false);
      }, 100);

      return () => clearTimeout(timer);
    }, [isAuthenticated, userRole, navigate]);

    // Show nothing while checking to prevent flash of content
    if (isChecking) return null;

    return isAuthenticated && userRole === "intern" ? <>{children}</> : null;
  };

  // Protected route component for admin dashboard
  const ProtectedAdminRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated, userRole } = useAuth();
    const navigate = useNavigate();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
      if (!isAuthenticated || userRole !== "admin") {
        navigate("/admin");
      } else {
        setIsChecking(false);
      }
    }, [isAuthenticated, userRole, navigate]);

    // Show nothing while checking to prevent flash of content
    if (isChecking) return null;

    return isAuthenticated && userRole === "admin" ? <>{children}</> : null;
  };

  // Check if current route is admin, blogger, team dashboard, or intern dashboard route
  const isAdminRoute = location.pathname.startsWith("/admin");
  const isBloggerRoute = location.pathname.startsWith("/blogger");
  const isTeamDashboardRoute =
    location.pathname === "/team/dashboard" ||
    location.pathname === "/team/login" ||
    location.pathname === "/team/register" ||
    location.pathname === "/team/reset-password";
  const isInternDashboardRoute =
    location.pathname === "/intern/dashboard" ||
    location.pathname === "/intern/login" ||
    location.pathname === "/intern/register";
  // Add OTP verification route to the list of routes without header/footer
  const isOtpVerificationRoute = location.pathname === "/otp-verification";

  // Show header and footer on Team page, Internship Program, and Service pages
  const showHeaderFooter =
    !isAdminRoute &&
    !isBloggerRoute &&
    !isTeamDashboardRoute &&
    !isInternDashboardRoute &&
    !isOtpVerificationRoute;

  return (
    <>
      <Toaster position="top-right" />
      {showHeaderFooter && <Header />}
      {showHeaderFooter && <ScrollProgress />}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/verify-certificate"
          element={<CertificateVerification />}
        />
        <Route
          path="/certificate-verification"
          element={<CertificateVerification />}
        />{" "}
        {/* Add this line */}
        <Route path="/internship" element={<InternshipProgram />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogDetails />} />
        <Route path="/services" element={<Services />} />
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/admin/register" element={<AdminRegister />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedAdminRoute>
              <AdminPanel />
            </ProtectedAdminRoute>
          }
        />
        {/* Team Routes */}
        <Route path="/team/login" element={<TeamLogin />} />
        <Route path="/team/register" element={<TeamRegister />} />
        <Route path="/team/reset-password" element={<TeamResetPassword />} />
        <Route
          path="/team/dashboard"
          element={
            <ProtectedTeamRoute>
              <TeamDashboard />
            </ProtectedTeamRoute>
          }
        />
        {/* Intern Routes */}
        <Route path="/intern/login" element={<InternLogin />} />
        <Route path="/intern/register" element={<InternRegister />} />
        <Route
          path="/intern/reset-password"
          element={<InternResetPassword />}
        />
        <Route
          path="/intern/dashboard"
          element={
            <ProtectedInternRoute>
              <InternDashboard />
            </ProtectedInternRoute>
          }
        />
        {/* OTP Verification Route */}
        <Route path="/otp-verification" element={<OTPVerification />} />
        {/* Policy Pages */}
        <Route path="/terms-of-service" element={<TermsOfService />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/refund-policy" element={<RefundPolicy />} />
      </Routes>

      {showHeaderFooter && <Footer />}
      {showHeaderFooter && <WhatsAppButton />}
    </>
  );
};

const App = () => {
  return (
    <ErrorBoundary>
      <Router>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
};

export default App;
// Add this import at the top with other imports
