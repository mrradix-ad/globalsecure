import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Mail, Eye, EyeOff, Briefcase } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

interface InternLoginProps {
  onSuccess?: () => void;
}

const InternLogin: React.FC<InternLoginProps> = ({ onSuccess }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, generateOTP } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        // Generate OTP and send it to the user's email
        await generateOTP(email, "intern");

        // Navigate to OTP verification page
        navigate("/otp-verification", { state: { email, role: "intern" } });
      } else {
        // Check if this is a pending or rejected intern
        const interns = JSON.parse(localStorage.getItem("interns") || "[]");
        const intern = interns.find((i: any) => i.email === email);

        if (intern) {
          if (intern.status === "pending") {
            setError(
              "Your account is pending approval from both team and admin."
            );
          } else if (intern.status === "team_approved") {
            setError(
              "Your account has been approved by the team and is waiting for admin approval."
            );
          } else if (intern.status === "rejected") {
            setError("Your account registration has been rejected.");
          } else {
            setError("Invalid email or password");
          }
        } else {
          setError("Invalid email or password");
        }
      }
    } catch (err: any) {
      setError(err.message || "An error occurred during login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-green-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="bg-gradient-to-r from-green-100 to-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Briefcase className="text-green-600" size={32} />
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Intern Login</h2>
          <p className="text-gray-600 mt-2">Access your intern dashboard</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-800 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="your.email@example.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Add this div for the forgot password link */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => navigate("/intern/reset-password")}
              className="text-sm text-green-600 hover:text-green-800 font-medium"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-6 rounded-lg text-white font-medium transition-all ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 shadow-lg hover:shadow-xl"
            }`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default InternLogin;
