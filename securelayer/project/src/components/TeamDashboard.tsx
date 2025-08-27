import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Settings, 
  BarChart3, 
  LogOut,
  Briefcase,
  Award,
  Users,
  FolderKanban
} from 'lucide-react';
import BlogManager from './BlogManager';
import SettingsManager from './SettingsManager';
import InternshipManager from './InternshipManager';
import CertificateManager from './CertificateManager';
import InternManager from './InternManager';
import ProjectManager from './ProjectManager';

const TeamDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleLogout = () => {
    logout();
    navigate('/team/login');
  };

  // Dashboard stats (sample data)
  const stats = [
    { title: 'Total Blogs', value: '24', icon: <FileText className="h-6 w-6 text-blue-500" /> },
    { title: 'Active Internships', value: '12', icon: <Briefcase className="h-6 w-6 text-green-500" /> },
    { title: 'Certificates Issued', value: '156', icon: <Award className="h-6 w-6 text-purple-500" /> },
    { title: 'Team Members', value: '8', icon: <Users className="h-6 w-6 text-red-500" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div className="w-64 bg-gray-900 text-white fixed h-full">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-xl font-semibold">Team Dashboard</h2>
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
            onClick={() => setActiveTab('blogs')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'blogs' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <FileText className="h-5 w-5 mr-3" />
            Blog Management
          </button>
          
          <button
            onClick={() => setActiveTab('projects')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'projects' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <FolderKanban className="h-5 w-5 mr-3" />
            Project Management
          </button>
          
          <button
            onClick={() => setActiveTab('internships')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'internships' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <Briefcase className="h-5 w-5 mr-3" />
            Internship Management
          </button>
          
          <button
            onClick={() => setActiveTab('interns')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'interns' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <Users className="h-5 w-5 mr-3" />
            Intern Approvals
          </button>
          
          <button
            onClick={() => setActiveTab('registered_interns')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'registered_interns' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <Users className="h-5 w-5 mr-3" />
            Registered Interns
          </button>
          
          <button
            onClick={() => setActiveTab('certificates')}
            className={`flex items-center px-4 py-3 w-full text-left ${activeTab === 'certificates' ? 'bg-gray-800' : 'hover:bg-gray-800'}`}
          >
            <Award className="h-5 w-5 mr-3" />
            Certificate Management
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
      <div className="ml-64 flex-1 p-6">
        {activeTab === 'dashboard' && (
          <div>
            <h1 className="text-2xl font-bold mb-6">Dashboard Overview</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, index) => (
                <div key={index} className="bg-white rounded-xl shadow-md p-6 flex items-center">
                  <div className="rounded-full p-3 bg-gray-100 mr-4">
                    {stat.icon}
                  </div>
                  <div>
                    <h3 className="text-gray-500 text-sm">{stat.title}</h3>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
              <p className="text-gray-500">Welcome to your team dashboard! You can manage blogs, projects, internships, certificates, and settings from here.</p>
            </div>
          </div>
        )}
        
        {activeTab === 'blogs' && <BlogManager />}
        {activeTab === 'projects' && <ProjectManager />}
        {activeTab === 'internships' && <InternshipManager />}
        {activeTab === 'interns' && <InternManager isAdmin={false} />}
        {activeTab === 'registered_interns' && <InternManager isAdmin={false} viewMode="registered" />}
        {activeTab === 'certificates' && <CertificateManager />}
        {activeTab === 'settings' && <SettingsManager />}
      </div>
    </div>
  );
};

export default TeamDashboard;