import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, Eye, Lock, Database, Users, Bell, Globe } from 'lucide-react';

const Privacy = () => {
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
            Privacy Policy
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
              <Shield className="h-6 w-6 mr-3 text-primary" />
              1. Introduction
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              At Radiant Blog Oasis, we are committed to protecting your privacy and ensuring the security of your personal information. 
              This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.
            </p>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed mt-3">
              By using our Service, you consent to the data practices described in this policy. If you do not agree with our policies 
              and practices, please do not use our Service.
            </p>
          </section>

          {/* Information We Collect */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Database className="h-6 w-6 mr-3 text-primary" />
              2. Information We Collect
            </h2>
            
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">2.1 Personal Information</h3>
            <div className="space-y-3 text-gray-700 dark:text-gray-300 ml-4">
              <p>We collect the following personal information when you register and use our platform:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Name and email address</li>
                <li>Phone number (for account verification and security)</li>
                <li>Profile information and preferences</li>
                <li>Content you post, including blogs, comments, and ebooks</li>
                <li>Communication preferences and settings</li>
              </ul>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 mt-6">2.2 Device and Technical Information</h3>
            <div className="space-y-3 text-gray-700 dark:text-gray-300 ml-4">
              <p>For security and fraud prevention purposes, we collect comprehensive device information including:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li><strong>Device Details:</strong> Device type, model, vendor, screen resolution, color depth</li>
                <li><strong>System Information:</strong> Operating system, browser type and version, architecture</li>
                <li><strong>Hardware Information:</strong> CPU cores, device memory, battery status</li>
                <li><strong>Network Information:</strong> IP address, connection type, effective speed</li>
                <li><strong>Browser Fingerprinting:</strong> Canvas fingerprint, audio fingerprint, installed fonts</li>
                <li><strong>Location Data:</strong> Timezone, geolocation (with your permission)</li>
                <li><strong>Security Headers:</strong> DNT settings, Sec-Fetch headers</li>
                <li><strong>Session Information:</strong> Unique session ID, referrer information</li>
              </ul>
            </div>

            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 mt-6">2.3 Usage Information</h3>
            <div className="space-y-3 text-gray-700 dark:text-gray-300 ml-4">
              <p>We automatically collect information about how you interact with our platform:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Pages visited and time spent on each page</li>
                <li>Features used and interactions with content</li>
                <li>Search queries and browsing patterns</li>
                <li>Error logs and performance data</li>
                <li>Communication with other users</li>
              </ul>
            </div>
          </section>

          {/* How We Use Information */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Eye className="h-6 w-6 mr-3 text-primary" />
              3. How We Use Your Information
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>We use the collected information for the following purposes:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li><strong>Account Management:</strong> Creating and maintaining your account, processing transactions</li>
                <li><strong>Service Provision:</strong> Providing, maintaining, and improving our platform</li>
                <li><strong>Security & Fraud Prevention:</strong> Detecting and preventing fraudulent activities, protecting against abuse</li>
                <li><strong>Communication:</strong> Sending important updates, notifications, and marketing communications</li>
                <li><strong>Content Personalization:</strong> Tailoring content and recommendations to your interests</li>
                <li><strong>Analytics:</strong> Understanding usage patterns and improving user experience</li>
                <li><strong>Legal Compliance:</strong> Meeting legal obligations and enforcing our terms</li>
              </ul>
            </div>
          </section>

          {/* Device Information Usage */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Globe className="h-6 w-6 mr-3 text-primary" />
              4. Device Information and Security
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>Our collection of device information serves critical security purposes:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li><strong>Fraud Detection:</strong> Identifying suspicious activities and multiple account creation</li>
                <li><strong>Account Security:</strong> Detecting unauthorized access attempts and account takeovers</li>
                <li><strong>Bot Prevention:</strong> Distinguishing between human users and automated bots</li>
                <li><strong>Geographic Analysis:</strong> Identifying unusual login patterns and location-based threats</li>
                <li><strong>Device Fingerprinting:</strong> Creating unique device profiles for security monitoring</li>
                <li><strong>Compliance Monitoring:</strong> Ensuring adherence to our terms and policies</li>
              </ul>
              <p className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <strong>Important:</strong> Device information is collected automatically and is essential for maintaining the security 
                and integrity of our platform. This data helps protect all users from fraud and abuse.
              </p>
            </div>
          </section>

          {/* Information Sharing */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Users className="h-6 w-6 mr-3 text-primary" />
              5. Information Sharing and Disclosure
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>We do not sell, trade, or rent your personal information to third parties. We may share your information in the following circumstances:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li><strong>Service Providers:</strong> With trusted third-party services that help us operate our platform</li>
                <li><strong>Legal Requirements:</strong> When required by law or to protect our rights and safety</li>
                <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
                <li><strong>User Consent:</strong> When you explicitly authorize us to share specific information</li>
                <li><strong>Public Content:</strong> Your public posts and comments are visible to other users</li>
              </ul>
            </div>
          </section>

          {/* Data Security */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Lock className="h-6 w-6 mr-3 text-primary" />
              6. Data Security
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>We implement comprehensive security measures to protect your information:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li><strong>Encryption:</strong> All data is encrypted in transit and at rest</li>
                <li><strong>Access Controls:</strong> Strict access controls and authentication requirements</li>
                <li><strong>Regular Audits:</strong> Security assessments and vulnerability testing</li>
                <li><strong>Employee Training:</strong> Regular security training for all staff</li>
                <li><strong>Incident Response:</strong> Procedures for handling security incidents</li>
                <li><strong>Data Backup:</strong> Regular backups with disaster recovery procedures</li>
              </ul>
            </div>
          </section>

          {/* Cookies and Tracking */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              7. Cookies and Tracking Technologies
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>We use cookies and similar technologies to enhance your experience:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li><strong>Essential Cookies:</strong> Required for basic platform functionality</li>
                <li><strong>Performance Cookies:</strong> Help us understand how users interact with our platform</li>
                <li><strong>Security Cookies:</strong> Protect against fraud and unauthorized access</li>
                <li><strong>Preference Cookies:</strong> Remember your settings and preferences</li>
                <li><strong>Analytics Cookies:</strong> Provide insights into platform usage and performance</li>
              </ul>
              <p className="mt-4">
                You can control cookie settings through your browser preferences, though disabling certain cookies may affect platform functionality.
              </p>
            </div>
          </section>

          {/* Data Retention */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              8. Data Retention
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>We retain your information for as long as necessary to:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Provide our services and maintain your account</li>
                <li>Comply with legal obligations and resolve disputes</li>
                <li>Enforce our agreements and protect against fraud</li>
                <li>Improve our platform and develop new features</li>
              </ul>
              <p className="mt-4">
                <strong>Account Deletion:</strong> When you delete your account, we will remove your personal information 
                within 30 days, though some information may be retained for legal or security purposes.
              </p>
            </div>
          </section>

          {/* Your Rights */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              9. Your Rights and Choices
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>You have the following rights regarding your personal information:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li><strong>Access:</strong> Request a copy of your personal information</li>
                <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                <li><strong>Deletion:</strong> Request deletion of your personal information</li>
                <li><strong>Portability:</strong> Request transfer of your data to another service</li>
                <li><strong>Objection:</strong> Object to certain types of processing</li>
                <li><strong>Withdrawal:</strong> Withdraw consent for data processing</li>
                <li><strong>Complaints:</strong> Lodge complaints with supervisory authorities</li>
              </ul>
              <p className="mt-4">
                To exercise these rights, contact us at privacy@radiantblogoasis.com
              </p>
            </div>
          </section>

          {/* Third-Party Services */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              10. Third-Party Services
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>Our platform may contain links to third-party services or integrate with external platforms:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Social media platforms for sharing content</li>
                <li>Payment processors for transactions</li>
                <li>Analytics services for platform insights</li>
                <li>Email services for communications</li>
              </ul>
              <p className="mt-4">
                These third-party services have their own privacy policies, and we are not responsible for their practices. 
                We encourage you to review their policies before using their services.
              </p>
            </div>
          </section>

          {/* Children's Privacy */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              11. Children's Privacy
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>Our Service is not intended for children under 13 years of age. We do not knowingly collect personal information from children under 13.</p>
              <p>If you are a parent or guardian and believe your child has provided us with personal information, please contact us immediately.</p>
            </div>
          </section>

          {/* International Transfers */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              12. International Data Transfers
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place for such transfers.</p>
            </div>
          </section>

          {/* Changes to Policy */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              13. Changes to This Privacy Policy
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>We may update this Privacy Policy from time to time. We will notify you of any material changes by:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li>Posting the updated policy on our website</li>
                <li>Sending email notifications to registered users</li>
                <li>Displaying prominent notices on our platform</li>
              </ul>
              <p className="mt-4">
                Your continued use of our Service after changes become effective constitutes acceptance of the updated policy.
              </p>
            </div>
          </section>

          {/* Contact Information */}
          <section>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Bell className="h-6 w-6 mr-3 text-primary" />
              14. Contact Us
            </h2>
            <div className="space-y-3 text-gray-700 dark:text-gray-300">
              <p>If you have questions about this Privacy Policy or our data practices, please contact us:</p>
              <ul className="list-disc list-inside ml-4 space-y-2">
                <li><strong>Privacy Officer:</strong> privacy@radiantblogoasis.com</li>
                <li><strong>General Support:</strong> support@radiantblogoasis.com</li>
                <li><strong>Legal Inquiries:</strong> legal@radiantblogoasis.com</li>
                <li><strong>Address:</strong> [Your Company Address]</li>
              </ul>
            </div>
          </section>

          {/* Footer */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mt-8">
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              This Privacy Policy is effective as of the date listed above and applies to all users of our platform.
            </p>
            <div className="mt-4 text-center">
              <Link to="/terms" className="text-primary hover:underline text-sm">
                Read our Terms & Conditions
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
