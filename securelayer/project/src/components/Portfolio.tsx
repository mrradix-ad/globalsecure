import React, { useState } from 'react';
import { ExternalLink, Github, Filter, Eye } from 'lucide-react';

const Portfolio: React.FC = () => {
  const [filter, setFilter] = useState('All');
  const [hoveredProject, setHoveredProject] = useState<number | null>(null);

  const categories = ['All', 'AI/ML', 'Web Apps', 'Mobile', 'Data Analytics', 'E-commerce'];

  const projects = [
    {
      id: 1,
      title: "AI-Powered Customer Analytics",
      category: "AI/ML",
      description: "Machine learning platform that analyzes customer behavior and predicts purchasing patterns with 94% accuracy.",
      image: "https://images.pexels.com/photos/590020/pexels-photo-590020.jpeg?auto=compress&cs=tinysrgb&w=600",
      tags: ["Python", "TensorFlow", "React", "AWS"],
      demoUrl: "#",
      githubUrl: "#",
      metrics: ["94% Accuracy", "2M+ Data Points", "Real-time Processing"]
    },
    {
      id: 2,
      title: "Smart E-commerce Platform",
      category: "E-commerce",
      description: "Next-generation e-commerce solution with AI-driven product recommendations and dynamic pricing.",
      image: "https://images.pexels.com/photos/230544/pexels-photo-230544.jpeg?auto=compress&cs=tinysrgb&w=600",
      tags: ["Next.js", "Node.js", "MongoDB", "Stripe"],
      demoUrl: "#",
      githubUrl: "#",
      metrics: ["300% Sales Increase", "50K+ Users", "99.9% Uptime"]
    },
    {
      id: 3,
      title: "Healthcare Data Dashboard",
      category: "Data Analytics",
      description: "Real-time healthcare analytics dashboard processing patient data and generating insights for medical professionals.",
      image: "https://images.pexels.com/photos/159888/pexels-photo-159888.jpeg?auto=compress&cs=tinysrgb&w=600",
      tags: ["React", "D3.js", "Python", "PostgreSQL"],
      demoUrl: "#",
      githubUrl: "#",
      metrics: ["10+ Hospitals", "100K+ Patients", "Real-time Updates"]
    },
    {
      id: 4,
      title: "Fitness Tracking Mobile App",
      category: "Mobile",
      description: "Cross-platform mobile app with AI-powered workout recommendations and progress tracking.",
      image: "https://images.pexels.com/photos/4662438/pexels-photo-4662438.jpeg?auto=compress&cs=tinysrgb&w=600",
      tags: ["React Native", "Firebase", "TensorFlow Lite"],
      demoUrl: "#",
      githubUrl: "#",
      metrics: ["50K+ Downloads", "4.8★ Rating", "Daily Active Users: 15K"]
    },
    {
      id: 5,
      title: "Financial Portfolio Manager",
      category: "Web Apps",
      description: "Sophisticated web application for managing investment portfolios with AI-driven risk assessment.",
      image: "https://images.pexels.com/photos/186461/pexels-photo-186461.jpeg?auto=compress&cs=tinysrgb&w=600",
      tags: ["Vue.js", "Express.js", "Redis", "Chart.js"],
      demoUrl: "#",
      githubUrl: "#",
      metrics: ["$10M+ Managed", "500+ Users", "Advanced Analytics"]
    },
    {
      id: 6,
      title: "Smart City Traffic System",
      category: "AI/ML",
      description: "AI-powered traffic optimization system that reduces congestion and improves urban mobility.",
      image: "https://images.pexels.com/photos/380769/pexels-photo-380769.jpeg?auto=compress&cs=tinysrgb&w=600",
      tags: ["Python", "OpenCV", "TensorFlow", "IoT"],
      demoUrl: "#",
      githubUrl: "#",
      metrics: ["30% Traffic Reduction", "Smart Signals", "Real-time Monitoring"]
    }
  ];

  const filteredProjects = filter === 'All' 
    ? projects 
    : projects.filter(project => project.category === filter);

  return (
    <section id="portfolio" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Our <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Portfolio</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Explore our recent projects showcasing innovative solutions across various industries 
            and technologies.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 ${
                filter === category
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              <Filter className="w-4 h-4 inline mr-1" />
              {category}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group"
              onMouseEnter={() => setHoveredProject(project.id)}
              onMouseLeave={() => setHoveredProject(null)}
            >
              {/* Project Image */}
              <div className="relative overflow-hidden h-48">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                
                {/* Overlay */}
                <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-300 ${
                  hoveredProject === project.id ? 'opacity-100' : 'opacity-0'
                }`}>
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="flex space-x-2">
                      <button className="p-2 bg-white/90 hover:bg-white rounded-full transition-colors">
                        <ExternalLink className="w-4 h-4 text-gray-700" />
                      </button>
                      <button className="p-2 bg-white/90 hover:bg-white rounded-full transition-colors">
                        <Github className="w-4 h-4 text-gray-700" />
                      </button>
                      <button className="p-2 bg-white/90 hover:bg-white rounded-full transition-colors">
                        <Eye className="w-4 h-4 text-gray-700" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Category Badge */}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded-full">
                    {project.category}
                  </span>
                </div>
              </div>

              {/* Project Info */}
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {project.title}
                </h3>
                
                <p className="text-gray-600 mb-4 leading-relaxed text-sm">
                  {project.description}
                </p>

                {/* Metrics */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.metrics.map((metric, index) => (
                    <span key={index} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                      {metric}
                    </span>
                  ))}
                </div>

                {/* Technologies */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white text-sm font-medium rounded-lg transition-all duration-300 hover:scale-105">
                    View Project
                  </button>
                  <button className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors">
                    Code
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">Ready to Start Your Project?</h3>
            <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
              Let's discuss how we can help bring your vision to life with cutting-edge technology 
              and innovative solutions tailored to your needs.
            </p>
            <button className="px-8 py-3 bg-white hover:bg-gray-100 text-blue-600 font-semibold rounded-full transition-all duration-300 hover:scale-105">
              Start a Project
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Portfolio;