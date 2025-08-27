import React, { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  Mail,
  User,
  Shield,
  Users,
  Trash2,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";

interface TeamMemberData {
  id: string;
  name: string;
  email: string;
  status: "pending" | "approved" | "rejected";
  joinDate: string;
  lastLogin?: string;
}

const TeamManager: React.FC = () => {
  const [teamMembers, setTeamMembers] = useState<TeamMemberData[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const { approveTeamMember, rejectTeamMember, removeTeamMember } = useAuth();

  useEffect(() => {
    loadTeamMembers();
  }, []);

  const loadTeamMembers = async () => {
    setLoading(true);
    try {
      const db = getFirestore();
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("role", "==", "team"));
      const querySnapshot = await getDocs(q);

      const formattedMembers: TeamMemberData[] = querySnapshot.docs.map(
        (doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            name: data.name || "",
            email: data.email || "",
            status: data.status || "pending",
            joinDate: data.joinDate || "",
            lastLogin: data.lastLogin,
          };
        }
      );

      setTeamMembers(formattedMembers);
      setMessage({ type: "", text: "" });
    } catch (error) {
      console.error("Error loading team members:", error);
      setMessage({ type: "error", text: "Failed to load team members" });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const success = await approveTeamMember(id);
      if (success) {
        setMessage({
          type: "success",
          text: "Team member approved successfully",
        });
        await loadTeamMembers(); // Reload the list with await
      } else {
        setMessage({ type: "error", text: "Failed to approve team member" });
      }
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
      const success = await rejectTeamMember(id);
      if (success) {
        setMessage({
          type: "success",
          text: "Team member rejected successfully",
        });
        await loadTeamMembers(); // Reload the list with await
      } else {
        setMessage({ type: "error", text: "Failed to reject team member" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred" });
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id: string) => {
    if (
      window.confirm(
        "Are you sure you want to remove this team member? This action cannot be undone."
      )
    ) {
      setLoading(true);
      setMessage({ type: "", text: "" });

      try {
        const success = await removeTeamMember(id);
        if (success) {
          setMessage({
            type: "success",
            text: "Team member removed successfully",
          });
          await loadTeamMembers(); // Reload the list with await
        } else {
          setMessage({ type: "error", text: "Failed to remove team member" });
        }
      } catch (error) {
        setMessage({ type: "error", text: "An error occurred" });
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Team Management</h2>
      </div>

      {message.text && (
        <div
          className={`p-4 mb-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-50 text-green-800"
              : "bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      {loading && (
        <div className="text-center py-4">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-2 text-gray-600">Loading team members...</p>
        </div>
      )}

      {!loading && teamMembers.length === 0 ? (
        <div className="text-center py-8">
          <Users className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No team members
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            No team members have registered yet.
          </p>
        </div>
      ) : (
        !loading && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    User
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
                    className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {teamMembers.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-r from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-gray-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {member.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {member.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          member.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : member.status === "rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {member.status.charAt(0).toUpperCase() +
                          member.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {member.joinDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {member.lastLogin
                        ? new Date(member.lastLogin).toLocaleString()
                        : "Never"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {member.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleApprove(member.id)}
                            disabled={loading}
                            className="text-green-600 hover:text-green-900 mr-3"
                            title="Approve"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button
                            onClick={() => handleReject(member.id)}
                            disabled={loading}
                            className="text-red-600 hover:text-red-900 mr-3"
                            title="Reject"
                          >
                            <XCircle size={18} />
                          </button>
                        </>
                      )}
                      {member.status === "rejected" && (
                        <button
                          onClick={() => handleApprove(member.id)}
                          disabled={loading}
                          className="text-green-600 hover:text-green-900 mr-3"
                          title="Approve"
                        >
                          <CheckCircle size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => handleRemove(member.id)}
                        disabled={loading}
                        className="text-red-600 hover:text-red-900"
                        title="Remove"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
};

export default TeamManager;
