import React, { useState, useEffect } from 'react';
import { Download, Eye, Trash2, CheckCircle, XCircle } from 'lucide-react';
// Remove this line as we'll use the shared instance
// import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';
// Import the shared Firebase instances
import { db, storage, firebaseConfig } from '../firebase/config';
import toast from 'react-hot-toast';

// Remove Firebase initialization
// const app = initializeApp(firebaseConfig);
// const db = getFirestore(app);
// const storage = getStorage(app);

interface InternshipApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  duration: string;
  resumeUrl?: string;
  portfolio: string;
  experience: string;
  motivation: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: any;
}

const InternshipManager: React.FC = () => {
  const [applications, setApplications] = useState<InternshipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewApplication, setViewApplication] = useState<InternshipApplication | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const applicationsRef = collection(db, 'internship_applications');
      const q = query(applicationsRef, orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      
      const applicationData: InternshipApplication[] = [];
      snapshot.forEach((doc) => {
        applicationData.push({
          id: doc.id,
          ...doc.data() as Omit<InternshipApplication, 'id'>
        });
      });
      
      setApplications(applicationData);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const updateApplicationStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const applicationRef = doc(db, 'internship_applications', id);
      await updateDoc(applicationRef, { status });
      
      // Update local state
      setApplications(applications.map(app => 
        app.id === id ? { ...app, status } : app
      ));
      
      if (viewApplication?.id === id) {
        setViewApplication({ ...viewApplication, status });
      }
      
      toast.success(`Application ${status === 'approved' ? 'approved' : 'rejected'} successfully`);
    } catch (error) {
      console.error('Error updating application:', error);
      toast.error('Failed to update application status');
    }
  };

  const deleteApplication = async (id: string) => {
    if (!confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
      return;
    }
    
    try {
      const applicationRef = doc(db, 'internship_applications', id);
      await deleteDoc(applicationRef);
      
      // Update local state
      setApplications(applications.filter(app => app.id !== id));
      
      if (viewApplication?.id === id) {
        setViewApplication(null);
      }
      
      toast.success('Application deleted successfully');
    } catch (error) {
      console.error('Error deleting application:', error);
      toast.error('Failed to delete application');
    }
  };

  const downloadResume = async (resumeUrl: string) => {
    try {
      const url = await getDownloadURL(ref(storage, resumeUrl));
      window.open(url, '_blank');
    } catch (error) {
      console.error('Error downloading resume:', error);
      toast.error('Failed to download resume');
    }
  };

  const filteredApplications = applications.filter(app => {
    if (filter === 'all') return true;
    return app.status === filter;
  });

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Internship Applications</h2>
        <div className="flex space-x-2">
          <select 
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Applications</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <button 
            onClick={() => fetchApplications()}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          No applications found
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applicant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredApplications.map((application) => (
                <tr key={application.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{application.name}</div>
                        <div className="text-sm text-gray-500">{application.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{application.position}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{application.duration}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      application.status === 'approved' ? 'bg-green-100 text-green-800' :
                      application.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setViewApplication(application)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye size={18} />
                      </button>
                      {application.resumeUrl && (
                        <button
                          onClick={() => downloadResume(application.resumeUrl!)}
                          className="text-green-600 hover:text-green-900"
                        >
                          <Download size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => deleteApplication(application.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Application Detail Modal */}
      {viewApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900">Application Details</h3>
                <button 
                  onClick={() => setViewApplication(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  &times;
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Full Name</h4>
                  <p className="text-gray-900">{viewApplication.name}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Email Address</h4>
                  <p className="text-gray-900">{viewApplication.email}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Phone Number</h4>
                  <p className="text-gray-900">{viewApplication.phone}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Position</h4>
                  <p className="text-gray-900">{viewApplication.position}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Duration</h4>
                  <p className="text-gray-900">{viewApplication.duration}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Status</h4>
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    viewApplication.status === 'approved' ? 'bg-green-100 text-green-800' :
                    viewApplication.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {viewApplication.status.charAt(0).toUpperCase() + viewApplication.status.slice(1)}
                  </span>
                </div>
              </div>

              {viewApplication.portfolio && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Portfolio/GitHub</h4>
                  <a 
                    href={viewApplication.portfolio} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {viewApplication.portfolio}
                  </a>
                </div>
              )}

              {viewApplication.experience && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Relevant Experience</h4>
                  <p className="text-gray-900 whitespace-pre-line">{viewApplication.experience}</p>
                </div>
              )}

              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-500 mb-1">Motivation</h4>
                <p className="text-gray-900 whitespace-pre-line">{viewApplication.motivation}</p>
              </div>

              {viewApplication.resumeUrl && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-500 mb-1">Resume</h4>
                  <button
                    onClick={() => downloadResume(viewApplication.resumeUrl!)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <Download size={16} className="mr-2" />
                    Download Resume
                  </button>
                </div>
              )}

              <div className="flex justify-end space-x-4 mt-8">
                <button
                  onClick={() => updateApplicationStatus(viewApplication.id, 'rejected')}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
                  disabled={viewApplication.status === 'rejected'}
                >
                  <XCircle size={16} className="mr-2" />
                  Reject
                </button>
                <button
                  onClick={() => updateApplicationStatus(viewApplication.id, 'approved')}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                  disabled={viewApplication.status === 'approved'}
                >
                  <CheckCircle size={16} className="mr-2" />
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternshipManager;