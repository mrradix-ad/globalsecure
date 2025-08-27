import React, { useState, useEffect } from 'react';
import { Users, Target, Award, TrendingUp, Brain, Zap } from 'lucide-react';

const About: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [counters, setCounters] = useState({
    experience: 0,
    clients: 0,
    projects: 0,
    satisfaction: 0
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Animate counters
          const targets = { experience: 10, clients: 250, projects: 500, satisfaction: 98 };
          const duration = 2000;
          const steps = 60;
          const stepTime = duration / steps;
          
          Object.keys(targets).forEach((key) => {
            const target = targets[key as keyof typeof targets];
            const increment = target / steps;
            let current = 0;
            
            const timer = setInterval(() => {
              current += increment;
              if (current >= target) {
                current = target;
                clearInterval(timer);
              }
              setCounters(prev => ({ ...prev, [key]: Math.round(current) }));
            }, stepTime);
          });
        }
      },
      { threshold: 0.3 }
    );

    const element = document.querySelector('#about');
    if (element) observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const values = [
    {
      icon: Brain,
      title: "AI-First Approach",
      description: "We integrate artificial intelligence into every solution, ensuring your business stays ahead of technological advancement."
    },
    {
      icon: Zap,
      title: "Lightning Performance",
      description: "Our optimized systems deliver exceptional speed and efficiency, maximizing productivity and user satisfaction."
    },
    {
      icon: Target,
      title: "Precision Focus",
      description: "Every project is tailored to meet your specific needs, delivering exactly what your business requires for success."
    },
    {
      icon: Award,
      title: "Proven Excellence",
      description: "Award-winning solutions backed by years of experience and a track record of successful implementations."
    }
  ];

  const stats = [
    { key: 'experience', value: counters.experience, suffix: '+', label: 'Years Experience' },
    { key: 'clients', value: counters.clients, suffix: '+', label: 'Happy Clients' },
    { key: 'projects', value: counters.projects, suffix: '+', label: 'Projects Delivered' },
    { key: 'satisfaction', value: counters.satisfaction, suffix: '%', label: 'Satisfaction Rate' }
  ];

  return (
    <section id="about" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className={`text-center mb-16 transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            About <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">LayerTech</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            We are a forward-thinking technology company specializing in AI-powered solutions 
            that transform businesses and drive innovation across industries.
          </p>
        </div>

        {/* Stats */}
        <div className={`grid grid-cols-2 lg:grid-cols-4 gap-8 mb-20 transition-all duration-1000 delay-200 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}>
          {stats.map((stat, index) => (
            <div key={stat.key} className="text-center">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-blue-600 mb-2">
                {stat.value}{stat.suffix}
              </div>
              <div className="text-gray-600 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-16 items-center mb-20">
          
          {/* Text Content */}
          <div className={`transition-all duration-1000 delay-400 ${
            isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-10'
          }`}>
            <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6">
              Pioneering the Future of Technology
            </h3>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Founded on the principle that artificial intelligence should enhance human potential, 
              LayerTech has been at the forefront of technological innovation for over a decade. 
              We combine deep technical expertise with creative problem-solving to deliver solutions 
              that not only meet today's challenges but anticipate tomorrow's opportunities.
            </p>
            <p className="text-gray-600 mb-8 leading-relaxed">
              Our team of experts specializes in cutting-edge technologies including machine learning, 
              natural language processing, computer vision, and advanced data analytics. We believe 
              in building technology that is not just powerful, but also intuitive and accessible.
            </p>
            
            {/* Mission Statement */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-xl border-l-4 border-blue-500">
              <h4 className="font-semibold text-gray-900 mb-2">Our Mission</h4>
              <p className="text-gray-700">
                To democratize artificial intelligence and make advanced technology accessible to 
                businesses of all sizes, empowering them to compete and thrive in the digital age.
              </p>
            </div>
          </div>

          {/* Team Image Placeholder */}
          <div className={`transition-all duration-1000 delay-600 ${
            isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
          }`}>
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-8 text-white">
                <Users className="w-16 h-16 mb-4 opacity-20" />
                <h4 className="text-xl font-bold mb-2">Expert Team</h4>
                <p className="text-blue-100 mb-4">
                  Our diverse team of AI specialists, software engineers, and business strategists 
                  work collaboratively to deliver exceptional results.
                </p>
                <div className="flex items-center space-x-4">
                  <div className="text-2xl font-bold">15+</div>
                  <div className="text-blue-200">Team Members</div>
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-yellow-400 rounded-full opacity-20" />
              <div className="absolute -top-4 -left-4 w-16 h-16 bg-pink-400 rounded-full opacity-20" />
            </div>
          </div>
        </div>

        {/* Values Grid */}
        <div className={`grid sm:grid-cols-2 lg:grid-cols-4 gap-8 transition-all duration-1000 delay-800 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}>
          {values.map((value, index) => (
            <div key={index} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <value.icon className="w-6 h-6 text-white" />
              </div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">{value.title}</h4>
              <p className="text-gray-600 text-sm leading-relaxed">{value.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;