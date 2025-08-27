import React, { useState, useEffect } from 'react';
import { Download, Eye, Trash2, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy, where } from 'firebase/firestore';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';
import { firebaseConfig } from '../firebase/config';
import toast from 'react-hot-toast';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

interface InternWork {
  id: string;
  title: string;
  description: string;
  fileUrl?: string;
  fileName?: string;
  submissionDate: any;
  status: 'pending' | 'approved' | 'rejected';
  feedback?: string;
  internId: string;
  internName: string;
}

const InternWorkManager: React.FC = () => {
  const [works, setWorks] = useState<InternWork[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewWork, setViewWork] = useState<InternWork | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    fetchWorks();
  }, []);

  const fetchWorks = async () => {
    try {
      setLoading(true);
      const worksRef = collection(db, 'intern_works');
      const q = query(worksRef, orderBy('submissionDate', 'desc'));
      const snapshot = await getDocs(q);
      
      const workData: InternWork[] = [];
      snapshot.forEach((doc) => {
        workData.push({
          id: doc.id,
          ...doc.data() as Omit<InternWork, 'id'>
        });
      });
      
      setWorks(workData);
    } catch (error) {
      console.error('Error fetching works:', error);
      toast.error('Failed to load intern works');
    } finally {
      setLoading(false);
    }
  };

  const updateWorkStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const workRef = doc(db, 'intern_works', id);
      await updateDoc(workRef, { 
        status,
        feedback: feedback || undefined
      });
      
      // Update local state
      setWorks(works.map(work => 
        work.id === id ? { ...work, status, feedback: feedback || work.feedback } : work
      ));
      
      if (viewWork?.id === id) {
        setViewWork({ ...viewWork, status, feedback: feedback || viewWork.feedback });
      }
      
      toast.success(`Work ${status === 'approved' ? 'approved' : 'rejected'} successfully`);
      setFeedback('');
    } catch (error) {
      console.error('Error updating work:', error);
      toast.error('Failed to update work status');
    }
  };

  const deleteWork = async (id: string) => {
    if (!confirm('Are you sure you want to delete this work? This action cannot be undone.')) {
      return;
    }
    
    try {
      const workRef = doc(db, 'intern_works', id);
      await deleteDoc(workRef);
      
      // Update local state
      setWorks(works.filter(work => work.id !== id));
      
      if (viewWork?.id === id) {
        setViewWork(null);
      }
      
      toast.success('Work deleted successfully');
    } catch (error) {
      console.error('Error deleting work:', error);
      toast.error('Failed to delete work');
    }
  };

  const downloadFile = async (fileUrl: string) => {
    try {
      window.open(fileUrl, '_blank');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    }
  };

  const filteredWorks = works.filter(work => {
    if (filter === 'all') return true;
    return work.status === filter;
  });

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Intern Work Management</h1>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-md ${filter === 'all' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100'}`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-3 py-1 rounded-md ${filter === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100'}`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-3 py-1 rounded-md ${filter === 'approved' ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('rejected')}
            className={`px-3 py-1 rounded-md ${filter === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-gray-100'}`}
          >
            Rejected
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : filteredWorks.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <p className="text-gray-500">No intern works found</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Intern</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submission Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredWorks.map((work) => (
                <tr key={work.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{work.internName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{work.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-500">
                      {work.submissionDate?.toDate().toLocaleDateString() || 'Unknown date'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      work.status === 'approved' ? 'bg-green-100 text-green-800' :
                      work.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {work.status.charAt(0).toUpperCase() + work.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button
                      onClick={() => setViewWork(work)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Eye size={18} />
                    </button>
                    {work.fileUrl && (
                      <button
                        onClick={() => downloadFile(work.fileUrl!)}
                        className="text-green-600 hover:text-green-900"
                      >
                        <Download size={18} />
                      </button>
                    )}
                    <button
                      onClick={() => deleteWork(work.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Work Modal */}
      {viewWork && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-xl font-bold">{viewWork.title}</h2>
                <button
                  onClick={() => setViewWork(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  &times;
                </button>
              </div>
              
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-1">Submitted by {viewWork.internName}</p>
                <p className="text-sm text-gray-500 mb-4">
                  {viewWork.submissionDate?.toDate().toLocaleDateString() || 'Unknown date'}
                </p>
                
                <div className="bg-gray-50 p-4 rounded-lg mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Description</h3>
                  <p className="text-gray-600">{viewWork.description}</p>
                </div>
                
                {viewWork.fileUrl && (
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">Attached File</h3>
                    <a
                      href={viewWork.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <Download size={16} className="mr-2" />
                      {viewWork.fileName || 'Download File'}
                    </a>
                  </div>
                )}
                
                <div className="mb-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Feedback</h3>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Enter feedback for the intern..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    rows={4}
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => updateWorkStatus(viewWork.id, 'rejected')}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                >
                  <XCircle size={16} className="inline mr-1" /> Reject
                </button>
                <button
                  onClick={() => updateWorkStatus(viewWork.id, 'approved')}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                >
                  <CheckCircle size={16} className="inline mr-1" /> Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternWorkManager;