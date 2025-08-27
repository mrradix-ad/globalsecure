import React, { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Upload,
  Send,
  CheckCircle,
  Star,
  Code,
  Shield,
  Brain,
} from "lucide-react";
import toast from "react-hot-toast";
// Import the shared Firebase instances instead of initializing new ones
import { db, storage } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { sendConfirmationEmail } from "../services/emailService";

interface InternshipForm {
  name: string;
  email: string;
  phone: string;
  position: string;
  duration: string;
  resume: FileList;
  portfolio: string;
  experience: string;
  motivation: string;
}

// ✅ File validation helper
const validateFile = (file: File): string | null => {
  const allowedTypes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  const maxSize = 5 * 1024 * 1024;

  if (!allowedTypes.includes(file.type)) {
    return "Only PDF or DOCX files are allowed.";
  }

  if (file.size > maxSize) {
    return "File size must be below 5MB.";
  }

  return null; // valid
};

// Removed virus scanning for quick submission

const InternshipProgram: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [internCount, setInternCount] = useState(2300);
  const [showThankYouModal, setShowThankYouModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<InternshipForm>();

  const positions = [
    "Cyber Security",
    "Ethical Hacking",
    "AI/ML Development",
    "Data Analyst",
    "Web Developer",
    "Python Developer",
    "C Programming",
    "Front-end Developer",
    "Malware Analyst",
    "Networking",
    "API Testing",
    "SOC Analyst",
    "Penetration Testing",
    "Research & Development",
  ];

  const durations = ["3 months", "6 months"];
  const benefits = [
    {
      icon: Code,
      title: "Real Projects",
      description:
        "Work on actual client projects and contribute to production systems",
    },
    {
      icon: Users,
      title: "Mentorship",
      description: "Get guidance from industry experts and senior developers",
    },
    {
      icon: Star,
      title: "Certification",
      description: "Receive completion certificate and experience letter",
    },
    {
      icon: Brain,
      title: "Skill Development",
      description: "Learn cutting-edge technologies and best practices",
    },
    {
      icon: Shield,
      title: "Job Placement",
      description: "98% of our interns receive job offers within 6 months",
    },
  ];

  const onSubmit = async (data: InternshipForm) => {
    setIsSubmitting(true);

    try {
      const resumeFile = data.resume[0];

      //Step 1: Validate file (optional)
      if (resumeFile) {
        const error = validateFile(resumeFile);
        if (error) {
          toast.error(error);
          setIsSubmitting(false);
          return;
        }
      }

      //Step 2: Quick submission
      toast("Submitting application...");

      //Step 3: Handle file upload (optional and quick)
      let resumeUrl = "";

      if (resumeFile) {
        // Set a timeout for file upload (3 seconds max)
        const uploadWithTimeout = async () => {
          const timestamp = Date.now();
          const fileExtension = resumeFile.name.split(".").pop();
          const storageRef = ref(
            storage,
            `resumes/${timestamp}_${data.email.split("@")[0]}.${fileExtension}`
          );

          return Promise.race([
            // Upload promise
            (async () => {
              await uploadBytes(storageRef, resumeFile);
              return await getDownloadURL(storageRef);
            })(),
            // Timeout promise (reduced to 3 seconds)
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error("Upload timeout")), 3000)
            ),
          ]);
        };

        try {
          toast("Uploading resume...");
          resumeUrl = await uploadWithTimeout();
          toast.success("Resume uploaded!");
        } catch (uploadError) {
          console.error("File upload error:", uploadError);
          toast("File upload failed, continuing without resume...");
          resumeUrl = "";
          // Continue without file
        }
      } else {
        toast("No resume file provided, submitting application...");
      }

      //Step 4: Save to Firestore - Save to 'internship_applications' for admin panel
      const applicationData = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        position: data.position,
        duration: data.duration,
        resumeUrl,
        portfolio: data.portfolio || "",
        experience: data.experience || "",
        motivation: data.motivation,
        status: "pending", // Set as pending to appear in Internship Applications
        timestamp: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      // Save to 'internship_applications' collection for admin panel
      await addDoc(collection(db, "internship_applications"), applicationData);

      toast.success(
        "Internship application submitted successfully! We'll review your application soon."
      );
      setInternCount((prev) => prev + 1);
      reset();

      //Step 5: Thank you modal + confirmation
      setShowThankYouModal(true);
      sendConfirmationEmail(data.email);

      // Navigate to admin panel after successful submission
      setTimeout(() => {
        navigate("/admin");
      }, 3000); // 3 second delay to allow user to see the success message
    } catch (error) {
      console.error("Error submitting application:", error);
      toast.error("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
            Start Your{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Internship Journey
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            Join our comprehensive internship program and gain hands-on
            experience in cutting-edge technologies. Launch your career with
            industry-leading training and mentorship.
          </p>

          <div className="inline-flex items-center px-6 py-3 bg-green-100 text-green-800 rounded-full">
            <Users className="w-5 h-5 mr-2" />
            <span className="font-semibold">
              {internCount}+ Successful Interns Placed
            </span>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Application Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-8"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Apply for Internship
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Personal Information */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      {...register("name", { required: "Name is required" })}
                      type="text"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="John Smith"
                    />
                    {errors.name && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      {...register("email", {
                        required: "Email is required",
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: "Invalid email address",
                        },
                      })}
                      type="email"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="john@example.com"
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      {...register("phone", {
                        required: "Phone number is required",
                      })}
                      type="tel"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="+1 (555) 123-4567"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Which position are you interested in? *
                    </label>
                    <select
                      {...register("position", {
                        required: "Please select a position",
                      })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select a position</option>
                      {positions.map((position) => (
                        <option key={position} value={position}>
                          {position}
                        </option>
                      ))}
                    </select>
                    {errors.position && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.position.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Internship Duration *
                    </label>
                    <select
                      {...register("duration", {
                        required: "Please select duration",
                      })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select duration</option>
                      {durations.map((duration) => (
                        <option key={duration} value={duration}>
                          {duration}
                        </option>
                      ))}
                    </select>
                    {errors.duration && (
                      <p className="mt-1 text-sm text-red-600">
                        {errors.duration.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Resume Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Resume (PDF) - Optional
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <input
                      {...register("resume", {
                        required: false, // Make resume optional
                      })}
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      id="resume-upload"
                    />
                    <label htmlFor="resume-upload" className="cursor-pointer">
                      <span className="text-blue-600 hover:text-blue-700 font-medium">
                        Click to upload
                      </span>
                      <span className="text-gray-600"> or drag and drop</span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      PDF files only, max 5MB
                    </p>
                  </div>
                  {errors.resume && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.resume.message}
                    </p>
                  )}
                </div>

                {/* Portfolio/GitHub */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    GitHub/Portfolio URL
                  </label>
                  <input
                    {...register("portfolio")}
                    type="url"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://github.com/username or https://portfolio.com"
                  />
                </div>

                {/* Experience */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Relevant Experience
                  </label>
                  <textarea
                    {...register("experience")}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Describe your relevant experience, projects, or skills..."
                  />
                </div>

                {/* Motivation */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Why do you want to join our internship program? *
                  </label>
                  <textarea
                    {...register("motivation", {
                      required: "Please tell us your motivation",
                    })}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    placeholder="Tell us about your goals and why you're interested in this position..."
                  />
                  {errors.motivation && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.motivation.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full px-8 py-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center ${
                    isSubmitting
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105"
                  } text-white`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                      Submitting Application...
                    </>
                  ) : (
                    <>
                      Apply Now
                      <Send className="ml-2 w-5 h-5" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Program Benefits */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Program Benefits
              </h3>

              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <benefit.icon className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {benefit.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {benefit.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Program Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-lg p-6 text-white"
            >
              <h3 className="text-xl font-bold mb-6">Program Statistics</h3>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Success Rate</span>
                  <span className="text-2xl font-bold">98%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Average Salary</span>
                  <span className="text-2xl font-bold">$75K</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Duration Options</span>
                  <span className="text-lg font-bold">3-6 Months</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Total Graduates</span>
                  <span className="text-2xl font-bold">{internCount}+</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Experience Letter</span>
                  <span className="text-lg font-bold">✓ Provided</span>
                </div>
              </div>
            </motion.div>

            {/* Requirements */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Requirements
              </h3>

              <div className="space-y-3">
                {[
                  "Basic programming knowledge",
                  "Strong problem-solving skills",
                  "Commitment to chosen duration",
                  "Available for full-time internship",
                  "Passion for technology and learning",
                  "Experience letter upon completion",
                ].map((requirement, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-700">{requirement}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
      {/* Thank You Modal */}
      {showThankYouModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Application Submitted!
              </h3>
              <p className="text-gray-600 mb-6">
                Thank you for applying to our internship program! Your
                application has been submitted successfully. You will be
                redirected to the admin panel to view your application status.
              </p>
              <button
                onClick={() => setShowThankYouModal(false)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InternshipProgram;
