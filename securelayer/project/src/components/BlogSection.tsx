import React, { useState, useEffect } from 'react';
import { Calendar, User, Clock, ArrowRight, Lightbulb, TrendingUp } from 'lucide-react';

const BlogSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [featuredPost, setFeaturedPost] = useState(0);

  const categories = ['All', 'AI/ML', 'Web Development', 'Tech Trends', 'Tutorials'];

  const blogPosts = [
    {
      id: 1,
      title: "The Future of AI in Business: Trends for 2024",
      excerpt: "Explore how artificial intelligence is reshaping business operations and creating new opportunities across industries.",
      content: "Artificial intelligence continues to evolve at a rapid pace, fundamentally changing how businesses operate...",
      category: "AI/ML",
      author: "Sarah Johnson",
      date: "March 15, 2024",
      readTime: "8 min read",
      image: "https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=800",
      tags: ["Artificial Intelligence", "Business Strategy", "Technology Trends"],
      featured: true
    },
    {
      id: 2,
      title: "Building Scalable React Applications: Best Practices",
      excerpt: "Learn essential patterns and techniques for creating maintainable and scalable React applications.",
      content: "When building large-scale React applications, following best practices becomes crucial for long-term success...",
      category: "Web Development",
      author: "Mike Chen",
      date: "March 12, 2024",
      readTime: "6 min read",
      image: "https://images.pexels.com/photos/11035380/pexels-photo-11035380.jpeg?auto=compress&cs=tinysrgb&w=800",
      tags: ["React", "JavaScript", "Frontend Development"],
      featured: false
    },
    {
      id: 3,
      title: "Machine Learning Model Deployment: A Complete Guide",
      excerpt: "Step-by-step guide to deploying machine learning models in production environments.",
      content: "Deploying machine learning models to production requires careful consideration of various factors...",
      category: "AI/ML",
      author: "Dr. Emily Rodriguez",
      date: "March 10, 2024",
      readTime: "12 min read",
      image: "https://images.pexels.com/photos/8386434/pexels-photo-8386434.jpeg?auto=compress&cs=tinysrgb&w=800",
      tags: ["Machine Learning", "DevOps", "Python"],
      featured: false
    },
    {
      id: 4,
      title: "The Rise of No-Code/Low-Code Platforms",
      excerpt: "How no-code and low-code platforms are democratizing software development.",
      content: "The emergence of no-code and low-code platforms is transforming the software development landscape...",
      category: "Tech Trends",
      author: "Alex Thompson",
      date: "March 8, 2024",
      readTime: "5 min read",
      image: "https://images.pexels.com/photos/574071/pexels-photo-574071.jpeg?auto=compress&cs=tinysrgb&w=800",
      tags: ["No-Code", "Low-Code", "Development Tools"],
      featured: false
    },
    {
      id: 5,
      title: "API Security Best Practices for Modern Applications",
      excerpt: "Essential security measures to protect your APIs from common vulnerabilities and attacks.",
      content: "API security is paramount in today's interconnected digital ecosystem...",
      category: "Tutorials",
      author: "Lisa Wang",
      date: "March 5, 2024",
      readTime: "10 min read",
      image: "https://images.pexels.com/photos/60504/security-protection-anti-virus-software-60504.jpeg?auto=compress&cs=tinysrgb&w=800",
      tags: ["Security", "API", "Backend Development"],
      featured: false
    },
    {
      id: 6,
      title: "Quantum Computing: The Next Frontier",
      excerpt: "Understanding quantum computing and its potential impact on various industries.",
      content: "Quantum computing represents a paradigm shift in computational power and problem-solving capabilities...",
      category: "Tech Trends",
      author: "Dr. Robert Kim",
      date: "March 3, 2024",
      readTime: "15 min read",
      image: "https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=800",
      tags: ["Quantum Computing", "Future Technology", "Research"],
      featured: false
    }
  ];

  const filteredPosts = selectedCategory === 'All' 
    ? blogPosts 
    : blogPosts.filter(post => post.category === selectedCategory);

  const featuredPosts = blogPosts.filter(post => post.featured);

  useEffect(() => {
    const interval = setInterval(() => {
      setFeaturedPost((prev) => (prev + 1) % featuredPosts.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [featuredPosts.length]);

  const generateAIContent = () => {
    // Simulate AI-generated blog post
    const aiTopics = [
      "Automated Code Review with AI",
      "Natural Language to SQL: The Future of Database Queries",
      "AI-Powered UX Design: Personalization at Scale",
      "Ethical AI: Building Responsible Machine Learning Systems"
    ];
    
    const randomTopic = aiTopics[Math.floor(Math.random() * aiTopics.length)];
    alert(`AI Content Generator: Creating new blog post about "${randomTopic}"`);
  };

  return (
    <section id="blog" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Latest <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Insights</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Stay updated with the latest trends, tutorials, and insights in technology and AI.
          </p>
        </div>

        {/* AI Content Generator */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-12 border border-blue-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">AI Content Generator</h3>
                <p className="text-gray-600 text-sm">Generate fresh blog content with AI assistance</p>
              </div>
            </div>
            <button
              onClick={generateAIContent}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all duration-300 hover:scale-105"
            >
              Generate Content
            </button>
          </div>
        </div>

        {/* Featured Post */}
        {featuredPosts.length > 0 && (
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <TrendingUp className="w-6 h-6 mr-2 text-blue-600" />
              Featured Article
            </h3>
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
              <div className="grid lg:grid-cols-2 gap-8 items-center">
                <div>
                  <span className="inline-block px-3 py-1 bg-white/20 rounded-full text-sm font-medium mb-4">
                    {featuredPosts[featuredPost].category}
                  </span>
                  <h4 className="text-2xl sm:text-3xl font-bold mb-4">
                    {featuredPosts[featuredPost].title}
                  </h4>
                  <p className="text-blue-100 mb-6 leading-relaxed">
                    {featuredPosts[featuredPost].excerpt}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-blue-200 mb-6">
                    <span className="flex items-center">
                      <User className="w-4 h-4 mr-1" />
                      {featuredPosts[featuredPost].author}
                    </span>
                    <span className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      {featuredPosts[featuredPost].date}
                    </span>
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      {featuredPosts[featuredPost].readTime}
                    </span>
                  </div>
                  <button className="inline-flex items-center px-6 py-3 bg-white hover:bg-gray-100 text-blue-600 font-semibold rounded-lg transition-all duration-300 hover:scale-105">
                    Read Article
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </button>
                </div>
                <div className="relative">
                  <img
                    src={featuredPosts[featuredPost].image}
                    alt={featuredPosts[featuredPost].title}
                    className="w-full h-64 object-cover rounded-xl shadow-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 ${
                selectedCategory === category
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Blog Posts Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.slice(1).map((post) => (
            <article key={post.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden group">
              
              {/* Post Image */}
              <div className="relative h-48 overflow-hidden">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-full">
                    {post.category}
                  </span>
                </div>
              </div>

              {/* Post Content */}
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                  {post.title}
                </h3>
                
                <p className="text-gray-600 mb-4 text-sm leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>

                {/* Post Meta */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <span className="flex items-center">
                    <User className="w-3 h-3 mr-1" />
                    {post.author}
                  </span>
                  <span className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {post.readTime}
                  </span>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {post.tags.slice(0, 2).map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Read More Button */}
                <button className="w-full px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm font-medium rounded-lg transition-all duration-300 hover:scale-105 flex items-center justify-center">
                  Read More
                  <ArrowRight className="ml-2 w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Newsletter Signup */}
        <div className="mt-16 bg-gray-50 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Stay in the Loop</h3>
          <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
            Get the latest insights, tutorials, and industry news delivered straight to your inbox.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all duration-300 hover:scale-105">
              Subscribe
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BlogSection;