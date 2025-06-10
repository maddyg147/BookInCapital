import { useState } from 'react';
import { ChevronDown, ChevronRight, MessageCircle, Phone, Mail } from 'lucide-react';

const Help = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      question: "How do I make a booking?",
      answer: "To make a booking, browse our properties, select your desired dates and number of guests, then click 'Reserve'. You'll be guided through the booking process with all necessary details."
    },
    {
      question: "What is your cancellation policy?",
      answer: "Cancellation policies vary by property and booking type. You can find the specific cancellation policy for each property on its listing page before booking."
    },
    {
      question: "How do I contact my host?",
      answer: "Once your booking is confirmed, you'll receive contact information for your host. You can also message them through your booking confirmation email."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit cards, debit cards, and digital payment methods. All payments are processed securely through our platform."
    },
    {
      question: "Can I modify my booking?",
      answer: "Booking modifications depend on the property's availability and the host's policies. Contact us or your host directly to discuss any changes to your reservation."
    },
    {
      question: "What if I have issues during my stay?",
      answer: "If you encounter any issues during your stay, contact your host first. If the issue isn't resolved, reach out to our support team immediately for assistance."
    }
  ];

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Help Center
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Find answers to common questions and get the support you need
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* FAQ Section */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              Frequently Asked Questions
            </h2>
            
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {faq.question}
                    </span>
                    {openFaq === index ? (
                      <ChevronDown className="h-5 w-5 text-gray-500" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-gray-500" />
                    )}
                  </button>
                  {openFaq === index && (
                    <div className="px-6 pb-4">
                      <p className="text-gray-600 dark:text-gray-300">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Contact Options */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Need More Help?
            </h2>
            
            <div className="space-y-4">
              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <div className="flex items-center mb-3">
                  <MessageCircle className="h-6 w-6 text-blue-600 mr-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Live Chat</h3>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                  Get instant help from our support team
                </p>
                <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors">
                  Start Chat
                </button>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <div className="flex items-center mb-3">
                  <Phone className="h-6 w-6 text-green-600 mr-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Phone Support</h3>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                  Call us 24/7 for immediate assistance
                </p>
                <p className="font-mono text-lg text-gray-900 dark:text-white">
                  +1 (555) 123-4567
                </p>
              </div>

              <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                <div className="flex items-center mb-3">
                  <Mail className="h-6 w-6 text-red-600 mr-3" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">Email Support</h3>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                  Send us a detailed message
                </p>
                <p className="text-blue-600 dark:text-blue-400">
                  support@bookincapital.com
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;