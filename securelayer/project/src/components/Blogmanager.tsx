import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Calendar, User } from 'lucide-react';

interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  author: string;
  publishDate: string;
  status: 'draft' | 'published';
  imageUrl?: string;
  category: string;
}

const BlogManager: React.FC = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    author: '',
    category: '',
    imageUrl: '',
    status: 'draft' as 'draft' | 'published'
  });

  useEffect(() => {
    // Load blogs from localStorage
    const savedBlogs = localStorage.getItem('blogPosts');
    if (savedBlogs) {
      setBlogs(JSON.parse(savedBlogs));
    } else {
      // Initialize with some sample data
      const sampleBlogs: BlogPost[] = [
        {
          id: '1',
          title: 'The Future of Cybersecurity in 2025',
          content: 'As we advance into 2025, the cybersecurity landscape continues to evolve at an unprecedented pace. Organizations face increasingly sophisticated threats that require innovative defense strategies. Machine learning and AI-driven security solutions are becoming essential tools in the fight against cybercrime.\n\nThe integration of zero-trust architecture is no longer optional but a necessity for modern enterprises. This approach assumes that threats can come from anywhere and verifies every user and device before granting access to systems.\n\nQuantum computing presents both opportunities and challenges for cybersecurity. While it promises to revolutionize encryption methods, it also poses risks to current cryptographic standards. Organizations must prepare for this quantum future by implementing quantum-resistant encryption methods.',
          excerpt: 'Exploring the latest trends and challenges in cybersecurity for 2025, including AI-driven threats and quantum computing impacts.',
          author: 'Dr. Sarah Mitchell',
          publishDate: '2025-01-15',
          status: 'published',
          category: 'Cybersecurity',
          imageUrl: 'https://images.pexels.com/photos/60504/security-protection-anti-virus-software-60504.jpeg?auto=compress&cs=tinysrgb&w=800'
        },
        {
          id: '2',
          title: 'AI-Powered Threat Detection: Game Changer for Enterprise Security',
          content: 'Artificial Intelligence is revolutionizing how organizations detect and respond to security threats. Traditional signature-based detection methods are no longer sufficient against modern, polymorphic malware and sophisticated attack vectors.\n\nMachine learning algorithms can analyze vast amounts of network traffic and user behavior data to identify anomalies that might indicate a security breach. These systems learn from historical data and adapt to new threat patterns in real-time.\n\nImplementing AI-powered security solutions requires careful planning and integration with existing security infrastructure. Organizations must also consider the challenges of false positives and the need for skilled personnel to manage these advanced systems.',
          excerpt: 'How artificial intelligence is transforming threat detection and response capabilities in modern enterprise environments.',
          author: 'Michael Rodriguez',
          publishDate: '2025-01-12',
          status: 'published',
          category: 'AI & Machine Learning',
          imageUrl: 'https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=800'
        }
      ];
      setBlogs(sampleBlogs);
      localStorage.setItem('blogPosts', JSON.stringify(sampleBlogs));
    }
  }, []);

  const saveBlogsToStorage = (updatedBlogs: BlogPost[]) => {
    localStorage.setItem('blogPosts', JSON.stringify(updatedBlogs));
    setBlogs(updatedBlogs);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingBlog) {
      // Update existing blog
      const updatedBlogs = blogs.map(blog =>
        blog.id === editingBlog.id
          ? { 
              ...blog, 
              ...formData, 
              status: formData.status as 'draft' | 'published', 
              publishDate: editingBlog.publishDate 
            } as BlogPost
          : blog
      );
      saveBlogsToStorage(updatedBlogs);
      setEditingBlog(null);
    } else {
      // Create new blog
      const newBlog: BlogPost = {
        id: Date.now().toString(),
        ...formData,
        publishDate: new Date().toISOString().split('T')[0]
      };
      const updatedBlogs = [...blogs, newBlog];
      saveBlogsToStorage(updatedBlogs);
      setIsCreating(false);
    }

    // Reset form
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      author: '',
      category: '',
      imageUrl: '',
      status: 'draft'
    });
  };

  const handleEdit = (blog: BlogPost) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      content: blog.content,
      excerpt: blog.excerpt,
      author: blog.author,
      category: blog.category,
      imageUrl: blog.imageUrl || '',
      status: blog.status
    });
    setIsCreating(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      const updatedBlogs = blogs.filter(blog => blog.id !== id);
      saveBlogsToStorage(updatedBlogs);
    }
  };

  const toggleStatus = (id: string) => {
    const updatedBlogs = blogs.map(blog =>
      blog.id === id
        ? { ...blog, status: (blog.status === 'published' ? 'draft' : 'published') as 'draft' | 'published' }
        : blog
    );
    saveBlogsToStorage(updatedBlogs);
  };

  if (isCreating || editingBlog) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-blue-600 bg-clip-text text-transparent">
            {editingBlog ? 'Edit Blog Post' : 'Create New Blog Post'}
          </h2>
          <button
            onClick={() => {
              setIsCreating(false);
              setEditingBlog(null);
              setFormData({
                title: '',
                content: '',
                excerpt: '',
                author: '',
                category: '',
                imageUrl: '',
                status: 'draft'
              });
            }}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              >
                <option value="">Select Category</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="AI & Machine Learning">AI & Machine Learning</option>
                <option value="Web Development">Web Development</option>
                <option value="Technology">Technology</option>
                <option value="Business">Business</option>
                <option value="Incident Response">Incident Response</option>
                <option value="Penetration Testing">Penetration Testing</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Author *
              </label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'published' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Featured Image URL
            </label>
            <input
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Excerpt *
            </label>
            <textarea
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Brief description of the blog post..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Content *
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              rows={15}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              placeholder="Write your blog content here..."
              required
            />
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditingBlog(null);
              }}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-red-600 to-blue-600 text-white rounded-lg hover:from-red-700 hover:to-blue-700"
            >
              {editingBlog ? 'Update Post' : 'Create Post'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-blue-600 bg-clip-text text-transparent">
          Blog Management
        </h2>
        <button
          onClick={() => setIsCreating(true)}
          className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-600 to-blue-600 text-white rounded-lg hover:from-red-700 hover:to-blue-700"
        >
          <Plus size={20} className="mr-2" />
          New Post
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Author
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {blogs.map((blog) => (
              <tr key={blog.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900 max-w-xs truncate">{blog.title}</div>
                  <div className="text-sm text-gray-500 max-w-xs truncate">{blog.excerpt}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <User size={16} className="text-gray-400 mr-2" />
                    <div className="text-sm text-gray-900">{blog.author}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                    {blog.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => toggleStatus(blog.id)}
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      blog.status === 'published'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {blog.status}
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar size={16} className="mr-2" />
                    {blog.publishDate}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleEdit(blog)}
                      className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(blog.id)}
                      className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {blogs.length === 0 && (
        <div className="text-center py-12">
          <div className="bg-gradient-to-r from-red-100 to-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus size={32} className="text-red-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No blog posts yet</h3>
          <p className="text-gray-500 mb-6">Get started by creating your first blog post.</p>
          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-600 to-blue-600 text-white rounded-lg hover:from-red-700 hover:to-blue-700"
          >
            <Plus size={20} className="mr-2" />
            Create First Post
          </button>
        </div>
      )}
    </div>
  );
};

export default BlogManager;