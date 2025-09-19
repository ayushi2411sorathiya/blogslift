import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Users, FileText, AlertTriangle } from 'lucide-react';

const Terms = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Link 
            to="/" 
            className="inline-flex items-center text-primary hover:text-primary/80 transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Terms & Conditions
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>

        {/* Content */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 space-y-8">
          
          {/* Introduction */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <FileText className="h-6 w-6 mr-3 text-primary" />
              1. Introduction
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              Welcome to Radiant Blog Oasis. These Terms and Conditions govern your use of our website and services. 
              By accessing or using our platform, you agree to be bound by these terms. If you disagree with any part 
              of these terms, you may not access our service.
            </p>
          </section>

          {/* Definitions */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              2. Definitions
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p><strong>Service:</strong> The Radiant Blog Oasis website and platform.</p>
              <p><strong>User:</strong> Any individual or entity using our Service.</p>
              <p><strong>Content:</strong> Any text, images, videos, or other materials posted on our platform.</p>
              <p><strong>Account:</strong> The registration and profile information required to use our Service.</p>
            </div>
          </section>

          {/* User Accounts */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Users className="h-6 w-6 mr-3 text-primary" />
              3. User Accounts
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>When you create an account with us, you must provide accurate and complete information. You are responsible for:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Maintaining the security of your account and password</li>
                <li>All activities that occur under your account</li>
                <li>Notifying us immediately of any unauthorized use</li>
                <li>Ensuring your account information is up to date</li>
              </ul>
            </div>
          </section>

          {/* Acceptable Use */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              4. Acceptable Use
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>You agree not to use our Service to:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Post content that is illegal, harmful, threatening, abusive, or defamatory</li>
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe on intellectual property rights</li>
                <li>Harass, stalk, or harm other users</li>
                <li>Spread malware or attempt to hack our systems</li>
                <li>Use automated tools to access our Service</li>
              </ul>
            </div>
          </section>

          {/* Content Guidelines */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              5. Content Guidelines
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>All content posted on our platform must:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Be original or properly attributed</li>
                <li>Respect copyright and intellectual property laws</li>
                <li>Be appropriate for a general audience</li>
                <li>Not contain hate speech or discriminatory content</li>
                <li>Not promote violence or illegal activities</li>
              </ul>
            </div>
          </section>

          {/* Intellectual Property */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              6. Intellectual Property
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p><strong>Your Content:</strong> You retain ownership of content you post, but grant us a license to use, display, and distribute it on our platform.</p>
              <p><strong>Our Platform:</strong> Our website, design, and software are protected by copyright and other intellectual property laws.</p>
              <p><strong>Third-Party Content:</strong> We respect third-party intellectual property rights and expect users to do the same.</p>
            </div>
          </section>

          {/* Privacy & Data */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Shield className="h-6 w-6 mr-3 text-primary" />
              7. Privacy & Data Protection
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>Your privacy is important to us. We collect and process personal data in accordance with our Privacy Policy. By using our Service, you consent to:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Collection of device information for security purposes</li>
                <li>Storage of your account and profile information</li>
                <li>Processing of your content and interactions</li>
                <li>Use of cookies and similar technologies</li>
              </ul>
              <p className="mt-4">
                <Link to="/privacy" className="text-primary hover:underline">
                  Read our full Privacy Policy here
                </Link>
              </p>
            </div>
          </section>

          {/* Prohibited Activities */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <AlertTriangle className="h-6 w-6 mr-3 text-red-500" />
              8. Prohibited Activities
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>The following activities are strictly prohibited:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Creating multiple accounts to evade bans or restrictions</li>
                <li>Attempting to gain unauthorized access to other users' accounts</li>
                <li>Using our platform for commercial purposes without permission</li>
                <li>Engaging in vote manipulation or fake engagement</li>
                <li>Distributing spam or unsolicited commercial messages</li>
                <li>Attempting to reverse engineer our platform</li>
              </ul>
            </div>
          </section>

          {/* Termination */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              9. Account Termination
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>We may terminate or suspend your account immediately, without prior notice, for conduct that we believe:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Violates these Terms and Conditions</li>
                <li>Is harmful to other users or our platform</li>
                <li>May cause legal liability for us</li>
                <li>Is fraudulent or deceptive</li>
              </ul>
              <p>Upon termination, your right to use the Service will cease immediately.</p>
            </div>
          </section>

          {/* Disclaimers */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              10. Disclaimers
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>Our Service is provided "as is" without warranties of any kind. We do not guarantee:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>That the Service will be uninterrupted or error-free</li>
                <li>The accuracy or completeness of any content</li>
                <li>That defects will be corrected</li>
                <li>That our platform is free of viruses or harmful components</li>
              </ul>
            </div>
          </section>

          {/* Limitation of Liability */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              11. Limitation of Liability
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>In no event shall Radiant Blog Oasis be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.</p>
            </div>
          </section>

          {/* Changes to Terms */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              12. Changes to Terms
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>We reserve the right to modify these terms at any time. We will notify users of any material changes by:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Posting the new terms on our website</li>
                <li>Sending email notifications to registered users</li>
                <li>Displaying prominent notices on our platform</li>
              </ul>
              <p>Your continued use of the Service after changes become effective constitutes acceptance of the new terms.</p>
            </div>
          </section>

          {/* Governing Law */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              13. Governing Law
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which our company operates, without regard to its conflict of law provisions.</p>
            </div>
          </section>

          {/* Contact Information */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              14. Contact Information
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>If you have any questions about these Terms and Conditions, please contact us:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Email: legal@radiantblogoasis.com</li>
                <li>Support: support@radiantblogoasis.com</li>
                <li>Address: [Your Company Address]</li>
              </ul>
            </div>
          </section>

          {/* Footer */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mt-8">
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              By using our Service, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;
