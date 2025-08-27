import React, { useState, useEffect } from 'react';
import { Briefcase, Plus, Edit, Trash2, CheckCircle, XCircle, Search, Filter } from 'lucide-react';
// Remove this line
// import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, addDoc, updateDoc, deleteDoc, query, orderBy, serverTimestamp } from 'firebase/firestore';
// Import shared instances
import { db, firebaseConfig } from '../firebase/config';
import toast from 'react-hot-toast';

// Remove this Firebase initialization
// const app = initializeApp(firebaseConfig);
// const db = getFirestore(app);

interface InternTask {
  id: string;
  title: string;
  description: string;
  deadline: string;
  status: 'pending' | 'completed' | 'overdue';
  assignedTo: string;
  assignedBy: string;
  assignedDate: any;
}

interface Intern {
  id: string;
  name: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
}

const InternTaskManager: React.FC = () => {
  const [tasks, setTasks] = useState<InternTask[]>([]);
  const [interns, setInterns] = useState<Intern[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentTask, setCurrentTask] = useState<InternTask | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    assignedTo: '',
  });
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTasks();
    fetchInterns();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const tasksRef = collection(db, 'intern_tasks');
      const q = query(tasksRef, orderBy('assignedDate', 'desc'));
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

  const fetchInterns = async () => {
    try {
      // In a real app, this would fetch from Firestore
      // For now, we'll use localStorage as per the existing pattern
      const storedInterns = JSON.parse(localStorage.getItem('interns') || '[]');
      const approvedInterns = storedInterns.filter((intern: any) => intern.status === 'approved');
      setInterns(approvedInterns);
    } catch (error) {
      console.error('Error fetching interns:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (isEditing && currentTask) {
        // Update existing task
        const taskRef = doc(db, 'intern_tasks', currentTask.id);
        await updateDoc(taskRef, {
          title: formData.title,
          description: formData.description,
          deadline: formData.deadline,
          assignedTo: formData.assignedTo,
        });
        
        toast.success('Task updated successfully');
      } else {
        // Create new task
        const { user } = JSON.parse(sessionStorage.getItem('authUser') || '{}');
        const assignedBy = user?.displayName || 'Admin';
        
        const taskData = {
          title: formData.title,
          description: formData.description,
          deadline: formData.deadline,
          assignedTo: formData.assignedTo,
          assignedBy,
          status: 'pending',
          assignedDate: serverTimestamp(),
        };
        
        await addDoc(collection(db, 'intern_tasks'), taskData);
        toast.success('Task assigned successfully');
      }
      
      // Reset form and state
      setFormData({
        title: '',
        description: '',
        deadline: '',
        assignedTo: '',
      });
      setIsCreating(false);
      setIsEditing(false);
      setCurrentTask(null);
      fetchTasks();
      
    } catch (error) {
      console.error('Error saving task:', error);
      toast.error('Failed to save task');
    }
  };

  const handleEdit = (task: InternTask) => {
    setCurrentTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      deadline: task.deadline,
      assignedTo: task.assignedTo,
    });
    setIsEditing(true);
    setIsCreating(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
      const taskRef = doc(db, 'intern_tasks', id);
      await deleteDoc(taskRef);
      
      toast.success('Task deleted successfully');
      fetchTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
      toast.error('Failed to delete task');
    }
  };

  const handleMarkComplete = async (id: string) => {
    try {
      const taskRef = doc(db, 'intern_tasks', id);
      await updateDoc(taskRef, { status: 'completed' });
      
      toast.success('Task marked as completed');
      fetchTasks();
    } catch (error) {
      console.error('Error updating task:', error);
      toast.error('Failed to update task');
    }
  };

  const filteredTasks = tasks.filter(task => {
    // Apply status filter
    if (filter !== 'all' && task.status !== filter) return false;
    
    // Apply search filter
    if (searchTerm && !(
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assignedTo.toLowerCase().includes(searchTerm.toLowerCase())
    )) return false;
    
    return true;
  });

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Intern Task Management</h1>
        <button
          onClick={() => setIsCreating(true)}
          className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center"
        >
          <Plus size={18} className="mr-1" />
          Assign New Task
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4 space-y-3 md:space-y-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent w-full md:w-64"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter size={18} className="text-gray-500" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-10">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading tasks...</p>
          </div>
        ) : filteredTasks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deadline</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTasks.map(task => (
                  <tr key={task.id}>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{task.title}</div>
                      <div className="text-sm text-gray-500">{task.description.substring(0, 50)}...</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{task.assignedTo}</div>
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
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        {task.status !== 'completed' && (
                          <button 
                            onClick={() => handleMarkComplete(task.id)}
                            className="text-green-600 hover:text-green-900"
                            title="Mark as Complete"
                          >
                            <CheckCircle size={18} />
                          </button>
                        )}
                        <button 
                          onClick={() => handleEdit(task)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit Task"
                        >
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(task.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete Task"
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
        ) : (
          <div className="text-center py-10">
            <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
            <p className="text-gray-500">Try changing your search or filter criteria.</p>
          </div>
        )}
      </div>

      {/* Create/Edit Task Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Task' : 'Assign New Task'}</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                  <input 
                    type="text" 
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea 
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 h-32"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                  <input 
                    type="date" 
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assign To</label>
                  <select
                    name="assignedTo"
                    value={formData.assignedTo}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                    required
                  >
                    <option value="">Select an intern</option>
                    {interns.map((intern) => (
                      <option key={intern.id} value={intern.name}>
                        {intern.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex justify-end space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                      setCurrentTask(null);
                      setFormData({
                        title: '',
                        description: '',
                        deadline: '',
                        assignedTo: '',
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center"
                  >
                    {loading ? (
                      <span className="inline-block h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin mr-2"></span>
                    ) : null}
                    {isEditing ? 'Update Task' : 'Assign Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternTaskManager;