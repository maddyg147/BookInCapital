import { MapPin, Clock, Users, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Careers = () => {


  const benefits = [
    {
      title: 'Flexible Work',
      description: 'Remote-first culture with flexible hours',
      icon: Clock
    },
    {
      title: 'Travel Perks',
      description: 'Annual travel budget and accommodation discounts',
      icon: MapPin
    },
    {
      title: 'Great Team',
      description: 'Collaborative environment with talented colleagues',
      icon: Users
    },
    {
      title: 'Growth Opportunities',
      description: 'Professional development and career advancement',
      icon: Briefcase
    }
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">Join Our Team</h1>
          <p className="text-xl max-w-2xl mx-auto leading-relaxed">
            Help us revolutionize travel by connecting people with unique experiences around the world.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Company Culture */}
        <div className="max-w-4xl mx-auto text-center mb-20">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Why Work With Us?</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-12">
            At Book In Capital, we're more than just a company—we're a community of passionate individuals 
            who believe in the power of travel to bring people together and create meaningful experiences.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => {
              const IconComponent = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <div className="bg-blue-100 dark:bg-blue-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{benefit.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Career Opportunities */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
            Career Opportunities
          </h2>
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              We're always looking for talented individuals to join our team. While we don't have specific openings at the moment, we encourage passionate candidates to reach out.
            </p>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Interested in Working With Us?
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Send us your resume and a cover letter explaining why you'd like to join our team. We'll keep your information on file for future opportunities.
              </p>
              <Button className="bg-blue-600 hover:bg-blue-700">
                Send Your Resume
              </Button>
            </div>
          </div>
        </div>

        {/* Application Process */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
            Application Process
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-green-100 dark:bg-green-900 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <span className="text-green-600 dark:text-green-400 font-bold text-lg">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Apply</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Submit your application with resume and cover letter
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <span className="text-blue-600 dark:text-blue-400 font-bold text-lg">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Interview</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Phone screening followed by team interviews
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-100 dark:bg-purple-900 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                <span className="text-purple-600 dark:text-purple-400 font-bold text-lg">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Join Us</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Welcome to the team and start making an impact
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Careers;