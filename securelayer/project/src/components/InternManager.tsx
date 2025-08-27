import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  Mail,
  User,
  Briefcase,
  Users,
  Trash2,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import toast from "react-hot-toast";
import InternRegister from "./InternRegister";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";

interface InternData {
  id: string;
  name: string;
  email: string;
  status: "pending" | "team_approved" | "approved" | "rejected";
  joinDate: string;
  lastLogin?: string;
  teamApproved?: boolean;
  adminApproved?: boolean;
}

const InternManager: React.FC<{
  isAdmin?: boolean;
  viewMode?: "approval" | "registered";
}> = ({ isAdmin = false, viewMode = "approval" }) => {
  const [interns, setInterns] = useState<InternData[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showCredentials, setShowCredentials] = useState<string | null>(null);
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const { approveIntern, rejectIntern, removeIntern } = useAuth();

  useEffect(() => {
    // Load interns from localStorage
    loadInterns();
  }, [viewMode]); // Add viewMode as dependency to reload when it changes

  const loadInterns = async () => {
    setLoading(true);
    try {
      const db = getFirestore();
      const usersRef = collection(db, "users");

      // Create query based on viewMode
      let q;
      if (viewMode === "registered") {
        // Show only approved interns
        q = query(
          usersRef,
          where("role", "==", "intern"),
          where("status", "==", "approved")
        );
      } else {
        // For approval view, show pending and team_approved interns
        q = query(
          usersRef,
          where("role", "==", "intern"),
          where("status", "in", ["pending", "team_approved"])
        );
      }

      const querySnapshot = await getDocs(q);
      const formattedInterns: InternData[] = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name || "",
          email: data.email || "",
          status: data.status || "pending",
          joinDate: data.joinDate || "",
          lastLogin: data.lastLogin,
          teamApproved: data.teamApproved || false,
          adminApproved: data.adminApproved || false,
        };
      });

      setInterns(formattedInterns);
      setMessage({ type: "", text: "" });
    } catch (error) {
      console.error("Error loading interns:", error);
      setMessage({ type: "error", text: "Failed to load interns" });
      toast.error("Failed to load interns");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      // Get the current intern data
      const internData = interns.find((intern) => intern.id === id);
      if (!internData) {
        setMessage({ type: "error", text: "Intern not found" });
        setLoading(false);
        return;
      }

      // Update the approval status based on who is approving
      const savedInterns = JSON.parse(localStorage.getItem("interns") || "[]");
      const updatedInterns = savedInterns.map((intern: any) => {
        if (intern.id === id) {
          if (isAdmin) {
            intern.adminApproved = true;
          } else {
            intern.teamApproved = true;
          }

          // If both team and admin have approved, set status to approved
          if (
            (isAdmin && intern.teamApproved) ||
            (!isAdmin && intern.adminApproved)
          ) {
            intern.status = "approved";
            toast.success("Intern fully approved!");
          } else if (isAdmin) {
            toast.success("Admin approval granted. Waiting for team approval.");
          } else {
            intern.status = "team_approved";
            toast.success("Team approval granted. Waiting for admin approval.");
          }
        }
        return intern;
      });

      localStorage.setItem("interns", JSON.stringify(updatedInterns));
      setMessage({
        type: "success",
        text: `Intern ${
          isAdmin ? "admin approval" : "team approval"
        } successful`,
      });
      loadInterns(); // Reload the list
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred" });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (id: string) => {
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const success = await rejectIntern(id);
      if (success) {
        setMessage({ type: "success", text: "Intern rejected successfully" });
        loadInterns(); // Reload the list
      } else {
        setMessage({ type: "error", text: "Failed to reject intern" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred" });
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id: string) => {
    if (
      !confirm(
        "Are you sure you want to remove this intern? This action cannot be undone."
      )
    ) {
      return;
    }

    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const success = await removeIntern(id);
      if (success) {
        setMessage({ type: "success", text: "Intern removed successfully" });
        loadInterns(); // Reload the list
      } else {
        setMessage({ type: "error", text: "Failed to remove intern" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred" });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (intern: InternData) => {
    if (intern.status === "approved") {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
          Approved
        </span>
      );
    } else if (intern.status === "team_approved") {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
          Team Approved
        </span>
      );
    } else if (intern.status === "rejected") {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
          Rejected
        </span>
      );
    } else {
      return (
        <span className="px-2 py-1 text-xs font-medium rounded-full bg-yellow-100 text-yellow-800">
          Pending
        </span>
      );
    }
  };

  // Add function to toggle showing credentials
  const toggleCredentials = (id: string) => {
    if (showCredentials === id) {
      setShowCredentials(null);
    } else {
      setShowCredentials(id);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            {viewMode === "registered"
              ? "Registered Interns"
              : `${isAdmin ? "Admin" : "Team"} Intern Approvals`}
          </h2>
          <button
            onClick={() => setShowRegisterForm(true)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Register Intern
          </button>
        </div>
        <p className="text-gray-600 mb-6">
          {viewMode === "registered"
            ? "View and manage all approved interns"
            : "Review and approve intern applications"}
        </p>

        {message.text && (
          <div
            className={`p-4 mb-6 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 text-green-800"
                : "bg-red-50 text-red-800"
            }`}
          >
            {message.text}
          </div>
        )}

        {loading && <p className="text-gray-600">Loading...</p>}

        {!loading && interns.length === 0 ? (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No interns found
            </h3>
            <p className="text-gray-500">
              When interns register, they will appear here for approval.
            </p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Email
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Join Date
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Last Login
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {interns.map((intern) => (
                <tr key={intern.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-gray-500" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {intern.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{intern.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(intern)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {intern.joinDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {intern.lastLogin || "Never"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {intern.status === "pending" ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleApprove(intern.id)}
                          disabled={loading}
                          className="text-green-600 hover:text-green-900 flex items-center"
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(intern.id)}
                          disabled={loading}
                          className="text-red-600 hover:text-red-900 flex items-center"
                        >
                          <XCircle className="h-4 w-4 mr-1" />
                          Reject
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col space-y-2">
                        <div className="text-sm text-gray-500">
                          {intern.status === "approved"
                            ? "Approved"
                            : intern.status === "team_approved"
                            ? "Team Approved"
                            : "Rejected"}
                        </div>
                        {/* Show credentials button for approved interns */}
                        {intern.status === "approved" && (
                          <button
                            onClick={() => toggleCredentials(intern.id)}
                            className="text-blue-600 hover:text-blue-900 flex items-center"
                          >
                            {showCredentials === intern.id
                              ? "Hide Credentials"
                              : "Show Credentials"}
                          </button>
                        )}
                        {showCredentials === intern.id && (
                          <div className="mt-2 p-2 bg-gray-50 rounded text-sm">
                            <p>
                              <strong>Email:</strong> {intern.email}
                            </p>
                            <p>
                              <strong>Password:</strong> {intern.password}
                            </p>
                          </div>
                        )}
                        {/* Add remove button for all interns regardless of status */}
                        <button
                          onClick={() => handleRemove(intern.id)}
                          disabled={loading}
                          className="text-red-600 hover:text-red-900 flex items-center mt-2"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Remove
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Intern Registration Modal */}
      {showRegisterForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 relative">
            <button
              onClick={() => setShowRegisterForm(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              &times;
            </button>
            <h3 className="text-xl font-semibold mb-4">Register New Intern</h3>
            <InternRegister
              onSuccess={() => {
                setShowRegisterForm(false);
                loadInterns();
                toast.success("Intern registered successfully!");
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default InternManager;
