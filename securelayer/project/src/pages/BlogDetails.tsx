import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Calendar, User, ArrowLeft, Share2, Tag } from "lucide-react";
import {
  blogFirestoreService,
  BlogPost,
} from "../services/blogFirestoreService";
import toast from "react-hot-toast";

const BlogDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const loadBlog = async () => {
      if (!id) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const result = await blogFirestoreService.getBlogById(id);
        if (result.success && result.data) {
          // Only show published blogs on public page
          if (result.data.status === "published") {
            setBlog(result.data);
          } else {
            setError("Blog not found or not published");
          }
        } else {
          setError(result.error || "Blog not found");
        }
      } catch (error) {
        console.error("Error loading blog:", error);
        setError("An unexpected error occurred");
        toast.error("Failed to load blog");
      } finally {
        setLoading(false);
      }
    };

    loadBlog();
  }, [id]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: blog?.title,
        text: blog?.excerpt,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {error || "Blog Post Not Found"}
          </h1>
          <p className="text-gray-600 mb-8">
            {error || "The blog post you're looking for doesn't exist."}
          </p>
          <button
            onClick={() => navigate("/blog")}
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-red-600 to-blue-600 text-white rounded-lg hover:from-red-700 hover:to-blue-700"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Blog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-2 border-red-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate("/blog")}
            className="inline-flex items-center text-red-600 hover:text-red-700 font-medium"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Blog
          </button>
        </div>
      </div>

      {/* Blog Content */}
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {blog.imageUrl && (
            <div className="aspect-w-16 aspect-h-9">
              <img
                src={blog.imageUrl}
                alt={blog.title}
                className="w-full h-64 sm:h-80 object-cover"
              />
            </div>
          )}

          <div className="p-8 sm:p-12">
            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-gradient-to-r from-red-100 to-blue-100 text-red-800 text-sm font-medium">
                <Tag size={16} className="mr-2" />
                {blog.category}
              </span>

              <div className="flex items-center text-gray-600 text-sm">
                <Calendar size={16} className="mr-2" />
                {new Date(blog.publishDate).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>

              <div className="flex items-center text-gray-600 text-sm">
                <User size={16} className="mr-2" />
                {blog.author}
              </div>
            </div>

            {/* Title */}
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              {blog.title}
            </h1>

            {/* Excerpt */}
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              {blog.excerpt}
            </p>

            {/* Share Button */}
            <div className="flex items-center justify-between border-b border-gray-200 pb-8 mb-8">
              <div className="flex items-center space-x-4">
                <span className="text-gray-600 text-sm">
                  Share this article:
                </span>
                <button
                  onClick={handleShare}
                  className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 text-sm"
                >
                  <Share2 size={16} className="mr-2" />
                  Share
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="prose prose-lg max-w-none prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed">
              {blog.content.split("\n").map((paragraph, index) => (
                <p key={index} className="mb-6 text-gray-700 leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Author Card */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-center">
                <div className="bg-gradient-to-r from-red-100 to-blue-100 w-16 h-16 rounded-full flex items-center justify-center mr-4">
                  <User size={32} className="text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {blog.author}
                  </h3>
                  <p className="text-gray-600">
                    Security Expert at SecureLayer
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};

export default BlogDetails;
