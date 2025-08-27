import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Mail, Phone, Linkedin, Github, Award, BookOpen, Users, } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TeamMember {
  id: number;
  name: string;
  role: string;
  department: string;
  expertise: string[];
  image: string;
  bio: string;
  experience: string;
  education: string[];
  certifications: string[];
  achievements: string[];
  projects: string[];
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  website: string;
  joinDate: string;
  specialties: string[];
}

const Team: React.FC = () => {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const teamMembers: TeamMember[] = [
    {
      id: 1,
      name: "ANKIT CHAUDHARI",
      role: "CEO & Founder",
      department: "Cyber security and penetration testing",
      expertise: ["Cybersecurity Strategy", "Risk Management", "Business Development"],
      image: "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400",
      bio: "Mr. Ankit Chaudhari is a renowned cybersecurity expert with over 5 years of experience in the field. She founded SecureLayer with the vision of bridging the gap between academic cybersecurity knowledge and real-world industry needs. Her expertise spans across enterprise security architecture, risk assessment, and cybersecurity policy development.",
      experience: "5+ years in Cybersecurity and Business Leadership",
      education: [
        "B.Tech. in Computer Science - Delhi University",
      ],
      certifications: [
        "CISSP (Certified Information Systems Security Professional)",
        "CISM (Certified Information Security Manager)",
        "CEH (Certified Ethical Hacker)",
        "PMP (Project Management Professional)"
      ],
      achievements: [
        "Founded GLOBAL SECURE LAYER X PVT.LTD in 2025",
        "Published 5+ research papers in cybersecurity",
        "Keynote speaker at RSA Conference 2023",
        "Winner of 'Cybersecurity Leader of the Year' 2024"
      ],
      email: "Ankitchaudharijj@gmail.com",
      phone: "+91 8929031413",
      linkedin: "https://linkedin.com/in/sarahjohnson",
      github: "https://github.com/sarahjohnson",
      website: "https://sarahjohnson.com",
      joinDate: "January 2025",
      specialties: ["Strategic Planning", "Team Leadership", "Industry Relations"],
      projects: []
    },
    {
      id: 2,
      name: "ROHIT YADAV",
      role: "CTO & Head of VAPT",
      department: "Penetration Testing and Vulnerability Assessment",
      expertise: ["Penetration Testing", "Machine Learning", "Data Science"],
      image: "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=400",
      bio: "Professor Rohit Yadav brings cutting-edge AI and machine learning expertise to Global SecureLayer x. With a background in both academia and industry, he leads our AI/ML initiatives and research programs. His work focuses on applying artificial intelligence to cybersecurity challenges and developing intelligent threat detection systems.",
      experience: "5+ years in VAPT and Academic Research",
      education: [
        "Ph.D. in Artificial Intelligence - Carnegie Mellon University",
      ],
      certifications: [
        "CEH (Certified Ethical Hacker) ",
      ],
      achievements: [
        "Published 4+ papers in AI/ML conferences",
        "Led development of award-winning AI security platform",
        "Guest lecturer at top universities",
        "Patent holder for 8 AI-related innovations"
      ],
      email: "michael.chen@securelayer.com",
      phone: "+1 (555) 234-5678",
      linkedin: "https://linkedin.com/in/michaelchen",
      github: "https://github.com/michaelchen",
      website: "https://michaelchen.ai",
      joinDate: "March 2015",
      specialties: ["Deep Learning", "Computer Vision", "NLP"],
      projects: []
    },
    {
      id: 3,
      name: "Gorthi Nandini",
      role: "Head of Research & Development",
      department: "Research and Development",
      expertise: ["Full Stack Developer"],
      image: "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=400",
      bio: "Miss. Gorthi Nandini leads our research and development initiatives, focusing on emerging cybersecurity threats and innovative defense mechanisms. Her extensive background in penetration testing and vulnerability research helps shape our training programs and keeps our curriculum at the forefront of industry needs.",
      experience: "2+ years in Development Research and Testing",
      education: [
        "Ph.D. in Information Security - Georgia Tech",
      ],
      certifications: [
        "OSCP (Offensive Security Certified Professional)",
        "CISSP (Certified Information Systems Security Professional)",
        "GCIH (GIAC Certified Incident Handler)",
        "CEH (Certified Ethical Hacker)"
      ],
      achievements: [
        "Discovered 15+ zero-day vulnerabilities",
        "Led security assessments for 200+ organizations",
        "Developed proprietary penetration testing methodology",
        "Regular contributor to security research publications"
      ],
      email: "emily.rodriguez@securelayer.com",
      phone: "+1 (555) 345-6789",
      linkedin: "https://linkedin.com/in/emilyrodriguez",
      github: "https://github.com/emilyrodriguez",
      website: "https://emilyrodriguez.security",
      joinDate: "June 2016",
      specialties: ["Ethical Hacking", "Security Research", "Threat Modeling"],
      projects: []
    },
    {
      id: 4,
      name: "Alex Thompson",
      role: "Lead Full-Stack Developer",
      department: "Development",
      expertise: ["Web Development", "Cloud Architecture", "DevOps"],
      image: "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400",
      bio: "Alex Thompson is our lead full-stack developer who oversees all web development projects and cloud infrastructure. With expertise in modern web technologies and cloud platforms, Alex ensures our digital platforms are secure, scalable, and user-friendly. He also leads our web development training programs.",
      experience: "8+ years in Full-Stack Development and Cloud Architecture",
      education: [
        "M.S. in Software Engineering - University of Washington",
        "B.S. in Computer Science - UC San Diego",
        "Full-Stack Web Development Bootcamp - Lambda School"
      ],
      certifications: [
        "AWS Solutions Architect Professional",
        "Google Cloud Professional Cloud Architect",
        "Microsoft Azure Solutions Architect Expert",
        "Kubernetes Certified Application Developer"
      ],
      achievements: [
        "Built and deployed 50+ web applications",
        "Led migration of legacy systems to cloud",
        "Mentored 100+ junior developers",
        "Open source contributor with 10K+ GitHub stars"
      ],
      projects: [
        "SecureLayer learning management system",
        "Real-time collaboration platform for remote teams",
        "Microservices architecture for enterprise clients"
      ],
      email: "alex.thompson@securelayer.com",
      phone: "+1 (555) 456-7890",
      linkedin: "https://linkedin.com/in/alexthompson",
      github: "https://github.com/alexthompson",
      website: "https://alexthompson.dev",
      joinDate: "September 2017",
      specialties: ["React/Node.js", "Cloud Deployment", "System Architecture"]
    },
    {
      id: 5,
      name: "Lisa Wang",
      role: "Senior Cybersecurity Instructor",
      department: "Education",
      expertise: ["Network Security", "Incident Response", "Security Training"],
      image: "https://images.pexels.com/photos/762020/pexels-photo-762020.jpeg?auto=compress&cs=tinysrgb&w=400",
      bio: "Lisa Wang is a senior cybersecurity instructor with extensive experience in network security and incident response. She designs and delivers our comprehensive cybersecurity training programs, ensuring students gain practical, hands-on experience with real-world security challenges.",
      experience: "9+ years in Cybersecurity and Education",
      education: [
        "M.S. in Information Security - Carnegie Mellon University",
        "B.S. in Network Engineering - Purdue University",
        "Teaching Certificate in Adult Education"
      ],
      certifications: [
        "CISSP (Certified Information Systems Security Professional)",
        "GCIH (GIAC Certified Incident Handler)",
        "GSEC (GIAC Security Essentials)",
        "CompTIA Security+ CE"
      ],
      achievements: [
        "Trained 1000+ cybersecurity professionals",
        "Developed industry-standard training curricula",
        "Led incident response for major security breaches",
        "Published cybersecurity training materials"
      ],
      projects: [
        "Interactive cybersecurity simulation lab",
        "Incident response playbook development",
        "Security awareness training program"
      ],
      email: "lisa.wang@securelayer.com",
      phone: "+1 (555) 567-8901",
      linkedin: "https://linkedin.com/in/lisawang",
      github: "https://github.com/lisawang",
      website: "https://lisawang.security",
      joinDate: "February 2018",
      specialties: ["Network Defense", "Security Operations", "Training Design"]
    },
    {
      id: 6,
      name: "Robert Kim",
      role: "Senior Penetration Tester",
      department: "Security Testing",
      expertise: ["Penetration Testing", "Red Team Operations", "Security Assessment"],
      image: "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=400",
      bio: "Robert Kim is our senior penetration tester who leads red team operations and security assessments. With a background in offensive security, he helps organizations identify vulnerabilities and strengthen their security posture. He also mentors students in ethical hacking techniques.",
      experience: "7+ years in Penetration Testing and Red Team Operations",
      education: [
        "M.S. in Cybersecurity - University of Maryland",
        "B.S. in Information Technology - Virginia Tech",
        "Advanced Penetration Testing Certification"
      ],
      certifications: [
        "OSCP (Offensive Security Certified Professional)",
        "OSCE (Offensive Security Certified Expert)",
        "GPEN (GIAC Penetration Tester)",
        "CEH (Certified Ethical Hacker)"
      ],
      achievements: [
        "Conducted 300+ penetration tests",
        "Identified critical vulnerabilities in major systems",
        "Led red team exercises for government agencies",
        "Developed custom exploitation tools"
      ],
      projects: [
        "Advanced persistent threat simulation",
        "Web application security testing framework",
        "Mobile application penetration testing toolkit"
      ],
      email: "robert.kim@securelayer.com",
      phone: "+1 (555) 678-9012",
      linkedin: "https://linkedin.com/in/robertkim",
      github: "https://github.com/robertkim",
      website: "https://robertkim.pentest",
      joinDate: "August 2019",
      specialties: ["Web App Testing", "Network Penetration", "Social Engineering"]
    }
  ];

  const departments = ['All', 'Leadership', 'Technology', 'Research', 'Development', 'Education', 'Security Testing'];
  const [selectedDepartment, setSelectedDepartment] = useState('All');

  const filteredMembers = selectedDepartment === 'All' 
    ? teamMembers 
    : teamMembers.filter(member => member.department === selectedDepartment);

  if (selectedMember) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          
          {/* Back Button */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            onClick={() => setSelectedMember(null)}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-8 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Team
          </motion.button>

          {/* Member Profile */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden"
          >
            
            {/* Header Section */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8">
              <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
                <img
                  src={selectedMember.image}
                  alt={selectedMember.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                />
                <div className="text-center lg:text-left flex-1">
                  <h1 className="text-3xl font-bold mb-2">{selectedMember.name}</h1>
                  <p className="text-xl text-blue-100 mb-4">{selectedMember.role}</p>
                  <p className="text-blue-100 mb-4">{selectedMember.experience}</p>
                  <div className="flex flex-wrap justify-center lg:justify-start gap-2">
                    {selectedMember.specialties.map((specialty, index) => (
                      <span key={index} className="px-3 py-1 bg-white/20 rounded-full text-sm">
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>
                
                {/* Contact Info */}
                <div className="flex flex-col gap-3">
                  <a href={`mailto:${selectedMember.email}`} className="flex items-center text-blue-100 hover:text-white transition-colors">
                    <Mail className="w-5 h-5 mr-2" />
                    Email
                  </a>
                  <a href={`tel:${selectedMember.phone}`} className="flex items-center text-blue-100 hover:text-white transition-colors">
                    <Phone className="w-5 h-5 mr-2" />
                    Call
                  </a>
                  <a href={selectedMember.linkedin} className="flex items-center text-blue-100 hover:text-white transition-colors">
                    <Linkedin className="w-5 h-5 mr-2" />
                    LinkedIn
                  </a>
                  <a href={selectedMember.github} className="flex items-center text-blue-100 hover:text-white transition-colors">
                    <Github className="w-5 h-5 mr-2" />
                    GitHub
                  </a>
                </div>
              </div>
            </div>

            {/* Content Sections */}
            <div className="p-8">
              <div className="grid lg:grid-cols-3 gap-8">
                
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                  
                  {/* Bio */}
                  <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                      <Users className="w-6 h-6 mr-2 text-blue-600" />
                      About
                    </h2>
                    <p className="text-gray-700 leading-relaxed">{selectedMember.bio}</p>
                  </section>

                  {/* Education */}
                  <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                      <BookOpen className="w-6 h-6 mr-2 text-blue-600" />
                      Education
                    </h2>
                    <div className="space-y-3">
                      {selectedMember.education.map((edu, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mt-2" />
                          <p className="text-gray-700">{edu}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Achievements */}
                  <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                      <Award className="w-6 h-6 mr-2 text-blue-600" />
                      Key Achievements
                    </h2>
                    <div className="space-y-3">
                      {selectedMember.achievements.map((achievement, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
                          <p className="text-gray-700">{achievement}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Projects */}
                  <section>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Notable Projects</h2>
                    <div className="space-y-3">
                      {selectedMember.projects.map((project, index) => (
                        <div key={index} className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-gray-700">{project}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  
                  {/* Quick Info */}
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <h3 className="font-semibold text-gray-900 mb-4">Quick Info</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Department:</span>
                        <span className="font-medium">{selectedMember.department}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Joined:</span>
                        <span className="font-medium">{selectedMember.joinDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Experience:</span>
                        <span className="font-medium">{selectedMember.experience.split(' ')[0]}</span>
                      </div>
                    </div>
                  </div>

                  {/* Expertise */}
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <h3 className="font-semibold text-gray-900 mb-4">Areas of Expertise</h3>
                    <div className="space-y-2">
                      {selectedMember.expertise.map((skill, index) => (
                        <span key={index} className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full mr-2 mb-2">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Certifications */}
                  <div className="bg-gray-50 p-6 rounded-xl">
                    <h3 className="font-semibold text-gray-900 mb-4">Certifications</h3>
                    <div className="space-y-2">
                      {selectedMember.certifications.map((cert, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <Award className="w-4 h-4 text-yellow-500" />
                          <span className="text-sm text-gray-700">{cert}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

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
            Meet Our <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Expert Team</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Our diverse team of cybersecurity experts, researchers, and educators are dedicated to 
            providing world-class training and advancing the field of cybersecurity.
          </p>
        </motion.div>

        {/* Department Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 mb-12"
        >
          {departments.map((department) => (
            <button
              key={department}
              onClick={() => setSelectedDepartment(department)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:scale-105 ${
                selectedDepartment === department
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {department}
            </button>
          ))}
        </motion.div>

        {/* Team Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {filteredMembers.map((member) => (
            <div
              key={member.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer group"
              onClick={() => setSelectedMember(member)}
            >
              {/* Member Image */}
              <div className="relative h-64 overflow-hidden">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-4 left-4 right-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p className="text-sm font-medium">Click to view full profile</p>
                </div>
              </div>

              {/* Member Info */}
              <div className="p-6">
                <div className="mb-2">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    {member.department}
                  </span>
                </div>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
                  {member.name}
                </h3>
                
                <p className="text-blue-600 font-medium mb-3">{member.role}</p>
                
                <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                  {member.bio.substring(0, 120)}...
                </p>

                {/* Expertise Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {member.expertise.slice(0, 2).map((skill, skillIndex) => (
                    <span key={skillIndex} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      {skill}
                    </span>
                  ))}
                  {member.expertise.length > 2 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      +{member.expertise.length - 2} more
                    </span>
                  )}
                </div>

                {/* Contact Links */}
                <div className="flex space-x-3">
                  <a
                    href={`mailto:${member.email}`}
                    onClick={(e) => e.stopPropagation()}
                    className="w-8 h-8 bg-blue-100 hover:bg-blue-200 rounded-full flex items-center justify-center transition-colors"
                  >
                    <Mail className="w-4 h-4 text-blue-600" />
                  </a>
                  <a
                    href={member.linkedin}
                    onClick={(e) => e.stopPropagation()}
                    className="w-8 h-8 bg-blue-100 hover:bg-blue-200 rounded-full flex items-center justify-center transition-colors"
                  >
                    <Linkedin className="w-4 h-4 text-blue-600" />
                  </a>
                  <a
                    href={member.github}
                    onClick={(e) => e.stopPropagation()}
                    className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
                  >
                    <Github className="w-4 h-4 text-gray-600" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Join Team CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white text-center"
        >
          <h3 className="text-2xl font-bold mb-4">Join Our Expert Team</h3>
          <p className="text-blue-100 mb-6 max-w-2xl mx-auto">
            We're always looking for talented cybersecurity professionals, researchers, and educators 
            to join our mission of advancing cybersecurity education.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="px-8 py-3 bg-white hover:bg-gray-100 text-blue-600 font-semibold rounded-full transition-all duration-300 hover:scale-105"
            >
              View Open Positions
            </Link>
            <Link
              to="/internship"
              className="px-8 py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-full border border-white/30 transition-all duration-300 hover:scale-105"
            >
              Apply for Internship
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Team;