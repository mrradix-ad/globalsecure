import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Brain, Code, Database, Smartphone, Cloud, Shield, ArrowRight, CheckCircle } from 'lucide-react';

const Services: React.FC = () => {
  const [activeService, setActiveService] = useState(0);

  const services = [
    {
      icon: Brain,
      title: "AI & Machine Learning",
      shortDesc: "Custom AI solutions tailored to your business needs",
      longDesc: "Transform your business with cutting-edge artificial intelligence and machine learning solutions. From predictive analytics to natural language processing, we build AI systems that learn, adapt, and deliver measurable results.",
      features: [
        "Custom ML Model Development",
        "Natural Language Processing",
        "Computer Vision Systems",
        "Predictive Analytics",
        "AI Integration & Deployment"
      ],
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      link: "/services/cybersecurity",
      image: "https://images.pexels.com/photos/60504/security-protection-anti-virus-software-60504.jpeg?auto=compress&cs=tinysrgb&w=400"
    },
    {
      icon: Code,
      title: "Web Development",
      shortDesc: "Modern, responsive websites and applications",
      longDesc: "Create stunning, high-performance web applications using the latest technologies. Our development approach focuses on user experience, performance optimization, and scalable architecture that grows with your business.",
      features: [
        "React & Next.js Applications",
        "Progressive Web Apps (PWA)",
        "E-commerce Solutions",
        "API Development",
        "Performance Optimization"
      ],
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      link: "/services/web-development",
      image: "https://images.pexels.com/photos/11035380/pexels-photo-11035380.jpeg?auto=compress&cs=tinysrgb&w=400"
    },
    {
      icon: Database,
      title: "Data Analytics",
      shortDesc: "Turn your data into actionable insights",
      longDesc: "Unlock the hidden value in your data with advanced analytics and visualization. We help you make data-driven decisions through comprehensive analysis, reporting, and business intelligence solutions.",
      features: [
        "Data Visualization Dashboards",
        "Business Intelligence Reports",
        "Real-time Analytics",
        "Data Pipeline Development",
        "Statistical Analysis"
      ],
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      link: "/services/ai-ml",
      image: "https://images.pexels.com/photos/8386440/pexels-photo-8386440.jpeg?auto=compress&cs=tinysrgb&w=400"
    },
    {
      icon: Smartphone,
      title: "Mobile Development",
      shortDesc: "Native and cross-platform mobile applications",
      longDesc: "Reach your customers wherever they are with powerful mobile applications. We develop native iOS and Android apps, as well as cross-platform solutions that deliver consistent experiences across all devices.",
      features: [
        "Native iOS & Android Apps",
        "Cross-platform Development",
        "Mobile UI/UX Design",
        "App Store Optimization",
        "Push Notifications & Analytics"
      ],
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      image: "https://images.pexels.com/photos/4662438/pexels-photo-4662438.jpeg?auto=compress&cs=tinysrgb&w=400"
    },
    {
      icon: Cloud,
      title: "Cloud Solutions",
      shortDesc: "Scalable cloud infrastructure and deployment",
      longDesc: "Leverage the power of cloud computing to scale your applications and reduce infrastructure costs. We design and implement robust cloud architectures that ensure reliability, security, and performance.",
      features: [
        "Cloud Architecture Design",
        "AWS & Azure Deployment",
        "Container Orchestration",
        "Auto-scaling Solutions",
        "Cloud Security Implementation"
      ],
      color: "from-teal-500 to-teal-600",
      bgColor: "bg-teal-50",
      image: "https://images.pexels.com/photos/325229/pexels-photo-325229.jpeg?auto=compress&cs=tinysrgb&w=400"
    },
    {
      icon: Shield,
      title: "Cybersecurity",
      shortDesc: "Protect your digital assets and data",
      longDesc: "Safeguard your business with comprehensive cybersecurity solutions. We implement robust security measures, conduct vulnerability assessments, and provide ongoing monitoring to protect against evolving threats.",
      features: [
        "Security Audits & Assessments",
        "Penetration Testing",
        "Data Encryption Solutions",
        "Compliance Management",
        "24/7 Security Monitoring"
      ],
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50",
      image: "https://images.pexels.com/photos/60504/security-protection-anti-virus-software-60504.jpeg?auto=compress&cs=tinysrgb&w=400"
    }
  ];

  // Extract the active service icon component
  const ActiveIcon = services[activeService].icon;

  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Our <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Services</span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Comprehensive technology solutions designed to accelerate your business growth 
            and digital transformation journey.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          {services.map((service, index) => (
            <div
              key={index}
              onClick={() => setActiveService(index)}
              className={`relative p-6 rounded-2xl cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl group ${
                activeService === index 
                  ? `${service.bgColor} shadow-lg scale-105` 
                  : 'bg-gray-50 hover:bg-gray-100'
              }`}
            >
              <img 
                src={service.image} 
                alt={service.title}
                className="w-full h-32 object-cover rounded-lg mb-4"
              />
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <service.icon className="w-6 h-6 text-white" />
              </div>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {service.title}
              </h3>
              
              <p className="text-gray-600 mb-4 leading-relaxed">
                {service.shortDesc}
              </p>
              
              <Link 
                to={service.link || '#'}
                className={`inline-flex items-center text-sm font-medium transition-colors ${
                  activeService === index 
                    ? 'text-purple-600' 
                    : 'text-gray-500 group-hover:text-purple-600'
              }`}>
                Learn More
                <ArrowRight className="ml-1 w-4 h-4" />
              </Link>

              {activeService === index && (
                <div className="absolute -top-2 -right-2 w-4 h-4 bg-blue-600 rounded-full animate-pulse" />
              )}
            </div>
          ))}
        </div>

        {/* Active Service Details */}
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 lg:p-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            
            {/* Service Description */}
            <div>
              <div className="flex items-center mb-6">
                <div className={`w-16 h-16 rounded-xl bg-gradient-to-r ${services[activeService].color} flex items-center justify-center mr-4`}>
                  <ActiveIcon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-gray-900">
                  {services[activeService].title}
                </h3>
              </div>
              
              <p className="text-gray-600 leading-relaxed mb-8 text-lg">
                {services[activeService].longDesc}
              </p>
              
              <Link 
                to={services[activeService].link || '#'}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold rounded-full transition-all duration-300 hover:scale-105 hover:shadow-lg"
              >
                Get Started
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </div>

            {/* Features List */}
            <div>
              <h4 className="text-xl font-semibold text-gray-900 mb-6">What's Included:</h4>
              <div className="space-y-4">
                {services[activeService].features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
              
              {/* Process Steps */}
              <div className="mt-8 p-6 bg-white rounded-xl shadow-sm">
                <h5 className="font-semibold text-gray-900 mb-4">Our Process</h5>
                <div className="space-y-3">
                  {[
                    "Discovery & Requirements Analysis",
                    "Strategy & Planning",
                    "Development & Implementation", 
                    "Testing & Quality Assurance",
                    "Deployment & Ongoing Support"
                  ].map((step, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-6 h-6 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center text-xs font-bold">
                        {index + 1}
                      </div>
                      <span className="text-sm text-gray-600">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;