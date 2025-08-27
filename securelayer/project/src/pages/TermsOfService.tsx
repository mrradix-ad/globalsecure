import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, FileText, Users, AlertTriangle } from "lucide-react";

const TermsOfService: React.FC = () => {
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="bg-gradient-to-r from-blue-100 to-purple-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileText className="text-blue-600" size={40} />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Terms & Conditions
          </h1>
          <p className="text-lg text-gray-600">
            Please read these terms carefully before using our services
          </p>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-8 space-y-8"
        >
          {/* Welcome Section */}
          <section>
            <div className="flex items-center mb-4">
              <Shield className="text-blue-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">Welcome</h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              Welcome to Secure Layer (www.globalsecurelayerx.in). By accessing
              or using our website, you agree to comply with these Terms &
              Conditions. These terms govern your use of our services, including
              cybersecurity consulting, training programs, and internship
              opportunities.
            </p>
          </section>

          {/* Age Requirement */}
          <section>
            <div className="flex items-center mb-4">
              <Users className="text-green-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Age Requirement
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              You must be at least 16 years old to apply for our internships or
              use our services. By using our platform, you confirm that you meet
              this age requirement.
            </p>
          </section>

          {/* Intellectual Property */}
          <section>
            <div className="flex items-center mb-4">
              <Shield className="text-purple-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Intellectual Property
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              All content, logos, training materials, and tools belong to Secure
              Layer and are protected by intellectual property laws. You may not
              copy, reproduce, distribute, or create derivative works from our
              content without prior written permission.
            </p>
          </section>

          {/* Services */}
          <section>
            <div className="flex items-center mb-4">
              <FileText className="text-blue-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Our Services
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              We provide services including but not limited to:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Cybersecurity Consulting</li>
              <li>Vulnerability Assessment and Penetration Testing (VAPT)</li>
              <li>Web Development</li>
              <li>Training Programs</li>
              <li>Internship Programs</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              Secure Layer reserves the right to update, suspend, or terminate
              services at any time with or without notice.
            </p>
          </section>

          {/* Limitation of Liability */}
          <section>
            <div className="flex items-center mb-4">
              <AlertTriangle className="text-orange-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Limitation of Liability
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              Global SecureLayer X Pvt. Ltd. will not be liable for any direct,
              indirect, incidental, special, consequential, or punitive damages
              resulting from the use of our website or services. This includes
              but is not limited to damages for loss of profits, data, or other
              intangible losses.
            </p>
          </section>

          {/* Governing Law */}
          <section>
            <div className="flex items-center mb-4">
              <Shield className="text-red-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Governing Law
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              All legal matters will be governed by the laws of India, under the
              jurisdiction of Indian courts. Any disputes arising from these
              terms or your use of our services will be resolved in accordance
              with Indian law.
            </p>
          </section>

          {/* Contact Information */}
          <section className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Questions?
            </h3>
            <p className="text-gray-700">
              If you have any questions about these Terms & Conditions, please
              contact us at{" "}
              <a
                href="mailto:services@securelayerx.in"
                className="text-blue-600 hover:underline"
              >
                services@securelayerx.in
              </a>
            </p>
          </section>

          {/* Last Updated */}
          <div className="text-center pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TermsOfService;
