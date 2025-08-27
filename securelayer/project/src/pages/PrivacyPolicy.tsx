import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Eye, Database, Cookie, Mail, Lock } from "lucide-react";

const PrivacyPolicy: React.FC = () => {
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
          <div className="bg-gradient-to-r from-green-100 to-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Eye className="text-green-600" size={40} />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Privacy & Cookies Policy
          </h1>
          <p className="text-lg text-gray-600">
            Your privacy is our top priority
          </p>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-8 space-y-8"
        >
          {/* Privacy Commitment */}
          <section>
            <div className="flex items-center mb-4">
              <Shield className="text-green-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Our Privacy Commitment
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              At Global SecureLayer X Pvt. Ltd., your privacy is our top
              priority. We are committed to protecting your personal information
              and being transparent about how we collect, use, and safeguard
              your data.
            </p>
          </section>

          {/* Data Collection */}
          <section>
            <div className="flex items-center mb-4">
              <Database className="text-blue-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Information We Collect
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              We may collect your personal details when you:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Register for internships or training programs</li>
              <li>Apply for job positions</li>
              <li>Request our cybersecurity services</li>
              <li>Subscribe to our newsletter</li>
              <li>Contact us through our website</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              The information we collect may include: name, email address, phone
              number, professional documents, educational background, and other
              relevant details necessary for our services.
            </p>
          </section>

          {/* Cookies */}
          <section>
            <div className="flex items-center mb-4">
              <Cookie className="text-orange-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Cookies Policy
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              We use cookies to enhance your browsing experience and provide
              better services:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Analyze website traffic and user behavior</li>
              <li>Improve user experience and website functionality</li>
              <li>Provide tailored services and content</li>
              <li>Remember your preferences and settings</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              You can disable cookies in your browser settings if you prefer,
              though this may affect some website functionality.
            </p>
          </section>

          {/* Data Security */}
          <section>
            <div className="flex items-center mb-4">
              <Lock className="text-purple-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Data Security
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              All collected data is kept secure using industry-standard
              encryption and security measures. We never sell your personal
              information to third parties. Your data is used solely for
              providing our services and improving your experience with us.
            </p>
          </section>

          {/* Data Rights */}
          <section>
            <div className="flex items-center mb-4">
              <Eye className="text-indigo-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Your Rights
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              You have the right to:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Access your personal data we hold</li>
              <li>Request correction of inaccurate information</li>
              <li>Request deletion of your personal data</li>
              <li>Withdraw consent for data processing</li>
              <li>Request data portability</li>
            </ul>
          </section>

          {/* Contact for Privacy */}
          <section className="bg-gray-50 p-6 rounded-lg">
            <div className="flex items-center mb-3">
              <Mail className="text-blue-600 mr-3" size={24} />
              <h3 className="text-lg font-semibold text-gray-900">
                Contact Us About Privacy
              </h3>
            </div>
            <p className="text-gray-700">
              You can always contact us at{" "}
              <a
                href="mailto:services@securelayerx.in"
                className="text-blue-600 hover:underline"
              >
                services@securelayerx.in
              </a>{" "}
              to update, correct, or delete your information, or if you have any
              questions about our privacy practices.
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

export default PrivacyPolicy;
