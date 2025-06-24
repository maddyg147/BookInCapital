import { Shield, Eye, Lock, Users } from 'lucide-react';

const Privacy = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gray-50 dark:bg-gray-800 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Privacy Policy
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Your privacy is important to us. This policy explains how we collect, use, and protect your information.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Key Principles */}
        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            Our Privacy Principles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Protection</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                We protect your data with industry-standard security measures
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 dark:bg-green-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Eye className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Transparency</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Clear information about what data we collect and why
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 dark:bg-purple-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Lock className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Control</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                You have control over your personal information
              </p>
            </div>
            <div className="text-center">
              <div className="bg-red-100 dark:bg-red-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Respect</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                We respect your privacy choices and preferences
              </p>
            </div>
          </div>
        </div>

        {/* Privacy Policy Content */}
        <div className="max-w-4xl mx-auto prose prose-lg dark:prose-invert">
          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Information We Collect
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Personal Information</h3>
                <p>When you create an account or make a booking, we collect:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Name, email address, and phone number</li>
                  <li>Payment information (processed securely by our payment partners)</li>
                  <li>Profile information and preferences</li>
                  <li>Communication preferences</li>
                </ul>

                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Usage Information</h3>
                <p>We automatically collect information about how you use our service:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Device information (IP address, browser type, operating system)</li>
                  <li>Usage patterns and feature interactions</li>
                  <li>Search queries and booking history</li>
                  <li>Cookie and similar tracking technology data</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                How We Use Your Information
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>We use your information to:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Provide and improve our booking services</li>
                  <li>Process payments and facilitate reservations</li>
                  <li>Communicate with you about your bookings and account</li>
                  <li>Personalize your experience and show relevant content</li>
                  <li>Prevent fraud and ensure platform security</li>
                  <li>Comply with legal obligations</li>
                  <li>Send marketing communications (with your consent)</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Information Sharing
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>We may share your information with:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li><strong>Hosts:</strong> We share necessary booking information with property hosts</li>
                  <li><strong>Service Providers:</strong> Third-party companies that help us operate our platform</li>
                  <li><strong>Payment Processors:</strong> To facilitate secure payment transactions</li>
                  <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
                  <li><strong>Business Transfers:</strong> In connection with mergers or acquisitions</li>
                </ul>
                <p>We never sell your personal information to third parties for marketing purposes.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Data Security
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>We implement comprehensive security measures to protect your information:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Encryption of data in transit and at rest</li>
                  <li>Regular security assessments and monitoring</li>
                  <li>Access controls and employee training</li>
                  <li>Secure payment processing with PCI compliance</li>
                  <li>Regular software updates and security patches</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Your Rights and Choices
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>You have the following rights regarding your personal information:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li><strong>Access:</strong> Request a copy of your personal data</li>
                  <li><strong>Correction:</strong> Update or correct inaccurate information</li>
                  <li><strong>Deletion:</strong> Request deletion of your personal data</li>
                  <li><strong>Portability:</strong> Receive your data in a portable format</li>
                  <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
                  <li><strong>Cookie Control:</strong> Manage cookie preferences in your browser</li>
                </ul>
                <p>To exercise these rights, contact us at privacy@bookincapital.com</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Cookies and Tracking
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>We use cookies and similar technologies to:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Remember your preferences and settings</li>
                  <li>Analyze website traffic and user behavior</li>
                  <li>Personalize content and advertising</li>
                  <li>Improve our services and user experience</li>
                </ul>
                <p>You can control cookies through your browser settings, but some features may not work properly if cookies are disabled.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Data Retention
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>We retain your information for as long as necessary to:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Provide our services and maintain your account</li>
                  <li>Comply with legal obligations</li>
                  <li>Resolve disputes and enforce agreements</li>
                  <li>Improve our services and prevent fraud</li>
                </ul>
                <p>When you delete your account, we will delete or anonymize your personal information within 30 days, except where retention is required by law.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Contact Us
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>If you have questions about this Privacy Policy or our data practices, please contact us:</p>
                <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
                  <p><strong>Email:</strong> privacy@bookincapital.com</p>
                  <p><strong>Address:</strong> Apartment 914, Elysium Tower, Opposite Centaurus, Jinnah Avenue, G-8, Islamabad, Pakistan</p>
                  <p><strong>Phone:</strong> +92 316 150 6065</p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Changes to This Policy
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>We may update this Privacy Policy from time to time. When we do, we will:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Post the updated policy on our website</li>
                  <li>Update the "Last updated" date at the top</li>
                  <li>Notify you of significant changes via email or platform notification</li>
                  <li>Give you the opportunity to review changes before they take effect</li>
                </ul>
                <p>Continued use of our services after changes take effect constitutes acceptance of the updated policy.</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;