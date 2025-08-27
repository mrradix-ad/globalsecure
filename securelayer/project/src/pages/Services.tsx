import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Shield,
  Code,
  Globe,
  FileSearch,
  Network,
  Lock,
  FileCheck,
  Database,
  Search,
} from "lucide-react";

// Add this import at the top of the file
import { useEffect, useState } from "react";
import {
  getFirestore,
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import { initializeApp } from "firebase/app";
import { firebaseConfig } from "../firebase/config";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from "firebase/storage";
import toast from "react-hot-toast";

// Initialize Firebase (add this near the top of the file)
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// Add this interface before the Services component
interface ProjectInfo {
  id: string;
  title: string;
  description: string;
  serviceType: string;
  clientName: string;
  startDate: string;
  endDate: string;
  status: "ongoing" | "completed" | "planned" | "rejected";
  teamMembers: string[];
  attachments: {
    name: string;
    url: string;
    type: string;
  }[];
}

// Add this interface for the form data
interface ProjectApplicationForm {
  projectTitle: string;
  serviceType: string;
  name: string;
  email: string;
  projectTime: string;
  description: string;
  files: FileList | null;
}

const Services: React.FC = () => {
  const navigate = useNavigate();

  // State for recent projects
  const [recentProjects, setRecentProjects] = useState<ProjectInfo[]>([]);

  // State for form data
  const [formData, setFormData] = useState<ProjectApplicationForm>({
    projectTitle: "",
    serviceType: "",
    name: "",
    email: "",
    projectTime: "",
    description: "",
    files: null,
  });

  // State for form submission
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch recent projects from Firestore
  useEffect(() => {
    const fetchRecentProjects = async () => {
      try {
        const projectsRef = collection(db, "projects");
        const q = query(projectsRef, orderBy("startDate", "desc"), limit(3));

        const querySnapshot = await getDocs(q);
        const projects: ProjectInfo[] = [];

        querySnapshot.forEach((doc) => {
          projects.push({ id: doc.id, ...doc.data() } as ProjectInfo);
        });

        setRecentProjects(projects);
      } catch (error) {
        console.error("Error fetching recent projects:", error);
      }
    };

    fetchRecentProjects();
  }, []);

  // Handle form input changes
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  // File validation
  const validateFiles = (files: FileList) => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "image/jpeg",
      "image/jpg",
      "image/png",
    ];

    const errors: string[] = [];

    Array.from(files).forEach((file) => {
      if (file.size > maxSize) {
        errors.push(`File "${file.name}" is too large (max 10MB)`);
      }
      if (!allowedTypes.includes(file.type)) {
        errors.push(`File "${file.name}" has unsupported format`);
      }
    });

    return errors;
  };

  // Handle file input changes
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const errors = validateFiles(e.target.files);

      if (errors.length > 0) {
        toast.error(errors.join(", "));
        // Clear the input
        e.target.value = "";
        return;
      }

      setFormData((prev) => ({
        ...prev,
        files: e.target.files,
      }));

      toast.success(`${e.target.files.length} file(s) selected successfully!`);
    }
  };

  // Upload files to Firebase Storage with timeout
  const uploadFiles = async (files: FileList) => {
    if (!files || files.length === 0) return [];

    const uploadPromises = Array.from(files).map((file, index) => {
      // Clean filename to avoid issues
      const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      const timestamp = Date.now();
      const storageRef = ref(
        storage,
        `project_applications/${timestamp}_${index}_${cleanFileName}`
      );
      const uploadTask = uploadBytesResumable(storageRef, file);

      return new Promise<{ name: string; url: string; type: string }>(
        (resolve, reject) => {
          // Set timeout for individual file upload (10 seconds)
          const timeout = setTimeout(() => {
            reject(new Error(`Upload timeout for file: ${file.name}`));
          }, 10000);

          uploadTask.on(
            "state_changed",
            (snapshot) => {
              // Progress can be tracked here if needed
              const progress =
                (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              console.log(`Upload progress for ${file.name}: ${progress}%`);
            },
            (error) => {
              clearTimeout(timeout);
              console.error("Upload error:", error);
              reject(error);
            },
            async () => {
              clearTimeout(timeout);
              try {
                const downloadURL = await getDownloadURL(
                  uploadTask.snapshot.ref
                );
                resolve({
                  name: file.name,
                  url: downloadURL,
                  type: file.type,
                });
              } catch (error) {
                reject(error);
              }
            }
          );
        }
      );
    });

    try {
      toast("Uploading files to Firebase Storage...");
      console.log(`Starting upload of ${uploadPromises.length} files`);
      const results = await Promise.all(uploadPromises);
      console.log("All files uploaded successfully:", results);
      toast.success(
        `${results.length} file(s) uploaded to Firebase successfully!`
      );
      return results;
    } catch (error) {
      console.error("Error uploading files:", error);
      toast.error(
        "Some files failed to upload, but application will be submitted."
      );
      // Return partial results - filter out failed uploads
      const partialResults = await Promise.allSettled(uploadPromises);
      const successfulUploads = partialResults
        .filter((result) => result.status === "fulfilled")
        .map(
          (result) =>
            (
              result as PromiseFulfilledResult<{
                name: string;
                url: string;
                type: string;
              }>
            ).value
        );

      console.log(
        `Partial upload success: ${successfulUploads.length} out of ${uploadPromises.length} files uploaded`
      );
      return successfulUploads;
    }
  };

  // Handle form submission
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Upload files if any
      console.log("Starting file upload process...");
      const attachments = formData.files
        ? await uploadFiles(formData.files)
        : [];

      console.log("Files uploaded successfully:", attachments);

      // Prepare project application data
      const applicationData = {
        title: formData.projectTitle,
        serviceType: formData.serviceType,
        clientName: formData.name,
        clientEmail: formData.email,
        projectTime: formData.projectTime,
        description: formData.description,
        attachments,
        status: "planned", // Initial status - changed from 'pending' to 'planned' to match your panel
        startDate: new Date().toISOString().split("T")[0], // Add today's date as start date
        endDate: "", // Empty end date initially
        teamMembers: [], // Add empty team members array to match ProjectManager interface
        createdAt: serverTimestamp(), // Add createdAt to match ProjectManager interface
        updatedAt: serverTimestamp(), // Add updatedAt to match ProjectManager interface
        timestamp: serverTimestamp(),
        paymentStatus: "unpaid", // Only visible in admin panel
        paymentAmount: 0, // Only visible in admin panel
        paymentHistory: [], // Only visible in admin panel
        adminNotes: "", // Only visible in admin panel
        teamNotes: "", // Visible in both panels
        lastUpdated: serverTimestamp(),
      };

      // Save to Firestore - use 'projects' collection instead of 'project_applications'
      console.log(
        "Saving to Firestore with attachments:",
        applicationData.attachments
      );
      await addDoc(collection(db, "projects"), applicationData);
      console.log("Successfully saved to Firestore!");

      // Reset form
      setFormData({
        projectTitle: "",
        serviceType: "",
        name: "",
        email: "",
        projectTime: "",
        description: "",
        files: null,
      });

      // Show success message with 24-hour contact promise
      toast.success(
        "Thank you for your application! Our team will contact you within 24 hours."
      );

      // Add a modal or additional message if needed
      alert(
        "Thank you for your application! Your project has been submitted successfully. Our team will review your details and contact you within 24 hours. Redirecting to admin panel..."
      );

      // Navigate to admin panel after successful submission
      setTimeout(() => {
        navigate("/admin");
      }, 2000); // 2 second delay to allow user to see the success message
    } catch (error) {
      console.error("Error submitting application:", error);
      toast.error("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const services = [
    {
      icon: Code,
      title: "Web Development",
      description:
        "Secure and scalable websites tailored for your business with built-in security architecture.",
      details: [
        "Custom website development with security-first approach",
        "E-commerce solutions with secure payment gateways",
        "Progressive Web Applications (PWAs)",
        "Content Management Systems with security hardening",
        "API development and integration",
      ],
    },
    {
      icon: Shield,
      title: "Cybersecurity Consulting",
      description:
        "Strategic advice to strengthen your security posture and protect against emerging threats.",
      details: [
        "Security architecture review and design",
        "Risk assessment and management",
        "Security policy development",
        "Incident response planning",
        "Security awareness training",
      ],
    },
    {
      icon: Search,
      title: "Web Penetration Testing",
      description:
        "Identify and fix vulnerabilities in your web applications before attackers can exploit them.",
      details: [
        "Manual and automated vulnerability scanning",
        "Business logic flaw identification",
        "Authentication and session management testing",
        "API security assessment",
        "Remediation guidance and verification",
      ],
    },
    {
      icon: Network,
      title: "Network Auditing",
      description:
        "Comprehensive audits to detect and close network loopholes that could compromise your data.",
      details: [
        "Network architecture review",
        "Firewall configuration assessment",
        "Wireless network security testing",
        "VPN security evaluation",
        "Network segmentation verification",
      ],
    },
    {
      icon: Globe,
      title: "Digital Risk Protection",
      description:
        "Shield your brand from digital threats and impersonations across the online landscape.",
      details: [
        "Brand impersonation monitoring",
        "Dark web monitoring",
        "Social media threat detection",
        "Phishing campaign identification",
        "Takedown services for fraudulent content",
      ],
    },
    {
      icon: FileCheck,
      title: "Security Compliance",
      description:
        "Helping you meet regulatory requirements with confidence and maintain industry standards.",
      details: [
        "GDPR compliance assessment",
        "PCI DSS certification support",
        "HIPAA security evaluation",
        "ISO 27001 implementation guidance",
        "Compliance documentation and reporting",
      ],
    },
    {
      icon: Database,
      title: "Data Loss Recovery",
      description:
        "Recover lost or corrupted data securely with our advanced forensic techniques.",
      details: [
        "Data recovery from damaged storage media",
        "Ransomware recovery assistance",
        "Database corruption resolution",
        "Email recovery services",
        "Secure data restoration protocols",
      ],
    },
    {
      icon: Lock,
      title: "Cyber Forensics",
      description:
        "Investigate security breaches and gather digital evidence with our forensic expertise.",
      details: [
        "Incident investigation and root cause analysis",
        "Digital evidence collection and preservation",
        "Malware analysis and reverse engineering",
        "Log analysis and event reconstruction",
        "Expert witness services for legal proceedings",
      ],
    },
  ];

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-gray-900 to-gray-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Our Services Include
            </h1>
            <p className="text-xl max-w-3xl mx-auto mb-10">
              Reliable, efficient, and tailored services to meet the unique
              security needs of modern businesses.
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:-translate-y-1"
              >
                <div className="w-14 h-14 bg-red-100 rounded-lg flex items-center justify-center mb-6">
                  <service.icon className="w-7 h-7 text-red-600" />
                </div>

                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {service.title}
                </h3>
                <p className="text-gray-600 mb-6">{service.description}</p>

                <h4 className="text-sm font-semibold text-gray-800 mb-3">
                  What we offer:
                </h4>
                <ul className="space-y-2">
                  {service.details.map((detail, idx) => (
                    <li key={idx} className="flex items-start">
                      <span className="text-red-500 mr-2">•</span>
                      <span className="text-sm text-gray-600">{detail}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Cage in Center of Home Page */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="p-8 md:p-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">
                  Apply for a Project
                </h2>
                <p className="text-lg text-gray-600 mb-6">
                  We offer tailored security services designed to address your
                  specific business challenges. Fill out the form below to apply
                  for a project and our team will get back to you.
                </p>

                {/* Project Application Form */}
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <div>
                    <label
                      htmlFor="projectTitle"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Project Title
                    </label>
                    <input
                      type="text"
                      id="projectTitle"
                      value={formData.projectTitle}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="serviceType"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Service Type
                    </label>
                    <select
                      id="serviceType"
                      value={formData.serviceType}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select a service type</option>
                      <option value="security-consulting">
                        Security Consulting
                      </option>
                      <option value="web-penetration-testing">
                        Web Penetration Testing
                      </option>
                      <option value="network-auditing">Network Auditing</option>
                      <option value="digital-risk-protection">
                        Digital Risk Protection
                      </option>
                      <option value="security-compliance">
                        Security Compliance
                      </option>
                      <option value="data-loss-recovery">
                        Data Loss Recovery
                      </option>
                      <option value="cyber-forensics">Cyber Forensics</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="projectTime"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Project Time
                    </label>
                    <input
                      type="text"
                      id="projectTime"
                      value={formData.projectTime}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      placeholder="Expected timeline or deadline"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="description"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Description
                    </label>
                    <textarea
                      id="description"
                      rows={4}
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      required
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Attachments
                    </label>
                    <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                      <div className="space-y-1 text-center">
                        <svg
                          className="mx-auto h-12 w-12 text-gray-400"
                          stroke="currentColor"
                          fill="none"
                          viewBox="0 0 48 48"
                          aria-hidden="true"
                        >
                          <path
                            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <div className="flex text-sm text-gray-600">
                          <label
                            htmlFor="file-upload"
                            className="relative cursor-pointer bg-white rounded-md font-medium text-red-600 hover:text-red-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-red-500"
                          >
                            <span>Upload files</span>
                            <input
                              id="file-upload"
                              name="file-upload"
                              type="file"
                              className="sr-only"
                              multiple
                              onChange={handleFileChange}
                            />
                          </label>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">
                          PDF, DOC, DOCX, XLS, XLSX, JPG, PNG up to 10MB
                        </p>
                        {formData.files && formData.files.length > 0 && (
                          <div className="mt-2 text-left">
                            <p className="text-sm font-medium text-gray-700 mb-2">
                              {formData.files.length} file(s) selected:
                            </p>
                            <div className="space-y-1">
                              {Array.from(formData.files).map((file, index) => (
                                <div
                                  key={index}
                                  className="flex items-center text-xs text-gray-600"
                                >
                                  <svg
                                    className="w-4 h-4 mr-2 text-gray-400"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  <span className="truncate">{file.name}</span>
                                  <span className="ml-2 text-gray-400">
                                    ({(file.size / 1024 / 1024).toFixed(2)} MB)
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`inline-block px-6 py-3 ${
                      isSubmitting
                        ? "bg-gray-500"
                        : "bg-red-600 hover:bg-red-700"
                    } text-white font-medium rounded-lg transition-colors flex items-center justify-center`}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Processing...
                      </>
                    ) : (
                      "Submit Application"
                    )}
                  </button>
                </form>
              </div>

              {/* ... existing right side content */}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Projects Section */}
      {recentProjects.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Our Recent Projects
              </h2>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto">
                Take a look at some of our recent security implementations and
                success stories.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recentProjects.map((project) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`px-3 py-1 text-xs font-medium rounded-full ${
                          project.status === "completed"
                            ? "bg-green-100 text-green-800"
                            : project.status === "ongoing"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {project.status.charAt(0).toUpperCase() +
                          project.status.slice(1)}
                      </span>
                      <span className="text-sm text-gray-500">
                        {project.startDate}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {project.title}
                    </h3>
                    <p className="text-gray-600 mb-4">{project.description}</p>

                    <div className="flex items-center text-sm text-gray-500 mb-4">
                      <span className="mr-4">Client: {project.clientName}</span>
                      <span>Service: {project.serviceType}</span>
                    </div>

                    {project.attachments && project.attachments.length > 0 && (
                      <div className="mt-4">
                        <h4 className="text-sm font-semibold text-gray-800 mb-2">
                          Attachments:
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {project.attachments.map((attachment, idx) => (
                            <a
                              key={idx}
                              href={attachment.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-md hover:bg-gray-200 transition-colors"
                            >
                              <span>{attachment.name}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-10">
              <Link
                to="/projects"
                className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
              >
                View All Projects
                <svg
                  className="ml-2 w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  ></path>
                </svg>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Services;
