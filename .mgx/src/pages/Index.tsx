import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext.tsx';
import { useUser } from '@/context/UserContext.tsx';
import Navbar from '@/components/ui/Navbar';
import Footer from '@/components/ui/Footer';
import { ArrowRight, Target, Search, Calendar, TrendingUp } from 'lucide-react';

export default function Index() {
  const { isAuthenticated } = useAuth();
  const { profile } = useUser();

  const features = [
    {
      icon: <Target className="w-8 h-8 text-blue-500" />,
      title: 'Personalized Goals',
      description: 'Set your health goals and get customized nutrition plans tailored to your needs.'
    },
    {
      icon: <Search className="w-8 h-8 text-green-500" />,
      title: 'Recipe Discovery',
      description: 'Browse thousands of healthy recipes with detailed nutritional information.'
    },
    {
      icon: <Calendar className="w-8 h-8 text-purple-500" />,
      title: 'Meal Planning',
      description: 'Generate daily meal plans with perfect calorie and macro distribution.'
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-orange-500" />,
      title: 'Progress Tracking',
      description: 'Monitor your nutrition intake and track your progress towards your goals.'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <Navbar />
      
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-green-600 to-purple-600 bg-clip-text text-transparent">
              Your Personal Nutrition Journey Starts Here
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Discover personalized meal plans, explore healthy recipes, and achieve your fitness goals 
              with our AI-powered nutrition platform.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <div className="flex gap-4">
                <Link to={profile ? "/diet-plan" : "/profile"}>
                  <Button size="lg" className="text-lg px-8 py-3 bg-gray-200 text-gray-900 hover:bg-gray-300 flex items-center">
                    {profile ? "View My Diet Plan" : "Complete Profile"}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/recipes">
                  <Button size="lg" className="text-lg px-8 py-3 bg-blue-600 text-white hover:bg-blue-700 flex items-center">
                    Browse Recipes
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                <Link to="/login">
                <Button size="lg" className="text-lg px-8 py-3 bg-blue-600 text-white hover:bg-blue-700">
                    Get Started Free
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                <Link to="/recipes">
                  <Button variant="outline" size="lg" className="text-lg px-8 py-3">
                    Explore Recipes
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything You Need for Healthy Living
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our comprehensive platform provides all the tools you need to maintain a healthy lifestyle
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow duration-200">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-20 bg-white rounded-2xl shadow-lg p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-blue-600 mb-2">500+</div>
              <div className="text-gray-600">Healthy Recipes</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-green-600 mb-2">10K+</div>
              <div className="text-gray-600">Meal Plans Generated</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-600 mb-2">95%</div>
              <div className="text-gray-600">User Satisfaction</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Nutrition?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of users who have already started their healthy journey
          </p>
            {!isAuthenticated && (
              <Link to="/login">
                <Button size="lg" variant="secondary" className="text-lg px-8 py-3 bg-white text-black hover:bg-gray-100">
                  Start Your Free Journey
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            )}
        </div>
      </div>
      <Footer />
    </div>
  );
}