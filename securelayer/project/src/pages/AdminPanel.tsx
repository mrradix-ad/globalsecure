import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import AdminLogin from "../components/AdminLogin";
import BlogManager from "../components/BlogManager";
import UserManager from "../components/UserManager";
import TeamManager from "../components/TeamManager";
import SettingsManager from "../components/SettingsManager";
import InternshipManager from "../components/InternshipManager";
import CertificateManager from "../components/CertificateManager";
import InternManager from "../components/InternManager";
import {
  FileText,
  Users,
  Settings,
  BarChart3,
  LogOut,
  Shield,
  Briefcase,
  Award,
  UserPlus,
} from "lucide-react";

// Add this import
import ProjectManager from "../components/ProjectManager";

const AdminPanel: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect authenticated users from /admin to /admin/dashboard
  useEffect(() => {
    if (isAuthenticated && location.pathname === "/admin") {
      navigate("/admin/dashboard", { replace: true });
    }
  }, [isAuthenticated, location.pathname, navigate]);

  if (!isAuthenticated) {
    return <AdminLogin onSuccess={() => setActiveTab("dashboard")} />;
  }

  const handleLogout = () => {
    logout();
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "certificates", label: "Certificate Management", icon: Award },
    { id: "internships", label: "Internship Applications", icon: Briefcase },
    { id: "interns", label: "Intern Approvals", icon: Users },
    { id: "registered_interns", label: "Registered Interns", icon: UserPlus },
    { id: "blogs", label: "Blog Management", icon: FileText },
    { id: "projects", label: "Project Management", icon: FileText },
    { id: "users", label: "Users", icon: Users },
    { id: "team", label: "Team Management", icon: UserPlus },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  // Update the renderContent function to include InternManager
  const renderContent = () => {
    switch (activeTab) {
      case "blogs":
        return <BlogManager />;
      case "users":
        return <UserManager />;
      case "team":
        return <TeamManager />;
      case "settings":
        return <SettingsManager />;
      case "internships":
        return <InternshipManager />;
      case "interns":
        return <InternManager isAdmin={true} />;
      case "registered_interns":
        return <InternManager isAdmin={true} viewMode="registered" />;
      case "certificates":
        return <CertificateManager />;
      case "projects":
        return <ProjectManager />;
      default:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Total Blogs</p>
                  <p className="text-3xl font-bold">12</p>
                </div>
                <FileText size={32} className="text-blue-200" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100">Total Users</p>
                  <p className="text-3xl font-bold">1,234</p>
                </div>
                <Users size={32} className="text-red-200" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100">Internship Applications</p>
                  <p className="text-3xl font-bold">48</p>
                </div>
                <Briefcase size={32} className="text-purple-200" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100">Certificates Issued</p>
                  <p className="text-3xl font-bold">156</p>
                </div>
                <Award size={32} className="text-green-200" />
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header - Simplified */}
      <header className="bg-gradient-to-r from-gray-900 via-black to-red-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-red-600 to-blue-600 p-2 rounded-lg mr-3">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">
                SecureLayer{" "}
                <span className="bg-gradient-to-r from-red-400 to-blue-400 bg-clip-text text-transparent">
                  Admin
                </span>
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-200">
                Welcome, {user?.email}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-gradient-to-r from-red-600 to-blue-600 hover:from-red-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <LogOut size={16} className="mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <nav className="bg-white rounded-xl shadow-lg p-4 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === item.id
                        ? "bg-gradient-to-r from-gray-900 to-black text-white border-r-4 border-red-600"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <Icon
                      size={20}
                      className={`mr-3 ${
                        activeTab === item.id ? "text-blue-400" : ""
                      }`}
                    />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;

// Find the section where you define tabs/navigation in AdminPanel and add a new tab for Project Management
// Then add the ProjectManager component to the corresponding tab content section
// Example (adjust according to your actual AdminPanel structure):

// Remove this line
