import { FileText, Scale, Shield, AlertTriangle } from 'lucide-react';

const Terms = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gray-50 dark:bg-gray-800 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Terms of Service
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            These terms govern your use of Book In Capital and outline the rights and responsibilities of all users.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Key Areas */}
        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            Key Areas Covered
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Usage Rights</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                How you can use our platform and services
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 dark:bg-green-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Scale className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Legal Terms</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Legal obligations and dispute resolution
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 dark:bg-purple-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Responsibilities</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                User and platform responsibilities
              </p>
            </div>
            <div className="text-center">
              <div className="bg-red-100 dark:bg-red-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Limitations</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Service limitations and liability
              </p>
            </div>
          </div>
        </div>

        {/* Terms Content */}
        <div className="max-w-4xl mx-auto prose prose-lg dark:prose-invert">
          <div className="space-y-12">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                1. Acceptance of Terms
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  By accessing or using Book In Capital's services, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
                </p>
                <p>
                  These terms apply to all users of the site, including without limitation users who are browsers, vendors, customers, merchants, and contributors of content.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                2. Platform Description
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  Book In Capital is an online marketplace that connects property owners ("Hosts") with travelers ("Guests") seeking accommodations. We provide the platform and tools to facilitate these connections but are not a party to the actual rental agreements.
                </p>
                <p>Key services include:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Property listing and search functionality</li>
                  <li>Booking and payment processing</li>
                  <li>Communication tools between hosts and guests</li>
                  <li>Review and rating systems</li>
                  <li>Customer support services</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                3. User Accounts and Registration
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>To use certain features of our service, you must register for an account. When you create an account, you agree to:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Provide accurate, current, and complete information</li>
                  <li>Maintain and update your information to keep it accurate</li>
                  <li>Keep your account credentials secure and confidential</li>
                  <li>Be responsible for all activities under your account</li>
                  <li>Notify us immediately of any unauthorized use</li>
                </ul>
                <p>You must be at least 18 years old to create an account. We reserve the right to refuse service or terminate accounts at our discretion.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                4. Booking and Payment Terms
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">For Guests:</h3>
                <ul className="list-disc list-inside space-y-2">
                  <li>Bookings are subject to host acceptance and availability</li>
                  <li>Payment is due at the time of booking confirmation</li>
                  <li>Cancellation policies vary by property and are set by hosts</li>
                  <li>Additional fees may apply (cleaning, service, taxes)</li>
                  <li>You agree to use the property responsibly and follow house rules</li>
                </ul>

                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">For Hosts:</h3>
                <ul className="list-disc list-inside space-y-2">
                  <li>You must have the right to rent your property</li>
                  <li>Property descriptions must be accurate and complete</li>
                  <li>You're responsible for setting and communicating house rules</li>
                  <li>Service fees apply to all completed bookings</li>
                  <li>Payouts are processed according to our payment schedule</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                5. Prohibited Uses
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>You may not use our service:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>For any unlawful purpose or to solicit unlawful acts</li>
                  <li>To violate any international, federal, provincial, or state regulations or laws</li>
                  <li>To transmit any harassing, abusive, invasive, or obscene material</li>
                  <li>To infringe upon intellectual property rights</li>
                  <li>To transmit viruses or any other malicious code</li>
                  <li>To collect user information without consent</li>
                  <li>To interfere with the security or operation of the service</li>
                  <li>To create fake accounts or manipulate reviews</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                6. Content and Intellectual Property
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  The service and its original content, features, and functionality are owned by Book In Capital and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.
                </p>
                <p>User-generated content:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>You retain ownership of content you create and post</li>
                  <li>You grant us a license to use, modify, and display your content</li>
                  <li>You're responsible for ensuring you have rights to any content you post</li>
                  <li>We may remove content that violates these terms</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                7. Privacy and Data Protection
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your information when you use our service. By using our service, you agree to the collection and use of information in accordance with our Privacy Policy.
                </p>
                <p>Key points:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>We collect only necessary information to provide our services</li>
                  <li>We use industry-standard security measures</li>
                  <li>We don't sell personal information to third parties</li>
                  <li>You have rights regarding your personal data</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                8. Disclaimers and Limitation of Liability
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  Our service is provided "as is" without warranties of any kind. We disclaim all warranties, whether express or implied, including merchantability, fitness for a particular purpose, and non-infringement.
                </p>
                <p>Limitation of liability:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>We are not liable for indirect, incidental, or consequential damages</li>
                  <li>Our total liability is limited to the amount paid for services</li>
                  <li>We are not responsible for host-guest disputes</li>
                  <li>We don't guarantee property quality or safety</li>
                  <li>Users participate at their own risk</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                9. Dispute Resolution
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  Most disputes can be resolved through our customer support team. For unresolved issues:
                </p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Disputes will be resolved through binding arbitration</li>
                  <li>Arbitration will be conducted in English</li>
                  <li>Class action lawsuits are waived</li>
                  <li>Governing law is the jurisdiction where Book In Capital is incorporated</li>
                  <li>Small claims court exceptions may apply</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                10. Termination
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  We reserve the right to terminate or suspend your account immediately, without prior notice, for conduct that we believe violates these Terms of Service or is harmful to other users, us, or third parties.
                </p>
                <p>Upon termination:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Your right to use the service will cease immediately</li>
                  <li>We may delete your account and content</li>
                  <li>Outstanding obligations remain in effect</li>
                  <li>Certain provisions survive termination</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                11. Changes to Terms
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  We reserve the right to update these Terms of Service at any time. Changes will be effective immediately upon posting. Your continued use of the service after changes constitutes acceptance of the new terms.
                </p>
                <p>We will notify users of significant changes through:</p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Email notifications to registered users</li>
                  <li>Prominent notices on our platform</li>
                  <li>Updates to the "Last updated" date</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                12. Contact Information
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  If you have questions about these Terms of Service, please contact us:
                </p>
                <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
                  <p><strong>Email:</strong> legal@bookincapital.com</p>
                  <p><strong>Address:</strong> Apartment 914, Elysium Tower, Opposite Centaurus, Jinnah Avenue, G-8, Islamabad, Pakistan</p>
                  <p><strong>Phone:</strong> +92 316 150 6065</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;