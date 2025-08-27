import React, { useEffect } from "react";
import { motion } from "framer-motion";
import {
  CreditCard,
  AlertCircle,
  Clock,
  Mail,
  CheckCircle,
  XCircle,
} from "lucide-react";

const RefundPolicy: React.FC = () => {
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
          <div className="bg-gradient-to-r from-green-100 to-emerald-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CreditCard className="text-green-600" size={40} />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Refund Policy
          </h1>
          <p className="text-lg text-gray-600">
            Understanding our refund terms and conditions
          </p>
        </motion.div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-8 space-y-8"
        >
          {/* General Policy */}
          <section>
            <div className="flex items-center mb-4">
              <AlertCircle className="text-orange-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                General Refund Policy
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed">
              Payments made for services, training programs, or certification
              are generally non-refundable unless explicitly mentioned during
              the registration or payment process. This policy helps us maintain
              the quality and continuity of our programs.
            </p>
          </section>

          {/* Eligible Refunds */}
          <section>
            <div className="flex items-center mb-4">
              <CheckCircle className="text-green-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Eligible Refunds
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              You may be eligible for a refund in the following circumstances:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>
                Global SecureLayer X Pvt. Ltd. cancels a program/service due to
                unavoidable circumstances
              </li>
              <li>
                Technical issues prevent you from accessing paid content for an
                extended period
              </li>
              <li>Duplicate payments made in error</li>
              <li>
                Services not delivered as promised within the specified
                timeframe
              </li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              In such cases, eligible participants will receive a full or
              partial refund based on the specific circumstances and services
              utilized.
            </p>
          </section>

          {/* Non-Refundable Items */}
          <section>
            <div className="flex items-center mb-4">
              <XCircle className="text-red-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Non-Refundable Items
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              The following are typically non-refundable:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Completed training sessions or courses</li>
              <li>Downloaded materials or resources</li>
              <li>Consultation services already provided</li>
              <li>Certification fees after certificate issuance</li>
              <li>Administrative or processing fees</li>
            </ul>
          </section>

          {/* Refund Process */}
          <section>
            <div className="flex items-center mb-4">
              <Clock className="text-blue-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                Refund Process & Timeline
              </h2>
            </div>
            <div className="space-y-4">
              <p className="text-gray-700 leading-relaxed">
                Any disputes regarding refunds must be raised within{" "}
                <strong>7 working days</strong> of payment by contacting us at
                services@securelayerx.in.
              </p>
              <p className="text-gray-700 leading-relaxed">
                Once a refund request is approved, processing typically takes:
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                <li>Credit/Debit Cards: 5-7 business days</li>
                <li>Bank Transfers: 3-5 business days</li>
                <li>Digital Wallets: 1-3 business days</li>
              </ul>
            </div>
          </section>

          {/* How to Request */}
          <section>
            <div className="flex items-center mb-4">
              <Mail className="text-purple-600 mr-3" size={24} />
              <h2 className="text-2xl font-semibold text-gray-900">
                How to Request a Refund
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed mb-4">
              To request a refund, please email us with the following
              information:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Your full name and email address used for registration</li>
              <li>Transaction ID or payment reference number</li>
              <li>Program or service name</li>
              <li>Reason for refund request</li>
              <li>Supporting documentation (if applicable)</li>
            </ul>
          </section>

          {/* Contact Information */}
          <section className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Refund Inquiries
            </h3>
            <p className="text-gray-700">
              For all refund-related questions and requests, please contact us
              at{" "}
              <a
                href="mailto:services@securelayerx.in"
                className="text-blue-600 hover:underline"
              >
                services@securelayerx.in
              </a>
            </p>
            <p className="text-gray-700 mt-2">
              Our team will review your request and respond within 2-3 business
              days.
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

export default RefundPolicy;
