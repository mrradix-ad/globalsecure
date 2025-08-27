import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Plus, Edit, Trash2, Calendar, User, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  blogFirestoreService,
  BlogPost,
} from "../services/blogFirestoreService";
import toast from "react-hot-toast";

const BloggerDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    excerpt: "",
    category: "",
    imageUrl: "",
  });

  useEffect(() => {
    // Load blogs from Firestore
    const loadBlogs = async () => {
      if (!user?.uid) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      const result = await blogFirestoreService.getUserBlogs();
      if (result.success && result.data) {
        setBlogs(result.data);
      } else {
        setError(result.error || "Failed to load blogs");
        toast.error(result.error || "Failed to load blogs");
      }
      setLoading(false);
    };

    loadBlogs();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingBlog) {
        // Update existing blog
        const updates = {
          ...formData,
          author: user?.displayName || "Anonymous",
          status: "draft" as const, // Only admins can publish
        };

        const result = await blogFirestoreService.updateBlog(
          editingBlog.id,
          updates
        );
        if (result.success) {
          // Update local state
          const updatedBlogs = blogs.map((blog) =>
            blog.id === editingBlog.id ? { ...blog, ...updates } : blog
          );
          setBlogs(updatedBlogs);
          setEditingBlog(null);
          toast.success("Blog updated successfully!");
        } else {
          toast.error(result.error || "Failed to update blog");
        }
      } else {
        // Create new blog
        const newBlogData = {
          ...formData,
          author: user?.displayName || "Anonymous",
          publishDate: new Date().toISOString().split("T")[0],
          status: "draft" as const, // Only admins can publish
          userId: user?.uid || "",
        };

        const result = await blogFirestoreService.createBlog(newBlogData);
        if (result.success && result.data) {
          // Reload blogs to get the new one with proper ID
          const blogsResult = await blogFirestoreService.getUserBlogs();
          if (blogsResult.success && blogsResult.data) {
            setBlogs(blogsResult.data);
          }
          setIsCreating(false);
          toast.success("Blog created successfully!");
        } else {
          toast.error(result.error || "Failed to create blog");
        }
      }

      // Reset form
      setFormData({
        title: "",
        content: "",
        excerpt: "",
        category: "",
        imageUrl: "",
      });
    } catch (error) {
      console.error("Error in handleSubmit:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (blog: BlogPost) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title,
      content: blog.content,
      excerpt: blog.excerpt,
      category: blog.category,
      imageUrl: blog.imageUrl || "",
    });
    setIsCreating(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this blog post?")) {
      setLoading(true);

      try {
        const result = await blogFirestoreService.deleteBlog(id);
        if (result.success) {
          // Update local state
          const updatedBlogs = blogs.filter((blog) => blog.id !== id);
          setBlogs(updatedBlogs);
          toast.success("Blog deleted successfully!");
        } else {
          toast.error(result.error || "Failed to delete blog");
        }
      } catch (error) {
        console.error("Error deleting blog:", error);
        toast.error("An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  if (isCreating || editingBlog) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-blue-600 bg-clip-text text-transparent">
              {editingBlog ? "Edit Blog Post" : "Create New Blog Post"}
            </h2>
            <button
              onClick={() => {
                setIsCreating(false);
                setEditingBlog(null);
                setFormData({
                  title: "",
                  content: "",
                  excerpt: "",
                  category: "",
                  imageUrl: "",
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
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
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
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Cybersecurity">Cybersecurity</option>
                  <option value="AI & Machine Learning">
                    AI & Machine Learning
                  </option>
                  <option value="Web Development">Web Development</option>
                  <option value="Technology">Technology</option>
                  <option value="Business">Business</option>
                  <option value="Incident Response">Incident Response</option>
                  <option value="Penetration Testing">
                    Penetration Testing
                  </option>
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
                onChange={(e) =>
                  setFormData({ ...formData, imageUrl: e.target.value })
                }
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
                onChange={(e) =>
                  setFormData({ ...formData, excerpt: e.target.value })
                }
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
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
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
                disabled={loading}
                className="px-6 py-2 bg-gradient-to-r from-red-600 to-blue-600 text-white rounded-lg hover:from-red-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading
                  ? "Saving..."
                  : editingBlog
                  ? "Update Post"
                  : "Submit Post"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Blogger Header */}
      <header className="bg-gradient-to-r from-gray-900 via-black to-red-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-red-600 to-blue-600 p-2 rounded-lg mr-3">
                <User className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">
                Blogger{" "}
                <span className="bg-gradient-to-r from-red-400 to-blue-400 bg-clip-text text-transparent">
                  Dashboard
                </span>
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-200">
                Welcome, {user?.displayName}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-gradient-to-r from-red-600 to-blue-600 hover:from-red-700 hover:to-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <LogOut size={16} className="mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-blue-600 bg-clip-text text-transparent">
              My Blog Posts
            </h2>
            <button
              onClick={() => setIsCreating(true)}
              disabled={loading}
              className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-600 to-blue-600 text-white rounded-lg hover:from-red-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus size={20} className="mr-2" />
              New Post
            </button>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
              <span className="ml-2 text-gray-600">Loading blogs...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title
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
                      <div className="text-sm font-medium text-gray-900 max-w-xs truncate">
                        {blog.title}
                      </div>
                      <div className="text-sm text-gray-500 max-w-xs truncate">
                        {blog.excerpt}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {blog.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          blog.status === "published"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {blog.status}
                      </span>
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

          {blogs.length === 0 && !loading && (
            <div className="text-center py-12">
              <div className="bg-gradient-to-r from-red-100 to-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus size={32} className="text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No blog posts yet
              </h3>
              <p className="text-gray-500 mb-6">
                Get started by creating your first blog post.
              </p>
              <button
                onClick={() => setIsCreating(true)}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-red-600 to-blue-600 text-white rounded-lg hover:from-red-700 hover:to-blue-700"
              >
                <Plus size={20} className="mr-2" />
                Create First Post
              </button>
            </div>
          )}
          )}
        </div>
      </div>
    </div>
  );
};

export default BloggerDashboard;
