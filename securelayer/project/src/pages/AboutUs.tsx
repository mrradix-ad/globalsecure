import React from "react";
import { motion } from "framer-motion";
import {
  Shield,
  Users,
  Award,
  Target,
  Eye,
  Heart,
  Linkedin,
  Github,
} from "lucide-react";

const AboutUs: React.FC = () => {
  const stats = [
    { number: "10+", label: "Years Experience" },
    { number: "2300+", label: "Students Trained" },
    { number: "1500+", label: "Certificates Issued" },
    { number: "150+", label: "Partner Companies" },
  ];

  const team = [
    {
      name: "ANKIT CHAUDHARI ",
      role: "CEO & FOUNDER",
      expertise: "CYBER SECURITY EXPERT",
      image:
        "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=300",
      linkedin: "#",
      github: "#",
    },
    {
      name: "ANUJ CHAUDHARI",
      role: "CO FOUNDER",
      expertise: "CYBER SECURITY",
      image:
        "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300",
      linkedin: "#",
      github: "#",
    },
    {
      name: "ROHIT YADAV",
      role: "HEAD OF RESEARCH",
      expertise: "CYBER SECURITY & DATA ANALYTICS",
      image:
        "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=300",
      linkedin: "#",
      github: "#",
    },
    {
      name: "SRI NANDINI",
      role: "LEAD DEVELOPER",
      expertise: "Full-Stack Development",
      image:
        "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=300",
      linkedin: "#",
      github: "#",
    },
  ];

  const values = [
    {
      icon: Shield,
      title: "Security First",
      description:
        "We prioritize cybersecurity in everything we do, ensuring our students learn the latest security practices and protocols.",
    },
    {
      icon: Users,
      title: "Student Success",
      description:
        "Our students' success is our primary goal. We provide comprehensive support from learning to job placement.",
    },
    {
      icon: Award,
      title: "Excellence",
      description:
        "We maintain the highest standards in education, certification, and industry partnerships.",
    },
    {
      icon: Heart,
      title: "Innovation",
      description:
        "We continuously evolve our curriculum to include the latest technologies and industry trends.",
    },
  ];

  const clients = [
    "TechCorp Solutions",
    "CyberGuard Inc.",
    "DataFlow Systems",
    "SecureNet Technologies",
    "CloudSafe Solutions",
    "InfoShield Corp",
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            About{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Global Securelayer X
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Leading the future of cybersecurity and technology education through
            innovative training programs, hands-on experience, and industry
            partnerships.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-20"
        >
          {stats.map((stat, index) => (
            <div key={index} className="text-center">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-blue-600 mb-2">
                {stat.number}
              </div>
              <div className="text-gray-600 font-medium">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Mission & Vision */}
        <div className="grid lg:grid-cols-2 gap-16 mb-20">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg p-8"
          >
            <div className="flex items-center mb-6">
              <Target className="w-8 h-8 text-blue-600 mr-3" />
              <h2 className="text-2xl font-bold text-gray-900">Our Mission</h2>
            </div>
            <p className="text-gray-600 leading-relaxed mb-6">
              To bridge the gap between academic learning and industry
              requirements by providing comprehensive, hands-on training in
              cybersecurity, AI/ML, and emerging technologies. We empower
              individuals to build successful careers in the rapidly evolving
              tech landscape.
            </p>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-blue-800 font-medium">
                "Empowering the next generation of tech professionals through
                practical education and real-world experience."
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="bg-white rounded-2xl shadow-lg p-8"
          >
            <div className="flex items-center mb-6">
              <Eye className="w-8 h-8 text-purple-600 mr-3" />
              <h2 className="text-2xl font-bold text-gray-900">Our Vision</h2>
            </div>
            <p className="text-gray-600 leading-relaxed mb-6">
              To become the global leader in cybersecurity and technology
              education, creating a secure digital future through skilled
              professionals who can tackle tomorrow's challenges. We envision a
              world where cybersecurity expertise is accessible to all.
            </p>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-purple-800 font-medium">
                "Building a secure digital future, one professional at a time."
              </p>
            </div>
          </motion.div>
        </div>

        {/* Values */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="mb-20"
        >
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Our Core Values
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-2xl shadow-lg text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <value.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {value.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Team */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1 }}
          className="mb-20"
        >
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Meet Our Team
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
              >
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {member.name}
                  </h3>
                  <p className="text-blue-600 font-medium mb-1">
                    {member.role}
                  </p>
                  <p className="text-gray-600 text-sm mb-4">
                    {member.expertise}
                  </p>

                  <div className="flex space-x-3">
                    <a
                      href={member.linkedin}
                      className="w-8 h-8 bg-blue-100 hover:bg-blue-200 rounded-full flex items-center justify-center transition-colors"
                    >
                      <Linkedin className="w-4 h-4 text-blue-600" />
                    </a>
                    <a
                      href={member.github}
                      className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                    >
                      <Github className="w-4 h-4 text-gray-600" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Trusted By */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          className="bg-white rounded-2xl shadow-lg p-8 text-center"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-8">
            Trusted by Leading Companies
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 items-center">
            {clients.map((client, index) => (
              <div key={index} className="text-gray-600 font-medium text-sm">
                {client}
              </div>
            ))}
          </div>

          <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Industry Recognition
            </h3>
            <p className="text-gray-600">
              Global Securelayer X has been recognized as a leading
              cybersecurity training provider by industry associations and has
              partnerships with major technology companies for curriculum
              development and job placement.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AboutUs;
