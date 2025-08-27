import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const OTPVerification: React.FC = () => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOTP, generateOTP, userRole } = useAuth();
  const email = location.state?.email || "";

  useEffect(() => {
    // Redirect if no email is provided
    if (!email) {
      navigate("/");
      return;
    }

    // Start countdown timer
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [email, navigate]);

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const success = await verifyOTP(email, otp);
      if (success) {
        // Get the role from location state or current userRole
        const roleFromState = location.state?.role;
        const currentRole = userRole || roleFromState;
        setTimeout(() => {
          if (currentRole === "admin") {
            navigate("/admin/dashboard", { replace: true });
          } else if (currentRole === "team") {
            navigate("/team/dashboard", { replace: true });
          } else if (currentRole === "intern") {
            navigate("/intern/dashboard", { replace: true });
          } else {
            navigate("/admin/dashboard", { replace: true });
          }
        }, 100); // Small delay to ensure auth state is set
      } else {
        alert("Invalid OTP. Please try again.");
      }
    } catch (error) {
      console.error(error);
      alert("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    try {
      setLoading(true);
      await generateOTP(email, userRole || "user");
      setTimeLeft(300); // Reset timer to 5 minutes
      alert("New OTP has been sent to your email.");
    } catch (error) {
      console.error("Error resending OTP:", error);
      alert("Failed to resend OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-red-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          OTP Verification
        </h2>
        <p className="text-center text-gray-600 mb-4">
          We have sent an OTP to <strong>{email}</strong>
        </p>

        <div className="text-center mb-6">
          <span
            className={`text-lg font-medium ${
              timeLeft < 60 ? "text-red-600" : "text-gray-700"
            }`}
          >
            Time remaining: {formatTime(timeLeft)}
          </span>
        </div>

        <form onSubmit={handleVerify} className="space-y-6">
          <input
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            maxLength={6}
            className="w-full p-3 border border-gray-300 rounded-lg text-center tracking-widest text-xl focus:ring-2 focus:ring-red-500"
            placeholder="Enter OTP"
            required
          />

          <button
            type="submit"
            disabled={loading || timeLeft === 0}
            className="w-full py-3 bg-gradient-to-r from-red-600 to-blue-600 text-white rounded-lg hover:from-red-700 hover:to-blue-700 font-medium flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading && (
              <span className="inline-block h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
            )}
            Verify OTP
          </button>

          {timeLeft === 0 && (
            <div className="text-center">
              <p className="text-red-600 mb-2">OTP has expired</p>
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={loading}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Resend OTP
              </button>
            </div>
          )}

          {timeLeft > 0 && (
            <div className="text-center">
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={loading || timeLeft > 240} // Disable resend for first minute
                className="text-blue-600 hover:text-blue-800 font-medium disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                {timeLeft > 240
                  ? `Resend available in ${formatTime(timeLeft - 240)}`
                  : "Resend OTP"}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default OTPVerification;
