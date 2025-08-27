import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BarChart3, FileText, Upload, CheckCircle, Clock, LogOut, Settings, User, Briefcase } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, query, where, orderBy, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { firebaseConfig } from '../firebase/config';
import toast from 'react-hot-toast';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

interface InternTask {
  id: string;
  title: string;
  description: string;
  deadline: string;
  status: 'pending' | 'completed' | 'overdue';
  assignedBy: string;
  assignedDate: any;
}

interface InternSubmission {
  id: string;
  taskId: string;
  title: string;
  description: string;
  fileUrl?: string;
  submissionDate: any;
  status: 'submitted' | 'reviewed' | 'approved' | 'rejected';
  feedback?: string;
}

const InternDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [tasks, setTasks] = useState<InternTask[]>([]);
  const [submissions, setSubmissions] = useState<InternSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedTask, setSelectedTask] = useState<InternTask | null>(null);
  const [submissionForm, setSubmissionForm] = useState({
    title: '',
    description: '',
    file: null as File | null
  });

  useEffect(() => {
    fetchTasks();
    fetchSubmissions();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const tasksRef = collection(db, 'intern_tasks');
      const q = query(
        tasksRef, 
        where('assignedTo', '==', user?.email),
        orderBy('assignedDate', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const taskData: InternTask[] = [];
      snapshot.forEach((doc) => {
        taskData.push({
          id: doc.id,
          ...doc.data() as Omit<InternTask, 'id'>
        });
      });
      
      setTasks(taskData);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const submissionsRef = collection(db, 'intern_submissions');
      const q = query(
        submissionsRef, 
        where('internEmail', '==', user?.email),
        orderBy('submissionDate', 'desc')
      );
      const snapshot = await getDocs(q);
      
      const submissionData: InternSubmission[] = [];
      snapshot.forEach((doc) => {
        submissionData.push({
          id: doc.id,
          ...doc.data() as Omit<InternSubmission, 'id'>
        });
      });
      
      setSubmissions(submissionData);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSubmissionForm(prev => ({
        ...prev,
        file: e.target.files![0]
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    
    setSubmitting(true);
    
    try {
      let fileUrl = '';
      
      // Upload file if provided
      if (submissionForm.file) {
        const storageRef = ref(storage, `submissions/${user?.email}-${Date.now()}-${submissionForm.file.name}`);
        await uploadBytes(storageRef, submissionForm.file);
        fileUrl = await getDownloadURL(storageRef);
      }
      
      // Save submission to Firestore
      const submissionData = {
        taskId: selectedTask.id,
        title: submissionForm.title,
        description: submissionForm.description,
        fileUrl,
        internEmail: user?.email,
        internName: user?.displayName,
        submissionDate: serverTimestamp(),
        status: 'submitted',
      };
      
      await addDoc(collection(db, 'intern_submissions'), submissionData);
      
      toast.success('Work submitted successfully!');
      setSelectedTask(null);
      setSubmissionForm({
        title: '',
        description: '',
        file: null
      });
      fetchSubmissions();
      
    } catch (error) {
      console.error('Error submitting work:', error);
      toast.error('Failed to submit work');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/intern/login');
  };

  // Dashboard stats
  const stats = [
    { 
      title: 'Pending Tasks', 
      value: tasks.filter(task => task.status === 'pending').length.toString(), 
      icon: <Clock className="h-6 w-6 text-yellow-500" /> 
    },
    { 
      title: 'Completed Tasks', 
      value: tasks.filter(task => task.status === 'completed').length.toString(), 
      icon: <CheckCircle className="h-6 w-6 text-green-500" /> 
    },
    { 
      title: 'Submissions', 
      value: submissions.length.toString(), 
      icon: <Upload className="h-6 w-6 text-blue-500" /> 
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white fixed h-full">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-xl font-semibold">Intern Dashboard</h2>
          <p className="text-sm text-gray-400 mt-1">Welcome, {user?.displayName}</p>
        </div>
        
        <nav className="mt-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'dashboard' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <BarChart3 className="h-5 w-5 mr-3" />
            Dashboard
          </button>
          
          <button
            onClick={() => setActiveTab('tasks')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'tasks' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <Briefcase className="h-5 w-5 mr-3" />
            My Tasks
          </button>
          
          <button
            onClick={() => setActiveTab('submissions')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'submissions' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <Upload className="h-5 w-5 mr-3" />
            My Submissions
          </button>
          
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'profile' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <User className="h-5 w-5 mr-3" />
            Profile
          </button>
          
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'settings' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <Settings className="h-5 w-5 mr-3" />
            Settings
          </button>
          
          <button
            onClick={handleLogout}
            className="flex items-center px-4 py-3 w-full text-left text-red-400 hover:bg-gray-800 mt-auto"
          >
            <LogOut className="h-5 w-5 mr-3" />
            Logout
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 flex-1 p-8">
        {activeTab === 'dashboard' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Dashboard Overview</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white rounded-xl shadow-md p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500">{stat.title}</p>
                      <p className="text-3xl font-bold">{stat.value}</p>
                    </div>
                    {stat.icon}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <h2 className="text-xl font-bold mb-4">Recent Tasks</h2>
              {tasks.length > 0 ? (
                <div className="divide-y">
                  {tasks.slice(0, 3).map(task => (
                    <div key={task.id} className="py-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium">{task.title}</h3>
                          <p className="text-sm text-gray-500 mt-1">
                            Due: {new Date(task.deadline).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          task.status === 'completed' ? 'bg-green-100 text-green-800' :
                          task.status === 'overdue' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No tasks assigned yet.</p>
              )}
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold mb-4">Recent Submissions</h2>
              {submissions.length > 0 ? (
                <div className="divide-y">
                  {submissions.slice(0, 3).map(submission => (
                    <div key={submission.id} className="py-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium">{submission.title}</h3>
                          <p className="text-sm text-gray-500 mt-1">
                            Submitted: {submission.submissionDate?.toDate().toLocaleDateString() || 'N/A'}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          submission.status === 'approved' ? 'bg-green-100 text-green-800' :
                          submission.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          submission.status === 'reviewed' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No submissions yet.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'tasks' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">My Tasks</h1>
            
            {loading ? (
              <div className="text-center py-10">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading tasks...</p>
              </div>
            ) : tasks.length > 0 ? (
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deadline</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned By</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {tasks.map(task => (
                      <tr key={task.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{task.title}</div>
                          <div className="text-sm text-gray-500">{task.description.substring(0, 50)}...</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{new Date(task.deadline).toLocaleDateString()}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            task.status === 'completed' ? 'bg-green-100 text-green-800' :
                            task.status === 'overdue' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {task.assignedBy}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          {task.status !== 'completed' && (
                            <button 
                              onClick={() => setSelectedTask(task)}
                              className="text-green-600 hover:text-green-900"
                            >
                              Submit Work
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md p-10 text-center">
                <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks assigned yet</h3>
                <p className="text-gray-500">When you are assigned tasks, they will appear here.</p>
              </div>
            )}
            
            {/* Submit Work Modal */}
            {selectedTask && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="p-6">
                    <h2 className="text-xl font-bold mb-4">Submit Work for: {selectedTask.title}</h2>
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Submission Title</label>
                        <input 
                          type="text"
                          value={submissionForm.title}
                          onChange={(e) => setSubmissionForm({...submissionForm, title: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea 
                          value={submissionForm.description}
                          onChange={(e) => setSubmissionForm({...submissionForm, description: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 h-32"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Upload File (optional)</label>
                        <input 
                          type="file"
                          onChange={handleFileChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                      </div>
                      
                      <div className="flex justify-end space-x-3 pt-4">
                        <button
                          type="button"
                          onClick={() => setSelectedTask(null)}
                          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400"
                        >
                          {submitting ? 'Submitting...' : 'Submit Work'}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'submissions' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">My Submissions</h1>
            
            {submissions.length > 0 ? (
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submission</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Feedback</th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">File</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {submissions.map(submission => (
                      <tr key={submission.id}>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{submission.title}</div>
                          <div className="text-sm text-gray-500">{submission.description.substring(0, 50)}...</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {submission.submissionDate?.toDate().toLocaleDateString() || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            submission.status === 'approved' ? 'bg-green-100 text-green-800' :
                            submission.status === 'rejected' ? 'bg-red-100 text-red-800' :
                            submission.status === 'reviewed' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {submission.feedback || 'No feedback yet'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          {submission.fileUrl && (
                            <a 
                              href={submission.fileUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-900"
                            >
                              Download
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md p-10 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions yet</h3>
                <p className="text-gray-500">When you submit work for your tasks, they will appear here.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">My Profile</h1>
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center space-x-6 mb-6">
                <div className="bg-gray-200 rounded-full p-4">
                  <User className="h-12 w-12 text-gray-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{user?.displayName}</h2>
                  <p className="text-gray-600">{user?.email}</p>
                </div>
              </div>
              
              <div className="border-t pt-6">
                <h3 className="text-lg font-medium mb-4">Account Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Full Name</p>
                    <p className="font-medium">{user?.displayName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{user?.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Role</p>
                    <p className="font-medium">Intern</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Account Status</p>
                    <p className="font-medium text-green-600">Active</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Settings</h1>
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-lg font-medium mb-4">Account Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" className="form-checkbox h-5 w-5 text-green-600" checked />
                    <span>Email notifications for new tasks</span>
                  </label>
                </div>
                
                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input type="checkbox" className="form-checkbox h-5 w-5 text-green-600" checked />
                    <span>Email notifications for task feedback</span>
                  </label>
                </div>
                
                <div className="pt-4">
                  <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                    Save Settings
                  </button>
                </div>
              </div>
              
              <div className="border-t mt-6 pt-6">
                <h2 className="text-lg font-medium mb-4 text-red-600">Danger Zone</h2>
                <button className="px-4 py-2 border border-red-300 text-red-600 rounded-md hover:bg-red-50">
                  Reset Password
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InternDashboard;