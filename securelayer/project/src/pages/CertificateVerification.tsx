import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Award,
  CheckCircle,
  XCircle,
  Calendar,
  User,
  BookOpen,
  Download,
} from "lucide-react";
import toast from "react-hot-toast";
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { firebaseConfig } from "../firebase/config";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

interface Certificate {
  id: string;
  certificateNumber: string;
  studentName: string;
  course: string;
  issueDate: string;
  validUntil: string;
  grade: string;
  instructor: string;
  certificateUrl?: string;
}

const CertificateVerification: React.FC = () => {
  const [certificateNumber, setCertificateNumber] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [notFound, setNotFound] = useState(false);

  const handleVerification = async () => {
    if (!certificateNumber.trim()) {
      toast.error("Please enter a certificate number");
      return;
    }

    setIsSearching(true);
    setNotFound(false);
    setCertificate(null);

    try {
      // Query Firestore for the certificate
      const certificatesRef = collection(db, "certificates");
      const q = query(
        certificatesRef,
        where("certificateNumber", "==", certificateNumber.trim())
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const certData = doc.data() as Omit<Certificate, "id">;
        setCertificate({
          id: doc.id,
          ...certData,
        });
        toast.success("Certificate verified successfully!");
      } else {
        setNotFound(true);
        toast.error("Certificate not found or invalid");
      }
    } catch (error) {
      console.error("Error verifying certificate:", error);
      toast.error("An error occurred while verifying the certificate");
      setNotFound(true);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleVerification();
    }
  };

  const downloadCertificate = () => {
    if (certificate?.certificateUrl) {
      window.open(certificate.certificateUrl, "_blank");
      toast.success("Certificate download started");
    } else {
      toast.error("Certificate download link not available");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Certificate{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Verification
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
            Verify the authenticity of certificates issued by Global Securelayer
            X. Enter the certificate number below.
          </p>
        </motion.div>

        {/* Search Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-8 mb-8"
        >
          <div className="flex items-center mb-6">
            <Search className="w-6 h-6 text-blue-600 mr-3" />
            <h2 className="text-xl font-semibold text-gray-900">
              Enter Certificate Number
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              value={certificateNumber}
              onChange={(e) => setCertificateNumber(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g., SL-2024-001"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
            />
            <button
              onClick={handleVerification}
              disabled={isSearching}
              className={`px-8 py-3 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center ${
                isSearching
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 hover:scale-105"
              } text-white`}
            >
              {isSearching ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify Certificate
                  <Search className="ml-2 w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Certificate Result */}
        {certificate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="bg-white rounded-2xl shadow-lg overflow-hidden"
          >
            {/* Verified Badge */}
            <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <CheckCircle className="w-8 h-8 mr-2" />
                <span className="text-2xl font-bold">VERIFIED</span>
              </div>
              <p className="text-green-100">
                This certificate is authentic and valid
              </p>
            </div>

            {/* Certificate Details */}
            <div className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                {/* Certificate Preview */}
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border-2 border-dashed border-blue-200">
                  <div className="text-center">
                    <Award className="w-16 h-16 text-blue-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      Certificate of Completion
                    </h3>
                    <p className="text-lg font-semibold text-blue-600 mb-2">
                      {certificate.course}
                    </p>
                    <p className="text-gray-700 mb-4">Awarded to</p>
                    <p className="text-2xl font-bold text-gray-900 mb-4">
                      {certificate.studentName}
                    </p>
                    <p className="text-sm text-gray-600">
                      Certificate ID: {certificate.certificateNumber}
                    </p>
                  </div>
                </div>

                {/* Certificate Information */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600">Student Name</p>
                      <p className="font-semibold text-gray-900">
                        {certificate.studentName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600">Course</p>
                      <p className="font-semibold text-gray-900">
                        {certificate.course}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600">Issue Date</p>
                      <p className="font-semibold text-gray-900">
                        {new Date(certificate.issueDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600">Valid Until</p>
                      <p className="font-semibold text-gray-900">
                        {new Date(certificate.validUntil).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Award className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600">Grade</p>
                      <p className="font-semibold text-gray-900">
                        {certificate.grade}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-600">Instructor</p>
                      <p className="font-semibold text-gray-900">
                        {certificate.instructor}
                      </p>
                    </div>
                  </div>

                  {certificate.certificateUrl && (
                    <button
                      onClick={downloadCertificate}
                      className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-lg transition-all duration-300 hover:scale-105 flex items-center justify-center"
                    >
                      <Download className="w-5 h-5 mr-2" />
                      Download Certificate
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Not Found Result */}
        {notFound && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="bg-white rounded-2xl shadow-lg p-8 text-center"
          >
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Certificate Not Found
            </h3>
            <p className="text-gray-600 mb-6">
              The certificate number you entered could not be found in our
              database. Please check the number and try again.
            </p>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-sm text-red-800">
                <strong>Common issues:</strong>
                <br />
                • Check for typos in the certificate number
                <br />
                • Ensure you're using the correct format (e.g., SL-2024-001)
                <br />• Contact support if you believe this is an error
              </p>
            </div>
          </motion.div>
        )}

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-12 bg-white rounded-2xl shadow-lg p-8"
        >
          <h3 className="text-2xl font-bold text-gray-900 mb-6">
            Frequently Asked Questions
          </h3>

          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">
                How do I find my certificate number?
              </h4>
              <p className="text-gray-600">
                Your certificate number is located at the bottom of your
                certificate document. It follows the format SL-YYYY-XXX.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">
                How long are certificates valid?
              </h4>
              <p className="text-gray-600">
                Most certificates are valid for 3 years from the issue date.
                Some specialized certifications may have different validity
                periods.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">
                What if my certificate is not found?
              </h4>
              <p className="text-gray-600">
                If your certificate is not found, please contact our support
                team with your certificate details and we'll help resolve the
                issue.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CertificateVerification;
