import { Users, MapPin, Award, Heart } from 'lucide-react';

const About = () => {
  const stats = [
    { label: 'Properties Listed', value: '10,000+', icon: MapPin },
    { label: 'Happy Guests', value: '50,000+', icon: Users },
    { label: 'Cities Covered', value: '100+', icon: Award },
    { label: 'Customer Satisfaction', value: '98%', icon: Heart },
  ];

  const team = [
    {
      name: 'Sarah Johnson',
      role: 'CEO & Founder',
      image: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face',
      description: 'Passionate about creating memorable travel experiences.'
    },
    {
      name: 'Michael Chen',
      role: 'CTO',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
      description: 'Leading our technology innovation and platform development.'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Head of Operations',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
      description: 'Ensuring seamless experiences for hosts and guests.'
    },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">About Book In Capital</h1>
          <p className="text-xl max-w-3xl mx-auto leading-relaxed">
            We're revolutionizing the way people discover and book unique accommodations, 
            connecting travelers with authentic local experiences around the world.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Mission Section */}
        <div className="max-w-4xl mx-auto text-center mb-20">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Our Mission</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-8">
            At Book In Capital, we believe that travel should be more than just a destination—it should be 
            a transformative experience. Our mission is to democratize travel by making unique, authentic 
            accommodations accessible to everyone, while empowering local hosts to share their spaces and cultures.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            <div className="text-center">
              <div className="bg-blue-100 dark:bg-blue-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Community First</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Building connections between travelers and local communities
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 dark:bg-green-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Heart className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Authentic Experiences</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Curating unique stays that reflect local culture and character
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 dark:bg-purple-900 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Excellence</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm">
                Maintaining the highest standards of quality and service
              </p>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-12 mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Our Impact in Numbers
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="bg-white dark:bg-gray-700 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <IconComponent className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    {stat.value}
                  </div>
                  <div className="text-gray-600 dark:text-gray-300 text-sm">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team Section */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Meet Our Team
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <div key={index} className="text-center">
                <div className="relative mb-6">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-32 h-32 rounded-full mx-auto object-cover"
                  />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                  {member.name}
                </h3>
                <p className="text-blue-600 dark:text-blue-400 font-medium mb-3">
                  {member.role}
                </p>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {member.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Story Section */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
            Our Story
          </h2>
          <div className="prose prose-lg dark:prose-invert mx-auto">
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
              Book In Capital was founded in 2020 with a simple yet powerful vision: to make travel 
              more personal, authentic, and accessible. What started as a small team of travel 
              enthusiasts has grown into a global platform that connects millions of travelers 
              with unique accommodations worldwide.
            </p>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
              We recognized that traditional hospitality often lacked the personal touch that makes 
              travel truly memorable. That's why we built a platform that prioritizes genuine 
              connections between hosts and guests, ensuring every stay tells a story and creates 
              lasting memories.
            </p>
            <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
              Today, we're proud to serve a global community of travelers and hosts who share our 
              passion for authentic experiences. From cozy city apartments to remote mountain cabins, 
              every property on our platform is carefully curated to offer something special.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;